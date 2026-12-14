"""3.9w gate 0, control P2's failure described (read only; deciding nothing): d00 (the hand on the ride's own heading)
against the in-process on arm, ride by ride.

usage: python3 -I p2why.py <probe runs> [SEEDS=1,2,3,4,5]
Per ride with a hand: the label's step k0; the first step after it where the board's rail (the `o` row's rail, deg)
parts from on's by more than 2 deg, and by more than 10 deg; the heading's error to the target (the `yh` row's err)
and the hand's |yy| (N m) up to the first; the yaw rate and the heading on both there; the falls' times.
"""
import json
import statistics as st
import sys


def load(path):
    out = {}
    for line in open(path):
        d = json.loads(line)
        if d.get('script') is None or 'tS' not in d:
            continue
        out.setdefault((d['script'], d['wave']), {}).setdefault(d['kind'], {})[round(d['tS'] * 60)] = d
    return out


def main():
    root = sys.argv[1]
    seeds = [int(x) for x in (sys.argv[2] if len(sys.argv) > 2 else '1,2,3,4,5').split(',')]
    rows = []
    for s in seeds:
        on, d0 = load(f'{root}/on/big_s{s}.jsonl'), load(f'{root}/d00/big_s{s}.jsonl')
        for key, rd in sorted(d0.items()):
            yh = rd.get('yh', {})
            if not yh:
                continue
            k0 = min(yh)
            O0, O1 = on.get(key, {}).get('o', {}), rd.get('o', {})
            last = min(max(O0, default=k0), max(O1, default=k0))
            k2 = next((k for k in range(k0, last + 1) if k in O0 and k in O1 and abs(O1[k]['rail'] - O0[k]['rail']) > 2), None)
            k10 = next((k for k in range(k0, last + 1) if k in O0 and k in O1 and abs(O1[k]['rail'] - O0[k]['rail']) > 10), None)
            upto = [yh[k] for k in sorted(yh) if k <= (k2 if k2 is not None else last) and not yh[k].get('off')]
            rows.append({'seed': s, 'ride': f'{key[0]}/{key[1]}', 'k2': None if k2 is None else (k2 - k0) / 60, 'k10': None if k10 is None else (k10 - k0) / 60,
                         'err': max((abs(y['err']) for y in upto), default=None), 'yy': max((abs(y['yy']) for y in upto), default=None),
                         'fall_on': (max(O0) - k0) / 60 if O0 else None, 'fall_d00': (max(O1) - k0) / 60 if O1 else None})
    print('| seed | ride | rail parts by 2° at s after the label | by 10° at | the heading\'s largest error before the 2° point ° | the hand\'s largest |yy| before it N m | last standing step on / d00, s after the label |')
    print('|---|---|---|---|---|---|---|')
    for r in rows:
        f = lambda x, n=2: '—' if x is None else f'{x:.{n}f}'
        print(f'| {r["seed"]} | {r["ride"]} | {f(r["k2"])} | {f(r["k10"])} | {f(r["err"])} | {f(r["yy"], 1)} | {f(r["fall_on"])} / {f(r["fall_d00"])} |')
    k2 = [r['k2'] for r in rows if r['k2'] is not None]
    err = [r['err'] for r in rows if r['err'] is not None]
    yy = [r['yy'] for r in rows if r['yy'] is not None]
    print(f'\n{len(rows)} rides held. The rail parts by 2° on {len(k2)}, p50 {st.median(k2):.2f} s after the label; before that the heading\'s largest error p50 {st.median(err):.2f}° and the hand\'s largest |yy| p50 {st.median(yy):.1f} N m.')
    d = [r['fall_d00'] - r['fall_on'] for r in rows if r['fall_on'] is not None and r['fall_d00'] is not None]
    print(f'Last standing step, d00 less on: p50 {st.median(d):.2f} s; sooner by 0.25 s or more on {sum(1 for x in d if x <= -0.25)} of {len(d)}, later by 0.25 s or more on {sum(1 for x in d if x >= 0.25)}.')


if __name__ == '__main__':
    main()
