#!/usr/bin/env python3
"""3.6s's screening reader (README §0.5), written and committed before any game run of this round.

    python3 -I screen.py --baseline <baseline-full.json> [--json <out>] OFF=<dir> NAME=<dir> ...

Each <dir> holds the slip probe's big_s1..3.jsonl with rides.jsonl (stability-report --reuse --only big) and tw/ with the
test wave's eight deep turns and their rides.jsonl (--only tw-), as 3.6j's measure.sh leaves them. OFF is the control
(this round's own switch-off rows from the same probe). Balance falls by the benchmark's cause rule; during the steer =
fell in [1.0, 2.0) s, after >= 2.0, before < 1.0 (seconds after the first standing frame).

  line 2: falls no worse anywhere: the bench's 80 (Big compress|crouch:left|right + the test wave's eight) <= 47;
          release0:left|right (Big, 36) <= 22; compress|crouch:straight (Big, 36) <= 2.
  line 3 (its course part; line4.py reads the rest): course05 and course10 (the report's) paired with OFF over the 80, means >= 0.
  line 4(a): balance falls during the steer, the bench + release0 pooled, <= floor(0.75 x OFF's pooled).
  screening regressions: the benchmark's rule against the baseline over every ride the screen carries (beside; line 1 is the full report's).
  beside: hisway:left|right (counted once with Compress: frame-identical on Big, 3.6p), tall none:left|right, Snap snap:left|right;
          the straight swing (3.6h's measure: the std of the board's world yaw rate about its centred 15-frame mean over
          tS 0.5-3.0 s, compress|crouch:straight standing through 3.0 s both ways; paired median ratio to OFF);
          the board's slip in the steer (beta; per ride the mean over the o rows at tS 1.25-2.0 s with a lean asked,
          at least 30 frames, of beta x sign(ask): 3.6q's frame, the model's sign in the bench's frame; per stance the median
          over rides, in deg toward the steer = -median x 180/pi), and the reference's slip (rSlip) and the estimate's (pSlip) the same way;
          the ankle at its range or the rail's bite (aSat) and the twist sent at |uT| >= 99.5 N.m, as shares of the o rows at tS 1.0-2.0 s.
"""
import argparse, collections, json, math, os, statistics as st

ap = argparse.ArgumentParser()
ap.add_argument('--baseline', required=True)
ap.add_argument('--json')
ap.add_argument('configs', nargs='+')
a = ap.parse_args()

DEEP = ['compress:left', 'compress:right', 'crouch:left', 'crouch:right']
PLACES = {'bench': DEEP, 'hisway': ['hisway:left', 'hisway:right'], 'release0': ['release0:left', 'release0:right'],
          'tall': ['none:left', 'none:right'], 'snap': ['snap:left', 'snap:right'], 'straight': ['compress:straight', 'crouch:straight']}
STANCE_OF = {'compress:left': 'Compress', 'compress:right': 'Compress', 'crouch:left': 'Crouch', 'crouch:right': 'Crouch',
             'none:left': 'tall', 'none:right': 'tall', 'hisway:left': 'hisway', 'hisway:right': 'hisway',
             'release0:left': 'release0', 'release0:right': 'release0', 'snap:left': 'Snap', 'snap:right': 'Snap'}
D = 180 / math.pi
RESERVE_DROP, LATER = 0.10, 0.25


def rides_of(d):
    out = {}
    for p in (os.path.join(d, 'rides.jsonl'), os.path.join(d, 'tw', 'rides.jsonl')):
        if os.path.exists(p):
            for line in open(p):
                r = json.loads(line)
                out[r['id']] = r
    return out


def place(r):
    if r['group'] in ('tw-catch', 'tw-ride'):
        return 'bench' if r['script'] in DEEP else None
    if r['group'] != 'big':
        return None
    for p, ss in PLACES.items():
        if r['script'] in ss:
            return p
    return None


def counts(R):
    c = collections.Counter()
    for r in R.values():
        p = place(r)
        if not p:
            continue
        c[(p, 'rides')] += 1
        if r['stood'] and r['fell'] and r['cause'] == 'balance':
            c[(p, 'balance')] += 1
            t = r['fellAt']
            c[(p, 'during' if 1.0 <= t < 2.0 else 'after' if t >= 2.0 else 'before')] += 1
    return c


base = json.load(open(a.baseline))['rides']


