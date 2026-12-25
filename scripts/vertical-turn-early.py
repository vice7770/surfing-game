"""Dev only (order 19, second part): reads the counts of `vertical-turn-early.ts` (`full: true`).
   python3 scripts/vertical-turn-early.py <out.json> <count.jsonl>...
Prints and keeps: every way and row; the rides by the nose they really had; what the stick adds, each ride beside the same start without it; which limit comes first."""
import json, sys
from collections import Counter, defaultdict

out, files = sys.argv[1], sys.argv[2:]
rides = [json.loads(line) for f in files for line in open(f)]
gone = [o for o in rides if 'never' not in o]
three = lambda x, d=0: [round(sorted(x)[int((len(x) - 1) * p)], d) for p in (.1, .5, .9)] if x else None
at = lambda o, t: next((k for k in o['ticks'] if abs(k['t'] - t) < .009), None)
# `more`: 0 room to the edge of the sole, 1 grip left, 2 knees left, 6 lean, 7 lean asked, 9 twist deg, 10 twist N m, 14 turning, 17 the press, 18 to 21 depth of middle, hips, chest, head, 22 the inside hand; + is to the inside.
LIMITS = {'the edge of the sole': lambda k: k['more'][0] <= .005, 'grip': lambda k: k['more'][1] <= .02, "the hips' twist": lambda k: abs(k['more'][9]) >= 48 or abs(k['more'][10]) >= 99, 'knees': lambda k: k['more'][2] <= .02, 'feet light': lambda k: k['row'][2] < .05, 'body in the water': lambda k: max(k['more'][18:22]) > 0}


def turned(o, t):
    """How far the board has turned about its own upright to the inside t s after the stick, deg; none once the ride is over."""
    k = [x for x in o['ticks'] if 0 < x['t'] <= t + 1e-4]
    return sum(x['more'][14] for x in k) / 60 if k and k[-1]['t'] >= t - .02 else None


def rows():
    groups = defaultdict(list)
    for o in rides: groups[o['name'], o['q'], o['late'], o['eye']].append(o)
    for (name, q, late, eye), v in groups.items():
        w = [o for o in v if 'never' not in o]
        yield dict(way=name, spread=q, late=late, eye=eye, starts=len(v), stick_never=len(v) - len(w), round110=sum(o['r8'] >= 110 for o in w), up2s=sum(o['up'] for o in w), both=sum(o['r8'] >= 110 and o['up'] for o in w), nose=three([o['nose0'] for o in w]), high=three([o['high0'] for o in w], 2), load=three([o['load0'] for o in w], 2),
                   round_03=three([o['r3'] for o in w]), round_05=three([o['r5'] for o in w]), round_08=three([o['r8'] for o in w]), most=max([o['r8'] for o in w], default=None), up_s=three([o['alive'] for o in w], 2), over_the_crest=sum(o['crest'] is not None for o in w))


def by_nose():
    for near in (True, False):
        for low, top in ((20, 28), (30, 40), (45, 50)):
            for side in (1, -1):
                for way in ('plain', 'X', 'no stick'):
                    v = [o for o in gone if low <= o['nose0'] <= top and o['side'] == side and o['name'].endswith(way) and ('any' not in o['band']) == near and o['high0'] >= .45 and o['late'] in (0, .05, -.05)]
                    if not v: continue
                    pairs = [(a['row'][5], b['row'][5]) for a, b in ((at(o, 0), at(o, .5)) for o in v) if a and b]
                    yield dict(within_8m=near, nose=[low, top], side=side, way=way, rides=len(v), round=[three([o[k] for o in v]) for k in ('r3', 'r5', 'r8')], most=max(o['r8'] for o in v), turned=[three([x for x in (turned(o, t) for o in v) if x is not None]) for t in (.3, .5, .8)], speed=three([at(o, 0)['row'][5] for o in v if at(o, 0)], 1),
                               speed_then_half_a_second_later=[three([p[i] for p in pairs], 1) for i in (0, 1)], up_half_s=len(pairs), up2s=sum(o['up'] for o in v), over_the_crest=[sum(o['crest'] is not None for o in v), three([o['t'] + o['crest'] for o in v if o['crest'] is not None], 2)])


def stick():
    key = {(o['name'], o['q'], o['late'], o['start']): o for o in gone if not o['eye']}
    groups = defaultdict(list)
    for (name, q, late, i), o in key.items():
        other = key.get((name.replace('plain', 'no stick'), q, late, i))
        if name.endswith('plain') and other: groups[name, late].append((o, other))
    for (name, late), v in groups.items():
        row = dict(way=name, late=late)
        for t in (.1, .2, .3, .4, .5, .6, .8):
            d = [a - b for a, b in ((turned(o, t), turned(p, t)) for o, p in v) if a is not None and b is not None]
            lean = [a['more'][6] - b['more'][6] for a, b in ((at(o, t), at(p, t)) for o, p in v) if a and b]
            if len(d) >= 5: row[str(t)] = dict(pairs=len(d), turned=three(d), lean=three(lean))
        yield row


def first():
    for side in (1, -1):
        for band in ('low', 'mid', 'high', 'low-any', 'mid-any', 'high-any'):
            v = [[k for k in o['ticks'] if k['t'] >= 0] for o in gone if o['side'] == side and o['band'] == band and 'no stick' not in o['name'] and not o['late'] and not o['eye']]
            v = [k for k in v if k]
            if not v: continue
            count, when, lean, clear, turns = Counter(), defaultdict(list), [], [], []
            for k in v:
                hit = {a: next((x['t'] for x in k if f(x)), None) for a, f in LIMITS.items()}; hit = {a: x for a, x in hit.items() if x is not None}
                count[min(hit, key=hit.get) if hit else 'none of them'] += 1
                for a, x in hit.items(): when[a].append(x)
                if 'feet light' in hit: lean.append(next(x['more'][6:8] for x in k if x['t'] >= hit['feet light']))
                clear.append(-max(max(x['more'][18:22]) for x in k)); turns += [x['t'] for x in k if x['t'] > .05 and x['more'][14] > 20][:1]
            yield dict(side=side, band=band, rides=len(v), first=dict(count.most_common()), ever={a: [len(x), three(x, 2)] for a, x in when.items()}, lean_when_light=three([x[0] for x in lean]), asked_then=three([x[1] for x in lean]), turns_in_over_20_deg_s=[len(turns), three(turns, 2)], body_clear_at_least=three(clear, 2))


kept = dict(rides=len(rides), stick_never=len(rides) - len(gone), most=max(o['r8'] for o in gone), both=sum(o['r8'] >= 110 and o['up'] for o in gone), press_cm={('within 8 m' if near else 'any') + f', side {side}': three([100 * max(abs(k['more'][17]) for k in o['ticks'] if k['t'] >= 0) for o in gone if o['name'].endswith('X') and o['side'] == side and ('any' not in o['band']) == near and any(k['t'] >= 0 for k in o['ticks'])], 1) for near in (True, False) for side in (1, -1)},
            by_nose=list(by_nose()), stick_adds=list(stick()), first_limit=list(first()), rows=list(rows()))
json.dump(kept, open(out, 'w'), separators=(',', ':'))
for name, part in kept.items():
    print(name if isinstance(part, list) else f'{name}: {part}')
    for row in part if isinstance(part, list) else []: print('  ', json.dumps(row))
