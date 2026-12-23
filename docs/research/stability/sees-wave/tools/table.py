"""table.py <A> <B> <file.jsonl> ...: every surfer of `arms.ts` with arm B beside the one with arm A on the same wave, with the same hands. Prints, over all pairs and by hands:
how many ride 0.25 s longer or shorter (to the hold), how many are up at 5 and at the hold, which falls are gone and which are new (by cause and time), the waves for and against, how far the nose and the
way have come round and the speed over the ground from 1 to 7 s after the stand (the middle of the pairs in which both still stand), how long the water under the board is tilted more than 10 deg across it, and the lowest bar to 5 s.
Surfers named in `<file>.out` (outside the recorded water) are left out, with their pair."""
import json, os, re, sys
from collections import defaultdict, Counter
from statistics import median
A, B, *FS = sys.argv[1:]
R = {}; OUT = set()
for f in FS:
    sea = re.sub(r'\.jsonl$', '', os.path.basename(f)); sea = sea.split('.')[0]
    if os.path.exists(f + '.out'):
        for l in open(f + '.out'): w, x = l.split()[:2]; OUT.add((sea, int(w), ':'.join(x.split(':')[:2]), x.split(':')[2]))
    for l in open(f):
        if not l.startswith(('{"kind":"f"', '{"kind":"summary"')): continue
        d = json.loads(l); s, w, h, a = d['script'].split(':')
        if a not in (A, B): continue
        r = R.setdefault((sea, d['wave'], f'{s}:{w}', h, a), dict(at={}, bar=9, end=None, cause=None, stood=False, last=0, across=0))
        if d['kind'] == 'summary':
            r['end'], r['cause'], r['stood'] = d['fellAfterStand'], d['cause'], d['stand'] is not None
        elif d['at'] and 'hd' in d:
            t = round(d['tS'] * 60); r['last'] = t; r['across'] += abs(d['sx'] or 0) > 10
            if t % 6 == 0: r['at'][t] = (d['hd'], d['crs'], d['vG'], d['vW'])
            if t <= 300 and d.get('res') is not None: r['bar'] = min(r['bar'], d['res'])
HOLD = 8
K = sorted(k[:4] for k in R if k[4] == A and k[:4] not in OUT and k[:4] + (B,) in R and R[k]['stood'] and R[k[:4] + (B,)]['stood'])
life = lambda r: HOLD if r['end'] is None else min(HOLD, r['end'])
turn = lambda a, b: (a - b + 180) % 360 - 180
def show(name, ks):
    if not ks: return
    a = [R[k + (A,)] for k in ks]; b = [R[k + (B,)] for k in ks]
    longer = [k for k, x, y in zip(ks, a, b) if life(y) >= life(x) + .25]; shorter = [k for k, x, y in zip(ks, a, b) if life(y) <= life(x) - .25]
    up = lambda rs, t: sum(life(r) >= t - 1e-6 for r in rs)
    waves = defaultdict(lambda: [0, 0])
    for k in longer: waves[k[:2]][0] += 1
    for k in shorter: waves[k[:2]][1] += 1
    good = sum(p > m for p, m in waves.values()); bad = sum(m > p for p, m in waves.values())
    print(f'\n{name}: {len(ks)} pairs on {len(set(k[:2] for k in ks))} waves')
    print(f'  longer {len(longer)}, shorter {len(shorter)}, the same {len(ks) - len(longer) - len(shorter)}; waves for {good}, against {bad}')
    print(f'  up at 5 s {up(a, 5)} -> {up(b, 5)}; at 8 s {up(a, 8)} -> {up(b, 8)}; time standing {sum(map(life, a)) / len(ks):.2f} -> {sum(map(life, b)) / len(ks):.2f} s')
    kind = lambda rs: ', '.join(f'{c} {n}' for c, n in sorted(Counter(f"{r['cause']} {'<2' if r['end'] < 2 else '2-5' if r['end'] < 5 else '5-8'}" for r in rs if r['end'] is not None and r['end'] < HOLD).items()))
    print(f'  falls {A}: {kind(a)}\n  falls {B}: {kind(b)}')
    low = sum(y['bar'] < x['bar'] - .1 for x, y in zip(a, b)); high = sum(y['bar'] > x['bar'] + .1 for x, y in zip(a, b))
    print(f'  lowest bar to 5 s: over 0.10 lower {low}, higher {high}')
    sec = lambda rs: f"{sum(r['across'] for r in rs) / 60 / len(rs):.2f} s a ride ({sum(r['across'] > 0 for r in rs)} rides)"
    print(f'  water over 10 deg across the board: {sec(a)} -> {sec(b)}')
    row = []
    for t in (60, 90, 120, 180, 240, 300, 420):
        P = [(k, x['at'][t], y['at'][t]) for k, x, y in zip(ks, a, b) if t in x['at'] and t in y['at']]
        if not P: continue
        side = lambda k: 1 if 'left' in k[2] else -1 if 'right' in k[2] else 0
        if all(side(k) for k, _, _ in P):
            hd = median(side(k) * turn(y[0], x[0]) for k, x, y in P); way = median(side(k) * turn(y[1], x[1]) for k, x, y in P)
            row.append(f'{t / 60:.1f} s ({len(P)}): nose {median(side(k) * x[0] for k, x, _ in P):.1f} -> {median(side(k) * y[0] for k, _, y in P):.1f} ({hd:+.1f}), way {way:+.1f}, speed {median(y[2] - x[2] for _, x, y in P):+.2f}')
        else:
            hd = [turn(y[0], x[0]) for _, x, y in P]
            row.append(f'{t / 60:.1f} s ({len(P)}): nose moved {median(map(abs, hd)):.1f} (most {max(map(abs, hd)):.1f}), off straight in {median(abs(x[0]) for _, x, _ in P):.1f} -> {median(abs(y[0]) for _, _, y in P):.1f}, speed {median(y[2] - x[2] for _, x, y in P):+.2f}')
    print('  ' + '\n  '.join(row))
    if name != 'all' and len(longer) + len(shorter) <= 60:
        f = lambda k: f"{k[0]} w{k[1]} {k[2]} {k[3]}: {R[k + (A,)]['end'] or 'up'} {R[k + (A,)]['cause'] or ''} -> {R[k + (B,)]['end'] or 'up'} {R[k + (B,)]['cause'] or ''}"
        for k in longer: print('   +', f(k))
        for k in shorter: print('   -', f(k))
if OUT: print(f'left out, outside the recorded water: {len(OUT)}')
show('all', K)
for h in sorted(set((k[2].split(':')[0], k[2].split(':')[1] != 'straight', k[3]) for k in K)):
    show(f"{h[0]} {'turned' if h[1] else 'no stick'} {h[2]}", [k for k in K if (k[2].split(':')[0], k[2].split(':')[1] != 'straight', k[3]) == h])
