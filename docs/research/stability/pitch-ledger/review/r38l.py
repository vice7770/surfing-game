"""Coordinator's own reading of 3.8l (independent of the builder's tools; the advisor's 2D copy of the game's hull law,
game_hull_2d.py, is the round's registered reference and is used as is). Raw rows: <scratch>/38l/.
1. Closure: max |pcl| (the pair attribution against the solve) and |psp| over every p row of every arm read.
2. Canyon Big, braced, b2 and b1: phases (straight tS 0.5-1.0 every script; REL -> +0.5 and +0.5 -> +1.5 on the left and
   right scripts), frames within 0.25 s of a fall dropped; medians of vS, roll, the axis attack (asin(-u.bu/|u|), u = the
   board's velocity less the water's), N/W, Nz, Gz, Cz, Lz and the moments; the law at the phase's medians; the gap by roll
   (6-10 m/s, t >= 1, steered).
3. The glide (braced2, dry2), Compress: per target, frames within 0.3 m/s: v, attack, Nz, L+B; the law at them; the moments;
   Savitsky at the wetted beam A/Lw (lcg at the hull centre Lz, and at the load's centre as a check) for the slow end.
4. The what-ifs W1s and W2 against braced on b2 and b1: vS paired at REL+0.5 and REL+1.5 (both up: o rows end at the fall),
   H toward the steer from tS 1.0 by 3.0 (b2) or 2.5 (b1), wrapped, per stance; balance falls within the hold per stance;
   rides stood; the trim by speed bin."""
import json, math, os, statistics as st, sys
R = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38l'
sys.path.insert(0, f'{R}/advisor')
import contextlib, io
with contextlib.redirect_stdout(io.StringIO()):
    import game_hull_2d as gh
    from savitsky_ref import trim as sav
G = 9.81
wrap = lambda d: (d + 180) % 360 - 180
def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')
def law(V, x, N):
    gh.MR = N / G - gh.MB
    r = gh.equilibrium(V, x)
    return math.degrees(r[0][0]) if r else float('nan')
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def canyon(folder):
    """Every standing frame of every seed: dict with the fields needed; plus the rides (seed, script, wave) -> summary."""
    F, rides = [], {}
    for name in sorted(os.listdir(folder)):
        if not (name.endswith('.jsonl') and '_s' in name): continue
        B, O, P = {}, {}, []
        for line in open(os.path.join(folder, name)):
            k = line[9:11]
            if k not in ('co', 'su', 'b"', 'o"', 'p"'): continue
            d = json.loads(line); kind = d['kind']
            if kind == 'control': rel = d['turnAt'] + d['turnFor']; hold = d['hold']; seed = d['seed']
            elif kind == 'summary': rides[(seed, d['script'], d['wave'])] = dict(stand=d['stand'], fell=d['fellAfterStand'], cause=d['cause'], hold=hold, rel=rel, o=[])
            elif kind == 'b': B[(d['script'], d['wave'], d['tS'])] = d
            elif kind == 'o': O[(d['script'], d['wave'], d['tS'])] = d
            elif kind == 'p': P.append(d)
        for key, o in O.items(): rides[(seed,) + key[:2]]['o'].append(o)
        for p in P:
            key = (p['script'], p['wave'], p['tS']); b, o = B.get(key), O.get(key)
            if not b or not o: continue
            u = [x - y for x, y in zip(b['vb'], b['w'])]; U = math.sqrt(dot(u, u))
            if U < 0.5: continue
            r = rides[(seed,) + key[:2]]
            F.append(dict(seed=seed, script=p['script'], t=p['tS'], rel=rel, fell=r['fell'], vS=o['vS'], roll=abs(o['roll']),
                          att=math.degrees(math.asin(max(-1, min(1, -dot(u, b['bu']) / U)))), N=p['L'] + p['B'], W=(b['mb'] + b['mr']) * G,
                          Nz=p['Nz'], Gz=p['Gz'], Cz=p['Cz'], Lz=p['Lz'], mFt=p['mFt'], mP=p['mP'], mB=p['mB'], mFin=p['mFin'], mFr=p['mFr'],
                          mHip=p['mHip'], mCpl=p['mCpl'], mGy=p['mGy'], pcl=abs(p['pcl']), psp=abs(p['psp'])))
    for r in rides.values(): r['o'].sort(key=lambda x: x['tS'])
    return F, rides
steered = lambda s: s.endswith(':left') or s.endswith(':right')
nofall = lambda f: not (f['fell'] is not None and f['t'] > f['fell'] - 0.25)
def row(fs, label):
    V, Nz, N = med([f['vS'] for f in fs]), med([f['Nz'] for f in fs]), med([f['N'] for f in fs])
    a = med([f['att'] for f in fs]); lw = law(V, Nz, N)
    m = {k: med([f[k] for f in fs]) for k in ('mFt', 'mP', 'mB', 'mFin', 'mFr', 'mHip', 'mCpl', 'mGy')}
    print(f'  {label:18s} n {len(fs):5d} vS {V:5.2f} roll {med([f["roll"] for f in fs]):5.1f} att {a:5.2f} N/W {med([f["N"]/f["W"] for f in fs if f["N"] is not None]):4.2f} '
          f'Nz {Nz:5.3f} Gz {med([f["Gz"] for f in fs]):5.3f} Cz {med([f["Cz"] for f in fs]):5.3f} Lz {med([f["Lz"] for f in fs]):5.3f} | law {lw:5.2f} gap {a - lw:+5.2f} | '
          + ' '.join(f'{k} {v:+6.1f}' for k, v in m.items()))
