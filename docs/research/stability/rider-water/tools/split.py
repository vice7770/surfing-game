"""3.9z phase 2: the split of the capture point's speed term (REGISTRATION-p2.md §2-§4, §7), from the CAPROW runs (read only).

Usage: python3 -I split.py <scratch> <out dir>
  <scratch>  the session scratch: rows in 39z/p2/runs/{C/on, T/on/T1, T/on/T2}/big_s1..5.jsonl, phase 1's 39z/out/rides.jsonl
Writes <out dir>/falls.jsonl (one record per class (iii) fall, for R1), and prints the tables (Markdown).
Reuses phase 1's `tables.py` for the phase rule, the lock and the fall classes (R1 shares none of this).
"""
import json
import math
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tables import fall_class, lock_time, phases_climb  # noqa: E402

PARTS = ('xa', 'xs', 'xy', 'xr', 'xp')
NAMES = {'xa': '(a) body', 'xs': '(b1) slide', 'xy': '(b2) yaw swing', 'xr': '(b3) roll swing', 'xp': '(b4) pitch swing', 'ab': "(a') body less board centre"}
G2 = ('ab', 'xy', 'xr', 'xp')
SETS = {
    'C': ('39z/p2/runs/C/on/big_s{}.jsonl', ('hisway:climb', 'hisway:climb1')),
    'T1': ('39z/p2/runs/T/on/T1/big_s{}.jsonl', ('hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR')),
    'T2': ('39z/p2/runs/T/on/T2/big_s{}.jsonl', ('hisway:left', 'hisway:right')),
}
KEEP = {'f': ('ph', 'at', 'st', 'vW', 'vG', 'res'), 'w': ('cA', 'cSA', 'cW', 'cT', 'cM'), 'o': ('hdg',), 'b': ('fv', 'aoc'),
        's': None, 'c': None, 'cp': None}


def load(path, scripts):
    rides, summ = {}, {}
    for line in open(path):
        if not line.startswith('{"kind":"'):
            continue
        k = line[9:line.find('"', 9)]
        if k == 'summary':
            r = json.loads(line)
            if r.get('script') in scripts:
                summ[(r['script'], r['wave'])] = r
            continue
        if k not in KEEP:
            continue
        d = json.loads(line)
        if d.get('script') not in scripts or d.get('tS') is None:
            continue
        keep = KEEP[k]
        r = {x: d.get(x) for x in keep} if keep is not None else d
        rides.setdefault((d['script'], d['wave']), {}).setdefault(round(d['tS'], 4), {})[k] = r
    return rides, summ


def phases_climb_literal(script, by_t):
    """Phase 1's REGISTRATION.md §2 in its literal order: phases_climb without the `c.m` = 0 guard on the S-line's phases."""
    out = {}
    ft_done = False
    down_from = None
    for t in sorted(by_t):
        d = by_t[t]
        f = d.get('f')
        if not f or f.get('ph') != 'standing' or f.get('at') != 1:
            continue
        s, c, b = d.get('s'), d.get('c'), d.get('b')
        sph = s['ph'] if s else None
        cm = c['m'] if c else 0
        if sph == -2:
            out[t] = 'stand'
            continue
        if cm == 2 and c.get('T'):
            down_from = t
        cmd = None
        if sph == -1 and not ft_done:
            if s.get('pH') is not None and s['pH'] >= 40:
                ft_done = True
            else:
                cmd = 'first turn'
        if cmd is None and (sph == 1 or cm == 1):
            cmd = 'up turn'
        if cmd is None and sph == 2:
            cmd = 'turn down'
        if cmd is None and cm == 2 and down_from is not None:
            th, aim = c.get('th'), c.get('aim')
            if (th is not None and aim is not None and abs(th - aim) <= 10) or t - down_from >= 1.2 - 1e-9:
                down_from = None
            else:
                cmd = 'turn down'
        if cmd is not None:
            if b and b.get('fv') == 1 and b.get('aoc') is not None and 0 <= b['aoc'] < 2:
                cmd = 'top'
            out[t] = cmd
        elif t >= 1.0 and b and (b.get('fv') == 0 or (b.get('aoc') is not None and b['aoc'] >= 9)):
            out[t] = 'run-out'
        else:
            out[t] = 'line'
    return out


def standing(by_t):
    return [t for t in sorted(by_t) if by_t[t].get('f', {}).get('ph') == 'standing' and by_t[t]['f'].get('at') == 1]


