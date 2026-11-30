#!/usr/bin/env python3
"""3.7c's reader (3.7b's, README §0.8 there; the promise line is 3.7c's). Every number from the raw rows in <scratch>/37c/.

    python3 -I rx.py ident <file...>            the identities (README §0.7, controls 3 and 5) of fold and fresh files
    python3 -I rx.py pilot <fold file...>       per generation: wall, sea and riders' time, σ, best (one fold's files)
    python3 -I rx.py train <fold> <file...>     the fold's best candidate (highest summed score, earliest on a tie), the
                                                members' agreement, its in-sample lines; writes <dir of first>/best-<fold>.json
    python3 -I rx.py test <fold> <file...>      the fold's fresh test rides: per case, and the promise line (fold A)
    python3 -I rx.py lines <A file...> -- <B file...> -- <C file...>   the three lines on the 36 and the decision
    python3 -I rx.py replay <fresh file> <fold> <fold file...>         control 4: a fresh replay against the search rides

The cause rule (3.6y §0.2): a fall is wave if the case's twin vW (3.6j's label) is missing or under 3.6 m/s, else
whitewater if the least froth drag before the escape is at or below -0.1, else balance.
"""
import glob, json, math, os, statistics, sys

H = os.path.dirname(os.path.abspath(__file__))
S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad'
CASES = {c['id']: c for c in json.load(open(f'{H}/results/cases-36y.json'))['cases']}
GUARD = {c['id']: c['guard'] for c in json.load(open(f'{H}/results/coordinator-cases.json'))['cases']}
LASTING = [k for k, c in CASES.items() if c['lasts']]
FOLD_TEST = {'A': 3, 'B': 2, 'C': 1}


def kinds(path, *ks):
    pre = tuple('{"kind":"%s"' % k for k in ks)
    with open(path) as f:
        for line in f:
            if line.startswith(pre): yield json.loads(line)


def cause(case, o):
    if o['lasts']: return 'lasts'
    if o.get('fellAt') is None: return 'never' if not o.get('stood') else 'short'
    tw = CASES[case].get('twinVW')
    if tw is None or tw < 3.6: return 'wave'
    if o.get('frothMin') is not None and o['frothMin'] <= -0.1: return 'whitewater'
    return 'balance'


def frames(path, keep):
    out = {'stand': [], 'f': [], 'o': []}
    for o in kinds(path, 'stand', 'f', 'o'):
        if keep(o):
            o = dict(o); o.pop('rid', None)
            out[o['kind']].append(o)
    return out


def same(x, y):
    """3.6x's rule (ident.py): the same stand, f and o rows; every stand and f field equal; every shared o field equal."""
    if x['stand'] != y['stand']: return 'stand'
    for k in ('f', 'o'):
        if len(x[k]) != len(y[k]): return f'{k} rows {len(x[k])} against {len(y[k])}'
        for p, q in zip(x[k], y[k]):
            fs = (set(p) | set(q)) if k == 'f' else (set(p) & set(q))
            bad = sorted(f for f in fs if p.get(f) != q.get(f))
            if bad: return f'{k} at tS {p.get("tS")}: {bad[:6]}'
    return None if x['f'] else 'no rows'


def j36(seed):
    return f'{S}/36j/scr/off/big_s{seed}.jsonl'


def control(path):
    return next(kinds(path, 'control'))


def lines(rows):
    """rows: [(case id, outcome)] -> the three lines (README §0.6)."""
    bal = [c for c, o in rows if cause(c, o) == 'balance']
    pairs = [(c, o['h25'] - CASES[c]['H']) for c, o in rows if o.get('h25') is not None and CASES[c]['H'] is not None]
    lost = [c for c, o in rows if c in LASTING and not o['lasts']]
    med = statistics.median([d for _, d in pairs]) if pairs else None
    return {'balance': len(bal), 'balanceCases': bal, 'pairs': len(pairs), 'median': med, 'up': sum(1 for _, d in pairs if d > 0),
            'down': sum(1 for _, d in pairs if d < 0), 'lost': lost, 'wave': sum(1 for c, o in rows if cause(c, o) == 'wave'),
            'whitewater': sum(1 for c, o in rows if cause(c, o) == 'whitewater'), 'lasts': sum(1 for _, o in rows if o['lasts']),
            'pass': [len(bal) <= 9, med is not None and med >= 0, not lost]}


