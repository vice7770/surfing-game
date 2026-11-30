#!/usr/bin/env python3
"""3.7a's reader (README §0.3-§0.7). Written for this round; it reads only raw rows and the two case tables.

    python3 -I la.py control  <scratch>   Q7.4: 3.6y's outcomes re-read (the no-plan controls against 3.6j's labels, the
                                          library's diagonal) and 3.6y's registered chooser, oracle and leave-one-seed-out
                                          picks reproduced against <scratch>/36y/part3.json; no `ahead` row is read
    python3 -I la.py features <scratch>   the `ahead` rows of the 36 no-plan rides (amendment 1's listing; no chooser)
    python3 -I la.py read     <scratch> [--json out.json]   the choosers, their three lines, the signal, the decision
    python3 -I la.py twpick   <scratch>   the test wave's C-B picks (all 36 cases as training), written to tw/plans/

Inputs (<scratch> = the session scratchpad):
  <scratch>/36y/matrix/s<seed>w<wave>.jsonl   3.6y's matrix: a `replay` row per ride (`ctl:<script>`, `lib:<case>@<script>`,
                                              `cmd:...`, the last unread) and a `sense` row per ride
  <scratch>/36y/library.json                  3.6y's library (the 23 kept plans and their values)
  <scratch>/36la/ahead/s<seed>w<wave>.jsonl   this round's no-plan rides with the `sense` and `ahead` rows
  results/cases-36y.json                      3.6y's case table (3.6j's labels: outcome, fall time, cause, twin, H today,
                                              target, guard); results/coordinator-cases.json (targets and guards, checked)
The cause of a fall (3.6y §0.2): wave if the case's twin vW at +0.7 s is missing or under 3.6 m/s, else whitewater if
frothMin <= -0.1, else balance.
"""
import json, math, os, statistics as st, sys

MODE, S = sys.argv[1], sys.argv[2]
OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
HERE = os.path.dirname(os.path.abspath(__file__))
CASES = json.load(open(f'{HERE}/results/cases-36y.json'))['cases']
COORD = {c['id']: c for c in json.load(open(f'{HERE}/results/coordinator-cases.json'))['cases']}
BY = {c['id']: c for c in CASES}
IDS = [c['id'] for c in sorted(CASES, key=lambda c: c['n'])]
N = {c['id']: c['n'] for c in CASES}
WAVES = sorted({(c['seed'], c['wave']) for c in CASES})


def wave(cid):
    _, s, w, _ = cid.split(':', 3)
    return (int(s[1:]), int(w[1:]))


def script(cid):
    return cid.split(':', 3)[3]


def rows(path, kind):
    head = '{"kind":"%s"' % kind
    with open(path) as f:
        return [json.loads(l) for l in f if l.startswith(head)]


# ---------------------------------------------------------------------------------------------------------------
# 3.6y's outcomes: M[(plan case or None, case)] = the replay row (its outcome).
# ---------------------------------------------------------------------------------------------------------------
M = {}
SENSE36 = {}
for s, w in WAVES:
    p = f'{S}/36y/matrix/s{s}w{w}.jsonl'
    for o in rows(p, 'replay'):
        tag = o['tag']
        j = f'big:s{s}:w{w}:{o["script"]}'
        if tag.startswith('ctl:'): M[(None, j)] = o
        elif tag.startswith('lib:'):
            i, sc = tag[4:].rsplit('@', 1)
            assert sc == o['script']
            M[(i, j)] = o
    for o in rows(p, 'sense'):
        if 'rid' not in o: SENSE36[f'big:s{s}:w{w}:{o["script"]}'] = o
LIB = json.load(open(f'{S}/36y/library.json'))['library']
KEPT = [i for i in IDS if LIB[i]['kept']]


def cause(o, j):
    if o['lasts']: return None
    if o['fellAt'] is None: return 'cut'
    tw = BY[j]['twinVW']
    if tw is None or tw < 3.6: return 'wave'
    return 'whitewater' if o['frothMin'] <= -0.1 else 'balance'


