"""3.9l: G0, the entry (REGISTRATION.md §3), the fall side, and S1/S2 on the bench's seeds, each arm against the base.

usage: [SEEDS=1,2,3] python3 -I g0.py <bench dir> <base> <arm> [<arm> ...]
  (<bench dir>/<variant>/big_s<seed>.jsonl; labels from <variant>/rides.jsonl when present, else the summary rows' cause)

Rides: `compress:left` and `compress:right` (side +1 / -1), matched by (seed, wave, script) and the same standSea. Values
toward the steer. Tick 60 = tS 1.0 (the stick). A ride counts at +x s only if standing (f.ph) on every frame 60 ... 60 + x
in both arms (the coordinator's h05.py rule); window values need the whole window.
- bank(+0.3), bank(+0.5): o.bank; rail(+0.5): o.rail; H(t): wrap(o.hdg(t) - o.hdg(tS 1.0)); also H(+0.3), H(+1.0) (G2, P3);
- wrong-way min: min H over ticks 61 ... 90; M(+0.3): -side * o.rRider; tM60: the first tick 60 ... 120 with M >= 60 while
  standing (mcross.py), paired where both cross, counts of 'none' apart; min reserve: min f.res over ticks 60 ... 90.
- **Gains** (G0): paired H(+0.5) median >= +1.5 with >= 2/3 of pairs > 0, and paired wrong-way-min median >= -0.5.
- The fall side: Compress single-steer balance falls; 'in' when side * bank > 10 deg on the last o row; before the release
  (fellAt < 2.0); S1 (a): balance falls on matched rides, arm <= base; S2: matched rides lasting with the base (any script)
  that fall with the arm, and gained.
"""
import json, os, sys, statistics as st, collections
SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
bench, base, arms = sys.argv[1], sys.argv[2], sys.argv[3:]
W = lambda d: (d + 180) % 360 - 180
def load(v):
    d = f'{bench}/{v}'
    O = collections.defaultdict(dict); F = collections.defaultdict(dict); summ = {}; lab = {}
    if os.path.exists(f'{d}/rides.jsonl'):
        for l in open(f'{d}/rides.jsonl'):
            r = json.loads(l)
            _, sd, wv, sc = r['id'].split(':', 3)
            if int(sd[1:]) in SEEDS: lab[(int(sd[1:]), int(wv[1:]), sc)] = r
    for s in SEEDS:
        p = f'{d}/big_s{s}.jsonl'
        if not os.path.exists(p): continue
        for l in open(p):
            if l.startswith('{"kind":"o"') or l.startswith('{"kind":"f"'):
                if '"compress:left"' not in l and '"compress:right"' not in l: continue
                r = json.loads(l)
                (O if r['kind'] == 'o' else F)[(s, r['wave'], r['script'])][round(r['tS'] * 60)] = r
            elif l.startswith('{"kind":"summary"'):
                r = json.loads(l)
                summ[(s, r['wave'], r['script'])] = r
    return O, F, summ, lab
def end(v, k):
    O, F, summ, lab = v
    if k in lab:
        r = lab[k]
        if not r['stood']: return None
        return ('fell', r['cause'], r['fellAt']) if r['fell'] else ('lasted', None, None)
    r = summ.get(k)
    if not r or r.get('stand') is None: return None
    return ('fell', r['cause'], r['fellAfterStand']) if r.get('fellAfterStand') is not None else ('lasted', None, None)
def standing(F, k, a, b):
    return all(F[k].get(i) is not None and F[k][i]['ph'] == 'standing' for i in range(a, b + 1))
def metrics(V, k):
    O, F = V[0], V[1]
    s = 1 if k[2].endswith('left') else -1
    m = {}
    if 60 not in O[k]: return m
    h0 = O[k][60]['hdg']
    for lab, t in (('bank+0.3', 78), ('bank+0.5', 90)):
        if standing(F, k, 60, t) and t in O[k]: m[lab] = s * O[k][t]['bank']
    if standing(F, k, 60, 90) and 90 in O[k]: m['rail+0.5'] = s * O[k][90]['rail']
    for lab, t in (('H+0.3', 78), ('H+0.5', 90), ('H+0.75', 105), ('H+1.0', 120)):
        if standing(F, k, 60, t) and t in O[k]: m[lab] = s * W(O[k][t]['hdg'] - h0)
    if standing(F, k, 60, 90) and all(i in O[k] for i in range(61, 91)):
        m['wrong-way min'] = min(s * W(O[k][i]['hdg'] - h0) for i in range(61, 91))
        m['min res'] = min(F[k][i]['res'] for i in range(60, 91))
    if standing(F, k, 60, 78) and 78 in O[k]: m['M+0.3'] = -s * O[k][78]['rRider']
    hit = 'none'
    for i in range(60, 121):
        f = F[k].get(i); o = O[k].get(i)
        if f is None or f['ph'] != 'standing' or o is None: break
        if -s * o['rRider'] >= 60: hit = (i - 60) / 60; break
    m['tM60'] = hit
    return m
B = load(base)
def sea(V, k):
    r = V[2].get(k)
    return None if r is None else r.get('standSea')
