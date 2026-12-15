"""Which push brings a run-away lean back, and what the felt lean would push: the coordinator's reader (round B's review, 2026-12-15).

Read only, no ride. Input: round B's climbs with the balance's row (seeds 1 to 5; the bot's let-go rides are in seeds 3 to 5). Usage:
  python3 -I coordinator-letgo.py <folder with big_s1.jsonl .. big_s5.jsonl> <picture.mjs, built from coordinator-picture.ts> <scratch folder>

Part 1. The let-go rides (probe P1, `:lg`) less their plain twins, from the let-go: the two commands, the lean, the deck, the heading, the side force.
Part 2. What the felt lean would add to the two commands on today's rides: the last miss carried forward, at F1's weight (0 to 1 over 20 to 30 deg of
believed deck roll) and at F2's (0 to 0.75 over 8 to 16 deg of believed lean). Nothing is fed back: it is the first push, not the ride.
Part 3. What settings made for the rail the board is believed to be on would ask, less today's: whole, the gains alone, the aim alone.

Signs: every number is + toward the turn. A lower ankle rest presses the inside rail and stands the body up against the deck.
"""
import importlib.util, json, math, os, statistics as st, sys
from collections import defaultdict

spec = importlib.util.spec_from_file_location('cause', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coordinator-lean-cause.py'))
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)
med, D, rad = st.median, C.D, math.radians


def let_go():
    R, start = {}, {}
    for seed in (3, 4, 5):
        for line in open(f'{C.ROWS}/big_s{seed}.jsonl'):
            kind = line[9:line.find('"', 9)]
            if kind not in ('o', 'lq', 'w', 'b', 'summary', 'lg'):
                continue
            r = json.loads(line)
            if 'script' not in r:
                continue
            key = (seed, r['script'], r['wave'])
            if kind == 'lg':
                if r['on'] == 1:
                    start.setdefault(key, round(r['tS'] * 60))
                continue
            if kind == 'summary':
                R.setdefault(key, {})['end'] = r
            elif 'tS' in r:
                R.setdefault(key, {}).setdefault(kind, {})[round(r['tS'] * 60)] = r

    def side_force(d, q):
        b = d['b']
        if not all(x in b for x in (q - 2, q, q + 2)):
            return None
        fx, fz = b[q]['bf'][0], b[q]['bf'][2]
        size = math.hypot(fx, fz)
        acc = [(b[q + 2]['vr'][i] - b[q - 2]['vr'][i]) * 15 for i in (0, 2)]
        return C.MASS * (acc[0] * fz - acc[1] * fx) / size

    diff = defaultdict(list)
    for key, q0 in start.items():
        a, b = R[key], R.get((key[0], key[1][:-3], key[2]))
        if not b:
            continue
        side = 1 if a['o'][q0]['bank'] > 0 else -1
        for n in range(0, 31):
            q = q0 + n
            if not all(q in d[x] for d in (a, b) for x in ('o', 'lq', 'w')):
                break
            fa, fb = side_force(a, q), side_force(b, q)
            if fa is None or fb is None:
                break
            v = [(-side * d['lq'][q]['sent'], -side * d['lq'][q]['sent1'], side * d['o'][q]['bank'], side * d['o'][q]['roll'], side * d['o'][q]['hdg'], side * f) for d, f in ((a, fa), (b, fb))]
            diff[n].append([x - y for x, y in zip(*v)])
    print(f'Part 1. {len(start)} let-go rides less their plain twins, medians, + toward the turn')
    print('after the let-go | n | ankle rest, rad | trunk, N m | lean | deck roll | heading, deg | side force, N')
    for n in (3, 6, 9, 12, 15, 18, 24):
        L = diff[n]
        m = [med(x[i] for x in L) for i in range(6)]
        print(f'  +{n / 60:.2f} s | {len(L):2d} | {m[0]:+.3f} | {m[1]:+5.1f} | {m[2]:+5.1f} | {m[3]:+5.1f} | {m[4]:+4.1f} | {m[5]:+5.0f}')


