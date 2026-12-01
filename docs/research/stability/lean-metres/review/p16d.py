"""Where the arm's extra turn is: the paired heading change (arm - braced) by tS 2.0 and 2.5, Compress and Crouch turns,
split by the arm's board roll at the release (tS 2.0) below 25 deg or at 25 or more; rides up at the end time in both."""
import json, sys, collections, statistics as st
wrap = lambda d: (d + 180) % 360 - 180
up = lambda r, t: r['stood'] and (not r['fell'] or r['fellAt'] > t) and not (r['cut'] and r.get('cutAt') is not None and r['cutAt'] <= t)
def load(d):
    L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
    O = collections.defaultdict(dict)
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not l.startswith('{"kind":"o"'): continue
            x = json.loads(l)
            if 'rid' in x: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[0] not in ('compress', 'crouch') or p[1] not in ('left', 'right'): continue
            t = round(x['tS'], 2)
            if t in (1.0, 2.0, 2.5) and abs(x['tS'] - t) < 0.009: O[f'big:s{s}:w{x["wave"]}:{x["script"]}'][t] = x
    return L, O
A, B = sys.argv[1], sys.argv[2]
LA, OA = load(A); LB, OB = load(B)
for T in (2.0, 2.5):
    res = {'lt25': [], 'ge25': []}
    for k in OA:
        if k not in OB or k not in LA or k not in LB: continue
        if not (up(LA[k], T) and up(LB[k], T)): continue
        a, b = OA[k], OB[k]
        if not all(t in a and t in b for t in (1.0, 2.0, T)): continue
        g = 1 if k.endswith(':left') else -1
        ha = g * wrap(a[T]['hdg'] - a[1.0]['hdg']); hb = g * wrap(b[T]['hdg'] - b[1.0]['hdg'])
        res['ge25' if g * a[2.0]['roll'] >= 25 else 'lt25'].append(ha - hb)
    print(f'{A.rsplit("/",1)[-1]} - braced, H by {T}:', ' | '.join(f'{n}: {st.median(v):+.2f} ({len(v)}; {sum(1 for x in v if x > 0)} up)' if v else f'{n}: -' for n, v in res.items()))