def parts(cp):
    p = {x: cp[x] for x in PARTS}
    p['ab'] = cp['xa'] + cp['xs']
    return p


def bins(by_t, ts, t0, n):
    """Mean per 0.1 s bin from t0 over unfrozen cp steps: cA, cSA (the cp row's xS), cW, the parts, the yaw rate."""
    out = [None] * n
    acc = [[] for _ in range(n)]
    for t in ts:
        k = int(math.floor((t - t0) / 0.1 + 1e-9))
        if 0 <= k < n:
            cp, w = by_t[t].get('cp'), by_t[t].get('w')
            if cp and w and cp['fz'] == 0 and w.get('cA') is not None:
                acc[k].append((t, cp, w))
    for k, a in enumerate(acc):
        if not a:
            continue
        m = {'n': len(a), 'cA': st.fmean(w['cA'] for _, _, w in a), 'cSA': st.fmean(cp['xS'] for _, cp, _ in a),
             'cW': st.fmean(w['cW'] for _, _, w in a), 'wy': st.fmean(cp['wB'][1] for _, cp, _ in a)}
        for x in PARTS + ('ab',):
            m[x] = st.fmean(parts(cp)[x] for _, cp, _ in a)
        out[k] = m
    return out


def onset(B, sg):
    idx = [k for k, b in enumerate(B) if b is not None]
    A = {k: sg * B[k]['cA'] for k in idx}
    if not idx:
        return None
    on = idx[-1]
    for j in range(len(idx) - 2, -1, -1):
        if A[idx[j]] < A[idx[j + 1]]:
            on = idx[j]
        else:
            break
    return on


def period(B, ks, sg, tau):
    ks = [k for k in ks if B[k] is not None]
    if not ks:
        return None
    out = {'bins': len(ks)}
    for x in PARTS + ('ab',):
        out['m_' + x] = st.fmean(tau * B[k][x] for k in ks)
        out['d_' + x] = sg * (B[ks[-1]][x] - B[ks[0]][x])
    out['d_cSA'] = sg * (B[ks[-1]]['cSA'] - B[ks[0]]['cSA'])
    out['m_cSA'] = st.fmean(tau * B[k]['cSA'] for k in ks)
    d2 = {x: out['d_' + x] for x in G2}
    out['dom2'] = max(d2, key=lambda x: abs(d2[x]))
    d1 = {x: out['d_' + x] for x in PARTS}
    out['dom1'] = max(d1, key=lambda x: abs(d1[x]))
    out['share2'] = d2[out['dom2']] / out['d_cSA'] if abs(out['d_cSA']) > 1e-9 else None
    m2 = {x: abs(out['m_' + x]) for x in G2}
    out['big2'] = max(m2, key=m2.get)
    return out


def fall_record(setname, seed, script, wave, sm, by_t, ph, lit):
    fa = sm['fellAfterStand']
    ts = standing(by_t)
    last = max(t for t in ts if t < fa + 1e-9) if ts else None
    win = [t for t in ts if fa - 1.5 - 1e-9 <= t < fa - 1e-9]
    w_last = by_t[last].get('w') if last is not None else None
    if not win or not w_last or w_last.get('cA') is None:
        return None
    sg = 1 if w_last['cA'] >= 0 else -1
    wys = [by_t[t]['cp']['wB'][1] for t in win if by_t[t].get('cp')]
    tau = 1 if wys and st.fmean(wys) >= 0 else -1
    agree = sum(1 for x in wys if (x >= 0) == (tau > 0)) / len(wys) if wys else None
    B = bins(by_t, win, fa - 1.5, 15)
    on = onset(B, sg)
    rec = {'set': setname, 'seed': seed, 'script': script, 'wave': wave, 'fa': fa, 'cT': w_last.get('cT'),
           'phase': ph.get(last), 'phaseLit': lit.get(last) if lit else None, 'sigma': sg, 'tau': tau, 'into': sg == tau,
           'agree': agree, 'onset': on,
           'yawRate': st.median(abs(x) * 180 / math.pi for x in wys) if wys else None,
           'hdgTurn': None, 'bins': B}
    O = [by_t[t].get('o') for t in win if by_t[t].get('o')]
    if len(O) >= 2:
        d = (O[-1]['hdg'] - O[0]['hdg'] + 180) % 360 - 180
        rec['hdgTurn'] = d
    rec['before'] = period(B, list(range(0, on)), sg, tau) if on is not None else None
    rec['mid'] = period(B, list(range(on, 10)), sg, tau) if on is not None and on < 10 else None
    rec['last'] = period(B, list(range(10, 15)), sg, tau)
    rec['all'] = period(B, list(range(0, 15)), sg, tau)
    # R1's two windows: plain means over steps, sigma sign, [fa-1.5, fa-0.5) and [fa-0.5, fa).
    for nm, a, b in (('r1a', fa - 1.5, fa - 0.5), ('r1b', fa - 0.5, fa)):
        ss = [by_t[t]['cp'] for t in win if a - 1e-9 <= t < b - 1e-9 and by_t[t].get('cp') and by_t[t]['cp']['fz'] == 0]
        rec[nm] = {x: (st.fmean(sg * parts(c)[x] for c in ss) if ss else None) for x in PARTS}
    # "From when": the first bin from which (a') or a swing, sigma-signed, exceeds the sum of the others to the fall.
    fw = {}
    for x in G2:
        first = None
        for k in range(15):
            if B[k] is None:
                continue
            v = sg * B[k][x]
            others = sum(sg * B[k][y] for y in G2 if y != x)
            if v > others:
                if first is None:
                    first = k
            else:
                first = None
        fw[x] = first
    rec['fromWhen'] = fw
    return rec