def score(o, j):
    """3.6x's registered score (its §0.4) with the case's own guard (the oracle's)."""
    if not o['stood'] or o['lowest'] is None: return -1
    if o['lasts'] and o['h25'] is not None and o['v25'] is not None:
        return (4000 if o['v25'] >= BY[j]['guard'] else 2000) + o['h25'] + 0.001 * o['lowest']
    return 100 * (o['fellAt'] or 0) + o['lowest']


def lines(pick):
    """Rule 9's first three lines (3.6y Part 3's), from the matrix ride of each pick, paired with today (3.6j's labels)."""
    rid = {j: M[(pick[j], j)] for j in IDS if pick.get(j)}
    bal = [j for j, o in rid.items() if cause(o, j) == 'balance']
    pairs = [(j, o['h25'] - BY[j]['H']) for j, o in rid.items() if o['h25'] is not None and BY[j]['H'] is not None]
    med = st.median([d for _, d in pairs]) if pairs else None
    lost = [j for j in IDS if BY[j]['lasts'] and not (j in rid and rid[j]['lasts'])]
    ok = [len(bal) <= 9, med is not None and med >= 0, not lost]
    return {'balance': len(bal), 'wave': sum(1 for j, o in rid.items() if cause(o, j) == 'wave'),
            'whitewater': sum(1 for j, o in rid.items() if cause(o, j) == 'whitewater'),
            'lasts': sum(1 for o in rid.values() if o['lasts']), 'pairs': len(pairs), 'median': med,
            'up': sum(1 for _, d in pairs if d > 0), 'down': sum(1 for _, d in pairs if d < 0), 'lost': lost, 'pass': ok, 'all': all(ok)}


def zscore(feats, names):
    mu = {k: st.mean(feats[c][k] for c in IDS) for k in names}
    sd = {k: st.pstdev([feats[c][k] for c in IDS]) for k in names}
    return {c: [(feats[c][k] - mu[k]) / sd[k] for k in names] for c in IDS}, mu, sd


def senses24(o):
    f = {f'sense[{k}]': v for k, v in enumerate(o['sense'])}
    for k in ('speed', 'depth', 'rail'): f[k] = o[k]
    for k, v in enumerate(o['est']): f[f'est[{k}]'] = v
    return f


F24 = ['sense[%d]' % k for k in range(9)] + ['speed', 'depth', 'rail'] + ['est[%d]' % k for k in range(12)]
AHEAD = ['aH1', 'aH2', 'aH3', 'aH4', 'aS1', 'aS2', 'aS3', 'aS4', 'tH2', 'tH4', 'tS2', 'tS4', 'sAlong', 'sAcross', 'hLow']


def nn(j, Z, cands):
    """The nearest candidate case to j (Euclidean in Z), a tie to the earlier case in the table."""
    return min(cands, key=lambda i: (math.dist(Z[i], Z[j]), N[i])) if cands else None


def lowo_nn(Z):
    return {j: nn(j, Z, [i for i in KEPT if wave(i) != wave(j)]) for j in IDS}


def oracle():
    out = {}
    for j in IDS:
        c = [i for i in KEPT if wave(i) != wave(j)]
        out[j] = max(c, key=lambda i: (score(M[(i, j)], j), -N[i]))
    return out


def vote_pick(j, Z, plans, neigh_of):
    """C-B: per plan, the share of its 5 neighbour cases on which it lasted (the matrix); the highest; a tie to the plan
    whose own case is nearest j, then to the earlier plan in the table."""
    votes = {}
    for i in plans:
        nb = neigh_of(i)
        votes[i] = sum(1 for k in nb if M[(i, k)]['lasts']) / len(nb)
    best = max(plans, key=lambda i: (votes[i], -math.dist(Z[i], Z[j]), -N[i]))
    return best, votes


def five(j, Z, allow):
    c = [k for k in IDS if allow(k)]
    return sorted(c, key=lambda k: (math.dist(Z[k], Z[j]), N[k]))[:5]


