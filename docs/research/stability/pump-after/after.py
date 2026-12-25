"""after.py <folder> [--try]: reads the seas of REGISTRATION.md (A<seed>.jsonl, written by turn.ts) once and lays them beside its three lines.
It refuses while a sea is missing or not whole, or while a surfer stands on fewer than 30 waves; then it prints only the number of waves. --try: any seas, for a test on water that is already known."""
import glob, json, math, os, random, re, sys
from collections import defaultdict
from statistics import mean

folder, trying = sys.argv[1], '--try' in sys.argv
STICKS = ['0.2', '1', '1.3']
HANDS = {'L2 alone': 'l2-{}', 'the pump all the way': 'p3i-{}', 'the pump after the turn': 'l2-{}-after', 'told: the pump from the let-go': 'l2-{}-round', 'told: R2 alone': 'r2-{}'}
L2, PUMP, AFTER, ROUND, R2 = HANDS
LAST = 8.0

rides, waves = {}, []
seas = sorted(glob.glob(os.path.join(folder, 'A*.jsonl')), key=lambda f: int(re.sub(r'\D', '', os.path.basename(f))))
seeds = [int(re.sub(r'\D', '', os.path.basename(f))) for f in seas]
if not trying:
    if seeds[:12] != list(range(19, 31)) or seeds != list(range(19, 19 + len(seeds))): sys.exit(f'not all the seas are in: {seeds}')
for path, seed in zip(seas, seeds):
    rows = [json.loads(l) for l in open(path)]
    control = rows[0]; assert control['kind'] == 'control' and control['swell'] == 'big' and control['seed'] == seed, path
    if rows[-1]['kind'] != 'done': sys.exit(f'{path} is not whole')
    I = {c: i for i, c in enumerate(control['cols'])}
    p, turned, ends = defaultdict(list), {}, {}
    for d in rows:
        key = (d.get('wave'), d.get('style'))
        if d['kind'] == 'p': p[key].append(d['p'])
        elif d['kind'] == 'turned': turned[key] = d
        elif d['kind'] == 'end': ends[key] = d
    for wave in sorted({w for w, _ in ends}):
        names = [h.format(s) for h in HANDS.values() for s in STICKS]
        got = [ends.get((wave, n)) for n in names]
        if all(e is None or e['stand'] is None for e in got): continue          # nobody stands on this one
        assert all(e and e['stand'] is not None for e in got), (path, wave)     # all of a wave are one surfer up to the stand
        assert len({e['stand'] for e in got}) == 1, (path, wave)
        waves.append((seed, wave))
        for n, e in zip(names, got):
            t = [x for x in (None if e['fell'] is None else e['fell'] - e['stand'], e['lost']) if x is not None]
            r = [q for q in p[wave, n] if q[0] <= (min(t) if t else LAST) + 1e-9]
            rides[seed, wave, n] = dict(down=min(t) if t else math.inf, rows=r, turned=turned.get((wave, n)), I=I)
print(len(seas), 'seas,', len(waves), 'waves with a surfer standing')
if len(waves) < 30 and not trying: sys.exit('fewer than 30 waves: the next seed is ridden first, nothing is read')

at = lambda r, t, k: next((q[r['I'][k]] for q in r['rows'] if abs(q[0] - t) < 0.026), None)
R = lambda w, h, s: rides[(*w, HANDS[h].format(s))]
up = lambda r: min(r['down'], LAST)
def finished(r):
    first = next((q[0] for q in r['rows'] if q[r['I']['nose']] >= 45), None)
    return first is not None and r['down'] >= first + 0.5
def chance(d):
    """Two-sided sign test over the waves that differ."""
    a, b = sum(x > 1e-9 for x in d), sum(x < -1e-9 for x in d); n = a + b
    return a, b, min(1.0, 2 * sum(math.comb(n, k) for k in range(min(a, b) + 1)) / 2 ** n) if n else 1.0
def between(d, n=4000):
    rnd = random.Random(1); m = sorted(mean(rnd.choices(d, k=len(d))) for _ in range(n)); return m[int(n * .025)], m[int(n * .975)]
def share(h, t, sticks=STICKS): return 100 * mean(R(w, h, s)['down'] < t for w in waves for s in sticks)
def gap(a, b, f):
    """Hand a less hand b, wave by wave: the mean over the three sticks."""
    return [mean(f(R(w, a, s)) for s in STICKS) - mean(f(R(w, b, s)) for s in STICKS) for w in waves]
down5 = lambda r: 100.0 * (r['down'] < 5)
def pairs(a, b, f):
    """Only where both hands give a number; by the wave."""
    out = []
    for w in waves:
        d = [f(R(w, a, s), s) - f(R(w, b, s), s) for s in STICKS if f(R(w, a, s), s) is not None and f(R(w, b, s), s) is not None]
        if d: out.append(mean(d))
    return out
