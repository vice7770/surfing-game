#!/usr/bin/env python3
"""3.6y: a test-wave ride against another (3.6x's ident rule: the same stand, f and o rows; every stand and f field equal,
every shared o field equal). usage: twident.py <a.jsonl> <b.jsonl>"""
import json, sys
def rows(p):
    out = {'stand': [], 'f': [], 'o': []}
    for l in open(p):
        for k in out:
            if l.startswith('{"kind":"%s"' % k): out[k].append(json.loads(l))
    return out
a, b = rows(sys.argv[1]), rows(sys.argv[2])
bad = None
if a['stand'] != b['stand']: bad = ('stand',)
for k in ('f', 'o'):
    if bad: break
    if len(a[k]) != len(b[k]): bad = (k, 'rows', len(a[k]), len(b[k])); break
    for p, q in zip(a[k], b[k]):
        fs = (set(p) | set(q)) if k == 'f' else (set(p) & set(q))
        d = [f for f in fs if p.get(f) != q.get(f)]
        if d: bad = (k, p.get('tS'), d[:5]); break
print('identical (%d f, %d o rows)' % (len(a['f']), len(a['o'])) if not bad else f'DIFFERS {bad}')
