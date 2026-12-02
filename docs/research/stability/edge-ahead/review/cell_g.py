"""Coordinator's own ride-by-ride reading of the edge cell (independent of the builder's cell.py).
Deep turns (compress, crouch; left/right), s1 w9 apart, up at tS 2.0 in both runs. At tS 2.0: the board's roll (o row,
toward the steer) and the rider's moment M = -side * qRid (w row). Cell: M >= 70 and roll >= 25.
For the reference's cell rides: in or out of the cell in the arm; balance falls after the release in 2.0-3.5 (the
registered window), balance falls at any time after 2.0, and falls of any cause after 2.0; H by 2.5 (hdg 1.0 -> 2.5)."""
import json, sys, collections, statistics as st
wrap = lambda d: (d + 180) % 360 - 180
def load(d):
    L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
    A = collections.defaultdict(dict)
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"')): continue
            x = json.loads(l)
            if 'rid' in x: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[0] not in ('compress', 'crouch') or p[1] not in ('left', 'right'): continue
            k = f'big:s{s}:w{x["wave"]}:{x["script"]}'
            for t in (1.0, 2.0, 2.5):
                if abs(x['tS'] - t) < 0.009:
                    if x['kind'] == 'o':
                        A[k][('roll', t)] = x['roll']; A[k][('hdg', t)] = x['hdg']
                    else: A[k][('q', t)] = x['qRid']
    return L, A
def state(L, A, k):
    r = L.get(k); a = A.get(k, {})
    if not r or not r['stood'] or (r['fell'] and r['fellAt'] <= 2.0) or ('q', 2.0) not in a or ('roll', 2.0) not in a: return None
    g = 1 if k.endswith(':left') else -1
    M = -g * a[('q', 2.0)]; roll = g * a[('roll', 2.0)]
    H = g * wrap(a[('hdg', 2.5)] - a[('hdg', 1.0)]) if ('hdg', 2.5) in a and ('hdg', 1.0) in a else None
    up25 = not (r['fell'] and r['fellAt'] <= 2.5)
    return dict(M=M, roll=roll, cell=(M >= 70 and roll >= 25), b35=(r['fell'] and r['cause'] == 'balance' and r['fellAt'] < 3.5),
                bany=(r['fell'] and r['cause'] == 'balance'), fany=bool(r['fell'] or r.get('cut')), at=r['fellAt'] if r['fell'] else None,
                cause=r['cause'] if r['fell'] else None, H=H if up25 else None)
ref, arm = sys.argv[1], sys.argv[2]
LR, AR = load(ref); LA, AA = load(arm)
rows = []
for k in sorted(set(AR) | set(AA)):
    if ':s1:w9:' in k: continue
    a, b = state(LR, AR, k), state(LA, AA, k)
    if a and b: rows.append((k, a, b))
def cnt(xs, f): return sum(1 for x in xs if f(x))
cellR = [(k, a, b) for k, a, b in rows if a['cell']]
moved = [x for x in cellR if not x[2]['cell']]; left = [x for x in cellR if x[2]['cell']]; other = [x for x in rows if not x[1]['cell']]
print(f'{ref.rsplit("/",1)[-1]} -> {arm.rsplit("/",1)[-1]}: {len(rows)} rides up at 2.0 in both; ref cell {len(cellR)}; left in {len(left)}; moved out {len(moved)}; others {len(other)}')
for name, grp in (('ref cell (all)', cellR), ('left in', left), ('moved out', moved), ('others', other)):
    print(f'  {name:15s} n {len(grp):2d} | bal 2.0-3.5 ref {cnt(grp, lambda x: x[1]["b35"])} arm {cnt(grp, lambda x: x[2]["b35"])} | bal any time ref {cnt(grp, lambda x: x[1]["bany"])} arm {cnt(grp, lambda x: x[2]["bany"])} | any fall/cut ref {cnt(grp, lambda x: x[1]["fany"])} arm {cnt(grp, lambda x: x[2]["fany"])} | arm enters cell {cnt(grp, lambda x: x[2]["cell"])}')
dH = [b['H'] - a['H'] for k, a, b in moved if a['H'] is not None and b['H'] is not None]
if dH: print(f'  moved out: H by 2.5 arm - ref median {st.median(dH):+.1f} mean {st.mean(dH):+.1f} (n {len(dH)}; up/down {sum(1 for d in dH if d > 0)}/{sum(1 for d in dH if d < 0)}); ref H median {st.median([a["H"] for k,a,b in moved if a["H"] is not None]):.1f}')
print('  moved out, ride by ride (ref roll/M -> arm roll/M; ref fall -> arm fall):')
for k, a, b in moved:
    f = lambda s: f'{s["cause"]}@{s["at"]:.2f}' if s['at'] is not None else 'lasts'
    hh = f'H {a["H"]:.1f}->{b["H"]:.1f}' if a['H'] is not None and b['H'] is not None else 'H -'
    print(f'    {k:28s} {a["roll"]:5.1f}/{a["M"]:5.1f} -> {b["roll"]:5.1f}/{b["M"]:5.1f} | {f(a):14s} -> {f(b):14s} | {hh}')
newin = [x for x in other if x[2]['cell']]
if newin: print('  others that enter the cell in the arm:', [(k, round(b['roll'],1), round(b['M'],1)) for k, a, b in newin])
lateA = [(k, b['cause'], b['at']) for k, a, b in rows if b['at'] is not None and b['at'] >= 3.5]
lateR = [(k, a['cause'], a['at']) for k, a, b in rows if a['at'] is not None and a['at'] >= 3.5]
print(f'  falls at tS >= 3.5 among these rides: ref {len(lateR)} arm {len(lateA)}: arm {[(k, c, round(t, 2)) for k, c, t in lateA]}')
