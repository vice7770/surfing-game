# What rolls the deck past 35 deg: the roll moments by term (w rows, N·m, + into the turn) from the moment the deck passes
# 30 deg, for leans that fell and leans that came back, the climbs alone, with the deck's and the body's rates (deg/s).
import sys, math, json, glob, statistics as st, collections
S = "<scratch>"; med = lambda v: round(st.median(v), 0) if v else None
T = ('qRid', 'qB', 'qP', 'qAm', 'qRad', 'qFin', 'qRail', 'qFr', 'qSuc', 'qGy', 'qTot')
def load(d):
    R = {}
    for fn in sorted(glob.glob(d + '/*.jsonl')):
        sw = fn.split('/')[-1][:-6]
        for l in open(fn):
            if l[9] in 'fows' and (l.startswith('{"kind":"f",') or l.startswith('{"kind":"summary"') or l.startswith('{"kind":"o",') or l.startswith('{"kind":"w",')):
                r = json.loads(l)
                if 'script' not in r: continue
                e = R.setdefault((sw, r['script'], r['wave']), {'f': {}, 'o': {}, 'w': {}, 's': None})
                if r['kind'] == 'summary': e['s'] = r
                else: e[r['kind']][round(r['tS'] * 60)] = r
    return {k: e for k, e in R.items() if e['s'] and e['s']['stand'] is not None}
G = {'fell': collections.defaultdict(lambda: collections.defaultdict(list)), 'back': collections.defaultdict(lambda: collections.defaultdict(list))}; n = collections.Counter()
for d in (S + '/39z/p2/runs/C/on',):
    for key, e in load(d).items():
        t = e['s']['fellAfterStand']; end = round((t if t is not None else 8) * 60); ks = sorted(e['o']); on = False; last = -999
        for k in ks:
            o = e['o'][k]
            if abs(o['bank']) >= 45 and k < end - 24:
                if not on and k - last > 30:
                    on = True; sg = 1 if o['bank'] > 0 else -1
                    up = next((q for q in ks if q > k and abs(e['o'][q]['bank']) < 30 and q < end - 12), None); lab = 'back' if up is not None else 'fell'
                    # zero: the last step before k with the deck under 30 deg
                    z = next((q for q in reversed(ks) if q < k and e['o'][q]['roll'] * sg < 30), None)
                    if z is None: continue
                    n[lab] += 1
                    for dt in (-18, -9, 0, 6, 12, 18, 24, 36):
                        w, oo, f = e['w'].get(z + dt), e['o'].get(z + dt), e['f'].get(z + dt)
                        if not w or not oo or not f or z + dt >= end - 6: continue
                        for m in T: G[lab][dt][m].append(sg * w[m] * -1)
                        G[lab][dt]['deck'].append(sg * oo['roll']); G[lab][dt]['lean'].append(sg * oo['bank']); G[lab][dt]['rail'].append(sg * oo['rail']); G[lab][dt]['v'].append(f['vW']); G[lab][dt]['yaw'].append(sg * f['yaw']); G[lab][dt]['stick'].append(sg * f['st']); q0, q1 = e['o'].get(z + dt - 3), e['o'].get(z + dt + 3)
                        if q0 and q1: G[lab][dt]['dr'].append(sg * (q1['roll'] - q0['roll']) * 10); G[lab][dt]['br'].append(sg * (q1['bank'] - q0['bank']) * 10)
                last = k
            elif abs(o['bank']) < 30: on = False
for lab in ('fell', 'back'):
    print('==', lab, n[lab])
    for dt in sorted(G[lab]):
        g = G[lab][dt]; print(f"  {dt/60:5.2f} s n {len(g['deck']):2} | deck rate {med(g['dr'])} body rate {med(g['br'])} | deck {med(g['deck'])} lean {med(g['lean'])} rail {med(g['rail'])} yaw {med(g['yaw'])} v {round(st.median(g['v']),1)} stick {med(g['stick'])} |", ' '.join(f"{m[1:]} {med(g[m])}" for m in T))
