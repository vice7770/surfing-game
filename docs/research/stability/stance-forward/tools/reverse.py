"""3.8o: the reversal read (REGISTRATION.md §3 and §4): the response times after the stick reverses, the heading the new
way, the falls, and the ledgers over the reversal's windows.

usage: python3 -I reverse.py <variant folder> [<3.8l comparator folder>]    (e.g. runs/b2/braced  ../38l/runs/b2/braced)
       env GROUP=big (default), SEEDS=1,2,3, SECTION=times,ledger,release (default all)

Signs: every quantity is read **toward the new turn** (+ the new way, − the old way). s1 = +1 for a left-first ride
(`:rev`), −1 for a right-first one (`:revR`); s_new = −s1. The rider's signs (+ toward the board's +x, its left: `ask`,
`bank`, `bankRate`, `roll`, `rail`, `kLean`, `rBank`, `pBank`), the world yaw rate and heading (+ the nose toward +x,
the left: `yaw`, `hdg`, `crs`), the yaw ledger (+ turning the nose left), the bank ledger (+ toward the board's +x) and the
balance's twist and ankle commands in the model's sign (`kSent`, `kRaw`, `uA`, `uT`: + for a left turn, measured on
3.8l's turns) are multiplied by s_new; the roll ledger (+ about the board's +z, lifting the +x rail) by s1.

The reversal instant: t_rev is the tS of the last frame whose stick (`f.st`) is still the first turn's; the first frame
after it carries the reversed stick. Every time is tS − t_rev. An event is the first frame at or after t_rev whose
condition holds; 0 means it already held at t_rev; a ride that falls or ends first is "not reached" (counted, never
put in the median).
"""
import math
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ride import load  # noqa: E402

STEP = 1 / 60
STANCES = (('none', 'tall'), ('compress', 'Compress'), ('crouch', 'Crouch'), ('hisway', 'his way'))
WINDOWS = (('pre', -0.25, 0.0), ('A', 0.0, 0.1), ('B', 0.1, 0.25), ('C', 0.25, 0.5), ('D', 0.5, 1.0))
FALL_GUARD = 0.25


def wrap(d):
    return (d + 180) % 360 - 180


def first_side(script):
    """+1 for the left-first reversal, −1 for the right-first; None for anything else."""
    if script.endswith(':revR'):
        return -1
    if script.endswith(':rev'):
        return 1
    return None


def stance_of(script):
    return script.split(':')[0]


def ordered(ride):
    return [ride.frames[k] for k in sorted(ride.frames)]


def reversal_at(frames, s1):
    """t_rev: the tS of the last frame with the first turn's stick before the first frame with the reversed stick."""
    prev = None
    for f in frames:
        stick = f.get('st', 0) or 0
        if prev is not None and stick == -s1 and (prev.get('st', 0) or 0) == s1:
            return prev['tS']
        prev = f
    return None


def get(f, key, idx=None):
    v = f.get(key)
    if idx is not None and isinstance(v, list):
        v = v[idx] if len(v) > idx else None
    return v if isinstance(v, (int, float)) and not isinstance(v, bool) else None


# The events (REGISTRATION.md §3.2): name, field, index, test on the new-way value.
EVENTS = (
    ('ask 0', 'ask', None, lambda x: x >= 0),
    ('kLean 0', 'kLean', None, lambda x: x >= 0),
    ('twist cmd 0', 'kSent', 1, lambda x: x >= 0),
    ('bank rate +', 'bankRate', None, lambda x: x > 0),
    ('bank 0', 'bank', None, lambda x: x >= 0),
    ('rail 0', 'rail', None, lambda x: x >= 0),
    ('roll 0', 'roll', None, lambda x: x >= 0),
    ('yaw rate 0', 'yaw', None, lambda x: x >= 0),
    ('yaw rate 10', 'yaw', None, lambda x: x >= 10),
    ('yaw rate 20', 'yaw', None, lambda x: x >= 20),
)