ARMS = {}
print('== 1-2. Canyon Big, braced')
for bench in ('b2', 'b1'):
    F, rides = canyon(f'{R}/runs/{bench}/braced'); ARMS[(bench, 'braced')] = (F, rides)
    print(f'{bench}: frames {len(F)}, closure max |pcl| {max(f["pcl"] for f in F):.1e}, |psp| {max(f["psp"] for f in F):.1e}')
    row([f for f in F if 0.5 <= f['t'] < 1.0 and nofall(f)], 'straight 0.5-1.0')
    row([f for f in F if steered(f['script']) and f['rel'] <= f['t'] < f['rel'] + 0.5 and nofall(f)], 'REL -> +0.5')
    row([f for f in F if steered(f['script']) and f['rel'] + 0.5 <= f['t'] < f['rel'] + 1.5 and nofall(f)], 'REL+0.5 -> +1.5')
    for lo, hi in ((0, 5), (35, 60)):
        row([f for f in F if steered(f['script']) and f['t'] >= 1 and 6 <= f['vS'] < 10 and lo <= f['roll'] < hi and nofall(f)], f'roll {lo}-{hi}, 6-10 m/s')
print('== 3. the glide, Compress')
for arm in ('braced2', 'dry2'):
    rows = [json.loads(l) for l in open(f'{R}/glide/{arm}.jsonl')]
    g = [d for d in rows if d['kind'] == 'g']
    print(f'{arm}: rows {len(g)}, closure max |pcl| {max(abs(d["pcl"]) for d in g):.1e}')
    for target in (10, 9, 8, 7, 6.5, 6, 5.5, 5, 4.5):
        x = [d for d in g if d['stance'] == 'compress' and d['target'] == target and abs(d['v'] - target) <= 0.3]
        if len(x) < 30: print(f'  {target:4} n {len(x)}'); continue
        mean = lambda k: st.mean([d[k] for d in x])
        V, N, Nz, a = mean('v'), mean('L') + mean('B'), mean('Nz'), mean('att')
        lw = law(V, Nz, N); beam = mean('A') / mean('Lw')
        lc = (mean('L') * mean('Lz') + mean('B') * mean('Bz')) / N
        print(f'  {target:4} n {len(x):3d} v {V:5.2f} L+B {N:4.0f} att {a:5.2f} Nz {Nz:5.3f} | law {lw:5.2f} gap {a - lw:+5.2f} | '
              f'Sav b={beam:4.3f} lcg Lz {sav(N, V, beam, mean("Lz"))[0]:5.2f} lcg L+B {sav(N, V, beam, lc)[0]:5.2f} (+1.2..1.9 rocker) | '
              + ' '.join(f'{k} {mean(k):+6.1f}' for k in ('mFt', 'mP', 'mB', 'mFr', 'mFin', 'mAm', 'mRad', 'mGy', 'mHip', 'mCpl')))
print('== 4. the what-ifs against braced')
def at(o, t):
    if not o: return None
    b = min(o, key=lambda d: abs(d['tS'] - t)); return b if abs(b['tS'] - t) < 0.05 else None
for arm in ('w1s', 'w2'):
    for bench, hat in (('b2', 3.0), ('b1', 2.5)):
        F, rides = canyon(f'{R}/runs/{arm}/{bench}'); Fb, base = ARMS[(bench, 'braced')]
        stood = lambda rs: sum(1 for r in rs.values() if r['stand'] is not None)
        print(f'{arm} {bench}: rides stood {stood(rides)} / base {stood(base)}; closure max |pcl| {max(f["pcl"] for f in F):.1e}')
        rel = next(iter(rides.values()))['rel']
        out = {}
        for key in sorted(set(rides) & set(base)):
            a, b = rides[key], base[key]
            if not a['o'] or not b['o']: continue
            s = key[1]
            if steered(s):
                for nm, t in (('vS REL+0.5', rel + 0.5), ('vS REL+1.5', rel + 1.5)):
                    x, y = at(a['o'], t), at(b['o'], t)
                    if x and y: out.setdefault(nm, []).append(x['vS'] - y['vS'])
                side = 1 if s.endswith(':left') else -1
                H = lambda r: side * wrap(at(r['o'], hat)['hdg'] - at(r['o'], 1.0)['hdg']) if at(r['o'], 1.0) and at(r['o'], hat) else None
                ha, hb = H(a), H(b)
                if ha is not None and hb is not None: out.setdefault(f'H by {hat} {s.split(":")[0]}', []).append(ha - hb)
        for nm, xs in out.items(): print(f'  {nm:20s} {med(xs):+6.2f} ({len(xs)} pairs; {sum(1 for x in xs if x > 0)} up, {sum(1 for x in xs if x < 0)} down)')
        falls = lambda rs: {st_: sum(1 for (sd, s, w), r in rs.items() if s.split(':')[0] == st_ and r['fell'] is not None and r['cause'] == 'balance' and r['fell'] <= r['hold']) for st_ in ('none', 'compress', 'crouch')}
        print(f'  balance falls tall/Compress/Crouch: {falls(rides)} / base {falls(base)}')
        for lo, hi in ((5, 6), (4, 5), (0, 4)):
            sel = lambda FF: med([f['att'] for f in FF if steered(f['script']) and f['t'] >= 1 and lo <= f['vS'] < hi and nofall(f)])
            print(f'  trim at {lo}-{hi} m/s: {sel(F):5.2f} against {sel(Fb):5.2f} ({sel(F) - sel(Fb):+5.2f})')
