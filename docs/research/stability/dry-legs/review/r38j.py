"""Coordinator's own reading of 3.8j (independent of the builder's tools). Canyon Big seeds 1-3, his address with the braced
legs; arms braced, on (?deckHollow=on), dry (?deckHollow=dry) on the same water. b1 = the 1 s turn (release 2.0), b2 = the
2 s turn (release 3.0). o rows: vS, roll, hdg (world), toward the steer; b rows: Frw (the water on the rider's body, last
substep), vb (the board's velocity, world). Labels: each arm's rides.jsonl (the report's cause rule).
1. b1, rule 9 lines 1-3 on the 36 Compress turns against braced: balance falls; paired H by 2.5 (median, pairs, up/down);
   braced's lasting Compress turns lost. Balance falls by stance (tall, Compress, Crouch) per arm.
2. b2: the slow-end group S (braced's: turn scripts up at 3.0 that go below vS 4 after it and then fall by balance; s1 w9 out),
   per arm: the body's water along the level track over REL -> REL+0.5, pooled, without the last 0.25 s before a fall, by
   stance; vS at REL+0.5 paired with braced (S rides, then every turn up at REL+0.5 in both) and at REL+1.5; S rides that
   still fall by balance; deep and tall balance falls after the release; H by 3.0 paired (deep)."""
import json, collections, statistics as st, math
R = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38j/runs'
wrap = lambda d: (d + 180) % 360 - 180
med = lambda xs: st.median(xs) if xs else float('nan')
up = lambda r, t: r['stood'] and not (r['fell'] and r['fellAt'] <= t) and not (r.get('cut') and r.get('cutAt') is not None and r['cutAt'] <= t)
bal = lambda r: r['stood'] and r['fell'] and r['cause'] == 'balance'
lasts = lambda r: r['stood'] and not r['fell'] and not r['cut']
turn = lambda k: k.split(':')[3] in ('none', 'compress', 'crouch') and k.split(':')[4] in ('left', 'right')
deep = lambda k: k.split(':')[3] in ('compress', 'crouch')
side = lambda k: 1 if k.endswith(':left') else -1
def load(bench, arm, kinds=('o',)):
    L = {r['id']: r for r in map(json.loads, open(f'{R}/{bench}/{arm}/rides.jsonl'))}
    K = {kd: collections.defaultdict(list) for kd in kinds}
    for s in (1, 2, 3):
        for l in open(f'{R}/{bench}/{arm}/big_s{s}.jsonl'):
            for kd in kinds:
                if l.startswith('{"kind":"%s"' % kd):
                    x = json.loads(l)
                    if 'rid' not in x: K[kd][f'big:s{s}:w{x["wave"]}:{x["script"]}'].append(x)
    for kd in kinds:
        for k in K[kd]: K[kd][k].sort(key=lambda x: x['tS'])
    return L, K
def at(rs, t):
    if not rs: return None
    r = min(rs, key=lambda x: abs(x['tS'] - t)); return r if abs(r['tS'] - t) < 0.009 else None
def H(rs, k, t):
    a, b = at(rs, 1.0), at(rs, t); return side(k) * wrap(b['hdg'] - a['hdg']) if a and b else None
fmt = lambda d: f'{med(d):+.2f} ({len(d)}; {sum(1 for x in d if x > 0)}/{sum(1 for x in d if x < 0)})' if d else '-'
print('== 1. the 1 s turn (b1)')
B1 = {a: load('b1', a) for a in ('braced', 'on', 'dry')}
LB, KB = B1['braced']
for arm in ('braced', 'on', 'dry'):
    L, K = B1[arm]; O = K['o']
    byst = {s: sum(1 for k in L if k.split(':')[3] == s and len(k.split(':')) == 5 and k.split(':')[4] in ('left', 'right') and bal(L[k])) for s in ('none', 'compress', 'crouch')}
    ids = [k for k in LB if k.split(':')[3] == 'compress' and k.split(':')[4] in ('left', 'right') and LB[k]['stood']]
    d = []
    for k in ids:
        if k in L and up(L[k], 2.5) and up(LB[k], 2.5):
            a, b = H(KB['o'].get(k, []), k, 2.5), H(O.get(k, []), k, 2.5)
            if a is not None and b is not None: d.append(b - a)
    lost = [k for k in ids if lasts(LB[k]) and k in L and not lasts(L[k])]
    print(f'  {arm:6s} balance falls tall/Compress/Crouch {byst["none"]}/{byst["compress"]}/{byst["crouch"]} | Compress H by 2.5 vs braced {fmt(d)} | braced\'s lasting Compress turns lost {len(lost)} {lost}')
