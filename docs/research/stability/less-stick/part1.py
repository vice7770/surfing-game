#!/usr/bin/env python3
"""3.6w's Part 1 reader (README §0.6), written and committed before any game run of this round.

    python3 -I part1.py [--json <out.json>] off=<dir> C=<dir> B=<dir> Bp=<dir>

Each <dir> holds the probe's big_s1..3.jsonl of the `part1` set (Canyon Big seeds 1-3, PERIODS 12) and the report's
rides.jsonl (`stability-report.mjs --mode full --reuse --only big`). The first is off; off's L = 1.0 rows are the pair for
every arm and length. A length's scripts: L = 1.0 the plain names (`compress:left`), L = 0.5 / 0.75 `compress@0.5:left`.

Per arm and length L (the full stick from tS 1.0 for L s; tS = s after the first standing frame):
  the bench  = Big `compress|crouch:left|right` (72 rides); his way = Big `hisway:left|right` (36).
  falls      = balance falls by the report's cause rule (stood, fell, cause 'balance'): before the steer (fellAt < 1.0),
               during it [1.0, 1.0 + L), after it (>= 1.0 + L); lasting = stood, did not fall, not cut. Whitewater and wave
               falls are counted beside.
  the turn   = (a) the heading change toward the steer from tS 1.0 to 2.5 (the board's orientation, `hdg`, world frame),
               paired per wave with off's L = 1.0 ride of the same stance and side on the same wave, rides standing at
               2.5 in both; (b) the largest change in tS 1.0..3.0, paired the same way, rides standing at 3.0 in both.
               "Toward the steer": line4.py's rule, the sign of off's L = 1.0 lean asked at tS 1.5 on that wave
               (the script's side if it has none). Reported: the paired median, the mean +- its standard error, n,
               up / down; and the two unpaired medians over the same pairs.
  the release = the body's bank toward the steer (`bank`, the sign of the ride's own lean asked at the steer's middle
               frame with a lean asked) at the release (the frame nearest tS 1.0 + L, within 0.02 s) and its peak over
               [1.0 + L, 1.6 + L], on rides standing at tS 1.6 + L; medians per stance, and the count reaching 49.5 deg.
  the curve  = per arm, over the three lengths: (the paired median heading change at tS 2.5 on the bench, the bench's
               balance falls; during / after), with his way's beside.
The decision (README §0.6): L* = the shortest length at which the arm's paired median heading change at tS 2.5 over the
bench (Compress and Crouch pooled) is >= 0 (at least off's at L = 1.0). At L*: "better at a matched turn" if its bench
falls < off's (L = 1.0), its falls after the steer <= off's, and its his-way falls <= off's; "worse" if its bench falls
> off's; otherwise "level". No L* among the three: "no matched turn" (slower at every length), counts at L = 1.0 reported.
"""
import argparse, collections, json, math, os, statistics as st

ap = argparse.ArgumentParser()
ap.add_argument('--json')
ap.add_argument('configs', nargs='+')
a = ap.parse_args()
LENGTHS = (0.5, 0.75, 1.0)
STANCES = ('compress', 'crouch', 'hisway')
BENCH = ('compress', 'crouch')
SIDES = ('left', 'right')


def sname(stance, L, side):
    return f'{stance}:{side}' if L == 1.0 else f'{stance}@{L:g}:{side}'


def wrap(x): return (x + 180) % 360 - 180


def load(d):
    out = {}
    for line in open(os.path.join(d, 'rides.jsonl')):
        r = json.loads(line)
        if r['group'] == 'big': out[r['id']] = r
    return out


STICK = {}


def frames(d):
    fr = collections.defaultdict(list)
    for seed in (1, 2, 3):
        for line in open(os.path.join(d, f'big_s{seed}.jsonl')):
            # Amendment 1: the stick (`st`) is on the `f` rows, not the `o` rows; kept per ride and frame for `kick`.
            if line.startswith('{"kind":"f"'):
                f = json.loads(line)
                STICK[(d, f"big:s{seed}:w{f['wave']}:{f['script']}", round(f['tS'], 3))] = f.get('st', 0)
                continue
            if not line.startswith('{"kind":"o"'): continue
            o = json.loads(line)
            if o['script'] == 'twin': continue
            fr[f"big:s{seed}:w{o['wave']}:{o['script']}"].append(o)
    for v in fr.values(): v.sort(key=lambda o: o['tS'])
    return fr


