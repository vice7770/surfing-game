"""Verify the continuous-trim screen and score the archived pairs without a sea."""
from collections import Counter
import gzip
import json

from balance_review import cap_runs
from continuity import key
from lineup import TAPS
from lineup_review import check_csv, measure, read, rounded
from wave import here, script


def verify_commands(ride, control, start, hold):
    trace, ex, samples = ride['trace'], ride['exposure'], ride['support']
    assert len(samples) == len(trace) == len(ex)
    assert len(trace) == (307 if ride['fell'] is None else round(ride['fell'] * 60))
    assert samples[:start] == control['support'][:start]
    for i, (t, e, s) in enumerate(zip(trace, ex, samples)):
        assert len(s) == 17 and s[:2] == [0, 1], (ride['script'], i, s[:2])
        assert t[4] == max(0, min(s[9], s[10]))
        assert abs(s[13] + s[14] - s[11]) < 1.51e-6
        # This flag covers the final substep only. Earlier loaded substeps
        # can still update both margins between two frozen frame ends.
        assert s[15] in (0, 1)
        for j in (2, 3):
            assert abs(s[j] + e[6] * (s[j+2] - s[j]) - s[j+4]) <= 1.01e-6
        if start <= i < start + hold:
            assert e[6] == 0 and abs(e[11] + .2205) < 1e-8
        else:
            assert e[11] == 0
        if hold and start + hold <= i < start + hold + 30:
            assert abs(e[6] - (i - start - hold + 1)/30) < 1e-8


def review(group):
    rides = group['rides']
    ident = {col: group[col] for col in ('seed','wave','climb','target','eligible')}
    taps = [(0, 0)] + [tap for stage in TAPS.values() for tap in stage]
    for ride, score, (start, hold) in zip(rides, measure(rides), taps, strict=True):
        assert ride['script'] == script(group['climb'], group['target'], 'R') and ride['wave'] == group['wave']
        verify_commands(ride, rides[0], start, hold)
        s, e = ride['support'], ride['exposure']
        detail = dict(up306=len(s) > 306, toward=(ride.get('fall') or {}).get('toward'),
                      off=None, bankOff=None, bankStep=None, loadOff=None, rearOff=None,
                      minAcross=None, minAlong=None, capRuns=None, reversal=None)
        if hold:
            off = start + hold
            window = s[off:off+30]
            assert window
            twist = [x[7] for x in s]
            cap = cap_runs(twist, start, 100.) if len(s) >= start + 36 else (None, None)
            detail.update(off=off, bankOff=e[off][9], bankStep=e[off][9]-e[off-1][9],
                          loadOff=e[off][10], rearOff=e[off][13], minAcross=min(x[9] for x in window),
                          minAlong=min(x[10] for x in window), capRuns=cap[0], reversal=cap[1])
        yield ident | score | rounded(detail)


def main():
    before, after = read('lineup-controls.csv'), read('continuity-controls.csv')
    assert len(before) == len(after) == 585
    selected = {}
    for previous, row in zip(before, after):
        assert key(previous) == key(row)
        for col in ('stand','released','theta','zdeg','ahead','order','slope','reserve','forkReserve','pitch'):
            assert previous[col] == row[col]
        ok = row['up3'] == 'True' and float(row['forkReserve']) >= .25
        assert ok == (row['eligible'] == 'True')
        if ok or previous['eligible'] == 'True':
            selected[key(row)] = row
    with gzip.open(here/'continuity-pairs.jsonl.gz', 'rt') as f:
        groups = [json.loads(line) for line in f]
    assert [key(g) for g in groups] == list(selected)
    scores = []
    for group in groups:
        control = selected[key(group)]
        assert group['eligible'] == (control['eligible'] == 'True')
        rows = list(review(group))
        for col, field in [('course3','course3'), ('speed3','exit3'), ('reserve3','reserve3')]:
            assert rows[0][col] == (float(control[field]) if control[field] else None)
        scores.extend(rows)
    check_csv('continuity-turns.csv', scores)
    print('Orders', sum(bool(r['order']) for r in after), 'forks', sum(bool(r['forkReserve']) for r in after))
    print('Eligibility changes', Counter((a['eligible'], b['eligible']) for a,b in zip(before,after)))
    for arm in dict.fromkeys(r['arm'] for r in scores):
        rows = [r for r in scores if r['arm'] == arm and r['eligible']]
        print(arm, 'of', len(rows), 'up3/up306/Snap', *(sum(r[k] for r in rows) for k in ('up3','up306','snap')))


if __name__ == '__main__':
    main()
