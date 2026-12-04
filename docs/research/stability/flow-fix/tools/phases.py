"""3.9g (3.9f's reader; ROOT gains K = <scratch>/39g/runs, GROUPS are T against K on b1 and m8 his way, and two
commands: `kin` the check (a) of REGISTRATION.md §3 and `speed` vW and vG at tS 0-5). 3.9f 2.1-2.3: the speed budget by phase and term, tall against Compress, against real numbers (REGISTRATION.md §3-§6).

usage: python3 -I phases.py budget|pairs|refs|control   (roots: T <scratch>/39f/runs, D <scratch>/39c/runs)

budget  per bench, group and phase: n, dur, vW and vG at the ends (km/h, medians), each term in km/h per second (mean over
        rides) and in N (median over rides of the window's mean along the track; the drive's as term x M / dur).
pairs   none:straight against compress:straight (and hisway against none:straight), same seed and wave: paired medians of
        vW at tS 1-5, atk, pit, his place (p row Gz, Nz, Lz less Lb/2, + forward) and each term over tS 0.2-5, A and T.
refs    the §6 ratios per ride (window means at vW >= 3), medians per bench, group and phase, with the verdicts.
control C1: T's s rows against 3.9c's D rows, field for field, on every ride both have.
"""
import json
import math
import os
import statistics as stt
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import budget  # noqa: E402
from q3 import band, frame_ref  # noqa: E402

SC = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
ROOT = {'T': f'{SC}/39f/runs', 'D': f'{SC}/39c/runs', 'K': f'{SC}/39g/runs'}
GROUP = {'b1': 'big', 'b2': 'big', 'm8': 'med'}
KMH = 3.6
G = 9.81
DRAG = ['Fp', 'Ffr', 'Ffin', 'Frl', 'Fr', 'Fam', 'Frad', 'Fb']
OTHER = ['Fbed', 'Ffro', 'Fsuc', 'as', 'cy', 'lo']
COLS = ['du', 'slope', 'wch'] + DRAG + ['other', 'rel', 'res']
HOLD = {'b1': 5.0, 'b2': 6.0, 'm8': 8.0}
REL = {'b1': 2.0, 'b2': 3.0, 'm8': 2.0}


def load(arm, bench, seeds=(1, 2, 3), p=False):
    rides, sx, summ, prow = {}, {}, {}, {}
    for s in seeds:
        path = f'{ROOT[arm]}/{bench}/{arm}/{GROUP[bench]}_s{s}.jsonl'
        if not os.path.exists(path):
            continue
        for line in open(path):
            if line.startswith('{"kind":"s"'):
                d = json.loads(line)
                rides.setdefault((s, d['wave'], d['script']), []).append(d)
            elif line.startswith('{"kind":"sx"'):
                d = json.loads(line)
                sx[(s, d['wave'], d['script'])] = d
            elif line.startswith('{"kind":"summary"'):
                d = json.loads(line)
                summ[(s, d['wave'], d['script'])] = d
            elif p and line.startswith('{"kind":"p"'):
                d = json.loads(line)
                prow.setdefault((s, d['wave'], d['script']), {})[round(d['tS'] * 60)] = d
    for k in rides:
        rides[k].sort(key=lambda d: d['t'])
    return {'rides': rides, 'sx': sx, 'sum': summ, 'p': prow}


def steps_any(frames, t0):
    """budget.steps over attached frames in any phase, with fr['tS'] replaced by t - t0 (for the stand phase)."""
    fr2 = []
    for d in frames:
        if d.get('at') != 1:
            fr2.append(dict(d, at=0))
            continue
        fr2.append(dict(d, tS=d['t'] - t0, ph='standing'))
    return budget.steps(fr2)


def stood(info, k):
    rows = info['rides'][k]
    return any(d['tS'] is not None and d['at'] == 1 and d['ph'] == 'standing' for d in rows)


def end_of(info, k, b):
    s = info['sum'].get(k)
    fell = s.get('fellAfterStand') if s else None
    return min(b, fell - 0.25) if fell is not None else b


