"""Round W1b: reads the round's runs and prints the tables of parts 2, 3 and 5 (the take-off spots).

    python3 -I hold_report.py rides  <report dir today> <report dir vb> <report dir kennedy>
    python3 -I hold_report.py speed  <replay dir today> <replay dir vb> <replay dir kennedy> [--report <dir> <dir> <dir>]
    python3 -I hold_report.py verify <report dir> <replay dir>
    python3 -I hold_report.py bots   <dir of bot-probe JSON>
    python3 -I hold_report.py onsets <dir of bot-probe JSON>
    python3 -I hold_report.py turn   <replay dir today> <replay dir vb> <replay dir kennedy>   (with rides.jsonl from --report dirs)
    python3 -I hold_report.py budget <replay dir today> <replay dir vb> <replay dir kennedy>
    python3 -I hold_report.py botbudget <dir of bot-probe JSON>
    python3 -I hold_report.py moves  <replay dir today> <vb> <kennedy> <reversal dir today> <vb> <kennedy>

`rides`: per group and drive, the rides, those that last their hold, each balance fall's time and the lowest reserve, from
each report's `rides.jsonl`.

`speed`: per Canyon ride, from the replay's ride rows (the report's own rows: `vG` over the ground, `vW` through the water,
both horizontal, m/s) and its tap rows (`hold-tap.ts`): at tS 1-5 s the two speeds, the board's share of the local wave
height and its distance along the crest to the nearest breaking cell. p50 and the range (min-max) per rule, group and
drive; n is the rides still standing at that time. Also the stand spots.

`bots` (part 4): per size, rule, ψ and stance, the lines, W1's pass (at least 2 s standing on the face, share >= 0.3, at
>= 6 m/s over the ground), how each line ends, the ground and through-water speed at 1, 2 and 3 s (p50 of the lines still
standing then), the ψ held (p50, p10-p90 of the standing samples from 0.5 s) and the lowest reserve per line.

`onsets` (part 5): per size and rule, the arm's onsets by the curl: along the bar (x from the tip, -112), their cells'
still depth and their distance up the beach to the column's shoreline; all onsets and the take-off's first 25 m.

`turn`: the steer rides (stick at full lock tS 1-2 s): vG and vW at tS 1, 2, 3, 4, 5 and the report's own course change
toward the steer at +0.5 and +1.0 s from the steer's start and peak yaw rate (rides.jsonl of the report dirs given after
--report, else of the replay dirs).

`budget`: the tap's speed budget (3.8h's level budget through the water, m/s over the window, the mean over the rides
standing through the whole window): gravity along the face, hull pressure + buoyancy, friction, fins, the rest of the
water's parts, the rider's motion, the water's own change, the residual, and du; and the hull's drag over load binned by
the speed through the water against 3.9a's Savitsky reference.

`botbudget`: the same budget on part 4's held lines, per second of the 3 s hold.

`moves` (Big, every drive): per rule and drive (his way; each stance steering left/right; each stance reversing, the
`REVERSE=1` processes), p50 (n): vG and vW at tS 1-5; the share of the local wave height and the nearest break along the
crest at tS 1-5; the first steer's (tS 1-2) course change and peak yaw rate toward its stick; for reversals the second
steer's (tS 2-3) course change and peak yaw toward the second stick, and the time from tS 2.0 until the board's yaw rate
starts 0.1 s of yaw toward the second stick, and until its ground track turns back (its furthest course the first way,
tS 2-4; none while still turning or fallen); the
falls and the lowest reserve (one short table).

`verify`: every row of the replay's ride files equals the report's file of the same job, the wall-clock fields left out.
"""
import json
import os
import statistics
import sys

RULES = ['today', 'vb', 'kennedy']
JOBS = ['med_s1', 'med_s2', 'med_s3', 'big_s1', 'big_s2', 'big_s3']
STEP = 1 / 60


def rows(path):
    with open(path) as f:
        return [json.loads(line) for line in f if line.strip()]


def drive(script):
    if script == 'hisway':
        return 'his way'
    stance = script.split(':')[0]
    return f'{stance} steer'


def q(values, p):
    v = sorted(x for x in values if x is not None)
    if not v:
        return None
    at = p * (len(v) - 1)
    lo, hi = int(at), min(len(v) - 1, int(at) + 1)
    return v[lo] + (v[hi] - v[lo]) * (at - lo)