def at(rows, t, tol=0.02):
    if not rows: return None
    best = min(rows, key=lambda o: abs(o['tS'] - t))
    return best if abs(best['tS'] - t) < tol else None


def standing(r, t): return r is not None and r['stood'] and (not r['fell'] or (r['fellAt'] is not None and r['fellAt'] > t))
def bal(r): return bool(r and r['stood'] and r['fell'] and r['cause'] == 'balance')


def stat(d):
    if not d: return {'n': 0, 'median': None, 'mean': None, 'se': None, 'up': 0, 'down': 0}
    se = st.stdev(d) / math.sqrt(len(d)) if len(d) > 1 else None
    return {'n': len(d), 'median': st.median(d), 'mean': st.mean(d), 'se': se, 'up': sum(1 for x in d if x > 0), 'down': sum(1 for x in d if x < 0)}


def cell(s):
    if s['n'] == 0: return '- (0)'
    se = '-' if s['se'] is None else f"{s['se']:.2f}"
    return f"median {s['median']:+.2f}°, mean {s['mean']:+.2f}° ± {se} ({s['n']}; {s['up']} up / {s['down']} down)"


cfgs = [c.split('=', 1) for c in a.configs]
R = {n: load(d) for n, d in cfgs}
F = {n: frames(d) for n, d in cfgs}
OFF = cfgs[0][0]


def key(seed_wave, stance, L, side): return f'{seed_wave}:{sname(stance, L, side)}'


# The pairs: every (seed, wave) on which off's L = 1.0 ride of a stance and side stood.
waves = sorted({':'.join(i.split(':')[:3]) for i in R[OFF]})
sign = {}
for sw in waves:
    for s in STANCES:
        for side in SIDES:
            k = key(sw, s, 1.0, side)
            m = at(F[OFF].get(k), 1.5)
            sign[(sw, s, side)] = (1 if m['ask'] > 0 else -1) if m and m.get('ask') else (1 if side == 'left' else -1)


def heading(name, sw, s, L, side, t):
    rows = F[name].get(key(sw, s, L, side))
    a0, a1 = at(rows, 1.0), at(rows, t)
    if not (a0 and a1): return None
    return sign[(sw, s, side)] * wrap(a1['hdg'] - a0['hdg'])


def largest(name, sw, s, L, side):
    rows = F[name].get(key(sw, s, L, side))
    a0 = at(rows, 1.0)
    if not a0: return None
    v = [sign[(sw, s, side)] * wrap(o['hdg'] - a0['hdg']) for o in rows if 1.0 <= o['tS'] <= 3.0]
    return max(v) if v else None


def turn(name, L, stances):
    A, B, ua, uo = [], [], [], []
    for sw in waves:
        for s in stances:
            for side in SIDES:
                ro, rr = R[OFF].get(key(sw, s, 1.0, side)), R[name].get(key(sw, s, L, side))
                if standing(ro, 2.5) and standing(rr, 2.5):
                    h, ho = heading(name, sw, s, L, side, 2.5), heading(OFF, sw, s, 1.0, side, 2.5)
                    if h is not None and ho is not None: A.append(h - ho); ua.append(h); uo.append(ho)
                if standing(ro, 3.0) and standing(rr, 3.0):
                    h, ho = largest(name, sw, s, L, side), largest(OFF, sw, s, 1.0, side)
                    if h is not None and ho is not None: B.append(h - ho)
    return stat(A), stat(B), (st.median(ua) if ua else None), (st.median(uo) if uo else None)


def falls(name, L, stances):
    ids = [i for i, r in R[name].items() if r['script'] in {sname(s, L, side) for s in stances for side in SIDES}]
    rs = [R[name][i] for i in ids]
    b = [r for r in rs if bal(r)]
    return {'rides': len(rs), 'falls': len(b), 'before': sum(1 for r in b if r['fellAt'] < 1.0),
            'during': sum(1 for r in b if 1.0 <= r['fellAt'] < 1.0 + L - 1e-9), 'after': sum(1 for r in b if r['fellAt'] >= 1.0 + L - 1e-9),
            'lasting': sum(1 for r in rs if r['stood'] and not r['fell'] and not r['cut']),
            'whitewater': sum(1 for r in rs if r['stood'] and r['fell'] and r['cause'] == 'whitewater'),
            'wave': sum(1 for r in rs if r['stood'] and r['fell'] and r['cause'] == 'wave'),
            'stood': sum(1 for r in rs if r['stood'])}


