#!/usr/bin/env python3
"""3.9s phase 2: the first turn's lines T1-T4 (REGISTRATION.md §6) from 3.9h's own per-turn records. Read only.

  python3 -I tlines.py <turns.jsonl> <arm>=<top deg>[,<arm>=<top deg> ...]
    <turns.jsonl>: what 3.9h's `cb/climbread.py <runs dir> <out dir> <arms> <seeds>` writes.
    <top deg>: the arm's top at full stick (50 for A0 and E-c, 45 for E-a and E-b), for the under-leaning mark.

The sample is 3.9h's: the first up turn (`ord` 1) of each `hisway:climb` and `hisway:climb1` ride that has a label.
Times in the records are from the label (tU). By 3.9h's own rules:
- t0 the stick's full lock, tk the first frame the course keeps pace with the crest, `ledger` the three parts;
- T1: the median of tk - t0 over the climbs that reach tk (and how many reach it);
- T2: `replay.py`'s `measured`: back within 6 m of the crest after the farthest point, within 4 s of the label, before
  the speed through the water falls under 6 m/s ("arrived"), and of those the ones at 8 m/s or more;
- T3: the rail at 50 deg or more toward the open side between the label and the turn down (the series' end if none);
  beside it the bank at tk against the arm's top (the mark "passes T3 by under-leaning" if the median bank at tk is
  more than 5 deg under the top);
- T4, the first window: a fall between the stick's full lock and 1.0 s after tk, or within 4 s of the lock where tk is
  never reached; the whole 8 s: a fall at all (and the count that stand 8 s).
Also: how each first climb ends (3.9h's `end`), and the bank at the label and 0.5 and 1.0 s after it.
"""
import json
import os
import statistics
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cb'))
from replay import measured  # noqa: E402


def med(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


def f(x, n=2):
    return '—' if x is None else f'{x:.{n}f}'


def main():
    path = sys.argv[1]
    tops = dict((a, float(b)) for a, b in (pair.split('=') for pair in sys.argv[2].split(',')))
    recs = [json.loads(line) for line in open(path)]
    head = ['arm', 'first climbs', 'reach t_k', 'T1: the lock to t_k s (≤ 1.3)', 'parts 1 / 2 / 3 s', 'the lock before the label s', 'T2: back (at 8 m/s or more; ≥ 11)', 'speed back there',
            'T3: rail past 50° (< 12)', 'bank at t_k ° (top)', 'rail at t_k °', 'T4: falls, the lock to 1 s after t_k (≤ 25)', 'falls in 8 s', 'stand 8 s', 'bank at the label / +0.5 / +1.0 s °']
    print('| ' + ' | '.join(head) + ' |')
    print('| ' + ' | '.join('---' for _ in head) + ' |')
    ends = {}
    for arm, top in tops.items():
        mine = [r for r in recs if r['arm'] == arm and r['script'] in ('hisway:climb', 'hisway:climb1') and r['ord'] == 1]
        if not mine:
            continue
        reach = [r for r in mine if r['tk'] is not None]
        led = [r['ledger'] for r in reach if r.get('ledger')]
        arr = [measured(r) for r in mine if r.get('ser')]
        back = [x for x in arr if x[0] == 'arrived']
        over = sum(1 for r in mine if any(s[3] is not None and s[3] >= 50 and (r['down'] is None or s[0] <= r['down']['t']) for s in r['ser']))
        w1 = 0
        for r in mine:
            t0, tk, tf = r['t0'], r['tk'], r['t_fall']
            if tf is None or t0 is None:
                continue
            if tf <= ((tk + 1.0) if tk is not None else (t0 + 4.0)) + 1e-9:
                w1 += 1
        bank_tk = med([r.get('bank_tk') for r in reach])
        mark = ' (under-leaning)' if bank_tk is not None and bank_tk < top - 5 else ''
        at = lambda key: f(med([(r['at'].get(key) or {}).get('bank') for r in mine]), 1)
        print('| ' + ' | '.join([arm, str(len(mine)), str(len(reach)), f(med([r['tk'] - r['t0'] for r in reach if r['t0'] is not None])),
                                 ' / '.join(f(med([x[i] for x in led])) for i in (1, 2, 3)), f(med([-r['t0'] for r in mine if r['t0'] is not None])),
                                 f"{len(back)} ({sum(1 for x in back if x[2] >= 8)})", f(med([x[2] for x in back]), 1),
                                 f'{over}', f'{f(bank_tk, 1)} ({top:.0f}){mark}', f(med([r.get("rail_tk") for r in reach]), 1),
                                 f'{w1} of {len(mine)}', f"{sum(1 for r in mine if r['t_fall'] is not None)} of {len(mine)}", str(sum(1 for r in mine if r['t_fall'] is None)),
                                 f"{at('0')} / {at('0.5')} / {at('1')}"]) + ' |')
        for r in mine:
            ends.setdefault(r['end'], {}).setdefault(arm, 0)
            ends[r['end']][arm] += 1
    print('\n| how the first climb ends | ' + ' | '.join(tops) + ' |')
    print('| --- | ' + ' | '.join('---' for _ in tops) + ' |')
    for end, by in ends.items():
        print(f'| {end} | ' + ' | '.join(str(by.get(arm, 0)) for arm in tops) + ' |')


main()
