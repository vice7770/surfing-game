"""Amendments 2 and 3's table: the pump between Crouch and Compress beside the tall pump and no input, on the same waves.
usage: python3 -I tools/crouch.py <full run's folder>      reads <folder>/C and D/s*.jsonl (and A's, for K6); writes crouch.md, crouch.jsonl"""
import importlib.util
import json
import os
import sys

spec = importlib.util.spec_from_file_location('score', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'score.py'))
S = importlib.util.module_from_spec(spec)
spec.loader.exec_module(S)
NEVER, med, show = S.NEVER, S.med, S.show
P, CROUCH, COMPRESS = 1.05, 0.195, 0.30
MID = (CROUCH + COMPRESS) / 2


def way(ride, at, until, sign):
    """The time to 90 % of the fold's change from `at` to its furthest by `until` (sign +1: folding), and that furthest depth."""
    rows = ride.span(at, until)
    if not rows or rows[-1]['t'] < until - 0.05:
        return NEVER, None
    d0 = rows[0]['dp']
    far = max(rows, key=lambda r: sign * r['dp'])['dp']
    if sign * (far - d0) < 0.02:
        return NEVER, far
    return next(r['t'] for r in rows if sign * (r['dp'] - d0 - 0.9 * (far - d0)) >= 0) - at, far


def less(a, b):
    return None if a is None or b is None else a - b


def pump(ride, up_line):
    o = {k: [] for k in ('rise', 'high', 'fold', 'deep', 'both', 'turn_up', 'turn_down', 'first_up', 'first_down', 'nose_up', 'furthest', 'climb', 'gain', 'quick')}
    for t in (1.0, 1.0 + P):
        c = t + 0.6
        for (k, d), v in zip((('rise', 'high'), ('fold', 'deep')), (way(ride, t, c, -1), way(ride, c, t + P, 1))):
            o[k].append(v[0])
            o[d].append(v[1])
        a, b = ride.at(c, 'dp'), ride.at(t + P, 'dp')
        o['both'].append(int(a is not None and b is not None and a <= up_line and b >= MID))
        clock = [r['rk'] for r in ride.span(c, c + 0.1) if r.get('rk') is not None]
        o['quick'].append(int(bool(clock) and max(clock) >= 0 and not any(r.get('rk', -1) >= 0 for r in ride.span(c - 0.05, c - 0.02))))
        o['turn_up'].append(ride.turned(t, c, 1))
        o['turn_down'].append(ride.turned(c, t + P, -1))
        o['first_up'].append(ride.first_turn(t, 1, t + P))
        o['first_down'].append(ride.first_turn(c, -1, c + P))
        o['nose_up'].append(ride.passes(t, t + P, lambda r: r['H'] >= S.UP))
        o['furthest'].append(max([r['H'] for r in ride.span(t, t + P)], default=None))
        o['climb'].append(ride.climb(t, t + P) if ride.at(t + P, 'ff') is not None else 0.0)
        o['gain'].append(less(ride.at(t + P, 'vW'), ride.at(t, 'vW')))
    return o


ROWS = [
    ('rise', 's', 'R2 let go to risen', '0.2 to 0.3 s'), ('fold', 's', 'R2 pressed to folded', '0.2 to 0.4 s'),
    ('high', 'm', 'the legs\' fold at the top of the pump (0 standing, 0.195 Crouch, 0.30 Compress)', 'tall'), ('deep', 'm', 'the legs\' fold at the bottom of it', 'low'),
    ('first_up', 's', 'stick toward the wave to the board turning', 'under 0.4 s'), ('first_down', 's', 'stick toward the beach to the board turning', 'under 0.4 s'),
    ('turn_up', '°', 'the board\'s turn up in 0.6 s (minus: the other way)', 'down to up, not in degrees'), ('turn_down', '°', 'the board\'s turn down in 0.45 s (minus: the other way)', 'up to down, not in degrees'),
    ('nose_up', 's', 'stick to the nose pointing up the face', '0.4 s'), ('furthest', '°', 'the furthest it points (90 is along the wave)', 'past 90'),
    ('climb', 'of the face', 'how far the feet climb', '0.45, then 0.18 of the face'), ('gain', 'km/h', 'speed gained over a cycle', 'not readable'),
]


def words(v, unit):
    if v is None or v == NEVER:
        return show(v, unit)
    return f'{3.6 * v:+.1f} km/h' if unit == 'km/h' else show(v, unit)


