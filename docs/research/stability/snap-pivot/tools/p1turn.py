#!/usr/bin/env python3
"""3.9s phase 1, Amendment B: two reads of 3.9h's recorded rows for the first turn up the face. No game run.

  python3 -I p1turn.py drop <3.9h runs>/p1d/A0  > ../out/p1-drop.md
  python3 -I p1turn.py over <3.9h runs>/p1/A0   > ../out/p1-overshoot.md

`drop`: the stick pressed as he stands (`hisway:sline0`) against the stick 0.5 s later (`hisway:sline`), by the seconds
since standing: what the feet press the rail with, what the water rights it with, and how far the body sits ahead of
the turn the board makes. Medians over the rides still in the up turn's stick, toward the open side.
`over`: the first up turns of `hisway:climb` in which the rail passes 50°, by the time before it does.

Rows are 3.9h's probe (`climb-probe.ts` on `claude/climb-back`): `o` carries the lean asked (`ask`), the body's bank
(`bank`), the rail on the water (`rail`), the ankle's command and its room (`aRaw`, `aRoom`, `aBite`) and the board's
roll ledger (`rPress`, `rBuoy`, `rFins`, `rRider`, N m); `w` the ankle's torque (`aT`) and the feet's centre of pressure
across (`copX`); `lc` the leg's force and `b` the deck's up, for the load.
"""
import json
import math
import os
import statistics
import sys

G = 9.81
RIDER = 73.0
HALF = 0.13           # the support's half-width across the board, m (`riderPosture.ts:99`)
HEIGHT = 0.575        # the centre of mass above the deck in Compress, m (the rows' `lLen`)


