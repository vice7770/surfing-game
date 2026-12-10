"""3.9q phase 5 (REGISTRATION.md amendment N): the pass lines of the measured rail rows (F11, F13) against A0, and the
neutrality control (F9 against A0, zero tolerance).

  control  F9's rows against phase 2's A0, row for row, every key, zero tolerance (sl seeds 1-2, hw seed 1). Left out:
           `variant`, `variants`, the `done` row's `seconds`, the `control` row's `spinUp`, `&railRows=F9` in the
           `control` row's `search`, and `railRows` in the `built` row's switches. Every `<variant file>.rows.json`: the
           design cache's size at the push is 0, and the dose (the correction at 11 and 12 m/s at 12 deg, the 10 and 15
           deg knots) equals the rows' own interpolation, written out here from `rail-rows-data.ts`'s source
           (`out/p4-cells.jsonl`) and phase 4's 9 m/s table.
  lines    N.3's six pass lines, each arm against A0, with the verdict:
           L1 1a's falls in the first up turn or in the drive before it, on the rides either arm takes to a first up turn;
           L2 hw's balance falls by tS 8 on `hisway:left|right`;
           L3 falls to the outside: hw's steered balance falls and 1a's first-up-turn falls, by the body's bank at the end;
           L4 the paired fall time: the median of (arm - A0) over hw's steered rides that are balance falls in both;
           L5 the lean's rate at 0.1-0.5 s, p50, on 1a's first up turns pressed at 11 m/s or more;
           L6 the first up turn's heading change by 1.2 s, every pair (the last standing step if sooner), median.
           Beside them: hw's falls before tS 2.5 and the falls' p50 time, and 1a's paired fall time (the S-line rides
           that fall in both by tS 8).
usage: python3 -I p5lines.py <tools dir> <runs/p5 dir> control
       python3 -I p5lines.py <tools dir> <runs/p5 dir> lines F11,F13      (A0 at <runs/p5>/{sl,hw}/A0, phase 2's rows)
"""
import json
import os
import statistics as stt
import sys

tools, root, what = sys.argv[1], sys.argv[2], sys.argv[3]
sys.path.insert(0, tools)
os.environ.setdefault('SEEDS', '1,2,3')
import lines as L  # noqa: E402
import upturn as U  # noqa: E402


def rows(path, arm):
    out = []
    for line in open(path):
        if not line.strip():
            continue
        d = json.loads(line)
        d.pop('variant', None)
        d.pop('variants', None)
        if d.get('kind') == 'done':
            d.pop('seconds', None)
        if d.get('kind') == 'control':
            d.pop('spinUp', None)
            if isinstance(d.get('search'), str):
                d['search'] = d['search'].replace(f'&railRows={arm}', '')
        if d.get('kind') == 'built' and isinstance(d.get('switches'), dict):
            d['switches'].pop('railRows', None)
        out.append(d)
    return out


def first_diff(a, b, label):
    if len(a) != len(b):
        return f'{label}: rows {len(a)} vs {len(b)}'
    for i, (x, y) in enumerate(zip(a, b)):
        if x != y:
            keys = sorted(k for k in set(x) | set(y) if x.get(k) != y.get(k))
            return f'{label} row {i} ({x.get("kind")}, wave {x.get("wave")}, {x.get("script")}, tS {x.get("tS")}): ' + ', '.join(f'{k} {x.get(k)!r} vs {y.get(k)!r}' for k in keys[:4])
    return None


