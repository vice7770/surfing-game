"""3.9q 1c's reader (REGISTRATION.md, the coordinator's amendment 1, 1c.3), on the body tap's per-ride files.

usage: python3 -I body.py <body dir> [<arm> ...]       files <body dir>/<arm>/big_s<seed>_w<wave>.jsonl; arms default bd/A0 bd/A1
       python3 -I body.py --turns <body dir> <arm>     also every turn's row (start / peak / end)
Per turn (the `k` rows' turn index; up = phase 1, down = 2): each measure at the stick's start (the turn's first step), at
the board's peak yaw rate toward the turn within it (the world yaw rate x the turn's sign: dir for an up turn, -dir for a
down turn), and at its end (its last step); the time to the peak. The order of movement, from the turn's first step to
0.5 s after its end: each part's first crossing (hips: hipTwist 5 deg; shoulders: chestTwist 5 deg; head: headYaw 5 deg;
arms: either wrist 0.05 m in the board frame; beside them the trunk's lean, trunkFlexion 5 deg), from its value at the
stick's start.
"""
import json
import math
import os
import statistics as stt
import sys

MEASURES = [('kF', 'front knee flexion', 1), ('kR', 'rear knee flexion', 1), ('hD', 'hips over the deck m', 3), ('hDh', 'hips over the deck, head lengths', 2),
            ('tF', 'trunk toward the toes', 1), ('tP', 'trunk toward the nose', 1), ('tw', 'twist (chest - hips)', 1), ('hT', 'pelvis yaw', 1),
            ('cT', 'chest yaw', 1), ('hY', 'head yaw', 1), ('roll', 'board roll', 1), ('yr', 'yaw rate deg/s', 1), ('vG', 'v ground', 2), ('vW', 'v through', 2),
            ('legLen', 'physics leg length', 3), ('pLegL', 'physics pelvis-left foot', 3), ('pLegR', 'physics pelvis-right foot', 3),
            ('pTF', 'physics trunk toward the toes', 1), ('pTP', 'physics trunk toward the nose', 1),
            ('frontAboveKnee', 'front wrist above its knee', 3), ('rearAboveKnee', 'rear wrist above its knee', 3), ('out', 'wrists out from the hips', 3)]
PARTS = ('hips', 'shoulders', 'head', 'arms', 'trunk')


def q(xs, p):
    v = sorted(x for x in xs if x is not None)
    if not v:
        return None
    at = p * (len(v) - 1)
    lo, hi = int(at), min(len(v) - 1, int(at) + 1)
    return v[lo] + (v[hi] - v[lo]) * (at - lo)


def fm(x, n=2):
    return '-' if x is None else f'{x:.{n}f}'


def med(xs, n=2):
    return f'{fm(q(xs, 0.5), n)} ({fm(q(xs, 0.1), n)}..{fm(q(xs, 0.9), n)})' if any(x is not None for x in xs) else '-'


def val(row, key):
    if key in row:
        return row[key]
    return (row.get('hands') or {}).get(key)


def corr(xs, ys):
    pts = [(x, y) for x, y in zip(xs, ys) if x is not None and y is not None]
    if len(pts) < 10:
        return None
    mx = stt.fmean(p[0] for p in pts)
    my = stt.fmean(p[1] for p in pts)
    sx = math.sqrt(sum((p[0] - mx) ** 2 for p in pts))
    sy = math.sqrt(sum((p[1] - my) ** 2 for p in pts))
    return None if sx == 0 or sy == 0 else sum((p[0] - mx) * (p[1] - my) for p in pts) / (sx * sy)


def turns_of(rows, d, stance):
    """The gauge's twists read 0 toward the toes, + toward the nose; a regular rider faces the board's -x, so for him a +
    twist turns the same way about the deck's up as the board's + yaw (its nose toward +x), the way the + stick turns it
    (toward his heels). For a goofy rider every twist sign flips. So a part moves toward the turn when the sign of its
    change, times s (+1 regular, -1 goofy), is the sign of the stick at the turn's start."""
    s = 1 if stance == 'regular' else -1
    out = []
    by = {}
    for i, r in enumerate(rows):
        if r['ph'] in (1, 2) and r['turn']:
            by.setdefault(r['turn'], []).append(i)
    for n, idx in sorted(by.items()):
        ph = rows[idx[0]]['ph']
        sign = d if ph == 1 else -d
        seg = [rows[i] for i in idx]
        peak = max(seg, key=lambda r: sign * (r['yr'] or 0))
        start, end = seg[0], seg[-1]
        # The order of movement: to 0.5 s after the turn's end.
        window = [r for r in rows[idx[0]:] if r['tS'] <= end['tS'] + 0.5 + 1e-9]
        first = {}
        for r in window:
            dt = r['tS'] - start['tS']
            way = 1 if (start.get('steer') or 0) >= 0 else -1
            for part, key, lim in (('hips', 'hT', 5), ('shoulders', 'cT', 5), ('head', 'hY', 5), ('trunk', 'tF', 5)):
                if part not in first and r.get(key) is not None and start.get(key) is not None and abs(r[key] - start[key]) >= lim:
                    # trunk: + = more over the toes; the three twists: + = toward the turn.
                    first[part] = (dt, (1 if r[key] > start[key] else -1) * (1 if part == 'trunk' else s * way))
            if 'arms' not in first:
                for k in ('xL', 'xR'):
                    if r.get(k) and start.get(k) and math.dist(r[k], start[k]) >= 0.05:
                        first['arms'] = (dt, 0)
                        break
        steer = start.get('steer') or 0
        out.append({'n': n, 'ph': ph, 'start': start, 'peak': peak, 'end': end, 'tPeak': peak['tS'] - start['tS'], 'len': end['tS'] - start['tS'],
                    'first': first, 'side': 'heels' if steer * s > 0 else 'toes', 'cut': False})
    return out


