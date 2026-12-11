"""3.9k part 6, phase 1: the tables from the registered rows.

usage: python3 -I read.py <rows.jsonl> [<rows.jsonl> ...] [--flat <flat rows.jsonl>] > <out.md>
Reads the `dx` (summaries), `lip` and `set` rows; prints the tables of README §2–§6 (yield, the wave at the press,
the pitch, the ledger and its closure, the ends).
"""
import json
import statistics as st
import sys

args = sys.argv[1:]
flat = None
if '--flat' in args:
    i = args.index('--flat')
    flat = args[i + 1]
    args = args[:i] + args[i + 2:]

WAYS = {'on top': 'on top', 'dive on time (2.5 m)': 'on time 2.5', 'dive early (9 m)': 'early 9', 'dive late (0.3 m)': 'late 0.3'}
WAY_ORDER = ['on top', 'on time 2.5', 'early 9', 'late 0.3', 'sweep 0.3', 'sweep 1', 'sweep 5', 'sweep 9', 'sweep 15']
TERMS = ['hull', 'plate', 'addedMass', 'radiation', 'buoyancy', 'friction', 'bed', 'fins', 'rails', 'froth', 'suction', 'gyro', 'riderResid',
         'press', 'knee', 'ropeChest', 'ropeHands', 'shiftAcross', 'shiftAlong', 'contact', 'other']
DIVE = ['press', 'knee', 'ropeChest', 'ropeHands', 'shiftAcross', 'shiftAlong', 'contact', 'other']


def way(v):
    if v in WAYS:
        return WAYS[v]
    if v.startswith('sweep '):
        return 'sweep ' + v.split(' ')[1]
    return None


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else None


def q(xs, p):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    k = min(len(xs) - 1, max(0, round(p * (len(xs) - 1))))
    return xs[k]


def f(x, d=1):
    return '—' if x is None else f'{x:.{d}f}'


def rng(xs, d=1):
    xs = [x for x in xs if x is not None]
    if not xs:
        return '—'
    return f'{f(med(xs), d)} ({f(q(xs, 0.25), d)} to {f(q(xs, 0.75), d)})'


dx, lips, done, offb = [], {}, [], []
for path in args:
    for line in open(path):
        if not line.strip():
            continue
        r = json.loads(line)
        k = r['kind']
        if k == 'dx' and r.get('far') == 1 and 'setback' in r and way(r['v']):
            # A paddler already off its board before the press (divers) or the arrival (on top) never dives: part 4's swim
            # script holds the input once it has fallen. Counted apart (`offb`), never in the dive tables.
            if r.get('swimSep') is not None and r['swimSep'] < 0:
                offb.append(r)
            else:
                dx.append(r)
        elif k == 'lip' and r.get('tracked') == 0:
            lips.setdefault((r['seed'], r['w'], r['set'], r['v']), []).append(r['t'])
        elif k == 'done':
            done.append(r)

print('# Phase 1 tables (read.py)\n')
print(f'Runs: {len(done)} done rows; sea {sum(d["sea"] for d in done) / 60:.1f} min; wall {sum(d["wall"] for d in done) / 3600:.2f} h.\n')

# 1. The yield.
print('## Yield: far-out meetings by way and water, lying on the board at the meeting (seeds); and those already off it\n')
print('| way | T | K | T, off before | K, off before |')
print('| --- | --- | --- | --- | --- |')
waves = {}
for w in ('T', 'K'):
    for s in sorted({r['seed'] for r in dx}):
        hs = sorted(r['hitSea'] for r in dx if r['w'] == w and r['seed'] == s)
        last, n = -1e9, 0
        for h in hs:
            if h > last + 8:
                n += 1
            last = h
        waves[(w, s)] = n
for wy in WAY_ORDER:
    cells = []
    for w in ('T', 'K'):
        rs = [r for r in dx if r['w'] == w and way(r['v']) == wy]
        seeds = sorted({r['seed'] for r in rs})
        cells.append(f'{len(rs)} (seeds {",".join(map(str, seeds)) or "—"})')
    for w in ('T', 'K'):
        cells.append(str(sum(1 for r in offb if r['w'] == w and way(r['v']) == wy)))
    print(f'| {wy} | ' + ' | '.join(cells) + ' |')
print('\nDistinct waves (far-out hits more than 8 s apart), by water and seed: ' + ', '.join(f'{w} s{s}: {n}' for (w, s), n in sorted(waves.items())) + '\n')


def lip_before(r):
    t0 = r['diveStart'] if r.get('diveStart') is not None else r['hitAt']
    ts = lips.get((r['seed'], r['w'], r['set'], r['v']), [])
    return any(t0 - 2 <= t < t0 for t in ts)


