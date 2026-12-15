"""Why the balance misreads the body's lean: the coordinator's reader (round B's review, the addition of 2026-12-15).

Read only, no ride. Input: round B's climbs with the balance's row (seeds 1 to 5). Usage:
  python3 -I coordinator-lean-cause.py <folder with big_s1.jsonl .. big_s5.jsonl> <picture.mjs, built from coordinator-picture.ts> <scratch folder>

Part 1, the moments. About the body's own mass centre, N m, + into the lean: gravity h N sin(lean), the turn -h F cos(lean), the ankle -aT.
F and N are the rider's own side force and load, from the rider's velocity over the 8 steps around the tick (73 kg). They are put beside the
picture's small-angle versions at the same true state: h m g lean, -h (its side force, the rider's share), and 800 N m/rad and 80 N m s/rad on the ankle.
Part 2, the forecast. The balance's filter and its 0.1 s forecast run again on the senses it had (recovered from its logged belief), with
variants of its picture; the miss is the body's value less the forecast, + = further or faster into the turn than the balance believes.

Signs: the `o`, `f` and `w` rows are the rider's (+ toward the board's +x); the `lq` row's states and commands are the balance's own, the other sign.
A tick's forecast speaks of the state after the step before it.
"""
import json, math, os, subprocess, statistics as st, sys

ROWS, MJS, OUT = sys.argv[1:4]
D = 180 / math.pi
rad = math.radians
MASS, BOARD, G = 73.0, 2.54, 9.81
BANDS = [(5, 10), (10, 15), (15, 20), (20, 25), (25, 30), (30, 35), (35, 40), (40, 45), (45, 50), (50, 55), (55, 65)]


def rides():
    out = {}
    for seed in (1, 2, 3, 4, 5):
        for line in open(f'{ROWS}/big_s{seed}.jsonl'):
            kind = line[9:line.find('"', 9)]
            if kind not in ('o', 'w', 'b', 'lq', 'f', 'summary'):
                continue
            r = json.loads(line)
            if 'script' not in r:
                continue
            d = out.setdefault((seed, r['script'], r['wave']), {})
            if kind == 'summary':
                d['end'] = r
            elif 'tS' in r:
                d.setdefault(kind, {})[round(r['tS'] * 60)] = r
    return {k: d for k, d in out.items() if 'end' in d and d['end'].get('stand') is not None and 'lq' in d and 'b' in d and not k[1].endswith(':lg')}


def end_step(d):
    t = d['end']['fellAfterStand']
    return round((8 if t is None else t) * 60)


def node(*args):
    o = subprocess.run(['node', '--max-old-space-size=4000', MJS, *args], capture_output=True, text=True)
    if o.returncode:
        sys.exit(o.stderr[:1500])
    return [json.loads(x) for x in o.stdout.strip().split('\n')]


def slope(d, k, key):
    o = d['o']
    return (o[k + 1][key] - o[k - 1][key]) * 30 if k - 1 in o and k + 1 in o else None


def moments(R):
    recs = []
    for d in R.values():
        o, b, w, f, lq = d['o'], d['b'], d['w'], d['f'], d['lq']
        for k in sorted(lq):
            if k < 60 or k > end_step(d) - 12 or not all(q in b for q in (k - 4, k, k + 4)) or not all(k in x for x in (o, w, f)) or 'kSp' not in b[k]:
                continue
            lean1, roll1 = slope(d, k, 'bank'), slope(d, k, 'roll')
            if lean1 is None or roll1 is None or 'vr' not in b[k]:
                continue
            s = 1 if o[k]['roll'] > 0 else -1
            fx, fz = b[k]['bf'][0], b[k]['bf'][2]
            size = math.hypot(fx, fz)
            left = (fz / size, 0.0, -fx / size)
            acc = [(b[k + 4]['vr'][i] - b[k - 4]['vr'][i]) / (8 / 60) for i in range(3)]
            side = sum(x * y for x, y in zip(acc, left))
            v = [b[k]['vb'][i] - b[k]['w'][i] for i in range(3)]
            slip = math.atan2(v[0] * left[0] + v[2] * left[2], (v[0] * fx + v[2] * fz) / size)
            recs.append(dict(v=b[k]['kSp'], depth=b[k]['kDep'], rail=rad(b[k]['kRail']), s=s, side=s * side, up=acc[1], lean=s * o[k]['bank'], roll=s * o[k]['roll'],
                             lean1=s * lean1, roll1=s * roll1, slip=s * slip, yaw=s * rad(f[k]['yaw']), aT=s * w[k]['aT'], rest=s * w[k]['aRest'], believed=-s * lq[k]['xh'][8], hip=s * (w[k].get('swT') or 0)))
    path = f'{OUT}/states.jsonl'
    with open(path, 'w') as fh:
        for r in recs:
            fh.write(json.dumps({k: r[k] for k in ('v', 'depth', 'rail')}) + '\n')
    for r, p in zip(recs, node('plant', path)):
        th, ph = rad(r['lean']), rad(r['roll'])
        force = p['hY'] * ph + p['sY'] * r['slip'] + p['yY'] * r['yaw'] + p['rY'] * rad(r['roll1'])
        r['real'] = (p['h'] * MASS * (G + r['up']) * math.sin(th), -p['h'] * MASS * r['side'] * math.cos(th), -r['aT'] + r['hip'])
        r['pic'] = (p['h'] * MASS * G * th, -p['h'] * force * MASS / (MASS + BOARD), -(800 * (th - ph - r['rest']) + 80 * rad(r['lean1'] - r['roll1'])))
    print(f'Part 1. {len(recs)} ticks of {len(R)} rides. Medians, N m, + into the lean.')
    print('lean, deg |    n | the ride: gravity  turn  ankle  sum | the picture, same state: gravity  turn  ankle  sum | the ankle rest believed less the real one, deg')
    for a, b in BANDS:
        I = [r for r in recs if a <= r['lean'] < b]
        m = lambda f: st.median(f(r) for r in I)
        print(f'{a:4d}-{b:<4d} | {len(I):4d} | ' + ' '.join(f'{m(lambda r: r["real"][i]):6.0f}' for i in range(3)) + f' {m(lambda r: sum(r["real"])):5.0f} | '
              + ' '.join(f'{m(lambda r: r["pic"][i]):6.0f}' for i in range(3)) + f' {m(lambda r: sum(r["pic"])):5.0f} | {m(lambda r: (r["believed"] - r["rest"]) * D):+5.2f}')


