#!/usr/bin/env python3
"""3.9s phase 2, before any E row: the banked hull's share of the side force refitted against the VERTICAL support
(the advisor's second read, answer 2; `advisor-read-2.md`). Read only, from 3.9r's flat-water rows.

  python3 -I p1share.py <flat d1.jsonl> <x.jsonl> ...   > ../out/p2-share.md

Phase 1's share (`p1rows.py side`, §2) divided the hull's side force by `ld` x W x tan(rail). `ld` is the leg's load
along the DECK's normal (`AttachedRider.ts`: the contact impulse on the board's own up axis), so a bottom that carries
everything on its bank scores cos(rail) there. Here the same steps (attached, standing, the rail over 5 deg, the slip
under 3 deg), by rail and speed, medians:
- `old`: the hull's side force (pressure and buoyancy, toward the low rail, level) over `ld` W tan(rail): phase 1's;
- `water`: the same force over the water's own vertical force on the board (every part, world up) x tan(rail);
- `legs`: the same force over the rider's vertical contact force (`Fc`'s world up, in his weights) x W x tan(rail):
  the yardstick a body has (its legs' load along gravity);
- `P`: the pressure's side force over the pressure's own vertical force x tan(rail) (1.00: it acts along the bottom's
  normal);
- the supports: the water's vertical force over W, the rider's vertical load in his weights, `ld`, and `ld` cos(rail).
W is the rider and board's weight, 741 N.
"""
import json
import math
import statistics
import sys

W = 741.0
G = 9.81
MR = 73.0
WATER = ('P', 'B', 'fr', 'fin', 'rl', 'am', 'rad', 'fro', 'suc', 'bed')
BINS = ((5, 10), (10, 20), (20, 30), (30, 40), (40, 60))
SPEEDS = ((0, 6.5, 'under 6.5 m/s'), (6.5, 8.5, '6.5–8.5 m/s'), (8.5, 99, 'over 8.5 m/s'))


def med(xs):
    return statistics.median(xs) if xs else None


def f(x, n=2):
    return '—' if x is None else f'{x:.{n}f}'


def steps_of(paths):
    out = []
    for path in paths:
        for line in open(path):
            if not line.startswith('{"kind":"sn"'):
                continue
            x = json.loads(line)
            if not x.get('at') or x.get('ph') != 'standing' or 'F' not in x or x['vW'] < 3 or not x.get('ld') or not x.get('Fc'):
                continue
            rail = x.get('rail') or 0
            if abs(rail) < 5 or abs(x['slip']) >= 3:
                continue
            h = math.radians(x['hdg'])
            lx, lz = math.cos(h), -math.sin(h)
            F = x['F']
            tg = 1.0 if rail >= 0 else -1.0
            side = lambda keys: tg * sum(F[k][0] * lx + F[k][2] * lz for k in keys if k in F)
            up = lambda keys: sum(F[k][1] for k in keys if k in F)
            out.append({'v': x['vW'], 'rail': abs(rail), 'hull': side(('P', 'B')), 'p': side(('P',)), 'pUp': up(('P',)), 'bUp': up(('B',)), 'fin': side(('fin',)),
                        'all': side(WATER), 'wUp': up(WATER), 'nv': x['Fc'][1] / (MR * G), 'ld': x['ld'], 'file': path})
    return out


def main():
    steps = steps_of(sys.argv[1:])
    print('# The banked hull\'s share of the side force, against the vertical support (3.9s phase 2, from 3.9r\'s flat-water rows)\n')
    print(f'{len(steps)} attached standing steps with the rail over 5° and the slip under 3°, from {len(sys.argv) - 1} files. Medians. '
          '"old" is phase 1\'s share (over the leg\'s load along the deck); "water" is over the water\'s own vertical force; "legs" is over the '
          'rider\'s vertical load times the rider and board\'s weight.\n')
    for lo, hi, name in SPEEDS:
        print(f'**{name}**\n')
        print('| rail ° | steps | old | water | legs | pressure alone | all the water over the water\'s vertical × tan(rail) | the water\'s vertical force (W) | the rider\'s vertical load | `ld` (along the deck) | `ld` × cos(rail) | buoyancy\'s part of the vertical |')
        print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
        for a, c in BINS:
            got = [s for s in steps if a <= s['rail'] < c and lo <= s['v'] < hi]
            if len(got) < 5:
                print(f'| {a}–{c} | {len(got)} | | | | | | | | | | |')
                continue
            t = lambda s: math.tan(math.radians(s['rail']))
            print(f'| {a}–{c} | {len(got)} | {f(med([s["hull"] / (s["ld"] * W * t(s)) for s in got]))} | {f(med([s["hull"] / (s["wUp"] * t(s)) for s in got if s["wUp"] > 50]))} | '
                  f'{f(med([s["hull"] / (s["nv"] * W * t(s)) for s in got if s["nv"] > 0.1]))} | {f(med([s["p"] / (s["pUp"] * t(s)) for s in got if s["pUp"] > 50]))} | '
                  f'{f(med([s["all"] / (s["wUp"] * t(s)) for s in got if s["wUp"] > 50]))} | {f(med([s["wUp"] / W for s in got]))} | {f(med([s["nv"] for s in got]))} | '
                  f'{f(med([s["ld"] for s in got]))} | {f(med([s["ld"] * math.cos(math.radians(s["rail"])) for s in got]))} | {f(med([s["bUp"] / s["wUp"] for s in got if s["wUp"] > 50]))} |')
        print()
    print('**By file** (the share over the water\'s vertical force, all speeds, rail 10–40°)\n')
    print('| file | steps | water | legs |')
    print('| --- | --- | --- | --- |')
    for path in sys.argv[1:]:
        got = [s for s in steps if s['file'] == path and 10 <= s['rail'] < 40]
        t = lambda s: math.tan(math.radians(s['rail']))
        print(f'| {path.split("/")[-1]} | {len(got)} | {f(med([s["hull"] / (s["wUp"] * t(s)) for s in got if s["wUp"] > 50]))} | {f(med([s["hull"] / (s["nv"] * W * t(s)) for s in got if s["nv"] > 0.1]))} |')
    print('\n**Finer bins, for the law\'s table** (the share over the rider\'s vertical load × W × tan(rail); under 6.5 m/s / 6.5 m/s and over)\n')
    print('| rail ° | steps | legs | water |')
    print('| --- | --- | --- | --- |')
    for a, c in ((5, 10), (10, 15), (15, 20), (20, 25), (25, 30), (30, 35), (35, 40), (40, 45), (45, 60)):
        cells = []
        for lo, hi in ((0, 6.5), (6.5, 99)):
            got = [s for s in steps if a <= s['rail'] < c and lo <= s['v'] < hi]
            t = lambda s: math.tan(math.radians(s['rail']))
            cells.append((len(got), med([s["hull"] / (s["nv"] * W * t(s)) for s in got if s["nv"] > 0.1]) if len(got) >= 5 else None,
                          med([s["hull"] / (s["wUp"] * t(s)) for s in got if s["wUp"] > 50]) if len(got) >= 5 else None))
        print(f'| {a}–{c} | {cells[0][0]} / {cells[1][0]} | {f(cells[0][1])} / {f(cells[1][1])} | {f(cells[0][2])} / {f(cells[1][2])} |')


main()
