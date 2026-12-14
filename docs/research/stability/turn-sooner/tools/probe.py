"""3.9w gate 0, the probe (REGISTRATION.md §5, amendments A and B). Read only.

usage: python3 -I probe.py <first pass runs> <probe runs> <first pass turns.jsonl> <probe turns.jsonl> <gate.json> [VARIANTS=d00,d06,d10] [ARM=yaw]
  <first pass runs>/on/big_s<seed>.jsonl; <probe runs>/<variant>/big_s<seed>.jsonl (and .../on/ for the in-process control);
  the turns files are `climbread.py`'s (first pass: arm `on`; probe: arms on,d00,d06,d10). Prints the tables (markdown) and
  writes the probe's slot of gate.json (key `probe` or `probe_<ARM>`).
"""
import importlib.util
import json
import math
import os
import statistics as stt
import sys

HERE = os.path.dirname(os.path.abspath(__file__))


def mod(name, f):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, f))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


RP = mod('replay39h', 'replay.py')
DS = mod('dose39w', 'dose.py')
SHIFT = {'d00': 0.0, 'd06': 0.6, 'd10': 1.0}
LINE = 9


def med(xs):
    xs = [x for x in xs if x is not None]
    return stt.median(xs) if xs else None


def q(xs, p):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    i = p * (len(xs) - 1)
    lo = int(math.floor(i))
    hi = min(len(xs) - 1, lo + 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def f2(x, n=2):
    return '—' if x is None else f'{x:.{n}f}'


def rides(path):
    """(script, wave) -> list of (line, row) in file order, ride rows only."""
    out = {}
    with open(path) as fh:
        for line in fh:
            line = line.rstrip('\n')
            if not line.startswith('{'):
                continue
            d = json.loads(line)
            if d.get('script') is None or d.get('kind') in ('control', 'built', 'done', 'weights'):
                continue
            out.setdefault((d['script'], d.get('wave')), []).append((line, d))
    return out


def by_kind(rows, kind):
    return {round(d['tS'] * 60): d for _, d in rows if d['kind'] == kind and 'tS' in d and (kind != 'f' or (d.get('ph') == 'standing' and d.get('at') == 1))}


def slip(b):
    v = [b['vb'][i] - (b['w'][i] if b.get('w') else 0.0) for i in range(3)]
    f, u = b['bf'], b['bu']
    left = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]
    return abs(math.degrees(math.atan2(sum(v[i] * left[i] for i in range(3)), sum(v[i] * f[i] for i in range(3)))))