def poisson_binomial_tail(ps, x):
    dist = [1.0]
    for p in ps:
        nxt = [0.0] * (len(dist) + 1)
        for k, q in enumerate(dist):
            nxt[k] += q * (1 - p)
            nxt[k + 1] += q * p
        dist = nxt
    return sum(dist[x:])


def signal(pick, cases):
    """How often the chosen plan lasts, against a uniform random pick among the same candidates (kept, other waves)."""
    hit = sum(1 for j in cases if M[(pick[j], j)]['lasts'])
    ps = [sum(1 for i in KEPT if wave(i) != wave(j) and M[(i, j)]['lasts']) / sum(1 for i in KEPT if wave(i) != wave(j)) for j in cases]
    return {'hits': hit, 'of': len(cases), 'chance': sum(ps), 'p': poisson_binomial_tail(ps, hit)}


fm = lambda x, n=2: '-' if x is None else f'{x:.{n}f}'
outs = lambda o, j: 'lasts' if o['lasts'] else f"{cause(o, j)} at {fm(o['fellAt'])}"

# ---------------------------------------------------------------------------------------------------------------
if MODE == 'control':
    print('# 3.7a control 4: 3.6y\'s outcomes re-read with this round\'s reader\n')
    assert all(COORD[j]['target'] == BY[j]['target'] and COORD[j]['guard'] == BY[j]['guard'] for j in IDS)
    print(f'- cases: {len(IDS)}; targets and guards equal to the coordinator\'s table on {len(IDS)} of {len(IDS)}')
    n_ctl = sum(1 for j in IDS if (None, j) in M)
    bad = []
    for j in IDS:
        o, c = M[(None, j)], BY[j]
        same = o['lasts'] == c['lasts'] and (c['lasts'] or (abs(o['fellAt'] - c['fellAt']) < 1e-3 and cause(o, j) == c['cause'])) and abs((o['lowest'] or 0) - (c['lowest'] or 0)) < 1e-4
        if not same: bad.append(j)
    print(f'- the matrix\'s no-plan controls: {n_ctl} of 36 read; equal to 3.6j\'s labels (outcome, fall time, cause, lowest) on {n_ctl - len(bad)}' + (f'; differ: {bad}' if bad else ''))
    n_pl = sum(1 for (i, j) in M if i is not None)
    print(f'- planned rides read: {n_pl} (23 kept x 36 = {len(KEPT) * 36}); kept plans: {len(KEPT)}')
    diag = [i for i in KEPT if M[(i, i)]['lasts']]
    print(f'- the diagonal: {len(diag)} of {len(KEPT)} kept plans last on their own case')
    Z24, _, _ = zscore({j: senses24(SENSE36[j]) for j in IDS}, F24)
    P3 = json.load(open(f'{S}/36y/part3.json'))
    assert P3['features'] == F24, 'the 24 features differ from 3.6y\'s registration'
    mine = {'chooser (leave one wave out)': lowo_nn(Z24), 'oracle (other waves)': oracle(),
            'chooser (leave one seed out)': {j: nn(j, Z24, [i for i in KEPT if wave(i)[0] != wave(j)[0]]) for j in IDS}}
    for k, pick in mine.items():
        same = sum(1 for j in IDS if pick[j] == P3['picks'][k][j])
        L = lines(pick)
        print(f'- {k}: picks equal to 3.6y\'s on {same} of 36; lines: balance {L["balance"]}, median {fm(L["median"])} '
              f'({L["pairs"]} pairs), lost {len(L["lost"])}; 3.6y\'s: balance {P3["lines"][k]["balance"]}, '
              f'median {fm(P3["lines"][k]["median"])}, lost {len(P3["lines"][k]["lost"])}')
    sig = signal(mine['chooser (leave one wave out)'], [j for j in IDS if BY[j]['cause'] != 'wave'])
    print(f'- 3.6y\'s chooser, signal on the 24 cases the wave does not take: its pick lasts on {sig["hits"]} of 24, '
          f'chance {sig["chance"]:.2f}, P(random >= {sig["hits"]}) = {sig["p"]:.4f}')
    sys.exit(0)

