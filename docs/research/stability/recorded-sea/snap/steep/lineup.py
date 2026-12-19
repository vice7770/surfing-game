"""Standard placement. Screen without RB first, then repeat every eligible control beside the tap."""
import argparse
import csv
import gzip
import json
from concurrent.futures import ThreadPoolExecutor

from flow_check import trials
from snap_trials import pulse, run_set, table
from wave import b, check, here, records, run, script, snapshot, source

WAVES = [(1, 9)] + [(s, w) for s in range(6, 14) for w in range(1, 5)]
# Seconds after standing and projected bottom-turn heading in degrees.
GRID = {0.2: [40, 44, 48, 50, 52, 54, 55, 56, 58, 60, 62, 65, 70, 75, 80],
        **{t: [44, 50, 55, 60, 65, 70] for t in (0, 0.5, 0.8, 1.1)}}


# The preselected tap first. The other four taps are exploratory.
TAPS = {'pair': [(25, 15)], 'brief': [(25, 6), (25, 10)], 'shift': [(13, 15), (37, 15)]}


def inventory(seed, wave):
    stands = []
    for water in ('plain', 'pocket'):
        for rider in ('S', 'V'):
            path = source('live', seed, water, rider)
            assert list(records(path, 'done')), path
            summary, = (r for r in records(path, 'summary') if r['wave'] == wave)
            if summary['stand'] is not None:
                stands.append(summary['stand'])
    saved = (b/'sea'/f'allon16_s{seed}'/f'w{wave}.json').exists()
    assert saved == bool(stands), (seed, wave)
    if saved:
        head = snapshot(seed, wave)
        assert abs(min(stands) - head['stand']) < .001
        assert all(f['pocket'] for f in head['frames'])
    return dict(seed=seed, wave=wave, placed=summary['placed'], stands=len(stands),
                firstStand=min(stands, default=None), recorded=saved)


def parity(seed, wave, reuse):
    """Match the two original reference rides per water view before applying the flow switch."""
    tag = f'lineup-ref-{seed}-{wave}'
    if not reuse:
        run(tag, seed, wave)
    log = (b/'logs'/f'{tag}-{seed}-{wave}.log').read_text()
    assert "lens table values unlike the recording's: 0\n" in log
    rows = check(seed, wave, tag)
    assert sum(r['standing'] for r in rows) > 0
    if (seed, wave) == (1, 9):
        with (here/'parity.csv').open() as f:
            saved = {(r['side'], r['ride']): r['sha256'] for r in csv.DictReader(f)
                     if r['seed'] == '1' and r['wave'] == '9'}
        assert {(r['side'], r['ride']): r['sha256'] for r in rows} == saved
    return sum(r['rows'] for r in rows)


def batch(key, climb, targets, stage, reuse, *, bundle='snap'):
    """One script per target. Each treatment batch repeats its own no-button control."""
    seed, wave = key
    tag = f'lineup-{stage}-{round(climb * 60)}'
    if bundle != 'snap':
        tag = f'{bundle}-{tag}'
    actions = [(0, 0)] + ([] if stage == 'screen' else TAPS[stage])
    rows = list(run_set(key, targets, actions, 'stock', tag, reuse, bundle=bundle, lineup='std', climb_at=climb))
    path = source(f'{tag}-{seed}-{wave}', seed, 'stock', 'steep')
    sites = {r['script']: r for r in records(path, 'site')}
    parents = {r['script']: r for r in records(path, 'summary')}
    traces = {(r['script'], r['id']): r for r in records(path, 'press')}
    assert len(rows) == len(actions) * len(targets)
    for r in rows:
        name = script(climb, r['target'], 'R')
        site = sites.get(name, {})
        parent = parents.get(name)
        if parent is None:
            # When the common scout never pops up there are no script copies.
            parent, = parents.values()
            assert parent['pop'] is None and parent['stand'] is None
        if site:
            assert parent['stand'] is not None
            assert site['prevMode'] in (1, 3) and site['crossed'] == site['tick']
        row = dict(seed=seed, wave=wave, climb=climb, target=r['target'],
                   stand=parent['stand'], released=site.get('released'), theta=site.get('theta'),
                   zdeg=site.get('zdeg'), ahead=site.get('aoc'))
        for k in ('order', 'slope', 'reserve', 'forkReserve', 'afterStand',
                  'speed', 'up3', 'course3', 'exit3', 'reserve3'):
            row[k] = r.get(k)
        ride = traces.get((name, f"rb{r['start']}x{r['hold']}" if r['hold'] else 'tick80'))
        if ride:
            row.update(pitch=ride['rows'][0][15], fall=ride['fell'],
                       fallTest=(ride.get('fall') or {}).get('test'))
        else:
            row.update(missCause=parent['cause'], missAt=parent['fell'])
        row['eligible'] = bool(ride and ride['trace'][0][3] >= .25 and r['up3'])
        yield {k: round(v, 6) if isinstance(v, float) else v for k,v in row.items()}, ride


