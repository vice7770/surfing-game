"""ride.py <folder with the arms> <ride id> [arms, default off,on] [step s, default 0.25] [from] [to]: one ride's rows beside each other, off / on.
Angles, places and turns are toward the side the stick asks for (a straight ride: + to the left); the turn is since the stick; `law` is what `slowBoard` adds to the lean asked. `lim` is what lay nearest its end."""
import json, os, sys
R, K = sys.argv[1:3]
ARMS = (sys.argv[3] if len(sys.argv) > 3 else 'off,on').split(',')
DT = float(sys.argv[4]) if len(sys.argv) > 4 else .25
A, B = (float(sys.argv[5]) if len(sys.argv) > 5 else .75), (float(sys.argv[6]) if len(sys.argv) > 6 else 5)
p = K.split(':'); s = 1 if K.endswith('left') else -1 if K.endswith('right') else 1
f, w, sc = (f"{p[0]}_{'_'.join(p[1:])}.jsonl", None, None) if p[0].startswith('tw') else (f'{p[0]}_{p[1]}.jsonl', int(p[2][1:]), ':'.join(p[3:]))
wrap = lambda d: (d + 180) % 360 - 180
F = {}
for a in ARMS:
    F[a] = [d for d in map(json.loads, (l for l in open(f'{R}/{a}/{f}') if l.startswith('{"kind":"f"'))) if w is None or (d['wave'] == w and d['script'] == sc)]
    r = next((d for d in map(json.loads, open(f'{R}/{a}/rides.jsonl')) if d['id'] == K), None) if os.path.exists(f'{R}/{a}/rides.jsonl') else None
    if r: print(f"{a}: {'falls %.2f %s (%s), froth %s' % (r['fellAt'], r['cause'], F[a][-1].get('ft'), r['frothMin']) if r['fell'] else 'lasts'}; lowest bar {r['lowest']}")
C = [('stick', lambda d, z: d['st'] * s, 1), ('asked', lambda d, z: s * d['as'], 0), ('law', lambda d, z: s * d['sq'] if 'sq' in d else None, 1), ('plan', lambda d, z: s * d['pl'] if 'pl' in d else None, 0), ('body', lambda d, z: s * d['b'], 0), ('roll', lambda d, z: s * d['ro'], 0), ('rail', lambda d, z: s * d['rl'], 0),
     ('feet', lambda d, z: s * d['cp'] * 100, 1), ('load', lambda d, z: d['ld'], 2), ('v', lambda d, z: d['vW'], 1), ('nose', lambda d, z: s * wrap(d['hd'] - z['hd']), 0), ('way', lambda d, z: s * wrap(d['crs'] - z['crs']), 0), ('rate', lambda d, z: s * d['yaw'], 0),
     ('ankle', lambda d, z: s * d['an'] if 'an' in d else None, 0), ('trunk', lambda d, z: s * d['tk'] if 'tk' in d else None, 0), ('bar', lambda d, z: d['res'], 2), ('foam', lambda d, z: d['fr'], 2), ('across', lambda d, z: s * d['sx'], 0), ('down', lambda d, z: d['sf'], 0), ('ahead', lambda d, z: d['ah'], 1), ('nose up', lambda d, z: d['ns'], 0), ('lim', lambda d, z: d['lim'], None)]
print('| s | ' + ' | '.join(n for n, _, _ in C) + ' |\n|' + ' --- |' * (len(C) + 1))
def at(a, t):
    r = next((d for d in F[a] if abs(d['tS'] - t) < .0085), None)
    return r if r and 'b' in r else None
t = A
while t <= B + 1e-6:
    D = [(at(a, t), at(a, 1) or at(a, F[a][0]['tS'])) for a in ARMS]
    if any(d for d, _ in D):
        def one(g, n, d, z):
            if d is None: return '.'
            v = g(d, z)
            return '-' if v is None else str(v) if n is None else f'{v:.{n}f}'
        print(f'| {t:.2f} | ' + ' | '.join(' / '.join(one(g, n, d, z) for d, z in D) for _, g, n in C) + ' |')
    t += DT
