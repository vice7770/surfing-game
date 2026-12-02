"""Coordinator's own reading of 3.8h (independent of the builder's tools). Canyon Big seeds 1-3, his address with the
braced legs; bl = the 2 s turn (release REL 3.0, HOLD 6), b1 = the 1 s turn (REL 2.0, HOLD 5). o rows: vS (speed through
the water along the heading, m/s), roll, bank, hdg (world, deg), ask, cap, aSat. Labels: rides.jsonl (the report's cause).
1. Groups on bl (turn scripts up at REL): S = goes below vS 4 after REL and then falls by balance; K = vS >= 6 on every frame
   REL..REL+1.5 and up at REL+1.5. H, vS, roll at REL; H at REL+0.5 (toward the steer).
2. B on S: entry (first frame below 4) to the fall; |bank|, |roll| toward the fall side at the entry; ask and cap there;
   the yaw rate toward the fall side at the entry (central difference over +-2 frames).
3. aSat on S: frames below 4 m/s from the entry to the fall; pooled and the median ride.
4. The entry table (both runs, every script, standing at the entry, entry <= HOLD - 1.0): |bank| at the entry against the fate
   (balance fall after the entry / another cause / lasts).
5. C: deep turns up at both releases; balance falls after each release; median H at REL+0.5; on bl, the falls by H at REL+0.5."""
import json, collections, statistics as st
R = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38h/runs'
wrap = lambda d: (d + 180) % 360 - 180
def load(run):
    L = {r['id']: r for r in map(json.loads, open(f'{R}/{run}/rides.jsonl'))}
    O = collections.defaultdict(list)
    for s in (1, 2, 3):
        for l in open(f'{R}/{run}/big_s{s}.jsonl'):
            if l.startswith('{"kind":"o"'):
                x = json.loads(l)
                if 'rid' not in x: O[f'big:s{s}:w{x["wave"]}:{x["script"]}'].append(x)
    for k in O: O[k].sort(key=lambda x: x['tS'])
    return L, O
def at(rs, t):
    r = min(rs, key=lambda x: abs(x['tS'] - t)); return r if abs(r['tS'] - t) < 0.009 else None
def up(r, t): return r['stood'] and not (r['fell'] and r['fellAt'] <= t) and not (r.get('cut') and r.get('cutAt') is not None and r['cutAt'] <= t)
def side(k): return 1 if k.endswith(':left') else -1
def H(rs, k, t):
    a, b = at(rs, 1.0), at(rs, t); return side(k) * wrap(b['hdg'] - a['hdg']) if a and b else None
med = lambda xs: st.median(xs) if xs else float('nan')
D = {'bl': load('bl'), 'b1': load('b1')}
REL = {'bl': 3.0, 'b1': 2.0}; HOLD = {'bl': 6.0, 'b1': 5.0}
turn = lambda k: k.split(':')[3] in ('none', 'compress', 'crouch') and k.split(':')[4] in ('left', 'right')
deep = lambda k: k.split(':')[3] in ('compress', 'crouch')
def entry(rs, r, rel):
    for x in rs:
        if x['tS'] > rel + 1e-9 and (not r['fell'] or x['tS'] < r['fellAt']) and x['vS'] < 4: return x
    return None
# 1 and 2
L, O = D['bl']; rel = REL['bl']
Sg, Kg = [], []
for k, rs in O.items():
    r = L.get(k)
    if not r or not turn(k) or not up(r, rel) or ':s1:w9:' in k and False: continue
    e = entry(rs, r, rel)
    if e and r['fell'] and r['cause'] == 'balance' and r['fellAt'] > e['tS']: Sg.append((k, e))
    win = [x for x in rs if rel - 1e-9 <= x['tS'] <= rel + 1.5 + 1e-9]
    if up(r, rel + 1.5) and win and all(x['vS'] >= 6 for x in win): Kg.append(k)
print(f'1. bl groups: S {len(Sg)} (deep {sum(deep(k) for k, e in Sg)}, tall {sum(not deep(k) for k, e in Sg)}); K {len(Kg)} (deep {sum(map(deep, Kg))}, tall {sum(not deep(k) for k in Kg)})')
for name, ks in (('S', [k for k, e in Sg]), ('K', Kg)):
    h0 = [H(O[k], k, rel) for k in ks]; h5 = [H(O[k], k, rel + 0.5) for k in ks if up(L[k], rel + 0.5)]
    v = [at(O[k], rel)['vS'] for k in ks]; ro = [side(k) * at(O[k], rel)['roll'] for k in ks]
    print(f'   {name}: H at REL {med([h for h in h0 if h is not None]):.1f}, at REL+0.5 {med([h for h in h5 if h is not None]):.1f} (n {len(h5)}); vS at REL {med(v):.2f}; roll toward the steer at REL {med(ro):.1f}')