def phase_window(info, k, phase, bench):
    """(steps, a, b) of the ride's window for the phase, or None."""
    rows = info['rides'][k]
    if phase == 'S':
        x = info['sx'].get(k)
        if not x or x.get('pop') is None or x.get('stand') is None:
            return None
        st = steps_any(rows, x['stand'])
        return st, x['pop'] - x['stand'], 0.0
    a, b = {'A': (0.0, 2.0), 'T': (2.0, 5.0), 'U': (1.0, REL[bench]), 'X': (REL[bench], REL[bench] + 3.0), 'P': (0.2, 5.0)}[phase]
    b = end_of(info, k, b)
    if b <= a + 0.1:
        return None
    return budget.steps(rows), a, b


def term_row(w):
    sm = budget.sums(w)
    M = w[0]['M']
    out = {c: sm[c] for c in ('du', 'slope', 'wch', 'rel', 'res')}
    for p in DRAG:
        out[p] = sm[p]
    out['other'] = sum(sm[p] for p in OTHER)
    out['dur'] = sm['dur']
    # N: forces' mean along the track; the drive's and the rest's as term x M / dur
    n = {p: sm[f'N.{p}'] for p in DRAG}
    n['other'] = sum(sm[f'N.{p}'] for p in OTHER)
    for c in ('du', 'slope', 'wch', 'rel', 'res'):
        n[c] = out[c] * M / sm['dur']
    out['N'] = n
    f0, f1 = w[0]['fr'], w[-1]['fr']
    out['vW0'], out['vW1'] = f0['vW'], f1['vW']
    out['vG0'], out['vG1'] = f0['vG'], f1['vG']
    out['vWm'] = sum(x['fr']['vW'] for x in w) / len(w)
    out['R'] = [x['R'] for x in w]
    return out


def med(xs):
    xs = [x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x))]
    return stt.median(xs) if xs else float('nan')


def q(xs, p):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return float('nan')
    i = p * (len(xs) - 1)
    lo = int(math.floor(i))
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def ride_terms(info, keys, phase, bench):
    out = {}
    for k in keys:
        if not stood(info, k):
            continue
        pw = phase_window(info, k, phase, bench)
        if not pw:
            continue
        st, a, b = pw
        w = budget.window(st, a, b)
        if len(w) < 6:
            continue
        out[k] = (term_row(w), w)
    return out


GROUPS = []
for _bench in ('b1', 'm8'):
    for _name, _scripts, _ph in (('tall straight', ('none:straight',), 'SAT'), ('Compress straight', ('compress:straight',), 'SAT'),
                                 ('his way straight', ('hisway',), 'SAT'), ('his-way turns', ('hisway:left', 'hisway:right'), 'SUX')):
        for _arm in ('T', 'K'):
            GROUPS.append((_bench, _arm, _name, _scripts, _ph))
PHASE_NAME = {'S': 'stand (pop->stand)', 'A': 'after standing tS 0-2', 'T': 'straight trim tS 2-5', 'U': 'turn (stick held)', 'X': 'after the turn (3 s)'}
_cache = {}


def info_of(arm, bench, p=False):
    key = (arm, bench, p)
    if key not in _cache:
        _cache[key] = load(arm, bench, p=p)
    return _cache[key]


def cmd_budget():
    closure = []
    for bench, arm, name, scripts, phases in GROUPS:
        info = info_of(arm, bench)
        keys = [k for k in info['rides'] if k[2] in scripts]
        print(f'\n### {bench} {name} [{arm}]: {len(keys)} rides with s rows')
        print('| phase | n | dur s | vW start->end km/h | vG start->end km/h | ' + ' | '.join(COLS) + ' |')
        print('| --- | --- | --- | --- | --- | ' + ' | '.join('---' for _ in COLS) + ' |')
        for ph in phases:
            rt = ride_terms(info, keys, ph, bench)
            if not rt:
                print(f'| {PHASE_NAME[ph]} | 0 |')
                continue
            rs = [r for r, _ in rt.values()]
            for r in rs:
                closure.extend(r['R'])
            kmhps = {c: sum(r[c] / r['dur'] for r in rs) / len(rs) * KMH for c in COLS}
            nn = {c: med([r['N'][c] for r in rs]) for c in COLS}
            cells = ' | '.join(f'{kmhps[c]:+.2f} ({nn[c]:+.0f} N)' for c in COLS)
            print(f'| {PHASE_NAME[ph]} | {len(rs)} | {med([r["dur"] for r in rs]):.2f} | {med([r["vW0"] for r in rs]) * KMH:.1f}->{med([r["vW1"] for r in rs]) * KMH:.1f} | '
                  f'{med([r["vG0"] for r in rs]) * KMH:.1f}->{med([r["vG1"] for r in rs]) * KMH:.1f} | {cells} |')
            drag = {c: kmhps[c] for c in DRAG + ['other']}
            top = sorted(drag.items(), key=lambda kv: kv[1])[:3]
            drive = kmhps['slope'] + kmhps['wch']
            print(f'|  top drags: ' + ', '.join(f'{c} {v:+.2f}' for c, v in top) + f'; drive (slope+wch) {drive:+.2f} km/h/s; per-ride residual median {med([abs(r["res"]) for r in rs]):.3f} m/s |')
    closure.sort()
    print(f'\nC2 closure |R|/Mg median {closure[len(closure) // 2]:.4f}, q90 {closure[int(0.9 * len(closure))]:.4f} ({len(closure)} steps)')


