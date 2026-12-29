"""The steady turn as one function, checked against every steady case: python3 function.py results/steady.jsonl
   roll of the board   rail(p, v) = atan(p / (0.71 + 0.029 min(v, 9)))
   push inside         q(v, p), mm: the small table Q (straight between), the same in every stance
   lean of the body    line + asin(q cos(rail - line) / L),  L = the legs' line: 0.85 m standing, 0.655 Crouch, 0.549 Compress
   line of the push    atan(p (1 - d / R)):  the body runs a tighter circle than the board by d = L sin(lean) - q cos(rail), R = v^2 / (9.81 p); three rounds from d = 0.5 m settle it"""
import json, math, sys
import numpy as np
V = (6, 7, 8, 9, 10.5, 12); P = (.4, .6, .8, 1.0, 1.26, 1.56)
Q = ((37, 31, 26, 18, 9, 8), (52, 49, 46, 40, 27, 17), (72, 68, 69, 62, 57, 43), (92, 92, 96, 93, 90, 85), (106, 109, 115, 123, 122, 121), (131, 133, 129, 131, 134, 132))
L = {'stand': .85, 'crouch': .655, 'compress': .549}
def rail(p, v): return math.atan(p / (.71 + .029 * min(v, 9)))
def push(p, v): return float(np.interp(v, V, [np.interp(p, P, row) for row in Q])) / 1000
def lean(p, v, legs):
    r, q, d = rail(p, v), push(p, v), .5
    for _ in range(4):
        a = math.atan(p * (1 - d * 9.81 * p / v**2)); th = a + math.asin(min(1, q * math.cos(r - a) / legs)); d = legs * math.sin(th) - q * math.cos(r)
    return math.degrees(th)
if __name__ == '__main__':
    rows = [r for r in map(json.loads, open(sys.argv[1])) if 15 <= r['ask'] <= 60 and r['sLean'] < 1 and r['sPull'] < .15 and abs(r['moment']) < 8]
    e = np.array([lean(r['pull'], r['v0'], L[r['stance']]) - r['lean'] for r in rows]); g = np.array([math.degrees(rail(r['pull'], r['v0'])) - r['rail'] for r in rows])
    print(f'{len(rows)} cases, 15 to 60 deg of rail: lean off by {e.mean():+.1f} deg on average, {np.abs(e).max():.1f} at most (90 % within {np.percentile(np.abs(e), 90):.1f}); rail {g.mean():+.1f}, {np.abs(g).max():.1f} at most')
    for v in V:
        x = e[[r['v0'] == v for r in rows]]; print(f'  {v} m/s: {x.mean():+.1f} on average, {np.abs(x).max():.1f} at most')
    for p in (.6, .8, 1.0, 1.26, 1.56): print(p, 'g', {s: [round(lean(p, v, l)) for v in V] for s, l in L.items()})
