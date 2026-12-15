"""3.9z phase 1: the README's tables from tables.py's steps.jsonl and rides.jsonl (read only).

Usage: python3 -I report.py <out dir>   (prints Markdown; writes <out dir>/summary.json for R1)
"""
import json
import math
import os
import statistics as st
import sys

R_LEG = 0.1235
WET = 0.01
ORDER = ['stand', 'first turn', 'line', 'up turn', 'turn down', 'top', 'run-out', 'before', 'lock', 'after']
CLASSES = ['(i) take-off', '(ii) stall', '(iii) balance']


def med(v):
    v = [x for x in v if x is not None and not (isinstance(x, float) and math.isnan(x))]
    return st.median(v) if v else None


def q(v, p):
    v = sorted(x for x in v if x is not None)
    if not v:
        return None
    k = (len(v) - 1) * p
    lo = math.floor(k)
    hi = min(lo + 1, len(v) - 1)
    return v[lo] + (v[hi] - v[lo]) * (k - lo)


def f(x, n=2, sign=False):
    if x is None:
        return '-'
    if isinstance(x, str):
        return x
    return f'{x:+.{n}f}' if sign else f'{x:.{n}f}'


def depth(s, r=R_LEG):
    if s <= 0:
        return 0.0
    if s >= 1:
        return 2 * r
    lo, hi = 0.0, 2 * r
    for _ in range(50):
        w = (lo + hi) / 2
        if w * w * (3 * r - w) / (4 * r ** 3) < s:
            lo = w
        else:
            hi = w
    return (lo + hi) / 2