# The `ahead` rows (this round) and their sense rows.
AH, SN = {}, {}
for s, w in WAVES:
    p = f'{S}/36la/ahead/s{s}w{w}.jsonl'
    if not os.path.exists(p): continue
    for o in rows(p, 'ahead'):
        if 'rid' not in o: AH[f'big:s{s}:w{w}:{o["script"]}'] = o
    for o in rows(p, 'sense'):
        if 'rid' not in o: SN[f'big:s{s}:w{w}:{o["script"]}'] = o

if MODE == 'features':
    print('# 3.7a amendment 1: the `ahead` rows of the 36 no-plan rides (no outcome, no chooser)\n')
    miss = [j for j in IDS if j not in AH]
    print(f'- `ahead` rows: {len(AH)} of 36' + (f' (missing: {miss})' if miss else ''))
    same_tick = sum(1 for j in AH if abs(AH[j]['t'] - SN[j]['t']) < 1e-9)
    print(f'- on the `sense` row\'s tick: {same_tick} of {len(AH)}; tS of the tick: {sorted({round(AH[j]["tS"], 4) for j in AH})}')
    eq = sum(1 for j in AH if j in SENSE36 and SN[j] == SENSE36[j])
    print(f'- this round\'s `sense` rows equal to 3.6y\'s matrix `sense` rows (every field): {eq} of {len(AH)}')
    sides = sum(1 for j in AH if AH[j]['side'] == (1 if j.endswith('left') else -1))
    print(f'- the stick\'s sign on the tick: +1 on the left turns and -1 on the right: {sides} of {len(AH)}')
    print('\n| feature | min | max | sd (population) | equal on all 36 | the two sides of a wave differ on |')
    print('| --- | --- | --- | --- | --- | --- |')
    for k in AHEAD:
        xs = [AH[j]['feats'][k] for j in AH]
        dif = sum(1 for s, w in WAVES if f'big:s{s}:w{w}:compress:left' in AH and AH[f'big:s{s}:w{w}:compress:left']['feats'][k] != AH[f'big:s{s}:w{w}:compress:right']['feats'][k])
        print(f'| `{k}` | {min(xs):.5g} | {max(xs):.5g} | {st.pstdev(xs):.5g} | {"yes" if len(set(xs)) == 1 else "no"} | {dif} of 18 waves |')
    reg = [b for o in AH.values() for b in [o['under']] + [o[f'aB{d}'] for d in (1, 2, 3, 4)] + [o['tB2'], o['tB4']]]
    print(f'\n- the samples\' regimes: { {r: sum(1 for b in reg if b[0] == r) for r in sorted({b[0] for b in reg})} }; breaking > 0 on {sum(1 for b in reg if b[1] > 0)} of {len(reg)}')
    print(f'- the board\'s height above eta(p), m: {min(o["above"] for o in AH.values()):.4f} to {max(o["above"] for o in AH.values()):.4f}')
    print('FEATURES_AHEAD =', json.dumps([k for k in AHEAD if len({AH[j]['feats'][k] for j in AH}) > 1]))
    sys.exit(0)

# ---------------------------------------------------------------------------------------------------------------
# The read (registered in README §0.4-§0.5 and amendment 1).
# ---------------------------------------------------------------------------------------------------------------
FA = json.loads(os.environ['FEATURES_AHEAD']) if 'FEATURES_AHEAD' in os.environ else AHEAD
assert all(j in AH for j in IDS) and all(SN[j] == SENSE36[j] for j in IDS)
RAW = {j: {**senses24(SENSE36[j]), **AH[j]['feats']} for j in IDS}
ZALL, MU, SD = zscore(RAW, F24 + FA)
Z24, _, _ = zscore(RAW, F24)
ZA0, _, _ = zscore(RAW, FA)


