#!/usr/bin/env python3
"""3.6u's line reader (README §0.6), written and committed before any game run of this round. It decides nothing on its
own: line 2 and line 3's first half are 3.6t's `screen.py`, line 3's second half is 3.6j's `line4.py`, both unchanged and
run beside; this prints what the brief asks beside them and line 4(a).

    python3 -I lines.py --base <baseline-full.json> OFF=<dir> NAME=<dir> ...

Each <dir> as 3.6t's `screen.py` reads it (the probe's big_s1..3.jsonl with the report's rides.jsonl, and tw/ with the test
wave's eight deep turns and their rides.jsonl). The first is off.
  line 3, beside every paired mean: its standard error (the sample sd of the paired differences over sqrt(n)) and its
          up / down count, for (i) `course05` and `course10` (the report's course change toward the steer at +0.5 s and
          +1.0 s after the steer's start) paired with off per stance over the bench (Compress 40, Crouch 40) and standing
          tall (Big `none:left|right`, the control); (ii) `line4.py`'s (a) heading tS 1.0 -> 2.5 and (b) the largest
          change in tS 1.0..3.0, recomputed with line4.py's own rule (the sign from off's lean asked at tS 1.5; rides
          standing at 2.5 / 3.0 in both) per stance (Big): tall, Compress, Crouch; and the turn's pace, the heading
          change from tS 1.0 at tS 1.5, 2.0 and 2.5 paired, on rides standing at that time in both (line4.py's rule).
  line 4(a): balance falls in [1.0, 2.0) s pooled over the bench's 80 and Big `release0:left|right` (36): at most 33
          (a quarter fewer than off's 44, floor(0.75 x 44)).
  beside: regressions against off over every ride both carry (the benchmark's rule: lasted and now falls or no stand; the
          lowest reserve more than 0.10 lower; a balance fall 0.25 s or more sooner), and the balance falls per place.
"""
import argparse, collections, json, math, os, statistics as st

ap = argparse.ArgumentParser()
ap.add_argument('--base', required=True)
ap.add_argument('configs', nargs='+')
a = ap.parse_args()
DEEP = {'Compress': ('compress:left', 'compress:right'), 'Crouch': ('crouch:left', 'crouch:right')}
TALL = ('none:left', 'none:right')
LATER, DROP = 0.25, 0.10


def load(d):
    out = {}
    for p, groups in ((os.path.join(d, 'rides.jsonl'), ('big',)), (os.path.join(d, 'tw', 'rides.jsonl'), ('tw-catch', 'tw-ride'))):
        if os.path.exists(p):
            for line in open(p):
                r = json.loads(line)
                if r['group'] in groups: out[r['id']] = r
    return out


def headings(d):
    fr = collections.defaultdict(list)
    for seed in (1, 2, 3):
        for line in open(os.path.join(d, f'big_s{seed}.jsonl')):
            if not line.startswith('{"kind":"o"'): continue
            o = json.loads(line)
            if o['script'] in TALL + DEEP['Compress'] + DEEP['Crouch']:
                fr[f"big:s{seed}:w{o['wave']}:{o['script']}"].append((o['tS'], o['hdg'], o.get('ask')))
    for v in fr.values(): v.sort()
    return fr


def bal(r): return bool(r and r['stood'] and r['fell'] and r['cause'] == 'balance')
def standing(r, t): return r is not None and r['stood'] and (not r['fell'] or (r['fellAt'] is not None and r['fellAt'] > t))
def wrap(x): return (x + 180) % 360 - 180


def at(rows, t):
    if not rows: return None
    best = min(rows, key=lambda o: abs(o[0] - t))
    return best if abs(best[0] - t) < 0.02 else None


def stat(d):
    if not d: return {'n': 0, 'mean': None, 'se': None, 'up': 0, 'down': 0}
    se = st.stdev(d) / math.sqrt(len(d)) if len(d) > 1 else None
    return {'n': len(d), 'mean': st.mean(d), 'se': se, 'up': sum(1 for x in d if x > 0), 'down': sum(1 for x in d if x < 0)}


def cell(s):
    if s['n'] == 0: return '- (0)'
    se = '-' if s['se'] is None else f"{s['se']:.2f}"
    return f"{s['mean']:+.2f}° ± {se} ({s['n']}; {s['up']} up / {s['down']} down)"


def regress(R, O):
    out = []
    for i, b in O.items():
        c = R.get(i)
        if c is None: continue
        why = []
        if b['stood'] and not b['fell'] and not b['cut'] and (not c['stood'] or c['fell']): why.append('lasted, now ' + ('no stand' if not c['stood'] else f"falls {c['fellAt']:.2f} {c['cause']}"))
        if b['lowest'] is not None and c['lowest'] is not None and c['lowest'] < b['lowest'] - DROP: why.append(f"reserve {b['lowest']:.3f}->{c['lowest']:.3f}")
        if b['fell'] and c['fell'] and c['fellAt'] < b['fellAt'] - LATER and c['cause'] == 'balance': why.append(f"sooner {b['fellAt']:.2f}->{c['fellAt']:.2f}")
        if why: out.append((i, why))
    return out