def dose_expected(arm, v, deg):
    """The rows' own interpolation of the correction (the twelve) at speed v, rail deg (10 <= deg <= 15)."""
    cells = {(r['v'], r['rail']): r for r in map(json.loads, open(os.path.join(tools, '..', 'out', 'p4-cells.jsonl')))}
    sets = ('roll', 'slip', 'yaw', 'rate')
    src = open(os.path.join(tools, '..', '..', '..', '..', '..', 'src', 'physics', 'predictiveBalance.ts')).read()
    i = src.index('export const RAIL_PLANT')
    blk = src[i:src.index('\n};', i)]
    import re
    nine = {}
    for m in re.finditer(r"'9\|(\d+)': \{ roll: \[([^\]]*)\], slip: \[([^\]]*)\], yaw: \[([^\]]*)\], rate: \[([^\]]*)\]", blk):
        nine[int(m[1])] = {k: [float(x) for x in m[j].split(',')] for k, j in zip(sets, (2, 3, 4, 5))}

    def row(sp, a):
        if arm == 'F9':
            return nine[a]
        return {k: cells[(sp, a)][k]['per'][:3] for k in sets}

    def at(sp):
        lo, hi = (0, 10) if deg <= 10 else (10, 15)
        f = (deg - lo) / (hi - lo)
        return {k: [x + f * (row(sp, hi)[k][q] - x) - row(sp, 0)[k][q] for q, x in enumerate(row(sp, lo)[k])] for k in sets}

    if arm == 'F11' or v <= 11:
        return at(11)
    f = (min(13, v) - 11) / 2
    a, b = at(11), at(13)
    return {k: [x + f * (b[k][q] - x) for q, x in enumerate(a[k])] for k in sets}


if what == 'control':
    bad = n_rows = n_files = 0
    for bench, seeds in (('sl', (1, 2)), ('hw', (1,))):
        for s in seeds:
            new, old = f'{root}/{bench}/F9/big_s{s}.jsonl', f'{root}/{bench}/A0/big_s{s}.jsonl'
            if not (os.path.exists(new) and os.path.exists(old)):
                print(f'{bench} s{s}: missing ({os.path.exists(new)}, {os.path.exists(old)})')
                bad += 1
                continue
            a, b = rows(new, 'F9'), rows(old, 'F9')
            d = first_diff(a, b, f'{bench} s{s}')
            n_files += 1
            n_rows += len(a)
            if d:
                print('DIFF', d)
                bad += 1
    print(f"F9 against phase 2's A0: {'EQUAL' if not bad else 'NOT EQUAL'}: {n_files} files, {n_rows} rows")
    # Every rows.json in runs/p5: the cache at the push, and the dose against the rows.
    worst, n_json, cache_bad = 0.0, 0, []
    for bench in ('sl', 'hw'):
        for arm in ('F9', 'F11', 'F13'):
            d = f'{root}/{bench}/{arm}'
            if not os.path.isdir(d):
                continue
            for name in sorted(os.listdir(d)):
                if not name.endswith('.rows.json'):
                    continue
                recs = [json.loads(x) for x in open(f'{d}/{name}') if x.strip()]
                head = recs[0]
                n_json += 1
                if head['cacheAtPush'] != 0:
                    cache_bad.append(f'{bench}/{arm}/{name} {head["cacheAtPush"]}')
                for v in (11, 12):
                    for deg in (10, 12, 15):
                        got = head['dose'][f'{v}|{deg}']
                        want = dose_expected(arm, v, deg)
                        worst = max(worst, max(abs(got[k][q] - want[k][q]) for k in want for q in range(3)))
                end = [r for r in recs if r.get('kind') == 'rowsEnd']
                print(f'- {bench}/{arm}/{name}: cache at the push {head["cacheAtPush"]}, at the end {end[-1]["cacheAtEnd"] if end else "-"}; '
                      f'RAIL_SPEEDS {head["railSpeeds"]}; pull at 11|12 {head["dose"]["11|12"]["pull"]:.4f}, 12|12 {head["dose"]["12|12"]["pull"]:.4f}')
    print(f'rows.json files {n_json}; the cache at the push not 0: {cache_bad or "none"}; the dose against the rows, largest difference {worst:.3g}')
    sys.exit(0)

arms = sys.argv[4].split(',')
BASE = 'A0'