def episodes(ph, names):
    out = []
    cur = None
    for t in sorted(ph):
        p = ph[t]
        if cur and p == cur['ph'] and t - cur['ts'][-1] <= 0.05 + 1e-9:
            cur['ts'].append(t)
            continue
        if cur:
            out.append(cur)
        cur = {'ph': p, 'ts': [t]} if p in names else None
    if cur:
        out.append(cur)
    return out


def aligned(by_t, ts, t0, n):
    B = bins(by_t, ts, t0, n)
    first = [t for t in ts if t0 - 1e-9 <= t < t0 + 1.5 - 1e-9 and by_t[t].get('cp')]
    wys = [by_t[t]['cp']['wB'][1] for t in first]
    tau = 1 if wys and st.fmean(wys) >= 0 else -1
    return B, tau


def main():
    root, outdir = sys.argv[1], sys.argv[2]
    os.makedirs(outdir, exist_ok=True)
    falls, ctrl = [], {}
    resid = {'n': 0, 'fz': 0, 'xE': 0.0, 'xV': 0.0, 'zV': 0.0, 'wcSA': 0.0, 'nW': 0}
    phase_counts = {}
    for setname, (pat, scripts) in SETS.items():
        for seed in range(1, 6):
            path = os.path.join(root, pat.format(seed))
            if not os.path.exists(path):
                print(f'# missing {path}', file=sys.stderr)
                continue
            rides, summ = load(path, scripts)
            for (script, wave), sm in sorted(summ.items()):
                by_t = rides.get((script, wave), {})
                cls = fall_class(sm, by_t)
                if cls is None:
                    continue
                for t, d in by_t.items():
                    cp = d.get('cp')
                    if not cp:
                        continue
                    resid['n'] += 1
                    if cp['fz']:
                        resid['fz'] += 1
                    else:
                        resid['xE'] = max(resid['xE'], abs(cp['xE']))
                        w = d.get('w')
                        if w and w.get('cSA') is not None:
                            resid['nW'] += 1
                            resid['wcSA'] = max(resid['wcSA'], abs(w['cSA'] - cp['xS']))
                    resid['xV'] = max(resid['xV'], abs(cp['xV']))
                    resid['zV'] = max(resid['zV'], abs(cp['zV']))
                ts = standing(by_t)
                if setname == 'C':
                    ph, lit = phases_climb(script, by_t), phases_climb_literal(script, by_t)
                else:
                    lock = lock_time(by_t)
                    ph = {t: ('before' if lock is None or t < lock - 1e-9 else ('lock' if t <= lock + 1.5 + 1e-9 else 'after')) for t in ts}
                    lit = None
                fa = sm.get('fellAfterStand')
                if cls == '(iii) balance':
                    rec = fall_record(setname, seed, script, wave, sm, by_t, ph, lit)
                    if rec:
                        falls.append(rec)
                        key = (setname, script)
                        pc = phase_counts.setdefault(key, {'guard': {}, 'literal': {}})
                        pc['guard'][rec['phase']] = pc['guard'].get(rec['phase'], 0) + 1
                        if lit is not None:
                            pc['literal'][rec['phaseLit']] = pc['literal'].get(rec['phaseLit'], 0) + 1
                # Controls and falling episodes, by time since the turn began.
                cut = (fa - 1.5) if fa is not None else math.inf
                if setname == 'C':
                    for ep in episodes(ph, ('up turn', 'turn down')):
                        is_fall = cls == '(iii) balance' and fa is not None and ep['ts'][0] <= max(t for t in ts if t < fa + 1e-9) <= ep['ts'][-1] + 1e-9
                        eps = ep['ts'] if is_fall else [t for t in ep['ts'] if t < cut - 1e-9]
                        if is_fall:
                            eps = [t for t in eps if t < fa - 1e-9]
                        if not eps:
                            continue
                        B, tau = aligned(by_t, eps, ep['ts'][0], 15)
                        ctrl.setdefault((setname, ep['ph'], 'falling' if is_fall else 'control'), []).append((B, tau))
                else:
                    lock = lock_time(by_t)
                    if lock is None:
                        continue
                    if cls == '(iii) balance':
                        eps, kind = [t for t in ts if lock - 1e-9 <= t < fa - 1e-9], 'falling'
                    else:
                        eps, kind = [t for t in ts if lock - 1e-9 <= t < cut - 1e-9], 'control'
                    if not eps:
                        continue
                    B, tau = aligned(by_t, eps, lock, 20)
                    ctrl.setdefault((setname, 'lock', kind), []).append((B, tau))
            print(f'# {setname} seed {seed}: {len(summ)} rides', file=sys.stderr)
    with open(os.path.join(outdir, 'falls.jsonl'), 'w') as fh:
        for r in falls:
            fh.write(json.dumps(r) + '\n')
    report(falls, ctrl, resid, phase_counts)


