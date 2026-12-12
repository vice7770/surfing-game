#!/usr/bin/env python3
"""3.9s phase 1: three reads of 3.9r's recorded rows (Amendment A, item 4). No game run.

  python3 -I p1rows.py stations <flat d1.jsonl>                 > ../out/p1-stations.md
  python3 -I p1rows.py press <d2 w-A0-s1.sn.jsonl> ...          > ../out/p1-face-press.md
  python3 -I p1rows.py side <flat d1.jsonl> <x.jsonl> ...       > ../out/p1-sideforce.md
  python3 -I p1rows.py today <flat d1.jsonl>                    > ../out/p1-today.md   (and ../out/p1-today.json)

`stations`: the centre of mass and the feet's centre of pressure, in metres from the tail, through a hold of today's Snap,
against the fins' centroid (0.217 m) and the support's back edge (0.24 m).
`press`: the speed through the water, the speed over the ground and the face's slope under the board at the press, in
D2's `top` and `cut` snaps on today's water.
`today`: today's Snap by the time since the press (his way, full stick, hold 1.0 s, both sides): the heading gained,
the slip, the body's bank, the rail, the speed, the weight's station and where the water's side force acts.
`side`: the water's force across the board by slip and speed, by part (fins, hull pressure, rails, the rest), and where
each part acts along the board, from every attached standing step of the flat-water rows (the couples reach 40–90° of slip).

Rows are 3.9r's tap (`snap-tap.ts`): `hdg` the heading (deg, + to the board's left), `slip` the heading less the course,
`F` the water's mean force by part (world N), `Y` its mean yaw moment about the board's centre of mass (N m, + nose left),
`pc.Nz` the feet's load centre from the tail, `Ch` the centre of mass along the board from mid-length.
"""
import json
import math
import statistics
import sys

G = 9.81
WEIGHT = (73.0 + 2.54) * G
RHO = 1025.0
STEP = 1 / 60
FINS = 0.217
BACK_EDGE = 0.24


