"""On a control run (the new probe's pM, the balance's own predicted moment): pM toward the steer against the rows' M =
-g qRid at tS 1.0-2.0 (deep turns, standing), and the crossing grid of e3.py with pM in place of the proxy (rides that
have a label; partial runs read what is there)."""
import json, sys, os, collections, statistics as st
d = sys.argv[1]
L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))} if os.path.exists(f'{d}/rides.jsonl') else {}
T = collections.defaultdict(dict)
for s in (1, 2, 3):
    if not os.path.exists(f'{d}/big_s{s}.jsonl'): continue
    for l in open(f'{d}/big_s{s}.jsonl'):
        if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"')): continue
        x = json.loads(l)
        if 'script' not in x or x['tS'] < 0.99 or x['tS'] > 2.01: continue
        p = x['script'].split(':')
        if len(p) != 2 or p[0] not in ('compress', 'crouch') or p[1] not in ('left', 'right'): continue
        g = 1 if p[1] == 'left' else -1
        row = T[f'big:s{s}:w{x["wave"]}:{x["script"]}'].setdefault(round(x['tS'] * 60), {})
        if x['kind'] == 'o': row.update(pM=g * x['pM'], pRoll=g * x['pRoll'], roll=g * x['roll'])
        else: row.update(M=-g * x['qRid'])
err = [r['pM'] - r['M'] for s in T.values() for i, r in s.items() if 90 <= i <= 120 and 'pM' in r and 'M' in r]
q = lambda v, f: sorted(v)[int(f * len(v))]
print(f'{d.rsplit("/",1)[-1]}: pM - M at tS 1.5-2.0: median {st.median(err):+.1f}, q10 {q(err,.1):+.1f}, q90 {q(err,.9):+.1f} N m (n {len(err)} frames, {len(T)} rides)')
at = [(s[120]['pM'], s[120]['M']) for s in T.values() if 120 in s and 'pM' in s[120] and 'M' in s[120]]
if at: print(f'  at tS 2.0: pM median {st.median(a for a, _ in at):.1f}, M median {st.median(b for _, b in at):.1f}; pM-M median {st.median(a - b for a, b in at):+.1f}')
if L:
    for R in (20, 22, 25):
        line = []
        for Ml in (0, 60, 65, 70):
            fc = lc = 0; ts = []
            for k, s in T.items():
                r = L.get(k)
                if not r or not r['stood'] or (r['fell'] and r['fellAt'] <= 2.0) or 120 not in s or ':s1:w9:' in k: continue
                after = r['fell'] and r['cause'] == 'balance' and r['fellAt'] < 3.5
                t = next((i / 60 for i in sorted(s) if 60 <= i <= 120 and 'pM' in s[i] and s[i]['pRoll'] >= R and s[i]['pM'] >= Ml), None)
                if t is None: continue
                ts.append(t); fc += after; lc += not after
            line.append(f'M{Ml}: {fc} f, {lc} l, t {st.median(ts) if ts else 0:.2f}')
        print(f'  R{R}: ' + ' | '.join(line))
