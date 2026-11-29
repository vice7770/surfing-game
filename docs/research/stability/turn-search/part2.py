#!/usr/bin/env python3
"""3.6x's Part 2 read (README §0.7, §0.14), registered before Part 2 runs.

    python3 -I part2.py <scratch> <ride dir> [--json out.json]

<ride dir>: the shared plans' rides (`big_s1..3.jsonl`, the report's labels `rides.jsonl` by `measure.sh`, and `tw/`).
Today: 3.6j's off rows and labels (`<scratch>/36j/scr/off`, `.../tw`). The 36 Big Compress turns (`compress:left|right`,
seeds 1-3, every wave stood on), paired per ride (seed, wave, script) with today:
  - balance falls by the report's cause rule (19 today), and the other causes beside;
  - the rides that last today (stood, no fall, not cut) and fall under the plan (any cause);
  - the paired heading change toward the steer, tS 1.0 -> 2.5 (`hdg`, the world frame), on rides up at 2.5 in both: the
    median, the mean and its standard error, up / down;
  - "a fixed plan is enough" if the balance falls are at most 9, the paired median is at least 0, and no ride that lasts
    today falls; otherwise "the plan must adapt to the wave".
The test wave's four Compress turns (catch and ride, left and right) are reported beside.
"""
import collections, json, os, statistics as st, sys

S, D = sys.argv[1], sys.argv[2]
OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
OFF = f'{S}/36j/scr/off'
wrap = lambda d: (d + 180) % 360 - 180
side = lambda sc: 1 if sc.endswith(':left') else -1
SCR = ('compress:left', 'compress:right')


def labels(p):
    return {r['id']: r for r in map(json.loads, open(p))} if os.path.exists(p) else {}


def heads(d):
    O = collections.defaultdict(list)
    for seed in (1, 2, 3):
        p = f'{d}/big_s{seed}.jsonl'
        if not os.path.exists(p): continue
        for line in open(p):
            if line.startswith('{"kind":"o"'):
                o = json.loads(line)
                if o['script'] in SCR: O[f"big:s{seed}:w{o['wave']}:{o['script']}"].append(o)
    return O


def at(rows, t, tol=0.009):
    r = min(rows, key=lambda o: abs(o['tS'] - t)) if rows else None
    return r if r and abs(r['tS'] - t) < tol else None


up = lambda r, t: r['stood'] and (not r['fell'] or r['fellAt'] > t) and not r['cut']
lasts = lambda r: r['stood'] and not r['fell'] and not r['cut']


def h25(O, r, k):
    if not r or not up(r, 2.5): return None
    a0, a1 = at(O.get(k, []), 1.0), at(O.get(k, []), 2.5)
    return side(k) * wrap(a1['hdg'] - a0['hdg']) if a0 and a1 else None


T, P = labels(f'{OFF}/rides.jsonl'), labels(f'{D}/rides.jsonl')
OT, OP = heads(OFF), heads(D)
ids = sorted(k for k in T if k.startswith('big:') and T[k]['script'] in SCR and T[k]['stood'])
cnt = lambda L, c: sum(1 for k in ids if k in L and L[k]['fell'] and L[k]['cause'] == c)
miss = [k for k in ids if k not in P]
broke = [k for k in ids if lasts(T[k]) and k in P and P[k]['fell']]
pairs = [(k, h25(OP, P.get(k), k) - h25(OT, T[k], k)) for k in ids if h25(OT, T[k], k) is not None and h25(OP, P.get(k), k) is not None]
d = [x for _, x in pairs]
med = st.median(d) if d else None
mean = st.mean(d) if d else None
se = (st.stdev(d) / len(d) ** 0.5) if len(d) > 1 else None
bal = cnt(P, 'balance')
enough = bal <= 9 and med is not None and med >= 0 and not broke
print('# 3.6x Part 2: the shared plans on the 36 Big Compress turns, paired with today\n')
print(f'*Big Compress turns stood on today: {len(ids)} (missing under the plan: {len(miss)}).*\n')
print('| | today | the shared plans |')
print('| --- | --- | --- |')
for c in ('balance', 'whitewater', 'wave'):
    print(f'| {c} falls | {cnt(T, c)} | {cnt(P, c)} |')
print(f"| rides that last | {sum(1 for k in ids if lasts(T[k]))} | {sum(1 for k in ids if k in P and lasts(P[k]))} |")
print(f"| rides lasting today that fall under the plan | - | {len(broke)} ({', '.join(broke) or 'none'}) |")
print(f"| paired heading change tS 1.0 -> 2.5 (plan - today), rides up at 2.5 in both | - | median {med if med is None else round(med, 2)}, mean {mean if mean is None else round(mean, 2)} +- {se if se is None else round(se, 2)} ({len(d)}; {sum(1 for x in d if x > 0)} up / {sum(1 for x in d if x < 0)} down) |")
print(f"\n**{'A fixed plan is enough' if enough else 'The plan must adapt to the wave'}** (balance falls {bal} against the line of 9; the paired median {med if med is None else round(med, 2)} against 0; {len(broke)} lasting rides lost against 0).\n")
print('| ride | today | the shared plans | heading at 2.5 today / plan |')
print('| --- | --- | --- | --- |')
fm = lambda r: '-' if not r else ('lasts' if lasts(r) else f"{r['cause']} at {r['fellAt']:.2f}" if r['fell'] else 'cut')
for k in ids:
    a, b = h25(OT, T[k], k), h25(OP, P.get(k), k)
    print(f"| `{k}` | {fm(T[k])} | {fm(P.get(k))} | {'-' if a is None else f'{a:.1f}'} / {'-' if b is None else f'{b:.1f}'} |")
TT, TP = labels(f'{OFF}/tw/rides.jsonl'), labels(f'{D}/tw/rides.jsonl')
print('\n## The test wave (beside)\n\n| ride | today | the shared plans |\n| --- | --- | --- |')
for k in sorted(x for x in TT if x.split(':', 1)[1] in SCR):
    print(f'| `{k}` | {fm(TT[k])} | {fm(TP.get(k))} |')
if OUT: json.dump({'balance': bal, 'today': cnt(T, 'balance'), 'broke': broke, 'pairs': pairs, 'median': med, 'enough': enough}, open(OUT, 'w'), indent=1)