def today(cid):
    c = CASES[cid]
    return {'lasts': c['lasts'], 'fellAt': c['fellAt'], 'h25': c['H'], 'cause': c['cause']}


MODE = sys.argv[1]
if MODE == 'ident':
    n = bad = 0
    for p in sys.argv[2:]:
        c = control(p)
        seed = c['seed']
        if c['mode'] == 'fold':
            ctl_rows = list(kinds(p, 'ctl'))
            for w in c['waves']:
                for sc in ('compress:left', 'compress:right'):
                    d = same(frames(p, lambda o: 'rid' not in o and o.get('wave') == w and o.get('script') == sc), frames(j36(seed), lambda o: o.get('wave') == w and o.get('script') == sc))
                    n += 1; bad += d is not None
                    print(f'{os.path.basename(p)} w{w} {sc}: pass rec against 3.6j: {d or "identical"}')
            zs = list(kinds(p, 'zero'))
            for z in zs:
                ok = z['sameAsControl'] and z['parts0']
                n += 1; bad += not ok
                print(f"{os.path.basename(p)} w{z['wave']} {z['script']}: zero reflex as the control: {z['sameAsControl']}, parts all 0: {z['parts0']}, window ticks {z['n']}")
            later = [x for x in ctl_rows if x['gen'] != 'rec']
            nb = sum(1 for x in later if not x['same'])
            n += len(later); bad += nb
            print(f'{os.path.basename(p)}: generation controls identical to pass rec: {len(later) - nb} of {len(later)}')
            miss = list(kinds(p, 'restore'))
            if miss: print(f'{os.path.basename(p)}: restore rows with missing paths: {len(miss)} (first {miss[0]})')
        else:
            w = c['waves'][0]
            for sc in ('compress:left', 'compress:right', 'compress:straight'):
                d = same(frames(p, lambda o: 'rid' not in o and o.get('script') == sc), frames(j36(seed), lambda o: o.get('wave') == w and o.get('script') == sc))
                n += 1; bad += d is not None
                print(f'{os.path.basename(p)} w{w} {sc} no plan against 3.6j: {d or "identical"}')
            for g in c['given']:
                if 'compress:straight' in g['scripts']:
                    tag = f"{g['tag']}@compress:straight"
                    d = same(frames(p, lambda o: o.get('rid') == tag), frames(j36(seed), lambda o: o.get('wave') == w and o.get('script') == 'compress:straight'))
                    rep = next((x for x in kinds(p, 'replay') if x['tag'] == tag), None)
                    acted = rep and rep.get('reflex', {}).get('calls', 0)
                    n += 1; bad += d is not None or bool(acted)
                    print(f'{os.path.basename(p)} w{w} straight with {g["tag"]} against 3.6j: {d or "identical"}; reflex ticks {acted}')
    print(f'\n{n - bad} of {n} hold')

elif MODE == 'pilot':
    for p in sys.argv[2:]:
        c = control(p)
        print(f"{os.path.basename(p)} seed {c['seed']} waves {c['waves']}")
        for x in kinds(p, 'placed'): print(f"  placed w{x['wave']} at wall {x['wall']:.0f} s, rss {x.get('rssMB')} MB, leaves {x['leaves']}")
        for x in kinds(p, 'cost'): print(f"  cost {x['at']} w{x['wave']}: sea {x['seaMs'] / 1000:.1f} s, riders {x['rideMs'] / 1000:.1f} s, {x['riders']} riders, {x['steps']} steps")
        for x in kinds(p, 'scales'): print(f"  scales {x['group']}: {dict(zip(x['names'], [round(v, 5) for v in x['scales']]))} over {x['ticks']} ticks")
        for x in kinds(p, 'gen'): print(f"  gen {x['group']} {x['gen']}: {x['seconds']:.0f} s (sea {x['seaMs'] / 1000:.0f}, riders {x['rideMs'] / 1000:.0f}), sigma {x['sigma']}, best {x['best']} at {x['bestAt']}, gen best {x['genBest']}")

