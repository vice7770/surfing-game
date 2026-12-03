"""3.8q, before registration: from 3.8n's rows only (braced, D1, D2), the facts the thresholds are set from.
(1) the rail toward the steer (side x o.rail, deg) and the rider's moment (side x o.pM, N m) against time from the stick's
onset (tS 1.0) on braced's Big b1 steer rides, per stance: when the rail first passes 4, 6, 8, 10, 12 deg, the moment then,
and the time of the largest yaw rate inside the steer; (2) the board's speed through the water (o.vS) at the onset, tS 1.0,
on b1's Compress turns and m8's steered rides, with each ride's fate in braced and D1.
usage: python3 -I pre_rail.py <38n dir>"""
import json, os, statistics as st, sys
A = sys.argv[1]
def side(k): return 1 if k.endswith(':left') else -1 if k.endswith(':right') else 0
def load(d, grp):
    lab = {json.loads(l)['id']: json.loads(l) for l in open(f'{d}/rides.jsonl')}
    o, f = {}, {}
    for s in (1, 2, 3):
        for line in open(f'{d}/{grp}_s{s}.jsonl'):
            if line.startswith('{"kind":"o"'):
                r = json.loads(line); k = f'{grp}:s{s}:w{r["wave"]}:{r["script"]}'
                o.setdefault(k, {})[round(r['tS'] * 60)] = r
            elif line.startswith('{"kind":"f"') and '"ph":"standing"' in line:
                r = json.loads(line); k = f'{grp}:s{s}:w{r["wave"]}:{r["script"]}'
                f.setdefault(k, {})[round(r['tS'] * 60)] = r
    return lab, o, f
def fate(l):
    if not l or not l.get('stood'): return 'no stand'
    return f"{l['cause']} {l['fellAt']:.2f}" if l['fell'] else 'lasts'
def q(xs, p):
    xs = sorted(x for x in xs if x is not None)
    if not xs: return float('nan')
    return xs[min(len(xs) - 1, int(p * (len(xs) - 1) + 0.5))]
lab, o, f = load(f'{A}/runs/b1/braced', 'big')
print('== (1) braced b1: the rail toward the steer after the onset (tS 1.0), per stance')
for stance in ('none', 'compress'):
    ks = [k for k in o if k.split(':')[3] == stance and side(k)]
    print(f'  {stance}: {len(ks)} rides')
    for th in (4, 6, 8, 10, 12):
        ts, ms, none = [], [], 0
        for k in ks:
            rows = o[k]
            n = next((n for n in sorted(rows) if 60 <= n < 120 and side(k) * rows[n]['rail'] >= th), None)
            if n is None: none += 1; continue
            ts.append((n - 60) / 60); ms.append(side(k) * (rows[n].get('pM') or 0))
        print(f'    rail >= {th:2d} deg by REL: {len(ts)} rides (none {none}); time from the onset median {q(ts, .5):.2f} s '
              f'(10-90 % {q(ts, .1):.2f}-{q(ts, .9):.2f}); the moment then {q(ms, .5):.1f} N m')
    pk = []
    for k in ks:
        fr = f.get(k, {})
        s = [(n, side(k) * fr[n]['yaw']) for n in fr if 60 <= n < 120 and fr[n].get('yaw') is not None]
        if s: pk.append((max(s, key=lambda x: x[1])[0] - 60) / 60)
    print(f'    the largest yaw rate inside the steer at +{q(pk, .5):.2f} s (10-90 % {q(pk, .1):.2f}-{q(pk, .9):.2f})')
    for a, b in ((0, .2), (.2, .4), (.4, .7), (.7, 1.0)):
        rl = [st.mean([side(k) * o[k][n]['rail'] for n in o[k] if 60 + a * 60 <= n < 60 + b * 60]) for k in ks
              if any(60 + a * 60 <= n < 60 + b * 60 for n in o[k])]
        pm = [st.mean([side(k) * (o[k][n].get('pM') or 0) for n in o[k] if 60 + a * 60 <= n < 60 + b * 60]) for k in ks
              if any(60 + a * 60 <= n < 60 + b * 60 for n in o[k])]
        print(f'    +{a:.1f}-{b:.1f} s: rail median {q(rl, .5):5.1f} deg, moment {q(pm, .5):5.1f} N m ({len(rl)} rides)')
print('\n== (2) the speed through the water at the onset (o.vS at tS 1.0) and the fates')
d1 = load(f'{A}/runs/b1/D1', 'big')
ks = sorted(k for k in o if k.split(':')[3] == 'compress' and side(k))
vs = [o[k].get(60, {}).get('vS') for k in ks]
print(f'  b1 Compress turns: vS at the onset median {q(vs, .5):.2f} (min {q(vs, 0):.2f}, 10 % {q(vs, .1):.2f}, 90 % {q(vs, .9):.2f})')
for k in ks:
    if fate(lab.get(k)) != fate(d1[0].get(k)):
        print(f'    {k}: vS {o[k].get(60, {}).get("vS")}, braced {fate(lab.get(k))}, D1 {fate(d1[0].get(k))}')
for arm in ('braced', 'D1'):
    lm, om, _ = load(f'{A}/runs/m8/{arm}', 'med')
    if arm == 'braced': bl = lm; bo = om
    ks = sorted(k for k in om if ':hisway:' in k and side(k))
    vs = [om[k].get(60, {}).get('vS') for k in ks]
    print(f'  m8 {arm} steered: vS at the onset median {q(vs, .5):.2f} (min {q(vs, 0):.2f}, max {q(vs, 1):.2f}); {len(ks)} rides')
    if arm == 'D1':
        for k in ks:
            if fate(bl.get(k)) != fate(lm.get(k)):
                print(f'    {k}: vS at onset {om[k].get(60, {}).get("vS")}, braced {fate(bl.get(k))}, D1 {fate(lm.get(k))}')