def release(name, L, s):
    rel, pk, n49 = [], [], 0
    for i, rows in F[name].items():
        if rows[0]['script'] not in {sname(s, L, side) for side in SIDES}: continue
        r = R[name].get(i)
        if not standing(r, 1.6 + L): continue
        lean = [o for o in rows if 1.0 <= o['tS'] < 1.0 + L and o.get('ask')]
        if not lean: continue
        g = 1 if lean[len(lean) // 2]['ask'] > 0 else -1
        o0 = at(rows, 1.0 + L)
        win = [g * o['bank'] for o in rows if 1.0 + L - 1e-9 <= o['tS'] <= 1.6 + L + 1e-9]
        if o0 is None or not win: continue
        rel.append(g * o0['bank']); pk.append(max(win)); n49 += max(win) >= 49.5
    return {'n': len(rel), 'bank': st.median(rel) if rel else None, 'peak': st.median(pk) if pk else None, 'n49': n49}


def kick(name, L, s):
    """Beside: the commands' step across the release, |u(next frame) - u(previous frame)| about the frame nearest
    tS 1.0 + L, for the ankle's raw command (`uRaw`, rad) and the twist's (`uRawT`, N.m); medians over rides standing at
    1.0 + L + 0.1. And the share's frames: with a lean asked and the stick centred (`st` 0), how many have `sOn` 1."""
    da, dt, shared, centred = [], [], 0, 0
    d = dict(cfgs)[name]
    for i, rows in F[name].items():
        if rows[0]['script'] not in {sname(s, L, side) for side in SIDES}: continue
        for o in rows:
            stick = STICK.get((d, i, round(o['tS'], 3)))
            if o.get('ask') and stick is not None and abs(stick) <= 0.05 and 'sOn' in o:
                centred += 1; shared += o['sOn']
        if not standing(R[name].get(i), 1.1 + L): continue
        j = min(range(len(rows)), key=lambda k: abs(rows[k]['tS'] - (1.0 + L)))
        if 0 < j < len(rows) - 1 and abs(rows[j]['tS'] - (1.0 + L)) < 0.02 and rows[j + 1].get('uRaw') is not None and rows[j - 1].get('uRaw') is not None:
            da.append(abs(rows[j + 1]['uRaw'] - rows[j - 1]['uRaw']))
            if rows[j + 1].get('uRawT') is not None and rows[j - 1].get('uRawT') is not None: dt.append(abs(rows[j + 1]['uRawT'] - rows[j - 1]['uRawT']))
    return {'n': len(da), 'ankle': st.median(da) if da else None, 'twist': st.median(dt) if dt else None, 'centredLeanFrames': centred, 'shareOnThere': shared}


out = {'arms': {}, 'decision': {}}
f1 = lambda x, n=1: '-' if x is None else f'{x:.{n}f}'
print('# 3.6w Part 1: the matched turn (Canyon Big seeds 1-3, his address; off = this round\'s off at L = 1.0)')
print()
print('## Falls per arm and length (balance falls by the report\'s cause rule: before / during [1.0, 1.0+L) / after; lasting; whitewater, wave beside)')
print()
print('| arm | L (s) | bench (72): falls (before / during / after), lasting; ww, wave | his way (36): the same |')
print('| --- | --- | --- | --- |')
for n, _ in cfgs:
    out['arms'][n] = {}
    for L in LENGTHS:
        fb, fh = falls(n, L, BENCH), falls(n, L, ('hisway',))
        out['arms'][n][str(L)] = {'bench': fb, 'hisway': fh}
        c = lambda x: f"{x['falls']} ({x['before']} / {x['during']} / {x['after']}) of {x['rides']}, lasting {x['lasting']}; {x['whitewater']}, {x['wave']}"
        print(f'| {n} | {L:g} | {c(fb)} | {c(fh)} |')
print()
print('## The turn, paired with off at L = 1.0 on the same wave (toward the steer)')
print()
print('| arm | L (s) | stance | (a) heading tS 1.0 -> 2.5, paired | unpaired medians: arm / off | (b) largest tS 1.0..3.0, paired |')
print('| --- | --- | --- | --- | --- | --- |')
for n, _ in cfgs:
    for L in LENGTHS:
        for lab, ss in (('bench (Compress + Crouch)', BENCH), ('Compress', ('compress',)), ('Crouch', ('crouch',)), ('his way', ('hisway',))):
            A, B, ua, uo = turn(n, L, ss)
            out['arms'][n][str(L)].setdefault('turn', {})[lab] = {'a': A, 'b': B, 'armMedian': ua, 'offMedian': uo}
            print(f'| {n} | {L:g} | {lab} | {cell(A)} | {f1(ua, 2)} / {f1(uo, 2)} | {cell(B)} |')
print()
print('## The release: the body\'s bank toward the steer at tS 1.0 + L and its peak over the next 0.6 s (rides standing at 1.6 + L; medians)')
print()
print('| arm | L (s) | Compress: bank / peak (n); >= 49.5° | Crouch | his way |')
print('| --- | --- | --- | --- | --- |')
for n, _ in cfgs:
    for L in LENGTHS:
        cells = []
        for s in STANCES:
            x = release(n, L, s)
            out['arms'][n][str(L)].setdefault('release', {})[s] = x
            cells.append(f"{f1(x['bank'])}° / {f1(x['peak'])}° ({x['n']}); {x['n49']}")
        print(f"| {n} | {L:g} | {' | '.join(cells)} |")
print()
print('## Beside: the commands\' step across the release (median |u(+1 frame) - u(-1 frame)| about tS 1.0 + L: ankle raw, rad / twist raw, N.m; rides standing at 1.1 + L), and the share\'s frames with a lean asked and the stick centred (sOn 1 of all such frames)')
print()
print('| arm | L (s) | Compress | Crouch | his way |')
print('| --- | --- | --- | --- | --- |')
for n, _ in cfgs:
    for L in LENGTHS:
        cells = []
        for s in STANCES:
            x = kick(n, L, s)
            out['arms'][n][str(L)].setdefault('kick', {})[s] = x
            cells.append(f"{f1(x['ankle'], 4)} / {f1(x['twist'], 2)} ({x['n']}); sOn {x['shareOnThere']} of {x['centredLeanFrames']}")
        print(f"| {n} | {L:g} | {' | '.join(cells)} |")
print()
print('## The curve: per arm, the bench\'s paired median heading change at tS 2.5 against its balance falls (during / after), his way beside')
print()
print('| arm | L = 0.5 | L = 0.75 | L = 1.0 |')
print('| --- | --- | --- | --- |')
for n, _ in cfgs:
    cells = []
    for L in LENGTHS:
        x = out['arms'][n][str(L)]
        A = x['turn']['bench (Compress + Crouch)']['a']
        cells.append(f"{f1(A['median'], 2)}°: {x['bench']['falls']} ({x['bench']['during']} / {x['bench']['after']}); his way {x['hisway']['falls']}")
    print(f"| {n} | {' | '.join(cells)} |")
print()
print('## The decision (README §0.6)')
print()
o = out['arms'][OFF]['1.0']
for n, _ in cfgs[1:]:
    med = lambda L: out['arms'][n][str(L)]['turn']['bench (Compress + Crouch)']['a']['median']
    Ls = [L for L in LENGTHS if med(L) is not None and med(L) >= 0]
    if not Ls:
        x = out['arms'][n]['1.0']
        call = 'no matched turn (slower at every length)'
        out['decision'][n] = {'Lstar': None, 'call': call}
        print(f"- **{n}**: {call}; at L = 1.0 bench {x['bench']['falls']} (after {x['bench']['after']}), his way {x['hisway']['falls']}; off {o['bench']['falls']} (after {o['bench']['after']}), his way {o['hisway']['falls']}")
        continue
    Ls_ = min(Ls)
    x = out['arms'][n][str(Ls_)]
    better = x['bench']['falls'] < o['bench']['falls'] and x['bench']['after'] <= o['bench']['after'] and x['hisway']['falls'] <= o['hisway']['falls']
    worse = x['bench']['falls'] > o['bench']['falls']
    call = 'better at a matched turn' if better else 'worse at a matched turn' if worse else 'level'
    out['decision'][n] = {'Lstar': Ls_, 'call': call, 'bench': x['bench'], 'hisway': x['hisway'], 'off': {'bench': o['bench'], 'hisway': o['hisway']}}
    print(f"- **{n}**: L* = {Ls_:g} s (paired median {x['turn']['bench (Compress + Crouch)']['a']['median']:+.2f}°); bench falls {x['bench']['falls']} against off's {o['bench']['falls']}, after the steer {x['bench']['after']} against {o['bench']['after']}, his way {x['hisway']['falls']} against {o['hisway']['falls']}: **{call}**")
if a.json:
    json.dump(out, open(a.json, 'w'), indent=1)