def event_time(frames, t_rev, s_new, key, idx, test, end=None):
    """The first frame at or after t_rev (standing, before `end`) whose new-way value passes; None if not reached."""
    for f in frames:
        if f['tS'] < t_rev - 1e-9:
            continue
        if end is not None and f['tS'] > end + 1e-9:
            return None
        v = get(f, key, idx)
        if v is None:
            continue
        if test(v * s_new):
            return round(f['tS'] - t_rev, 4)
    return None


def at_time(frames_by_tick, t):
    return frames_by_tick.get(round(t * 60))


def heading_change(ride, t_rev, s_new, dt, key='hdg'):
    a = at_time(ride.frames, t_rev)
    b = at_time(ride.frames, t_rev + dt)
    if a is None or b is None or get(a, key) is None or get(b, key) is None:
        return None
    if 'res' not in b and key == 'hdg':
        return None
    return wrap(b[key] - a[key]) * s_new


def old_way_extra(frames, t_rev, s_new, key, span):
    """The furthest the quantity goes the old way after t_rev, within span s, less its value at t_rev (≤ 0), new-way sign."""
    base = None
    low = None
    for f in frames:
        if f['tS'] < t_rev - 1e-9 or f['tS'] > t_rev + span + 1e-9:
            continue
        v = get(f, key)
        if v is None:
            continue
        v *= s_new
        if base is None:
            base = v
        low = v if low is None else min(low, v)
    return None if base is None else low - base


def med(xs):
    return st.median(xs) if xs else float('nan')


def q(xs):
    if len(xs) < 4:
        return ''
    s = sorted(xs)
    return f' [{s[len(s) // 4]:.2f}, {s[(3 * len(s)) // 4]:.2f}]'


def censored_median(times, n):
    """The median with the not-reached rides counted as later than any reached one (defined if more than half reached)."""
    if n == 0 or len(times) * 2 <= n:
        return None
    s = sorted(times) + [math.inf] * (n - len(times))
    return st.median(s) if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2


def rides_of(folder, group, seeds):
    return load(folder, group, seeds, keep=lambda s: first_side(s) is not None)


def per_ride(ride, turn_for):
    s1 = first_side(ride.script)
    s_new = -s1
    frames = ordered(ride)
    t_rev = reversal_at(frames, s1)
    lab = ride.label or {}
    out = {'id': ride.id, 'stance': stance_of(ride.script), 's1': s1, 't_rev': t_rev, 'label': lab}
    fell = lab.get('fell')
    t_ph = t_rev if t_rev is not None else 1 + turn_for - STEP
    out['phase'] = None if not lab.get('stood') else ('lasts' if lab.get('lasts') else 'cut' if not fell else
                                                      'before' if lab['fellAt'] <= t_ph + 1e-9 else
                                                      'during' if lab['fellAt'] < t_ph + STEP + turn_for - 1e-9 else 'after')
    if t_rev is None:
        return out
    standing = [f for f in frames if 'res' in f]
    for name, key, idx, test in EVENTS:
        out[name] = event_time(standing, t_rev, s_new, key, idx, test)
    # The hips' command at its limit the new way (within 0.5 N·m of `kLimT`), and the share of A–C at either limit.
    out['twist at new limit'] = None
    for f in standing:
        if f['tS'] < t_rev - 1e-9:
            continue
        u, lim = get(f, 'kSent', 1), get(f, 'kLimT')
        if u is not None and lim is not None and u * s_new >= lim - 0.5:
            out['twist at new limit'] = round(f['tS'] - t_rev, 4)
            break
    for dt in (0.25, 0.5, 1.0):
        out[f'H{dt}'] = heading_change(ride, t_rev, s_new, dt)
        out[f'C{dt}'] = heading_change(ride, t_rev, s_new, dt, 'crs')
    out['rail old extra'] = old_way_extra(standing, t_rev, s_new, 'rail', 0.5)
    out['bank old extra'] = old_way_extra(standing, t_rev, s_new, 'bank', 0.5)
    out['H old extra'] = None
    a = at_time(ride.frames, t_rev)
    if a is not None and get(a, 'hdg') is not None:
        low = 0.0
        for f in standing:
            if t_rev - 1e-9 <= f['tS'] <= t_rev + 1.0 + 1e-9 and get(f, 'hdg') is not None:
                low = min(low, wrap(f['hdg'] - a['hdg']) * s_new)
        out['H old extra'] = low
    for key in ('vS', 'yaw', 'rail', 'bank', 'ask'):
        v = get(a, key) if a else None
        out[f'{key}@rev'] = None if v is None else v if key == 'vS' else v * s_new
    return out


