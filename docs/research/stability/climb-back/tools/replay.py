"""3.9h phase 1 (REGISTRATION.md §5.3 and amendment B.2): the replay [I]. Read only; it reads `climbread.py`'s
`turns.jsonl` and runs no game.

usage: python3 -I replay.py <out dir>/turns.jsonl [ARM=A0]

A point on the wave's travel line, for each first climb of the climb drives:
  g  the metres ahead of the crest, v the speed through the water, th the heading from the wave's travel;
  dg/dt = v cos th - (c - flow), c the crest's speed and `flow` the water's flow along the travel, both at the label.
It starts at the label with the ride's own g, v, th, and steps (1/30 s) with the ride's own measured yaw rate and
measured change of speed (the `f` row's `yaw`, toward the open side; the `f` row's vW differenced). It ends when g is
6 m or less after the farthest point (arrived), when v is under 6 m/s (stalled), or at 4 s (neither). A ride whose
measured rows end first (a fall) is "neither".

The changes, one at a time and in pairs:
  delay   the rider's delay removed: the measured heading moved earlier by `shift` seconds, shift the ride's own time
          ledger's parts 1 and 2 (the median of the rides that have a ledger, for a ride that has none). The replay
          starts at the label with the heading the ride had `shift` seconds after it, and reads the yaw rate `shift`
          seconds later (amendment C.2), the rail with it; the change of speed stays the ride's own at each tU. The
          place at the label is the ride's own: the replay does not move the turn up the face;
  carve   a real carve: from the first frame the rail is 30 deg or more, the yaw rate is v / 4.0 m; the heading stops
          at the drive's aim, 85 deg;
  pull    the real pull (amendment C.2, reported beside `carve`): from the first frame the rail is 30 deg or more,
          the yaw rate is 1.41 g / v (Forsyth et al. 2024's surfers' pull in a bottom turn, from
          `docs/research/bottom-turn-entry-study.md`: 1.9 rad/s at 7.3 m/s, a radius of 3.8 m); the heading stops at
          85 deg;
  nofall  no fall: past its own last standing frame, a ride that fell runs on at the median yaw rate and the median
          change of speed, at the same tU, of the rides that stood the whole 4 s (of those standing then, if fewer
          than 3 did);
  drag    a straight board's drag: the measured change of speed replaced by 3.9q phase 7's table at the foot
          (-1.57, -1.65, -1.72, -1.86 m/s^2 at 11-13, 9-11, 7-9, 6-7 m/s; -1.57 above 13).

The dose (added after the rows were read, about 20:25 UTC on 2026-12-11; not part of §5's rule): `delay` with the
same shift for every ride, 0.2 to 1.2 s, alone and with `nofall`. It says how much sooner the heading must come.

The check: the replay with nothing changed against the measured ride, by the same rule on the measured rows (the first
of: back within 6 m of the crest after the farthest point; vW under 6 m/s; else neither, within 4 s of the label).
"""
import json
import math
import statistics as stt
import sys

DT = 1 / 30
N4 = 120  # 4 s


def med(xs):
    xs = [x for x in xs if x is not None]
    return stt.median(xs) if xs else None


def series(r):
    """Per 1/30 s from the label: yaw (deg/s toward the open side), dv (m/s^2), rail, aoc, vW; to the last standing frame."""
    ser = r['ser']
    out = []
    for i, row in enumerate(ser):
        tu, dh, vw, rail, aoc, yaw, cs, cg, vsh, m = row
        nxt = ser[i + 1][2] if i + 1 < len(ser) else None
        prv = ser[i - 1][2] if i > 0 else None
        if nxt is not None and prv is not None:
            dv = (nxt - prv) / (2 * DT)
        elif nxt is not None:
            dv = (nxt - vw) / DT
        elif prv is not None:
            dv = (vw - prv) / DT
        else:
            dv = 0.0
        out.append({'yaw': yaw, 'dv': dv, 'rail': rail, 'aoc': aoc, 'vW': vw})
    return out


def drag(v):
    return -1.86 if v < 7 else -1.72 if v < 9 else -1.65 if v < 11 else -1.57


def measured(r):
    S = series(r)
    gmax = None
    past = False
    for i, s in enumerate(S[:N4 + 1]):
        if s['vW'] < 6:
            return 'stalled', i * DT, s['vW']
        g = s['aoc']
        if g is None:
            continue
        if gmax is None or g > gmax:
            gmax = g
        elif g < gmax - 0.05:
            past = True
        if past and g <= 6:
            return 'arrived', i * DT, s['vW']
    return 'neither', min(len(S), N4) * DT, S[min(len(S), N4 + 1) - 1]['vW'] if S else None


