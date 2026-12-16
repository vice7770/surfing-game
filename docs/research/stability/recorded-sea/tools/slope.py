"""What pushes a rider over late in a ride: the feet's sideways push, split into the board's motion through the water and the water's own change of flow, beside the water's
slope under the board. From the full rows of `pulse.ts` (`"truth": true`, `"until": 480`). Read only.

usage: slope.py seconds <full root>/<arm> <seeds>                             medians by second of the ride, from the stick
       slope.py ride <full root>/<arm> <seed> <group> <drive> <wave> <from> <to> [every]   one ride's steps, n from the stick
       slope.py late <full root>/<arm> <slim root>/<arm> <seeds>              the last second of every balance fall after 3.5 s (classes from the slim rows, `rides.py`)
Everything is told toward the side the rider leans to: a slope of -15 is water whose normal leans away from the rider's lean, so the rider leans uphill.
"""
import json, math, os, statistics as st, sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
D, G, M = 180 / math.pi, 9.81, 73


def read(root, groups, seeds):
    for g in groups:
        for s in seeds:
            rides = {}
            for l in open(f'{root}/{g}/big_s{s}.jsonl'):
                if l.startswith('{"kind":"km"'):
                    i = l.find(',"phi"')
                    r = json.loads(l[:i] + '}') if i > 0 else json.loads(l)
                    rides.setdefault((g, s, r['script'].split(':')[-1], r['wave']), {})[r['n']] = r
            yield from rides.items()


def look(R, n):
    a, b, c = R.get(n - 1), R.get(n + 1), R.get(n)
    if not a or not b or not c:
        return None
    w, psi, x = c['w'], c['w'][20], [-v for v in c['x']]
    side, fwd = (math.cos(psi), -math.sin(psi)), (math.sin(psi), math.cos(psi))
    sg = 1 if x[2] > 0 else -1
    d = lambda i, j, ax: ((b['w'][i] - a['w'][i]) * ax[0] + (b['w'][j] - a['w'][j]) * ax[1]) * 30
    feet, flow = d(9, 11, side) * sg, d(12, 13, side) * sg
    return {'n': n, 'v': c['v'], 'lean': sg * x[2] * D, 'roll': sg * x[0] * D, 'rate': sg * x[3] * D, 'turn': sg * x[4] * D, 'slip': sg * x[5] * D, 'feet': feet, 'flow': flow,
            'up': (b['w'][10] - a['w'][10]) * 30, 'load': w[18] / (M * G), 'slope': sg * math.atan2(w[14] * side[0] + w[16] * side[1], w[15]) * D, 'need': G * math.tan(sg * x[2]), 'side': sg}


def main():
    how, root = sys.argv[1], sys.argv[2]
    if how == 'seconds':
        B = {}
        for _, R in read(root, ('T1', 'T2', 'C'), sys.argv[3].split(',')):
            for n in range(min(R), max(R), 3):
                q = look(R, n)
                if q and q['v'] > 5.2 and 15 < q['lean'] < 65:
                    B.setdefault(min(5, n // 60), []).append(q)
        print('second  steps    v | lean roll | feet to the lean side, m/s2 = board through the water + the flow | needed to hold the lean | load | slope')
        for s in sorted(B):
            m = lambda f: st.median(q[f] for q in B[s])
            print(f"{s}-{s + 1} {len(B[s]):8d} {m('v'):5.1f} | {m('lean'):4.0f} {m('roll'):4.0f} | {m('feet'):5.1f} = {st.median(q['feet'] - q['flow'] for q in B[s]):5.1f} {m('flow'):5.1f} | {m('need'):5.1f} | {m('load'):4.2f} | {m('slope'):5.1f}")
    elif how == 'ride':
        seed, g, sc, wave, a, b = sys.argv[3], sys.argv[4], sys.argv[5], int(sys.argv[6]), int(sys.argv[7]), int(sys.argv[8])
        print('    s     v | lean rate | roll | turn slip | feet = board + flow | needed | up load | slope')
        for k, R in read(root, (g,), (seed,)):
            for n in range(a, b, int(sys.argv[9]) if len(sys.argv) > 9 else 4) if k[2:] == (sc, wave) else ():
                q = look(R, n)
                if q:
                    print(f"{n / 60:5.2f} {q['v']:5.1f} | {q['lean']:5.1f} {q['rate']:5.0f} | {q['roll']:5.1f} | {q['turn']:5.0f} {q['slip']:5.1f} | {q['feet']:6.1f} = {q['feet'] - q['flow']:6.1f} {q['flow']:6.1f} | {q['need']:5.1f} | {q['up']:5.1f} {q['load']:4.2f} | {q['slope']:5.1f}")
    else:
        from rides import load
        slim, arm = sys.argv[3].rsplit('/', 1)
        seeds = sys.argv[4].split(',')
        L = load(slim, arm, [int(s) for s in seeds], ('T1', 'T2', 'C'))
        print('ride, fall at | by 0.13 s over the last second: lean | roll | slope | feet | slip | turn | speed')
        for (g, s, sc, wv), R in read(root, ('T1', 'T2', 'C'), seeds):
            x = L.get((g, sc, int(s), wv))
            if not x or x.cl != 'balance' or x.fall < 3.5:
                continue
            e = max(R)
            Q = [q for q in (look(R, n) for n in range(e - 58, e - 1, 8)) if q]
            if not Q:
                continue
            f = lambda k, w=4: ' '.join(f'{q[k] * q["side"] * Q[-1]["side"]:{w}.0f}' for q in Q)
            print(f"{g} {sc:7s}{s} {wv:2d} {x.fall:5.2f} |{f('lean')} |{f('roll')} |{f('slope')} |{f('feet')} |{f('slip')} |{f('turn', 5)} | {Q[0]['v']:.1f} to {Q[-1]['v']:.1f}")


if __name__ == '__main__':
    main()