def window_means(ride, t_rev, s1, keys):
    """{window: {key: mean}} over the standing frames, toward the new turn, frames within FALL_GUARD of a fall left out."""
    s_new = -s1
    lab = ride.label or {}
    fall = lab.get('fellAt') if lab.get('fell') else None
    out = {}
    for wname, a, b in WINDOWS:
        frames = [f for f in ride.frames.values() if 'res' in f and t_rev + a - 1e-9 <= f['tS'] - STEP * 0 < t_rev + b - 1e-9
                  and (fall is None or f['tS'] < fall - FALL_GUARD)]
        need = round((b - a) * 60 * 0.5)
        if len(frames) < max(1, need):
            continue
        vals = {}
        for label, path, sign in keys:
            xs = []
            for f in frames:
                v = path(f)
                if v is not None:
                    xs.append(v * (s_new if sign == 'new' else s1 if sign == 'roll' else 1))
            if xs:
                vals[label] = sum(xs) / len(xs)
        out[wname] = vals
    return out


def sub(field, key):
    def f(fr):
        d = fr.get(field)
        if isinstance(d, dict):
            v = d.get(key, 0.0)
            return v if isinstance(v, (int, float)) else None
        return None
    return f


def val(key, idx=None):
    return lambda fr: get(fr, key, idx)


def twin_at_limit(fr):
    u, lim = get(fr, 'kSent', 1), get(fr, 'kLimT')
    return None if u is None or lim is None else (1.0 if abs(u) >= lim - 0.5 else 0.0)


def twist_reaction(fr):
    j, h = get(fr, 'jTw'), get(fr, 'sH')
    return None if j is None or not h else j / h


LEDGER = (
    # the balance and the body
    ('ask', val('ask'), 'new'), ('kLean', val('kLean'), 'new'), ('ref bank', val('rBank'), 'new'), ('pred bank', val('pBank'), 'new'),
    ('bank', val('bank'), 'new'), ('bank rate', val('bankRate'), 'new'), ('rail', val('rail'), 'new'), ('roll', val('roll'), 'new'),
    ('yaw rate', val('yaw'), 'new'), ('vS', val('vS'), None),
    ('ankle cmd', val('kSent', 0), 'new'), ('ankle lim', val('kLimA'), None), ('ankle at bound', val('aSat'), None),
    ('twist cmd', val('kSent', 1), 'new'), ('twist raw', val('kRaw', 1), 'new'), ('twist lim', val('kLimT'), None), ('twist at limit', twin_at_limit, None),
    ('ankle torque aT', val('aT'), 'new'), ('swing torque', val('swT'), 'new'),
    # the roll ledger (board alone, about the board's long axis, N·m)
    ('roll: pressure', val('qP'), 'roll'), ('roll: buoyancy', val('qB'), 'roll'), ('roll: rails', val('qRail'), 'roll'), ('roll: fins', val('qFin'), 'roll'),
    ('roll: added mass', val('qAm'), 'roll'), ('roll: radiation', val('qRad'), 'roll'), ('roll: friction', val('qFr'), 'roll'),
    ('roll: rider', val('qRid'), 'roll'), ('roll: total I dw', val('qTot'), 'roll'),
    # the bank ledger, the pair's rows (N·m about the roll axis) and the deck's roll acceleration by source (rad/s²)
    *[(f'pair roll M: {k}', sub('brd', k), 'new') for k in ('pressure', 'buoyancy', 'rails', 'fins', 'addedMass', 'gravity', 'carry', 'riderWater', 'ankle', 'swing', 'twist', 'yawCouple', 'pitch', 'gyro', 'friction', 'leg')],
    ('pair roll M: total', val('brdT'), 'new'),
    *[(f'deck acc: {k}', sub('dk', k), 'new') for k in ('pressure', 'buoyancy', 'rails', 'fins', 'addedMass', 'gravity', 'carry', 'riderWater', 'ankle', 'swing', 'twist', 'yawCouple', 'pitch', 'leg')],
    ('deck acc: total', val('dkT'), 'new'),
    # the body's bank row (N·m about the stance point) and the body's own lean acceleration by source (rad/s²)
    *[(f'body M: {k}', sub('bm', k), 'new') for k in ('gravity', 'ankle', 'swing', 'carry', 'riderWater', 'pressure', 'fins', 'rails', 'leg')],
    ('body M: total', val('bmT'), 'new'), ('body M: own inertia', val('diag'), 'new'), ('body M: coupling', val('cpl'), 'new'),
    *[(f'body acc: {k}', sub('own', k), 'new') for k in ('gravity', 'ankle', 'swing', 'carry', 'pressure', 'buoyancy', 'fins', 'rails', 'twist', 'addedMass')],
    ('body acc: total', val('ownT'), 'new'),
    # the yaw ledger (board alone, closed, about the world's up, N·m)
    ('yaw: pressure', val('yP'), 'new'), ('yaw: buoyancy', val('yB'), 'new'), ('yaw: fins', val('yFin'), 'new'), ('yaw: rails', val('yRail'), 'new'),
    ('yaw: added mass', val('yAm'), 'new'), ('yaw: radiation', val('yRad'), 'new'), ('yaw: friction', val('yFr'), 'new'),
    ('yaw: rider', val('yRid'), 'new'), ('yaw: twist reaction', twist_reaction, 'new'), ('yaw: total I dw', val('yTot'), 'new'),
)


