"""3.9z review, the coordinator's own reader (written apart from the builder's tables.py and r1.py).
Usage: python3 -I rc.py <scratch>  -> fall classes (C, S, T), class (iii) drain split, phases of C's balance falls,
T's lock-window turn numbers."""
import json, sys, statistics as st, math
S = sys.argv[1]
KEEP = ('{"kind":"f"', '{"kind":"summary"', '{"kind":"w"', '{"kind":"o"', '{"kind":"s"', '{"kind":"c"', '{"kind":"b"')
def load(path, kinds):
    rides = {}
    for line in open(path):
        if not line.startswith(tuple('{"kind":"%s"' % k for k in kinds)): continue
        o = json.loads(line); k = o['kind']
        key = (o.get('script'), o.get('wave'))
        R = rides.setdefault(key, {'f': {}, 'w': {}, 'o': {}, 's': {}, 'c': {}, 'b': {}, 'sum': None})
        if k == 'summary': R['sum'] = o
        else: R[k][round(o['tS'], 4)] = o
    return rides
def med(xs): return st.median(xs) if xs else float('nan')
def klass(R):
    sm = R['sum']; t = sm['fellAfterStand']
    if t is None: return 'lasts', None
    if t < 2.0: return 'i', t
    if t <= 8.0:
        v = [f['vW'] for ts, f in R['f'].items() if f.get('at') == 1 and t - 0.6 <= ts <= t - 0.3]
        if v and med(v) < 6: return 'ii', t
    if sm['cause'] == 'balance': return 'iii', t
    return 'iv:' + str(sm['cause']), t
def drain(R, t):
    ts = sorted(x for x, f in R['f'].items() if f.get('ph') == 'standing' and t - 1.0 <= x < t)
    ws = [x for x in ts if x in R['w']]
    if len(ws) < 2: return None
    a, b = R['w'][ws[0]], R['w'][ws[-1]]
    sg = 1 if b['cA'] >= 0 else -1
    lean = sg * (b['cOA'] - a['cOA']); dem = -sg * (b['cH'] * b['cFA'] - a['cH'] * a['cFA'])
    spd = sg * (b['cSA'] / b['cW'] - a['cSA'] / a['cW']); tot = sg * (b['cA'] - a['cA'])
    lim = R['f'][ts[-1]].get('lim')
    return dict(lim=lim, lean=lean, dem=dem, spd=spd, tot=tot, res=tot - lean - dem - spd, cT=b.get('cT'))
def phaseC(R, x):
    s = R['s'].get(x, {}); c = R['c'].get(x, {}); bb = R['b'].get(x, {})
    sph, cm = s.get('ph'), c.get('m')
    if sph == -2: return 'stand'
    fv, aoc = bb.get('fv'), bb.get('aoc')
    first = sph == -1 and not any(R['s'][y].get('ph') == -1 and (R['s'][y].get('pH') or 0) >= 40 for y in R['s'] if y < x)
    up = sph == 1 or cm == 1
    down = sph == 2 or (cm == 2 and c.get('aim') is not None and c.get('th') is not None and abs(c['th'] - c['aim']) > 10)
    run = x >= 1.0 and (fv == 0 or (aoc is not None and aoc >= 9))
    if fv == 1 and aoc is not None and 0 <= aoc < 2 and (first or up or down or run): return 'top'
    if first: return 'first'
    if up: return 'up'
    if down: return 'down'
    if run: return 'run-out'
    return 'line'