def main():
    first_root, probe_root, t1, t2, gate = sys.argv[1:6]
    variants = (sys.argv[6] if len(sys.argv) > 6 else 'd00,d06,d10').split(',')
    armname = sys.argv[7] if len(sys.argv) > 7 else 'yaw'
    T1 = [json.loads(l) for l in open(t1)]
    T2 = [json.loads(l) for l in open(t2)]
    samp = DS.sample(T1, 'on')
    key = lambda r: (r['seed'], r['script'], r['wave'])
    own = {key(r): r for r in samp}
    shift_default, medians, _, _ = DS.prep(samp)
    print(f'# The probe ({armname} arm): {len(samp)} first climbs of the on arm\'s first pass\n')
    # rows per seed
    first_rows, probe_rows = {}, {}
    for s in range(1, 6):
        first_rows[s] = rides(f'{first_root}/on/big_s{s}.jsonl')
        for v in ['on'] + variants:
            p = f'{probe_root}/{v}/big_s{s}.jsonl'
            if os.path.exists(p):
                probe_rows[(v, s)] = rides(p)
    # P1
    print('## P1: each probe ride against its first-pass on-arm ride, until the hand starts [M]\n')
    print('| variant | rides | equal throughout | first difference after the label (k > k0) | against the rule | first difference, steps after the label: min–max |')
    print('|---|---|---|---|---|---|')
    p1 = {}
    for v in ['on'] + variants:
        n = eq = ok = 0
        bad = []
        after = []
        for r in samp:
            s, sc, w = key(r)
            a = first_rows[s].get((sc, w), [])
            b = probe_rows.get((v, s), {}).get((sc, w), [])
            b = [x for x in b if x[1]['kind'] != 'yh']
            n += 1
            i = next((i for i in range(min(len(a), len(b))) if a[i][0] != b[i][0]), None)
            if i is None and len(a) == len(b):
                eq += 1
                ok += 1
                continue
            if i is None:
                i = min(len(a), len(b))
            row = (a[i] if i < len(a) else b[i])[1]
            k = round(row['tS'] * 60) if 'tS' in row else None
            k0 = round(r['tS0'] * 60)
            if v != 'on' and k is not None and k > k0:
                ok += 1
                after.append(k - k0)
            else:
                bad.append(f'{s}/{sc}/{w}: row {i} {row.get("kind")} k {k} label {k0}')
        p1[v] = {'n': n, 'equal': eq, 'pass': ok, 'bad': bad}
        print(f'| {v} | {n} | {eq} | {len(after)} | {len(bad)} | {(str(min(after)) + "–" + str(max(after))) if after else "—"} |')
        for x in bad[:5]:
            print(f'\n  against: {x}')
    print()
    # the probe's turns
    P = {}
    for r in T2:
        if r['ord'] == 1 and 'climb' in r['script']:
            P[(r['arm'], r['seed'], r['script'], r['wave'])] = r
    res = {}
    for v in ['on'] + variants:
        mine = [P.get((v,) + key(r)) for r in samp]
        res[v] = mine
    # counts
    def count(v):
        out = {'arrived': 0, 'a8': 0, 'stalled': 0, 'neither': 0, 'missing': 0, 'stood4': 0, 'a8_stood4': 0, 'v': [], 'L1': 0}
        for r, (s, sc, w) in zip(res[v], [key(x) for x in samp]):
            if r is None or not r.get('ser'):
                out['missing'] += 1
                continue
            m = RP.measured(r)
            out[m[0]] += 1
            st4 = DS.stood4(r)
            out['stood4'] += st4
            if m[0] == 'arrived' and m[2] >= 8:
                out['a8'] += 1
                out['a8_stood4'] += st4
            if m[0] == 'arrived':
                out['v'].append(m[2])
            # L1's form: 4 s after the stand
            rd = probe_rows.get((v, s), {}).get((sc, w), [])
            F, B = by_kind(rd, 'f'), by_kind(rd, 'b')
            f, b = F.get(240), B.get(240)
            if f and b and b.get('fv') and b['aoc'] <= 6 and f['vW'] >= 8:
                out['L1'] += 1
        return out
    print('## The count: `replay.py`\'s `measured()` on the probe\'s own rows, back within 6 m of the crest at 8 m/s or more within 4 s of the label [M]\n')
    print(f'The line is {LINE}.\n')
    print('| variant | sooner by s | arrived | at 8 m/s or more | against the line | vW at the arrival p50 | stalled | neither | stood 4 s from the label | at 8+ among those | L1\'s form (≤ 6 m of the crest at ≥ 8 m/s, 4 s after the stand) | missing |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|')
    C = {}
    for v in ['on'] + variants:
        c = count(v)
        C[v] = c
        sh = '— (first pass again)' if v == 'on' else f'{SHIFT[v]:.1f}'
        print(f'| {v} | {sh} | {c["arrived"]} | {c["a8"]} | {"at or over" if c["a8"] >= LINE else "under"} | {f2(med(c["v"]))} | {c["stalled"]} | {c["neither"]} | {c["stood4"]} | {c["a8_stood4"]} | {c["L1"]} | {c["missing"]} |')
    print()
    # P2
    print('## P2: d00 (the hand on the ride\'s own heading) against the on arm [M]\n')
    p2 = None
    if 'd00' in variants:
        cnt_ok = abs(C['d00']['a8'] - C['on']['a8']) <= 1 and abs(C['d00']['arrived'] - C['on']['arrived']) <= 1
        rows = []
        sp_ok = True
        for tu in (1.0, 2.0, 3.0):
            a, b, d = [], [], []
            pa, pb = [], []  # amendment B: the medians over the rides standing on both (fixed at the orchestration's review)
            n_over = 0
            for r0, r1 in zip(res['on'], res['d00']):
                if r0 is None or r1 is None:
                    continue
                x0 = (r0.get('at') or {}).get(f'{tu:g}')
                x1 = (r1.get('at') or {}).get(f'{tu:g}')
                if x0:
                    a.append(x0['vW'])
                if x1:
                    b.append(x1['vW'])
                if x0 and x1:
                    d.append(x1['vW'] - x0['vW'])
                    pa.append(x0['vW'])
                    pb.append(x1['vW'])
                    n_over += abs(x1['vW'] - x0['vW']) > 0.2
            md, dm = med(d), (med(pb) - med(pa)) if pa and pb else None
            ok = md is not None and abs(md) <= 0.2 and dm is not None and abs(dm) <= 0.2
            sp_ok = sp_ok and ok
            rows.append(f'| {tu:g} | {len(a)} / {len(b)} | {f2(med(a))} / {f2(med(b))} | {f2(med(pa))} / {f2(med(pb))} | {f2(dm)} | {len(d)} | {f2(md, 3)} | {f2(q(d, 0.1), 3)} – {f2(q(d, 0.9), 3)} | {n_over} | {"within" if ok else ("OUT: no ride stands on both" if not d else "OUT")} |')
        print(f'The count: on {C["on"]["a8"]} at 8 m/s or more ({C["on"]["arrived"]} arrived), d00 {C["d00"]["a8"]} ({C["d00"]["arrived"]}): {"within one ride" if cnt_ok else "MORE than one ride apart"}. '
              f'Stood 4 s: on {C["on"]["stood4"]}, d00 {C["d00"]["stood4"]}.\n')
        print('| s after the label | standing on / d00 | vW p50 on / d00, each arm\'s own standers | vW p50 on / d00, standing on both | difference of the medians (standing on both) | paired | paired difference p50 | p10 – p90 | rides over 0.2 m/s apart | 0.2 m/s |')
        print('|---|---|---|---|---|---|---|---|---|---|---|')
        print('\n'.join(rows))
        p2 = cnt_ok and sp_ok
        print(f'\n**P2 {"PASSES" if p2 else "FAILS"}.**' + ('' if p2 else ' By the coordinator\'s condition 1, d06 and d10 below are readings only, not a decision.') + '\n')
    # the hand: gap, moments, slip, A.2
    print('## The hand [M]\n')
    print('| variant | rides held | gap at the label p50 ° (p10–p90) | hand |yy| N m p50 / p90 | the rider\'s own |yRider| over the same steps p50 / p90 (first pass) | steps held p50 | lapsed by: record / 4 s / not standing | saturated steps |')
    print('|---|---|---|---|---|---|---|---|')
    H = {}
    for v in variants:
        gaps, yy, yr, nst, why, sat = [], [], [], [], {}, 0
        slips = []
        a2 = []
        per = []
        for r, rr in zip(samp, res[v]):
            s, sc, w = key(r)
            rd = probe_rows.get((v, s), {}).get((sc, w), [])
            yh = [d for _, d in rd if d['kind'] == 'yh']
            act = [d for d in yh if not d.get('off')]
            if not act:
                continue
            g0 = act[0]['gap0']
            gaps.append(g0)
            nst.append(len(act))
            for d in yh:
                if d.get('off'):
                    why[d['why']] = why.get(d['why'], 0) + 1
            sat += sum(d['sat'] for d in act)
            # the moment over the step just run: the row after an active row carries it
            for d in yh[1:]:
                yy.append(abs(d['yy']))
            O1 = by_kind(first_rows[s].get((sc, w), []), 'o')
            k0 = round(r['tS0'] * 60)
            for d in act[1:]:
                o = O1.get(k0 + d['i'])
                if o is not None and o.get('yRider') is not None:
                    yr.append(abs(o['yRider']))
            # slip through the forced turn
            S = round(SHIFT[v] * 60)
            B1 = by_kind(first_rows[s].get((sc, w), []), 'b')
            B2 = by_kind(rd, 'b')
            K = round(r['tk'] * 60) if r.get('tk') is not None else None
            sp, so = [], []
            for d in act:
                i = d['i']
                if K is not None and i + S > K:
                    break
                b2, b1 = B2.get(k0 + i), B1.get(k0 + i + S)
                if b2 is not None and b1 is not None:
                    sp.append(slip(b2))
                    so.append(slip(b1))
            if sp:
                slips.append((med(sp), med(so)))
            # A.2: the snap
            F2 = by_kind(rd, 'f')
            F1 = by_kind(first_rows[s].get((sc, w), []), 'f')
            win = [(abs(F2[k]['yaw']), F2[k]['vW']) for k in range(k0 + 1, k0 + 13) if k in F2]
            ownpk = max((abs(F1[k]['yaw']) for k in range(k0, k0 + 241) if k in F1), default=None)
            if win:
                pk, vpk = max(win)
                carve = math.degrees(vpk / 4.0)
                a2.append({'ride': f'{s}/{sc}/{w}', 'peak': pk, 'own': ownpk, 'carve': carve, 'over': pk > carve, 'gap0': g0})
            per.append({'key': (s, sc, w), 'gap0': g0, 'rec': rr})
        H[v] = {'gaps': gaps, 'slips': slips, 'a2': a2, 'per': per, 'yy': yy, 'yr': yr}
        print(f'| {v} | {len(gaps)} | {f2(med(gaps), 1)} ({f2(q(gaps, 0.1), 1)} – {f2(q(gaps, 0.9), 1)}) | {f2(med(yy), 1)} / {f2(q(yy, 0.9), 1)} | {f2(med(yr), 1)} / {f2(q(yr, 0.9), 1)} | {med(nst)} | '
              f'{why.get("record", 0)} / {why.get("4 s", 0)} / {why.get("standing", 0)} | {sat} |')
    print('\n**The slip through the forced turn** (|β|, deg; per ride the median over the forced turn, against the first pass at the same phase of the turn, step i + S) [M]\n')
    print('| variant | rides | probe p50 over rides | own p50 over rides | probe − own | paired difference p50 (p10–p90) | over 3° (the bank arm\'s condition) |')
    print('|---|---|---|---|---|---|---|')
    fires = {}
    for v in variants:
        sl = H[v]['slips']
        if not sl:
            print(f'| {v} | 0 | — | — | — | — | — |')
            continue
        a, b = med([x[0] for x in sl]), med([x[1] for x in sl])
        d = [x[0] - x[1] for x in sl]
        fires[v] = a - b > 3
        print(f'| {v} | {len(sl)} | {f2(a, 1)} | {f2(b, 1)} | {f2(a - b, 1)} | {f2(med(d), 1)} ({f2(q(d, 0.1), 1)} – {f2(q(d, 0.9), 1)}) | {"FIRES" if fires[v] else "no"} |')
    print()
    # A.2
    print('## Amendment A.2: the snap at the label [M]\n')
    print('| variant | rides | peak |yaw rate| in the closing window p50 / max °/s | the ride\'s own peak (first pass, label to 4 s) p50 | the carve\'s rate v / 4.0 m at the peak p50 °/s | over the carve\'s rate |')
    print('|---|---|---|---|---|---|')
    for v in variants:
        a2 = H[v]['a2']
        print(f'| {v} | {len(a2)} | {f2(med([x["peak"] for x in a2]), 0)} / {f2(max((x["peak"] for x in a2), default=None), 0)} | {f2(med([x["own"] for x in a2]), 0)} | {f2(med([x["carve"] for x in a2]), 0)} | {sum(x["over"] for x in a2)} |')
    for v in variants:
        over = [x for x in H[v]['a2'] if x['over']]
        if over:
            print(f'\n{v}, over the carve\'s rate: ' + '; '.join(f'{x["ride"]} {x["peak"]:.0f} °/s (carve {x["carve"]:.0f}, own peak {f2(x["own"], 0)}, gap {x["gap0"]:.1f}°)' for x in over))
    print()
    # A.3
    print('## Amendment A.3: split at the median gap at the label [M]\n')
    print('| variant | median |gap| ° | small-gap half: rides / at 8+ | large-gap half: rides / at 8+ |')
    print('|---|---|---|---|')
    for v in variants:
        per = [p for p in H[v]['per'] if p['rec'] is not None and p['rec'].get('ser')]
        if not per:
            continue
        mg = med([abs(p['gap0']) for p in per])
        def a8(p):
            m = RP.measured(p['rec'])
            return m[0] == 'arrived' and m[2] >= 8
        lo = [p for p in per if abs(p['gap0']) <= mg]
        hi = [p for p in per if abs(p['gap0']) > mg]
        print(f'| {v} | {mg:.1f} | {len(lo)} / {sum(a8(p) for p in lo)} | {len(hi)} / {sum(a8(p) for p in hi)} |')
    print()
    # A.4
    print('## Amendment A.4: new falls (fell within 4 s of the label, against stood the 4 s) [M]\n')
    for v in variants:
        nf, ns = [], []
        for r0, r1, r in zip(res['on'], res[v], samp):
            if r0 is None or r1 is None:
                continue
            k = f'{r["seed"]}/{r["script"]}/{r["wave"]}'
            if DS.stood4(r0) and not DS.stood4(r1):
                nf.append(f'{k} at {r1["t_fall"]:.2f} s')
            if not DS.stood4(r0) and DS.stood4(r1):
                ns.append(f'{k} (on fell at {r0["t_fall"]:.2f} s)')
        print(f'- **{v}:** probe falls where the on arm stood: {len(nf)}' + (f' ({"; ".join(nf)})' if nf else '') + f'. On-arm falls where the probe stood: {len(ns)}' + (f' ({"; ".join(ns)})' if ns else '') + '.')
        # falls by time: earlier / later
        dt = [r1['t_fall'] - r0['t_fall'] for r0, r1 in zip(res['on'], res[v]) if r0 and r1 and r0.get('t_fall') is not None and r1.get('t_fall') is not None]
        print(f'  Both fell: {len(dt)}; the probe\'s fall minus the on arm\'s, p50 {f2(med(dt))} s (p10 {f2(q(dt, 0.1))}, p90 {f2(q(dt, 0.9))}); sooner by 0.25 s or more: {sum(1 for x in dt if x <= -0.25)}, later by 0.25 s or more: {sum(1 for x in dt if x >= 0.25)}.')
    print()
    # the decision
    dec = None
    if 'd10' in variants:
        d10 = C['d10']['a8']
        if p2 is False:
            dec = f'P2 fails: d10\'s {d10} is a reading only, not a decision'
        elif d10 < LINE:
            dec = f'd10 under the line ({d10} < {LINE}): stop; a forced sooner turn brings too few back'
        else:
            dec = f'd10 at the line or over ({d10} >= {LINE}): the probe agrees with the soft reading'
        print(f'## The decision on the {armname} arm\n\n**{dec}.** d06: {C.get("d06", {}).get("a8")}.')
    g = json.load(open(gate))
    g['probe' if armname == 'yaw' else f'probe_{armname}'] = {
        'arm': armname, 'line': LINE, 'n': len(samp), 'P1': {v: {k: p1[v][k] for k in ('n', 'equal', 'pass')} for v in p1}, 'P2': p2,
        'points': {v: {'shift': None if v == 'on' else SHIFT[v], 'a8': C[v]['a8'], 'arrived': C[v]['arrived'], 'stood4': C[v]['stood4'], 'a8_stood4': C[v]['a8_stood4'], 'L1': C[v]['L1']} for v in C},
        'slip_fires': fires, 'decision': dec,
        'note': 'measured on the probe\'s own rows by replay.py\'s measured() [M]; the forced sooner turn by the yaw hand inside the solve'}
    json.dump(g, open(gate, 'w'), indent=1)


if __name__ == '__main__':
    main()