def regressions(R):
    fail = []
    for b in base:
        c = R.get(b['id'])
        if c is None:
            continue
        lasted = b['stood'] and not b['fell'] and not b['cut']
        if lasted and (not c['stood'] or c['fell']):
            fail.append(f"{b['id']} (lasted; now {'no stand' if not c['stood'] else 'falls %.2f %s' % (c['fellAt'], c['cause'])})")
            continue
        if b['lowest'] is not None and c['lowest'] is not None and c['lowest'] < b['lowest'] - RESERVE_DROP:
            fail.append(f"{b['id']} (reserve {b['lowest']:.3f}->{c['lowest']:.3f})")
        elif b['fell'] and c['fell'] and c['fellAt'] < b['fellAt'] - LATER and c['cause'] == 'balance':
            fail.append(f"{b['id']} (sooner {b['fellAt']:.2f}->{c['fellAt']:.2f})")
    return fail


def paired(now, off, key):
    d = [now[i][key] - off[i][key] for i in off if place(off[i]) == 'bench' and i in now and off[i].get(key) is not None and now[i].get(key) is not None]
    return (st.mean(d) if d else None, len(d))


def frames(d):
    """Per Big ride: the o rows (tS, beta, rSlip, pSlip, ask, aSat, uT) and the f rows' (tS, yaw) of the straight rides."""
    o = collections.defaultdict(list)
    yaw = collections.defaultdict(list)
    for s in (1, 2, 3):
        p = os.path.join(d, f'big_s{s}.jsonl')
        if not os.path.exists(p):
            continue
        for line in open(p):
            if line.startswith('{"kind":"o"'):
                r = json.loads(line)
                o[f"big:s{s}:w{r['wave']}:{r['script']}"].append((r['tS'], r.get('beta'), r.get('rSlip'), r.get('pSlip'), r.get('ask'), r.get('aSat'), r.get('uT')))
            elif line.startswith('{"kind":"f"') and ('"script":"compress:straight"' in line or '"script":"crouch:straight"' in line):
                r = json.loads(line)
                if 'res' in r:
                    yaw[f"big:s{s}:w{r['wave']}:{r['script']}"].append((r['tS'], r['yaw']))
    return o, yaw


def swing(yaw):
    out = {}
    for k, v in yaw.items():
        v.sort()
        if not v or v[-1][0] < 3.0:
            continue
        ys = [y for _, y in v]
        res = [y - st.mean(ys[i - 7:i + 8]) for i, (t, y) in enumerate(v) if 0.5 <= t <= 3.0 and 7 <= i < len(v) - 7]
        if len(res) > 10:
            out[k] = st.pstdev(res)
    return out


def slips(o):
    """Per stance: the median over rides of the per-ride mean of x * sign(ask) at tS 1.25-2.0, for beta, rSlip, pSlip; deg toward the steer."""
    per = collections.defaultdict(lambda: collections.defaultdict(list))
    for rid, rows in o.items():
        script = rid.split(':', 3)[3]
        stance = STANCE_OF.get(script)
        if stance is None:
            continue
        sel = [r for r in rows if 1.25 <= r[0] <= 2.0 + 1e-9 and r[4] is not None and abs(r[4]) > 1e-6 and r[1] is not None]
        if len(sel) < 30:
            continue
        for j, name in ((1, 'beta'), (2, 'rSlip'), (3, 'pSlip')):
            vals = [r[j] * (1 if r[4] > 0 else -1) for r in sel if r[j] is not None]
            if vals:
                per[stance][name].append(st.mean(vals))
    out = {}
    for stance, m in per.items():
        out[stance] = {name: (-st.median(v) * D, len(v)) for name, v in m.items()}
    return out


def limits(o):
    per = collections.defaultdict(lambda: [0, 0, 0])
    for rid, rows in o.items():
        stance = STANCE_OF.get(rid.split(':', 3)[3])
        if stance is None:
            continue
        for r in rows:
            if 1.0 <= r[0] < 2.0:
                per[stance][0] += 1
                per[stance][1] += 1 if r[5] == 1 else 0
                per[stance][2] += 1 if r[6] is not None and abs(r[6]) >= 99.5 else 0
    return {k: (v[1] / v[0] if v[0] else None, v[2] / v[0] if v[0] else None) for k, v in per.items()}