def replay(r, change, shift_default, medians, fixed=None):
    S = series(r)
    n = len(S)
    fell = r.get('fell') is not None and n <= N4
    g, v, th = r['aoc0'], r['vW0'], r['th0']
    c_eff = r['cs0'] - (r.get('fd0') or 0.0)
    led = r.get('ledger')
    shift = 0
    if 'delay' in change:
        shift = round((fixed if fixed is not None else (led[1] + led[2]) if led else shift_default) / DT)
        if n > 0:
            th += r['ser'][min(shift, n - 1)][1] or 0.0
    gmax = g
    past = False
    carve = False
    for i in range(N4):
        j = i + shift
        if j < n:
            w = S[j]['yaw']
        elif 'nofall' in change and fell and medians['yaw'][min(j, N4 - 1)] is not None:
            w = medians['yaw'][min(j, N4 - 1)]
        elif not fell and n > 0:
            w = S[n - 1]['yaw']
        else:
            return 'neither', i * DT, v
        if i < n:
            a = S[min(j, n - 1)]['dv'] if 'dvmoved' in change else S[i]['dv']
            rail = S[min(j, n - 1)]['rail']
        elif 'nofall' in change and fell and medians['dv'][i] is not None:
            a = medians['dv'][i]
            rail = medians['rail'][i]
        elif not fell and n > 0:
            a = S[n - 1]['dv']
            rail = S[n - 1]['rail']
        else:
            return 'neither', i * DT, v
        if 'carve' in change:
            if rail is not None and rail >= 30:
                carve = True
            if carve:
                w = math.degrees(v / 4.0)
            if th >= 85 and w > 0:
                w = 0.0
        if 'pull' in change:
            if rail is not None and rail >= 30:
                carve = True
            if carve:
                w = math.degrees(1.41 * 9.81 / max(v, 1.0))
            if th >= 85 and w > 0:
                w = 0.0
        if 'drag' in change:
            a = drag(v)
        th += w * DT
        v += a * DT
        dg = v * math.cos(math.radians(th)) - c_eff
        g += dg * DT
        if g > gmax:
            gmax = g
        elif g < gmax - 0.05:
            past = True
        if v < 6:
            return 'stalled', (i + 1) * DT, v
        if past and g <= 6:
            return 'arrived', (i + 1) * DT, v
    return 'neither', 4.0, v


