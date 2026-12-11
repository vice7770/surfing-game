"""3.9k part 6: where the far-out dive's nose-up comes from, dive by dive (a reader added after A2, 2026-12-11).

For each far-out dive lying on its board at the press (A2's rule), from its series rows (every 3rd frame; each row's ledger is
the mean of its three steps):
- the world pitch split into the surface's slope along the board, the board's trim against the surface before the press, and
  the dive's own turn against the surface since the press, at 0.3 s and at the largest turn within the first 1.5 s;
- each term's mean torque, N·m (positive lifts the nose), over 0–0.3 s and from 0.3 s to the highest world pitch within
  1.5 s, and the largest nose-up term in each (all terms; and leaving out the added mass and the radiation);
- the "coast": the world pitch rate just before the press times the time to the highest pitch.
The board's own pitch inertia is small (about 0.43 kg·m², read from the rows: the booked torque over the pitch acceleration,
10458 rows of seed 3, the median ratio and the fit agree), so the board's pitch follows the balance of the large water terms
(the added mass, solved implicitly with the plate and hull, answers most of them) rather than its own inertia.

usage: python3 -I drivers.py <rows.jsonl> [...]
"""
import json
import statistics as st
import sys

TERMS = ['hull', 'plate', 'addedMass', 'radiation', 'buoyancy', 'friction', 'bed', 'fins', 'rails', 'froth', 'suction', 'gyro', 'riderResid',
         'press', 'knee', 'ropeChest', 'ropeHands', 'shiftAcross', 'shiftAlong', 'contact', 'other']
ANSWER = ('addedMass', 'radiation')
STEP3 = 3 / 60
FAR_DIVES = ('dive on time (2.5 m)', 'dive early (9 m)', 'dive late (0.3 m)')

series, dx = {}, {}
for path in sys.argv[1:]:
    for line in open(path):
        r = json.loads(line)
        if r['kind'] == 'ds' and (r['v'] in FAR_DIVES or r['v'].startswith('sweep')):
            series.setdefault((r['seed'], r['w'], r['set'], r['v']), []).append(r)
        elif r['kind'] == 'dx' and r.get('far') == 1 and 'setback' in r and (r['v'] in FAR_DIVES or r['v'].startswith('sweep')):
            dx[(r['seed'], r['w'], r['set'], r['v'])] = r

out = []
for key, d in sorted(dx.items()):
    if d.get('swimSep') is not None and d['swimSep'] < 0:
        continue
    allr = sorted(series.get(key, []), key=lambda r: r['t'])
    before = [r for r in allr if r['t'] < 0]
    rows = [r for r in allr if r['t'] >= 0]
    if not rows or not before or not d.get('pre'):
        continue
    pre = d['pre']
    at03 = min(rows, key=lambda r: abs(r['t'] - 0.3))
    peak = max((r for r in rows if r['t'] <= 1.5), key=lambda r: r['pit'])
    tp = peak['t']

    def mean(a, b):
        rs = [r for r in rows if a < r['t'] <= b + 1e-9]
        return {t: (sum(r['lg'].get(t, 0.0) for r in rs) / len(rs) if rs else 0.0) for t in TERMS}
    out.append({
        'key': key, 'pre_pit': pre['pit'], 'pre_slope': pre['slope'], 'pre_trim': pre['pitS'],
        'pit03': at03['pit'], 'slope03': at03['slope'], 'turn03': at03['pitS'] - pre['pitS'],
        'peak_t': tp, 'peak_pit': peak['pit'], 'peak_slope': peak['slope'], 'peak_turn': peak['pitS'] - pre['pitS'],
        'turn': peak['pit'] - before[-1]['pit'], 'coast': before[-1]['wp'] * tp,
        'early': mean(0.0, 0.3), 'late': mean(0.3, tp) if tp > 0.35 else None,
    })

TIMED = set(FAR_DIVES)


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')


def top(m, leave=()):
    return max((t for t in TERMS if t not in leave), key=lambda t: m[t])