cfgs = [c.split('=', 1) for c in a.configs]
off_name, off_dir = cfgs[0]
offR = rides_of(off_dir)
offC = counts(offR)
offO, offY = frames(off_dir)
offSw = swing(offY)
off_during = offC[('bench', 'during')] + offC[('release0', 'during')]
line4a = (3 * off_during) // 4
out = {}
print(f'| configuration | line 2: bench of 80 (<= 47), during / after / before | release0 of 36 (<= 22), during / after | straight of 36 (<= 2) | line 3: course +0.5 / +1.0 s paired mean (n) | line 4(a): during the steer, bench + release0 (<= {line4a}) | screening regressions | beside: hisway of 36, during / after | tall of 36 | Snap of 36 | swing ratio Compress / Crouch straight (n) |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for name, d in cfgs:
    R = rides_of(d)
    C = counts(R)
    O, Y = frames(d)
    sw = swing(Y)
    ratio = {}
    for which in ('compress:straight', 'crouch:straight'):
        v = [sw[k] / offSw[k] for k in sw if k.endswith(which) and k in offSw and offSw[k] > 0]
        ratio[which] = (st.median(v) if v else None, len(v))
    c05, n05 = paired(R, offR, 'course05')
    c10, n10 = paired(R, offR, 'course10')
    during = C[('bench', 'during')] + C[('release0', 'during')]
    l2 = C[('bench', 'balance')] <= 47 and C[('release0', 'balance')] <= 22 and C[('straight', 'balance')] <= 2
    l3c = c05 is not None and c10 is not None and c05 >= 0 and c10 >= 0
    l4a = during <= line4a
    reg = regressions(R)
    sl = slips(O)
    lim = limits(O)
    out[name] = {'counts': {f'{k[0]}:{k[1]}': v for k, v in C.items()}, 'course05': [c05, n05], 'course10': [c10, n10], 'during': during, 'line2': l2,
                 'line3course': l3c, 'line4a': l4a, 'regressions': reg, 'slip': sl, 'limits': lim, 'swing': ratio}
    fm = lambda x: '-' if x is None else f'{x:+.2f}'
    sr = lambda w: f"{'-' if ratio[w][0] is None else f'{ratio[w][0]:.2f}'} ({ratio[w][1]})"
    print(f"| {name} | {C[('bench', 'balance')]} ({C[('bench', 'during')]} / {C[('bench', 'after')]} / {C[('bench', 'before')]}){'' if l2 else ' **line 2 fails**'} | {C[('release0', 'balance')]} ({C[('release0', 'during')]} / {C[('release0', 'after')]}) | {C[('straight', 'balance')]} of {C[('straight', 'rides')]} | {fm(c05)}° ({n05}) / {fm(c10)}° ({n10}){'' if l3c else ' **fails**'} | {during}{' meets' if l4a else ' fails'} | {len(reg)} | {C[('hisway', 'balance')]} ({C[('hisway', 'during')]} / {C[('hisway', 'after')]}) | {C[('tall', 'balance')]} ({C[('tall', 'during')]} / {C[('tall', 'after')]}) | {C[('snap', 'balance')]} ({C[('snap', 'during')]} / {C[('snap', 'after')]}) | {sr('compress:straight')} / {sr('crouch:straight')} |")
print()
print('The slip in the steer (tS 1.25-2.0 s, deg toward the steer; median over rides (rides)): the board\'s beta / the aim\'s rSlip / the estimate\'s pSlip. The ankle at its range and the twist at 100 N.m, shares of the steer\'s frames (tS 1.0-2.0).')
print()
print('| configuration | Compress | Crouch | tall | hisway | release0 | Snap | ankle at range: Compress / Crouch / tall | twist at 100: Compress / Crouch / tall |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for name, v in out.items():
    sl, lim = v['slip'], v['limits']
    cell = lambda s: ' / '.join(f"{sl[s][k][0]:+.2f}" if k in sl.get(s, {}) else '-' for k in ('beta', 'rSlip', 'pSlip')) + (f" ({sl[s]['beta'][1]})" if 'beta' in sl.get(s, {}) else '')
    sh = lambda s, j: '-' if s not in lim or lim[s][j] is None else f'{100 * lim[s][j]:.0f} %'
    print(f"| {name} | {cell('Compress')} | {cell('Crouch')} | {cell('tall')} | {cell('hisway')} | {cell('release0')} | {cell('Snap')} | {sh('Compress', 0)} / {sh('Crouch', 0)} / {sh('tall', 0)} | {sh('Compress', 1)} / {sh('Crouch', 1)} / {sh('tall', 1)} |")
for name, v in out.items():
    if v['regressions']:
        print(f"\n{name} screening regressions ({len(v['regressions'])}): " + '; '.join(v['regressions']))
if a.json:
    json.dump(out, open(a.json, 'w'), indent=1)
