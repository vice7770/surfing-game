"""more.py <folder>: what the report asks beyond the lines, from the same runs. The rides' turn and speed and where they go; the start's water on the waves that a surfer really stood up on;
and the walls that are high enough for the tube of the advisor's fine runs (`docs/research/canyon-tube-2026-12-25/DECIDES.txt` on `claude/canyon-tube`, rules 13 and 15): on `edge14` the folded surfer fits upright from
1.97 m at the white, on `edge` from 2.3 m upright and from 2.07 m leaning 10 degrees into the wave. The game's sea throws no lip here, so this counts heights; it does not show a tube."""
import json, math, os, sys
import compare as c
F = sys.argv[1].rstrip('/') + '/'; M, P, say = c.M, c.P, c.say; NAMES = {'t': 'today', 'e': 'edge', 'h': 'edge14'}
rides = {}
for name in sorted(os.listdir(F)):
    if '.ride.' not in name: continue
    tag = name.split('.')[-2]; rows = [json.loads(l) for l in open(F + name)]; at = {}
    for r in rows:
        if r['kind'] == 'f': at.setdefault((r['wave'], r['start'], r['style']), []).append(r)
    rides[int(tag[1:-1]), tag[-1]] = [dict(e, f=sorted(at.get((e['wave'], e['start'], e['style']), []), key=lambda q: q['tS'])) for e in rows if e['kind'] == 'end']
def ride(e):
    """How far round from the way at the stand (deg, the most by 2.5 s and by 5 s), speed 2 and 5 s after it, the smallest x."""
    f = [q for q in e['f'] if q['tS'] >= 0 and (e['fell'] is None or q['tS'] <= e['fell'] - e['stand'])]
    if len(f) < 4: return None
    way = [(b['tS'], math.degrees(math.atan2(b['x'] - a['x'], b['z'] - a['z']))) for a, b in zip(f, f[1:]) if math.hypot(b['x'] - a['x'], b['z'] - a['z']) > .2]
    if not way: return None
    turn = lambda t: max((abs((w - way[0][1] + 180) % 360 - 180) for s, w in way if s <= t), default=None)
    v = lambda t: next((q['v'] for q in f if abs(q['tS'] - t) <= .11), None)
    return turn(2.5), turn(5), v(2), v(5), min(q['x'] for q in f)
def riding():
    print('RIDES: the same surfer, the same wave, stood on both floors')
    for f in 'eh':
        seas = [s for s in (1, 2, 3) if (s, f) in rides and (s, 't') in rides]
        for title, hands, starts in (("ordinary ride (along), the surfer's own start", ('along',), (0,)), ('ordinary ride, all three starts', ('along',), (0, 1, 2)), ('all hands (along, straight, quick, pump), all starts', ('along', 'straight', 'quick', 'pump'), (0, 1, 2))):
            both = []; miss = [0, 0]; placed = 0
            for s in seas:
                for a in rides[s, 't']:
                    if a['style'] not in hands or a['start'] not in starts: continue
                    b = min((b for b in rides[s, f] if (b['start'], b['style']) == (a['start'], a['style']) and abs(b['placed'] - a['placed']) <= 2), key=lambda b: abs(b['placed'] - a['placed']), default=None)
                    if not b: continue
                    placed += 1; miss[0] += b['stand'] is None and a['stand'] is not None; miss[1] += a['stand'] is None and b['stand'] is not None
                    if a['stand'] is not None and b['stand'] is not None: both.append((ride(a), ride(b), a, b))
            down = [sum(q['fell'] is not None and q['fell'] - q['stand'] < 5 for q in (v[i] for v in both)) for i in (2, 3)]; R = [(x, y) for x, y, *_ in both if x and y]
            col = lambda i, k: [r[k][i] for r in R if r[0][i] is not None and r[1][i] is not None]
            print(f"  today -> {NAMES[f]}, Big {'+'.join(map(str, seas))}, {title}: {placed} placed, {len(both)} stood on both (only today {miss[0]}, only on the new {miss[1]}); down within 5 s {down[0]} -> {down[1]}; turned by 2.5 s {say(M(col(0, 0)), 0)} -> {say(M(col(0, 1)), 0)} deg, by 5 s {say(M(col(1, 0)), 0)} -> {say(M(col(1, 1)), 0)}; speed at 2 s {say(M(col(2, 0)))} -> {say(M(col(2, 1)))} m/s, at 5 s {say(M(col(3, 0)))} -> {say(M(col(3, 1)))}; smallest x of any ride {say(min(col(4, 0)), 0)} -> {say(min(col(4, 1)), 0)}")
