"""(c)'s changes on water, by the still water's depth at the crest and by how much of the entry they take.
usage: classify.py AB.json C.json"""
import json, sys, statistics as st
a = json.load(open(sys.argv[1])); b = json.load(open(sys.argv[2]))
B = [('run-up (crest above the still line)', -99, 0), ('swash and inner surf, still depth 0-0.5 m', 0, 0.5), ('inner surf 0.5-1.5 m', 0.5, 1.5), ('surf zone 1.5-3 m', 1.5, 3), ('outer, over 3 m', 3, 99)]
rows = {n: [] for n, _, _ in B}; tot = {n: 0 for n, _, _ in B}; totlen = {n: 0.0 for n, _, _ in B}
for sa, sb in zip(a['list'], b['list']):
    eb = {(e[0], e[1]): e for e in sb['entries']}
    for e in sa['entries']:
        d = e[7]
        n = next(n for n, lo, hi in B if lo <= d < hi)
        tot[n] += 1; totlen[n] += e[3] * e[4]
        f = eb.get((e[0], e[1]))
        lb = f[3] if f and f[4] > 0 else 0
        if f is None or abs(f[3] - e[3]) > 1e-3 or abs(f[4] - e[4]) > 1e-3:
            rows[n].append((e[3] - lb, (e[3] - lb) / e[3] if e[3] > 0 else 0, e[4], e[3] * e[4] - (lb * f[4] if f else 0)))
for n, _, _ in B:
    r = rows[n]
    if not tot[n]: continue
    if not r: print(f'{n}: {tot[n]} entries, none changed'); continue
    L = [x[0] for x in r]; F = [x[1] for x in r]; W = sum(x[3] for x in r)
    print(f'{n}: {len(r)} of {tot[n]} changed ({100*len(r)/tot[n]:.0f} %); lost median {st.median(L):.2f} m, largest {max(L):.2f} m; share of the entry lost median {100*st.median(F):.0f} %, 90th {100*sorted(F)[int(.9*len(F))]:.0f} %; white drawn (length x scale) lost {100*W/totlen[n]:.1f} % of the stretch')