print('== 2. the 2 s turn (b2)')
B2 = {a: load('b2', a, ('o', 'b')) for a in ('braced', 'on', 'dry')}
LB, KB = B2['braced']; OB = KB['o']; rel = 3.0
Sg = []
for k, rs in OB.items():
    r = LB.get(k)
    if not r or not turn(k) or not up(r, rel) or ':s1:w9:' in k: continue
    e = next((x for x in rs if x['tS'] > rel + 1e-9 and (not r['fell'] or x['tS'] < r['fellAt']) and x['vS'] < 4), None)
    if e and bal(r) and r['fellAt'] > e['tS']: Sg.append(k)
print(f'  braced S rides: {len(Sg)} (deep {sum(map(deep, Sg))})')
for arm in ('braced', 'on', 'dry'):
    L, K = B2[arm]; O, B = K['o'], K['b']
    pool = collections.defaultdict(list)
    for k in Sg:
        r = L[k]; end = min(rel + 0.5, (r['fellAt'] - 0.25) if r['fell'] else 99)
        for x in B.get(k, []):
            if rel - 1e-9 <= x['tS'] <= end + 1e-9 and (not r['fell'] or x['tS'] < r['fellAt']):
                v = (x['vb'][0], x['vb'][2]); vn = math.hypot(*v)
                if vn > 1e-6: pool[k.split(':')[3]].append((x['Frw'][0] * v[0] + x['Frw'][2] * v[1]) / vn)
    still = sum(1 for k in Sg if bal(L[k]))
    deepf = sum(1 for k in L if turn(k) and deep(k) and up(L[k], rel) and bal(L[k])); tallf = sum(1 for k in L if turn(k) and not deep(k) and up(L[k], rel) and bal(L[k]))
    line = f'  {arm:6s} body water along the track (N, pooled, REL..+0.5 less 0.25 s before a fall): ' + ', '.join(f'{s} {st.mean(v):+.1f} ({len(v)})' for s, v in sorted(pool.items())) + f' | S still falling by balance {still} of {len(Sg)} | balance falls after the release (rides up at 3.0): deep {deepf}, tall {tallf}'
    if arm != 'braced':
        def pv(keys, t):
            out = []
            for k in keys:
                if k in L and up(L[k], t) and up(LB[k], t):
                    a, b = at(OB.get(k, []), t), at(O.get(k, []), t)
                    if a and b: out.append(b['vS'] - a['vS'])
            return out
        allturns = [k for k in LB if turn(k) and up(LB[k], rel)]
        s5, a5, a15 = pv(Sg, rel + 0.5), pv(allturns, rel + 0.5), pv(allturns, rel + 1.5)
        dH = []
        for k in allturns:
            if deep(k) and k in L and up(L[k], rel) and up(LB[k], rel):
                a, b = H(OB.get(k, []), k, rel), H(O.get(k, []), k, rel)
                if a is not None and b is not None: dH.append(b - a)
        line += f'\n         vS vs braced: S at REL+0.5 mean {st.mean(s5):+.2f} ({len(s5)} pairs); every turn at REL+0.5 mean {st.mean(a5):+.2f} ({len(a5)}), at REL+1.5 mean {st.mean(a15):+.2f} ({len(a15)}) | deep H by 3.0 vs braced {fmt(dH)}'
    print(line)
