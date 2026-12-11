"""3.9k part 6: one dive's series, row by row (every 3rd frame): the pitch, the surface, the flow, the ledger's main terms.

usage: python3 -I trace.py <rows.jsonl> <seed> <set> <variant> [<to s>=2]
"""
import json
import sys

path, seed, set_id, variant = sys.argv[1:5]
to = float(sys.argv[5]) if len(sys.argv) > 5 else 2.0
seed, set_id = int(seed), int(set_id)
rows = []
dx = None
for line in open(path):
    r = json.loads(line)
    if r.get('seed') != seed or r.get('set') != set_id or r.get('v') != variant:
        continue
    if r['kind'] == 'ds':
        rows.append(r)
    elif r['kind'] == 'dx':
        dx = r
rows.sort(key=lambda r: r['t'])
K = ['hull', 'plate', 'addedMass', 'radiation', 'buoyancy', 'riderResid', 'press', 'knee', 'ropeChest', 'ropeHands', 'shiftAcross', 'shiftAlong', 'contact']
print('   t   dk at   pit  pitS slope    wp   rol   dN    dM    dT   vT    dr  brk ahead flowUpM flowAlM | ' + ' '.join(f'{k[:6]:>6}' for k in K))
for r in rows:
    if r['t'] > to:
        break
    lg = r.get('lg') or {}
    fl = r.get('flow') or [0] * 6
    print(f'{r["t"]:5.2f} {r["dk"]:2d} {r["at"]:2d} {r["pit"]:6.1f} {r["pitS"]:5.1f} {r["slope"]:5.1f} {r["wp"]:6.0f} {r["rol"]:5.1f} {r["dN"]:5.2f} {r["dM"]:5.2f} {r["dT"]:5.2f} {r["vT"]:4.1f} {r["dr"]:5.2f} {r["brk"]:4.2f} {r["ahead"]:5.1f} {fl[2]:7.2f} {fl[3]:7.2f} | '
          + ' '.join(f'{lg.get(k, 0):6.0f}' for k in K))
if dx:
    keep = {k: dx.get(k) for k in ('end', 'endAfterLetGo', 'grabbed', 'lieAfterLetGo', 'setback', 'hitAt', 'diveStart', 'spawnedAt', 'hitSea', 'pitchMax', 'pitSMax', 'deck', 'nose', 'tail', 'noseFirst', 'tailFirst', 'flips', 'fail', 'lastSecond', 'afterLie')}
    print(json.dumps(keep))