def cb(Z, own_wave_out=False):
    picks, info = {}, {}
    for j in IDS:
        plans = [i for i in KEPT if wave(i) != wave(j)]
        if own_wave_out:
            neigh = lambda i: five(j, Z, lambda k: wave(k) != wave(j) and wave(k) != wave(i))
        else:
            nb = five(j, Z, lambda k: wave(k) != wave(j))
            neigh = lambda i: nb
        best, votes = vote_pick(j, Z, plans, neigh)
        picks[j] = best
        top = max(votes.values())
        info[j] = {'vote': top, 'tied': sum(1 for v in votes.values() if v == top), 'neigh': None if own_wave_out else neigh(None)}
    return picks, info


CB, CBI = cb(ZALL)
CBp, _ = cb(ZALL, own_wave_out=True)
CB24, _ = cb(Z24)
choosers = {'C-B (primary)': CB, 'C-A': lowo_nn(ZALL), 'C-A0': lowo_nn(ZA0), "C-B' (beside)": CBp, 'C-B24 (beside)': CB24,
            '3.6y chooser (reference)': lowo_nn(Z24)}
res = {k: lines(v) for k, v in choosers.items()}
non_wave = [j for j in IDS if BY[j]['cause'] != 'wave']
sig = {k: {'24': signal(v, non_wave), '36': signal(v, IDS)} for k, v in choosers.items()}
today = {'balance': sum(1 for j in IDS if BY[j]['cause'] == 'balance'), 'wave': sum(1 for j in IDS if BY[j]['cause'] == 'wave'),
         'lasts': sum(1 for j in IDS if BY[j]['lasts'])}
decision = 'Predictable with the face ahead' if res['C-B (primary)']['all'] else 'Still not chosen'
print('# 3.7a: the choosers that look ahead\n')
print(f'*Features: 3.6y\'s 24 and the `ahead` list ({len(FA)}), z-scored over the 36. Candidates: the {len(KEPT)} kept plans of other waves. '
      'The ride of a pick is its 3.6y matrix ride. Balance falls by 3.6y §0.2\'s rule.*\n')
print('| | today | ' + ' | '.join(res) + ' |')
print('| --- | --- | ' + ' | '.join('---' for _ in res) + ' |')
pf = lambda b: 'pass' if b else 'fail'
print(f"| 1. balance falls (line <= 9) | {today['balance']} | " + ' | '.join(f"{r['balance']} ({pf(r['pass'][0])})" for r in res.values()) + ' |')
print('| 2. paired H tS 1.0 -> 2.5, median (line >= 0) | - | ' + ' | '.join(f"{fm(r['median'])} ({r['pairs']} pairs, {r['up']} up / {r['down']} down; {pf(r['pass'][1])})" for r in res.values()) + ' |')
print('| 3. lasting rides lost (line 0) | - | ' + ' | '.join(f"{len(r['lost'])} ({pf(r['pass'][2])}{': ' + ', '.join(x.replace('big:', '').replace(':compress:', ' ') for x in r['lost']) if r['lost'] else ''})" for r in res.values()) + ' |')
print(f"| whitewater falls (beside) | 0 | " + ' | '.join(str(r['whitewater']) for r in res.values()) + ' |')
print(f"| wave falls (beside) | {today['wave']} | " + ' | '.join(str(r['wave']) for r in res.values()) + ' |')
print(f"| rides that last | {today['lasts']} | " + ' | '.join(str(r['lasts']) for r in res.values()) + ' |')
print('| signal: the pick lasts, of the 24 the wave does not take (chance; P) | - | ' + ' | '.join(f"{s['24']['hits']} ({s['24']['chance']:.2f}; {s['24']['p']:.3f})" for s in sig.values()) + ' |')
print(f'\n**The decision (registered, on C-B): {decision}.**\n')
print('| case | today (H) | C-B: plan (vote, tied) -> ride (H) | C-A: plan (distance) -> ride (H) | C-A0: plan (distance) -> ride (H) |')
print('| --- | --- | --- | --- | --- |')
for j in IDS:
    cells = []
    for k, Z in (('C-B (primary)', None), ('C-A', ZALL), ('C-A0', ZA0)):
        i = choosers[k][j]; o = M[(i, j)]
        tag = f"{CBI[j]['vote']:.1f}, {CBI[j]['tied']}" if Z is None else f'{math.dist(Z[i], Z[j]):.2f}'
        cells.append(f"#{N[i]} ({tag}) -> {outs(o, j)} ({fm(o['h25'], 1)})")
    print(f"| #{N[j]} `{j.replace('big:', '')}` | {BY[j]['today']} ({fm(BY[j]['H'], 1)}) | " + ' | '.join(cells) + ' |')
