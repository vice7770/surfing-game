"""3.9h phase 1 (REGISTRATION.md §2.3, §4 and amendment A.4): the held start on both waters, read from
`climb-held.ts`'s `<run>.climbs.jsonl`. Read only.

usage: python3 -I heldread.py <runs dir>/held [SEEDS=1,2,3]
  files <runs dir>/held/{today,kin}_s<seed>/run.climbs.jsonl; one line a rider: `arm` (A0, P2), `drive` (sline, climb),
  `samples` (one a step) and `tap` (the bot probe's read-only tap, one a step).

A rider is placed standing at mid-face, 50 deg from the fall line, in Compress at 5 m/s, and held on that line by C1's
controller until the first step below 0.2 of the face (the label; `lb`, seconds from the placement). Times here are
from the label (tU) unless said. The speed is through the water (`through`). theta is the heading from the wave's
travel toward the open side (`th`, read before the step); the heading's change is theta's plus the travel direction's.
The sample's `share` is the S-line's share after the step; `aoc`, `cs`, `cl` (the crest's speed less the board's
shoreward speed over the ground) are the wave frame's, read before the step.

Per rider with a label (as `climbread.py`):
- the heading's change by 0.5, 1.0, 1.2 and 2.0 s; the rail (`tap.rail`), the body's bank (`tap.bank`), the lean asked;
- tk: the first step with cl >= 0 (the course is at or past keep-pace); the farthest point (the most metres ahead);
  tband: the first step back within 6 m after it; reached: the first step at or above 0.3 of the face having been
  under 0.2, with the speed 6 m/s or more, within 4 s of the label; the turn down (T1, T2 or T3) and the time until
  the yaw rate (`tap.om`'s vertical part) turns the new way for 0.1 s;
- the end: on the climb riders, fell before tk | fell between tk and the band | fell on the band | fell in the turn
  down (within 0.5 s of it or before the board turns the new way + 0.5 s) | fell on the line | fell in a later climb |
  timed out and rode on | stood 8 s; on the S-line riders, fell in the up turn (to its end + 0.5 s) | fell later |
  stood 8 s; a stall is a fall with the last speed under 6 m/s;
- over 2-8 s from the placement: the seconds at or above 0.3 of the face, and the seconds 2-6 m ahead of the crest;
  the speed at 5 s and at the end of 8 s (a fallen rider counts 0);
- the budget along the path (the sample's `bud`, the bot probe's per-step terms times 60, m/s^2: the slope, the hull's
  pressure and buoyancy, friction, the fins, the rails, the froth, the rest of the water, the rider's motion on the
  board, the water's own change, the residual, and the measured change of the speed through the water), means over the
  label to +1.2 s and over the label to tk.
"""
import json
import math
import os
import statistics as stt
import sys


def med(xs):
    xs = [x for x in xs if x is not None]
    return stt.median(xs) if xs else None


def fmt(x, n=2):
    return '—' if x is None else f'{x:.{n}f}'


def wrap(d):
    return (d + 180.0) % 360.0 - 180.0


