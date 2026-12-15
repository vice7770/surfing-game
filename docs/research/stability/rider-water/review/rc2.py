"""3.9z review, the coordinator's own reader, part 2: wet legs by phase, the turn down's drag ratios, the run-out with
and without Compress, and the WETROW cause split. Written apart from the builder's tools."""
import json, sys, statistics as st, math
S = sys.argv[1]
def rides_of(path, kinds):
    out = {}
    for line in open(path):
        if not line.startswith(tuple('{"kind":"%s"' % k for k in kinds)): continue
        o = json.loads(line); key = (o.get('script'), o.get('wave'))
        R = out.setdefault(key, {})
        if o['kind'] == 'summary': R['sum'] = o
        else: R.setdefault(o['kind'], {})[round(o['tS'], 4)] = o
    return out
def wetleg(b, i): return (b.get('L%d' % i) or [0, 0])[1] > 0.01
def along(F, v):
    n = math.hypot(v[0], v[2]) or 1
    return (F[0] * v[0] + F[2] * v[2]) / n
def climb_phase(R):
    """Turn down by the climb's command: c.m 2 from its switch to |th-aim| <= 10 or 1.2 s; or c.m 0 with s.ph 2.
    Up turn: c.m 1, or c.m 0 with s.ph 1. First turn: c.m 0, s.ph -1 before pH first reaches 40."""
    ph = {}; since = None; prev = None; ft_done = False
    for x in sorted(R.get('f', {})):
        f = R['f'][x]
        if f.get('ph') != 'standing' or f.get('at') != 1: continue
        s = R.get('s', {}).get(x, {}); c = R.get('c', {}).get(x, {}); m = c.get('m', 0)
        if m == 2 and prev != 2: since = x
        prev = m
        if s.get('ph') == -2: ph[x] = 'stand'; continue
        if m == 0 and s.get('ph') == -1 and not ft_done:
            if (s.get('pH') or 0) >= 40: ft_done = True
            else: ph[x] = 'first'; continue
        if m == 1 or (m == 0 and s.get('ph') == 1): ph[x] = 'up'; continue
        if (m == 0 and s.get('ph') == 2): ph[x] = 'down'; continue
        if m == 2 and since is not None and x - since < 1.2 and c.get('aim') is not None and abs(c['th'] - c['aim']) > 10: ph[x] = 'down'; continue
        ph[x] = 'other'
    return ph
# --- C: wet legs by phase, and the turn down's along-velocity ratios
acc = {}
for i in range(1, 6):
    for (sc, wv), R in rides_of(f'{S}/39w/runs/on/big_s{i}.jsonl', ('summary', 'f', 's', 'c', 'b')).items():
        if sc not in ('hisway:climb', 'hisway:climb1') or not R.get('sum') or R['sum'].get('stand') is None: continue
        for x, p in climb_phase(R).items():
            b = R.get('b', {}).get(x)
            if not b: continue
            A = acc.setdefault((sc, p), {'n': 0, 'wet': 0, 'leg': 0.0, 'rw': 0.0, 'fp': 0.0})
            A['n'] += 1; A['wet'] += wetleg(b, 5) or wetleg(b, 6)
            A['leg'] += along(b['Fleg'], b['vb']); A['rw'] += along(b['Frw'], b['vb']); A['fp'] += along(b['Fp'], b['vb'])
print('== C wet legs by phase and along-velocity means (N): legs / rider water / hull pressure')
for (sc, p), A in sorted(acc.items()):
    n = A['n']
    print(f"  {sc:14s} {p:6s} n {n:5d} legs wet {A['wet']/n:.3f} | legs {A['leg']/n:+7.1f} rw {A['rw']/n:+7.1f} Fp {A['fp']/n:+7.1f} | legs/rw {A['leg']/A['rw'] if A['rw'] else float('nan'):.2f} rw/Fp {A['rw']/A['fp'] if A['fp'] else float('nan'):.2f}")
# --- S: run-out legs wet and Fleg when wet, paired by seed, wave, tS (both standing)
print('== S run-out (tS >= 1, fv 0 or aoc >= 9), paired with none:straight')
for drv in ('hisway', 'compress:straight'):
    n = wa = wb = 0; fa = []; fb = []; ra = rb = 0.0
    for i in range(1, 21):
        rr = rides_of(f'{S}/39x/runs/on/big_s{i}.jsonl', ('f', 'b'))
        for (sc, wv), R in rr.items():
            if sc != drv: continue
            Q = rr.get(('none:straight', wv))
            if not Q: continue
            for x, b in R.get('b', {}).items():
                f = R.get('f', {}).get(x); g = Q.get('f', {}).get(x); c = Q.get('b', {}).get(x)
                if not (f and g and c) or f.get('ph') != 'standing' or g.get('ph') != 'standing' or f.get('at') != 1 or g.get('at') != 1: continue
                if not (x >= 1.0 and (b.get('fv') == 0 or (b.get('aoc') or 0) >= 9)): continue
                n += 1
                if wetleg(b, 5) or wetleg(b, 6): wa += 1; fa.append(math.hypot(*b['Fleg']))
                if wetleg(c, 5) or wetleg(c, 6): wb += 1; fb.append(math.hypot(*c['Fleg']))
    print(f"  {drv} vs none: n {n} legs wet {wa/n:.3f} / {wb/n:.3f}; |Fleg| when wet median {st.median(fa):.0f} / {st.median(fb):.0f} N")
# --- WETROW: the ordered cause split of wet leg-steps (r0s, hisway:climb s1)
rr = rides_of(f'{S}/39z/runs/r0s/on/big_s1.jsonl', ('summary', 'f', 'wr', 'b', 'o', 's', 'c'))
cnt = {}; geo = {'D>-r': 0, 'n': 0}; R2 = [0, 0]
for (sc, wv), R in rr.items():
    if sc != 'hisway:climb' or not R.get('sum') or R['sum'].get('stand') is None: continue
    ph = climb_phase(R)
    for x, w in R.get('wr', {}).items():
        f = R.get('f', {}).get(x)
        if not f or f.get('ph') != 'standing' or f.get('at') != 1: continue
        r = 0.1235
        for i in (5, 6):
            p = w['p'][i]
            wet, wet0, d, D, k, lip, lens = p[0], p[1], p[2], p[3], p[4], p[5], p[6]
            F = math.hypot(p[9], p[10], p[11]); R2[0] += 1; R2[1] += (wet > 0) != (F > 0)
            if wet <= 0.01: continue
            if D is not None and d > D and (k or 0) > 0: cl = 'a-sink' if (w.get('cg') or 0) > 0 else 'a-pitch'
            elif D is not None and d <= D and D > -r: cl = 'b'
            elif D is None: cl = 'c-out'
            else: cl = 'c-face'
            hO = R.get('b', {}).get(x, {}).get('hO')
            key = (ph.get(x, '?'), cl, 'open' if hO else 'shut')
            cnt[key] = cnt.get(key, 0) + 1
            if cl.startswith('a'):
                geo['n'] += 1; geo['D>-r'] += D > -r
print('== WETROW wet leg-steps (share > 0.01) by phase, cause, hollow:')
tot = sum(cnt.values())
for k in sorted(cnt): print(f'  {k}: {cnt[k]}')
print(f'  total {tot}; (a) steps whose sphere bottom is below the deck plane (D > -r): {geo["D>-r"]} of {geo["n"]}; R2 per leg-sphere exceptions {R2[1]} of {R2[0]}')
