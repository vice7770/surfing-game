#!/usr/bin/env python3
"""3.6t's screening reader (README §0.6), written and committed before any game run of this round.

    python3 -I screen.py --base <baseline-full.json> [--json <out>] OFF=<dir> NAME=<dir> ...

Each <dir> holds the probe's big_s1..3.jsonl with its rides.jsonl (stability-report --reuse --only big) and tw/ with the
test wave's eight deep turns and their rides.jsonl (--only tw-), as 3.6j's measure.sh leaves them. The first is off.
Balance falls by the benchmark's cause rule; before = fell < 1.0 s, during = [1.0, 2.0), after >= 2.0 (tS).
  line 2: the bench (Big + the test wave, compress|crouch:left|right, 80 rides) <= 47; release0:left|right (Big, 36) <= 22;
          compress|crouch:straight (Big, 36) <= 2. hisway:left|right beside (counted once: it is Compress on Big).
  line 3 (first half): course05 and course10 (the report's course change toward the steer at +0.5 s and +1.0 s after the
          steer's start) paired with off, per stance over the bench (Compress 40, Crouch 40), each mean >= 0; standing
          tall (none:left|right, Big) and the 80 pooled beside. The second half is 3.6j's line4.py, run beside.
  beside: tall and Snap falls; the screening's regressions (the benchmark's rule against the baseline, over every ride
          the screen carries that the baseline has); the peak yaw rate paired; 3.6h's straight swing (std of the board's
          yaw rate about its centred 15-frame mean, tS 0.5-3.0) as the paired median ratio to off.
"""
import argparse, glob, json, os, statistics as st

ap = argparse.ArgumentParser()
ap.add_argument('--base', required=True)
ap.add_argument('--json')
ap.add_argument('configs', nargs='+')
a = ap.parse_args()
DEEP = {'compress': ('compress:left', 'compress:right'), 'crouch': ('crouch:left', 'crouch:right')}
LATER, DROP = 0.25, 0.10


def load(d):
    out = {}
    for p, groups in ((os.path.join(d, 'rides.jsonl'), ('big',)), (os.path.join(d, 'tw', 'rides.jsonl'), ('tw-catch', 'tw-ride'))):
        if os.path.exists(p):
            for line in open(p):
                r = json.loads(line)
                if r['group'] in groups: out[r['id']] = r
    return out


def place(r):
    s = r['script']
    if s in DEEP['compress'] + DEEP['crouch'] and r['group'] in ('big', 'tw-catch', 'tw-ride'): return 'bench'
    if r['group'] != 'big': return None
    return {'hisway:left': 'hisway', 'hisway:right': 'hisway', 'release0:left': 'release0', 'release0:right': 'release0',
            'compress:straight': 'straight', 'crouch:straight': 'straight', 'none:left': 'tall', 'none:right': 'tall',
            'snap:left': 'snap', 'snap:right': 'snap'}.get(s)


def bal(r):
    return bool(r and r['stood'] and r['fell'] and r['cause'] == 'balance')


def counts(R, p):
    sel = [r for r in R.values() if place(r) == p]
    f = [r for r in sel if bal(r)]
    return {'n': len(sel), 'falls': len(f), 'before': sum(1 for r in f if r['fellAt'] < 1.0), 'during': sum(1 for r in f if 1.0 <= r['fellAt'] < 2.0),
            'after': sum(1 for r in f if r['fellAt'] >= 2.0), 'noStand': sum(1 for r in sel if not r['stood'])}


def regressions(R, base):
    out = []
    for b in base:
        c = R.get(b['id'])
        if c is None: continue
        why = []
        lasted = b['stood'] and not b['fell'] and not b['cut']
        if lasted and (not c['stood'] or c['fell']): why.append('lasted, now ' + ('no stand' if not c['stood'] else f"falls {c['fellAt']:.2f} {c['cause']}"))
        if b['lowest'] is not None and c['lowest'] is not None and c['lowest'] < b['lowest'] - DROP: why.append(f"reserve {b['lowest']:.3f}->{c['lowest']:.3f}")
        if b['fell'] and c['fell'] and c['fellAt'] < b['fellAt'] - LATER and c['cause'] == 'balance': why.append(f"sooner {b['fellAt']:.2f}->{c['fellAt']:.2f}")
        if why: out.append((b['id'], why))
    return out


def paired(R, O, key, sel):
    ids = [i for i in O if sel(O[i]) and i in R]
    d = [R[i][key] - O[i][key] for i in ids if O[i][key] is not None and R[i][key] is not None]
    return {'mean': st.mean(d) if d else None, 'n': len(d), 'up': sum(1 for x in d if x > 0), 'down': sum(1 for x in d if x < 0),
            'onlyOn': sum(1 for i in ids if O[i][key] is None and R[i][key] is not None), 'onlyOff': sum(1 for i in ids if O[i][key] is not None and R[i][key] is None)}