cfgs = [c.split('=', 1) for c in a.configs]
O = load(cfgs[0][1])
OH = headings(cfgs[0][1])
signs = {}
for k, rows in OH.items():
    m = at(rows, 1.5)
    signs[k] = (1 if m[2] > 0 else -1) if m and m[2] else (1 if k.endswith('left') else -1)
bench = lambda r: r['script'] in DEEP['Compress'] + DEEP['Crouch'] and r['group'] in ('big', 'tw-catch', 'tw-ride')
SEL = {'Compress': lambda r: bench(r) and r['script'] in DEEP['Compress'], 'Crouch': lambda r: bench(r) and r['script'] in DEEP['Crouch'],
       'tall (control)': lambda r: r['group'] == 'big' and r['script'] in TALL}
STANCE_OF = {'tall (control)': TALL, 'Compress': DEEP['Compress'], 'Crouch': DEEP['Crouch']}
print('## line 3 beside its means: the paired mean ± its standard error (n; up / down), toward the steer')
print()
print('| configuration | stance | course +0.5 s | course +1.0 s | (a) heading tS 1.0 -> 2.5 | (b) largest tS 1.0..3.0 | heading at tS 1.5 | at tS 2.0 | at tS 2.5 |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for name, d in cfgs[1:]:
    R = load(d)
    H = headings(d)
    for s, f in SEL.items():
        c = {}
        for key in ('course05', 'course10'):
            c[key] = stat([R[i][key] - O[i][key] for i in O if f(O[i]) and i in R and O[i][key] is not None and R[i][key] is not None])
        A, B, P = [], [], {1.5: [], 2.0: [], 2.5: []}
        for k in OH:
            if k.split(':')[3] + ':' + k.split(':')[4] not in STANCE_OF[s] or k not in H: continue
            sg = signs[k]
            o0, a0 = at(OH[k], 1.0), at(H[k], 1.0)
            if not (o0 and a0): continue
            for t in P:
                o1, a1 = at(OH[k], t), at(H[k], t)
                if o1 and a1 and standing(O.get(k), t) and standing(R.get(k), t):
                    P[t].append(sg * wrap(a1[1] - a0[1]) - sg * wrap(o1[1] - o0[1]))
            if standing(O.get(k), 2.5) and standing(R.get(k), 2.5) and at(OH[k], 2.5) and at(H[k], 2.5):
                A.append(sg * wrap(at(H[k], 2.5)[1] - a0[1]) - sg * wrap(at(OH[k], 2.5)[1] - o0[1]))
            so = [sg * wrap(o[1] - o0[1]) for o in OH[k] if 1.0 <= o[0] <= 3.0]
            sa = [sg * wrap(o[1] - a0[1]) for o in H[k] if 1.0 <= o[0] <= 3.0]
            if standing(O.get(k), 3.0) and standing(R.get(k), 3.0) and so and sa: B.append(max(sa) - max(so))
        print(f"| {name} | {s} | {cell(c['course05'])} | {cell(c['course10'])} | {cell(stat(A))} | {cell(stat(B))} | {cell(stat(P[1.5]))} | {cell(stat(P[2.0]))} | {cell(stat(P[2.5]))} |")
print()
print('## line 4(a): balance falls during the steer, tS [1.0, 2.0), the bench (80) and release0:left|right (36) pooled; at most 33')
print()
print('| configuration | bench during | release0 during | pooled | line 4(a) |')
print('| --- | --- | --- | --- | --- |')
for name, d in cfgs:
    R = load(d)
    b = sum(1 for r in R.values() if bench(r) and bal(r) and 1.0 <= r['fellAt'] < 2.0)
    q = sum(1 for r in R.values() if r['group'] == 'big' and r['script'] in ('release0:left', 'release0:right') and bal(r) and 1.0 <= r['fellAt'] < 2.0)
    print(f"| {name} | {b} | {q} | {b + q} | {'meets' if b + q <= 33 else 'fails'} |")
print()
print('## beside: regressions against off over every ride both carry (the benchmark\'s rule)')
print()
for name, d in cfgs[1:]:
    R = load(d)
    reg = regress(R, O)
    byscript = collections.Counter(R[i]['script'] for i, _ in reg)
    print(f"- {name}: {len(reg)} rides of {sum(1 for i in O if i in R)} ({', '.join(f'{k} {v}' for k, v in sorted(byscript.items()))})")