def main():
    folder = sys.argv[1]
    comp = sys.argv[2] if len(sys.argv) > 2 else None
    group = os.environ.get('GROUP', 'big')
    seeds = tuple(int(s) for s in os.environ.get('SEEDS', '1,2,3').split(','))
    sections = os.environ.get('SECTION', 'times,ledger,release').split(',')
    rides = rides_of(folder, group, seeds)
    any_ride = next(iter(rides.values()), None)
    turn_for = any_ride.control['turnFor'] if any_ride and any_ride.control else 1.0
    print(f'== {folder}: {len(rides)} reversal rides, TURN_FOR {turn_for}, the stick reverses at tS {1 + turn_for:.2f}')
    reads = [per_ride(r, turn_for) for r in rides.values() if r.label and r.label.get('stood')]
    offs = sorted({round(x['t_rev'] - (1 + turn_for), 4) for x in reads if x['t_rev'] is not None})
    print(f'  t_rev - (TURN_AT + TURN_FOR) over the rides: {offs}; rides with no reversal frame (fell before): '
          f'{sum(1 for x in reads if x["t_rev"] is None)}')
    if 'times' in sections:
        print('\n-- Falls (the report\'s labels): balance before / during / after the reversal; wave; whitewater; lasting; of stood')
        for st_key, st_name in STANCES:
            for side, side_name in ((1, 'L-first'), (-1, 'R-first')):
                xs = [x for x in reads if x['stance'] == st_key and x['s1'] == side]
                if not xs:
                    continue
                b = lambda ph: sum(1 for x in xs if x['label'].get('cause') == 'balance' and x['phase'] == ph)  # noqa: E731
                wv = sum(1 for x in xs if x['label'].get('cause') == 'wave')
                ww = sum(1 for x in xs if x['label'].get('cause') == 'whitewater')
                print(f'  {st_name:9s} {side_name}: balance {b("before")} / {b("during")} / {b("after")}; wave {wv}; whitewater {ww}; '
                      f'lasting {sum(1 for x in xs if x["phase"] == "lasts")}; cut {sum(1 for x in xs if x["phase"] == "cut")}; of {len(xs)}')
        print('\n-- Response times after the reversal (s; median [quartiles] over the rides that reach it; reached / up at t_rev;'
              ' "cens." the median counting the unreached as later)')
        names = [e[0] for e in EVENTS] + ['twist at new limit']
        for st_key, st_name in STANCES:
            for side, side_name in ((1, 'L-first'), (-1, 'R-first'), (0, 'both')):
                xs = [x for x in reads if x['stance'] == st_key and (side == 0 or x['s1'] == side) and x['t_rev'] is not None]
                if not xs:
                    continue
                print(f'  {st_name} {side_name} (n {len(xs)}):')
                for nm in names:
                    ts = [x[nm] for x in xs if x.get(nm) is not None]
                    already = sum(1 for t in ts if t == 0)
                    cm = censored_median(ts, len(xs))
                    print(f'    {nm:20s} {med(ts):6.3f}{q(ts)}  reached {len(ts)}/{len(xs)} (already {already})'
                          + ('' if cm is None else f'  cens. {cm:.3f}' if cm != math.inf else '  cens. not reached'))
                for nm in ('H0.25', 'H0.5', 'H1.0', 'C0.5', 'C1.0', 'H old extra', 'rail old extra', 'bank old extra', 'vS@rev', 'yaw@rev', 'rail@rev', 'bank@rev', 'ask@rev'):
                    vs = [x[nm] for x in xs if x.get(nm) is not None]
                    print(f'    {nm:20s} {med(vs):+8.2f}{q(vs)}  (n {len(vs)})')
    if 'ledger' in sections:
        print('\n-- The ledgers over the windows (median over rides of each ride\'s window mean; toward the new turn +;'
              ' windows from t_rev: ' + ', '.join(f'{w} [{a:+.2f}, {b:+.2f})' for w, a, b in WINDOWS) + ')')
        for st_key, st_name in STANCES:
            per = []
            for r in rides.values():
                if stance_of(r.script) != st_key or not (r.label and r.label.get('stood')):
                    continue
                s1 = first_side(r.script)
                t_rev = reversal_at(ordered(r), s1)
                if t_rev is None:
                    continue
                per.append(window_means(r, t_rev, s1, LEDGER))
            if not per:
                continue
            print(f'  {st_name} (both sides, n {len(per)} rides):')
            print('    ' + ' ' * 26 + ''.join(f'{w:>16s}' for w, _, _ in WINDOWS))
            for label, _, _ in LEDGER:
                cells = []
                for w, _, _ in WINDOWS:
                    xs = [p[w][label] for p in per if w in p and label in p[w]]
                    cells.append(f'{med(xs):10.2f} ({len(xs):2d})' if xs else f'{"—":>16s}')
                print(f'    {label:26s}' + ''.join(f'{c:>16s}' for c in cells))
    if 'release' in sections and comp:
        print(f'\n-- Against the release only (3.8l\'s :left/:right rides on the same waves, {comp}): paired reversal − release')
        base = load(comp, group, seeds, keep=lambda s: s.endswith(':left') or s.endswith(':right'))
        for st_key, st_name in STANCES:
            for nm in ('H0.25', 'H0.5', 'H1.0', 'yaw rate 0'):
                d = []
                rel_vals = []
                for x in reads:
                    if x['stance'] != st_key or x['t_rev'] is None:
                        continue
                    twin = x['id'].replace(':revR', ':right') if x['s1'] == -1 else x['id'].replace(':rev', ':left')
                    br = base.get(twin)
                    if br is None or not (br.label and br.label.get('stood')):
                        continue
                    frames = ordered(br)
                    s_new = -x['s1']
                    if nm.startswith('H'):
                        v = heading_change(br, x['t_rev'], s_new, float(nm[1:]))
                    else:
                        v = event_time([f for f in frames if 'res' in f], x['t_rev'], s_new, 'yaw', None, lambda y: y >= 0)
                    if v is None:
                        continue
                    rel_vals.append(v)
                    if x.get(nm) is not None:
                        d.append(x[nm] - v)
                if rel_vals:
                    print(f'  {st_name:9s} {nm:11s} release only {med(rel_vals):+7.2f} (n {len(rel_vals)});  reversal − release {med(d):+7.2f}{q(d)} (n {len(d)}, up {sum(1 for v in d if v > 1e-9)}, down {sum(1 for v in d if v < -1e-9)})')


if __name__ == '__main__':
    main()