def main():
    folder = sys.argv[1]
    _, rides, runs = S.load(f'{folder}/C')
    made = {k: S.Ride(v['rows'], v['end']) for k, v in rides.items() if 'end' in v and v['rows']}
    _, other, _ = S.load(f'{folder}/D')
    made.update({(k[0].replace('pumpcrouch', 'slow'), *k[1:]): S.Ride(v['rows'], v['end']) for k, v in other.items() if 'end' in v and v['rows']})
    md = ['# The pump between Crouch and Compress, beside the tall pump', '',
          f"Seeds {', '.join(str(r['seed']) for r in runs)}, {runs[0]['periods']} wave periods each, Big on the Canyon, the full run's waves. The address is the owner's of 2026-12-15, 18:50 UTC: `deepen=on` out, so L2 is the 0.195 m Crouch, and `bothHeld=deeper` in, so Compress's own pieces run with both held. Medians over both cycles of every ride that was up at the first input.", '',
          'The quicker turn back (`reverseDip`) starts only if R2 is already down on the step the stick crosses. Both pumps press R2 on the same step as the stick goes toward the beach, not before and not after. The row "the quicker turn back started" says how often that was enough. The last crouch column is the same pump without `bothHeld`, where it cannot start.', '',
          'The crouch pump does not rise to tall, by the owner\'s choice, so the clip\'s tall body is not a line it is held to. The two pumps are not ranked.', '']
    out = open(f'{folder}/crouch.jsonl', 'w')
    for tail, start in (('', 'From the usual stand, pointing at the beach'), ('50', 'Already riding along the wave')):
        got, fell = {}, {}
        for name, line in (('pump', CROUCH / 2), ('pumpcrouch', MID), ('slow', MID), ('straight', CROUCH / 2)):
            got[name], fell[name] = {}, {}
            for (mv, seed, w), ride in sorted(made.items()):
                if mv != name + tail or (ride.fell is not None and ride.fell <= 1.0) or not ride.span(1.0, 1.1):
                    continue
                o = pump(ride, line)
                f = ride.fall(1.0 + 2 * P + S.AFTER)
                o.update(res=min([r['res'] for r in ride.span(1.0, 1.0 + 2 * P + S.AFTER) if r.get('res') is not None], default=None), v0=ride.at(1.0, 'vW'), v1=ride.at(1.0 + 2 * P, 'vW'))
                got[name][(seed, w)] = o
                fell[name][(seed, w)] = ride.why() if f else None
                clean = {k: [None if x == NEVER else x if x is None else round(x, 4) for x in v] if isinstance(v, list) else v for k, v in o.items()}
                out.write(json.dumps(dict(move=name + tail, seed=seed, wave=w, fell=ride.fell if f else None, why=fell[name][(seed, w)], **clean)) + '\n')
        names = ['pump', 'pumpcrouch', 'slow', 'straight']
        md += [f'## {start}', '', '| | Clip 43 | Tall pump | Crouch pump | Crouch less tall, ride by ride | Crouch pump without the quicker turn back | No input |', '|' + ' --- |' * 7]
        for key, unit, what, real in ROWS:
            cells = [words(med([x for o in got[n].values() for x in o[key]]), unit) if n != 'straight' or key in ('furthest', 'climb', 'gain') else '-' for n in names]
            d = [b - a for k in sorted(got['pump'].keys() & got['pumpcrouch'].keys()) for a, b in zip(got['pump'][k][key], got['pumpcrouch'][k][key]) if a is not None and b is not None and NEVER not in (a, b)]
            diff = '-' if not d else (f'{3.6 * med(d):+.1f} km/h' if unit == 'km/h' else f'{med(d):+.2f} {unit}' if unit in ('s', 'm', 'of the face') else f'{med(d):+.0f}{unit}') + f' ({len(d)})'
            md.append(f'| {what} | {real} | {cells[0]} | {cells[1]} | {diff} | {cells[2]} | {cells[3]} |')
        both = [f"{sum(x for o in got[n].values() for x in o['both'])} of {2 * len(got[n])}" for n in names[:3]]
        md.append(f'| pumps that reached both of their stances | tall, then low: 2 of 2 | {both[0]} | {both[1]} (Crouch, then Compress) | - | {both[2]} | - |')
        quick = [f"{sum(x for o in got[n].values() for x in o['quick'])} of {2 * len(got[n])}" for n in names[:3]]
        md.append(f'| the quicker turn back started | - | {quick[0]} | {quick[1]} | - | {quick[2]} | - |')
        kmh = lambda n, k: f"{3.6 * (med([o[k] for o in got[n].values()]) or 0):.0f}"
        md.append('| speed at the first input, and after both pumps | not readable | ' + ' | '.join(f"{kmh(n, 'v0')} to {kmh(n, 'v1')} km/h" for n in names[:2]) + f" | - | {kmh('slow', 'v0')} to {kmh('slow', 'v1')} km/h | {kmh('straight', 'v0')} to {kmh('straight', 'v1')} km/h |")
        md.append('| lowest balance reserve (median) | - | ' + ' | '.join(f"{med([o['res'] for o in got[n].values()]):.2f}" for n in names[:2]) + f" | - | {med([o['res'] for o in got['slow'].values()]):.2f} | {med([o['res'] for o in got['straight'].values()]):.2f} |")
        falls = {n: {k for k, v in fell[n].items() if v} for n in names}
        tally = lambda n: f'{len(falls[n])} of {len(fell[n])}: {S.tally([dict(why=v) for v in fell[n].values()])}'
        md.append(f"| falls, to 2 s after | none | {tally('pump')} | {tally('pumpcrouch')} | only the tall one falls {len(falls['pump'] - falls['pumpcrouch'])}, only the crouch one {len(falls['pumpcrouch'] - falls['pump'])} | {tally('slow')} (only with the quicker turn back {len(falls['pumpcrouch'] - falls['slow'])}, only without {len(falls['slow'] - falls['pumpcrouch'])}) | {tally('straight')} |")
        md.append('')
    same = rows = 0
    for path in sorted(os.listdir(f'{folder}/C')):
        mine = {}
        for line in open(f'{folder}/C/{path}'):
            d = json.loads(line)
            if d['k'] in ('m', 'ride'):
                mine[(d['k'], d['m'], d['w'], d.get('t'))] = d
        for line in open(f'{folder}/A/{path}'):
            d = json.loads(line)
            if d['k'] in ('m', 'ride') and d['m'] in ('pump', 'pump50', 'straight', 'straight50'):
                q = mine.get((d['k'], d['m'], d['w'], d.get('t')))
                rows += 1
                same += q is not None and all(q.get(k) == v for k, v in d.items())
    md += [f"K6 {'holds' if rows and same == rows else 'FAILS'}: the tall pump and the rides with no input, in the owner's address of 18:50 UTC and in the full run's, {same} of {rows} rows equal.", '']
    open(f'{folder}/crouch.md', 'w').write('\n'.join(md))
    print('\n'.join(md))


main()