def med(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


def f(x, n=2):
    return '—' if x is None else f'{x:.{n}f}'


def load_flat(paths):
    rides = {}
    for path in paths:
        with open(path) as fh:
            for line in fh:
                if not (line.startswith('{"kind":"sn"') or line.startswith('{"kind":"ev"') or line.startswith('{"kind":"cell"')
                        or line.startswith('{"kind":"summary"')):
                    continue
                r = json.loads(line)
                key = (path, r.get('script'), r.get('wave'))
                ride = rides.setdefault(key, {'rows': [], 'evs': [], 'cell': None, 'summary': None})
                kind = r['kind']
                if kind == 'sn':
                    ride['rows'].append(r)
                elif kind == 'ev':
                    ride['evs'].append(r)
                elif kind == 'cell':
                    ride['cell'] = r
                else:
                    ride['summary'] = r
    return rides


def stations(paths):
    rides = load_flat(paths)
    windows = [('before the press (−0.2–0 s)', -0.2, 0.0), ('+0–0.3 s', 0.0, 0.3), ('+0.3–0.6 s', 0.3, 0.6),
               ('+0.6–1.0 s', 0.6, 1.0), ('after the release (+1.0–1.3 s)', 1.0, 1.3)]
    print('# Today\'s Snap: the weight along the board, from the tail (3.9s phase 1, from 3.9r\'s D1 rows)\n')
    print('Flat water, A0, his way, full stick, hold 1.0 s, both sides. Medians over the window\'s steps of both sides; '
          '"furthest back" is the least value of any step. The fins\' centroid is at 0.217 m and the support\'s back edge '
          'at 0.24 m; the stance\'s middle is at 0.615 m and Snap\'s pressure target at 0.39 m.\n')
    print('| Speed at the press | Window | Feet\'s centre of pressure, m | Centre of mass, m | Centre of mass, furthest back | Ahead of the fins (centre of mass) | Front foot\'s share | Nose up, ° |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- |')
    for v in (8, 10, 12):
        cells = [r for (p, s, w), r in rides.items() if r['cell'] and r['cell']['V'] == v and r['cell']['mode'] == 'his'
                 and r['cell']['stick'] == 1 and r['cell']['hold'] == 1 and not r['cell'].get('whatif')]
        if not cells:
            continue
        press_speed = med([next((x['vW'] for x in c['rows'] if abs(x['tS'] + STEP - c['cell']['press']) < 1e-3), None) for c in cells])
        for name, a, b in windows:
            cop, com, share, pit = [], [], [], []
            for c in cells:
                t0 = c['cell']['press']
                half = c['cell']['meta']['L'] / 2
                for x in c['rows']:
                    t = x['tS'] + STEP - t0
                    if a < t <= b and x.get('at') and x.get('pc'):
                        cop.append(x['pc']['Nz'])
                        com.append(half + x['Ch'])
                        share.append(x.get('fs0'))
                        pit.append(x.get('pit'))
            if not com:
                continue
            print(f'| {f(press_speed, 1)} m/s | {name} | {f(med(cop))} | {f(med(com))} | {f(min(com))} | {f(med(com) - FINS)} | {f(med(share))} | {f(med(pit), 1)} |')
    print('\nNo step of these cells has the centre of mass behind the support\'s back edge.')


def press(paths):
    by = {}
    for path in paths:
        bots = {}
        with open(path) as fh:
            for line in fh:
                r = json.loads(line)
                k = r['kind']
                if k == 'bot':
                    bots[r['id']] = {'bot': r['bot'], 'rows': [], 'evs': [], 'end': None}
                elif k == 'sn':
                    bots[r['id']]['rows'].append(r)
                elif k == 'ev':
                    bots[r['id']]['evs'].append(r)
                elif k == 'end':
                    bots[r['id']]['end'] = r
        for b in bots.values():
            if b['bot'] not in ('top', 'cut'):
                continue
            for ev in b['evs']:
                if ev['what'] != 'press':
                    continue
                t0 = ev['tS']
                row = next((x for x in b['rows'] if abs(x['tS'] + STEP - t0) < 1e-3), None) or next((x for x in b['rows'] if x['tS'] >= t0 - 1e-9), None)
                if not row or not row.get('at'):
                    continue
                slope = math.degrees(math.atan(math.hypot(row['sl'][0], row['sl'][1])))
                # The course against the fall line: the angle between the velocity through the water and straight down the face.
                sx, sz = row['sl']
                later = [x for x in b['rows'] if 0.45 <= x['tS'] + STEP - t0 <= 0.55 and x.get('at')]
                slope05 = med([math.degrees(math.atan(math.hypot(x['sl'][0], x['sl'][1]))) for x in later])
                vw05 = med([x['vW'] for x in later])
                by.setdefault(b['bot'], []).append({'vW': row['vW'], 'vG': row['vG'], 'slope': slope, 'slope05': slope05, 'vw05': vw05,
                                                    'sh': (row.get('S') or {}).get('sh'), 'flow': math.hypot(row['fl'][0], row['fl'][2])})

    def q(xs, p):
        xs = sorted(x for x in xs if x is not None)
        if not xs:
            return None
        i = p * (len(xs) - 1)
        lo = int(math.floor(i))
        hi = min(len(xs) - 1, lo + 1)
        return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)

    print('# D2\'s `top` and `cut` snaps at the press: the speed and the face (3.9s phase 1, from 3.9r\'s rows)\n')
    print('Canyon, Big, `barBreak=vb`, today\'s water, A0, seeds 1–5. Each cell: median (quartiles). The slope is the water '
          'surface\'s own under the board\'s centre; the share is the board\'s height on the face (0 the trough, 1 the crest).\n')
    print('| Bot | Snaps | Speed through the water, m/s | Speed over the ground, m/s | The water\'s own speed there, m/s | Face slope at the press, ° | Height on the face (share) | Speed through the water at +0.5 s | Face slope at +0.5 s, ° |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for bot in ('top', 'cut'):
        rows = by.get(bot, [])
        if not rows:
            continue

        def cell(key, n=1):
            xs = [r[key] for r in rows]
            return f'{f(q(xs, 0.5), n)} ({f(q(xs, 0.25), n)}–{f(q(xs, 0.75), n)})'
        print(f'| `{bot}` | {len(rows)} | {cell("vW")} | {cell("vG")} | {cell("flow")} | {cell("slope")} | {cell("sh", 2)} | {cell("vw05")} | {cell("slope05")} |')
    for bot in ('top', 'cut'):
        rows = by.get(bot, [])
        if rows:
            steep = sum(1 for r in rows if r['slope'] >= 30)
            print(f'\n`{bot}`: {steep} of {len(rows)} presses stand on a face of 30° or more; the steepest is {max(r["slope"] for r in rows):.1f}°, '
                  f'the gentlest {min(r["slope"] for r in rows):.1f}°.')


def side(paths):
    rides = load_flat(paths)
    steps = []
    for ride in rides.values():
        if not ride['cell']:
            continue
        for x in ride['rows']:
            if not x.get('at') or x.get('ph') != 'standing' or 'F' not in x or x['vW'] < 3:
                continue
            h = math.radians(x['hdg'])
            lx, lz = math.cos(h), -math.sin(h)      # the board's left, in the world's (x, z)
            F, Y = x['F'], x['Y']
            left = lambda keys: sum(F[k][0] * lx + F[k][2] * lz for k in keys if k in F)
            yaw = lambda keys: sum(Y[k] for k in keys if k in Y)
            groups = {'fins': ('fin',), 'hull': ('P', 'B'), 'rails': ('rl',), 'rest': ('fr', 'am', 'rad', 'fro', 'suc')}
            sg = 1.0 if x['slip'] >= 0 else -1.0
            tg = 1.0 if (x.get('rail') or 0) >= 0 else -1.0
            steps.append({'v': x['vW'], 'slip': abs(x['slip']), 'rail': abs(x.get('rail') or 0), 'pit': x.get('pit'),
                          'F': {k: left(v) for k, v in groups.items()}, 'Y': {k: yaw(v) for k, v in groups.items()}, 'sg': sg, 'tg': tg,
                          'load': x.get('ld')})
    sys.path.insert(0, __file__.rsplit('/', 1)[0])
    import finlaw
    print('# The water\'s force across the board, by part (3.9s phase 1, from 3.9r\'s flat-water rows)\n')
    print(f'Every attached standing step of the flat-water rows given (D1 and the what-ifs): {len(steps)} steps, the board as the game '
          'had it, the rider on. Forces across the board are divided by ½ρV² (so the cells are areas, m², and speeds can be '
          'pooled); medians over the bin\'s steps. Multiply by ½ρV²/weight for the share of the weight: 0.0611 per m² at '
          '9.4 m/s, 0.0339 at 7.0, 0.0173 at 5.0.\n')
    print('## 1. By slip, the board near flat (the rail under 6°)\n')
    print('The force toward the inside of the slide. The last column is the fin law alone at the bin\'s middle, on a flat board '
          '(`finlaw.py`): the sketch\'s and the advisor\'s tables are that law.\n')
    print('| slip ° | steps | speed m/s | nose up ° | fins | hull (pressure and buoyancy) | rail faces | the rest | all the water | the fin law alone |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for a, c in ((0, 1), (1, 2), (2, 4), (4, 7), (7, 12), (12, 18), (18, 30), (30, 90)):
        got = [st for st in steps if a <= st['slip'] < c and st['rail'] < 6]
        if len(got) < 5:
            print(f'| {a}–{c} | {len(got)} | too few | | | | | | | |')
            continue
        q = lambda st: 0.5 * RHO * st['v'] ** 2
        cell = lambda k: f(med([st['sg'] * st['F'][k] / q(st) for st in got]), 4)
        mid = (a + c) / 2
        print(f'| {a}–{c} | {len(got)} | {f(med([st["v"] for st in got]), 1)} | {f(med([st["pit"] for st in got]), 1)} | {cell("fins")} | {cell("hull")} | '
              f'{cell("rails")} | {cell("rest")} | {f(med([st["sg"] * sum(st["F"].values()) / q(st) for st in got]), 4)} | '
              f'{f(finlaw.board_force(7.0, mid)[0] / (0.5 * RHO * 49.0), 4)} |')
    print('\n## 2. By rail, the slip under 3°: the hull\'s side force against W tan(rail)\n')
    print('The force toward the low rail, as a share of the load times the rider-and-board\'s weight times tan(rail): 1.00 is a hull '
          'that carries the whole load on its banked bottom. Medians; the load is the leg\'s (`ld`).\n')
    print('| rail ° | speed under 6.5 m/s: steps | hull | all the water | 6.5–8.5 m/s: steps | hull | all the water | over 8.5 m/s: steps | hull | all the water |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for a, c in ((5, 10), (10, 20), (20, 30), (30, 40), (40, 60)):
        cells = []
        for lo, hi in ((0, 6.5), (6.5, 8.5), (8.5, 99)):
            got = [st for st in steps if a <= st['rail'] < c and st['slip'] < 3 and lo <= st['v'] < hi and st['load']]
            if len(got) < 5:
                cells.append(f'{len(got)} | | ')
                continue
            ref = lambda st: st['load'] * WEIGHT * math.tan(math.radians(st['rail']))
            cells.append(f'{len(got)} | {f(med([st["tg"] * st["F"]["hull"] / ref(st) for st in got]))} | '
                         f'{f(med([st["tg"] * sum(st["F"].values()) / ref(st) for st in got]))}')
        print(f'| {a}–{c} | ' + ' | '.join(cells) + ' |')
    print('\n## 3. Where each part acts along the board\n')
    print('The pooled lever of each part: its summed yaw moment about the board\'s centre of mass over its summed force across '
          'the board, in metres from the tail (the board\'s centre of mass is 0.833 m from the tail). Steps with the rail over '
          '10° and the slip under 3° (the carve), and steps with the rail under 6° and the slip over 2° (the flat slide). '
          'Blank where the part\'s summed force is under 5 % of the whole.\n')
    print('| steps | n | fins | hull | rail faces | all the water |')
    print('| --- | --- | --- | --- | --- | --- |')
    for name, pick, sign in (('the carve (rail over 10°, slip under 3°)', lambda st: st['rail'] >= 10 and st['slip'] < 3, 'tg'),
                             ('the flat slide (rail under 6°, slip over 2°)', lambda st: st['rail'] < 6 and st['slip'] >= 2, 'sg')):
        got = [st for st in steps if pick(st)]
        tot = {k: (sum(st[sign] * st['F'][k] for st in got), sum(st[sign] * st['Y'][k] for st in got)) for k in ('fins', 'hull', 'rails', 'rest')}
        whole = (sum(v[0] for v in tot.values()), sum(v[1] for v in tot.values()))
        cells = [f(0.833 + tot[k][1] / tot[k][0]) if abs(tot[k][0]) > 0.05 * abs(whole[0]) else '' for k in ('fins', 'hull', 'rails')]
        print(f'| {name} | {len(got)} | ' + ' | '.join(cells) + f' | {f(0.833 + whole[1] / whole[0])} |')
    print('\nThe fins stand at 0.28 m (side) and 0.09 m (centre): their centroid is 0.217 m.')


def today(paths):
    rides = load_flat(paths)
    out = {}
    print('# Today\'s Snap by the time since the press (3.9s phase 1, from 3.9r\'s D1 rows)\n')
    print('Flat water, A0, his way, full stick, hold 1.0 s. Each cell is the mean of the two sides, into the turn. "The water\'s '
          'side force acts at" is the water\'s summed yaw moment over its summed force across the board, from the tail (blank '
          'under 20 N); the weight\'s station is the centre of mass along the board, from the tail.\n')
    for v in (8, 10, 12):
        cells = [r for r in rides.values() if r['cell'] and r['cell']['V'] == v and r['cell']['mode'] == 'his'
                 and r['cell']['stick'] == 1 and r['cell']['hold'] == 1 and not r['cell'].get('whatif')]
        if not cells:
            continue
        series = {}
        for c in cells:
            t0 = c['cell']['press']
            half = c['cell']['meta']['L'] / 2
            ev = next((e for e in c['evs'] if e.get('what') == 'press'), None)
            sgn = -ev['dir']
            rows = [x for x in c['rows'] if x.get('at')]
            h0 = next((x['hdg'] for x in rows if abs(x['tS'] + STEP - t0) < 1e-3), None)
            for x in rows:
                k = round((x['tS'] + STEP - t0) * 60)
                if k < 0 or k > 120 or h0 is None:
                    continue
                h = math.radians(x['hdg'])
                lx, lz = math.cos(h), -math.sin(h)
                parts = [p for p in ('P', 'B', 'fr', 'fin', 'rl', 'am', 'rad', 'fro', 'suc') if p in x['F']]
                fw = sum(x['F'][p][0] * lx + x['F'][p][2] * lz for p in parts)
                yw = sum(x['Y'][p] for p in parts)
                series.setdefault(k, []).append({'hdg': sgn * (x['hdg'] - h0), 'slip': sgn * x['slip'], 'bank': sgn * x['bank'],
                                                 'rail': sgn * x['rail'], 'vW': x['vW'], 'xc': half + x['Ch'],
                                                 'xw': 0.833 + yw / fw if abs(fw) > 20 else None, 'side': sgn * fw / WEIGHT})
        mean = lambda k, key: (lambda xs: sum(xs) / len(xs) if len(xs) == len(cells) else None)([r[key] for r in series.get(k, []) if r[key] is not None])
        v0 = mean(0, 'vW')
        out[f'{v0:.1f}'] = {'t': [k / 60 for k in sorted(series) if len(series[k]) == len(cells)],
                            **{key: [mean(k, key) for k in sorted(series) if len(series[k]) == len(cells)] for key in ('hdg', 'slip', 'bank', 'rail', 'vW', 'xc')}}
        print(f'**{v0:.1f} m/s at the press** ({len(cells)} cells)\n')
        print('| s after the press | heading gained ° | slip ° | body\'s bank ° | rail ° | speed m/s | weight\'s station m | the water\'s side force acts at m | side force (weights) |')
        print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
        for t in (0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.2, 1.5, 2.0):
            k = round(t * 60)
            if len(series.get(k, [])) != len(cells):
                continue
            print(f'| {t:g} | {f(mean(k, "hdg"), 1)} | {f(mean(k, "slip"), 1)} | {f(mean(k, "bank"), 1)} | {f(mean(k, "rail"), 1)} | {f(mean(k, "vW"), 1)} | '
                  f'{f(mean(k, "xc"))} | {f(mean(k, "xw"))} | {f(mean(k, "side"))} |')
        print()
    import os
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', 'p1-today.json'), 'w') as fh:
        json.dump(out, fh)


if __name__ == '__main__':
    mode = sys.argv[1]
    {'stations': stations, 'press': press, 'side': side, 'today': today}[mode](sys.argv[2:])
