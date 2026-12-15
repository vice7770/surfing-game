"""3.9z: the one WETROW run (REGISTRATION.md §7 causes, §5 the water's yaw, §6 the body's spheres; R2 per sphere).

Usage: python3 -I wr.py <rows.jsonl> <tables.py path>
Reads `hisway:climb` seed 1 with its `wr` rows; phases by tables.py's own rule (imported by path).
"""
import importlib.util
import json
import statistics as st
import sys
from collections import Counter, defaultdict

PARTS = ['pelvis', 'torso', 'head', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg']
WET = 0.01
spec = importlib.util.spec_from_file_location('tables', sys.argv[2])
T = importlib.util.module_from_spec(spec)
spec.loader.exec_module(T)

rides = defaultdict(lambda: defaultdict(dict))
for line in open(sys.argv[1]):
    if not line.startswith('{"kind":'):
        continue
    r = json.loads(line)
    if r.get('script') != 'hisway:climb' or r.get('tS') is None or r['kind'] not in ('f', 'o', 'b', 's', 'c', 'wr'):
        continue
    rides[r['wave']][round(r['tS'], 4)][r['kind']] = r

cause = defaultdict(Counter)
sphere = defaultdict(lambda: [0] + [0] * 7)
yaw = defaultdict(lambda: [[], []])
r2 = Counter()
r2ex = []
lockwin = []
radii = None
for wave, by_t in sorted(rides.items()):
    ph = T.phases_climb('hisway:climb', by_t)
    lock = T.first_turn_lock(by_t)
    for t, p in ph.items():
        d = by_t[t]
        w, b, o = d.get('wr'), d.get('b'), d.get('o')
        if not w or not b:
            continue
        radii = w.get('r', radii)
        P = w['p']
        sphere[p][0] += 1
        for i in range(7):
            if P[i][0] > WET:
                sphere[p][1 + i] += 1
            # R2 per sphere: share > 0 exactly when the force is not 0.
            fz = any(abs(x) > 0 for x in P[i][9:12])
            k = (P[i][0] > 0, fz)
            r2[k] += 1
            if k[0] != k[1]:
                r2ex.append((wave, t, PARTS[i], P[i][0], P[i][5], P[i][9:12]))
        # The water's yaw moment (all seven spheres) against the rider's yaw moment on the board.
        if o and o.get('yRider') is not None:
            yaw[p][0].append(sum(P[i][12] for i in range(7)))
            yaw[p][1].append(o['yRider'])
            if lock is not None and lock - 1e-9 <= t <= lock + 1.5 + 1e-9:
                kap = 1 if (by_t[lock]['f'].get('st') or 0) > 0 else -1
                lockwin.append((kap * sum(P[i][12] for i in range(7)), kap * o['yRider'], any(P[i][0] > WET for i in range(7))))
        # The causes, per wet leg (slots 5, 6).
        rail = abs(o['rail']) if o and o.get('rail') is not None else 0
        for i in (5, 6):
            wet, wet0, dd, D, k, lip, lens = P[i][:7]
            if wet <= WET:
                continue
            r = radii[i] if radii else 0.1235
            if D is not None and dd is not None and dd > D and k is not None and k > 0:
                c = '(a-sink)' if (w.get('cg') is not None and w['cg'] > 0) else '(a-pitch)'
                c += ' hollow ' + ('open' if b.get('hO') else 'shut') + (', rail>=10' if rail >= 10 else ', rail<10')
            elif D is not None and dd is not None and dd <= D and D > -r:
                c = '(b) below a dry deck plane'
            elif lip and lip > 0:
                c = '(c) lip'
            elif lens and lens > 0:
                c = '(c) lens'
            elif D is None:
                c = '(c) outside the planform'
            else:
                c = '(c) face above a dry deck (board sample dry)'
            cause[p][c] += 1

ORDER = ['stand', 'first turn', 'line', 'up turn', 'turn down', 'top', 'run-out']
print('# WETROW run: `hisway:climb`, seed 1, `on` (his address + &fastRail=on), Big, Canyon vb; rows by phase\n')
print(f'radii (m): {radii}\n')
print('## The spheres: share of standing steps wet (applyWater share > 0.01)\n')
print('| phase | steps | ' + ' | '.join(PARTS) + ' |')
print('|' + '---|' * (2 + len(PARTS)))
for p in ORDER:
    if p in sphere:
        n = sphere[p][0]
        print(f'| {p} | {n} | ' + ' | '.join(f'{sphere[p][1 + i] / n:.2f}' for i in range(7)) + ' |')
print('\n## Why the legs are wet (wet leg-steps, ordered exclusive split, REGISTRATION.md §7)\n')
for p in ORDER:
    if p in cause:
        tot = sum(cause[p].values())
        print(f'- **{p}** ({tot} wet leg-steps): ' + '; '.join(f'{c} {n} ({n / tot:.0%})' for c, n in cause[p].most_common()))
print('\n## The water\'s yaw moment on the board against the rider\'s (N·m, about the board\'s centre, world up; medians and means)\n')
print('| phase | steps | water yaw median | water yaw mean | yRider mean | mean |water| / mean |yRider| |')
print('|---|---|---|---|---|---|')
for p in ORDER:
    if p in yaw and yaw[p][0]:
        a, b2 = yaw[p][0], yaw[p][1]
        ra = sum(abs(x) for x in a) / len(a)
        rb = sum(abs(x) for x in b2) / len(b2)
        print(f'| {p} | {len(a)} | {st.median(a):+.2f} | {sum(a) / len(a):+.2f} | {sum(b2) / len(b2):+.2f} | {ra / rb if rb else float("nan"):.3f} |')
if lockwin:
    wy = [x[0] for x in lockwin]
    ry = [x[1] for x in lockwin]
    print(f'\nFirst turns\' lock windows ([lock, lock + 1.5 s], {len(lockwin)} steps), in the turn\'s sense: water yaw mean {sum(wy) / len(wy):+.2f} N·m, '
          f'median {st.median(wy):+.2f}; yRider mean {sum(ry) / len(ry):+.2f}; steps with any sphere wet {sum(1 for x in lockwin if x[2])}; '
          f'water yaw mean over the dry-sphere steps {sum(x[0] for x in lockwin if not x[2]) / max(1, sum(1 for x in lockwin if not x[2])):+.2f}')
print(f'\n## R2 per sphere: (share > 0, force != 0) cells {dict((str(k), v) for k, v in r2.items())}; exceptions {len(r2ex)}')
for e in r2ex[:8]:
    print('  ', e)