print('| seed | water | set | variant | before: world = slope + trim | at 0.3 s: world = slope + trim + turn on the surface | the highest by 1.5 s (t): world = slope + trim + turn | world turn to it; coast | largest nose-up 0–0.3 s (without added mass, radiation) | … 0.3 s to the highest |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for o in out:
    s_, w, k, v = o['key']
    e, l = o['early'], o['late']
    lt = f'{top(l)} {l[top(l)]:.0f} ({top(l, ANSWER)} {l[top(l, ANSWER)]:.0f})' if l else '—'
    print(f'| {s_} | {w} | {k} | {v} | {o["pre_pit"]:.0f} = {o["pre_slope"]:.0f} + {o["pre_trim"]:.0f} | {o["pit03"]:.0f} = {o["slope03"]:.0f} + {o["pre_trim"]:.0f} + {o["turn03"]:.0f} '
          f'| ({o["peak_t"]:.2f} s) {o["peak_pit"]:.0f} = {o["peak_slope"]:.0f} + {o["pre_trim"]:.0f} + {o["peak_turn"]:.0f} | {o["turn"]:.0f}; {o["coast"]:.0f} '
          f'| {top(e)} {e[top(e)]:.0f} ({top(e, ANSWER)} {e[top(e, ANSWER)]:.0f}) | {lt} |')
print()
for w in ('T', 'K'):
    os_ = [o for o in out if o['key'][1] == w and o['key'][3] in TIMED]
    if not os_:
        continue
    print(f'**{w}, the timed far-out dives (on time, early, late), {len(os_)}.** Medians: before the press, world {med([o["pre_pit"] for o in os_]):.0f}° = slope {med([o["pre_slope"] for o in os_]):.0f}° + trim {med([o["pre_trim"] for o in os_]):.0f}°; '
          f'at 0.3 s the turn on the surface {med([o["turn03"] for o in os_]):.0f}° (more than 20° in {sum(o["turn03"] > 20 for o in os_)}/{len(os_)}); '
          f'the highest world pitch {med([o["peak_pit"] for o in os_]):.0f}° at {med([o["peak_t"] for o in os_]):.2f} s, the slope then {med([o["peak_slope"] for o in os_]):.0f}°, the turn on the surface {med([o["peak_turn"] for o in os_]):.0f}° (more than 20° in {sum(o["peak_turn"] > 20 for o in os_)}/{len(os_)}); '
          f'the world turn to it {med([o["turn"] for o in os_]):.0f}°, of which the coast {med([o["coast"] for o in os_]):.0f}°.')
    print()
    print('| term | median mean torque 0–0.3 s, N·m | largest nose-up (all; without added mass, radiation) | median 0.3 s to the highest, N·m | largest nose-up (all; without) |')
    print('| --- | --- | --- | --- | --- |')
    lates = [o for o in os_ if o['late']]
    for t in TERMS:
        a = med([o['early'][t] for o in os_])
        b = med([o['late'][t] for o in lates])
        ca = sum(top(o['early']) == t for o in os_), sum(top(o['early'], ANSWER) == t for o in os_)
        cb = sum(top(o['late']) == t for o in lates), sum(top(o['late'], ANSWER) == t for o in lates)
        if abs(a) >= 1 or abs(b) >= 1 or any(ca) or any(cb):
            print(f'| {t} | {a:.0f} | {ca[0]}; {ca[1]} | {b:.0f} | {cb[0]}; {cb[1]} |')
    print(f'\n({len(lates)} of the {len(os_)} reach their highest pitch after 0.35 s.)\n')

# Exploratory (added after the first rows were read, not registered): every far-out dive, the four ways and the sweep, one
# per paddler, grouped by the face under the board at the press: the surface's slope along the board then.
print('## By the face at the press (exploratory)\n')
print('| water | slope at the press | dives | turn on the surface at 0.3 s, median | highest world pitch by 1.5 s, median | deepest deck, median m | ends: hand-back / time-out / grip lost / other | setback, median m |')
print('| --- | --- | --- | --- | --- | --- | --- | --- |')
for w in ('T', 'K'):
    for name, lo, hi in (('under 5° (before the face)', -90, 5), ('5–15°', 5, 15), ('15° and more (on the face)', 15, 90)):
        os_ = [o for o in out if o['key'][1] == w and lo <= o['pre_slope'] < hi]
        if not os_:
            continue
        ds_ = [dx[o['key']] for o in os_]
        ends = [d.get('end') for d in ds_]
        hb = sum(e == 'hand-back' for e in ends)
        to = sum(e == 'timeout' for e in ends)
        gl = sum(bool(d.get('fell')) and e is None for d, e in zip(ds_, ends))
        print(f'| {w} | {name} | {len(os_)} | {med([o["turn03"] for o in os_]):.0f}° | {med([o["peak_pit"] for o in os_]):.0f}° | {med([d.get("deck") for d in ds_]):.2f} '
              f'| {hb} / {to} / {gl} / {len(os_) - hb - to - gl} | {med([d["setback"] for d in ds_]):.1f} |')

# Exploratory (added after the first rows were read, not registered): after the release (press and knee both under 0.05,
# the window in which backOver is tested, to the end or 6 s), the board and the swimmer, per dive, then the medians.
print('\n## After the release (exploratory)\n')
print('| water | group | dives | |world pitch| ° | share of the time steeper than 35° | deck depth m | share deeper than 0.45 m | swimmer depth m | rope pull N | board rise through the water, m/s |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for w in ('T', 'K'):
    for name, lo, hi in (('pressed before the face (slope under 5°)', -90, 5), ('pressed on the face (5° and more)', 5, 90)):
        per = []
        for o in out:
            if o['key'][1] != w or not (lo <= o['pre_slope'] < hi):
                continue
            rs = [r for r in series[o['key']] if r['t'] >= 0 and r.get('press') is not None and r['press'] < 0.05 and r['knee'] < 0.05 and r['t'] > 1.5 and r['dk'] == 1]
            if not rs:
                continue
            n = len(rs)
            per.append((st.median(abs(r['pit']) for r in rs), sum(abs(r['pit']) > 35 for r in rs) / n, st.median(r['dM'] for r in rs), sum(r['dM'] > 0.45 for r in rs) / n,
                        st.median(r['sD'] for r in rs if r.get('sD') is not None), st.median(r['pull'] for r in rs), st.median(r['vy'] - r['flow'][2] for r in rs)))
        if per:
            cols = list(zip(*per))
            print(f'| {w} | {name} | {len(per)} | ' + ' | '.join(f'{st.median(c):.2f}' for c in cols) + ' |')