def at(rows, t, tol=0.009):
    best = None
    for d in rows:
        if d['tS'] is None:
            continue
        if best is None or abs(d['tS'] - t) < abs(best['tS'] - t):
            best = d
    return best if best is not None and abs(best['tS'] - t) <= tol and best['at'] == 1 and best['ph'] == 'standing' else None


def place(info, k, a, b):
    pr = info['p'].get(k, {})
    xs = [d for i, d in pr.items() if a * 60 <= i <= b * 60]
    out = {}
    for f in ('Gz', 'Nz', 'Lz'):
        v = [d[f] - d['Lb'] / 2 for d in xs if d.get(f) is not None and d.get('Lb')]
        out[f] = sum(v) / len(v) if v else None
    return out


def cmd_pairs():
    for bench in ('b1', 'm8'):
        info = info_of('T', bench, p=True)
        for A, B in (('none:straight', 'compress:straight'), ('none:straight', 'hisway')):
            print(f'\n### {bench}: {B} minus {A} (same seed and wave)')
            keys = sorted({(k[0], k[1]) for k in info['rides']})
            pairs = [(sw + (A,), sw + (B,)) for sw in keys if sw + (A,) in info['rides'] and sw + (B,) in info['rides']
                     and stood(info, sw + (A,)) and stood(info, sw + (B,))]
            print(f'pairs stood: {len(pairs)}')
            # speeds
            line = []
            for t in (1, 2, 3, 4, 5):
                d = []
                for ka, kb in pairs:
                    if end_of(info, ka, 99) < t or end_of(info, kb, 99) < t:
                        continue
                    fa, fb = at(info['rides'][ka], t), at(info['rides'][kb], t)
                    if fa and fb:
                        d.append((fa['vW'], fb['vW']))
                if d:
                    diff = [y - x for x, y in d]
                    line.append(f'tS {t}: {B} {med([y for _, y in d]) * KMH:.1f} vs {A} {med([x for x, _ in d]) * KMH:.1f} km/h, paired {med(diff):+.2f} m/s ({med(diff) * KMH:+.1f} km/h; n {len(d)}; down {sum(x < 0 for x in diff)})')
            print('vW: ' + '; '.join(line))
            for ph, (a, b) in (('A', (0.0, 2.0)), ('T', (2.0, 5.0)), ('P', (0.2, 5.0))):
                rows = []
                for ka, kb in pairs:
                    e = min(end_of(info, ka, b), end_of(info, kb, b))
                    if e <= a + 0.3:
                        continue
                    wa = budget.window(budget.steps(info['rides'][ka]), a, e)
                    wb = budget.window(budget.steps(info['rides'][kb]), a, e)
                    if len(wa) < 6 or len(wb) < 6:
                        continue
                    ta, tb = term_row(wa), term_row(wb)
                    def mean(w, f):
                        xs = [f(x['fr']) for x in w]
                        xs = [v for v in xs if v is not None]
                        return sum(xs) / len(xs) if xs else None
                    ra = {'atk': mean(wa, lambda f: f.get('atk')), 'pit': mean(wa, lambda f: f.get('pit')), 'Lsz': mean(wa, lambda f: f.get('Lz'))}
                    rb = {'atk': mean(wb, lambda f: f.get('atk')), 'pit': mean(wb, lambda f: f.get('pit')), 'Lsz': mean(wb, lambda f: f.get('Lz'))}
                    pa, pb = place(info, ka, a, e), place(info, kb, a, e)
                    rows.append((ka, ta, tb, ra, rb, pa, pb))
                if not rows:
                    continue
                def pd(f):
                    xs = [f(r) for r in rows]
                    xs = [x for x in xs if x is not None]
                    return f'{med(xs):+.3f} (n {len(xs)}, down {sum(x < 0 for x in xs)})' if xs else '-'
                print(f'\n{PHASE_NAME.get(ph, "tS 0.2-5")} [{a}-{b}], {len(rows)} pairs; {A} levels: atk {med([r[3]["atk"] for r in rows]):.2f} deg, pit {med([r[3]["pit"] for r in rows]):.2f}, '
                      f'Gz {med([r[5]["Gz"] for r in rows]):+.3f} m, Nz {med([r[5]["Nz"] for r in rows]):+.3f}, Lz {med([r[5]["Lz"] for r in rows]):+.3f}; {B}: atk {med([r[4]["atk"] for r in rows]):.2f}, pit {med([r[4]["pit"] for r in rows]):.2f}, '
                      f'Gz {med([r[6]["Gz"] for r in rows]):+.3f}, Nz {med([r[6]["Nz"] for r in rows]):+.3f}, Lz {med([r[6]["Lz"] for r in rows]):+.3f}')
                print(f'  paired {B} - {A}: atk {pd(lambda r: r[4]["atk"] - r[3]["atk"] if r[4]["atk"] is not None and r[3]["atk"] is not None else None)} deg; '
                      f'pit {pd(lambda r: r[4]["pit"] - r[3]["pit"] if r[4]["pit"] is not None and r[3]["pit"] is not None else None)} deg; '
                      f'Gz {pd(lambda r: r[6]["Gz"] - r[5]["Gz"] if r[6]["Gz"] is not None and r[5]["Gz"] is not None else None)} m; '
                      f'Nz {pd(lambda r: r[6]["Nz"] - r[5]["Nz"] if r[6]["Nz"] is not None and r[5]["Nz"] is not None else None)} m; '
                      f'Lz {pd(lambda r: r[6]["Lz"] - r[5]["Lz"] if r[6]["Lz"] is not None and r[5]["Lz"] is not None else None)} m')
                dd = {c: [r[2][c] - r[1][c] for r in rows] for c in COLS}
                dN = {c: [r[2]['N'][c] - r[1]['N'][c] for r in rows] for c in COLS}
                print('  paired terms (m/s over the window; N): ' + '; '.join(f'{c} {med(dd[c]):+.3f} ({med(dN[c]):+.1f} N)' for c in COLS))
                du = med(dd['du'])
                if abs(du) > 1e-6:
                    print('  share of the paired du: ' + ', '.join(f'{c} {med(dd[c]) / du:+.2f}' for c in COLS if c != 'du'))