def main():
    out = sys.argv[1]
    rides = [json.loads(x) for x in open(os.path.join(out, 'rides.jsonl'))]
    summary = {'falls': {}, 'drainIII': {}, 'turn': {}, 'wet': {}}
    drives = []
    for r in rides:
        k = (r['set'], r['script'])
        if k not in drives:
            drives.append(k)

    # ---------------------------------------------------------------- Q1: falls by class, phase and drive.
    print('## Q1. The falls by class, phase and drive\n')
    print('Rides with a stand. Class by REGISTRATION.md §3, phase of the last standing step by §2. Cells: falls in that class and phase.\n')
    print('| set | drive | stood | lasting | class | ' + ' | '.join(p for p in ORDER) + ' | all |')
    print('|' + '---|' * (6 + len(ORDER)))
    for k in drives:
        rs = [r for r in rides if (r['set'], r['script']) == k]
        lasting = sum(1 for r in rs if r['cls'] == 'lasting')
        cls_all = CLASSES + sorted({r['cls'] for r in rs if r['cls'].startswith('(iv)')})
        for c in cls_all:
            g = [r for r in rs if r['cls'] == c]
            cells = [sum(1 for r in g if r['phase'] == p) for p in ORDER]
            summary['falls'][f'{k[0]}|{k[1]}|{c}'] = len(g)
            print(f'| {k[0]} | `{k[1]}` | {len(rs)} | {lasting} | {c} | ' + ' | '.join(str(x) if x else '' for x in cells) + f' | {len(g)} |')
        summary['falls'][f'{k[0]}|{k[1]}|lasting'] = lasting
    # W/B/D on set S.
    print('\n**Set S, class (i), by 3.9x\'s twin class at 3.6 m/s:**\n')
    for k in drives:
        if k[0] != 'S':
            continue
        g = [r for r in rides if (r['set'], r['script']) == k and r['cls'] == '(i) take-off']
        cz = {}
        for r in g:
            cz[str(r['wbd'])] = cz.get(str(r['wbd']), 0) + 1
        print(f'- `{k[1]}`: {len(g)} falls: ' + ', '.join(f'{a} {b}' for a, b in sorted(cz.items())))

    # ---------------------------------------------------------------- Q1: the drain of class (iii).
    print('\n## Q1. Class (iii): the margin that goes and what drains it (the last 1.0 s)\n')
    print('Medians over the falls. kin: the capture point\'s outward growth (m) split into the body\'s lean, the felt vertical\'s demand, '
          'the body\'s speed across; own: the body\'s lean acceleration integrated outward (rad/s) by group; water share = the water\'s '
          'outward integral over the sum of the outward groups.\n')
    groups = ['lean/body', 'board roll+yaw', 'ankle+twist', 'knees (leg)', 'water', 'gravity', 'other']
    print('| set | drive | phase | n | least (last step) | red before fall (s) | rate /s | last 0.3 s /s | kin lean | kin demand | kin speed | '
          + ' | '.join(f'own {g}' for g in groups) + ' | water share | water net |')
    print('|' + '---|' * (13 + len(groups)))
    bucket = {}
    for r in rides:
        if r['cls'] != '(iii) balance' or not r.get('drain'):
            continue
        bucket.setdefault((r['set'], r['script'], r['phase']), []).append(r)
        bucket.setdefault((r['set'], r['script'], 'all'), []).append(r)
    for key in sorted(bucket, key=lambda x: (x[0], x[1], (ORDER + ['all']).index(x[2]) if x[2] in ORDER + ['all'] else 99)):
        g = [r['drain'] for r in bucket[key]]
        lim = {}
        for d in g:
            lim[d['limLast']] = lim.get(d['limLast'], 0) + 1
        reds = [d['red'] for d in g if isinstance(d['red'], (int, float))]
        never = sum(1 for d in g if d['red'] == 'never above')
        kin = lambda n: med([d['kin'][n] for d in g if d.get('kin')])
        own = lambda n: med([d['own'][n] for d in g if d.get('own')])
        ws = med([d.get('waterShare') for d in g if d.get('own') is not None])
        wn = med([d.get('waterNet') for d in g if d.get('own') is not None])
        summary['drainIII'][f'{key[0]}|{key[1]}|{key[2]}'] = {'n': len(g), 'lim': lim, 'ws': ws}
        print(f'| {key[0]} | `{key[1]}` | {key[2]} | {len(g)} | ' + ', '.join(f'{a} {b}' for a, b in sorted(lim.items())) +
              f' | {f(med(reds))}{f" ({never} never ≥ 0.3)" if never else ""} | {f(med([d["rate"] for d in g]))} | {f(med([d["rate03"] for d in g]))} | '
              f'{f(kin("lean"), 3, True)} | {f(kin("demand"), 3, True)} | {f(kin("speed"), 3, True)} | '
              + ' | '.join(f(own(x), 2, True) for x in groups) + f' | {f(ws, 3)} | {f(wn, 3, True)} |')
    # Lasting windows beside: the same drive, windows ending at the falls' times rounded to 0.5 s.
    print('\n**The lasting rides\' same windows** (each class (iii) fall\'s time rounded to 0.5 s within 2.5–8; pooled):\n')
    print('| set | drive | windows | res at end (median) | rate /s | kin lean | kin demand | kin speed | own water | water share |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    for k in drives:
        falls = [r for r in rides if (r['set'], r['script']) == k and r['cls'] == '(iii) balance' and r.get('fa')]
        if not falls:
            continue
        lw = []
        for fr in falls:
            x = min(8.0, max(2.5, round(fr['fa'] * 2) / 2))
            for r in rides:
                if (r['set'], r['script']) == k and r['cls'] == 'lasting' and r.get('lastingWin'):
                    w = r['lastingWin'].get(str(x) if x != int(x) else str(int(x)))
                    if w:
                        lw.append(w)
        if not lw:
            continue
        print(f'| {k[0]} | `{k[1]}` | {len(lw)} | {f(med([w["res1"] for w in lw]))} | {f(med([w["rate"] for w in lw]))} | '
              f'{f(med([w["kin"]["lean"] for w in lw if w.get("kin")]), 3, True)} | {f(med([w["kin"]["demand"] for w in lw if w.get("kin")]), 3, True)} | '
              f'{f(med([w["kin"]["speed"] for w in lw if w.get("kin")]), 3, True)} | {f(med([w["own"]["water"] for w in lw if w.get("own")]), 2, True)} | '
              f'{f(med([w["waterShare"] for w in lw if w.get("own") is not None]), 3)} |')

    # ---------------------------------------------------------------- Q2: the turn at full stick.
    print('\n## Q2. The turn at full stick: the lock and the 1.5 s after it\n')
    print('Medians over the rides with a lock. Rates deg/s, angles deg (in the turn\'s sense), times s from the lock, speeds m/s.\n')
    print('| set | drive | turns | full 1.5 s | stick | yaw med | yaw peak | mean rate | heading +1.5 | rail/ask/bank +0.5 | rail/ask/bank +1.0 | '
          'vW lock → end | vG lock → end | ramp | lean | board | to 45° (reached) |')
    print('|' + '---|' * 17)
    for k in drives:
        g = [r['turn'] for r in rides if (r['set'], r['script']) == k and r.get('turn')]
        if not g:
            continue
        def at(x, key):
            return med([t['at'][x][key] for t in g if t['at'].get(x)])
        t45 = [t['t45'] for t in g if t['t45'] is not None]
        summary['turn'][f'{k[0]}|{k[1]}'] = {'n': len(g), 'yawMed': med([t['yawMed'] for t in g]), 't45': med(t45)}
        print(f'| {k[0]} | `{k[1]}` | {len(g)} | {sum(1 for t in g if t["full"])} | {f(med([t["stick"] for t in g]))} | {f(med([t["yawMed"] for t in g]), 1)} | '
              f'{f(med([t["yawPeak"] for t in g]), 1)} | {f(med([t["yawMean"] for t in g]), 1)} | {f(med([t["dh15"] for t in g]), 1)} | '
              f'{f(at("0.5", "rail"), 1)}/{f(at("0.5", "ask"), 1)}/{f(at("0.5", "bank"), 1)} | {f(at("1.0", "rail"), 1)}/{f(at("1.0", "ask"), 1)}/{f(at("1.0", "bank"), 1)} | '
              f'{f(med([t["v0"][0] for t in g]))} → {f(med([t["v1"][0] for t in g]))} | {f(med([t["v0"][1] for t in g]))} → {f(med([t["v1"][1] for t in g]))} | '
              f'{f(med([t["ramp"] for t in g]))} | {f(med([t["lean"] for t in g]))} ({sum(1 for t in g if t["lean"] is not None)}) | '
              f'{f(med([t["board"] for t in g]))} ({sum(1 for t in g if t["board"] is not None)}) | {f(med(t45))} ({len(t45)}) |')
    print('\n**The board\'s yaw moment by term over the window** (N·m, in the turn\'s sense; medians of the rides\' window means; '
          'and over the lock to the 45° mark):\n')
    keys = ['yFins', 'yRails', 'yPress', 'yAm', 'yFr', 'yRider', 'rest', 'yTot']
    print('| set | drive | window | ' + ' | '.join(keys) + ' | water\'s roll share (median) |')
    print('|' + '---|' * (4 + len(keys)))
    for k in drives:
        g = [r for r in rides if (r['set'], r['script']) == k and r.get('turn')]
        if not g:
            continue
        rw = med([r['rollWater'][0] for r in g if r.get('rollWater') and r['rollWater'][0] is not None])
        print(f'| {k[0]} | `{k[1]}` | 1.5 s | ' + ' | '.join(f(med([r['turn']['y'].get(x) for r in g]), 1, True) for x in keys) + f' | {f(rw, 3)} |')
        g45 = [r for r in g if r['turn'].get('y45')]
        if g45:
            print(f'| {k[0]} | `{k[1]}` | to 45° ({len(g45)}) | ' + ' | '.join(f(med([r['turn']['y45'].get(x) for r in g45]), 1, True) if x != 'rest' else '-' for x in keys) + ' | |')

    # ---------------------------------------------------------------- Q3: wet shares, depth, cost.
    steps = {}
    for line in open(os.path.join(out, 'steps.jsonl')):
        s = json.loads(line)
        steps.setdefault((s['set'], s['script'], s['ph']), []).append(s)
    print('\n## Q3. The rider\'s water by phase and drive\n')
    print('Share of standing steps. legs = either leg\'s `applyWater` share > 0.01 (surface line\'s share beside); body = |Fbod − Fleg| > 1 N; '
          'hands = |Fhd| > 1 N. Depth: w (m of the leg sphere under water, [C]) median over the wet leg steps. Fleg: median |Fleg| when wet (N).\n')
    print('| set | drive | phase | steps | legs wet | (surface line) | both | left | right | body | hands | hollow open | depth w (m) | w/2r | Fleg N |')
    print('|' + '---|' * 15)
    for key in sorted(steps, key=lambda x: (x[0], x[1], ORDER.index(x[2]))):
        g = steps[key]
        n = len(g)
        lw = [s for s in g if s['l5'] > WET or s['l6'] > WET]
        ws = [depth(max(s['l5'], s['l6'])) for s in lw]
        summary['wet'][f'{key[0]}|{key[1]}|{key[2]}'] = {'n': n, 'legs': len(lw)}
        print(f'| {key[0]} | `{key[1]}` | {key[2]} | {n} | {len(lw) / n:.2f} | {sum(1 for s in g if s["l50"] > WET or s["l60"] > WET) / n:.2f} | '
              f'{sum(1 for s in g if s["l5"] > WET and s["l6"] > WET) / n:.2f} | {sum(1 for s in g if s["l5"] > WET) / n:.2f} | {sum(1 for s in g if s["l6"] > WET) / n:.2f} | '
              f'{sum(1 for s in g if s["Fbody"] > 1) / n:.2f} | {sum(1 for s in g if s["Fhd"] > 1) / n:.2f} | {sum(1 for s in g if s["hO"]) / n:.2f} | '
              f'{f(med(ws), 3)} | {f(med(ws) / (2 * R_LEG) if ws else None)} | {f(med([s["Fleg"] for s in lw]), 0)} |')

    print('\n### The cost: W5\'s A2 split by phase (HUD speed over the ground, km/h each second, step means)\n')
    print('legs/body/hands/Fp/hull: the detail (Gd). water share = −(rider\'s water) over the sum of the negative groups (hull, rail, fins, water, other). '
          'Through the water (W): the measured rate and the rider\'s water beside.\n')
    cols = ['drive', 'hull', 'rail', 'fins', 'water', 'other', 'rider', 'res', 'meas']
    print('| set | drive | phase | steps | ' + ' | '.join(cols) + ' | legs | body | hands | Fp | water share | W meas | W water |')
    print('|' + '---|' * (4 + len(cols) + 7))
    for key in sorted(steps, key=lambda x: (x[0], x[1], ORDER.index(x[2]))):
        g = [s for s in steps[key] if 'G' in s]
        if len(g) < 20:
            continue
        m = lambda tag, c: sum(s[tag][c] for s in g) / len(g)
        neg = sum(min(0.0, m('G', c)) for c in ('hull', 'rail', 'fins', 'water', 'other'))
        share = (-m('G', 'water') / -neg) if neg < 0 and m('G', 'water') < 0 else 0.0
        print(f'| {key[0]} | `{key[1]}` | {key[2]} | {len(g)} | ' + ' | '.join(f(m('G', c), 1, True) for c in cols) + ' | '
              + ' | '.join(f(m('Gd', c), 1, True) for c in ('legs', 'body', 'hands', 'Fp')) + f' | {share:.2f} | {f(m("W", "meas"), 1, True)} | {f(m("W", "water"), 1, True)} |')

    # Compress against without: paired steps.
    print('\n### Compress against without (set S, paired by seed, wave and tS, both standing)\n')
    by = {}
    for key, g in steps.items():
        if key[0] != 'S':
            continue
        for s in g:
            by[(s['script'], s['seed'], s['wave'], s['tS'])] = s
    print('| pair | phase (of `none:straight`) | steps | legs wet (Compress) | legs wet (none) | depth w Compress | depth w none | Fleg N Compress | Fleg N none | sc Compress | sc none |')
    print('|---|---|---|---|---|---|---|---|---|---|---|')
    for a in ('hisway', 'compress:straight'):
        pairs = {}
        for (sc, seed, wave, t), s in by.items():
            if sc != 'none:straight':
                continue
            o = by.get((a, seed, wave, t))
            if o:
                pairs.setdefault(s['ph'], []).append((o, s))
        for p in ORDER:
            if p not in pairs:
                continue
            g = pairs[p]
            wa = [o for o, s in g if o['l5'] > WET or o['l6'] > WET]
            wn = [s for o, s in g if s['l5'] > WET or s['l6'] > WET]
            print(f'| `{a}` vs `none:straight` | {p} | {len(g)} | {len(wa) / len(g):.2f} | {len(wn) / len(g):.2f} | '
                  f'{f(med([depth(max(o["l5"], o["l6"])) for o in wa]), 3)} | {f(med([depth(max(s["l5"], s["l6"])) for s in wn]), 3)} | '
                  f'{f(med([o["Fleg"] for o in wa]), 0)} | {f(med([s["Fleg"] for s in wn]), 0)} | {f(med([o["sc"] for o, s in g]))} | {f(med([s["sc"] for o, s in g]))} |')
    json.dump(summary, open(os.path.join(out, 'summary.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
