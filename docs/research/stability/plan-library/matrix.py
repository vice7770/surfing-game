#!/usr/bin/env python3
"""3.6y Parts 2 and 3's read (README §0.6, §0.7, and the amendment that registers the features).

    python3 -I matrix.py features <scratch> <cases.json>              (the `sense` rows of the no-plan controls only)
    python3 -I matrix.py read <scratch> <cases.json> [--json out.json] (the matrix, the chooser, the oracle, the decision)

Inputs: `<scratch>/36y/matrix/s<seed>w<wave>.jsonl` (MODE=matrix: a `replay` row per ride, tagged `lib:<case>@<script>`,
`cmd:<case>@<script>` or `ctl:<script>`; a `sense` row per ride), `<scratch>/36y/library.json`, the cases (3.6j's labels).
The cause of a fall (§0.2): wave if the case's twin vW at +0.7 s is missing or under 3.6 m/s, else whitewater if frothMin
<= -0.1, else balance. The score (3.6x's §0.4) with the case's own guard. 'Meets' = lasts, H >= target, V >= guard.
"""
import collections, json, math, os, statistics as st, sys

MODE, S, CASES = sys.argv[1], sys.argv[2], sys.argv[3]
OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
C = json.load(open(CASES))['cases']
byid = {c['id']: c for c in C}
order = {c['id']: c['n'] for c in C}
wave_of = lambda cid: tuple(int(x[1:]) for x in cid.split(':')[1:3])
TWIN_LINE, FROTH_LINE = 3.6, -0.1


def load(kind):
    """{case: row} of `kind` rows ('replay' or 'sense') from every matrix file; the key of a planned ride is (plan tag, case)."""
    out = {}
    for c in sorted({wave_of(c['id']) for c in C}):
        p = f'{S}/36y/matrix/s{c[0]}w{c[1]}.jsonl'
        if not os.path.exists(p): continue
        for line in open(p):
            if not line.startswith('{"kind":"%s"' % kind): continue
            o = json.loads(line)
            if kind == 'sense':
                if 'rid' in o: continue
                out[f"big:s{c[0]}:w{o['wave']}:{o['script']}"] = o
            else:
                tag, sc = o['tag'].rsplit('@', 1) if '@' in o['tag'] else (o['tag'], o['script'])
                j = f"big:s{c[0]}:w{c[1]}:{o['script']}"
                out[('none' if tag.startswith('ctl:') else tag, j)] = o
    return out


# ---------------------------------------------------------------------------------------------------------------
# The features (registered in the amendment from this listing; reads only the no-plan `sense` rows).
# ---------------------------------------------------------------------------------------------------------------
def raw_features(o):
    f = {f'sense[{k}]': v for k, v in enumerate(o['sense'])}
    for k in ('speed', 'depth', 'rail', 'tilt', 'face'): f[k] = o[k]
    for k, v in enumerate(o['est']): f[f'est[{k}]'] = v
    return f


SENSE = load('sense')
missing = [c['id'] for c in C if c['id'] not in SENSE]
F = {cid: raw_features(SENSE[cid]) for cid in byid if cid in SENSE}
names = list(next(iter(F.values())).keys()) if F else []
varying = [k for k in names if len({F[c][k] for c in F}) > 1]
if MODE == 'features':
    print(f'sense rows of no-plan rides: {len(F)} of 36 (missing: {missing})')
    print(f'candidate numbers: {len(names)}; equal on all cases: {[k for k in names if k not in varying]}')
    for k in names:
        xs = [F[c][k] for c in F]
        print(f'  {k}: min {min(xs):.6g} max {max(xs):.6g} sd {st.pstdev(xs):.6g}' + ('' if k in varying else '  (equal: left out)'))
    print('tS of the tick:', sorted({round(SENSE[c]['tS'], 4) for c in SENSE}))
    print('the same no-plan senses on both sides of a wave (first 9 senses equal):',
          sum(1 for c in F if c.endswith('left') and c.replace('left', 'right') in F and SENSE[c]['sense'] == SENSE[c.replace('left', 'right')]['sense']), 'waves')
    print('FEATURES =', json.dumps(varying))
    sys.exit(0)

# ---------------------------------------------------------------------------------------------------------------
# The read.
# ---------------------------------------------------------------------------------------------------------------
FEATURES = json.loads(os.environ['FEATURES']) if 'FEATURES' in os.environ else varying
LIB = json.load(open(f'{S}/36y/library.json'))
lib = LIB['library']
kept = [cid for cid in sorted(lib, key=lambda x: order[x]) if lib[cid]['kept']]
RP = load('replay')


def cause(o, j):
    if o['lasts']: return None
    if o['fellAt'] is None: return 'cut'
    tw = byid[j]['twinVW']
    if tw is None or tw < TWIN_LINE: return 'wave'
    return 'whitewater' if o['frothMin'] <= FROTH_LINE else 'balance'