def main():
    path = sys.argv[1]
    arm = sys.argv[2] if len(sys.argv) > 2 else 'A0'
    recs = [json.loads(line) for line in open(path)]
    mine = [r for r in recs if r['arm'] == arm and 'climb' in r['script'] and r['ord'] == 1 and r.get('ser') and r.get('aoc0') is not None and r.get('cs0') is not None and r.get('th0') is not None]
    print(f'## The replay [I]: {arm}, the climb drives\' first climbs ({len(mine)} with a valid wave frame at the label)\n')
    if not mine:
        return
    leds = [r['ledger'][1] + r['ledger'][2] for r in mine if r.get('ledger')]
    shift_default = med(leds) or 0.0
    stood = [r for r in mine if len(r['ser']) > N4]
    medians = {'yaw': [], 'dv': [], 'rail': []}
    SER = {id(r): series(r) for r in mine}
    for i in range(N4):
        pool = [SER[id(r)][i] for r in stood if i < len(SER[id(r)])]
        if len(pool) < 3:
            pool = [SER[id(r)][i] for r in mine if i < len(SER[id(r)])]
        for key in medians:
            medians[key].append(med([p[key] for p in pool]) if pool else None)
    print(f'The riders\' delay (the time ledger\'s parts 1 and 2): p50 {shift_default:.2f} s over {len(leds)} rides with a ledger. Rides that stood the whole 4 s after the label: {len(stood)}.\n')
    # the check
    right = 0
    conf = {}
    for r in mine:
        m = measured(r)[0]
        p = replay(r, set(), shift_default, medians)[0]
        conf[(m, p)] = conf.get((m, p), 0) + 1
        right += m == p
    kinds = ('arrived', 'stalled', 'neither')
    print('**The check: the replay with nothing changed against the measured rides.**\n')
    print('| measured \\ replayed | ' + ' | '.join(kinds) + ' |')
    print('|---|' + '---|' * len(kinds))
    for m in kinds:
        print(f'| {m} | ' + ' | '.join(str(conf.get((m, p), 0)) for p in kinds) + ' |')
    ok = right * 3 >= 2 * len(mine)
    print(f'\nCalled right: {right} of {len(mine)} ({100 * right / len(mine):.0f} %). Two thirds are needed: {"met, step 3 is used" if ok else "NOT met, step 3 is not used"}.\n')
    # measured arrivals
    marr = [measured(r) for r in mine]
    print(f'Measured: arrived {sum(1 for x in marr if x[0] == "arrived")} (at 8 m/s or more: {sum(1 for x in marr if x[0] == "arrived" and x[2] >= 8)}; vW there p50 {med([x[2] for x in marr if x[0] == "arrived"])}), '
          f'stalled {sum(1 for x in marr if x[0] == "stalled")}, neither {sum(1 for x in marr if x[0] == "neither")}.\n')
    changes = [set(), {'delay'}, {'carve'}, {'nofall'}, {'drag'}, {'delay', 'carve'}, {'delay', 'nofall'}, {'delay', 'drag'}, {'carve', 'nofall'}, {'carve', 'drag'}, {'nofall', 'drag'},
               {'delay', 'carve', 'nofall'}, {'delay', 'carve', 'nofall', 'drag'},
               {'pull'}, {'delay', 'pull'}, {'pull', 'nofall'}, {'pull', 'drag'}, {'delay', 'pull', 'nofall'}, {'delay', 'pull', 'nofall', 'drag'}]
    print('| change | arrived | arrived at 8 m/s or more | share | v at the arrival p50 | time to arrive p50 s | stalled | neither |')
    print('|---|---|---|---|---|---|---|---|')
    best = None
    pull8 = 0
    for ch in changes:
        res = [replay(r, ch, shift_default, medians) for r in mine]
        arr = [x for x in res if x[0] == 'arrived']
        a8 = sum(1 for x in arr if x[2] >= 8)
        name = ' + '.join(sorted(ch)) if ch else 'nothing changed'
        v50, t50 = med([x[2] for x in arr]), med([x[1] for x in arr])
        print(f'| {name} | {len(arr)} | {a8} | {100 * a8 / len(mine):.0f} % | {"—" if v50 is None else f"{v50:.2f}"} | {"—" if t50 is None else f"{t50:.2f}"} | {sum(1 for x in res if x[0] == "stalled")} | {sum(1 for x in res if x[0] == "neither")} |')
        if len(ch) == 1 and 'pull' not in ch and (best is None or a8 > best[1]):
            best = (name, a8)
        if ch == {'pull'}:
            pull8 = a8
    quarter = best is not None and best[1] * 4 >= len(mine)
    verdict = 'it reaches a quarter' if quarter else 'no single change reaches a quarter, so by the rule the answer is "no one term" and the best pair is read from the table'
    print(f'\nThe single change that most raises the arrivals at 8 m/s or more, of the registered four: **{best[0]}** ({best[1]} of {len(mine)}). A quarter of the first climbs is {len(mine) / 4:.1f}: {verdict}.')
    print('\n**The dose** (added after the rows were read; not part of the rule): the heading moved earlier by the same time on every ride.\n')
    print('| the heading comes sooner by s | arrived | arrived at 8 m/s or more | share | v at the arrival p50 | with no fall: arrived at 8 m/s or more | share |')
    print('|---|---|---|---|---|---|---|')
    for sh in (0.2, 0.4, 0.6, 0.8, 1.0, 1.2):
        res = [replay(r, {'delay'}, shift_default, medians, fixed=sh) for r in mine]
        res2 = [replay(r, {'delay', 'nofall'}, shift_default, medians, fixed=sh) for r in mine]
        arr = [x for x in res if x[0] == 'arrived']
        a8 = sum(1 for x in arr if x[2] >= 8)
        b8 = sum(1 for x in res2 if x[0] == 'arrived' and x[2] >= 8)
        v50 = med([x[2] for x in arr])
        print(f'| {sh:.1f} | {len(arr)} | {a8} | {100 * a8 / len(mine):.0f} % | {"—" if v50 is None else f"{v50:.2f}"} | {b8} | {100 * b8 / len(mine):.0f} % |')
    print('\n**A check on the delay case** (added after the rows were read; not part of the rule): as registered, the heading moves earlier and the change of speed stays the ride\'s own at each tU. With the change of speed moved earlier too (the carve\'s own loss comes with the carve):\n')
    print('| change | arrived | arrived at 8 m/s or more | share | v at the arrival p50 | time to arrive p50 s | stalled | neither |')
    print('|---|---|---|---|---|---|---|---|')
    for ch in ({'delay', 'dvmoved'}, {'delay', 'dvmoved', 'nofall'}):
        res = [replay(r, ch, shift_default, medians) for r in mine]
        arr = [x for x in res if x[0] == 'arrived']
        a8 = sum(1 for x in arr if x[2] >= 8)
        v50, t50 = med([x[2] for x in arr]), med([x[1] for x in arr])
        name = 'delay, the speed\'s change moved with it' + (' + nofall' if 'nofall' in ch else '')
        print(f'| {name} | {len(arr)} | {a8} | {100 * a8 / len(mine):.0f} % | {"—" if v50 is None else f"{v50:.2f}"} | {"—" if t50 is None else f"{t50:.2f}"} | {sum(1 for x in res if x[0] == "stalled")} | {sum(1 for x in res if x[0] == "neither")} |')
    print(f'\n`carve` turns the board at v / 4.0 m whatever the speed (at 10.7 m/s that is 153 deg/s and a pull of 2.9 g). `pull` is the same turn at the real surfers\' 1.41 g (amendment C.2): {pull8} of {len(mine)} arrive at 8 m/s or more.')


if __name__ == '__main__':
    main()