def med(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


def f(x, n=1):
    return '—' if x is None else f'{x:.{n}f}'


def load(path, script):
    rides = {}
    with open(path) as fh:
        for line in fh:
            if f'"script":"{script}"' not in line:
                continue
            r = json.loads(line)
            kind = r['kind']
            if kind not in ('f', 'o', 'w', 's', 'lc', 'b', 'c', 'summary') or (kind != 'summary' and 'tS' not in r):
                continue
            rd = rides.setdefault(r['wave'], {})
            if kind == 'summary':
                rd['summary'] = r
                continue
            if kind == 'f' and (r.get('ph') != 'standing' or r.get('at') != 1):
                continue
            rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
    return [rd for rd in rides.values() if rd.get('o') and rd.get('s')]


def all_rides(root, script):
    out = []
    for seed in (1, 2, 3, 4, 5):
        path = f'{root}/big_s{seed}.jsonl'
        if os.path.exists(path):
            out += load(path, script)
    return out


def direction(rd):
    return next((rd['s'][j]['dir'] for j in sorted(rd['s']) if rd['s'][j].get('dir')), None)


def load_factor(rd, k):
    lc, b = rd.get('lc', {}).get(k), rd.get('b', {}).get(k)
    if lc is None or b is None or None in lc['cf'] or 'bu' not in b:
        return None
    return sum(lc['cf'][i] * b['bu'][i] for i in range(3)) / (RIDER * G)


def read(rd, k, d):
    o, w, fr = rd['o'].get(k), rd.get('w', {}).get(k), rd.get('f', {}).get(k)
    if o is None or w is None or fr is None:
        return None
    lf = load_factor(rd, k)
    press = abs(o['rRider'])
    water = abs(o['rPress'] + o['rBuoy'])
    rail = d * o['rail']
    yaw = d * fr['yaw']
    return {
        'ask': d * o['ask'], 'bank': d * o['bank'], 'rail': rail, 'vW': fr['vW'], 'load': lf, 'cop': d * w['copX'],
        'press': press, 'edge': lf * RIDER * G * HALF if lf else None, 'share': press / (lf * RIDER * G * HALF) if lf and lf > 0.2 else None,
        'stiff': water / rail if rail > 3 else None, 'cmd': d * o['aRaw'], 'room': o['aBite'], 'yaw': yaw,
        'carve': math.degrees(math.atan(fr['vW'] * math.radians(yaw) / G)),
        'level': math.degrees(G * math.tan(math.radians(rail)) / fr['vW']) if fr['vW'] > 1 else None,
        'ahead': d * o['bank'] - rail, 'sh': (rd['s'].get(k) or {}).get('sh'),
    }


COLS = [('ask', 'lean asked °', 1), ('bank', 'body\'s bank °', 1), ('rail', 'rail °', 1), ('ahead', 'the body ahead of the rail °', 1),
        ('vW', 'speed m/s', 1), ('load', 'load (weights)', 2), ('press', 'the feet\'s roll on the board N m', 0),
        ('edge', 'the most the feet\'s edge gives N m', 0), ('share', 'share of the edge', 2), ('cop', 'feet\'s pressure across m', 3),
        ('stiff', 'the water\'s righting N m per ° of rail', 1), ('cmd', 'ankle command rad', 3), ('room', 'its room rad', 3),
        ('yaw', 'yaw rate °/s', 1), ('level', 'a level banked turn at that rail °/s', 1)]


def drop(root):
    print('# The lean during the drop: what the feet press the rail with (3.9s phase 1, from 3.9h\'s rows)\n')
    print('A0, seeds 1–5, 26 rides a drive. Medians over the rides still in the up turn\'s stick, toward the open side. '
          '"The feet\'s roll on the board" is the rider\'s term of the board\'s roll ledger; "the most the feet\'s edge gives" '
          f'is the load times the rider\'s weight times the support\'s half-width ({HALF} m); "the water\'s righting" is the '
          'hull\'s pressure and buoyancy terms over the rail. "A level banked turn" is g tan(rail) / speed.\n')
    for script, name in (('hisway:sline0', 'The stick as he stands'), ('hisway:sline', 'The stick 0.5 s later')):
        rides = all_rides(root, script)
        print(f'**{name} (`{script}`, {len(rides)} rides with rows)**\n')
        print('| s since standing | rides | ' + ' | '.join(c[1] for c in COLS) + ' | share of the face |')
        print('| --- | --- | ' + ' | '.join('---' for _ in COLS) + ' | --- |')
        for tS in (0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5):
            k = round(tS * 60)
            got = []
            for rd in rides:
                d = direction(rd)
                s = rd['s'].get(k)
                if d is None or s is None or s['ph'] not in (-1, 1):
                    continue
                row = read(rd, k, d)
                if row:
                    got.append(row)
            if len(got) < 3:
                continue
            print(f'| {tS:g} | {len(got)} | ' + ' | '.join(f(med([g[c[0]] for g in got]), c[2]) for c in COLS)
                  + f' | {f(med([g["sh"] for g in got]), 2)} |')
        print()


def over(root):
    rides = all_rides(root, 'hisway:climb')
    events, others = [], []
    for rd in rides:
        d = direction(rd)
        if d is None:
            continue
        ks = sorted(k for k in rd['o'] if k in rd.get('f', {}) and k <= 6 * 60)
        hit = next((k for k in ks if d * rd['o'][k]['rail'] >= 50), None)
        last = max(rd.get('f', {})) if rd.get('f') else None
        if hit is not None:
            events.append((rd, d, hit, last))
        elif ks:
            top = max(ks, key=lambda k: d * rd['o'][k]['rail'])
            others.append((rd, d, top, last))
    print('# The end of the first up turn: the rail passing 50° (3.9s phase 1, from 3.9h\'s rows)\n')
    print(f'A0, `hisway:climb`, seeds 1–5: {len(rides)} rides with rows; in {len(events)} the rail passes 50° toward the open '
          f'side within 6 s of standing, and {sum(1 for e in events if e[3] is not None and e[3] - e[2] <= 30)} of those are '
          'off the board within 0.5 s. (3.9h counts 12 of its 42 labelled first climbs; this read takes every ride with rows '
          'and does not use the label.) Medians by the time before the rail passes 50°, toward the open side.\n')
    print('| s before the rail passes 50° | rides | ' + ' | '.join(c[1] for c in COLS) + ' |')
    print('| --- | --- | ' + ' | '.join('---' for _ in COLS) + ' |')
    for back in (0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0.0):
        got = []
        for rd, d, hit, _ in events:
            row = read(rd, hit - round(back * 60), d)
            if row:
                got.append(row)
        if len(got) >= 3:
            print(f'| {back:g} | {len(got)} | ' + ' | '.join(f(med([g[c[0]] for g in got]), c[2]) for c in COLS) + ' |')
    print(f'\n**The other {len(others)} rides, at their steepest rail** (medians):\n')
    print('| | rides | ' + ' | '.join(c[1] for c in COLS) + ' |')
    print('| --- | --- | ' + ' | '.join('---' for _ in COLS) + ' |')
    got = [row for row in (read(rd, top, d) for rd, d, top, _ in others) if row]
    if got:
        print(f'| at the steepest rail | {len(got)} | ' + ' | '.join(f(med([g[c[0]] for g in got]), c[2]) for c in COLS) + ' |')


if __name__ == '__main__':
    {'drop': drop, 'over': over}[sys.argv[1]](sys.argv[2])
