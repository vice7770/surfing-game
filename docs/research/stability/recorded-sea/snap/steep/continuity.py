"""Re-screen the original lineup, retaining trim and an uninterrupted control."""
import argparse
import gzip
import json
from concurrent.futures import ThreadPoolExecutor

from flow_check import trials
from lineup import GRID, TAPS, WAVES, batch, inventory, parity
from lineup_review import read
from snap_trials import pulse, table
from wave import here, script


def key(row):
    return int(row['seed']), int(row['wave']), float(row['climb']), int(row['target'])


def compare(wave, climb, previous, reuse):
    rows = list(batch(wave, climb, GRID[climb], 'screen', reuse, bundle='continuity'))
    # Retain previously eligible approaches as diagnostics if a control is lost.
    selected = {}
    for row, control in rows:
        old = previous[key(row)]
        for field in ('stand', 'released', 'theta', 'zdeg', 'ahead', 'order', 'slope',
                      'reserve', 'forkReserve', 'pitch'):
            assert old[field] == ('' if row.get(field) is None else str(row[field])), (row, old)
        if row['eligible'] or old['eligible'] == 'True':
            assert control is not None
            selected[script(climb, row['target'], 'R')] = (row, control)
    groups = []
    if selected:
        actions = [(0, 0)] + [tap for stage in TAPS.values() for tap in stage]
        arms = [dict(pulse(start, hold), legs=[[0, 1], [6, 1]]) for start, hold in actions]
        name = f'continuity-long-{round(climb * 60)}-{wave[0]}-{wave[1]}'
        observed = {}
        for _, _, drive, arm, ride, _ in trials(
                (*wave, 'std'), name, [('stock','steep')], selected, {}, reuse, arms,
                duration=5.1, bundle='continuity'):
            assert ride and (len(ride['trace']) == 307 or ride['fell'] is not None)
            observed[drive, arm] = ride
        for drive, (row, control) in selected.items():
            rides = [observed[drive, a['id']] for a in arms]
            for field in ('trace', 'exposure', 'rows', 'support'):
                assert rides[0][field][:len(control[field])] == control[field], (name, drive, field)
            if control['fell'] is not None:
                assert rides[0] == control
            groups.append(dict(seed=wave[0], wave=wave[1], climb=climb, target=row['target'],
                               eligible=row['eligible'], rides=rides))
    return [r for r, _ in rows], groups


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--reuse', action='store_true')
    parser.add_argument('--jobs', type=int, default=3)
    args = parser.parse_args()
    previous = {key(r): r for r in read('lineup-controls.csv')}
    controls, pairs = [], []
    waves = []
    for wave in WAVES:
        info = inventory(*wave)
        if info['recorded']:
            waves.append(wave)
    assert waves == list(dict.fromkeys(k[:2] for k in previous))
    with ThreadPoolExecutor(args.jobs) as pool:
        refs = {w: pool.submit(parity, *w, args.reuse) for w in waves}
        results = {(w, c): pool.submit(compare, w, c, previous, args.reuse)
                   for w in waves for c in GRID}
        for old in read('lineup-waves.csv'):
            wave = int(old['seed']), int(old['wave'])
            if wave in refs:
                assert refs[wave].result() == int(old['matchedRows'])
                for climb in GRID:
                    rows, groups = results[wave, climb].result()
                    controls.extend(rows)
                    pairs.extend(groups)
                print(*wave, 'cumulative controls', len(controls), 'groups', len(pairs), flush=True)
    assert [key(r) for r in controls] == list(previous)
    table(here/'continuity-controls.csv', controls)
    with gzip.GzipFile(here/'continuity-pairs.jsonl.gz', 'wb', mtime=0) as out:
        for record in pairs:
            out.write((json.dumps(record, separators=(',', ':'), allow_nan=False)+'\n').encode())


if __name__ == '__main__':
    main()