# ---- 1a (sl): L1, L5, L6, 1a's outside falls, 1a's paired fall time.
def sl_rides(arm):
    out = {}
    for script in ('hisway:sline', 'hisway:sline1'):
        for seed in (1, 2, 3, 4, 5):
            p = f'{root}/sl/{arm}/big_s{seed}.jsonl'
            if not os.path.exists(p):
                continue
            for wave, rd in U.rides_of(p, script).items():
                out[(script, seed, wave)] = rd
    return out


def sl_read(rd):
    t = U.turn_of(rd, -1, 0.2)
    fell = rd.get('sum', {}).get('fellAfterStand')
    O = rd.get('o', {})
    if t is None:
        return {'turn': False, 'fallsTurn': False, 'drive': fell is not None, 'fell': fell, 'rate': None, 'v0': None, 'side': None, 'any': None}
    F = rd['f'] if 'f' in rd else {}
    k0, sg = t['k0'], t['sg']
    standing = sorted(k for k in F if F[k]['ph'] == 'standing')
    k12 = k0 + 72
    last = max(k for k in standing if k <= k12) if any(k <= k12 for k in standing) else None
    h = lambda k: O[k]['hdg'] if k in O else None
    kk = max((k for k in O if k0 <= k <= (last if last is not None else k0)), default=None)
    any_ = None if kk is None or h(k0) is None else sg * U.wrap(h(kk) - h(k0))
    side = None
    if t['falls'] and O:
        b = O[max(O)]['bank'] * sg
        side = 'in' if b > 10 else ('out' if b < -10 else 'level')
    return {'turn': True, 'fallsTurn': t['falls'], 'drive': False, 'fell': fell, 'rate': t['mech']['leanRate'], 'v0': t['mech']['v0'], 'side': side, 'any': any_}


def p50(xs):
    xs = [x for x in xs if x is not None]
    return stt.median(xs) if xs else None


def f(x, n=1):
    return '-' if x is None else f'{x:+.{n}f}'


base_sl = {k: sl_read(rd) for k, rd in sl_rides(BASE).items()}
os.environ['SEEDS'] = '1,2,3'
bl, bf, bo, bs = L.load(f'{root}/hw/{BASE}')


def last_bank(d, k):
    g, s, w, sc = k.split(':', 3)
    last = None
    for line in open(f'{d}/{g}_{s}.jsonl'):
        if line.startswith('{"kind":"o"') and f'"wave":{w[1:]},' in line and f'"script":"{sc}"' in line:
            last = json.loads(line)['bank']
    return last