def fm(v, f='{:+.3f}'):
    return '-' if v is None else f.format(v)


def report(falls, ctrl, resid, phase_counts):
    print('## P2.0 The residual of the split [M]\n')
    print(f'- cp rows read: {resid["n"]}; frozen (light feet): {resid["fz"]}.')
    print(f'- largest |xE| (the state\'s speedAcross less the five parts) over unfrozen steps: {resid["xE"]:.2e} m/s.')
    print(f'- largest |xV|, |zV| (the projected velocity given to capture, less the parts) over all steps: {resid["xV"]:.2e}, {resid["zV"]:.2e} m/s.')
    print(f'- largest |w.cSA - cp.xS| over {resid["nW"]} unfrozen steps (the w row rounds to 5 places): {resid["wcSA"]:.2e} m/s.\n')
    print('## P2.1 The falls by phase, both phase rules [M]\n')
    print('| set | drive | rule | phases |')
    print('| --- | --- | --- | --- |')
    for (s, d), pc in sorted(phase_counts.items()):
        print(f'| {s} | `{d}` | with the c.m = 0 guard (phase 1 code) | {dict(sorted(pc["guard"].items(), key=lambda x: str(x[0])))} |')
        if pc['literal']:
            print(f'| {s} | `{d}` | literal order | {dict(sorted(pc["literal"].items(), key=lambda x: str(x[0])))} |')
    # Groups for the tables.
    groups = {}
    for r in falls:
        g = (r['set'], r['phase']) if r['set'] == 'C' else (r['set'], 'all')
        groups.setdefault(g, []).append(r)
    print('\n## P2.2 The split on each balance fall, by period: medians over falls of each part\'s mean (m/s, + toward the inside of the turn) [M]/[C]\n')
    print('Periods: before the onset; from the onset to fall - 0.5 s; the last 0.5 s. (a\') = (a) + (b1).\n')
    cols = ['xa', 'xs', 'ab', 'xy', 'xr', 'xp']
    print('| set | phase | falls | into / out of the turn | onset bin (median; s before the fall) | yaw rate median deg/s | period | ' + ' | '.join(NAMES[c] for c in cols) + ' | cSA |')
    print('|' + ' --- |' * (8 + len(cols)))
    for g, rs in sorted(groups.items(), key=lambda x: (x[0][0], str(x[0][1]))):
        into = sum(1 for r in rs if r['into'])
        ons = [r['onset'] for r in rs if r['onset'] is not None]
        on = st.median(ons) if ons else None
        yr = st.median([r['yawRate'] for r in rs if r['yawRate'] is not None])
        for pn in ('before', 'mid', 'last'):
            ps = [r[pn] for r in rs if r[pn]]
            if not ps:
                continue
            cells = [fm(st.median([p['m_' + c] for p in ps])) for c in cols]
            print(f'| {g[0]} | {g[1]} | {len(rs)} | {into} / {len(rs) - into} | {fm(on, "{:.1f}")} ({fm(1.5 - on * 0.1 if on is not None else None, "{:.2f}")}) | {yr:.1f} | {pn} (n {len(ps)}) | ' + ' | '.join(cells) + f' | {fm(st.median([p["m_cSA"] for p in ps]))} |')
    print('\n## P2.3 What grows outward: medians over falls of the growth Δ(σ·part) across each period (m/s, + outward), and the part that dominates [M]/[C]\n')
    print('| set | phase | period | n | ' + ' | '.join('Δ ' + NAMES[c] for c in cols) + ' | Δ cSA | dominant of (a\'), yaw, roll, pitch (count) | dominant of the five (count) | median share of the dominant |')
    print('|' + ' --- |' * (4 + len(cols) + 4))
    for g, rs in sorted(groups.items(), key=lambda x: (x[0][0], str(x[0][1]))):
        for pn in ('before', 'mid', 'last', 'all'):
            ps = [r[pn] for r in rs if r[pn]]
            if not ps:
                continue
            cells = [fm(st.median([p['d_' + c] for p in ps])) for c in cols]
            dom2, dom1 = {}, {}
            for p in ps:
                dom2[p['dom2']] = dom2.get(p['dom2'], 0) + 1
                dom1[p['dom1']] = dom1.get(p['dom1'], 0) + 1
            sh = [p['share2'] for p in ps if p['share2'] is not None]
            print(f'| {g[0]} | {g[1]} | {pn} | {len(ps)} | ' + ' | '.join(cells) + f' | {fm(st.median([p["d_cSA"] for p in ps]))} | '
                  + ', '.join(f'{NAMES[k]} {v}' for k, v in sorted(dom2.items(), key=lambda x: -x[1])) + ' | '
                  + ', '.join(f'{NAMES[k]} {v}' for k, v in sorted(dom1.items(), key=lambda x: -x[1])) + f' | {fm(st.median(sh) if sh else None, "{:.2f}")} |')
    print('\n## P2.4 From when: the first bin (0.1 s, from fall - 1.5 s) from which each part, σ-signed, exceeds the sum of the others to the fall; count of falls where it does at all, median bin [M]\n')
    print('| set | phase | falls | ' + ' | '.join(NAMES[c] for c in G2) + ' |')
    print('|' + ' --- |' * (3 + len(G2)))
    for g, rs in sorted(groups.items(), key=lambda x: (x[0][0], str(x[0][1]))):
        cells = []
        for c in G2:
            v = [r['fromWhen'][c] for r in rs if r['fromWhen'][c] is not None]
            cells.append(f'{len(v)}; bin {st.median(v):.0f}' if v else '0')
        print(f'| {g[0]} | {g[1]} | {len(rs)} | ' + ' | '.join(cells) + ' |')
    print('\n## P2.5 The control: falling against surviving turns by time since the turn began, bin medians of τ·part (m/s, + inside), n [M]\n')
    print('| set | phase | kind | n | bin | t s | yaw rate deg/s | ' + ' | '.join(NAMES[c] for c in cols) + ' | cSA |')
    print('|' + ' --- |' * (7 + len(cols) + 1))
    for key in sorted(ctrl):
        L = ctrl[key]
        nb = 20 if key[0] != 'C' else 15
        for k in range(0, nb, 2):
            vals = [(B[k], tau) for B, tau in L if B[k] is not None]
            if len(vals) < 3:
                continue
            cells = [fm(st.median([tau * b[c] for b, tau in vals])) for c in cols]
            yr = st.median([tau * b['wy'] * 180 / math.pi for b, tau in vals])
            print(f'| {key[0]} | {key[1]} | {key[2]} | {len(vals)} | {k} | {k / 10:.1f} | {yr:+.1f} | ' + ' | '.join(cells)
                  + f' | {fm(st.median([tau * b["cSA"] for b, tau in vals]))} |')


if __name__ == '__main__':
    main()
