"""3.9n: the hand-over's checks (REGISTRATION.md §3; the placed-start design's §3.3) and the paired face (§4).

usage:
  [SEEDS=1,2,3] python3 -I kcheck.py checks <b1 dir> [--t A0]
      <b1 dir>/<arm>/big_s<seed>.jsonl for the arms T, TT, Ks, Kp, Kt, KA0 (labels from <arm>/rides.jsonl when present,
      else the summary rows' cause); --t names today's arm the K arms are paired with (default A0, 3.9j's rows).
  python3 -I kcheck.py face <tap file> <control file> [<tap file> <control file> ...] --pair <K arm> <T arm>
      the tap's rows (`hold-tap.ts`) of one or more processes, each with one variant file of the same process (its
      `control` row gives the variants and scripts in the probe's placing order); the share of the local wave height at
      tS 1..5, paired K arm - T arm on the same (seed, wave, script) with the same stand sea time (the tap's stand row).
C-T1 and C-T2 are row equality, read by 3.9l's `hip-lead/tools/same.py` (C-T2 with `--drop kFrom,kAt`).

checks:
- C-K1: Ks's stands (summary rows with a stand), per seed: wave, script count, stand t from placement; and none:straight's
  fall after the stand and its cause. Pass: stands exactly on K0's (s2 w11 19.3833, s2 w12 8.0833, s3 w10 7.95) and
  none:straight falls at 0.8667, 0.75, 0.70 s, balance.
- C-K2: KA0 against Kt, paired by (seed, wave, script) and the same standSea, compress:left|right. A turn counts at +x s
  only if standing on every frame from the stick (tick 60) to that time in both (3.9l's g0.py rule). Items (paired
  median, KA0 - Kt): H(+0.5) within 1.5 deg; M's first pass of 60 N.m (ticks 60..120, while standing) within 0.10 s; M
  (-side x o.rRider) at +0.1 .. +0.5 s (ticks 66, 72, 78, 84, 90) within 10 N.m each; vW (f) and ff (b) at tS 1.0 within
  0.3 m/s and 0.05; falls before tS 1.0, every script and cause, within 2 of each other; the lowest reserve (min f.res)
  from the stand (tick 0) through +0.5 s (tick 90) within 0.05 (registered window), and g0.py's window (ticks 60..90)
  reported beside.
- C-K3: K-arm separations between the hand-over and the stand: rides with a hand-over that never stood, where today's arm
  (T in process, else --t) stood on the same (seed, wave, script). At most 2 per arm and seed. Every one listed.
- C-K4: the stand on K against today's, paired at tS 0 on the none:straight ride of each wave: vW, ff, pitch
  (asin b.bf[1]), reserve, and the hand-over's lead (kAt - stand).
- C-K5: KA0's stands below 4.2 m/s (f.vW at tS 0): fall before tS 2.0? (none:straight and every script).
- C-K6: s2 w12 and s3 w10 (and s2 w11): Ks against KA0, per script: stand t, stand vW, fall after the stand, cause.
- Kp beside them: the stand speed and C-K3 for pop, and C-K2's items Kp - Kt.
"""
import collections
import json
import math
import os
import statistics as st
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
W = lambda d: (d + 180) % 360 - 180
TURNS = ('compress:left', 'compress:right')


def load(d):
    """f, o, b rows by (seed, wave, script)[tick]; summaries; labels."""
    F = collections.defaultdict(dict); O = collections.defaultdict(dict); B = collections.defaultdict(dict)
    S = {}; L = {}
    if os.path.exists(f'{d}/rides.jsonl'):
        for line in open(f'{d}/rides.jsonl'):
            r = json.loads(line)
            _, sd, wv, sc = r['id'].split(':', 3)
            L[(int(sd[1:]), int(wv[1:]), sc)] = r
    for s in SEEDS:
        p = f'{d}/big_s{s}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            k = line[8:11]
            if k not in ('"f"', '"o"', '"b"', '"su'):
                continue
            r = json.loads(line)
            if r['kind'] == 'summary':
                S[(s, r['wave'], r['script'])] = r
                continue
            {'f': F, 'o': O, 'b': B}[r['kind']][(s, r['wave'], r['script'])][round(r['tS'] * 60)] = r
    return {'F': F, 'O': O, 'B': B, 'S': S, 'L': L, 'name': os.path.basename(d.rstrip('/'))}


