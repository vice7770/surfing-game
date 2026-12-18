"""Recount the committed Canyon comparisons without rerunning the sea."""
import csv
from pathlib import Path


def load(name, count):
    with Path(__file__).with_name(name+'.csv').open() as f:
        rows = list(csv.DictReader(f))
    assert len(rows) == count, name
    return rows


def carry(row, end='exit'):
    return bool(row[end]) and float(row[end]) >= float(row['speed'])


def review():
    prior = {r['tick']: r for r in load('flow-check', 47) if r['mode']=='steep'}
    controls = load('recovery', 110)
    assert len(prior)==11
    for tick, ref in prior.items():
        group = [r for r in controls if r['tick']==tick]
        assert len({r['action'] for r in group}) == 10
        standard, = [r for r in group if r['action']=='S']
        assert all(standard[k]==ref[k] for k in standard.keys() & ref.keys()), tick
        assert all(r['order']==ref['order'] and r['speed']==ref['speed'] for r in group)
    print('Archived starts carrying speed at 2 s under any tested follow-up',
          sorted({r['tick'] for r in controls if carry(r)}))

    survey = load('line-survey', 68)
    grid = [r for r in survey if r['test'] in ('entry','shallow')]
    assert len(grid)==45
    print('First search', len(grid), 'drives,', sum(bool(r['order']) for r in grid), 'orders,',
          sum(map(carry,grid)), 'at entry speed or faster at 2 s')
    timing = load('line-timing', 18)
    for r in timing:
        if r['side'].startswith('delay'):
            assert int(r['order'])-int(r['crossed']) == int(r['side'][5:])
        if r['side']=='release+0':
            assert {**r,'side':'pocket'} in timing

    exits = load('turn-exit', 24)
    checks = load('release-check', 48)
    for r in exits:
        if r['action']=='hold30':
            assert {**r, 'action':'angle'} in checks
    for r in exits + checks:
        assert float(r['slope'])>=35
        assert bool(r['exit3']) == (not r['fall'] or float(r['fall'])>3)
    for side in ('original','pocket'):
        for arm in ('angle','tick74','tick80','tick86'):
            sample = [r for r in checks if r['side']==side and r['action']==arm]
            assert len(sample)==6
            successes = [(r['seed'],r['wave'],r['target']) for r in sample if carry(r,'exit3')]
            print(side, arm, len(successes), 'of 6 carrying speed at 3 s', successes)


if __name__ == '__main__':
    review()