def side_falls(V):
    O, F, summ, lab = V
    out = collections.Counter()
    for k in summ:
        if k[2] not in ('compress:left', 'compress:right'): continue
        e = end(V, k)
        if not e or e[0] != 'fell' or e[1] != 'balance': continue
        s = 1 if k[2].endswith('left') else -1
        last = O[k][max(O[k])] if O[k] else None
        out['in' if last and s * last['bank'] > 10 else 'out'] += 1
        out['before release' if e[2] < 2.0 else 'after release'] += 1
        out['total'] += 1
    return dict(out)
print(f'# G0 on {bench}, seeds {SEEDS}: {base} as base\n')
print(f'{base}: fall side (Compress single steers, balance) {side_falls(B)}')
KEYS = ['bank+0.3', 'bank+0.5', 'rail+0.5', 'H+0.3', 'H+0.5', 'H+0.75', 'H+1.0', 'wrong-way min', 'M+0.3', 'min res']
for arm in arms:
    A = load(arm)
    keys = [k for k in A[2] if k in B[2] and k[2] in ('compress:left', 'compress:right') and sea(A, k) is not None and sea(A, k) == sea(B, k)]
    pa = collections.defaultdict(list); va = collections.defaultdict(list); vb = collections.defaultdict(list)
    tm = {'pairs': [], 'a': [], 'b': [], 'a none': 0, 'b none': 0}
    for k in keys:
        ma, mb = metrics(A, k), metrics(B, k)
        for q in KEYS:
            if q in ma: va[q].append(ma[q])
            if q in mb: vb[q].append(mb[q])
            if q in ma and q in mb: pa[q].append(ma[q] - mb[q])
        if 'tM60' in ma:
            if ma['tM60'] == 'none': tm['a none'] += 1
            else: tm['a'].append(ma['tM60'])
        if 'tM60' in mb:
            if mb['tM60'] == 'none': tm['b none'] += 1
            else: tm['b'].append(mb['tM60'])
        if ma.get('tM60') not in (None, 'none') and mb.get('tM60') not in (None, 'none'): tm['pairs'].append(ma['tM60'] - mb['tM60'])
    med = lambda x: f'{st.median(x):+.2f}' if x else '-'
    print(f'\n## {arm} - {base} (matched Compress turns: {len(keys)})')
    print('| item | arm median | base median | paired median (up / n) |\n|---|---|---|---|')
    for q in KEYS:
        print(f'| {q} | {med(va[q])} | {med(vb[q])} | {med(pa[q])} ({sum(x > 0 for x in pa[q])}/{len(pa[q])}) |')
    print(f"| M first >= 60 N.m (s) | {med(tm['a'])} (none {tm['a none']}) | {med(tm['b'])} (none {tm['b none']}) | {med(tm['pairs'])} ({sum(x < 0 for x in tm['pairs'])} sooner / {len(tm['pairs'])}) |")
    h = pa['H+0.5']; ww = pa['wrong-way min']
    # part 2's ruling (REGISTRATION.md §8): a read counts only if at least two thirds of the cell's turns stand at the sample
    valid = len(h) >= 2 * len(keys) / 3
    gains = valid and bool(h) and st.median(h) >= 1.5 and sum(x > 0 for x in h) >= 2 * len(h) / 3 and bool(ww) and st.median(ww) >= -0.5
    print(f'\n- **G0 gains:** {"yes" if gains else "no"} (H+0.5 {med(h)}, {sum(x > 0 for x in h)}/{len(h)} up; wrong-way min {med(ww)}; '
          f'standing at +0.5 s in both {len(h)}/{len(keys)}: {"a read" if valid else "no read, under two thirds"})')
    h1 = pa['H+1.0']
    print(f'- P3 (H+1.0 >= +3, two thirds up): {"yes" if h1 and st.median(h1) >= 3 and sum(x > 0 for x in h1) >= 2 * len(h1) / 3 else "no"} ({med(h1)}, {sum(x > 0 for x in h1)}/{len(h1)})')
    # S1 (a) and S2 on the matched rides of every script
    allk = [k for k in A[2] if k in B[2] and sea(A, k) is not None and sea(A, k) == sea(B, k)]
    bal = lambda V, k: (lambda e: bool(e) and e[0] == 'fell' and e[1] == 'balance')(end(V, k))
    s1a, s1b = sum(bal(A, k) for k in keys), sum(bal(B, k) for k in keys)
    lost = [k for k in allk if (end(B, k) or ('',))[0] == 'lasted' and (end(A, k) or ('',))[0] == 'fell']
    gained = [k for k in allk if (end(A, k) or ('',))[0] == 'lasted' and (end(B, k) or ('',))[0] == 'fell']
    sooner = [k for k in allk if bal(A, k) and bal(B, k) and end(A, k)[2] <= end(B, k)[2] - 0.25 + 1e-9]
    print(f'- S1 (a) Compress turn balance falls (matched): {s1a} against {s1b} -> {"met" if s1a <= s1b else "not met"}; (b) <= 9 per seed set: {"met" if s1a <= 9 else "not met"}')
    print(f'- S2: lasting rides lost {len(lost)} {[f"s{k[0]}:w{k[1]}:{k[2]} {end(A, k)[1]} {end(A, k)[2]:.2f}" for k in lost]}; gained {len(gained)}; balance falls 0.25 s or more sooner {len(sooner)}')
    print(f'- fall side (Compress single steers, balance): {side_falls(A)}')
    print(f'- labels: {"rides.jsonl" if A[3] else "summary rows (no rides.jsonl)"}')
