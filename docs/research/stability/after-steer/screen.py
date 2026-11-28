#!/usr/bin/env python3
"""3.6p's screening reader (README §2.5), written and committed before any arm's ride existed.

    python3 -I screen.py --baseline <baseline-full.json> OFF=<dir> NAME=<dir> ...

Each <dir> holds the probe's big_s1..3.jsonl with its rides.jsonl (stability-report --reuse --only big) and tw/ with the
test wave's eight deep turns and their rides.jsonl (--only tw-), as 3.6j's measure.sh leaves them. OFF is the control.
Per configuration:
  line 2: balance falls after the steer (the report's cause rule; tS >= 2.0) in the bench (Big compress|crouch:left|right +
          the test wave's eight), hisway:left|right and release0:left|right (Big); pooled, and each against OFF.
          Passes when pooled <= floor(2/3 x OFF's pooled) and no place has more than OFF's.
  line 3: balance falls during the steer (tS in [1.0, 2.0)) in each of the three, none more than OFF's; and the balance falls
          of compress|crouch:straight on Big (36 rides) at most 2.
  line 1 (screening's count, the line itself is the full report's): the benchmark's rule (scripts/stability-report.ts)
          against the baseline over every ride the screen carries that the baseline has.
  beside: tall none:left|right and Snap snap:left|right falls during / after; whether each ride's frames before tS 2.0 are
          identical to OFF's (the switch acts only once the stick is centred); how many frames the switch acted on (asOn).
"""
import argparse, collections, json, os

ap = argparse.ArgumentParser()
ap.add_argument('--baseline', required=True)
ap.add_argument('configs', nargs='+')
a = ap.parse_args()

DEEP = ['compress:left', 'compress:right', 'crouch:left', 'crouch:right']
PLACES = {'bench': DEEP, 'hisway': ['hisway:left', 'hisway:right'], 'release0': ['release0:left', 'release0:right'],
          'tall': ['none:left', 'none:right'], 'snap': ['snap:left', 'snap:right'], 'straight': ['compress:straight', 'crouch:straight']}
KEYS = ('vW', 'crs', 'yaw', 'res', 'bank', 'roll', 'ask', 'aRaw', 'tw', 'cA')


def rides_of(d):
    out = {}
    for p in (os.path.join(d, 'rides.jsonl'), os.path.join(d, 'tw', 'rides.jsonl')):
        if os.path.exists(p):
            for line in open(p):
                r = json.loads(line)
                out[r['id']] = r
    return out


def early_frames(d):
    """Per ride: the f and o rows before tS 2.0 (a few fields), and the count of o rows with asOn = 1."""
    fr = collections.defaultdict(list)
    acted = collections.Counter()
    files = [(os.path.join(d, f'big_s{s}.jsonl'), f'big:s{s}') for s in (1, 2, 3)]
    twd = os.path.join(d, 'tw')
    if os.path.isdir(twd):
        for n in sorted(os.listdir(twd)):
            if n.startswith('tw-') and n.endswith('.jsonl') and 'twin' not in n:
                g, rest = n[:-6].split('_', 1)
                files.append((os.path.join(twd, n), f"{g}:{rest.replace('_', ':')}"))
    for p, tag in files:
        if not os.path.exists(p):
            continue
        for line in open(p):
            if not (line.startswith('{"kind":"f"') or line.startswith('{"kind":"o"')):
                continue
            o = json.loads(line)
            rid = f"{tag}:w{o['wave']}:{o['script']}" if tag.startswith('big') else tag
            if o.get('asOn'):
                acted[rid] += 1
            if o['tS'] < 2.0 - 1e-9:
                fr[rid].append(tuple([o['kind'], o['tS']] + [o.get(k) for k in KEYS]))
    return fr, acted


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
        if r['fell'] and r['cause'] == 'balance':
            c[(p, 'balance')] += 1
            t = r['fellAt']
            c[(p, 'during' if 1.0 <= t < 2.0 else 'after' if t >= 2.0 else 'before')] += 1
    return c


base = json.load(open(a.baseline))['rides']
RESERVE_DROP, LATER = 0.10, 0.25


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


cfgs = [c.split('=', 1) for c in a.configs]
off_name, off_dir = cfgs[0]
offR = rides_of(off_dir)
offC = counts(offR)
offF, _ = early_frames(off_dir)
print('| configuration | bench after (during) | hisway after (during) | release0 after (during) | pooled after (line 2: <= %d, none worse) | straight balance falls (<= 2 of 36) | tall after (during) | Snap after (during) | screening regressions | rides identical to off before tS 2.0 | frames acted on (rides) |' % ((2 * (offC[('bench', 'after')] + offC[('hisway', 'after')] + offC[('release0', 'after')])) // 3))
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
details = {}
for name, d in cfgs:
    R = rides_of(d)
    C = counts(R)
    F, acted = early_frames(d)
    pooled = sum(C[(p, 'after')] for p in ('bench', 'hisway', 'release0'))
    offp = sum(offC[(p, 'after')] for p in ('bench', 'hisway', 'release0'))
    l2 = pooled <= (2 * offp) // 3 and all(C[(p, 'after')] <= offC[(p, 'after')] for p in ('bench', 'hisway', 'release0'))
    l3 = all(C[(p, 'during')] <= offC[(p, 'during')] for p in ('bench', 'hisway', 'release0')) and C[('straight', 'balance')] <= 2
    same = sum(1 for k in F if k in offF and F[k] == offF[k])
    tot = sum(1 for k in F if k in offF)
    reg = regressions(R)
    details[name] = reg
    cell = lambda p: f"{C[(p, 'after')]} ({C[(p, 'during')]})"
    print(f"| {name} | {cell('bench')} | {cell('hisway')} | {cell('release0')} | {pooled} ({'meets' if l2 else 'fails'}) | {C[('straight', 'balance')]} of {C[('straight', 'rides')]} (line 3 {'meets' if l3 else 'fails'}) | {cell('tall')} | {cell('snap')} | {len(reg)} | {same} of {tot} | {sum(acted.values())} ({len(acted)}) |")
for name, reg in details.items():
    if reg:
        print(f'\n{name} regressions: ' + '; '.join(reg))
