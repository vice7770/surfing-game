"""Coordinator's checks of 3.8h, part 4 (A): on bl's S and K groups (S as r38h.py; K with falls allowed inside the window, the
builder's reading), at the release and REL+0.5: the height on the face (b row ff), the face's slope (atan |sl|), the angle
between the board's level track (b row vb, x and z) and the fall line (-sl), and the speed change of vW (f row) over REL ->
REL+0.5; the water's force on the rider's body (b row Frw) along the level track, mean over REL -> REL+0.5, N, and as a
speed change (sum F_along dt / (mb + mr))."""
import json, collections, statistics as st, math
R = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38h/runs'
med = lambda xs: st.median(xs) if xs else float('nan')
mean = lambda xs: st.mean(xs) if xs else float('nan')
up = lambda r, t: r['stood'] and not (r['fell'] and r['fellAt'] <= t) and not (r.get('cut') and r.get('cutAt') is not None and r['cutAt'] <= t)
turn = lambda k: k.split(':')[3] in ('none', 'compress', 'crouch') and k.split(':')[4] in ('left', 'right')
L = {r['id']: r for r in map(json.loads, open(f'{R}/bl/rides.jsonl'))}
K = {kd: collections.defaultdict(list) for kd in ('o', 'f', 'b')}
for s in (1, 2, 3):
    for l in open(f'{R}/bl/big_s{s}.jsonl'):
        for kd in K:
            if l.startswith('{"kind":"%s"' % kd):
                x = json.loads(l)
                if 'rid' not in x: K[kd][f'big:s{s}:w{x["wave"]}:{x["script"]}'].append(x)
O, F, B = K['o'], K['f'], K['b']; rel = 3.0
def at(rs, t):
    r = min(rs, key=lambda x: abs(x['tS'] - t)); return r if abs(r['tS'] - t) < 0.009 else None
Sg, Kg = [], []
for k, rs in O.items():
    r = L.get(k)
    if not r or not turn(k) or not up(r, rel) or ':s1:w9:' in k: continue
    rs = sorted(rs, key=lambda x: x['tS'])
    e = next((x for x in rs if x['tS'] > rel + 1e-9 and (not r['fell'] or x['tS'] < r['fellAt']) and x['vS'] < 4), None)
    if e and r['fell'] and r['cause'] == 'balance' and r['fellAt'] > e['tS']: Sg.append(k)
    end = min(rel + 1.5, r['fellAt'] if r['fell'] else 99)
    win = [x for x in rs if rel - 1e-9 <= x['tS'] <= end + 1e-9 and (not r['fell'] or x['tS'] < r['fellAt'])]
    if win and all(x['vS'] >= 6 for x in win): Kg.append(k)
print(f'groups (s1 w9 out): S {len(Sg)}, K {len(Kg)}')
for name, ks in (('S', Sg), ('K', Kg)):
    ff0, sl0, ang0, ff5, dv, fw, fwv = [], [], [], [], [], [], []
    for k in ks:
        b0 = at(B[k], rel); f0 = at(F[k], rel)
        if not b0 or not f0: continue
        sl = b0['sl']; vb = b0['vb']; g = math.hypot(*sl)
        ff0.append(b0['ff']); sl0.append(math.degrees(math.atan(g)))
        if g > 1e-9:
            fall = (-sl[0] / g, -sl[1] / g); v = (vb[0], vb[2]); vn = math.hypot(*v)
            if vn > 1e-6: ang0.append(math.degrees(math.acos(max(-1, min(1, (v[0] * fall[0] + v[1] * fall[1]) / vn)))))
        r = L[k]; t5 = min(rel + 0.5, (r['fellAt'] - 1 / 60) if r['fell'] else 99)
        b5 = at(B[k], t5); f5 = at(F[k], t5)
        if b5: ff5.append(b5['ff'])
        if f5: dv.append(f5['vW'] - f0['vW'])
        frames = [x for x in B[k] if rel - 1e-9 <= x['tS'] <= t5 + 1e-9]
        along = []
        for x in frames:
            v = (x['vb'][0], x['vb'][2]); vn = math.hypot(*v)
            if vn > 1e-6: along.append((x['Frw'][0] * v[0] + x['Frw'][2] * v[1]) / vn)
        if along:
            fw.append(mean(along)); fwv.append(sum(along) / 60 / (frames[0]['mb'] + frames[0]['mr']))
    print(f'  {name}: height on the face at REL {med(ff0):.2f}, at REL+0.5 {med(ff5):.2f}; face slope at REL {med(sl0):.1f} deg; track from the fall line {med(ang0):.0f} deg; '
          f'vW change REL -> REL+0.5 (or the fall): mean {mean(dv):+.2f} m/s; the water on the body along the track: mean {mean(fw):+.0f} N, as a speed change {mean(fwv):+.2f} m/s')