lead, eb, er, ea, ec, ey = [], [], [], [], [], []
for k, e in Sg:
    r = L[k]; rs = O[k]; lead.append(r['fellAt'] - e['tS'])
    last = [x for x in rs if x['tS'] < r['fellAt']][-1]; fs = 1 if last['bank'] > 0 else -1
    eb.append(fs * e['bank']); er.append(fs * e['roll']); ea.append(abs(e['ask'])); ec.append(e['cap'])
    i = rs.index(e); a, b = rs[max(0, i - 2)], rs[min(len(rs) - 1, i + 2)]
    ey.append(fs * wrap(b['hdg'] - a['hdg']) / (b['tS'] - a['tS']))
print(f'2. S: entry -> fall median {med(lead):.2f} s; at the entry, toward the fall side: bank {med(eb):.1f}, roll {med(er):.1f}; |ask| {med(ea):.1f}, cap {med(ec):.1f}; yaw rate {med(ey):+.1f} deg/s')
# 3
pooled, per = [], []
for k, e in Sg:
    r = L[k]; fr = [x for x in O[k] if e['tS'] - 1e-9 <= x['tS'] < r['fellAt'] and x['vS'] < 4]
    if fr: pooled += [x.get('aSat', 0) for x in fr]; per.append(sum(1 for x in fr if x.get('aSat', 0)) / len(fr))
print(f'3. aSat on S frames below 4 m/s, entry -> fall: pooled {sum(1 for x in pooled if x) / len(pooled):.2f} ({len(pooled)} frames); median ride {med(per):.2f}')
# 4
bins = [(0, 5), (5, 10), (10, 20), (20, 999)]; T = collections.defaultdict(lambda: [0, 0, 0])
for run in ('bl', 'b1'):
    L2, O2 = D[run]
    for k, rs in O2.items():
        r = L2.get(k)
        if not r or not up(r, REL[run]): continue
        e = entry(rs, r, REL[run])
        if not e or e['tS'] > HOLD[run] - 1.0: continue
        b = next(i for i, (lo, hi) in enumerate(bins) if lo <= abs(e['bank']) < hi)
        T[(run, b)][0] += 1
        if r['fell'] and r['fellAt'] > e['tS']:
            T[(run, b)][1 if r['cause'] == 'balance' else 2] += 1
print('4. entry table (|bank| at the entry: balance falls / rides (other causes)):')
for i, (lo, hi) in enumerate(bins):
    a, b = T[('bl', i)], T[('b1', i)]
    print(f'   {lo}-{hi if hi < 999 else ""}: bl {a[1]}/{a[0]} ({a[2]}) | b1 {b[1]}/{b[0]} ({b[2]}) | both {a[1] + b[1]}/{a[0] + b[0]}')
# 5
Lb, Ob = D['bl']; L1, O1 = D['b1']
pairs = [k for k in Lb if deep(k) and turn(k) and k in L1 and up(Lb[k], 3.0) and up(L1[k], 2.0)]
fb = sum(1 for k in pairs if Lb[k]['fell'] and Lb[k]['cause'] == 'balance'); f1 = sum(1 for k in pairs if L1[k]['fell'] and L1[k]['cause'] == 'balance')
hb = [H(Ob[k], k, 3.5) for k in pairs if up(Lb[k], 3.5)]; h1 = [H(O1[k], k, 2.5) for k in pairs if up(L1[k], 2.5)]
print(f'5. deep pairs up at both releases: {len(pairs)}; balance falls after the release: 2 s {fb}, 1 s {f1}; H at REL+0.5 median 2 s {med([h for h in hb if h is not None]):.1f}, 1 s {med([h for h in h1 if h is not None]):.1f}')
allb = [k for k in Lb if deep(k) and turn(k)]; all1 = [k for k in L1 if deep(k) and turn(k)]
print(f'   all 72 deep turns: 2 s balance falls inside the steer (<= 3.0) {sum(1 for k in allb if Lb[k]["fell"] and Lb[k]["cause"] == "balance" and Lb[k]["fellAt"] <= 3.0)}, after {sum(1 for k in allb if Lb[k]["fell"] and Lb[k]["cause"] == "balance" and Lb[k]["fellAt"] > 3.0)}; 1 s inside (<= 2.0) {sum(1 for k in all1 if L1[k]["fell"] and L1[k]["cause"] == "balance" and L1[k]["fellAt"] <= 2.0)}, after {sum(1 for k in all1 if L1[k]["fell"] and L1[k]["cause"] == "balance" and L1[k]["fellAt"] > 2.0)}')
hb_bins = collections.defaultdict(lambda: [0, 0])
for k in Lb:
    if not (turn(k) and up(Lb[k], 3.5)): continue
    h = H(Ob[k], k, 3.5)
    if h is None: continue
    b = '>=60' if h >= 60 else ('40-60' if h >= 40 else ('20-40' if h >= 20 else '<20'))
    hb_bins[(deep(k), b)][0] += 1; hb_bins[(deep(k), b)][1] += (Lb[k]['fell'] and Lb[k]['cause'] == 'balance')
print('   bl, by H at REL+0.5 (rides up then; balance falls / rides):', {('deep' if d else 'tall') + ' ' + b: f'{v[1]}/{v[0]}' for (d, b), v in sorted(hb_bins.items())})
