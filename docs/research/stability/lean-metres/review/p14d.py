"""The release across every deep turn of a run (Big s1-3, Compress and Crouch, the 1 s stick): for each ride, at tS 2.0
(the stick let go) the board's roll, the body's bank and the yaw rate; the first tS after 2.0 at which the lean sent is
below the body's bank ('cross'); the first tS at which the board's roll passes 45 and 60 deg; and the fall (balance) or
'lasts'. Then, falls after the release against the rides that last: the median and range of the roll at 2.0 and at 2.1."""
import json, sys, statistics as st
def load(d):
    L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
    R = {}
    for s in (1, 2, 3):
        O, F = {}, {}
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"f"')): continue
            x = json.loads(l)
            if 'rid' in x: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[0] not in ('compress', 'crouch') or p[1] not in ('left', 'right'): continue
            (O if x['kind'] == 'o' else F)[(x['wave'], x['script'], round(x['tS'], 4))] = x
        for k, o in O.items():
            m = dict(o); m['yawR'] = F.get(k, {}).get('yaw')
            R.setdefault(f'big:s{s}:w{k[0]}:{k[1]}', []).append(m)
    for k in R: R[k].sort(key=lambda m: m['tS'])
    return L, R
def first(fr, cond, t0=2.0):
    return next((m['tS'] for m in fr if m['tS'] >= t0 - 1e-9 and cond(m)), None)
for d in sys.argv[1:]:
    L, R = load(d)
    print(f'== {d.rsplit("/",1)[-1]}')
    groups = {'after': [], 'lasts': []}
    for k in sorted(R):
        if k not in L or not L[k]['stood']: continue
        r = L[k]; fr = R[k]; g = 1 if k.endswith(':left') else -1
        at2 = next((m for m in fr if abs(m['tS'] - 2.0) < 0.009), None)
        at21 = next((m for m in fr if abs(m['tS'] - 2.1) < 0.009), None)
        if not at2: continue
        sent = lambda m: g * (m['mS'] if m.get('mS') not in (None, 0) else m['ask'])
        cross = first(fr, lambda m: sent(m) < g * m['bank'])
        r45 = first(fr, lambda m: g * m['roll'] > 45); r60 = first(fr, lambda m: g * m['roll'] > 60)
        bal = r['fell'] and r['cause'] == 'balance'
        tag = (f"falls {r['fellAt']:.2f} ({r['cause']})" if r['fell'] else 'lasts')
        if bal and r['fellAt'] > 2.0 and r['fellAt'] < 3.5: groups['after'].append((g * at2['roll'], g * at21['roll'] if at21 else None, cross, r45, r['fellAt'], k))
        elif not r['fell'] and not r['cut']: groups['lasts'].append((g * at2['roll'], g * at21['roll'] if at21 else None))
    for name, v in groups.items():
        if not v: continue
        r2 = [x[0] for x in v]; r21 = [x[1] for x in v if x[1] is not None]
        print(f'  {name:6s} n {len(v)} | roll at 2.0 median {st.median(r2):.1f} (range {min(r2):.1f}-{max(r2):.1f}) | at 2.1 {st.median(r21):.1f} ({min(r21):.1f}-{max(r21):.1f})')
    for x in groups['after']:
        print(f"     {x[5]:28s} roll@2.0 {x[0]:5.1f} @2.1 {x[1] if x[1] is None else round(x[1],1)} | sent<body at {x[2]} | roll>45 at {x[3]} | falls {x[4]:.2f}")