for arm in arms:
    if not os.path.isdir(f'{root}/sl/{arm}') or not os.path.isdir(f'{root}/hw/{arm}'):
        print(f'## {arm}: not run')
        continue
    arm_sl = {k: sl_read(rd) for k, rd in sl_rides(arm).items()}
    R = sorted(k for k in set(base_sl) | set(arm_sl) if base_sl.get(k, {}).get('turn') or arm_sl.get(k, {}).get('turn'))
    fall1 = lambda x: bool(x) and (x['fallsTurn'] or (not x['turn'] and x['drive']))
    l1b = sum(fall1(base_sl.get(k)) for k in R)
    l1a = sum(fall1(arm_sl.get(k)) for k in R)
    drive_b = sum(1 for k in R if base_sl.get(k) and not base_sl[k]['turn'] and base_sl[k]['drive'])
    drive_a = sum(1 for k in R if arm_sl.get(k) and not arm_sl[k]['turn'] and arm_sl[k]['drive'])
    hf = sum(1 for k in R if fall1(arm_sl.get(k)) and not fall1(base_sl.get(k)))
    fh = sum(1 for k in R if not fall1(arm_sl.get(k)) and fall1(base_sl.get(k)))
    rate = lambda S: p50([x['rate'] for x in S.values() if x['turn'] and (x['v0'] or 0) >= 11])
    l5b, l5a = rate(base_sl), rate(arm_sl)
    l6 = p50([arm_sl[k]['any'] - base_sl[k]['any'] for k in arm_sl if k in base_sl and arm_sl[k]['any'] is not None and base_sl[k]['any'] is not None])
    out1a_b = sum(1 for x in base_sl.values() if x['side'] == 'out')
    out1a_a = sum(1 for x in arm_sl.values() if x['side'] == 'out')
    sl_ft = p50([arm_sl[k]['fell'] - base_sl[k]['fell'] for k in arm_sl if k in base_sl and arm_sl[k]['fell'] is not None and base_sl[k]['fell'] is not None])

    # ---- hw: L2, L3's hw part, L4, beside.
    al, af, ao, as_ = L.load(f'{root}/hw/{arm}')
    m = sorted(k for k in bl if bl[k]['stood'] and al.get(k, {}).get('stood') and bs.get(k) == as_.get(k))
    steered = [k for k in m if L.script(k) in ('hisway:left', 'hisway:right')]
    fb = [k for k in steered if L.balance(bl[k])]
    fa = [k for k in steered if L.balance(al[k])]

    def outs(keys, d):
        n = 0
        for k in keys:
            b = last_bank(f'{root}/hw/{d}', k)
            if b is not None and L.side(k) * b < -10:
                n += 1
        return n
    outb, outa = outs(fb, BASE), outs(fa, arm)
    l4 = p50([al[k]['fellAt'] - bl[k]['fellAt'] for k in steered if L.balance(al[k]) and L.balance(bl[k])])
    n4 = sum(1 for k in steered if L.balance(al[k]) and L.balance(bl[k]))
    early = lambda lab, keys: sum(1 for k in keys if lab[k]['fellAt'] < 2.5)
    ptime = lambda lab, keys: p50([lab[k]['fellAt'] for k in keys])

    lines = [
        ('L1 1a: falls in the first up turn or the drive before it', f'{l1b} → {l1a} of {len(R)} (drive {drive_b} → {drive_a}; hold→fall {hf}, fall→hold {fh})', l1a <= l1b - 3),
        ('L2 hw: steered balance falls by tS 8', f'{len(fb)} → {len(fa)} of {len(steered)}', len(fa) <= len(fb) + 1),
        ('L3 falls to the outside (hw steered + 1a)', f'{outb + out1a_b} → {outa + out1a_a} (hw {outb} → {outa}, 1a {out1a_b} → {out1a_a})', outa + out1a_a <= outb + out1a_b + 2),
        ('L4 hw: the paired fall time, median', f'{f(l4, 2)} s (n {n4})', l4 is None or l4 > -0.25),
        ('L5 1a: the lean rate at >= 11 m/s, p50', f'{f(l5b, 0)} → {f(l5a, 0)} °/s', l5a is not None and l5a <= 64 + 1e-9),
        ('L6 1a: the heading by 1.2 s, every pair, median', f'{f(l6, 2)}°', l6 is not None and l6 >= -2 - 1e-9),
    ]
    print(f'## {arm} against {BASE}\n')
    print('| line | A0 → arm | met |')
    print('|---|---|---|')
    for name, val, ok in lines:
        print(f'| {name} | {val} | {"yes" if ok else "**no**"} |')
    verdict = all(ok for _, _, ok in lines)
    print(f'\n**{arm}: {"PASSES" if verdict else "does not pass"}** (all six lines needed).\n')
    print(f'- beside: hw steered balance falls before tS 2.5: {early(bl, fb)} → {early(al, fa)}; the falls\' p50 time {f(ptime(bl, fb), 2)} → {f(ptime(al, fa), 2)} s')
    print(f'- beside: 1a paired fall time (rides falling in both by tS 8), median {f(sl_ft, 2)} s')
    print(f'- 1a first up turns: A0 {sum(x["turn"] for x in base_sl.values())}, {arm} {sum(x["turn"] for x in arm_sl.values())}\n')