def swing(d):
    out = {}
    for p in glob.glob(os.path.join(d, 'big_s*.jsonl')):
        seed = os.path.basename(p)[5:-6]
        ys = {}
        for line in open(p):
            if not line.startswith('{"kind":"f"'): continue
            if '"script":"compress:straight"' not in line and '"script":"crouch:straight"' not in line: continue
            o = json.loads(line)
            if 'res' not in o: continue
            ys.setdefault(f"big:s{seed}:w{o['wave']}:{o['script']}", []).append((o['tS'], o['yaw']))
        for k, v in ys.items():
            v.sort()
            if not v or v[-1][0] < 3.0: continue
            y = [q for _, q in v]
            res = [q - st.mean(y[i - 7:i + 8]) for i, (t, q) in enumerate(v) if 0.5 <= t <= 3.0 and 7 <= i < len(v) - 7]
            if len(res) > 10: out[k] = st.pstdev(res)
    return out


base = json.load(open(a.base))['rides']
cfgs = [c.split('=', 1) for c in a.configs]
O = load(cfgs[0][1])
Osw = swing(cfgs[0][1])
stance = lambda name: (lambda r: place(r) == 'bench' and r['script'] in DEEP[name])
SEL = {'Compress': stance('compress'), 'Crouch': stance('crouch'), 'bench 80': lambda r: place(r) == 'bench', 'tall': lambda r: place(r) == 'tall'}
rows = []
for name, d in cfgs:
    R = load(d)
    row = {'name': name, **{p: counts(R, p) for p in ('bench', 'release0', 'straight', 'hisway', 'tall', 'snap')}}
    row['turns'] = {s: {k: paired(R, O, k, f) for k in ('course05', 'course10')} for s, f in SEL.items()}
    yp = [R[i]['yawPeak'] - O[i]['yawPeak'] for i in O if place(O[i]) == 'bench' and i in R and O[i]['yawPeak'] is not None and R[i]['yawPeak'] is not None]
    row['yawPeak'] = st.mean(yp) if yp else None
    reg = regressions(R, base)
    row['regressions'] = reg
    row['carried'] = sum(1 for b in base if b['id'] in R)
    sw = swing(d)
    row['swing'] = {}
    for s in ('compress:straight', 'crouch:straight'):
        r_ = [sw[k] / Osw[k] for k in sw if k.endswith(s) and k in Osw and Osw[k] > 0]
        row['swing'][s] = (st.median(r_) if r_ else None, len(r_))
    b, q, s2 = row['bench'], row['release0'], row['straight']
    row['line2'] = b['falls'] <= 47 and q['falls'] <= 22 and s2['falls'] <= 2
    row['line3a'] = all((row['turns'][s][k]['mean'] is not None and row['turns'][s][k]['mean'] >= 0) for s in ('Compress', 'Crouch') for k in ('course05', 'course10'))
    rows.append(row)

f = lambda x, n=2: '-' if x is None else f'{x:+.{n}f}'
c = lambda x: f"{x['falls']} ({x['before']} / {x['during']} / {x['after']})"
print('| configuration | bench of 80 (before / during / after); line <= 47 | release0 of 36; <= 22 | straight deep of 36; <= 2 | line 2 | hisway of 36 (beside) | tall of 36 | Snap of 36 | screening regressions (rides carried) |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for r in rows:
    print(f"| {r['name']} | {c(r['bench'])} | {c(r['release0'])} | {c(r['straight'])} | {'meets' if r['line2'] else 'fails'} | {c(r['hisway'])} | {c(r['tall'])} | {c(r['snap'])} | {len(r['regressions'])} ({r['carried']}) |")
print()
print('| configuration | stance | course +0.5 s paired mean (n; up/down) | course +1.0 s paired mean (n; up/down; only on/off) | line 3, first half |')
print('| --- | --- | --- | --- | --- |')
for r in rows:
    for s in SEL:
        t5, t10 = r['turns'][s]['course05'], r['turns'][s]['course10']
        tag = ('meets' if r['line3a'] else 'fails') if s in ('Compress', 'Crouch') else 'beside'
        print(f"| {r['name']} | {s} | {f(t5['mean'])}° ({t5['n']}; {t5['up']}/{t5['down']}) | {f(t10['mean'])}° ({t10['n']}; {t10['up']}/{t10['down']}; {t10['onlyOn']}/{t10['onlyOff']}) | {tag} |")
print()
for r in rows:
    sw = r['swing']
    print(f"{r['name']}: peak yaw paired over the 80 {f(r['yawPeak'], 1)} deg/s; 3.6h's straight swing, median ratio to off: Compress {f(sw['compress:straight'][0])} ({sw['compress:straight'][1]}), Crouch {f(sw['crouch:straight'][0])} ({sw['crouch:straight'][1]})")
for r in rows:
    if r['regressions']: print(f"{r['name']} regressions: " + '; '.join(f"{i} ({', '.join(w)})" for i, w in r['regressions']))
if a.json: json.dump(rows, open(a.json, 'w'), indent=1)