def ending(V, k):
    """('fell', cause, at) or ('lasted', None, None); None without a stand."""
    if k in V['L']:
        r = V['L'][k]
        if not r['stood']:
            return None
        return ('fell', r['cause'], r['fellAt']) if r['fell'] else ('lasted', None, None)
    r = V['S'].get(k)
    if not r or r.get('stand') is None:
        return None
    return ('fell', r.get('cause'), r['fellAfterStand']) if r.get('fellAfterStand') is not None else ('lasted', None, None)


def sea(V, k):
    r = V['S'].get(k)
    return None if r is None else r.get('standSea')


def standing(V, k, a, b):
    F = V['F'][k]
    return all(F.get(i) is not None and F[i]['ph'] == 'standing' for i in range(a, b + 1))


def med(x, n=2):
    return f'{st.median(x):+.{n}f}' if x else '-'


def turn_items(V, k):
    """C-K2's items for one Compress turn (values toward the steer)."""
    s = 1 if k[2].endswith('left') else -1
    O, F, B = V['O'][k], V['F'][k], V['B'][k]
    m = {}
    if 60 in O and standing(V, k, 60, 90) and 90 in O:
        m['H+0.5'] = s * W(O[90]['hdg'] - O[60]['hdg'])
    for lab, t in (('M+0.1', 66), ('M+0.2', 72), ('M+0.3', 78), ('M+0.4', 84), ('M+0.5', 90)):
        if standing(V, k, 60, t) and t in O:
            m[lab] = -s * O[t]['rRider']
    hit = 'none'
    for i in range(60, 121):
        f, o = F.get(i), O.get(i)
        if f is None or f['ph'] != 'standing' or o is None:
            hit = None if hit == 'none' and i <= 60 else hit
            break
        if -s * o['rRider'] >= 60:
            hit = (i - 60) / 60
            break
    m['tM60'] = hit
    if standing(V, k, 60, 60) and 60 in B:
        m['vW@1.0'] = F[60]['vW']
        m['ff@1.0'] = B[60]['ff']
    if standing(V, k, 0, 90):
        m['min res 0..+0.5'] = min(F[i]['res'] for i in range(0, 91))
    if standing(V, k, 60, 90):
        m['min res stick..+0.5'] = min(F[i]['res'] for i in range(60, 91))
    return m


def pair_turns(A, Bv, tol):
    keys = [k for k in A['S'] if k in Bv['S'] and k[2] in TURNS and sea(A, k) is not None and sea(A, k) == sea(Bv, k)]
    pa = collections.defaultdict(list); va = collections.defaultdict(list); vb = collections.defaultdict(list)
    tm = {'pairs': [], 'a none': 0, 'b none': 0}
    for k in keys:
        ma, mb = turn_items(A, k), turn_items(Bv, k)
        for q in ma:
            if q == 'tM60':
                continue
            va[q].append(ma[q])
            if q in mb:
                pa[q].append(ma[q] - mb[q])
        for q in mb:
            if q != 'tM60':
                vb[q].append(mb[q])
        if ma.get('tM60') == 'none':
            tm['a none'] += 1
        if mb.get('tM60') == 'none':
            tm['b none'] += 1
        if ma.get('tM60') not in (None, 'none') and mb.get('tM60') not in (None, 'none'):
            tm['pairs'].append(ma['tM60'] - mb['tM60'])
    print(f'matched Compress turns: {len(keys)}')
    print(f'| item | {A["name"]} median | {Bv["name"]} median | paired median (n) | limit | within |')
    print('|---|---|---|---|---|---|')
    ok_all = True
    for q, lim in tol:
        if q == 'tM60':
            x = tm['pairs']
            inside = lim is not None and bool(x) and abs(st.median(x)) <= lim + 1e-9
            print(f'| M first >= 60 N.m (s) | (none {tm["a none"]}) | (none {tm["b none"]}) | {med(x)} ({len(x)}) | {lim if lim is not None else "reported"} | {("yes" if inside else "NO") if lim is not None else "-"} |')
        else:
            x = pa[q]
            inside = lim is not None and bool(x) and abs(st.median(x)) <= lim + 1e-9
            print(f'| {q} | {med(va[q], 3)} | {med(vb[q], 3)} | {med(x, 3)} ({len(x)}) | {lim if lim is not None else "reported"} | {("yes" if inside else "NO") if lim is not None else "-"} |')
        if lim is not None:
            ok_all = ok_all and inside
    return ok_all