def read(line):
    S, T = line['samples'], line['tap']
    climb = line['drive'] == 'climb'
    n = len(S)
    riding = [i for i in range(n) if S[i]['riding']]
    last = riding[-1] if riding else -1
    fell = not line['end'].startswith('held')
    rec = {'arm': line['arm'], 'drive': line['drive'], 'crest': line['crest'], 'end_raw': line['end'], 'fell': fell, 'n': n,
           'v_last': S[last]['through'] if last >= 0 else None}
    t_of = lambda i: S[i]['t']
    # over 2-8 s from the placement
    rec['above'] = sum(1 for i in riding if 2 <= t_of(i) <= 8 and S[i]['share'] >= 0.3) / 60
    rec['band'] = sum(1 for i in riding if 2 <= t_of(i) <= 8 and S[i]['fv'] and S[i]['aoc'] is not None and 2 <= S[i]['aoc'] <= 6) / 60
    i5 = next((i for i in riding if abs(t_of(i) - 5.0) < 1e-6), None)
    rec['v5'] = S[i5]['through'] if i5 is not None else 0.0
    rec['v8'] = S[last]['through'] if not fell and last >= 0 else 0.0
    rec['stall'] = fell and rec['v_last'] is not None and rec['v_last'] < 6
    k0 = next((i for i in range(n) if S[i]['lb'] is not None), None)
    rec['label'] = None
    if k0 is None or k0 > last:
        rec['end'] = 'no label'
        return rec
    lb = S[k0]['lb']
    k0 = next(i for i in range(n) if S[i]['t'] >= lb - 1e-9)
    hdg = lambda i: S[i]['tv'] + S[i]['th']
    rec['label'] = lb
    rec['v0'] = S[k0]['vW0']
    rec['sh0'] = S[k0]['sh0']
    rec['aoc0'] = S[k0]['aoc']
    stand = [i for i in riding if i >= k0]
    dh = {}
    for tu in (0.5, 1.0, 1.2, 2.0):
        i = k0 + round(tu * 60)
        dh[f'{tu:g}'] = wrap(hdg(i) - hdg(k0)) if i <= last else None
    rec['dh'] = dh
    i12 = min(last, k0 + 72)
    rec['dh_last12'] = wrap(hdg(i12) - hdg(k0))
    for name, key in (('rail12', 'rail'), ('bank12', 'bank'), ('ask12', 'ask')):
        i = k0 + 72
        rec[name] = T[i].get(key) if i <= last and i < len(T) else None
    valid = [i for i in stand if S[i]['fv'] and S[i]['aoc'] is not None]
    if climb:
        down = next((i for i in stand if S[i]['T']), None)
        nxt = next((i for i in stand if i > k0 and S[i]['ag']), None)
        seg_end = last if nxt is None else min(last, nxt - 1)
    else:
        up_end = next((i for i in range(k0 + 1, n) if S[i]['ph'] != 1), None)
        down = up_end if up_end is not None and up_end <= last else None
        nxt = None
        seg_end = last
    seg = [i for i in valid if i <= seg_end]
    tk = next((i for i in seg if S[i]['cl'] is not None and S[i]['cl'] >= 0), None)
    far = max(seg, key=lambda i: S[i]['aoc']) if seg else None
    tband = next((i for i in seg if far is not None and i > far and S[i]['aoc'] <= 6), None)
    if far is not None and S[far]['aoc'] <= 6:
        tband = far
    was_low = False
    reached = None
    for i in stand:
        if i > k0 + 240 or i > seg_end:
            break
        if S[i]['share'] < 0.2:
            was_low = True
        if was_low and S[i]['share'] >= 0.3 and S[i]['through'] >= 6:
            reached = i
            break
    rec['tk'] = (tk - k0) / 60 if tk is not None else None
    rec['far'] = S[far]['aoc'] if far is not None else None
    rec['tfar'] = (far - k0) / 60 if far is not None else None
    rec['tband'] = (tband - k0) / 60 if tband is not None else None
    rec['vband'] = S[tband]['through'] if tband is not None else None
    rec['reached'] = (reached - k0) / 60 if reached is not None else None
    back = None
    if down is not None:
        for i in range(down, last + 1):
            if all(i + j <= last and i + j < len(T) and T[i + j].get('om') and T[i + j]['om'][1] is not None and T[i + j]['om'][1] < 0 for j in range(6)):
                back = (i - down) / 60
                break
    rec['down'] = {'t': (down - k0) / 60, 'T': S[down]['T'] if climb else 0, 'back': back, 'v': S[down]['through'], 'th': S[down]['th'], 'aoc': S[down]['aoc']} if down is not None else None
    if climb:
        if not fell:
            end = 'timed out and rode on' if down is not None and S[down]['T'] == 3 else 'stood 8 s'
        elif nxt is not None and last >= nxt:
            end = 'fell in a later climb'
        elif down is not None and last >= down:
            end = 'fell in the turn down' if last <= down + 30 or back is None or last <= down + round(back * 60) + 30 else 'fell on the line'
        elif tk is None or last < tk:
            end = 'fell before tk'
        elif tband is None or last < tband:
            end = 'fell between tk and the band'
        else:
            end = 'fell on the band'
    else:
        if not fell:
            end = 'stood 8 s'
        elif down is None or last <= down + 30:
            end = 'fell in the up turn'
        else:
            end = 'fell later'
    rec['end'] = end
    rec['l1'] = fell and (last <= ((down if not climb else next((i for i in range(k0 + 1, n) if S[i]['ph'] != 1), last)) or last) + 30)

    def bud(i0, i1):
        rows = [S[i]['bud'] for i in range(i0, min(i1, last) + 1) if S[i].get('bud')]
        if len(rows) < 6:
            return None
        return [60 * sum(r[j] for r in rows) / len(rows) for j in range(11)]
    rec['bud12'] = bud(k0, k0 + 72)
    rec['budtk'] = bud(k0, tk) if tk is not None else None
    return rec


