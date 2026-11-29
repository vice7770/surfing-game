"""Coordinator's registered cases for 3.6y (the plan library): every Big Compress turn stood on today (3.6j's off
labels, Canyon Big seeds 1-3, his address with cueLater=on&plantFloor=6, the bench's drive). Per case: today's outcome
(the report's cause rule), H today (side x wrapped hdg change tS 1.0 -> 2.5, world frame, deg, if up at 2.5), the
target (tall's same-wave H at 2.5 if tall is up then, else tall's Big median) and the guard (0.8 x tall's same-wave vW
at 2.5, else 0.8 x tall's Big median), exactly 3.6x's rule (its p1.py reproduced it)."""
import json, sys, collections, statistics as st
S = sys.argv[1]
wrap = lambda d: (d + 180) % 360 - 180
L = {r['id']: r for r in map(json.loads, open(f'{S}/review36j/m/off/big/rides.jsonl'))}
J = collections.defaultdict(lambda: collections.defaultdict(list))
for seed in (1, 2, 3):
    for l in open(f'{S}/36j/scr/off/big_s{seed}.jsonl'):
        if l.startswith('{"kind":"o"') or l.startswith('{"kind":"f"'):
            o = json.loads(l); J[f"big:s{seed}:w{o['wave']}:{o['script']}"][o['kind']].append(o)
def at(rows, t, tol=0.009):
    if not rows: return None
    r = min(rows, key=lambda o: abs(o['tS'] - t)); return r if abs(r['tS'] - t) < tol else None
def side(o):
    x = [r['ask'] for r in o if 1.0 <= r['tS'] < 2.0 and r['ask'] != 0]; return (1 if st.mean(x) > 0 else -1) if x else 0
up = lambda r, t: r['stood'] and (not r['fell'] or r['fellAt'] > t) and not (r['cut'] and r.get('cutAt') is not None and r['cutAt'] <= t)
def H(k, t=2.5):
    o = J[k]['o']; a0, a1 = at(o, 1.0), at(o, t); return side(o) * wrap(a1['hdg'] - a0['hdg']) if a0 and a1 and up(L[k], t) else None
def V(k, t=2.5):
    r = at(J[k]['f'], t); return r['vW'] if r and up(L[k], t) else None
talls = [k for k in L if k.startswith('big:') and k.split(':')[3] == 'none' and len(k.split(':')) == 5 and up(L[k], 2.5)]
mH, mV = st.median([H(k) for k in talls]), st.median([V(k) for k in talls])
ids = sorted([k for k in L if k.startswith('big:') and (k.endswith(':compress:left') or k.endswith(':compress:right')) and L[k]['stood']],
             key=lambda k: (int(k.split(':')[1][1:]), int(k.split(':')[2][1:]), k.split(':')[-1]))
x36 = {'big:s1:w5:compress:left', 'big:s1:w5:compress:right', 'big:s2:w6:compress:left', 'big:s2:w10:compress:right',
       'big:s3:w6:compress:left', 'big:s3:w6:compress:right', 'big:s3:w3:compress:left', 'big:s1:w11:compress:right'}
out = []
print(f"tall's Big medians at tS 2.5: H {mH:.4f} deg, V {mV:.4f} m/s ({len(talls)} rides)")
print('| # | case | today | H today | target (from) | guard | searched in 3.6x |')
print('| --- | --- | --- | --- | --- | --- | --- |')
for n, k in enumerate(ids, 1):
    r = L[k]; p = k.split(':'); tk = ':'.join(p[:3]) + f':none:{p[4]}'
    th, tv = (H(tk), V(tk)) if tk in L else (None, None)
    tg, gd, frm = (th, 0.8 * tv, 'tall, same wave') if th is not None and tv is not None else (mH, 0.8 * mV, "tall's median")
    today = 'lasts' if (r['stood'] and not r['fell'] and not r['cut']) else (f"{r['cause']} at {r['fellAt']:.2f}" if r['fell'] else 'cut')
    h = H(k)
    out.append({'n': n, 'id': k, 'seed': int(p[1][1:]), 'wave': int(p[2][1:]), 'side': p[4], 'today': today, 'H': h, 'target': tg, 'targetFrom': frm, 'guard': gd, 'in36x': k in x36})
    print(f"| {n} | `{k}` | {today} | {('%.1f' % h) if h is not None else '-'} | {tg:.2f} ({frm}) | {gd:.3f} | {'yes' if k in x36 else ''} |")
c = collections.Counter(o['today'].split(' ')[0] for o in out)
print('today:', dict(c), '| waves:', len({(o['seed'], o['wave']) for o in out}), '| new cases to search:', sum(1 for o in out if not o['in36x']),
      '| waves needing a new search:', len({(o['seed'], o['wave']) for o in out if not o['in36x']}))
json.dump({'tallMedianH': mH, 'tallMedianV': mV, 'cases': out}, open(f'{S}/plan36y/cases.json', 'w'), indent=1)