def felt(R):
    feed, kept = [], {}
    for key, d in R.items():
        o, w, b, lq, T = d['o'], d['w'], d['b'], d['lq'], []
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
    path = f'{C.OUT}/rides.jsonl'
    with open(path, 'w') as fh:
        for r in feed:
            fh.write(json.dumps(r) + '\n')
    got = {(o['v'], kept[o['id']]): {x[0]: x for x in o['r']} for o in C.node('replay', path, json.dumps({'today': {}, 'carried': {'sur': True}})) if o['v'] != '_recover'}
    print('\nPart 2. What the felt lean would add to the commands on today\'s rides, medians, + toward the turn')
    for want in ('falls', 'backs'):
        T = defaultdict(list)
        for key in kept.values():
            for group, side, z in C.deep_leans(R[key]):
                if group != want:
                    continue
                for n in range(-12, 31, 3):
                    k = z + n
                    a, b, lq = got['today', key].get(k + 1), got['carried', key].get(k + 1), R[key]['lq'].get(k + 1)
                    if k > C.end_step(R[key]) - 6 or not a or not b or not lq:
                        continue
                    miss = [b[1 + i] - a[1 + i] for i in range(10)]
                    d0, d1 = (side * sum(lq[g][i] * miss[i] for i in range(10)) for g in ('k0', 'k1'))
                    f1 = max(0, min(1, (abs(a[1]) * D - 20) / 10))
                    f2 = .75 * max(0, min(1, (abs(a[3]) * D - 8) / 8))
                    T[n].append((f1 * d0, f1 * d1, f2 * d0, f2 * d1))
        print(f'  the leans that {"fell" if want == "falls" else "came back"}: from z | n | F1 ankle, rad; trunk, N m | F2 ankle; trunk')
        for n in sorted(T):
            m = [med(x[i] for x in T[n]) for i in range(4)]
            print(f'    {n / 60:+.2f} s | {len(T[n]):2d} | {m[0]:+.3f}; {m[1]:+5.1f} | {m[2]:+.3f}; {m[3]:+5.1f}')


def own_rail(R):
    feed, tags = [], []
    for key, d in R.items():
        for group, side, z in C.deep_leans(d):
            for n in range(-24, 25, 6):
                k = z + n
                if k > C.end_step(d) - 6 or k not in d['lq'] or k not in d['b'] or 'kSp' not in d['b'][k]:
                    continue
                b, lq = d['b'][k], d['lq'][k]
                feed.append(dict(v=b['kSp'], dep=b['kDep'], rail=rad(b['kRail']), own=abs(lq['xh'][0]), bank=-rad(b['kLean']), twist=-b['kTw'], xh=lq['xh'], b0=lq['b0']))
                tags.append((group, n, side, lq['raw'], abs(lq['xh'][0]) * D))
    path = f'{C.OUT}/beliefs.jsonl'
    with open(path, 'w') as fh:
        for t in feed:
            fh.write(json.dumps(t) + '\n')
    X = C.node('own', path)
    print(f'\nPart 3. Settings made for the believed rail less today\'s, the ankle rest asked, rad. The control: today\'s recomputed against the logged, largest difference {max(abs(x["today"] - t[3]) for x, t in zip(X, tags)):.5f}')
    for want in ('falls', 'backs'):
        print(f'  the leans that {"fell" if want == "falls" else "came back"}: from z | n | deck roll believed | whole | gains alone | aim alone')
        for n in range(-24, 25, 6):
            L = [(x, t) for x, t in zip(X, tags) if t[0] == want and t[1] == n]
            if len(L) < 5:
                continue
            m = lambda f: med(-t[2] * (x[f] - x['today']) for x, t in L)
            print(f'    {n / 60:+.2f} s | {len(L):2d} | {med(t[4] for _, t in L):4.1f} | {m("whole"):+.3f} | {m("gains"):+.3f} | {m("aim"):+.3f}')


if __name__ == '__main__':
    let_go()
    R = C.rides()
    felt(R)
    own_rail(R)