# How far apart the cases sit (§3 of the README).
d_all = lambda Z, j: min(math.dist(Z[i], Z[j]) for i in KEPT if wave(i) != wave(j))
print('\n| features | nearest other-wave kept case, the 24 the wave does not take: median (range) | the 12 wave-fall cases |')
print('| --- | --- | --- |')
for name, Z in (('24 + ahead', ZALL), ('ahead alone', ZA0), ('3.6y\'s 24', Z24)):
    a = [d_all(Z, j) for j in non_wave]; b = [d_all(Z, j) for j in IDS if j not in non_wave]
    print(f'| {name} | {st.median(a):.2f} ({min(a):.2f}-{max(a):.2f}) | {st.median(b):.2f} ({min(b):.2f}-{max(b):.2f}) |')
same_side = sum(1 for s, w in WAVES if CB[f'big:s{s}:w{w}:compress:left'] == CB[f'big:s{s}:w{w}:compress:right'])
print(f'\nC-B picks the same plan on both sides of {same_side} of 18 waves; C-A on '
      f"{sum(1 for s, w in WAVES if choosers['C-A'][f'big:s{s}:w{w}:compress:left'] == choosers['C-A'][f'big:s{s}:w{w}:compress:right'])}.")
from collections import Counter
print('C-B\'s picks by plan:', dict(Counter(f'#{N[i]}' for i in CB.values()).most_common()))
if OUT:
    json.dump({'features24': F24, 'featuresAhead': FA, 'kept': KEPT, 'decision': decision, 'lines': res, 'signal': sig,
               'picks': choosers, 'cb': CBI, 'z': {'mean': MU, 'sd': SD}}, open(OUT, 'w'), indent=1)
    if MODE == 'read' and res['C-B (primary)']['all']:
        os.makedirs(f'{S}/36la/confirm', exist_ok=True)
        by = {}
        for j, i in CB.items(): by.setdefault(wave(j), []).append({'tag': f'pick:{i}>{j}', 'script': script(j), 'values': LIB[i]['values']})
        for (s, w), plans in by.items(): json.dump(plans, open(f'{S}/36la/confirm/s{s}w{w}.plans.json', 'w'))

if MODE == 'twpick':
    os.makedirs(f'{S}/36la/tw/plans', exist_ok=True)
    for tw in ('catch', 'ride'):
        for side in ('left', 'right'):
            p = f'{S}/36la/tw/off/tw-{tw}_compress_{side}.jsonl'
            a, sn = rows(p, 'ahead')[0], rows(p, 'sense')[0]
            raw = {**senses24(sn), **a['feats']}
            z = [(raw[k] - MU[k]) / SD[k] for k in F24 + FA]
            nb = sorted(IDS, key=lambda k: (math.dist(ZALL[k], z), N[k]))[:5]
            votes = {i: sum(1 for k in nb if M[(i, k)]['lasts']) / 5 for i in KEPT}
            best = max(KEPT, key=lambda i: (votes[i], -math.dist(ZALL[i], z), -N[i]))
            json.dump({f'compress:{side}': LIB[best]['values']}, open(f'{S}/36la/tw/plans/{tw}_{side}.json', 'w'))
            print(f'tw-{tw}:compress:{side}: tick tS {a["tS"]:.4f}; neighbours {[f"#{N[k]} ({math.dist(ZALL[k], z):.2f})" for k in nb]}; '
                  f'pick #{N[best]} {best} (vote {votes[best]:.1f}, tied {sum(1 for v in votes.values() if v == votes[best])})')
