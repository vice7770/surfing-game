"""Board tracks from the 3.9w gate-0 bench rows (read-only): stand position from the sd row (tS 0.0167), then the
board's world velocity (b row vb) integrated step by step. One JSON per seed: samples every step from tS 0.0167."""
import json, math, os, sys
ROWS, OUT = sys.argv[1], sys.argv[2]
SCRIPTS = {'hisway:climb', 'hisway:climb1'}
DT = 1 / 60
for seed in range(1, 6):
    path = os.path.join(ROWS, f'big_s{seed}.jsonl')
    stands, sds, b, f = {}, {}, {}, {}
    with open(path) as fh:
        for line in fh:
            k = line[9:14]
            if k.startswith('stand'):
                r = json.loads(line); stands[(r['script'], r['wave'])] = r
            elif k.startswith('sd"'):
                r = json.loads(line)
                if r['script'] in SCRIPTS and abs(r['tS'] - 0.0167) < 1e-3: sds[(r['script'], r['wave'])] = r
            elif k.startswith('b"'):
                r = json.loads(line)
                if r['script'] in SCRIPTS: b.setdefault((r['script'], r['wave']), []).append(r)
            elif k.startswith('f"'):
                r = json.loads(line)
                if r['script'] in SCRIPTS and r.get('tS') is not None: f[(r['script'], r['wave'], round(r['tS'], 4))] = r
    rides = []
    for key, sd in sds.items():
        st = stands.get(key)
        rows = sorted(b.get(key, []), key=lambda r: r['tS'])
        if not st or not rows: continue
        x, z = sd['x'], sd['z']
        samples = []
        started = False
        last_t = None
        for r in rows:
            t = r['tS']
            if not started:
                if abs(t - 0.0167) < 1e-3: started = True; last_t = t
                else: continue
            else:
                if t - last_t > 1.5 * DT: break  # a gap: the board left the standing/attached rows
                x += r['vb'][0] * (t - last_t); z += r['vb'][2] * (t - last_t); last_t = t
            fr = f.get((key[0], key[1], round(t, 4)), {})
            sp = math.hypot(r.get('vSh', 0), r.get('vAl', 0))
            ang = math.degrees(math.asin(min(1.0, abs(r.get('vAl', 0)) / sp))) if sp > 0.5 else 0.0
            samples.append({'tS': t, 'sea': round(st['sea'] + t, 4), 'x': round(x, 3), 'z': round(z, 3), 'dX': r.get('dX'), 'dZ': r.get('dZ'),
                            'fv': r.get('fv'), 'aoc': r.get('aoc'), 'ff': r.get('ff'), 'fh': r.get('fh'), 'cs': r.get('cs'), 'cb': r.get('cb'), 'cd': r.get('cd'),
                            'sl': r.get('sl'), 'sy': r.get('sy'), 'vG': fr.get('vG'), 'vW': fr.get('vW'), 'ph': fr.get('ph'), 'at': fr.get('at'), 'ang': round(ang, 2),
                            'w': r.get('w'), 'brk': r.get('brk')})
        rides.append({'script': key[0], 'wave': key[1], 'standSea': st['sea'], 'dir': sd['dir'], 'samples': samples})
    json.dump({'seed': seed, 'rides': rides}, open(os.path.join(OUT, f'tracks_s{seed}.json'), 'w'))
    print(seed, len(rides), sum(len(r['samples']) for r in rides), 'last sea', max((r['samples'][-1]['sea'] for r in rides if r['samples']), default=None))