# 2. The wave at the press.
print('## The wave at the press (divers: at the press; on top: at the broken water\'s arrival). Median (quartiles)\n')
print('| water | way | n | broken water ahead m | breaking under | slope along board deg | board along travel m/s | through water m/s | flow up, mid m/s | flow along, mid m/s | lip in 2 s before |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for w in ('T', 'K'):
    for wy in WAY_ORDER:
        rs = [r for r in dx if r['w'] == w and way(r['v']) == wy and r.get('pre')]
        if not rs:
            continue
        p = [r['pre'] for r in rs]
        print(f'| {w} | {wy} | {len(rs)} | {rng([x["ahead"] for x in p])} | {rng([x["brk"] for x in p], 2)} | {rng([x["slope"] for x in p])} | {rng([x["vT"] for x in p], 2)} | {rng([x["dr"] for x in p], 2)} | {rng([x["flow"][2] for x in p], 2)} | {rng([x["flow"][3] for x in p], 2)} | {sum(map(lip_before, rs))}/{len(rs)} |')
print()

# 3. The pitch.
print('## The board\'s pitch: in the world / against the local surface, deg. Median (quartiles)\n')
print('| water | way | n | before | 0.1 s | 0.2 s | 0.3 s | 0.5 s | 1.0 s | turned > 20° against the surface by 0.3 s |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for w in ('T', 'K'):
    for wy in WAY_ORDER:
        rs = [r for r in dx if r['w'] == w and way(r['v']) == wy and r.get('pre')]
        if not rs:
            continue
        cells = [f'{rng([r["pre"]["pit"] for r in rs])} / {rng([r["pre"]["pitS"] for r in rs])}']
        for m in ('0.1', '0.2', '0.3', '0.5', '1'):
            cells.append(f'{rng([r["marks"].get(m, {}).get("pit") for r in rs])} / {rng([r["marks"].get(m, {}).get("pitS") for r in rs])}')
        turned = sum(1 for r in rs if r['marks'].get('0.3') and r['marks']['0.3']['pitS'] - r['pre']['pitS'] > 20)
        print(f'| {w} | {wy} | {len(rs)} | ' + ' | '.join(cells) + f' | {turned}/{len(rs)} |')
print()

# 4. The ledger.
WIN = ['−0.5–0', '0–0.1', '0.1–0.2', '0.2–0.3', '0.3–0.5', '0.5–1.0']
print('## The pitch ledger, divers: each term\'s median mean moment, N·m (+ lifts the nose)\n')
for w in ('T', 'K'):
    divers = [r for r in dx if r['w'] == w and way(r['v']) != 'on top' and r.get('win')]
    if not divers:
        continue
    print(f'### {w}: {len(divers)} far-out dives (all timings)\n')
    print('| term | ' + ' | '.join(WIN) + ' | 0–0.3 mean |')
    print('| --- |' + ' --- |' * (len(WIN) + 1))
    for t in TERMS:
        cells = [f(med([r['win'][i][t] for r in divers if r['win'][i]['n'] > 0])) for i in range(len(WIN))]
        first = med([(r['win'][1][t] + r['win'][2][t] + r['win'][3][t]) / 3 for r in divers])
        print(f'| {t} | ' + ' | '.join(cells) + f' | {f(first)} |')
    for lab, key in (('booked', 'booked'), ('measured I·Δω', 'measured'), ('Σ|terms|', 'abs')):
        cells = [f(med([r['win'][i][key] for r in divers if r['win'][i]['n'] > 0])) for i in range(len(WIN))]
        print(f'| **{lab}** | ' + ' | '.join(cells) + ' | |')
    print()
    # The largest nose-up term over 0–0.3 s, per dive; and the same among the drivers (all but added mass and radiation).
    top, drv = {}, {}
    for r in divers:
        m = {t: (r['win'][1][t] + r['win'][2][t] + r['win'][3][t]) / 3 for t in TERMS}
        a = max(m, key=m.get)
        top[a] = top.get(a, 0) + 1
        d = {t: v for t, v in m.items() if t not in ('addedMass', 'radiation')}
        b = max(d, key=d.get)
        drv[b] = drv.get(b, 0) + 1
    print('Largest nose-up mean over 0–0.3 s, per dive: ' + ', '.join(f'{k} {v}' for k, v in sorted(top.items(), key=lambda x: -x[1])))
    print('\nThe same, leaving out the added mass and radiation (the water\'s answers to the board\'s own motion): ' + ', '.join(f'{k} {v}' for k, v in sorted(drv.items(), key=lambda x: -x[1])))
    # The dive's own forces together against the water's.
    dive = [sum((r['win'][1][t] + r['win'][2][t] + r['win'][3][t]) / 3 for t in DIVE) for r in divers]
    water = [sum((r['win'][1][t] + r['win'][2][t] + r['win'][3][t]) / 3 for t in TERMS if t not in DIVE) for r in divers]
    print(f'\nOver 0–0.3 s, the dive\'s forces together (press, knee, ropes, shifts, contact, other): {rng(dive)} N·m; the water\'s and the rest: {rng(water)} N·m.\n')
    # Closure.
    win_ok = win_all = 0
    gaps = []
    pres = 0.0
    for r in divers:
        for i, x in enumerate(r['win']):
            if x['n'] == 0:
                continue
            win_all += 1
            tol = max(0.02 * x['abs'], 0.5)
            if abs(x['measured'] - x['booked']) <= tol:
                win_ok += 1
            else:
                gaps.append((abs(x['measured'] - x['booked']), x['abs'], WIN[i], r['seed'], r['set'], r['v']))
            pres = max(pres, abs(x['presCheck']))
    print(f'Closure: {win_ok}/{win_all} windows within max(2 % of Σ|terms|, 0.5 N·m); largest |presCheck| {pres:.2e} N·m·s.')
    for g in sorted(gaps, reverse=True)[:5]:
        print(f'- gap {g[0]:.2f} N·m of {g[1]:.1f}, window {g[2]}, seed {g[3]} set {g[4]} {g[5]}')
    print()

# 5. The ends.
print('## How the far-out dives end\n')
print('| water | way | n | hand-back | time-out | grip lost | none (open) | let-go to end s | grabbed after | lie after let-go s | re-fall < 2 s | setback m | lowest breath |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for w in ('T', 'K'):
    for wy in WAY_ORDER[1:]:
        rs = [r for r in dx if r['w'] == w and way(r['v']) == wy]
        if not rs:
            continue
        c = lambda e: sum(1 for r in rs if r.get('end') == e)
        lie = [r['lieAfterLetGo'] for r in rs if r.get('lieAfterLetGo') is not None]
        refall = sum(1 for r in rs if r.get('afterLie') and r['afterLie'].get('refall') is not None)
        print(f'| {w} | {wy} | {len(rs)} | {c("hand-back")} | {c("timeout")} | {c("grip-lost")} | {sum(1 for r in rs if r.get("end") is None)} | {rng([r.get("endAfterLetGo") for r in rs], 2)} | {sum(1 for r in rs if r.get("grabbed"))} | {rng(lie, 2)} ({len(lie)}) | {refall} | {rng([r["setback"] for r in rs])} | {rng([r.get("brMin") for r in rs], 2)} |')
print()
print('## backOver after the release: seconds each test failed (median), and its failing share over the last second\n')
print('| water | n | eligible s | depth | up | rate | chest | last s: depth / up / rate / chest |')
print('| --- | --- | --- | --- | --- | --- | --- | --- |')
for w in ('T', 'K'):
    rs = [r for r in dx if r['w'] == w and way(r['v']) != 'on top' and r.get('end') != 'hand-back' and r.get('elig')]
    if not rs:
        continue
    ls = lambda k: f(med([r['lastSecond'][k] for r in rs]), 2)
    print(f'| {w} | {len(rs)} | {f(med([r["elig"] for r in rs]), 2)} | ' + ' | '.join(f(med([r['fail'][k] for r in rs]), 2) for k in ('depth', 'up', 'rate', 'chest')) + f' | {ls("depth")} / {ls("up")} / {ls("rate")} / {ls("chest")} |')
print()
longest = {}
for r in dx:
    if way(r['v']) != 'on top' and r.get('end') != 'hand-back' and r.get('elig'):
        k = max(r['fail'], key=r['fail'].get)
        longest[k] = longest.get(k, 0) + 1
print('The test failing longest, per dive that did not hand back: ' + ', '.join(f'{k} {v}' for k, v in sorted(longest.items(), key=lambda x: -x[1])) + '\n')

if flat:
    print('## Flat water (D3)\n')
    print('| case | before | 0.1 s | 0.3 s | 0.5 s | 1.0 s | end | let-go to end s | lie s | deck m | 0–0.3 largest nose-up |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for line in open(flat):
        r = json.loads(line)
        if r['kind'] != 'dx':
            continue
        m = {t: (r['win'][1][t] + r['win'][2][t] + r['win'][3][t]) / 3 for t in TERMS}
        a = max(m, key=m.get)
        mk = lambda k: f(r['marks'].get(k, {}).get('pit'))
        print(f'| {r["v"]} | {f(r["pre"]["pit"])} | {mk("0.1")} | {mk("0.3")} | {mk("0.5")} | {mk("1")} | {r.get("end")} | {f(r.get("endAfterLetGo"), 2)} | {f(r.get("lieAfterLetGo"), 2)} | {f(r.get("deck"), 2)} | {a} {f(m[a])} |')