def cmd_refs():
    print('| bench | group | phase | n | F fric/ITTC | P (p+b)/(load tan atk) | hull total/load 5.5-6.5 (n) | fins/ref | body N | inertia/hull | axis - band top (deg) | axis - band low | vW median km/h | vW end km/h |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for bench, arm, name, scripts, phases in GROUPS:
        info = info_of(arm, bench)
        keys = [k for k in info['rides'] if k[2] in scripts]
        for ph in phases.replace('S', ''):
            rt = ride_terms(info, keys, ph, bench)
            per = []
            for k, (r, w) in rt.items():
                rr = [(x, frame_ref(x)) for x in w]
                rr = [(x, f) for x, f in rr if f and f['V'] >= 3.0]
                if not rr:
                    continue
                def mean(fn):
                    xs = [fn(x, f) for x, f in rr]
                    xs = [v for v in xs if v is not None]
                    return sum(xs) / len(xs) if xs else None
                hullT = mean(lambda x, f: f['hullP'] + f['fric'] + f['fins'] + f['rails'])
                inert = mean(lambda x, f: f['am'] + f['rad'])
                per.append({
                    'F': mean(lambda x, f: f['fric'] / f['ittc'] if f['ittc'] > 1 else None),
                    'P': mean(lambda x, f: f['hullP'] / f['savP'] if f['savP'] and f['savP'] > 5 else None),
                    'tot': mean(lambda x, f: f['total'] / f['load'] if 5.5 <= f['V'] <= 6.5 and f['load'] > 100 else None),
                    'fin': mean(lambda x, f: f['fins'] / f['finref'] if f['finref'] > 1 else None),
                    'body': mean(lambda x, f: f['body']),
                    'inert': (inert / hullT) if (inert is not None and hullT) else None,
                    'top': mean(lambda x, f: f['axis'] - f['band'][1] if f['band'] else None),
                    'low': mean(lambda x, f: f['axis'] - f['band'][0] if f['band'] else None),
                    'vWm': r['vWm'], 'vW1': r['vW1'],
                })
            if not per:
                continue
            def c(f, n=2):
                xs = [p[f] for p in per if p[f] is not None]
                return (f'{med(xs):.{n}f}', len(xs)) if xs else ('-', 0)
            tot = c('tot', 3)
            print(f'| {bench} | {name} | {ph} | {len(per)} | {c("F")[0]} | {c("P")[0]} | {tot[0]} ({tot[1]}) | {c("fin")[0]} | {c("body", 1)[0]} | {c("inert")[0]} | '
                  f'{c("top", 1)[0]} | {c("low", 1)[0]} | {med([p["vWm"] for p in per]) * KMH:.1f} | {med([p["vW1"] for p in per]) * KMH:.1f} |')


def cmd_control():
    tot = same = differ = 0
    first = []
    for bench, seeds in (('b1', (1, 2, 3)), ('m8', (1, 2, 3)), ('b2', (1,))):
        for s in seeds:
            pt = f'{ROOT["T"]}/{bench}/T/{GROUP[bench]}_s{s}.jsonl'
            pd = f'{ROOT["D"]}/{bench}/D/{GROUP[bench]}_s{s}.jsonl'
            if not (os.path.exists(pt) and os.path.exists(pd)):
                print(f'{bench} s{s}: missing')
                continue
            def rows(p):
                out = {}
                for line in open(p):
                    if line.startswith('{"kind":"s",'):
                        d = json.loads(line)
                        k = (d['kind'], d['wave'], d['script'])
                        out.setdefault(k, []).append(line.strip())
                return out
            a, b = rows(pt), rows(pd)
            shared = [k for k in a if k in b]
            n_s = n_d = 0
            for k in shared:
                for x, y in zip(a[k], b[k]):
                    tot += 1
                    if x == y:
                        same += 1
                        n_s += 1
                    else:
                        differ += 1
                        n_d += 1
                        if len(first) < 3:
                            first.append((bench, s, k))
                if len(a[k]) != len(b[k]):
                    differ += 1
                    n_d += 1
            print(f'{bench} s{s}: {len({k[1:] for k in shared})} rides shared, rows equal {n_s}, differ {n_d}')
    print(f'C1: {same} of {tot} rows equal, {differ} differ; first differing: {first}')


def cmd_adv():
    """§8 A1, A2."""
    print('| bench | group | phase | n | Dp/(L tan axis) | Dp/(L tan atk) | ub.sl m/s median [q25-q75] | w[1] m/s median |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- |')
    for bench, arm, name, scripts, phases in GROUPS:
        info = info_of(arm, bench)
        keys = [k for k in info['rides'] if k[2] in scripts]
        for ph in phases + ('0' if 'S' in phases else ''):
            if ph == '0':
                rt = {}
                for k in keys:
                    if not stood(info, k):
                        continue
                    w = budget.window(budget.steps(info['rides'][k]), 0.0, min(1.0, end_of(info, k, 1.0)))
                    if len(w) >= 6:
                        rt[k] = (None, w)
            else:
                rt = ride_terms(info, keys, ph, bench)
            pa, pt, us, wy = [], [], [], []
            for k, (_, w) in rt.items():
                xa, xt, xu, xw = [], [], [], []
                for x in w:
                    fr = x['fr']
                    if fr.get('ub') and fr.get('sl'):
                        xu.append(fr['ub'][0] * fr['sl'][0] + fr['ub'][1] * fr['sl'][1])
                        xw.append(fr['w'][1])
                    f = frame_ref(x)
                    if not f or f['V'] < 3 or not fr.get('L') or fr['L'] < 50:
                        continue
                    Dp = -x['N']['Fp']
                    if f['axis'] > 0.5:
                        xa.append(Dp / (fr['L'] * math.tan(math.radians(f['axis']))))
                    if f['atk'] > 0.5:
                        xt.append(Dp / (fr['L'] * math.tan(math.radians(f['atk']))))
                if xa:
                    pa.append(sum(xa) / len(xa))
                if xt:
                    pt.append(sum(xt) / len(xt))
                if xu:
                    us.append(sum(xu) / len(xu))
                    wy.append(sum(xw) / len(xw))
            label = 'tS 0-1' if ph == '0' else PHASE_NAME[ph]
            print(f'| {bench} | {name} | {label} | {len(rt)} | {med(pa):.2f} | {med(pt):.2f} | {med(us):+.2f} [{q(us, .25):+.2f} {q(us, .75):+.2f}] | {med(wy):+.2f} |')


FF_BINS = [(0.0, 0.1), (0.1, 0.2), (0.2, 0.4), (0.4, 0.6), (0.6, 1.01)]
FORCES = DRAG + OTHER


def cmd_face():
    """§8 A3."""
    for bench, arm, name, scripts, phases in GROUPS:
        info = info_of(arm, bench)
        keys = [k for k in info['rides'] if k[2] in scripts and stood(info, k)]
        line = []
        for t in (0, 1, 2, 3, 4, 5):
            v = [at(info['rides'][k], t) for k in keys if end_of(info, k, 99) >= t]
            v = [d['ff'] for d in v if d and d.get('ff') is not None]
            line.append(f'tS {t} {med(v):.2f} (n {len(v)})')
        print(f'\n### {bench} {name} [{arm}] ff: ' + '; '.join(line))
    for bench in ('b1', 'm8', 'b2'):
        steps = []
        for b2, arm, name, scripts, phases in GROUPS:
            if b2 != bench:
                continue
            info = info_of(arm, bench)
            for k in info['rides']:
                if k[2] not in scripts or not stood(info, k):
                    continue
                e = end_of(info, k, HOLD[bench])
                steps.extend(budget.window(budget.steps(info['rides'][k]), 0.0, e))
        steps = [x for x in steps if x['fr'].get('ff') is not None]
        lost = sum(-x['h']['du'] for x in steps if x['h']['du'] < 0)
        print(f'\n### {bench}: all groups pooled, {len(steps)} standing steps; speed lost in all (sum of negative steps) {lost:.0f} m/s')
        print('| ff bin | share of frames | vW km/h median | du/dt km/h/s | drive (slope+wch) | drag (forces) | rel+res | share of all the speed lost |')
        print('| --- | --- | --- | --- | --- | --- | --- | --- |')
        for lo, hi in FF_BINS:
            sel = [x for x in steps if lo <= x['fr']['ff'] < hi]
            if not sel:
                continue
            T = len(sel) / 60
            du = sum(x['h']['du'] for x in sel) / T * KMH
            dr = sum(x['h']['slope'] + x['h']['wch'] for x in sel) / T * KMH
            dg = sum(sum(x['h'][p] for p in FORCES) for x in sel) / T * KMH
            rr = sum(x['h']['rel'] + x['h']['res'] for x in sel) / T * KMH
            ls = sum(-x['h']['du'] for x in sel if x['h']['du'] < 0)
            print(f'| {lo:.1f}-{min(hi, 1.0):.1f} | {len(sel) / len(steps):.2f} | {med([x["fr"]["vW"] for x in sel]) * KMH:.1f} | {du:+.2f} | {dr:+.2f} | {dg:+.2f} | {rr:+.2f} | {ls / lost:.2f} |')


def cmd_kin():
    """§3 (a): on K's s rows, w[1] - w0y (the switch's change at the board) against ub.sl, per phase; the residual."""
    print('| bench | group | phase | n rides | w[1]-w0y m/s | ub.sl m/s | residual median [q25 q75] | w0y | w[1] | regime shallow/bore/profile |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for bench, arm, name, scripts, phases in GROUPS:
        if arm != 'K':
            continue
        info = info_of(arm, bench)
        keys = [k for k in info['rides'] if k[2] in scripts]
        for ph in phases + ('0' if 'S' in phases else ''):
            if ph == '0':
                rt = {}
                for k in keys:
                    if not stood(info, k):
                        continue
                    w = budget.window(budget.steps(info['rides'][k]), 0.0, min(1.0, end_of(info, k, 1.0)))
                    if len(w) >= 6:
                        rt[k] = (None, w)
            else:
                rt = ride_terms(info, keys, ph, bench)
            d, u, res, w0, w1, rg = [], [], [], [], [], {}
            for k, (_, w) in rt.items():
                xd, xu, xr, x0, x1 = [], [], [], [], []
                for x in w:
                    fr = x['fr']
                    if fr.get('w0y') is None or not fr.get('ub') or not fr.get('sl'):
                        continue
                    us = fr['ub'][0] * fr['sl'][0] + fr['ub'][1] * fr['sl'][1]
                    xd.append(fr['w'][1] - fr['w0y'])
                    xu.append(us)
                    xr.append(fr['w'][1] - fr['w0y'] - us)
                    x0.append(fr['w0y'])
                    x1.append(fr['w'][1])
                    rg[fr.get('rg')] = rg.get(fr.get('rg'), 0) + 1
                if xd:
                    d.append(sum(xd) / len(xd)); u.append(sum(xu) / len(xu)); res.append(sum(xr) / len(xr))
                    w0.append(sum(x0) / len(x0)); w1.append(sum(x1) / len(x1))
            label = 'tS 0-1' if ph == '0' else PHASE_NAME[ph]
            tot = sum(rg.values()) or 1
            rgs = '/'.join(f"{rg.get(r, 0) / tot:.2f}" for r in ('shallow', 'bore', 'profile'))
            print(f'| {bench} | {name} | {label} | {len(d)} | {med(d):+.3f} | {med(u):+.3f} | {med(res):+.3f} [{q(res, .25):+.3f} {q(res, .75):+.3f}] | {med(w0):+.2f} | {med(w1):+.2f} | {rgs} |')


def cmd_speed():
    """§3 2: vW and vG (the HUD) at tS 0-5, medians over the rides standing then (km/h), T against K, and the rides' count."""
    print('| bench | group | arm | vW tS 0 / 1 / 2 / 3 / 4 / 5 km/h | vG tS 0 / 1 / 2 / 3 / 4 / 5 km/h | n at tS 0 / 5 |')
    print('| --- | --- | --- | --- | --- | --- |')
    for bench, arm, name, scripts, phases in GROUPS:
        info = info_of(arm, bench)
        keys = [k for k in info['rides'] if k[2] in scripts and stood(info, k)]
        vw, vg, ns = [], [], []
        for t in (0, 1, 2, 3, 4, 5):
            v = [at(info['rides'][k], t) for k in keys if end_of(info, k, 99) >= t]
            v = [d for d in v if d]
            vw.append(med([d['vW'] for d in v]) * KMH)
            vg.append(med([d['vG'] for d in v]) * KMH)
            ns.append(len(v))
        print(f"| {bench} | {name} | {arm} | {' / '.join(f'{x:.1f}' for x in vw)} | {' / '.join(f'{x:.1f}' for x in vg)} | {ns[0]} / {ns[-1]} |")
        if arm == 'K':
            base = info_of('T', bench)
            dw, dg, nn = [], [], []
            for t in (0, 1, 2, 3, 4, 5):
                pw, pg = [], []
                for k in keys:
                    if k not in base['rides'] or not stood(base, k) or end_of(info, k, 99) < t or end_of(base, k, 99) < t:
                        continue
                    a1, a0 = at(info['rides'][k], t), at(base['rides'][k], t)
                    if a1 and a0:
                        pw.append(a1['vW'] - a0['vW'])
                        pg.append(a1['vG'] - a0['vG'])
                dw.append(med(pw) * KMH)
                dg.append(med(pg) * KMH)
                nn.append(len(pw))
            print(f"| {bench} | {name} | K - T paired | {' / '.join(f'{x:+.1f}' for x in dw)} | {' / '.join(f'{x:+.1f}' for x in dg)} | {nn[0]} / {nn[-1]} pairs |")


if __name__ == '__main__':
    {'budget': cmd_budget, 'pairs': cmd_pairs, 'refs': cmd_refs, 'control': cmd_control, 'adv': cmd_adv, 'face': cmd_face, 'kin': cmd_kin, 'speed': cmd_speed}[sys.argv[1]]()