def report(name, files, kinds, drives, phases=False, turn=False):
    tally = {}; drains = {}; ph = {}; tn = {}
    for p in files:
        rides = load(p, kinds)
        for (sc, wv), R in rides.items():
            if sc not in drives or R['sum'] is None or R['sum'].get('stand') is None: continue
            k, t = klass(R)
            tally.setdefault(sc, {}).setdefault(k, 0); tally[sc][k] += 1
            if k == 'iii' and 'w' in kinds:
                d = drain(R, t)
                if d: drains.setdefault(sc, []).append(d)
                if phases:
                    last = max(x for x, f in R['f'].items() if f.get('ph') == 'standing' and x < t)
                    ph.setdefault(sc, {}).setdefault(phaseC(R, last), 0); ph[sc][phaseC(R, last)] += 1
            if turn:
                lock = next((x for x in sorted(R['f']) if x >= 1.0 and R['f'][x].get('ph') == 'standing' and abs(R['f'][x].get('st') or 0) == 1), None)
                if lock is None: continue
                win = [x for x in sorted(R['o']) if lock <= x <= lock + 1.5]
                if len(win) < 10: continue
                h = [R['o'][x]['hdg'] for x in win]
                u = [h[0]]
                for v in h[1:]:
                    dv = (v - u[-1] + 180) % 360 - 180; u.append(u[-1] + dv)
                rate = [abs(u[i + 1] - u[i]) / (win[i + 1] - win[i]) for i in range(len(u) - 1) if win[i + 1] > win[i]]
                ww = [R['w'][x] for x in win if x in R['w']]
                sg = 1 if st.mean(w['yRid'] for w in ww) >= 0 else -1
                ask_t = next((x - lock for x in win if abs(R['o'][x].get('ask') or 0) >= 47.5), None)
                at1 = min(win, key=lambda x: abs(x - lock - 1.0))
                end = win[-1]
                T = tn.setdefault(sc, {k: [] for k in ('dh', 'rmed', 'rpk', 'ask', 'bank1', 'rail1', 'vW0', 'vW1', 'vG0', 'vG1', 'yRid', 'yP', 'yFin', 'yTot', 'n')})
                T['dh'].append(abs(u[-1] - u[0])); T['rmed'].append(med(rate)); T['rpk'].append(max(rate))
                if ask_t is not None: T['ask'].append(ask_t)
                T['bank1'].append(abs(R['o'][at1]['bank'])); T['rail1'].append(abs(R['o'][at1]['rail']))
                T['vW0'].append(R['f'][lock]['vW']); T['vG0'].append(R['f'][lock]['vG'])
                if end in R['f']: T['vW1'].append(R['f'][end]['vW']); T['vG1'].append(R['f'][end]['vG'])
                for key in ('yRid', 'yP', 'yFin', 'yTot'): T[key].append(sg * st.mean(w[key] for w in ww))
                T['n'].append(1)
    print(f'===== {name}')
    for sc in drives:
        print(f'  {sc}: ' + ', '.join(f'{k}={v}' for k, v in sorted(tally.get(sc, {}).items())) + f'  (stands {sum(tally.get(sc, {}).values())})')
        if sc in drains:
            D = drains[sc]; lims = {}
            for d in D: lims[d['lim']] = lims.get(d['lim'], 0) + 1
            print(f'     drain n={len(D)} lim={lims} median: tot {med([d["tot"] for d in D]):+.3f} speed {med([d["spd"] for d in D]):+.3f} lean {med([d["lean"] for d in D]):+.3f} demand {med([d["dem"] for d in D]):+.3f} resid max {max(abs(d["res"]) for d in D):.4f}; speed largest in {sum(1 for d in D if d["spd"] >= max(d["lean"], d["dem"]))}/{len(D)}; along-ended {sum(1 for d in D if d["cT"] in ("nose", "tail"))}')
        if sc in ph: print(f'     phases of balance falls: {ph[sc]}')
        if sc in tn:
            T = tn[sc]
            print(f'     lock n={len(T["n"])}: dhdg med {med(T["dh"]):.1f} deg; rate med {med(T["rmed"]):.1f}, peak med {med(T["rpk"]):.1f} deg/s; ask>=47.5 at {med(T["ask"]):.2f} s (n {len(T["ask"])}); +1 s bank {med(T["bank1"]):.1f} rail {med(T["rail1"]):.1f}; vW {med(T["vW0"]):.2f}->{med(T["vW1"]):.2f} vG {med(T["vG0"]):.2f}->{med(T["vG1"]):.2f}; yaw N m rider {med(T["yRid"]):+.1f} press {med(T["yP"]):+.1f} fins {med(T["yFin"]):+.1f} total {med(T["yTot"]):+.2f}')
C = [f'{S}/39w/runs/on/big_s{i}.jsonl' for i in range(1, 6)]
X = [f'{S}/39x/runs/on/big_s{i}.jsonl' for i in range(1, 21)]
T1 = [f'{S}/39v/runs/p2/on/T1/big_s{i}.jsonl' for i in range(1, 6)]
T2 = [f'{S}/39v/runs/p2/on/T2/big_s{i}.jsonl' for i in range(1, 6)]
report('C: 3.9w on (climbs)', C, ('summary', 'f', 'w', 's', 'c', 'b'), ['hisway:climb', 'hisway:climb1', 'hisway'], phases=True)
report('S: 3.9x (straight)', X, ('summary', 'f'), ['hisway', 'compress:straight', 'none:straight'])
report('T1: 3.9v p2 on', T1, ('summary', 'f', 'w', 'o'), ['hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR'], turn=True)
report('T2: 3.9v p2 on', T2, ('summary', 'f', 'w', 'o'), ['hisway:left', 'hisway:right'], turn=True)
