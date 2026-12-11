"""3.9q phase 13 (post hoc, not registered): per script, the placed rides' falls within 2 and 4 s and by the end (8 s), and for the rides
standing at 2 s how far the path (the board's ground velocity, horizontal) turned toward the face's low side from
tS 0.25 to tS 2 s, and the ground speed then and there. The low side per ride from the tilt at the placement (tS 0,
where the board lies flat on the face; rides tilted under 3 deg there are left out). Read only.

usage: python3 -I p13turns.py <runs dir> <run> <scripts, comma-separated> <seeds, comma-separated>
"""
import json
import math
import os
import sys
root, run, scripts, seeds = sys.argv[1], sys.argv[2], sys.argv[3].split(','), [int(x) for x in sys.argv[4].split(',')]
def cross(a, b):
    return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
for sc in scripts:
    f2 = f4 = f8 = n = 0; turns = []; sp = []
    for seed in seeds:
        rides = {}
        for line in open(os.path.join(root, run, f'big_s{seed}.jsonl')):
            if f'"script":"{sc}"' not in line: continue
            k = line[9:line.index('"', 9)]
            if k not in ('b', 'summary', 'pp'): continue
            r = json.loads(line); rd = rides.setdefault(r['wave'], {})
            if k == 'b': rd.setdefault('b', {})[round(r['tS']*60)] = r
            else: rd[k] = r
        for w, rd in rides.items():
            sm = rd.get('summary') or {}
            if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'): continue
            B = rd.get('b', {}); b0 = B.get(0)
            if not b0: continue
            l0 = cross(b0['bu'], b0['bf'])
            if abs(l0[1]) < math.sin(3/57.2958): continue
            sig = 1 if l0[1] < 0 else -1
            n += 1
            tf = sm.get('fellAfterStand')
            f2 += tf is not None and tf <= 2; f4 += tf is not None and tf <= 4; f8 += tf is not None
            a, c = B.get(15), B.get(120)
            if a and c:
                ha = math.atan2(a['vb'][0], a['vb'][2]); hc = math.atan2(c['vb'][0], c['vb'][2])
                d = (hc - ha + math.pi) % (2*math.pi) - math.pi
                # + toward the low side: the low side is +left (sigma=1); a heading turn toward left is + about world y
                turns.append(sig * d * 57.2958)
                sp.append((math.hypot(a['vb'][0], a['vb'][2]), math.hypot(c['vb'][0], c['vb'][2])))
    turns.sort(); m = len(turns)
    def g(x):
        return '-' if x is None else f'{x:.1f}'
    pick = (lambda xs, i: xs[i] if m else None)
    print(f"- `{run}` `{sc}`: rides {n}, fell within 2 s {f2}, within 4 s {f4}, by the end (8 s) {f8}; standing at 2 s {m}: the path turned toward the "
          f"face's low side from tS 0.25 to 2 s p50 {g(pick(turns, m // 2))} deg (p25 {g(pick(turns, m // 4))}, p75 {g(pick(turns, 3 * m // 4))}); "
          f"ground speed p50 {g(pick(sorted(x for x, _ in sp), m // 2))} -> {g(pick(sorted(y for _, y in sp), m // 2))} m/s")
