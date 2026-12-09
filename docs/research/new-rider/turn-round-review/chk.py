"""Coordinator's own reader for 3.9j's interim (written from the registration's definitions, not the builder's tools).

usage: python3 -I chk.py <runs dir> <bench> <hold> <base> <arm> [<arm> ...]
"""
import json, sys, os, statistics as st, collections

runs, bench, hold, base = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
arms = sys.argv[5:]
FR = 1 / 60


def rides(v):
    out = {}
    with open(os.path.join(runs, bench, v, 'rides.jsonl')) as f:
        for line in f:
            r = json.loads(line)
            out[r['id']] = r
    return out


def frames(v):
    out = collections.defaultdict(list)
    for s in range(1, 10):
        p = os.path.join(runs, bench, v, f'big_s{s}.jsonl')
        if not os.path.exists(p):
            continue
        with open(p) as f:
            for line in f:
                if '"kind":"f"' not in line:
                    continue
                r = json.loads(line)
                out[f"big:s{s}:w{r['wave']}:{r['script']}"].append(r)
    return out


def lasting(r):
    if not r.get('stood') or r.get('cut'):
        return False
    return not (r.get('fell') and r.get('fellAt') is not None and r['fellAt'] < hold)


def stance(sid):
    return sid.split(':')[3]


def turnback(fr):
    """t_rev from the stick (f.st) changing sign; board time = first standing frame from t_rev starting 6 frames of yaw
    toward the new side; heading the new way at +0.5 and +1.0 s from the yaw integral (deg)."""
    st0 = None
    trev = None
    new = None
    for r in fr:
        if r['st'] and st0 is None:
            st0 = r['st']
        elif st0 is not None and r['st'] and (r['st'] > 0) != (st0 > 0):
            trev = r['tS'] - FR  # the step before the first frame with the new stick: the stick changed in that step
            new = 1 if r['st'] > 0 else -1
            break
    if trev is None:
        return None, None, None
    after = [r for r in fr if r['tS'] >= trev - 1e-6]
    board = None
    for i in range(len(after) - 5):
        win = after[i:i + 6]
        if any(w['ph'] != 'standing' for w in win):
            break
        if all(w['yaw'] * new > 0 for w in win):
            board = after[i]['tS'] - trev
            break
    # heading change toward the new side from the yaw rate
    def hd(x):
        tot = 0.0
        last = None
        for r in after:
            if r['tS'] > trev + x + 1e-6:
                break
            if r['ph'] != 'standing':
                return None
            tot += r['yaw'] * FR
            last = r['tS']
        if last is None or last < trev + x - 0.02:
            return None
        return tot * new
    return board, hd(0.5), hd(1.0)


B = rides(base)
fB = frames(base)
print(f'== {bench} hold {hold} base {base}: {len(B)} rides')
for arm in arms:
    A = rides(arm)
    fA = frames(arm)
    ids = sorted(set(A) & set(B))
    matched = [i for i in ids if A[i].get('standSea') == B[i].get('standSea')]
    print(f'\n-- {arm}: rides {len(A)}, shared ids {len(ids)}, matched (id+standSea) {len(matched)}')
    lost = [i for i in matched if lasting(B[i]) and not lasting(A[i])]
    gained = [i for i in matched if lasting(A[i]) and not lasting(B[i])]
    print('   S2 lost:', [(i, A[i].get('cause'), A[i].get('fellAt')) for i in lost])
    print('   gained:', len(gained), gained)
    soon = []
    for i in matched:
        a, b = A[i], B[i]
        if a.get('cause') == 'balance' and a.get('fell') and a.get('fellAt') is not None:
            tb = b['fellAt'] if (b.get('fell') and b.get('fellAt') is not None) else None
            if tb is not None and b.get('cause') == 'balance' and a['fellAt'] <= tb - 0.25:
                soon.append((i, round(tb, 3), round(a['fellAt'], 3), 'both balance'))
            elif tb is not None and b.get('cause') != 'balance' and a['fellAt'] <= tb - 0.25:
                soon.append((i, round(tb, 3), round(a['fellAt'], 3), f"base {b.get('cause')}"))
            elif tb is None:
                soon.append((i, None, round(a['fellAt'], 3), 'base no fall'))
    print('   balance falls >=0.25 s sooner:', len([s for s in soon if s[3] == 'both balance']),
          '| incl. base other cause:', len([s for s in soon if s[3].startswith('base ') and s[3] != 'base no fall']),
          '| base no fall:', len([s for s in soon if s[3] == 'base no fall']))
    for s in soon:
        print('     ', s)
    drops = [(i, B[i].get('lowest'), A[i].get('lowest')) for i in matched
             if A[i].get('lowest') is not None and B[i].get('lowest') is not None and A[i]['lowest'] < B[i]['lowest'] - 0.10]
    print('   reserve drops > 0.10:', len(drops))
    # balance falls by stance (all rides of the variant, within the hold)
    for sname in ('none', 'compress', 'crouch', 'snap', 'hisway'):
        def cnt(R):
            return sum(1 for i, r in R.items() if stance(i) == sname and r.get('cause') == 'balance' and r.get('fell')
                       and r.get('fellAt') is not None and r['fellAt'] < hold)
        nb = sum(1 for i in B if stance(i) == sname)
        if nb:
            print(f'   balance falls within hold, {sname}: base {cnt(B)} arm {cnt(A)} (of {nb})')
    # G3 on reversal scripts
    g = collections.defaultdict(lambda: {'board': [], 'h05': [], 'h10': [], 'nrB': 0, 'nrA': 0, 'n': 0})
    for i in matched:
        sc = i.split(':', 3)[3]
        if not (sc.endswith(':rev') or sc.endswith(':revR')):
            continue
        sname = stance(i)
        bb, b5, b10 = turnback(fB[i])
        aa, a5, a10 = turnback(fA[i])
        d = g[sname]
        d['n'] += 1
        if bb is None:
            d['nrB'] += 1
        if aa is None:
            d['nrA'] += 1
        if bb is not None and aa is not None:
            d['board'].append(aa - bb)
        if b5 is not None and a5 is not None:
            d['h05'].append(a5 - b5)
        if b10 is not None and a10 is not None:
            d['h10'].append(a10 - b10)
    for sname, d in sorted(g.items()):
        med = lambda x: round(st.median(x), 3) if x else None
        print(f"   G3 {sname}: rides {d['n']}, not reached base {d['nrB']} arm {d['nrA']}; board paired median "
              f"{med(d['board'])} (n {len(d['board'])}); heading new way +0.5 s {med(d['h05'])} (n {len(d['h05'])}), "
              f"+1.0 s {med(d['h10'])} (n {len(d['h10'])})")