elif MODE in ('train', 'replay'):
    fold = sys.argv[2] if MODE == 'train' else None
    files = sys.argv[3:] if MODE == 'train' else sys.argv[4:]
    if MODE == 'replay':
        fresh, fold = sys.argv[2], sys.argv[3]
    cands = {}
    for p in files:
        for x in kinds(p, 'cand'):
            if x['group'] != fold: continue
            key = (x['gen'], x['k'])
            if key in cands and (cands[key]['score'] != x['score'] or cands[key]['x'] != x['x']):
                print(f'MEMBERS DISAGREE at {key}')
            cands.setdefault(key, x)
    best = max(cands.values(), key=lambda x: (x['score'], -x['n']))
    # Each ride with its own process's seed (the rid names the wave, not the seed).
    rides = [dict(x, seed=control(p)['seed'], src=p) for p in files for x in kinds(p, 'ride') if x['group'] == fold and x['gen'] == best['gen'] and x['k'] == best['k']]
    scales = next(x['scales'] for p in files for x in kinds(p, 'scales') if x['group'] == fold)
    if MODE == 'replay':
        c = control(fresh)
        n = bad = 0
        for sc in ('compress:left', 'compress:right'):
            mine = next(x for x in rides if x['wave'] == c['waves'][0] and x['script'] == sc and x['seed'] == c['seed'])
            d = same(frames(fresh, lambda o: o.get('rid') == f'{fold}@{sc}'), frames(mine['src'], lambda o: o.get('rid') == mine['rid']))
            n += 1; bad += d is not None
            print(f"fresh {fold} s{c['seed']} w{c['waves'][0]} {sc} against search ride {mine['rid']}: {d or 'identical'}")
        print(f'{n - bad} of {n} hold')
        sys.exit(0)
    gens = sorted({k[0] for k in cands})
    print(f'fold {fold}: {len(cands)} candidates over {len(gens)} generations; best at gen {best["gen"]} k {best["k"]} (n {best["n"]}), summed score {best["score"]:.4f}')
    for upto in (16, 32, 64, 128, 256, 384, 512, 640, 768, 1024):
        sub = [x['score'] for x in cands.values() if x['n'] <= upto]
        if sub and upto <= max(x['n'] for x in cands.values()): print(f'  best within {upto} candidates: {max(sub):.2f}')
    rows = []
    for x in rides:
        rows.append((f"big:s{x['seed']}:w{x['wave']}:{x['script']}", x))
    rows.sort(key=lambda r: CASES[r[0]]['n'])
    assert len({c for c, _ in rows}) == len(rows) == 24, len(rows)
    print(f'  rides of the best: {len(rows)}')
    for cid, o in rows:
        t = today(cid)
        print(f"  {cid}: today {CASES[cid]['today']} H {t['h25']}; reflex {cause(cid, o)}{'' if o['lasts'] else ' at %.2f' % o['fellAt'] if o['fellAt'] is not None else ''} H {o['h25']} V {o['v25']} R {o['lowest']}; clamp {o['reflex']['partClamp']}")
    L = lines(rows)
    T = lines([(cid, {'lasts': CASES[cid]['lasts'], 'fellAt': CASES[cid]['fellAt'], 'h25': CASES[cid]['H'], 'frothMin': CASES[cid].get('frothMin', 0), 'stood': True}) for cid, _ in rows])
    print(f"  in sample: balance falls {L['balance']} (today {T['balance']}), paired H median {L['median']} over {L['pairs']} ({L['up']} up / {L['down']} down), lasting lost {L['lost']}, lasts {L['lasts']} (today {T['lasts']}), wave {L['wave']}, whitewater {L['whitewater']}")
    out = {'fold': fold, 'gen': best['gen'], 'k': best['k'], 'n': best['n'], 'score': best['score'], 'x': best['x'], 'scales': scales}
    json.dump(out, open(os.path.join(os.path.dirname(files[0]), f'best-{fold}.json'), 'w'))
    print(f"  x: {[round(v, 4) for v in best['x']]}")

