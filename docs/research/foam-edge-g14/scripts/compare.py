"""Pin: two probe dumps of the same restored sea, entry by entry (slot, column) at each sample.
usage: compare.py A.json B.json [x0 dx]  -> how many entries differ, and how (length lost, where)."""
import json, sys, statistics as st
a = json.load(open(sys.argv[1])); b = json.load(open(sys.argv[2]))
x0 = float(sys.argv[3]) if len(sys.argv) > 3 else -199.5
dx = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
STRETCH = [('upcoast bar and bowl', -180, -24), ('channel', -24, 28), ('middle', 28, 76), ('downcoast bar', 76, 180)]
def where(col):
    x = x0 + col * dx
    for n, lo, hi in STRETCH:
        if lo <= x < hi: return n
    return 'edge'
tot = same = 0
changed = []   # (t, col, x, field changes)
onlyA = onlyB = 0
for sa, sb in zip(a['list'], b['list']):
    assert abs(sa['t'] - sb['t']) < 1e-6
    ea = {(e[0], e[1]): e for e in sa['entries']}
    eb = {(e[0], e[1]): e for e in sb['entries']}
    for k in set(ea) | set(eb):
        tot += 1
        A = ea.get(k); B = eb.get(k)
        if A and B and A[2:6] == B[2:6]:
            same += 1; continue
        if A and not B: onlyA += 1
        if B and not A: onlyB += 1
        changed.append((sa['t'], k, A, B))
print(f'entries (slot, column, sample) {tot}; identical {same}; changed {len(changed)}; only in A {onlyA}; only in B {onlyB}')
# Classify: A past the water (past>=0.5 m in A) vs A on water
wetA = [c for c in changed if c[2] and c[2][6] < 0.5]
dryA = [c for c in changed if c[2] and c[2][6] >= 0.5]
print(f'  changed where A reached past the water by 0.5 m or more: {len(dryA)}; where A ended on water: {len(wetA)}')
def lost(c):
    A, B = c[2], c[3]
    la = A[3] if A else 0; lb = B[3] if B and B[4] > 0 else 0
    return la - lb
for name, group in (('past the water in A', dryA), ('on water in A', wetA)):
    if not group: continue
    L = [lost(c) for c in group]
    print(f'  {name}: length lost median {st.median(L):.2f} m, largest {max(L):.2f} m, gained most {-min(L):.2f} m; scale changed in {sum(1 for c in group if c[3] and abs(c[2][4]-c[3][4])>1e-3)}; crest changed in {sum(1 for c in group if c[3] and abs(c[2][2]-c[3][2])>1e-3)}')
    by = {}
    for c in group: by.setdefault(where(c[1][1]), []).append(lost(c))
    for n, v in sorted(by.items()): print(f'     {n}: {len(v)} entries, median {st.median(v):.2f} m, largest {max(v):.2f} m')
    times = sorted(set(round(c[0], 1) for c in group))
    print(f'     samples with one: {len(times)} of {len(a["list"])}; first {times[:6]}')
print('A past the water by 5 m or more in', sum(1 for s in a['list'] if any(e[6] >= 5 and e[4] >= 0.2 for e in s['entries'])), 'samples; B in', sum(1 for s in b['list'] if any(e[6] >= 5 and e[4] >= 0.2 for e in s['entries'])))
print('B past the water by 0.5 m or more (any scale):', sum(1 for s in b['list'] for e in s['entries'] if e[6] >= 0.5), 'entries; most', max([e[6] for s in b['list'] for e in s['entries']] + [0]))
print('A longest', max(e[3] for s in a['list'] for e in s['entries']), 'B longest', max(e[3] for s in b['list'] for e in s['entries']))