nose = lambda r, s: at(r, float(s) + 1, 'nose')
def after_turn(r, s, k='v'):
    """The mean over the two seconds after the end of the first turn; none for a surfer who isn't up for all of them."""
    if not r['turned'] or r['turned']['upright'] is None: return None
    t = r['turned']['upright']
    if r['down'] < t + 2 or t + 2 > LAST: return None
    return mean(q[r['I'][k]] for q in r['rows'] if t <= q[0] <= t + 2)

print('\nhand                              down by 3 s   5 s   8 s (in 100)   at 0.2 / 1.0 / 1.3 s, by 5 s   time up to 8 s   first turn finished')
for h in HANDS:
    print(f"{h:34}{share(h,3):8.1f}{share(h,5):8.1f}{share(h,8):7.1f}{'':12}{share(h,5,['0.2']):6.1f}{share(h,5,['1']):7.1f}{share(h,5,['1.3']):7.1f}{mean(up(R(w,h,s)) for w in waves for s in STICKS):16.2f}{100*mean(finished(R(w,h,s)) for w in waves for s in STICKS):18.1f}")
def say(name, d, digits=1):
    a, b, c = chance(d); lo, hi = between(d) if d else (math.nan,) * 2
    print(f'  {name}: {mean(d) if d else math.nan:+.{digits}f} (95 in 100: {lo:+.{digits}f} to {hi:+.{digits}f}); {b} waves lower, {a} higher, {len(d) - a - b} the same, chance {c:.5f}'); return (mean(d) if d else math.nan), c
verdict = {}
print('\nLINE 1: the first half (L2 alone less the pump all the way)')
g, c = say('down by 5 s, in 100', gap(L2, PUMP, down5)); each = [share(L2, 5, [s]) < share(PUMP, 5, [s]) for s in STICKS]
f = 100 * mean(finished(R(w, L2, s)) - finished(R(w, PUMP, s)) for w in waves for s in STICKS); n, _ = say('nose a second after the stick, deg', pairs(L2, PUMP, nose))
print(f'  first turns finished: {f:+.1f} in 100; fewer down at each stick: {each}')
verdict[1] = g <= -10 and c < 0.05 and all(each) and f >= -3 and n >= -3
print('\nLINE 2: the pump after the turn keeps it')
a, _ = say('down by 5 s, less L2 alone', gap(AFTER, L2, down5)); b, cb = say('down by 5 s, less the pump all the way', gap(AFTER, PUMP, down5)); t, ct = say('time up to 8 s, less L2 alone', gap(AFTER, L2, up), 2)
verdict[2] = a <= 5 and b <= -10 and cb < 0.05 and t >= -0.2
print('\nLINE 3: it brings something over L2 alone')
print(f'  time up: {t:+.2f} s, chance {ct:.5f}'); v, cv = say('over the ground in the two seconds after the turn, m/s', pairs(AFTER, L2, after_turn), 2)
verdict[3] = (t >= 0.3 and ct < 0.025) or (v >= 0.3 and cv < 0.025)
print('\n' + '; '.join(f"line {k} {'HOLDS' if v else 'is MISSED'}" for k, v in verdict.items()))
print('so:', 'no tip' if not verdict[1] else 'the whole tip' if verdict[2] and verdict[3] else 'the first half; pumping after the turn does no harm and brings nothing that shows here' if verdict[2] else "the first half, with \"and don't start to pump right after it either\"")

print('\nTold beside it, no line')
for h in (ROUND, R2):
    say(f'{h}: down by 5 s less L2 alone', gap(h, L2, down5)); say(f'{h}: time up to 8 s less L2 alone', gap(h, L2, up), 2)
say('the pump after the turn: through the water in those two seconds less L2 alone, m/s', pairs(AFTER, L2, lambda r, s: after_turn(r, s, 'throughWater')), 2)
T = [(R(w, L2, s)['turned'], float(s)) for w in waves for s in STICKS]; D = [(x['round'] - s, x['upright'] - x['round'], x['upright']) for x, s in T if x and x['upright'] is not None]
if D: print(f"  L2 alone: {len(D)} of {len(T)} first turns end with the body upright; the stick goes back {mean(d[0] for d in D):.2f} s after it went over, the body is upright {mean(d[1] for d in D):.2f} s later, {mean(d[2] for d in D):.2f} s after the stand")
same = sum(R(w, L2, s)['down'] == R(w, AFTER, s)['down'] and R(w, L2, s)['turned'] is None for w in waves for s in STICKS); print(f'  in {same} of {len(waves) * 3} rides the first turn never ended, so both hands are the same ride')
