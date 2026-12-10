"""D7 (amendment E): the held-line bots' start lean. Per arm and cell: the lean at 0 / 0.5 / 1.0 s (reach, + into the
turn), the board's own yaw 0->0.5 and 0->1.0 s (the bots standing there; + raises psi), psi_H at 1.0 s (fixed time, the
bots standing), the twist sent at 0.5 s (N m, - against the turn), the bots standing at 1.0 s, balance falls before 1.2 s.
Naming (registered): plumb halves the own yaw 0->0.5 s in >= 3 of 4 cells and half lies between A0 and plumb in >= 3."""
import json, os, sys
sys.path.insert(0, sys.argv[1])
import held as H
root = sys.argv[2]; arms = sys.argv[3:]
CELLS = ((50, 0), (60, 0), (50, 1), (60, 1))
def lines_of(arm):
    out = []
    d = os.path.join(root, arm)
    for name in sorted(os.listdir(d)):
        if not (name.startswith('today_s') and name.endswith('.json')): continue
        doc = json.load(open(os.path.join(d, name)))
        for l in H.lines_of(doc):
            out.append((l['bot'], l))
    return out
def at(s, t):
    i = next((j for j, x in enumerate(s) if x['t'] >= t - 1e-6), None)
    if i is None or not s[i]['riding'] or abs(s[i]['t'] - t) > 0.02: return None
    return i
def q(v):
    v = [x for x in v if x is not None]
    return None if not v else round(H.q(v, 0.5), 1)
res = {}
for arm in arms:
    L = lines_of(arm)
    print(f'### {arm}')
    for psi, comp in CELLS:
        sel = [(b, t) for b, t in L if b['psi'] == psi and bool(b.get('compress')) == bool(comp)]
        l0, l5, l1, y5, y1, ph1, tw5, early, up1 = [], [], [], [], [], [], [], 0, 0
        for b, t in sel:
            s = b['samples']; rows = t['rows']; d = t['meta']['dir']
            e = str(b.get('end', ''))
            if e.startswith('balance'):
                try:
                    if float(e.split(' at ')[1].split()[0]) < 1.2: early += 1
                except Exception: pass
            l0.append(rows[0].get('reach'))
            i5, i1 = at(s, 0.5), at(s, 1.0)
            if i5 is not None:
                l5.append(rows[i5].get('reach')); y5.append(H.wrapd(rows[i5]['hdg'] - rows[0]['hdg']) * d); tw5.append(rows[i5].get('twA'))
            if i1 is not None:
                up1 += 1
                l1.append(rows[i1].get('reach')); y1.append(H.wrapd(rows[i1]['hdg'] - rows[0]['hdg']) * d); ph1.append(s[i1]['psiNow'])
        res[(arm, psi, comp)] = q(y5)
        print(f"ψ {psi} {'Compress' if comp else 'tall'}: n {len(sel)}; lean at 0 / 0.5 / 1.0 s {q(l0)} / {q(l5)} / {q(l1)}; own yaw 0->0.5 s {q(y5)}, 0->1.0 s {q(y1)}; ψ_H at 1.0 s {q(ph1)}; twist sent at 0.5 s {q(tw5)} N·m; standing at 1.0 s {up1}; balance falls before 1.2 s {early}")
if len(arms) >= 3:
    a0, h, p = arms[0], arms[1], arms[2]
    halves = sum(1 for c in CELLS if res[(p,) + c] is not None and abs(res[(p,) + c]) <= 0.5 * abs(res[(a0,) + c]))
    between = sum(1 for c in CELLS if None not in (res[(a0,) + c], res[(h,) + c], res[(p,) + c]) and min(res[(a0,) + c], res[(p,) + c]) <= res[(h,) + c] <= max(res[(a0,) + c], res[(p,) + c]))
    print(f'\nnaming: {p} halves the own yaw 0->0.5 s in {halves} of 4 cells; {h} lies between {a0} and {p} in {between} of 4; the start lean is named [M]: {halves >= 3 and between >= 3}')
