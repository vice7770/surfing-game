"""3.9k part 7: part 5's reader, plus each climb's `ur` (the switch's read-out at the join) and `how` (`over`: begun
with the chest over the deck; `wait`: after the wait, today's climb; absent with the switch off).

3.9k part 5: every climb of a run, one line each (flat H1 falls or Canyon H2 tails with CLIMB_DIAG=on).

usage: python3 -I climbs.py [--json out.json] <label>=<file.jsonl> ...

Per fall: the summary row's times (s from the fall), then per climb
  join    s from the fall the body joins the board; hold: s from the grab to the join
  x y z   the body's centre in the board's frame at the join, m (x across, 0 the stringer; y up off the board's centre; z to the nose)
  tw      the deck's roll toward the swimmer at the join, degrees (+ the rail on the swimmer's side is down), from the world's level
  twW     the same from the water's level under the board (A1's rw); lvW: the deck's angle from the water's level; ws: the water's slope
  rate    the roll rate toward the swimmer at the join, degrees/s
  .375 .55 lie   the roll toward the swimmer at those shares of the climb and at the lie (from the world's level; past 90 when the deck's normal points down)
  max     the largest roll toward the swimmer, and (min) away, from the join to 2 s after the lie or the release
  depth   the board's centre under the water's surface at the join, m (+ under); uw: the swimmer's head under water at the join
  upMin   the lowest vertical part of the deck's normal from the join to 2 s after the lie (1 level, 0 on edge, -1 upside down)
  lwMin   the same against the water's surface normal
  byMin   the least share of the body's weight the water carries over the climb
  out     held, or the release: cause/test/limit and s after the lie; CAPSIZE when upMin < 0.5
Then the lies: each lie's time and whether it held 2 s; the first lie that held.
"""
import json
import math
import sys

WINDOW = 2.0


def toward(sign, roll, up):
    """The roll toward the swimmer, degrees; past 90 when the deck's normal points down."""
    if roll is None:
        return None
    a = roll if up is None or up >= 0 else math.copysign(180 - abs(roll), roll)
    return sign * a


def fmt(v, n=0, plus=True):
    if v is None:
        return '   -'
    return f'{v:+.{n}f}' if plus else f'{v:.{n}f}'


def read(path):
    rows = [json.loads(line) for line in open(path)]
    falls = {}
    for r in rows:
        k = r.get('kind')
        if k not in ('cd', 'cj', 'cs', 'fwx', 'swx'):
            continue
        key = r['seg'] if 'seg' in r else f"{r.get('script')}/w{r.get('wave')}"
        falls.setdefault(key, {'cd': [], 'cj': [], 'cs': [], 'x': None})
        if k in ('fwx', 'swx'):
            falls[key]['x'] = r
        else:
            falls[key][k].append(r)
    return falls