def deep_leans(d):
    """Round B's registered rule (REGISTRATION.md section 2), written from its words."""
    o, end, out, inside, last = d['o'], end_step(d), [], False, -10 ** 6
    for k in sorted(o):
        size = abs(o[k]['bank'])
        if size >= 45 and k < end - 24:
            if not inside and k - last > 30:
                inside, side = True, 1 if o[k]['bank'] > 0 else -1
                back = any(k < q < end - 12 and abs(o[q]['bank']) < 30 for q in o)
                under = [q for q in o if q < k and side * o[q]['roll'] < 30]
                z = min((q for q in o if q > max(under)), default=None) if under else None
                if z is not None:
                    out.append(('backs' if back else 'falls', side, z))
            last = k
        elif size < 30:
            inside = False
    return out


def forecast(R, variants):
    feed, kept = [], {}
    for key, d in R.items():
        o, w, b, lq = d['o'], d['w'], d['b'], d['lq']
        T = []
        for k in sorted(lq):
            p = max(0, k - 1)
            if p not in o or p not in w or k not in b or 'kSp' not in b[k]:
                break
            q, x, y = o[p], w[p], lq[k]
            s = [-rad(q['bank']), -rad(q['bankRate']), -x['twU'], -x['twA'], -x['twR'], -rad(q['bank'] - q['roll']), -(rad(q['bankRate']) + x['p'])]
            T.append(dict(q=k, s=s, v=b[k]['kSp'], dep=b[k]['kDep'], rail=rad(b[k]['kRail']), sent=[y['sent'], y['sent1']], bank=-rad(b[k]['kLean']), twist=-b[k]['kTw'], xh=y['xh'], b0=y['b0'], b1=y['b1'], raw=y['raw']))
        if len(T) > 40:
            kept['|'.join(map(str, key))] = key
            feed.append(dict(id='|'.join(map(str, key)), t=T))
    path = f'{OUT}/rides.jsonl'
    with open(path, 'w') as fh:
        for r in feed:
            fh.write(json.dumps(r) + '\n')
    got = {(o['v'], kept[o['id']]): {x[0]: x for x in o['r']} for o in node('replay', path, json.dumps(variants)) if o['v'] != '_recover'}
    E = [abs(got['today', k][q][3] - R[k]['lq'][q]['xh'][2]) * D for k in kept.values() for q in got['today', k] if 60 <= q < end_step(R[k]) - 18]
    print(f'\nPart 2. {len(feed)} rides. The control: the replayed lean against the logged one, median {st.median(E):.2f} deg, 95 % under {sorted(E)[int(.95 * len(E))]:.2f}')
    units = {'falls': [], 'backs': [], 'turn': []}
    for key in kept.values():
        d = R[key]
        for group, side, z in deep_leans(d):
            units[group].append((key, side, [k for k in range(z - 6, z + 25) if k <= end_step(d) - 6]))
        f = d['f']
        k0 = next((k for k in sorted(f) if k >= 20 and abs(f[k]['st'] or 0) >= .5), None)
        if k0 is not None and end_step(d) >= k0 + 96:
            units['turn'].append((key, 1 if f[k0]['st'] > 0 else -1, list(range(k0, k0 + 91))))
    print('the lean rate\'s miss, deg/s: the median over leans (or rides) of its mean and of its mean size')
    for v in variants:
        line = f'{v:10s}'
        for u, L in units.items():
            M = []
            for key, side, ks in L:
                e = []
                for k in ks:
                    t, x = slope(R[key], k, 'bank'), got[v, key].get(k + 1)
                    if t is not None and x is not None:
                        e.append(side * (t + x[4] * D))
                if e:
                    M.append((st.mean(e), st.mean(map(abs, e))))
            line += f' | {u} ({len(M)}) {st.median(a for a, _ in M):+6.1f} {st.median(b for _, b in M):5.1f}'
        print(line)


if __name__ == '__main__':
    R = rides()
    moments(R)
    forecast(R, {'today': {}, 'carried': {'sur': True}, 'geometry': {'geo': True}, 'both': {'geo': True, 'sur': True}})