def table(head, rows):
    out = ['| ' + ' | '.join(head) + ' |', '|' + '|'.join(' --- ' for _ in head) + '|']
    for r in rows:
        out.append('| ' + ' | '.join(str(x) for x in r) + ' |')
    return '\n'.join(out)


def main():
    root = sys.argv[1]
    seeds = [int(x) for x in (sys.argv[2] if len(sys.argv) > 2 else '1,2,3').split(',')]
    R = {}
    for water in ('today', 'kin'):
        for seed in seeds:
            path = f'{root}/{water}_s{seed}/run.climbs.jsonl'
            if not os.path.exists(path):
                print(f'(missing {path})', file=sys.stderr)
                continue
            for line in open(path):
                d = json.loads(line)
                r = read(d)
                r.update({'water': water, 'seed': seed})
                R[(water, seed, d['crest'], d['arm'], d['drive'])] = r
    arms = sorted({k[3] for k in R})
    print(f'# The held start on both waters ({root}; seeds {seeds})\n')
    print('`today` is today\'s water; `kin` is `&flowW=kinematic` (3.9g\'s right water). Times from the label unless said.\n')
    rows = []
    for water in ('today', 'kin'):
        for arm in arms:
            for drive in ('sline', 'climb'):
                mine = [r for k, r in R.items() if k[0] == water and k[3] == arm and k[4] == drive]
                lab = [r for r in mine if r['label'] is not None]
                rows.append([water, arm, drive, len(mine), len(lab), fmt(med([r['v0'] for r in lab])), fmt(med([r['aoc0'] for r in lab]), 1), sum(1 for r in lab if r.get('l1')),
                             f"{fmt(med([r['dh']['1.2'] for r in lab]), 1)} (n {sum(1 for r in lab if r['dh']['1.2'] is not None)})", fmt(med([r['dh_last12'] for r in lab]), 1),
                             f"{fmt(med([r['dh']['2'] for r in lab]), 1)} (n {sum(1 for r in lab if r['dh']['2'] is not None)})",
                             fmt(med([r['rail12'] for r in lab]), 1), fmt(med([r['bank12'] for r in lab]), 1)])
    print('## The first up turn\n')
    print(table(['water', 'arm', 'drive', 'riders', 'with a label', 'speed at the label p50', 'm ahead of the crest at the label p50', 'fall in the first up turn (to its end + 0.5 s)', 'heading by 1.2 s ° p50', 'by 1.2 s or the last standing step',
                 'by 2.0 s', 'rail at 1.2 s °', 'body\'s bank at 1.2 s °'], rows))
    print('\n## The climb (the climb riders)\n')
    rows = []
    for water in ('today', 'kin'):
        for arm in arms:
            lab = [r for k, r in R.items() if k[0] == water and k[3] == arm and k[4] == 'climb' and r['label'] is not None]
            ends = {}
            for r in lab:
                ends[r['end']] = ends.get(r['end'], 0) + 1
            rows.append([water, arm, len(lab), f"{sum(1 for r in lab if r['tk'] is not None)}; {fmt(med([r['tk'] for r in lab]))} s", f"{fmt(med([r['far'] for r in lab]), 1)} m at {fmt(med([r['tfar'] for r in lab]))} s",
                         f"{sum(1 for r in lab if r['tband'] is not None)}; {fmt(med([r['tband'] for r in lab]))} s; {fmt(med([r['vband'] for r in lab]))} m/s", sum(1 for r in lab if r['reached'] is not None),
                         ' / '.join(str(sum(1 for r in lab if r['down'] and r['down']['T'] == T)) for T in (1, 2, 3)),
                         f"{fmt(med([r['down']['back'] for r in lab if r['down']]))} (n {sum(1 for r in lab if r['down'] and r['down']['back'] is not None)})",
                         '; '.join(f'{k} {v}' for k, v in sorted(ends.items())), sum(1 for r in lab if r['stall'])])
    print(table(['water', 'arm', 'first climbs', 'reach tk: n; when p50', 'the farthest point p50', 'back to the band: n; when p50; speed there p50', 'climbs reached', 'the turn down by T1 / T2 / T3',
                 'the board turns the new way after s p50', 'how it ends', 'stalls among the falls'], rows))
    print('\n## The whole ride, the climb rider against the S-line rider (paired by seed, crest and arm)\n')
    rows = []
    for water in ('today', 'kin'):
        for arm in arms:
            pairs = [(R[k], R[k[:4] + ('climb',)]) for k in R if k[0] == water and k[3] == arm and k[4] == 'sline' and k[:4] + ('climb',) in R]
            def d(key):
                return med([b[key] - a[key] for a, b in pairs])
            rows.append([water, arm, len(pairs), f"{sum(a['fell'] for a, _ in pairs)} → {sum(b['fell'] for _, b in pairs)}", f"{sum(a['stall'] for a, _ in pairs)} → {sum(b['stall'] for _, b in pairs)}",
                         f"{fmt(d('above'))} ({sum(a['above'] for a, _ in pairs) / max(1, len(pairs)):.2f} → {sum(b['above'] for _, b in pairs) / max(1, len(pairs)):.2f})",
                         f"{fmt(d('band'))} ({sum(a['band'] for a, _ in pairs) / max(1, len(pairs)):.2f} → {sum(b['band'] for _, b in pairs) / max(1, len(pairs)):.2f})",
                         f"{fmt(d('v5'))} (standing at 5 s {sum(1 for a, _ in pairs if a['v5'] > 0)} → {sum(1 for _, b in pairs if b['v5'] > 0)})", f"{sum(1 for a, _ in pairs if not a['fell'])} → {sum(1 for _, b in pairs if not b['fell'])}"])
    print(table(['water', 'arm', 'pairs', 'falls by 8 s', 'stalls', 's at or above 0.3 of the face over 2–8 s: paired median (means)', 's 2–6 m ahead of the crest over 2–8 s: paired median (means)', 'speed at 5 s: paired median', 'stand 8 s'], rows))
    print('\n## The right water against today\'s (the same seed, crest, arm and drive)\n')
    rows = []
    for arm in arms:
        for drive in ('sline', 'climb'):
            pairs = [(R[k], R[('kin',) + k[1:]]) for k in R if k[0] == 'today' and k[3] == arm and k[4] == drive and ('kin',) + k[1:] in R]
            lab = [(a, b) for a, b in pairs if a['label'] is not None and b['label'] is not None]
            rows.append([arm, drive, len(pairs), len(lab), f"{sum(a['fell'] for a, _ in pairs)} → {sum(b['fell'] for _, b in pairs)}", f"{sum(1 for a, _ in lab if a.get('l1'))} → {sum(1 for _, b in lab if b.get('l1'))}",
                         fmt(med([b['dh_last12'] - a['dh_last12'] for a, b in lab]), 1), f"{sum(1 for a, _ in lab if a.get('reached') is not None)} → {sum(1 for _, b in lab if b.get('reached') is not None)}",
                         f"{sum(1 for a, _ in lab if a.get('tband') is not None)} → {sum(1 for _, b in lab if b.get('tband') is not None)}",
                         f"{fmt(med([a.get('vband') for a, _ in lab]))} → {fmt(med([b.get('vband') for _, b in lab]))}",
                         fmt(med([b['above'] - a['above'] for a, b in pairs])), fmt(med([b['v5'] - a['v5'] for a, b in pairs]))])
    print(table(['arm', 'drive', 'pairs', 'both labelled', 'falls by 8 s', 'falls in the first up turn', 'heading by 1.2 s, paired median °', 'climbs reached', 'back to the band', 'speed at the band p50', 's above 0.3 over 2–8 s, paired median', 'speed at 5 s, paired median'], rows))
    HEAD = ['slope', 'hull (pressure + buoyancy)', 'friction', 'fins', 'rails', 'froth', 'the rest of the water', 'the rider\'s motion on the board', 'the water\'s own change', 'residual', 'measured']
    print('\n## The budget along the path (m/s², the label to +1.2 s, and the label to tk; medians over riders)\n')
    rows = []
    for water in ('today', 'kin'):
        for arm in arms:
            for key, name in (('bud12', 'label to +1.2 s'), ('budtk', 'label to tk')):
                got = [r[key] for k, r in R.items() if k[0] == water and k[3] == arm and k[4] == 'climb' and r.get(key)]
                if got:
                    rows.append([water, arm, name, len(got)] + [fmt(med([g[j] for g in got])) for j in range(11)])
    print(table(['water', 'arm', 'window', 'riders'] + HEAD, rows))
    print('\nThe budget\'s columns are the bot probe\'s own (`../../canyon-bar-break/hold/budget.ts`, its per-step terms times 60): the change of the speed through the water along the path, by term.')


if __name__ == '__main__':
    main()
