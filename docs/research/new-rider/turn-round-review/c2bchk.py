"""Coordinator's own read of 3.9j C2b (REGISTRATION §13): the control (held start = C1's psi 50 Compress bot until the
first trigger), the lines table, the trigger, and V2 paired by water, seed and crest. Takes the c2b folder."""
import json, os, sys, statistics as st, collections
root = sys.argv[1]; DT = 1 / 60
med = lambda xs: st.median(xs) if xs else float('nan')
L = {}
ctl = collections.Counter(); ctlmax = collections.defaultdict(float)
for arm in ('A0', 'A1'):
    for water in ('today', 'kin'):
        for s in (1, 2, 3):
            d = json.load(open(os.path.join(root, arm, f'{water}_s{s}.json')))
            assert d['sstart'] == 'held'
            bots = {b['crest']: (i, b) for i, b in enumerate(d['bots']) if b['psi'] == 50 and b['compress']}
            for l in d['slines']:
                L[(arm, water, s, l['crest'])] = l
                bi, b = bots[l['crest']]; hs = d['heldSteer'][bi]
                for i, x in enumerate(l['samples']):
                    if x['ph'] != -1: break
                    if i >= len(b['samples']): ctl['beyond bot'] += 1; continue
                    y = b['samples'][i]; ctl['rows'] += 1
                    for k in ('ground', 'through', 'res', 'riding', 'bud'):
                        if x[k] != y[k]: ctl['diff ' + k] += 1
                    if i < len(hs) and x['st'] != hs[i]: ctl['diff st'] += 1
                    if i + 1 < len(b['samples']):
                        z = b['samples'][i + 1]
                        ctlmax['share'] = max(ctlmax['share'], abs(x['share'] - z['share']))
                        ctlmax['psi'] = max(ctlmax['psi'], abs(x['psiNow'] - z['psiNow']))
print('CONTROL', dict(ctl), {k: round(v, 3) for k, v in ctlmax.items()})
def at(l, k):
    i = round(k / DT)
    return l['samples'][i] if i < len(l['samples']) and l['samples'][i]['riding'] else None
def above(l):
    a = sum(1 for x in l['samples'] if x['riding'] and x['share'] > 0.3) * DT
    up = sum(1 for x in l['samples'] if x['riding']) * DT
    return a / 8, (a / up if up else 0)
def endt(l):
    r = [x['t'] for x in l['samples'] if x['riding']]
    return r[-1] if r else 0
for water in ('today', 'kin'):
    for arm in ('A0', 'A1'):
        ls = [l for k, l in L.items() if k[0] == arm and k[1] == water]
        stand = [sum(1 for l in ls if at(l, k)) for k in (1, 2, 3, 4, 5)]
        gr = [round(med([at(l, k)['ground'] for l in ls if at(l, k)]), 2) for k in (2, 3, 4, 5)]
        ab = [above(l) for l in ls]
        ups = [t for l in ls for t in l['turns'] if t['side'] == 'up' and 't1' in t]
        downs = [t for l in ls for t in l['turns'] if t['side'] == 'down' and 't1' in t]
        trig = [next((x for x in l['samples'] if x['ph'] == 1), None) for l in ls]
        trig = [x for x in trig if x]
        print(f"{water} {arm}: n {len(ls)} | standing 1-5 s {stand} | ends {dict(collections.Counter(l['end'] for l in ls))} | ground p50 2-5 s {gr}")
        print(f"   above 0.3: of 8 s mean {st.mean(a for a, b in ab):.2f} p50 {med([a for a, b in ab]):.2f}; of standing mean {st.mean(b for a, b in ab):.2f} p50 {med([b for a, b in ab]):.2f}"
              f" | up turns/line {sum(1 for l in ls for t in l['turns'] if t['side']=='up')/len(ls):.2f} len {med([t['t1']-t['t0'] for t in ups]):.2f} dh {med([t['h1']-t['h0'] for t in ups]):+.1f} kept {med([t['ground1']/t['ground0'] for t in ups]):.2f}"
              f" | down/line {sum(1 for l in ls for t in l['turns'] if t['side']=='down')/len(ls):.2f} len {med([t['t1']-t['t0'] for t in downs]):.2f}"
              f" | trigger n {len(trig)} t p50 {med([x['t'] for x in trig]):.2f} psi p50 {med([x['psiNow'] for x in trig]):.1f} | end p50 {med([endt(l) for l in ls]):.2f}")
for water in ('today', 'kin'):
    keys = sorted({k[2:] for k in L if k[1] == water})
    g5, both5, ab, later, sooner = [], [], [], 0, 0
    for s, c in keys:
        a0, a1 = L.get(('A0', water, s, c)), L.get(('A1', water, s, c))
        if not a0 or not a1: continue
        x0, x1 = at(a0, 5), at(a1, 5)
        g5.append((x1['ground'] if x1 else 0) - (x0['ground'] if x0 else 0))
        if x0 and x1: both5.append(x1['ground'] - x0['ground'])
        ab.append(above(a1)[0] - above(a0)[0])
        e = endt(a1) - endt(a0); later += e > 1e-9; sooner += e < -1e-9
    print(f"V2 {water}: pairs {len(g5)} | ground@5 A1-A0 p50 {med(g5):+.2f} | standing both n {len(both5)} p50 {med(both5):+.2f} | above0.3 p50 {med(ab):+.3f} | A1 ends later {later}, sooner {sooner}")
