# The deep-lean falls: the last 2 s, and every deep lean (45 deg or more) on the same drives: did the rider come back up?
import sys, math, statistics as st, collections
src = open("<scratch>/lr/groups.py").read().split("for name, d, sc in")[0]; exec(src)
med = lambda v: round(st.median(v), 1) if v else None
def at(rows, t, k):
    b = min(rows, key=lambda r: abs(r['tS'] - t), default=None); return b[k] if b and abs(b['tS'] - t) < 0.03 else None
sgn = lambda x: (x > 0.1) - (x < -0.1)
for name, d in (('T2', S + '/39z/p2/runs/T/on/T2'), ('C', S + '/39z/p2/runs/C/on')):
    R = load(d); deep = []; sh = []; ep = collections.Counter(); epi = collections.defaultdict(list)
    for (sw, s, w), e in R.items():
        c, t = cls(e); o = e['o']; f = e['f']
        end = t if t is not None else 8
        if c == 'balance':
            b = at(o, t - 0.5, 'bank'); (deep if b is not None and abs(b) >= 35 else sh).append((sw, s, w, t, e))
        # episodes of |bank| >= 45 that start 0.4 s or more before any fall
        on = False; last = -9
        for r in o:
            if abs(r['bank']) >= 45 and r['tS'] < end - 0.4:
                if not on and r['tS'] - last > 0.5:
                    on = True; t0 = r['tS']; up = next((q['tS'] for q in o if q['tS'] > t0 and abs(q['bank']) < 30 and q['tS'] < end - 0.2), None)
                    k = 'back under 30' if up is not None else 'fell first'; ep[k] += 1; fs = {x['tS']: x for x in f}.get(t0)
                    if fs: epi[k].append((fs['vW'], abs(fs['yaw']), (up or end) - t0, sgn(fs['st']) == 0))
                last = r['tS']
            elif abs(r['bank']) < 30: on = False
    print('==', name, 'deep falls', len(deep), 'shallow', len(sh), '| leans of 45+:', dict(ep))
    for k, v in epi.items(): print('    at 45:', k, 'speed', med([x[0] for x in v]), 'yaw rate', med([x[1] for x in v]), 'time to the end', med([x[2] for x in v]), 'stick already off', sum(x[3] for x in v), 'of', len(v))
    for lab, G in (('deep', deep), ('shallow', sh)):
        print('  ', lab, 'before the fall:')
        for q in (2.0, 1.5, 1.0, 0.75, 0.5, 0.25, 0.1):
            V = collections.defaultdict(list)
            for sw, s, w, t, e in G:
                b = at(e['o'], t - q, 'bank')
                if b is None: continue
                k = 1 if at(e['o'], t - min(q, 0.5), 'bank') is None or at(e['o'], t - 0.1, 'bank') >= 0 else -1
                rl, ra, ak = at(e['o'], t - q, 'roll'), at(e['o'], t - q, 'rail'), at(e['o'], t - q, 'ask')
                y, v, vg, x = at(e['f'], t - q, 'yaw'), at(e['f'], t - q, 'vW'), at(e['f'], t - q, 'vG'), at(e['f'], t - q, 'st')
                V['lean'].append(k * b); V['deck'].append(k * rl); V['rail'].append(k * ra); V['ask'].append(k * ak); V['yaw'].append(k * y); V['v'].append(v); V['sup'].append(k * math.degrees(math.atan(vg * math.radians(y) / 9.81))); V['stick'].append(k * x); V['over'].append(k * b - V['sup'][-1])
            print(f"     -{q:4} s n {len(V['lean']):2}", ' '.join(f"{m} {med(V[m])}" for m in ('stick', 'ask', 'lean', 'deck', 'rail', 'yaw', 'v', 'sup', 'over')))