def score(o, j):
    if not o['stood'] or o['lowest'] is None: return -1
    if o['lasts'] and o['h25'] is not None and o['v25'] is not None: return (4000 if o['v25'] >= byid[j]['guard'] else 2000) + o['h25'] + 0.001 * o['lowest']
    return 100 * (o['fellAt'] or 0) + o['lowest']


def meets(o, j):
    c = byid[j]
    return bool(o['lasts'] and o['h25'] is not None and o['h25'] >= c['target'] and o['v25'] is not None and o['v25'] >= c['guard'])


def ride(i, j):
    return RP.get((f'lib:{i}', j))


fm = lambda x, n=1: '-' if x is None else f'{x:.{n}f}'
out = lambda o, j: '-' if o is None else ('lasts' if o['lasts'] else f"{cause(o, j)} at {fm(o['fellAt'], 2)}")
print('# 3.6y Parts 2 and 3: the transfer matrix and the chooser\n')
have = sorted({j for (_, j) in RP})
print(f'*Matrix waves read: {len({wave_of(j) for j in have})} of 18; cases with rides: {len(have)}; kept plans: {len(kept)}; '
      f'planned rides read: {sum(1 for (t, _) in RP if t.startswith("lib:"))} (expected {len(kept) * len(have)}).*\n')

# The controls against today (3.6j's labels).
bad = []
for j in have:
    o, c = RP.get(('none', j)), byid[j]
    if o is None: bad.append(f'{j}: no control'); continue
    same = o['lasts'] == c['lasts'] and (c['lasts'] or (abs(o['fellAt'] - c['fellAt']) < 1e-3 and cause(o, j) == c['cause'])) and (o['lowest'] == c['lowest'] or abs((o['lowest'] or 0) - (c['lowest'] or 0)) < 1e-4)
    if not same: bad.append(f"{j}: control {out(o, j)} lowest {o['lowest']} against today {c['today']} lowest {c['lowest']}")
print(f'**The no-plan controls against 3.6j\'s labels:** {len(have) - len(bad)} of {len(have)} equal (outcome, fall time, cause, lowest reserve)' + (f'; differ: {bad}' if bad else '') + '\n')

# The matrix's summary.
print('## The matrix\n')
print('| plan of | own case (diagonal) | other waves\' cases: lasts / meets | balance falls caused on other waves\' cases that last today |')
print('| --- | --- | --- | --- |')
summary = {}
for i in kept:
    others = [j for j in have if wave_of(j) != wave_of(i)]
    rs = [(j, ride(i, j)) for j in others if ride(i, j)]
    la = sum(1 for _, o in rs if o['lasts']); me = sum(1 for j, o in rs if meets(o, j))
    lost = [j for j, o in rs if byid[j]['lasts'] and not o['lasts']]
    d = ride(i, i)
    summary[i] = {'lasts': la, 'meets': me, 'of': len(rs)}
    print(f"| `{i}` | {out(d, i)}, H {fm(d['h25'] if d else None)} | {la} / {me} of {len(rs)} | {len(lost)} |")
print('\n| case | today | other waves\' plans that last / meet | best ride (plan, outcome, H) |')
print('| --- | --- | --- | --- |')
for j in have:
    rs = [(i, ride(i, j)) for i in kept if wave_of(i) != wave_of(j) and ride(i, j)]
    la = sum(1 for _, o in rs if o['lasts']); me = sum(1 for _, o in rs if meets(o, j))
    b = max(rs, key=lambda x: (score(x[1], j), -order[x[0]])) if rs else None
    print(f"| `{j}` | {byid[j]['today']} | {la} / {me} of {len(rs)} | {'-' if not b else '#%d %s, H %s' % (order[b[0]], out(b[1], j), fm(b[1]['h25']))} |")
per_plan = [v['lasts'] / v['of'] for v in summary.values() if v['of']]
print(f"\nPer plan, the share of other waves' cases it lasts on: median {st.median(per_plan):.0%}; meets target and guard: median "
      f"{st.median([v['meets'] / v['of'] for v in summary.values() if v['of']]):.0%}.\n" if per_plan else '')

# The features and the choosers.
mu = {k: st.mean(F[c][k] for c in F) for k in FEATURES}
sd = {k: st.pstdev([F[c][k] for c in F]) for k in FEATURES}
Z = {c: [(F[c][k] - mu[k]) / sd[k] for k in FEATURES] for c in F}
dist = lambda a, b: math.sqrt(sum((x - y) ** 2 for x, y in zip(Z[a], Z[b])))


def nearest(j, allow):
    cands = [i for i in kept if allow(i, j) and i in Z]
    return min(cands, key=lambda i: (dist(i, j), order[i])) if cands else None


def oracle(j, allow):
    cands = [i for i in kept if allow(i, j) and ride(i, j)]
    return max(cands, key=lambda i: (score(ride(i, j), j), -order[i])) if cands else None


