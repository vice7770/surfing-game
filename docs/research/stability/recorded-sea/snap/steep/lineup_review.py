"""Recount the standard-lineup screen and release measurements without a saved sea."""
import csv
import gzip
import json
import sys
from itertools import groupby

from lineup import GRID, WAVES, TAPS
from readers import verify, score
from snap_trials import summarise, table
from wave import here, script


def read(name):
    with (here/name).open() as f:
        return list(csv.DictReader(f))


def first_slide(trace):
    """First excursion above 18 degrees in the two-second score, even if brief."""
    fin = [p[2] for p in trace[:121]]
    start = 0 if fin[0] > 18 else None
    for i, (x, y) in enumerate(zip(fin, fin[1:])):
        if x <= 18 < y:
            start = i + (18-x)/(y-x)
        if x > 18 >= y:
            return start, (i + (18-x)/(y-x) - start)/60
    return (start, (len(fin)-1-start)/60) if start is not None else (None, None)


def measure(rides):
    off = rides[0]
    taps = [tap for stage in TAPS.values() for tap in stage]
    assert [r['id'] for r in rides] == ['tick80'] + [f'rb{i}x{n}' for i, n in taps]
    assert len(off['trace']) > 180 and off['trace'][0][3] >= .25
    ref = verify(off)
    base_slide, _ = first_slide(off['trace'])
    for ride, (start, hold) in zip(rides, [(0, 0)] + taps):
        t, ex = ride['trace'], ride['exposure']
        assert ride['fell'] is None or round(ride['fell'] * 60) == len(t)
        assert all(len(e) == 14 for e in ex)
        c = verify(ride)
        s = summarise(start, hold, ride, off, 80)
        if start == 25 and hold < 15:
            for field in ('trace', 'exposure'):
                assert ride[field][:25+hold] == rides[1][field][:25+hold]
        onset, span = first_slide(t)
        assert (onset is None) == (c['peak'] <= 18)
        # Compare with the control through the earlier onset, last mutual
        # standing sample or end of the score, whichever came first.
        common = min(x for x in (120, len(t)-1, onset, base_slide) if x is not None)
        out = dict(arm=ride['id'], fall=ride['fell'], fallTest=(ride.get('fall') or {}).get('test'),
                   framesHeld=s['framesHeld'], first5=c['a'], first90=c['b'], byDeadline=c['gate'],
                   at90=c['own'], fin=c['peak'], dwell=c['dwell'], localDwell=c['local'],
                   fast=c['fast'], snap=c['ok'], up2=c['up'], up3=s['up3'], course3=s['course3'],
                   speed3=s['exit3'], reserve3=s['reserve3'], onset=onset, firstDwell=span,
                   noseAtSlide=score.value(c['n'], onset), courseAtSlide=score.value(c['o'], onset),
                   commonTick=common, nose=score.value(c['n'], common),
                   controlNose=score.value(ref['n'], common), course=score.value(c['o'], common),
                   controlCourse=score.value(ref['o'], common))
        out['up5'] = len(t) > 300
        out['course5'] = score.unwrap(t[:301], 1)[-1] if out['up5'] else None
        out['speed5'] = ex[300][3] if out['up5'] else None
        yield rounded(out)


def rounded(row):
    return {k: round(v, 6) if isinstance(v, float) else v for k, v in row.items()}


def samples(ride):
    t = ride['trace']
    nose, course = score.unwrap(t, 0), score.unwrap(t, 1)
    # Include the last attached sample on an early fall. No extrapolation.
    ticks = {60, 79, 80, 120, 180, 240, 300, min(300, len(t)-1)}
    for stage in TAPS.values():
        for start, count in stage:
            ticks.update((start-1, start+count-1, start+count))
    for i in sorted(ticks):
        if i >= len(t):
            break
        e = ride['exposure'][i]
        yield rounded(dict(arm=ride['id'], tick=i, rb=e[5], steer=e[4], bank=e[9], load=e[10],
                           cop=e[12] if e[10] > 0 else None, rear=e[13], nose=nose[i],
                           course=course[i], speed=e[3], reserve=t[i][3], fin=t[i][2], local=t[i][18]))


def check_csv(name, rows):
    if '--write' in sys.argv:
        table(here/name, rows)
    expected = [{k: '' if v is None else str(v) for k,v in r.items()} for r in rows]
    assert read(name) == expected, name


def main():
    waves = read('lineup-waves.csv')
    controls = read('lineup-controls.csv')
    assert [(int(r['seed']), int(r['wave'])) for r in waves] == WAVES
    expected = []
    for r in waves:
        assert (r['recorded'] == 'True') == (int(r['stands']) > 0) == bool(r['matchedRows'])
        if r['recorded'] == 'True':
            expected.extend((int(r['seed']), int(r['wave']), t, g) for t in GRID for g in GRID[t])
    def key(r):
        return int(r['seed']), int(r['wave']), float(r['climb']), int(r['target'])
    assert [key(r) for r in controls] == expected
    survivors = {}
    for r in controls:
        if r['order']:
            assert float(r['slope']) >= 35 and float(r['zdeg']) > 0
            assert float(r['theta']) >= 45 and float(r['ahead']) >= 0
        if r['forkReserve']:
            assert r['order'] and (r['up3']=='True') == (not r['fall'] or float(r['fall']) > 3)
        ok = r['up3']=='True' and float(r['forkReserve']) >= .25
        assert ok == (r['eligible']=='True')
        if ok:
            survivors[key(r)] = r
    with gzip.open(here/'lineup-pairs.jsonl.gz', 'rt') as f:
        raw = [json.loads(line) for line in f]
    assert [key(r) for r in raw] == list(survivors)
    out, release = [], []
    for group in raw:
        k = key(group)
        ident = {col: group[col] for col in ('seed','wave','climb','target')}
        for ride in group['rides']:
            assert ride['wave'] == k[1] and ride['script'] == script(group['climb'], k[3], 'R')
            release.extend(ident | r for r in samples(ride))
        results = list(measure(group['rides']))
        for col, field in [('course3','course3'), ('speed3','exit3'), ('reserve3','reserve3')]:
            assert results[0][col] == float(survivors[k][field])
        out.extend(ident | r for r in results)
    check_csv('lineup-turns.csv', out)
    check_csv('lineup-release.csv', release)
    print('Recorded', sum(r['recorded']=='True' for r in waves), 'of', len(waves),
          'matched live rows', sum(int(r['matchedRows'] or 0) for r in waves))
    for k, g in groupby(controls, lambda r:key(r)[:2]):
        trials = list(g)
        print(*k, 'drives', len(trials), 'orders', sum(bool(r['order']) for r in trials),
              'reserve', sum(float(r['forkReserve'] or 0) >= .25 for r in trials),
              'eligible', sum(r['eligible']=='True' for r in trials))
    for arm in dict.fromkeys(r['arm'] for r in out):
        trials = [r for r in out if r['arm'] == arm]
        print(arm, len(trials), 'fast', sum(r['fast'] for r in trials),
              'Snap', sum(r['snap'] for r in trials), 'up3', sum(r['up3'] for r in trials),
              'up5', sum(r['up5'] for r in trials))


if __name__ == '__main__':
    main()