def extend(key, climb, groups, reuse):
    """Continue holding RT. Require exact agreement through every original sample."""
    drives = {script(climb, t, 'R'): t for t in groups}
    actions = [(0, 0)] + [tap for stage in TAPS.values() for tap in stage]
    arms = [dict(pulse(start, hold), legs=[[0, 1], [6, 1]]) for start, hold in actions]
    name = f'lineup-long-{round(climb * 60)}-{key[0]}-{key[1]}'
    observed = {}
    for _, _, drive, arm, ride, _ in trials(
            (*key, 'std'), name, [('stock','steep')], drives, {}, reuse, arms,
            duration=5.1, bundle='snap'):
        assert ride and (len(ride['trace']) > 300 or ride['fell'] is not None)
        observed[drives[drive], arm] = ride
    for target, group in groups.items():
        for i, original in enumerate(group):
            ride = observed[target, original['id']]
            for field in ('trace', 'exposure', 'rows'):
                assert ride[field][:len(original[field])] == original[field]
            if original['fell'] is not None:
                assert ride == original
            group[i] = ride


def compare(key, climb, reuse):
    results = list(batch(key, climb, GRID[climb], 'screen', reuse))
    controls = [row for row, _ in results]
    selected = {row['target']: ride for row, ride in results if row['eligible']}
    groups = {target: [ride] for target, ride in selected.items()}
    if selected:
        for stage in TAPS:
            for row, ride in batch(key, climb, selected, stage, reuse):
                target = row['target']
                if ride['id'] == 'tick80':
                    assert ride == selected[target], 'control changed beside tap'
                else:
                    groups[target].append(ride)
        extend(key, climb, groups, reuse)
    return controls, [dict(seed=key[0], wave=key[1], climb=climb, target=t, rides=rides)
                      for t, rides in groups.items()]


def study(key, reuse, jobs):
    controls, pairs = [], []
    with ThreadPoolExecutor(jobs) as pool:
        for rows, raw in pool.map(lambda climb: compare(key, climb, reuse), GRID):
            controls.extend(rows)
            pairs.extend(raw)
    print(*key, 'orders', sum(r['order'] is not None for r in controls),
          'eligible', len(pairs), flush=True)
    return controls, pairs


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--wave', type=int, nargs=2, metavar=('SEED', 'WAVE'))
    parser.add_argument('--reuse', action='store_true')
    parser.add_argument('--jobs', type=int, default=3, help='parallel climb starts per recording')
    args = parser.parse_args()
    if args.wave:
        key = tuple(args.wave)
        assert key in WAVES
        # A completed dense window can be screened while other waves record.
        rows, _ = study(key, args.reuse, args.jobs)
        table(b/'logs'/f'lineup-{key[0]}-{key[1]}.csv', rows)
        return
    inventory_rows, controls, pairs = [], [], []
    for key in WAVES:
        info = inventory(*key)
        if info['recorded']:
            info['matchedRows'] = parity(*key, args.reuse)
            rows, raw = study(key, args.reuse, args.jobs)
            controls.extend(rows)
            pairs.extend(raw)
        inventory_rows.append(info)
    table(here/'lineup-waves.csv', inventory_rows)
    table(here/'lineup-controls.csv', controls)
    with gzip.GzipFile(here/'lineup-pairs.jsonl.gz', 'wb', mtime=0) as out:
        for record in pairs:
            out.write((json.dumps(record, separators=(',', ':'), allow_nan=False)+'\n').encode())


if __name__ == '__main__':
    main()