lowo = lambda i, j: wave_of(i) != wave_of(j)
loso = lambda i, j: wave_of(i)[0] != wave_of(j)[0]


def lines(pick):
    rs = {j: (pick[j], ride(pick[j], j)) for j in have if pick.get(j)}
    bal = sum(1 for j, (_, o) in rs.items() if o and cause(o, j) == 'balance')
    wave = sum(1 for j, (_, o) in rs.items() if o and cause(o, j) == 'wave')
    pairs = [(j, o['h25'] - byid[j]['H']) for j, (_, o) in rs.items() if o and o['h25'] is not None and byid[j]['H'] is not None]
    med = st.median([d for _, d in pairs]) if pairs else None
    lost = [j for j in have if byid[j]['lasts'] and (j not in rs or rs[j][1] is None or not rs[j][1]['lasts'])]
    ok = (bal <= 9, med is not None and med >= 0, not lost)
    return {'balance': bal, 'wave': wave, 'lasts': sum(1 for _, (_, o) in rs.items() if o and o['lasts']), 'pairs': len(pairs),
            'median': med, 'mean': st.mean([d for _, d in pairs]) if pairs else None, 'up': sum(1 for _, d in pairs if d > 0),
            'down': sum(1 for _, d in pairs if d < 0), 'lost': lost, 'pass': ok, 'all': all(ok), 'n': len(rs)}


choosers = {'chooser (leave one wave out)': {j: nearest(j, lowo) for j in have},
            'oracle (other waves)': {j: oracle(j, lowo) for j in have},
            'chooser (leave one seed out)': {j: nearest(j, loso) for j in have}}
res = {k: lines(v) for k, v in choosers.items()}
today = {'balance': sum(1 for j in have if byid[j]['cause'] == 'balance'), 'wave': sum(1 for j in have if byid[j]['cause'] == 'wave'),
         'lasts': sum(1 for j in have if byid[j]['lasts'])}
print('## The three lines\n')
print('| | today | ' + ' | '.join(res) + ' |')
print('| --- | --- | ' + ' | '.join('---' for _ in res) + ' |')
print(f"| 1. balance falls (line <= 9) | {today['balance']} | " + ' | '.join(f"{r['balance']} ({'pass' if r['pass'][0] else 'fail'})" for r in res.values()) + ' |')
print(f"| 2. paired H tS 1.0 -> 2.5, median (line >= 0) | - | " + ' | '.join(f"{fm(r['median'], 2)} (mean {fm(r['mean'], 2)}; {r['pairs']} pairs, {r['up']} up / {r['down']} down; {'pass' if r['pass'][1] else 'fail'})" for r in res.values()) + ' |')
print(f"| 3. lasting rides lost (line 0) | - | " + ' | '.join(f"{len(r['lost'])} ({'pass' if r['pass'][2] else 'fail'}{': ' + ', '.join(r['lost']) if r['lost'] else ''})" for r in res.values()) + ' |')
print(f"| wave falls (beside) | {today['wave']} | " + ' | '.join(str(r['wave']) for r in res.values()) + ' |')
print(f"| rides that last | {today['lasts']} | " + ' | '.join(str(r['lasts']) for r in res.values()) + ' |')
c1, o1 = res['chooser (leave one wave out)']['all'], res['oracle (other waves)']['all']
decision = 'Predictable' if c1 else 'Transfers, not chosen' if o1 else 'Does not transfer'
print(f'\n**The decision (registered): {decision}.**\n')
print('| case | today (H) | chooser: plan (distance) -> ride (H) | oracle: plan -> ride (H) | leave one seed out: plan -> ride (H) |')
print('| --- | --- | --- | --- | --- |')
for j in have:
    cells = []
    for k, pick in choosers.items():
        i = pick[j]
        o = ride(i, j) if i else None
        cells.append('-' if not i else '#%d%s -> %s (%s)' % (order[i], (' (%.2f)' % dist(i, j)) if 'chooser' in k else '', out(o, j), fm(o['h25'] if o else None)))
    print(f"| #{order[j]} `{j}` | {byid[j]['today']} ({fm(byid[j]['H'])}) | " + ' | '.join(cells) + ' |')
if OUT:
    json.dump({'features': FEATURES, 'kept': kept, 'decision': decision, 'lines': res, 'picks': choosers, 'summary': summary,
               'z': {'mean': mu, 'sd': sd}}, open(OUT, 'w'), indent=1)
    # The confirmation's plans: every primary pick, per wave of the case it rides.
    os.makedirs(f'{S}/36y/confirm', exist_ok=True)
    by = collections.defaultdict(list)
    for j, i in choosers['chooser (leave one wave out)'].items():
        if i: by[wave_of(j)].append({'tag': f'pick:{i}>{j}', 'script': byid[j]['script'], 'values': lib[i]['values']})
    for (s, w), plans in by.items(): json.dump(plans, open(f'{S}/36y/confirm/s{s}w{w}.plans.json', 'w'))