def run(root, arms, show):
    for arm in arms:
        d = os.path.join(root, arm)
        files = sorted(f for f in os.listdir(d) if f.endswith('.jsonl')) if os.path.isdir(d) else []
        allt, corrs, meta0 = [], [], None
        for name in files:
            rows = [json.loads(l) for l in open(os.path.join(d, name))]
            meta = rows[0]
            meta0 = meta0 or meta
            k = [r for r in rows if r['kind'] == 'k']
            if not k:
                continue
            c = corr([r.get('hD') for r in k], [r.get('legLen') for r in k])
            corrs.append(c)
            # The ride's direction: the meta row's, else the k rows' own (the meta row is written before the S-line has
            # one, so it reads null: found after the first reading, when every peak came out on the turn's far side;
            # the first reading used +1, the S-lines are -1).
            d_ride = meta.get('dir') or next((r['dir'] for r in k if r.get('dir')), None)
            if d_ride is None:
                raise SystemExit(f'{name}: no direction in the meta row or the k rows')
            ts = turns_of(k, d_ride, meta.get('stance'))
            for t in ts:
                t['ride'] = name
            allt.extend(ts)
        if not files:
            continue
        print(f"\n### {arm}: {len(files)} rides drawn; skeleton {meta0['skeleton']}, stance {meta0['stance']}, head length {meta0['headLength']} m (height {meta0['height']} m)")
        print(f"- the drawn hips' height against the physics' leg length, correlation over each ride: {med(corrs)}")
        for ph, name in ((1, 'up'), (2, 'down')):
            ts = [t for t in allt if t['ph'] == ph]
            if not ts:
                continue
            sides = {}
            for t in ts:
                sides[t['side']] = sides.get(t['side'], 0) + 1
            print(f"\n#### {name} turns: {len(ts)} ({', '.join(f'{k} side {v}' for k, v in sides.items())}); length {med([t['len'] for t in ts])} s; the peak yaw rate {med([t['tPeak'] for t in ts])} s after the stick's start\n")
            print('| measure | at the stick\'s start | at the peak yaw rate | at the turn\'s end |')
            print('| --- | --- | --- | --- |')
            for key, label, n in MEASURES:
                print(f"| {label} | {med([val(t['start'], key) for t in ts], n)} | {med([val(t['peak'], key) for t in ts], n)} | {med([val(t['end'], key) for t in ts], n)} |")
            print('\n| part (threshold) | moved in | first crossing, s from the stick\'s start | toward / away from the turn (trunk: toes / heels) | first of the four (hips, shoulders, head, arms) |')
            print('| --- | --- | --- | --- | --- |')
            firsts = {}
            for t in ts:
                four = [(t['first'][p][0], p) for p in ('hips', 'shoulders', 'head', 'arms') if p in t['first']]
                if four:
                    lead = min(four)[1]
                    firsts[lead] = firsts.get(lead, 0) + 1
            for p, th in (('hips', 'pelvis yaw 5°'), ('shoulders', 'chest yaw 5°'), ('head', 'head yaw 5°'), ('arms', 'a wrist 0.05 m'), ('trunk', 'trunk lean 5° (beside)')):
                mv = [t['first'][p] for t in ts if p in t['first']]
                sg = f"{sum(1 for m in mv if m[1] > 0)} / {sum(1 for m in mv if m[1] < 0)}" if p != 'arms' else '-'
                print(f"| {p} ({th}) | {len(mv)} of {len(ts)} | {med([m[0] for m in mv])} | {sg} | {firsts.get(p, 0) if p != 'trunk' else '-'} |")
            orders = {}
            for t in ts:
                o = ' < '.join(p for _, p in sorted((t['first'][p][0], p) for p in ('hips', 'shoulders', 'head', 'arms') if p in t['first']))
                orders[o] = orders.get(o, 0) + 1
            print('\n- the orders (of the four): ' + '; '.join(f'{k or "none moved"} {v}' for k, v in sorted(orders.items(), key=lambda kv: -kv[1])[:6]))
            if show:
                print('\n| ride | turn | side | length | t peak | kF start/peak/end | hD | tF | tw | hT | hY | yaw rate peak | first crossings |')
                print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
                for t in ts:
                    trip = lambda k, n=1: '/'.join(fm(val(t[w], k), n) for w in ('start', 'peak', 'end'))
                    fc = ', '.join(f"{p} {t['first'][p][0]:.2f}" for p in PARTS if p in t['first'])
                    print(f"| {t['ride']} | {t['n']} | {t['side']} | {t['len']:.2f} | {t['tPeak']:.2f} | {trip('kF')} | {trip('hD', 3)} | {trip('tF')} | {trip('tw')} | {trip('hT')} | {trip('hY')} | {fm(t['peak']['yr'], 1)} | {fc} |")


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    run(args[0], args[1:] or ['bd/A0', 'bd/A1'], '--turns' in sys.argv)