def start():
    print("\nLINE (d), THE WATER AT THE START, only the waves somebody stood up on today (any start or hand)")
    for f in 'eh':
        for s in (1, 2, 3):
            if ('game', s, f) not in c.runs or (s, 't') not in rides: continue
            A, B = c.runs['game', s, 't'], c.runs['game', s, f]; e, g, w, v = A['start']['eta'], B['start']['eta'], A['start']['w'], B['start']['w']; n = min(len(e), len(g)); k = 1; rows = []
            pops = [q['placed'] + q['pop'] for q in rides[s, 't'] if q['stand'] is not None]
            while k < n - 1:
                if e[k] >= max(e[max(0, k - 40):k + 41]) and e[k] - min(e[max(0, k - 100):k + 1]) >= .72:
                    a = max(0, k - 100); z = slice(max(0, k - 20), min(n, k + 21)); rows.append((A['t0'] + k * c.STEP, max(e[z]) - min(e[a:k + 1]), max(g[z]) - min(g[a:k + 1]), max(w[z]), max(v[z]))); k += 40
                k += 1
            got = [r for r in rows if any(abs(p - r[0]) <= 4 for p in pops)]
            if got: print(f"  Big {s}, {NAMES[f]}: {len(got)} of {len(rows)} waves ({', '.join(f'{r[0]:.0f} s' for r in got)}): height off by {max(abs(b / a - 1) for _, a, b, _, _ in got) * 100:.2f} % at most, speed {max(abs(y / x - 1) for *_, x, y in got) * 100:.2f} % (both within 3: {'holds' if max(max(abs(b / a - 1), abs(y / x - 1)) for _, a, b, x, y in got) <= .03 else 'FAILS'})")
def tube():
    print("\nHIGH ENOUGH FOR THE TUBE: the wall at the white's end whole, 75 degrees and more, and at or over the height; the longest time without a break of each wave, 0.3 s and more; the game's seas, 20 to 140 s")
    limit = {'t': ((2.3, 'as `edge`, upright'), (2.07, 'as `edge`, leaning 10 degrees')), 'e': ((2.3, 'upright'), (2.07, 'leaning 10 degrees')), 'h': ((1.97, 'upright'),)}
    for f in 'teh':
        for s in (1, 2, 3):
            if ('game', s, f) not in c.runs: continue
            W = {i: R for i, R in c.runs['game', s, f]['W'].items() if c.whole(R) >= 2}
            for H, word in limit[f]:
                out = []
                for i, R in W.items():
                    best, cur = [], []
                    for r in R + [None]:
                        good = r and r['at'][0][0] is not None and r['at'][0][0] >= H and r['at'][0][1] >= .9 and r['at'][0][2] >= 75
                        if good and (not cur or r['t'] - cur[-1]['t'] < .08): cur.append(r)
                        else:
                            if len(cur) > len(best): best = cur
                            cur = [r] if good else []
                    if len(best) * c.STEP >= .3: out.append((best[0]['t'], len(best) * c.STEP, best[0]['x'], best[-1]['x'], max(r['at'][0][0] for r in best), sum(1 for r in best if r['x'] >= 5) * c.STEP))
                print(f"  Big {s}, {NAMES[f]}, {H} m ({word}): {len(out)} of {len(W)} walls" + (': ' + '; '.join(f"{t:.0f} s, {d:.1f} s long ({n:.1f} near half), x {a:.0f} to {b:.0f}, up to {h:.2f} m" for t, d, a, b, h, n in out) if out else ''))
    print('  the middle height of each wall that stands 2 s and more, highest first:')
    for f in 'teh':
        for s in (1, 2, 3):
            if ('game', s, f) not in c.runs: continue
            V = [[r for r in R if c.up(r)] for R in c.runs['game', s, f]['W'].values() if c.whole(R) >= 2]
            for title, lo, hi in c.HALVES: print(f"    Big {s}, {NAMES[f]:6s} {title:10s}: " + ', '.join(f'{h:.2f}' for h in sorted((M([r['at'][0][0] for r in v if lo <= r['x'] < hi]) for v in V if sum(lo <= r['x'] < hi for r in v) >= 6), reverse=True)))
if __name__ == '__main__': riding(); start(); tube()