elif MODE == 'test':
    fold = sys.argv[2]
    rows = []
    for p in sys.argv[3:]:
        c = control(p)
        assert c['seed'] == FOLD_TEST[fold], (p, c['seed'])
        for x in kinds(p, 'replay'):
            if x['tag'] in (f'{fold}@compress:left', f'{fold}@compress:right'):
                rows.append((f"big:s{c['seed']}:w{x['wave']}:{x['script']}", x))
    rows.sort(key=lambda r: CASES[r[0]]['n'])
    for cid, o in rows:
        t = today(cid)
        print(f"  {cid}: today {CASES[cid]['today']} H {t['h25']}; reflex {cause(cid, o)}{'' if o['lasts'] else ' at %.2f' % o['fellAt'] if o['fellAt'] is not None else ''} H {o['h25']} V {o['v25']} R {o['lowest']}; clamp {o['reflex']['partClamp']} lean {o['reflex']['leanClamp']} twistAsk {o['reflex']['twistAskClamp']}")
    L = lines(rows)
    tb = sum(1 for cid, _ in rows if CASES[cid]['cause'] == 'balance' and not CASES[cid]['lasts'])
    print(f"fold {fold} on seed {FOLD_TEST[fold]} ({len(rows)} turns): balance falls {L['balance']} (today {tb}), paired H median {L['median']} over {L['pairs']} ({L['up']} up / {L['down']} down), lasting lost {L['lost']}, lasts {L['lasts']}, wave {L['wave']}, whitewater {L['whitewater']}")
    if fold == 'A':
        ok = L['balance'] <= tb / 2 and L['median'] is not None and L['median'] >= 0 and not L['lost'] and len(rows) == 12
        print(f"3.7c's promise line (balance falls <= {tb / 2:g}, the paired H median >= 0, no lasting ride lost): {'MET' if ok else 'NOT MET'}")

elif MODE == 'lines':
    parts = ' '.join(sys.argv[2:]).split(' -- ')
    rows = []
    for fold, chunk in zip('ABC', parts):
        for p in chunk.split():
            c = control(p)
            assert c['seed'] == FOLD_TEST[fold]
            for x in kinds(p, 'replay'):
                if x['tag'] in (f'{fold}@compress:left', f'{fold}@compress:right'):
                    rows.append((f"big:s{c['seed']}:w{x['wave']}:{x['script']}", x))
    assert len(rows) == 36 and len({c for c, _ in rows}) == 36, len(rows)
    L = lines(rows)
    print(f"the 36 out of sample: 1. balance falls {L['balance']} (line <= 9, today 19): {'passes' if L['pass'][0] else 'fails'}")
    print(f"  2. paired H median {L['median']} over {L['pairs']} pairs ({L['up']} up / {L['down']} down): {'passes' if L['pass'][1] else 'fails'}")
    print(f"  3. lasting rides lost {L['lost']}: {'passes' if L['pass'][2] else 'fails'}")
    print(f"  beside: lasts {L['lasts']} (today 5), wave {L['wave']} (today 12), whitewater {L['whitewater']}")
    print(f"decision: {'A reflex carries' if all(L['pass']) else 'Not with this reflex'}")

if MODE == 'compare':
    # python3 -I rx.py compare <best-A.json> <best-B.json> <best-C.json>: the three reflexes' values (beside, §0.6).
    bs = [json.load(open(p)) for p in sys.argv[2:5]]
    names = 'ABC'
    def corr(a, b):
        ma, mb = sum(a) / len(a), sum(b) / len(b)
        sa = math.sqrt(sum((x - ma) ** 2 for x in a)); sb = math.sqrt(sum((x - mb) ** 2 for x in b))
        return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / (sa * sb)
    for part, sl in (('all 48', slice(0, 48)), ('planned 24', slice(0, 24)), ('feedback 24', slice(24, 48))):
        for i in range(3):
            for j in range(i + 1, 3):
                a, b = bs[i]['x'][sl], bs[j]['x'][sl]
                agree = sum(1 for x, y in zip(a, b) if x * y > 0)
                print(f'{part}: {names[i]} vs {names[j]}: Pearson {corr(a, b):+.3f}, same sign {agree} of {len(a)}')
    CH = ['ankle', 'twist', 'lean', 'twistAsked', 'depth', 'foreAft']; B = [0.25, 100, 50, 0.87, 0.3, 1]
    for k, b in enumerate(bs):
        x = b['x']
        print(f"{names[k]} (gen {b['gen']} k {b['k']}): planned (knots tS 1.4/1.8/2.2/2.6, toward the steer; rad, N m, deg, rad, m, trim share)")
        for c in range(6): print(f"   {CH[c]}: {[round(x[4 * c + i] * B[c], 3) for i in range(4)]}")
        print('   feedback x (rows ankle, lean, depth, foreAft; columns bank, bankRate, roll, rollRate, yawRate, twist):')
        for r in range(4): print('     ', [round(v, 3) for v in x[24 + 6 * r: 30 + 6 * r]])
