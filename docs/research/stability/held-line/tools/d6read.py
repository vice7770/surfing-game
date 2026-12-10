"""D6's extra readings per cell against A0: psi_H within 10 deg of the ask at 1.0 s (share of tall bots standing),
balance falls before 1.2 s, psi_W at 1.0 s, lean reached at 0.5/1.0 s, the slip at 1.0 s, the board's roll."""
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
def at(rows, s, t):
    i = next((j for j, x in enumerate(s) if x['t'] >= t - 1e-6), None)
    if i is None or not s[i]['riding'] or abs(s[i]['t'] - t) > 0.02: return None
    return i
for arm in arms:
    L = lines_of(arm)
    print(f'### {arm}')
    for psi, comp in CELLS:
        sel = [(b, t) for b, t in L if b['psi'] == psi and bool(b.get('compress')) == bool(comp)]
        hold1 = []; early = 0; pw1 = []; lean5 = []; lean1 = []; slip1 = []; own1 = []; ph1 = []
        for b, t in sel:
            s = b['samples']; rows = t['rows']; d = t['meta']['dir']; sgn = 1
            e = str(b.get('end', ''))
            if e.startswith('balance'):
                try:
                    tf = float(e.split(' at ')[1].split()[0])
                    if tf < 1.2: early += 1
                except Exception: pass
            i1 = at(rows, s, 1.0); i5 = at(rows, s, 0.5)
            if i1 is not None:
                ph1.append(s[i1]['psiNow']); hold1.append(s[i1]['psiNow'] >= psi - 10)
                pw1.append(rows[i1].get('pW')); lean1.append(rows[i1].get('reach'))
                slip1.append(rows[i1].get('bW')); own1.append(H.wrapd(rows[i1]['hdg'] - rows[0]['hdg']) * d)
            if i5 is not None:
                lean5.append(rows[i5].get('reach'))
        q = lambda v: None if not [x for x in v if x is not None] else round(H.q([x for x in v if x is not None], 0.5), 1)
        print(f"ψ {psi} {'Compress' if comp else 'tall'}: n {len(sel)}; standing at 1.0 s {len(hold1)}, ψ_H within 10° of the ask there {sum(hold1)}; ψ_H at 1.0 s {q(ph1)}, ψ_W {q(pw1)}; own yaw 0->1.0 s {q(own1)}; balance falls before 1.2 s {early}; lean reached at 0.5 / 1.0 s {q(lean5)} / {q(lean1)}; bW at 1.0 s {q(slip1)}")