def analyse(fall):
    x = fall['x'] or {}
    t0 = x.get('tSep') or 0
    cd, cs = fall['cd'], fall['cs']
    climbs = []
    last = {'joins': 0, 'fallbacks': 0}
    for j in fall['cj']:
        tj, pre = j['t'], j['pre']
        sign = -math.copysign(1, pre['sc'][0])
        nxt = [c['t'] for c in fall['cj'] if c['t'] > tj]
        rel = [c for c in cs if c['t'] > tj and (not nxt or c['t'] <= nxt[0])]
        on = [r for r in cd if r.get('at') == 1 and tj - 1e-6 <= r['t'] and (not rel or r['t'] <= rel[0]['t'] + 1e-6) and (not nxt or r['t'] < nxt[0])]
        lie = [r for r in on if r.get('cl') == 0]
        t_lie = lie[0]['t'] if lie else None
        end = (t_lie if t_lie is not None else tj + 1.2) + WINDOW
        win = [r for r in on if r['t'] <= end + 1e-6]

        def at(share):
            c = [r for r in on if r.get('cl') == 1 and r.get('ps') is not None and r['ps'] >= share]
            return toward(sign, c[0]['rol'], c[0]['up']) if c else None
        fell = rel[0] if rel and t_lie is not None and rel[0]['t'] - t_lie <= WINDOW + 1e-6 else (rel[0] if rel and t_lie is None else None)
        up_min = min((r['up'] for r in win), default=None)
        rolls = [toward(sign, r['rol'], r['up']) for r in win]
        lw_min = min((r['lw'] for r in win if r.get('lw') is not None), default=None)
        climbs.append({
            'n': j['n'], 'join': round(tj - t0, 3), 'hold': None if x.get('grab') is None or j['n'] > 1 else round(tj - t0 - x['grab'], 3),
            'x': pre['sc'][0], 'y': pre['sc'][1], 'z': pre['sc'][2],
            'tw': toward(sign, pre['rol'], pre['up']), 'twW': None if pre.get('rw') is None else sign * pre['rw'],
            'lvW': None if pre.get('lw') is None else math.degrees(math.acos(max(-1, min(1, pre['lw'])))), 'ws': pre.get('ws'),
            'up0': pre['up'], 'rate': sign * pre['wr'], 'pit': pre['pit'], 'reel': pre.get('le'), 'spin': pre.get('spin'),
            'depth': None if pre.get('eta') is None else round(pre['eta'] - pre['y'], 3), 'uw': pre.get('uw'), 'chestX': pre['ch'][0], 'rel': pre.get('rv'),
            'rMax': max(rolls, default=None), 'rMin': min(rolls, default=None),
            'r375': at(0.375), 'r55': at(0.55), 'rLie': toward(sign, lie[0]['rol'], lie[0]['up']) if lie else None,
            'lie': None if t_lie is None else round(t_lie - t0, 3), 'upMin': up_min, 'lwMin': lw_min,
            'byMin': min((r['by'] for r in on if r.get('cl') == 1 and r.get('by') is not None), default=None),
            'capsize': up_min is not None and up_min < 0.5,
            'release': None if fell is None else {'cause': fell['cause'], 'test': fell['ft'], 'limit': fell['lim'], 'sinceLie': fell.get('sinceLie'), 'up': fell.get('up'), 't': round(fell['t'] - t0, 3)},
            'ur': pre.get('ur'),
            'how': None if not pre.get('ur') else ('over' if pre['ur']['joins'] > last['joins'] else 'wait' if pre['ur']['fallbacks'] > last['fallbacks'] else 'duck'),
            'laterRelease': None if not rel or fell is not None else {'cause': rel[0]['cause'], 'test': rel[0]['ft'], 'limit': rel[0]['lim'], 't': round(rel[0]['t'] - t0, 3), 'sinceLie': rel[0].get('sinceLie')},
        })
        if pre.get('ur'):
            last = pre['ur']
    lies = [(c['lie'], c['release'] is None) for c in climbs if c['lie'] is not None]
    held = [t for t, ok in lies if ok]
    return {'summary': {k: v for k, v in x.items() if k not in ('kind', 'seg', 'script', 'wave')}, 'climbs': climbs,
            'firstLie': lies[0][0] if lies else None, 'lieHeld': held[0] if held else None,
            'reFalls2s': sum(1 for c in climbs if c['release'] is not None and c['lie'] is not None),
            'capsizes': sum(1 for c in climbs if c['capsize'])}


def main():
    args = sys.argv[1:]
    out = None
    if args and args[0] == '--json':
        out = args[1]
        args = args[2:]
    result = {}
    for arg in args:
        label, path = arg.split('=', 1)
        print(f'## {label}')
        result[label] = {}
        for key, fall in read(path).items():
            a = analyse(fall)
            result[label][key] = a
            s = a['summary']
            if not a['climbs']:
                print(f"  {key:22s} no climb (grab {s.get('grab')}, rescue {s.get('rescue')}, out {s.get('out')}, snapped {s.get('snapped')})")
                continue
            print(f"  {key:22s} cause {s.get('cause')}, grab {s.get('grab')}, first lie {a['firstLie']}, lie that held {a['lieHeld']}, re-falls within 2 s {a['reFalls2s']}, capsizes {a['capsizes']}, "
                  f"snapped {s.get('snapped')}, rescue {s.get('rescue')}, out {s.get('out')}")
            for c in a['climbs']:
                rel = c['release']
                tail = 'held' if rel is None else f"OFF {rel['cause']}/{rel['test']}/{rel['limit']} {fmt(rel['sinceLie'], 2, False)} s after the lie"
                if rel is None and c['laterRelease']:
                    tail += f" (off later, {c['laterRelease']['cause']}/{c['laterRelease']['test']}/{c['laterRelease']['limit']} at {c['laterRelease']['t']})"
                if c['capsize']:
                    tail += ' CAPSIZE'
                print(f"      n{c['n']} join {c['join']:6.3f} hold {fmt(c['hold'], 2, False):>5} | x {c['x']:+.2f} y {c['y']:+.2f} z {c['z']:+.2f} | tw {fmt(c['tw'])} twW {fmt(c['twW'])} lvW {fmt(c['lvW'], 0, False)} ws {fmt(c['ws'], 0, False)} "
                      f"rate {fmt(c['rate'])} pit {fmt(c['pit'])} depth {fmt(c['depth'], 2)} uw {c['uw']} | .375 {fmt(c['r375'])} .55 {fmt(c['r55'])} lie {fmt(c['rLie'])} max {fmt(c['rMax'])} min {fmt(c['rMin'])} | upMin {fmt(c['upMin'], 2)} lwMin {fmt(c['lwMin'], 2)} byMin {fmt(c['byMin'], 2, False)} | {tail}")
    if out:
        json.dump(result, open(out, 'w'), indent=1)


main()