def fmt(x, n=2):
    return '-' if x is None else f'{x:.{n}f}'


def dist(values, n=2):
    v = [x for x in values if x is not None]
    if not v:
        return '-'
    return f'{fmt(q(v, 0.5), n)} ({fmt(min(v), n)}-{fmt(max(v), n)})'


def verify(report_dir, replay_dir):
    bad = 0
    for job in [j for j in JOBS if j.startswith('big')]:  # Big only from the owner's word of 2026-12-09
        a, b = os.path.join(report_dir, f'{job}.jsonl'), os.path.join(replay_dir, f'{job}.jsonl')
        if not (os.path.exists(a) and os.path.exists(b)):
            print(f'{job}: missing ({os.path.exists(a)}, {os.path.exists(b)})')
            bad += 1
            continue
        ra, rb = rows(a), rows(b)
        for r in ra + rb:
            r.pop('spinUp', None)
            r.pop('seconds', None)
        same = sum(1 for x, y in zip(ra, rb) if x == y)
        ok = len(ra) == len(rb) and same == len(ra)
        bad += 0 if ok else 1
        print(f'{job}: {len(ra)} rows in the report, {len(rb)} in the replay, {same} identical -> {"IDENTICAL" if ok else "DIFFERENT"}')
    return bad


def rides_table(dirs):
    print('| group | drive | rule | rides | lasted 5 s | falls: balance / wave / whitewater | balance falls, s after the stand | lowest reserve, p50 (min-max), all rides | lowest reserve, lasting rides |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    data = {rule: rows(os.path.join(d, 'rides.jsonl')) for rule, d in zip(RULES, dirs)}
    for group in ['tw-catch', 'tw-ride', 'med', 'big']:
        drives = []
        for r in data['today']:
            if r['group'] == group and drive(r['script']) not in drives:
                drives.append(drive(r['script']))
        for dv in drives + ['all']:
            for rule in RULES:
                g = [r for r in data[rule] if r['group'] == group and (dv == 'all' or drive(r['script']) == dv)]
                if not g:
                    continue
                falls = [r for r in g if r['fell']]
                last = [r for r in g if not r['fell'] and not r['cut']]
                bal = sorted(r['fellAt'] for r in falls if r['cause'] == 'balance')
                n = lambda c: sum(1 for r in falls if r['cause'] == c)
                bal_s = ', '.join(f'{x:.2f}' for x in bal) if len(bal) <= 12 else f'{len(bal)}: p50 {q(bal, 0.5):.2f} ({bal[0]:.2f}-{bal[-1]:.2f})'
                print(f"| {group} | {dv} | {rule} | {len(g)} | {len(last)} | {n('balance')} / {n('wave')} / {n('whitewater')} | {bal_s or '-'} | {dist([r['lowest'] for r in g], 3)} | {dist([r['lowest'] for r in last], 3)} |")


def speed_tables(dirs):
    TIMES = [1, 2, 3, 4, 5]
    table = {}
    stands = {}
    checks = {'rows': 0, 'vg_match': 0, 'stand_match': 0, 'stands': 0}
    for rule, d in zip(RULES, dirs):
        for job in JOBS:
            path = os.path.join(d, f'{job}.jsonl')
            tap_path = os.path.join(d, f'{job}.tap.jsonl')
            if not (os.path.exists(path) and os.path.exists(tap_path)):
                continue
            group = job.split('_')[0]
            seed = job.split('_s')[1]
            rr = rows(path)
            tap = [r for r in rows(tap_path) if 'id' in r]
            frames = {}
            for r in rr:
                if r.get('kind') == 'f':
                    frames.setdefault((r['wave'], r['script']), []).append(r)
            summaries = {(r['wave'], r['script']): r for r in rr if r.get('kind') == 'summary' and r['script'] != 'twin'}
            taps = {}
            for r in tap:
                taps.setdefault((r['wave'], r['script']), []).append(r)
            for key, s in summaries.items():
                if s['stand'] is None:
                    continue
                fr = frames.get(key, [])
                tp = taps.get(key, [])
                st = [r for r in tp if r.get('stand')]
                checks['stands'] += 1
                if st and abs(st[0]['tS']) < 1e-9 and fr and abs(fr[0]['tS']) < 1e-6:
                    checks['stand_match'] += 1
                    stands.setdefault((rule, group), []).append(st[0])
                for target in TIMES:
                    f = next((x for x in fr if abs(x['tS'] - target) <= STEP / 2 + 1e-6 and x.get('at') == 1 and x.get('ph') == 'standing'), None)
                    t = next((x for x in tp if abs(x['tS'] - target) <= STEP / 2 + 1e-6), None)
                    if f is None:
                        continue
                    if t is not None:
                        checks['rows'] += 1
                        if abs(((t['vx'] ** 2 + t['vz'] ** 2) ** 0.5) - f['vG']) < 2e-3:
                            checks['vg_match'] += 1
                    near = None
                    if t is not None:
                        sides = [x for x in (t.get('plus'), t.get('minus')) if x is not None]
                        near = min(sides) if sides else None
                    for dv in (drive(s['script']), 'all'):
                        cell = table.setdefault((rule, group, dv, target), {'vG': [], 'vW': [], 'share': [], 'near': [], 'none': 0, 'white': 0, 'n': 0})
                        cell['n'] += 1
                        cell['vG'].append(f['vG'])
                        cell['vW'].append(f['vW'])
                        if t is not None:
                            cell['share'].append(t.get('share'))
                            if near is None:
                                cell['none'] += 1
                            else:
                                cell['near'].append(near)
                            cell['white'] += 1 if t.get('inWhite') else 0
    print(f"checks: {checks['stand_match']} of {checks['stands']} stands found in the tap at tS 0; tap ground speed equals the ride row's vG on {checks['vg_match']} of {checks['rows']} sampled frames")
    for group in ['med', 'big']:
        drives = sorted({k[2] for k in table if k[1] == group and k[2] != 'all'}, key=lambda x: (x != 'his way', x)) + ['all']
        for dv in drives:
            print(f'\n#### {group}, {dv}\n')
            print('| tS (s) | rule | n standing | over the ground vG (m/s) | through the water vW (m/s) | share of the local wave height | nearest break along the crest (m) | no break within 80 m | in the white |')
            print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
            for target in TIMES:
                for rule in RULES:
                    c = table.get((rule, group, dv, target))
                    if not c:
                        continue
                    print(f"| {target} | {rule} | {c['n']} | {dist(c['vG'])} | {dist(c['vW'])} | {dist(c['share'])} | {dist(c['near'], 1)} | {c['none']} | {c['white']} |")
    print('\n#### The stand spots (the board on its first standing frame)\n')
    print('| group | rule | stands | x p50 (range) | z p50 (range) | still depth (m) | to the shoreline (m) | on a bar (canyonBarAt >= 0) |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- |')
    for group in ['med', 'big']:
        for rule in RULES:
            s = stands.get((rule, group), [])
            if not s:
                continue
            print(f"| {group} | {rule} | {len(s)} | {dist([x['x'] for x in s], 1)} | {dist([x['z'] for x in s], 1)} | {dist([x['still'] for x in s])} | {dist([x['toShore'] for x in s], 1)} | {sum(1 for x in s if x['bar'] >= 0)} |")


def bot_runs(d):
    out = []
    for name in sorted(os.listdir(d)):
        if name.endswith('.json'):
            with open(os.path.join(d, name)) as f:
                out.append(json.load(f))
    return out


def bots_table(d):
    runs = bot_runs(d)
    print('| size | rule | ψ | stance | lines | pass | ends | ground 1 / 2 / 3 s (m/s) | through the water 1 / 2 / 3 s (m/s) | ψ held p50 (p10-p90) | lowest reserve per line p50 (min-max) | gain |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for size in ['medium', 'big']:
        for rule in RULES:
            rs = [r for r in runs if r['size'] == size and r['rule'] == rule]
            if not rs:
                continue
            for psi, compress in [(50, 0), (60, 0), (50, 1), (60, 1)]:
                lines = [b for r in rs for b in r['bots'] if b['psi'] == psi and b.get('compress', 0) == compress]
                good = [sum(1 for x in b['samples'] if x['riding'] and x['share'] >= 0.3 and x['ground'] >= 6) / 60 for b in lines]
                ends = {}
                for b in lines:
                    e = str(b.get('end') or '?')
                    e = e.split(' at ')[0]
                    ends[e] = ends.get(e, 0) + 1

                def at(t, key):
                    v = []
                    for b in lines:
                        x = next((x for x in b['samples'] if x['t'] >= t - 1e-6), None)
                        if x is not None and x['riding']:
                            v.append(x[key])
                    return v
                psis = [x['psiNow'] for b in lines for x in b['samples'] if x['riding'] and x['t'] >= 0.5 and x['psiNow'] is not None]
                lows = [min((x['res'] for x in b['samples'] if x.get('res') is not None), default=None) for b in lines]
                g = '/'.join(f"{fmt(q(at(t, 'ground'), 0.5))}" + f" ({len(at(t, 'ground'))})" for t in (1, 2, 2.98))
                w = '/'.join(f"{fmt(q(at(t, 'through'), 0.5))}" for t in (1, 2, 2.98))
                ph = f'{fmt(q(psis, 0.5), 1)} ({fmt(q(psis, 0.1), 1)}-{fmt(q(psis, 0.9), 1)})' if psis else '-'
                endtxt = ', '.join(f'{k} {n}' for k, n in sorted(ends.items(), key=lambda kv: -kv[1]))
                print(f"| {size} | {rule} | {psi} | {'Compress' if compress else 'tall'} | {len(lines)} | {sum(1 for x in good if x >= 2)} | {endtxt} | {g} | {w} | {ph} | {dist(lows, 3)} | {rs[0].get('gain')} |")


def onsets_table(d):
    runs = bot_runs(d)
    TIP = -112
    print('| size | rule | which | onsets | x - tip (m) p50 (p10-p90) | still depth (m) p50 (p10-p90) | to the shoreline (m) p50 (p10-p90) | z p50 |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- |')
    for size in ['medium', 'big']:
        for rule in RULES:
            rs = [r for r in runs if r['size'] == size and r['rule'] == rule]
            if not rs:
                continue
            on = [o for r in rs for o in r['onsets']]
            for which, sel in [('every onset', on), ('by the curl', [o for o in on if o['curl']]), ('by the curl, first 25 m', [o for o in on if o['curl'] and o['x'] <= TIP + 25]), ('take-off columns (x -114 to -110)', [o for o in on if TIP - 2 <= o['x'] <= TIP + 2])]:
                def p(key, f=lambda o, k: o.get(k)):
                    v = [f(o, key) for o in sel if f(o, key) is not None]
                    return f'{fmt(q(v, 0.5), 1)} ({fmt(q(v, 0.1), 1)}-{fmt(q(v, 0.9), 1)})' if v else '-'
                print(f"| {size} | {rule} | {which} | {len(sel)} | {p('x', lambda o, k: o['x'] - TIP)} | {p('still')} | {p('toShore')} | {fmt(q([o['z'] for o in sel], 0.5), 1)} |")


SAVITSKY = {5: 0.29, 6: 0.21, 7: 0.17, 8: 0.155, 9: 0.15}
GROUPS = [('gravity', ['slope']), ('hull pressure', ['Fp', 'Fb']), ('friction', ['Ffr']), ('fins', ['Ffin']),
          ('rails, froth, rest', ['Frl', 'Ffro', 'Fam', 'Frad', 'Fbed', 'Fsuc', 'Fr']), ('rider on board', ['rel']),
          ('water change', ['wch']), ('residual', ['res']), ('du', ['du'])]


def ride_rows(d, job):
    path = os.path.join(d, f'{job}.jsonl')
    tap_path = os.path.join(d, f'{job}.tap.jsonl')
    if not (os.path.exists(path) and os.path.exists(tap_path)):
        return None, None
    return rows(path), [r for r in rows(tap_path) if 'id' in r]


def turn_table(dirs, rdirs):
    print('| group | drive | rule | rides standing at tS 2 / 5 | vG tS 1 / 2 / 3 / 4 / 5 (m/s, p50) | vW tS 1 / 2 / 3 / 4 / 5 (m/s, p50) | course toward the steer +0.5 / +1.0 s (deg, p50) | peak yaw toward (deg/s, p50) |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- |')
    for group in ['med', 'big']:
        for stance in ['none', 'crouch', 'compress', 'snap']:
            for rule, d, rd in zip(RULES, dirs, rdirs):
                rides = {r['id']: r for r in rows(os.path.join(rd, 'rides.jsonl'))}
                vg = {t: [] for t in (1, 2, 3, 4, 5)}
                vw = {t: [] for t in (1, 2, 3, 4, 5)}
                c05, c10, yaw = [], [], []
                n = 0
                for job in JOBS:
                    if not job.startswith(group):
                        continue
                    rr, _ = ride_rows(d, job)
                    if rr is None:
                        continue
                    frames = {}
                    for r in rr:
                        if r.get('kind') == 'f':
                            frames.setdefault((r['wave'], r['script']), []).append(r)
                    for r in rr:
                        if r.get('kind') != 'summary' or r['stand'] is None or not r['script'].startswith(stance + ':') or r['script'].endswith('straight'):
                            continue
                        n += 1
                        fr = frames.get((r['wave'], r['script']), [])
                        for t in vg:
                            f = next((x for x in fr if abs(x['tS'] - t) <= STEP / 2 + 1e-6 and x.get('at') == 1 and x.get('ph') == 'standing'), None)
                            if f:
                                vg[t].append(f['vG'])
                                vw[t].append(f['vW'])
                        ride = rides.get(f"{group}:s{job.split('_s')[1]}:w{r['wave']}:{r['script']}")
                        if ride:
                            c05.append(ride['course05'])
                            c10.append(ride['course10'])
                            yaw.append(ride['yawPeak'])
                if not n:
                    continue
                print(f"| {group} | {stance} steer | {rule} | {len(vg[2])} / {len(vg[5])} of {n} | {' / '.join(fmt(q(vg[t], 0.5)) for t in vg)} | {' / '.join(fmt(q(vw[t], 0.5)) for t in vw)} | {fmt(q(c05, 0.5), 1)} / {fmt(q(c10, 0.5), 1)} | {fmt(q(yaw, 0.5), 0)} |")


def budget_tables(dirs):
    WINDOWS = [(0, 1), (1, 2), (2, 3), (3, 5)]
    print('Budget, m/s over the window through the water (mean over rides standing the whole window; terms sum to du)\n')
    print('| group | drive | rule | window tS | rides | ' + ' | '.join(g for g, _ in GROUPS) + ' |')
    print('| --- | --- | --- | --- | --- | ' + ' | '.join('---' for _ in GROUPS) + ' |')
    dw = {}
    for group in ['med', 'big']:
        for dv in ['his way', 'none steer', 'crouch steer', 'compress steer', 'snap steer']:
            for rule, d in zip(RULES, dirs):
                per = {w: [] for w in WINDOWS}
                for job in JOBS:
                    if not job.startswith(group):
                        continue
                    rr, tap = ride_rows(d, job)
                    if rr is None:
                        continue
                    taps = {}
                    for r in tap:
                        taps.setdefault((r['wave'], r['script']), []).append(r)
                    for key, tp in taps.items():
                        if drive(key[1]) != dv:
                            continue
                        bins = [r for r in tp if 'b' in r]
                        for r in bins:
                            for u, x in r['dw']:
                                dw.setdefault((rule, group), []).append((u, x))
                        last = max((r['tS'] for r in bins if not r.get('end')), default=0)
                        ended = any(r.get('end') for r in bins)
                        for a, b in WINDOWS:
                            # standing through the window: an un-ended bin row at b (a fall closes with an end row)
                            if last + 1e-6 < b:
                                continue
                            sel = [r for r in bins if a + 1e-6 < r['tS'] <= b + 1e-6 and not r.get('end')]
                            per[(a, b)].append({g: sum(r['b'].get(k, 0) for r in sel for k in ks) for g, ks in GROUPS})
                for w in WINDOWS:
                    v = per[w]
                    if not v:
                        continue
                    print(f"| {group} | {dv} | {rule} | {w[0]}-{w[1]} | {len(v)} | " + ' | '.join(f"{statistics.mean(x[g] for x in v):+.2f}" for g, _ in GROUPS) + ' |')
    print('\nHull drag over load (pressure + buoyancy + friction along the track over M g), every standing step, by the speed through the water u\n')
    print('| group | rule | ' + ' | '.join(f'u {v} +- 0.5 m/s' for v in SAVITSKY) + ' |')
    print('| --- | --- | ' + ' | '.join('---' for _ in SAVITSKY) + ' |')
    print('| (3.9a Savitsky reference) | | ' + ' | '.join(f'{x}' for x in SAVITSKY.values()) + ' |')
    for group in ['med', 'big']:
        for rule in RULES:
            pairs = dw.get((rule, group), [])
            if not pairs:
                continue
            cells = []
            for v, ref in SAVITSKY.items():
                sel = [x for u, x in pairs if abs(u - v) <= 0.5]
                cells.append(f"{fmt(q(sel, 0.5), 3)} ({fmt(q(sel, 0.5) / ref if sel else None)}x; n {len(sel)})" if sel else '-')
            print(f"| {group} | {rule} | " + ' | '.join(cells) + ' |')


BUD = ['gravity', 'hull pressure', 'friction', 'fins', 'rails', 'froth', 'rest', 'rider on board', 'water change', 'residual', 'du']


def bot_budget(d):
    runs = bot_runs(d)
    print('| size | rule | psi | stance | window (s) | lines standing | ' + ' | '.join(BUD) + ' | u p50 (m/s) | hull drag / load p50 |')
    print('| --- | --- | --- | --- | --- | --- | ' + ' | '.join('---' for _ in BUD) + ' | --- | --- |')
    dw = {}
    for size in ['medium', 'big']:
        for rule in RULES:
            rs = [r for r in runs if r['size'] == size and r['rule'] == rule]
            if not rs:
                continue
            for psi, compress in [(50, 0), (60, 0), (50, 1), (60, 1)]:
                lines = [b for r in rs for b in r['bots'] if b['psi'] == psi and b.get('compress', 0) == compress]
                for a, b in [(0, 1), (1, 2), (2, 3)]:
                    per, us, ds = [], [], []
                    for line in lines:
                        sel = [x for x in line['samples'] if a + 1e-6 < x['t'] <= b + 1e-6]
                        if not sel or not all(x['riding'] for x in sel) or line['samples'][-1]['t'] < b - 0.02:
                            continue
                        buds = [x['bud'] for x in sel if x.get('bud')]
                        per.append([sum(x[i] for x in buds) for i in range(11)])
                        us += [x[11] for x in buds]
                        ds += [x[12] for x in buds]
                        for x in buds:
                            dw.setdefault((size, rule), []).append((x[11], x[12]))
                    if not per:
                        print(f"| {size} | {rule} | {psi} | {'Compress' if compress else 'tall'} | {a}-{b} | 0 | " + ' | '.join('-' for _ in BUD) + ' | - | - |')
                        continue
                    print(f"| {size} | {rule} | {psi} | {'Compress' if compress else 'tall'} | {a}-{b} | {len(per)} | " + ' | '.join(f'{statistics.mean(x[i] for x in per):+.2f}' for i in range(11)) + f' | {fmt(q(us, 0.5))} | {fmt(q(ds, 0.5), 3)} |')
    print('\n| size | rule | ' + ' | '.join(f'u {v} +- 0.5' for v in SAVITSKY) + ' |')
    print('| --- | --- | ' + ' | '.join('---' for _ in SAVITSKY) + ' |')
    print('| (3.9a Savitsky) | | ' + ' | '.join(str(x) for x in SAVITSKY.values()) + ' |')
    for (size, rule), pairs in dw.items():
        cells = []
        for v, ref in SAVITSKY.items():
            sel = [x for u, x in pairs if abs(u - v) <= 0.5]
            cells.append(f"{fmt(q(sel, 0.5), 3)} ({fmt(q(sel, 0.5) / ref)}x; n {len(sel)})" if sel else '-')
        print(f'| {size} | {rule} | ' + ' | '.join(cells) + ' |')


def wrapd(d):
    return (d + 180) % 360 - 180


def ride_moves(fr, steer1, reverse):
    """The movement metrics of one ride from its f rows (standing, attached frames)."""
    st = [x for x in fr if x.get('at') == 1 and x.get('ph') == 'standing']
    at = lambda t: next((x for x in st if abs(x['tS'] - t) <= STEP / 2 + 1e-6), None)
    out = {}
    for t in (1, 2, 3, 4, 5):
        f = at(t)
        out[f'vG{t}'] = f['vG'] if f else None
        out[f'vW{t}'] = f['vW'] if f else None
    if steer1:
        a, b = at(1), at(2)
        out['c1'] = wrapd(b['crs'] - a['crs']) * steer1 if a and b else None
        w = [x['yaw'] * steer1 for x in st if 1 - 1e-6 <= x['tS'] <= 2 + 1e-6]
        out['y1'] = max(w) if w else None
    if reverse and steer1:
        s2 = -steer1
        a, b = at(2), at(3)
        out['c2'] = wrapd(b['crs'] - a['crs']) * s2 if a and b else None
        w = [x for x in st if 2 - 1e-6 <= x['tS'] <= 3 + 1e-6]
        out['y2'] = max(x['yaw'] * s2 for x in w) if w else None
        # the board's heading turns back: the first frame from tS 2.0 that starts 6 frames (0.1 s) of yaw toward the second stick
        ys = [x for x in st if x['tS'] >= 2 - 1e-6]
        out['backYaw'] = next((ys[i]['tS'] - 2 for i in range(len(ys) - 5) if all(ys[i + k]['yaw'] * s2 > 0 for k in range(6))), None)
        # the ground track turns back: the frame of its furthest course the first way over tS 2-4 (None if that is the
        # window's last standing frame: still turning the first way, or fallen)
        cs = [x for x in st if 2 - 1e-6 <= x['tS'] <= 4 + 1e-6]
        if a2 := at(2):
            k = max(range(len(cs)), key=lambda i: wrapd(cs[i]['crs'] - a2['crs']) * steer1) if cs else None
            out['backCourse'] = cs[k]['tS'] - 2 if k is not None and k < len(cs) - 1 else None
        else:
            out['backCourse'] = None
        # did the board stand through the second steer?
        out['through2'] = at(3) is not None
    out['lowest'] = min((x['res'] for x in st if x.get('res') is not None), default=None)
    return out


def white(v, t):
    k = 'wh' + str(t)
    return str(sum(m[k] or 0 for m in v)) + '/' + str(sum(1 for m in v if m[k] is not None))


def moves_tables(stock, rev):
    data = {}
    falls = {}
    for rule, d_stock, d_rev in zip(RULES, stock, rev):
        for kind, d in (('stock', d_stock), ('rev', d_rev)):
            for seed in ('1', '2', '3'):
                rr, tap = ride_rows(d, f'big_s{seed}')
                if rr is None:
                    continue
                frames, taps = {}, {}
                for r in rr:
                    if r.get('kind') == 'f':
                        frames.setdefault((r['wave'], r['script']), []).append(r)
                for r in tap:
                    taps.setdefault((r['wave'], r['script']), []).append(r)
                for r in rr:
                    if r.get('kind') != 'summary' or r['script'] == 'twin' or r['stand'] is None:
                        continue
                    sc = r['script']
                    steer1 = 0 if sc == 'hisway' else (1 if sc.endswith(':left') else -1)
                    dv = 'his way' if sc == 'hisway' else (f"{sc.split(':')[0]} {'left then right' if steer1 > 0 else 'right then left'}" if kind == 'rev' else f"{sc.split(':')[0]} {sc.split(':')[1]}")
                    m = ride_moves(frames.get((r['wave'], sc), []), steer1, kind == 'rev')
                    tp = taps.get((r['wave'], sc), [])
                    for t in (1, 2, 3, 4, 5):
                        x = next((y for y in tp if abs(y['tS'] - t) <= STEP / 2 + 1e-6 and not y.get('end')), None)
                        m[f'sh{t}'] = x.get('share') if x else None
                        sides = [v for v in ((x or {}).get('plus'), (x or {}).get('minus')) if v is not None]
                        m[f'br{t}'] = min(sides) if sides else None
                        m[f'wh{t}'] = None if x is None else (1 if x.get('inWhite') else 0)
                    data.setdefault((rule, dv), []).append(m)
                    falls.setdefault((rule, dv), []).append((r['fellAfterStand'], m['lowest']))
    drives = []
    for (_, dv) in data:
        if dv not in drives:
            drives.append(dv)
    order = lambda dv: (0 if dv == 'his way' else 1 if ('then' not in dv) else 2, ['his', 'none', 'crouch', 'compress', 'snap'].index(dv.split(' ')[0]), dv)
    drives.sort(key=order)
    P = lambda v, n=2: f"{fmt(q([x for x in v if x is not None], 0.5), n)} ({len([x for x in v if x is not None])})"
    print('#### Speed by drive (p50 (n standing))\n')
    print('| drive | rule | rides | vG tS 1 / 2 / 3 / 4 / 5 (m/s) | vW tS 1 / 2 / 3 / 4 / 5 (m/s) |')
    print('| --- | --- | --- | --- | --- |')
    for dv in drives:
        for rule in RULES:
            v = data.get((rule, dv))
            if not v:
                continue
            print(f"| {dv} | {rule} | {len(v)} | {' / '.join(P([m[f'vG{t}'] for m in v]) for t in range(1, 6))} | {' / '.join(P([m[f'vW{t}'] for m in v]) for t in range(1, 6))} |")
    print('\n#### Turning (p50 (n))\n')
    print('| drive | rule | course change, first steer tS 1-2 (deg toward) | peak yaw, first steer (deg/s toward) | course change, second steer tS 2-3 (deg toward) | peak yaw, second steer (deg/s toward) | turn back from tS 2.0: board yaw (s) | turn back from tS 2.0: ground track (s) |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- |')
    for dv in drives:
        if dv == 'his way':
            continue
        for rule in RULES:
            v = data.get((rule, dv))
            if not v:
                continue
            rv = 'then' in dv
            print(f"| {dv} | {rule} | {P([m.get('c1') for m in v], 1)} | {P([m.get('y1') for m in v], 0)} | {P([m.get('c2') for m in v], 1) if rv else ''} | {P([m.get('y2') for m in v], 0) if rv else ''} | {P([m.get('backYaw') for m in v]) if rv else ''} | {P([m.get('backCourse') for m in v]) if rv else ''} |")
    print('\n#### Where on the face (p50 (n))\n')
    print('| drive | rule | share of the local wave height tS 1 / 2 / 3 / 4 / 5 | nearest break along the crest tS 1 / 2 / 3 / 4 / 5 (m) | in the white (breaking within 1 m of the board), rides with / standing, tS 1 / 2 / 3 / 4 / 5 |')
    print('| --- | --- | --- | --- | --- |')
    for dv in drives:
        for rule in RULES:
            v = data.get((rule, dv))
            if not v:
                continue
            print(f"| {dv} | {rule} | {' / '.join(P([m[f'sh{t}'] for m in v]) for t in range(1, 6))} | {' / '.join(P([m[f'br{t}'] for m in v], 1) for t in range(1, 6))} | {' / '.join(white(v, t) for t in range(1, 6))} |")
    print('\n#### Falls and the lowest reserve (the rides give them; no extra runs)\n')
    print('| drive | rule | rides | lasted 5 s | falls: tS p50 (min-max) | lowest reserve p50 (min-max) |')
    print('| --- | --- | --- | --- | --- | --- |')
    for dv in drives:
        for rule in RULES:
            v = falls.get((rule, dv))
            if not v:
                continue
            fa = [a for a, _ in v if a is not None]
            print(f"| {dv} | {rule} | {len(v)} | {len(v) - len(fa)} | {dist(fa)} | {dist([b for _, b in v], 3)} |")


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'verify':
        sys.exit(1 if verify(sys.argv[2], sys.argv[3]) else 0)
    elif cmd == 'rides':
        rides_table(sys.argv[2:5])
    elif cmd == 'speed':
        speed_tables(sys.argv[2:5])
    elif cmd == 'turn':
        a = sys.argv[2:5]
        rd = sys.argv[sys.argv.index('--report') + 1:sys.argv.index('--report') + 4] if '--report' in sys.argv else a
        turn_table(a, rd)
    elif cmd == 'budget':
        budget_tables(sys.argv[2:5])
    elif cmd == 'botbudget':
        bot_budget(sys.argv[2])
    elif cmd == 'moves':
        moves_tables(sys.argv[2:5], sys.argv[5:8])
    elif cmd == 'bots':
        bots_table(sys.argv[2])
    elif cmd == 'onsets':
        onsets_table(sys.argv[2])