def falls_before(V, t):
    n = tot = 0
    for k, r in V['S'].items():
        if k[2] == 'twin' or r.get('stand') is None:
            continue
        tot += 1
        e = ending(V, k)
        if e and e[0] == 'fell' and e[2] is not None and e[2] < t:
            n += 1
    return n, tot


def separations(K, T):
    """K rides with a hand-over that never stood, where today's arm stood on the same ride."""
    out = []
    for k, r in K['S'].items():
        if k[2] == 'twin' or r.get('kAt') is None or r.get('stand') is not None:
            continue
        t = T['S'].get(k)
        if t is not None and t.get('stand') is not None:
            out.append((k, r.get('kAt'), r.get('fell'), r.get('cause'), t.get('stand')))
    return out


def checks(b1, tname):
    arms = {a: load(f'{b1}/{a}') for a in ('T', 'TT', 'Ks', 'Kp', 'Kt', 'KA0', tname) if os.path.isdir(f'{b1}/{a}')}
    T = arms.get('T') or arms[tname]
    print(f'# The hand-over checks on {b1}, seeds {SEEDS}; today\'s arm for pairing: {"T (in process)" if "T" in arms else tname}\n')

    # C-K1
    print('## C-K1, native K (Ks) against K0')
    want = {(2, 11): 19.3833, (2, 12): 8.0833, (3, 10): 7.95}
    want_fall = {(2, 11): 0.8667, (2, 12): 0.75, (3, 10): 0.70}
    Ks = arms.get('Ks')
    ok1 = Ks is not None
    if Ks:
        stands = collections.defaultdict(list)
        for k, r in Ks['S'].items():
            if k[2] != 'twin' and r.get('stand') is not None:
                stands[(k[0], k[1])].append((k[2], r['stand'], r.get('fellAfterStand'), r.get('cause')))
        for (s, w), rides in sorted(stands.items()):
            ns = next((x for x in rides if x[0] == 'none:straight'), None)
            ts = sorted({x[1] for x in rides})
            print(f'- s{s} w{w}: {len(rides)} scripts stood, stand t {ts}; none:straight falls at {ns[2] if ns else "-"} ({ns[3] if ns else "-"})')
        got = {sw: sorted({x[1] for x in rides}) for sw, rides in stands.items()}
        ok1 = set(got) == set(want) and all(got[sw] == [want[sw]] for sw in want)
        for sw in want:
            ns = next((x for x in stands.get(sw, []) if x[0] == 'none:straight'), None)
            ok1 = ok1 and ns is not None and ns[2] is not None and abs(ns[2] - want_fall[sw]) < 1e-3 and ns[3] == 'balance'
    print(f'- **C-K1: {"pass" if ok1 else "FAIL"}**\n')

    # C-K2
    print('## C-K2, the hand-over\'s moment: KA0 (landing) against Kt (stand), A0, Compress turns')
    tol = [('H+0.5', 1.5), ('tM60', 0.10), ('M+0.1', 10), ('M+0.2', 10), ('M+0.3', 10), ('M+0.4', 10), ('M+0.5', 10),
           ('vW@1.0', 0.3), ('ff@1.0', 0.05), ('min res 0..+0.5', 0.05), ('min res stick..+0.5', None)]
    ok2 = False
    if 'KA0' in arms and 'Kt' in arms:
        ok2 = pair_turns(arms['KA0'], arms['Kt'], tol)
        fa, na = falls_before(arms['KA0'], 1.0)
        fb, nb = falls_before(arms['Kt'], 1.0)
        inside = abs(fa - fb) <= 2
        print(f'| falls before tS 1.0, every script and cause | {fa} of {na} | {fb} of {nb} | {fa - fb:+d} | 2 | {"yes" if inside else "NO"} |')
        ok2 = ok2 and inside
    print(f'- **C-K2: {"pass" if ok2 else "FAIL"}**\n')

    # C-K3
    print('## C-K3, the pop-up survives (separations between the hand-over and the stand, where today\'s arm stood)')
    ok3 = True
    for a in ('TT', 'Kp', 'KA0', 'Kt', 'Ks'):
        if a not in arms:
            continue
        seps = separations(arms[a], T)
        per = collections.Counter(k[0] for k, *_ in seps)
        bad = any(n > 2 for n in per.values()) and a != 'Ks'
        ok3 = ok3 and not bad
        print(f'- {a}: {len(seps)} ({dict(per)}){" (native K: its own catch, reported only)" if a == "Ks" else ""}')
        for k, kat, fell, cause, tstand in ([] if a == 'Ks' else sorted(seps)):
            print(f'  - s{k[0]} w{k[1]} {k[2]}: handed at {kat}, fell {fell} ({cause}); today\'s arm stood at {tstand}')
    print(f'- **C-K3: {"pass" if ok3 else "FAIL"}** (at most 2 per arm and seed; Ks not gated)\n')

    # C-K4 and the hand-over's lead
    print('## C-K4, the stand on K against today\'s (paired at tS 0, none:straight per wave)')
    for a in ('Kp', 'KA0', 'Kt', 'TT'):
        if a not in arms:
            continue
        A = arms[a]
        d = collections.defaultdict(list); lead = []
        for k, r in A['S'].items():
            if k[2] != 'none:straight' or r.get('stand') is None:
                continue
            if r.get('kAt') is not None:
                lead.append(r['kAt'] - r['stand'])
            if sea(T, k) != r.get('standSea'):
                continue
            fa, fb = A['F'][k].get(0), T['F'][k].get(0)
            ba, bb = A['B'][k].get(0), T['B'][k].get(0)
            if not (fa and fb and ba and bb):
                continue
            d['vW'].append(fa['vW'] - fb['vW']); d['ff'].append(ba['ff'] - bb['ff']); d['res'].append(fa['res'] - fb['res'])
            d['pitch deg'].append(math.degrees(math.asin(ba['bf'][1])) - math.degrees(math.asin(bb['bf'][1])))
            d[f'{a} vW'].append(fa['vW']); d['today vW'].append(fb['vW'])
        print(f'- {a} - today (n {len(d["vW"])}): ' + '; '.join(f'{q} {med(v, 3)}' for q, v in d.items())
              + f'; the hand-over before the stand (s): {med(lead, 4)} [{min(lead) if lead else "-"}, {max(lead) if lead else "-"}]')
    print()

    # C-K5
    print('## C-K5, the slow stands on KA0 (stand vW < 4.2 m/s)')
    if 'KA0' in arms:
        A = arms['KA0']
        for k, r in sorted(A['S'].items()):
            if k[2] == 'twin' or r.get('stand') is None:
                continue
            f0 = A['F'][k].get(0)
            if f0 and f0['vW'] < 4.2 and k[2] == 'none:straight':
                same = [ending(A, kk) for kk in A['S'] if kk[:2] == k[:2] and kk[2] != 'twin' and A['S'][kk].get('stand') is not None]
                early = sum(1 for e in same if e and e[0] == 'fell' and e[2] is not None and e[2] < 2.0)
                print(f'- s{k[0]} w{k[1]}: stand vW {f0["vW"]:.2f}; none:straight {ending(A, k)}; {early} of {len(same)} scripts fall before tS 2.0')
    print()

    # C-K6
    print('## C-K6, side by side on the waves both waters stand on: Ks (its own catch) against KA0 (today\'s catch)')
    for sw in ((2, 11), (2, 12), (3, 10)):
        for a in ('Ks', 'KA0'):
            if a not in arms:
                continue
            A = arms[a]
            rows = []
            for k, r in sorted(A['S'].items()):
                if k[:2] != sw or k[2] == 'twin' or r.get('stand') is None:
                    continue
                f0 = A['F'][k].get(0)
                e = ending(A, k)
                rows.append(f'{k[2]} {e[0] if e else "-"}{"" if not e or e[0] != "fell" else f" {e[2]:.2f} {e[1]}"}')
            r0 = A['S'].get(sw + ('none:straight',))
            f0 = A['F'].get(sw + ('none:straight',), {}).get(0)
            print(f'- s{sw[0]} w{sw[1]} {a}: stand t {r0.get("stand") if r0 else "-"}, sea {r0.get("standSea") if r0 else "-"}, vW {f0["vW"] if f0 else "-"}; ' + ('; '.join(rows) or 'no stand'))
    print()

    # Kp
    print('## Kp (pop) beside them: C-K2\'s items Kp - Kt')
    if 'Kp' in arms and 'Kt' in arms:
        pair_turns(arms['Kp'], arms['Kt'], [(q, None) for q, _ in tol if q != 'tM60'] + [('tM60', 0.10)])
        fa, na = falls_before(arms['Kp'], 1.0)
        print(f'- Kp falls before tS 1.0: {fa} of {na}')
    print(f'\n**Summary:** C-K1 {"pass" if ok1 else "FAIL"}; C-K2 {"pass" if ok2 else "FAIL"}; C-K3 {"pass" if ok3 else "FAIL"}')


