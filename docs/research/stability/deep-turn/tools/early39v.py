"""Round B: `fastRail=early` (the measured rail rows from 10.5 m/s, already in `src`) beside `fastRail=on` (today's
control, from 11.0 m/s) on 3.9v phase 2's saved rows: T1 (1 s stick, four drives) and T2 (2 s stick, two drives), seeds
1 to 5, 8 s rides. Not registered: it reads rows another round ran, with this round's definitions. No climb rows exist
with `early`.

Prints, for each arm: the falls by class and the run-aways (R1); then `early` against `on`, ride by ride: the rides that
change class (and the stalls that are postponed falls: the control lost the ride earlier to the catch or the balance);
and the turn, paired on the rides standing in both at each mark (medians of each arm and of the paired differences):
the heading since the press toward the steer at +1.5 s and 1 s after the release, the peak yaw rate from the press to
1 s after the release, the speed through the water at +1.5 s.
usage: python3 -I early39v.py <3.9v phase 2 runs root holding on/, early/, off/>
"""
import json, os, statistics as st, sys

root = sys.argv[1].rstrip('/')
med = lambda v: st.median(v) if v else float('nan')


def rides(path):
    f_rows, o_rows, summ = {}, {}, {}
    for line in open(path):
        if line.startswith('{"kind":"f",'): d = json.loads(line); f_rows.setdefault((d['script'], d['wave']), {})[round(d['tS'] * 60)] = d
        elif line.startswith('{"kind":"o",'): d = json.loads(line); o_rows.setdefault((d['script'], d['wave']), {})[round(d['tS'] * 60)] = d
        elif line.startswith('{"kind":"summa'):
            d = json.loads(line)
            if 'script' in d: summ[(d['script'], d['wave'])] = d
    return {k: (s, f_rows.get(k, {}), o_rows.get(k, {})) for k, s in summ.items() if s.get('stand') is not None}


def klass(s, fs):
    t = s['fellAfterStand']
    if t is None or t >= 8: return 'lasting'
    if t < 2: return 'takeoff'
    v = [d['vW'] for d in fs.values() if t - 0.6 <= d['tS'] <= t - 0.3]
    if v and med(v) < 6: return 'stall'
    return 'balance' if s['cause'] == 'balance' else 'other'


def runaway(s, fs, os_):
    if klass(s, fs) != 'balance' or not os_: return False
    last = max(os_); side = 1 if os_[last]['bank'] > 0 else -1
    return last - 30 in os_ and side * os_[last - 30]['bank'] >= 35


def load(arm, T):
    out = {}
    for seed in (1, 2, 3, 4, 5):
        p = f'{root}/{arm}/{T}/big_s{seed}.jsonl'
        if os.path.exists(p):
            for k, v in rides(p).items(): out[(seed,) + k] = v
    return out


def turn(fs, os_, script, rel):
    """Marks of one ride: heading toward the steer since the press (tS 1.0) at +1.5 s and at 1 s after the release, the
    peak yaw rate toward the steer from the press to 1 s after the release, the speed at +1.5 s; None where not standing."""
    side = 1 if script.endswith('left') or script.endswith(':rev') else -1
    if 60 not in os_: return None
    h0 = os_[60]['hdg']
    def head(k):
        return side * ((os_[k]['hdg'] - h0 + 180) % 360 - 180) if k in os_ else None
    k2 = round((rel + 1.0) * 60)
    yaws = [side * fs[k]['yaw'] for k in fs if 60 <= k <= k2 and k in os_]
    return {'h15': head(150), 'h_rel1': head(k2), 'yaw': max(yaws) if (k2 in os_ and yaws) else None, 'v15': fs[150]['vW'] if 150 in os_ and 150 in fs else None}


for T, rel in (('T1', 2.0), ('T2', 3.0)):
    A = {arm: load(arm, T) for arm in ('off', 'on', 'early')}
    print(f'\n== {T} (stick from tS 1.0 to {rel:.1f}), seeds 1 to 5')
    for arm in ('off', 'on', 'early'):
        c = {}
        for k, (s, fs, os_) in A[arm].items(): c[klass(s, fs)] = c.get(klass(s, fs), 0) + 1
        print(f'  {arm:5s} rides {len(A[arm]):3d} {dict(sorted(c.items()))} run-aways (R1) {sum(runaway(*v) for v in A[arm].values())}')
    on, early = A['on'], A['early']
    both = sorted(set(on) & set(early))
    moves = {}
    for k in both:
        a, b = klass(on[k][0], on[k][1]), klass(early[k][0], early[k][1])
        if a != b: moves.setdefault((a, b), []).append(k)
    print(f'  early against on, {len(both)} rides in both; rides that change class:')
    for (a, b), ks in sorted(moves.items()): print(f'     {a} -> {b}: {len(ks)}')
    post = [k for k in moves.get(('balance', 'stall'), []) + moves.get(('takeoff', 'stall'), [])]
    print(f'     stalls that are postponed falls (the control lost the ride earlier, to the catch or the balance): {len(post)}')
    ra = [k for k in both if runaway(*on[k])]
    print(f'  on\'s run-aways {len(ra)}: in early they are {dict(sorted({c: sum(1 for k in ra if klass(early[k][0], early[k][1]) == c) for c in ("balance", "stall", "lasting", "takeoff", "other")}.items()))}; still a run-away {sum(runaway(*early[k]) for k in ra)}')
    sooner = [(k, on[k][0]['fellAfterStand'], early[k][0]['fellAfterStand']) for k in both if on[k][0]['fellAfterStand'] is not None and early[k][0]['fellAfterStand'] is not None and early[k][0]['fellAfterStand'] <= on[k][0]['fellAfterStand'] - 0.25]
    print(f'  rides that fall 0.25 s or more sooner in early: {len(sooner)}', [(k[0], k[1], k[2], a, b) for k, a, b in sooner][:12])
    same = sum(1 for k in both if on[k][0]['fellAfterStand'] == early[k][0]['fellAfterStand'])
    print(f'  rides with the same end time in both: {same} of {len(both)}')
    print('  the turn, paired (early; on; median of the paired differences; pairs; pairs where early is lower):')
    for mark, name in (('h15', 'heading at +1.5 s, deg'), ('h_rel1', 'heading 1 s after the release, deg'), ('yaw', 'peak yaw rate, deg/s'), ('v15', 'speed at +1.5 s, m/s')):
        pa = []
        for k in both:
            a = turn(on[k][1], on[k][2], k[1], rel); b = turn(early[k][1], early[k][2], k[1], rel)
            if a and b and a[mark] is not None and b[mark] is not None: pa.append((b[mark], a[mark]))
        d = [x - y for x, y in pa]
        print(f'     {name:36s} {med([x for x, y in pa]):7.2f}; {med([y for x, y in pa]):7.2f}; {med(d):+6.2f}; {len(pa):3d}; lower in {sum(1 for x in d if x < -1e-9)} (by more than 2: {sum(1 for x in d if x < -2)})')