def face(argv):
    i = argv.index('--pair')
    karm, tarm = argv[i + 1], argv[i + 2]
    pairs = argv[:i]
    share = collections.defaultdict(dict)  # variant -> (seed, wave, script) -> {'sea': t, tS: share}
    for tap_path, ctl_path in zip(pairs[0::2], pairs[1::2]):
        with open(ctl_path) as f:
            c = json.loads(f.readline())
        variants, scripts, seed = c['variants'], c['scripts'], c['seed']
        V, S = len(variants), len(scripts)
        for line in open(tap_path):
            r = json.loads(line)
            if 'id' not in r:
                continue
            n = r['id']
            wave, variant, script = n // (V * S) + 1, variants[(n % (V * S)) // S].split('/')[-1], scripts[n % S]
            if r['script'] != script:
                sys.exit(f'{tap_path}: tap id {n} script {r["script"]}, the order gives {script}')
            key = (seed, wave, script)
            d = share[variant].setdefault(key, {})
            if r.get('stand'):
                d['sea'] = round(r['t'], 3)
                continue
            if r.get('end'):
                continue
            for t in (1, 2, 3, 4, 5):
                if abs(r['tS'] - t) <= 1 / 120 + 1e-6 and r.get('share') is not None:
                    d[t] = r['share']
    K, T = share.get(karm, {}), share.get(tarm, {})
    print(f'# The face, {karm} - {tarm}: the share of the local wave height, paired on the same ride and stand sea time')
    print('| drive | tS | n pairs | K p50 | T p50 | paired p50 | up |')
    print('|---|---|---|---|---|---|---|')
    drives = sorted({k[2] for k in K} | {k[2] for k in T})
    for dv in drives + ['all']:
        for t in (1, 2, 3, 4, 5):
            a, b, p = [], [], []
            for k, dk in K.items():
                if dv != 'all' and k[2] != dv:
                    continue
                dt = T.get(k)
                if not dt or dk.get('sea') is None or dk.get('sea') != dt.get('sea') or t not in dk or t not in dt:
                    continue
                a.append(dk[t]); b.append(dt[t]); p.append(dk[t] - dt[t])
            if p:
                print(f'| {dv} | {t} | {len(p)} | {med(a)} | {med(b)} | {med(p)} | {sum(x > 0 for x in p)}/{len(p)} |')


if __name__ == '__main__':
    if sys.argv[1] == 'checks':
        b1 = sys.argv[2]
        tname = sys.argv[sys.argv.index('--t') + 1] if '--t' in sys.argv else 'A0'
        checks(b1, tname)
    elif sys.argv[1] == 'face':
        face(sys.argv[2:])
    else:
        sys.exit(__doc__)
