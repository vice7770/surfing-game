#!/usr/bin/env python3
"""3.6z Part A: the judge, read from saved rows only (no new rides).

Usage: python3 -I judge.py <scratch>   (the session scratchpad that holds 36j/ and 36x/)

Sets read:
  - 3.6j's off rows: 36j/scr/off/big_s{1,2,3}.jsonl, labels review36j/m/off/big/rides.jsonl (252 rides, today's game);
  - 3.6x Part 2's ride: 36x/p2/ride/big_s{1,2,3}.jsonl, labels 36x/p2/ride/rides.jsonl (36 Big Compress, shared plans);
  - 3.6x's replays of the 10 best plans: 36x/replay/*.jsonl (f/w/o rows, the planned rider and its control).

For every separation: the last attached frame's reserve (`res`), its three limits (`mg` capture margin, `gr` grip,
`kn` knees), the limit named (`lim`), and the capture state's `beyond`/`weightPast`/`frozen` (w row: bey, wp, fz).
For the deep leans: the body's bank from the world vertical (o row `bank`, deg) and the felt load |pairFelt|/g
(w row pfX/pfY/pfZ, the pair's specific force low-passed 0.1 s, deck axes), on frames that stand.
"""
import glob
import json
import math
import os
import sys
from collections import Counter, defaultdict

G = 9.80665


def load_rows(paths):
    """f, w, o rows keyed (script, wave, tS); script/wave carried from the f row when the w/o row lacks wave."""
    rides = defaultdict(dict)  # (file, script, wave, rider) -> tS -> {f, w, o}
    for p in paths:
        seen = Counter()  # replays ride a planned rider and its control on one script: the n-th row of a (kind, script, tS) is rider n
        for line in open(p):
            try:
                d = json.loads(line)
            except ValueError:
                continue
            k = d.get('kind')
            if k not in ('f', 'w', 'o'):
                continue
            if 'script' not in d or 'tS' not in d:
                continue
            n = seen[(k, d['script'], d.get('wave'), d['tS'])]
            seen[(k, d['script'], d.get('wave'), d['tS'])] += 1
            key = (os.path.basename(p), d['script'], d.get('wave'), f'rider{n}')
            rides[key].setdefault(d['tS'], {})[k] = d
    return rides


def read_set(name, paths, labels=None):
    rides = load_rows(paths)
    lab = {}
    if labels:
        for line in open(labels):
            d = json.loads(line)
            lab[(d['seed'], d['wave'], d['script'])] = d
    out = []
    for key, frames in rides.items():
        fname, script, wave, tag = key
        ts = sorted(frames)
        stood = [t for t in ts if frames[t].get('f', {}).get('ph') == 'standing' and frames[t]['f'].get('at') == 1]
        if not stood:
            continue
        last = stood[-1]
        after = [t for t in ts if t > last]
        fell = bool(after) and frames[after[0]].get('f', {}).get('at') == 0
        if not fname.startswith('big_s'):
            # the replays write no row after a fall: a ride that does not reach the hold (tS 5.0) came off
            fell = last < 4.99
            if fell:
                # A control (or a mixed split of one): the controls are frame-identical to 3.6j's off rows (3.6x §3.1),
                # which this script reads in full, and the replays write no fall frame, so they are left out here.
                continue
        seed = None
        if fname.startswith('big_s'):
            seed = int(fname[5])
        label = lab.get((seed, wave, script)) if labels else None
        cause = label.get('cause') if label else None
        if label is not None and not label.get('stood'):
            continue
        f = frames[last]['f']
        w = frames[last].get('w', {})
        o = frames[last].get('o', {})
        # lowest reserve in the last 0.1 s and over the whole ride
        tail = [frames[t]['f'].get('res') for t in stood if t > last - 0.1 + 1e-9 and frames[t]['f'].get('res') is not None]
        prev = frames[stood[-2]]['f'].get('mg') if len(stood) > 1 else None
        mg = f.get('mg')
        # the capture margin carried one more frame at its last frame-to-frame rate (the fall comes inside that frame)
        ahead = None if (prev is None or mg is None) else mg + (mg - prev)
        out.append(dict(set=name, file=fname, script=script, wave=wave, seed=seed, tag=tag, fell=fell, cause=cause,
                        sep=label.get('separation') if label else None, lastTS=last, res=f.get('res'), mg=f.get('mg'),
                        gr=f.get('gr'), kn=f.get('kn'), lim=f.get('lim'), bey=w.get('bey'), wp=w.get('wp'), fz=w.get('fz'),
                        cR=w.get('cR'), cPast=w.get('cPast'), tailMin=min(tail) if tail else None, prevMg=prev, ahead=ahead,
                        frames=[(t, frames[t]) for t in stood]))
    return out


def lean_rows(rides, settle=0.5):
    """Standing frames whose rider stays on at least `settle` s more (or to the end).

    Each: (|bank| deg from the world vertical, felt load g or None, ride, tS, reserve, the body's lean off the felt
    vertical across deg or None). The last is atan2(pointAcross, height): the centre of mass's offset across the felt
    vertical's line through the feet over its height along it (w row cPA, cH), which is how the judge sees the lean.
    """
    pts = []
    for r in rides:
        end = r['lastTS']
        for t, fr in r['frames']:
            if r['fell'] and t > end - settle:
                continue
            o, w = fr.get('o'), fr.get('w')
            if not o or o.get('bank') is None:
                continue
            g = off = None
            if w and w.get('pfY') is not None:
                g = math.sqrt(w['pfX'] ** 2 + w['pfY'] ** 2 + w['pfZ'] ** 2) / G
                off = math.degrees(math.atan2(abs(w['cPA']), w['cH'])) if w.get('cH') else None
            pts.append((abs(o['bank']), g, r, t, fr['f'].get('res'), off))
    return pts


def lean_summary(pts, out, label):
    if not pts:
        out.append(f'{label}: no frames')
        return
    gs = [p[1] for p in pts if p[1] is not None]
    n45 = sum(1 for p in pts if p[0] >= 45)
    n55 = sum(1 for p in pts if p[0] >= 55)
    clamp = sum(1 for p in pts if p[0] >= 69.99)
    line = f'{label}: {len(pts)} frames; |bank| >= 45 deg on {n45}, >= 55 deg on {n55} (at the 70 deg MAX_BANK clamp {clamp})'
    if gs:
        line += f'; felt load >= 1.4 g on {sum(1 for g in gs if g >= 1.4)}, >= 1.74 g on {sum(1 for g in gs if g >= 1.74)}; max {max(gs):.2f} g'
        offs = sorted(p[5] for p in pts if p[5] is not None)
        if offs:
            line += f'; body off the felt vertical: median {offs[len(offs)//2]:.1f}, 99th pct {offs[int(0.99*(len(offs)-1))]:.1f}, max {offs[-1]:.1f} deg'
    out.append(line)
    rides_deep = {}
    for b, g, r, t, res, off in pts:
        if b >= 69.99:
            continue  # the clamp, not a reading
        k = (r['file'], r['script'], r['wave'], r['tag'])
        if k not in rides_deep or b > rides_deep[k][0]:
            rides_deep[k] = (b, g, t, res, r['fell'], r['cause'], off)
    top = sorted(rides_deep.items(), key=lambda kv: -kv[1][0])[:6]
    out.append('  deepest per ride below the clamp (top 6): ride | |bank| deg | felt g | off felt deg | tS | reserve | fell later')
    for k, (b, g, t, res, fell, cause, off) in top:
        gt = '-' if g is None else f'{g:.2f}'
        ot = '-' if off is None else f'{off:.1f}'
        out.append(f'    {k[0]} {k[1]} w{k[2]} {k[3]} | {b:.1f} | {gt} | {ot} | {t} | {res} | {fell} {cause or ""}')


def report(name, rides, out):
    falls = [r for r in rides if r['fell']]
    out.append(f'\n## {name}: {len(rides)} rides that stood, {len(falls)} separations\n')
    by = Counter((r['cause'] or ('balance?' if r['lim'] else '?')) for r in falls)
    out.append('causes (labels where given): ' + ', '.join(f'{k} {v}' for k, v in sorted(by.items())))
    seps = Counter((r['sep'], r['cause']) for r in falls)
    out.append('separation / cause: ' + ', '.join(f'{a}/{b} {v}' for (a, b), v in sorted(seps.items(), key=str)))
    # the judge's own call: a balance separation (capture point, or the posture backstop's tip), not 'lost board'
    bal = [r for r in falls if r['cause'] in (None, 'balance') and r['sep'] in (None, 'balance')]
    rows = []
    room = 0
    for r in bal:
        if r['res'] is not None and r['res'] > 0:
            room += 1
        rows.append(r)
    lim = Counter(r['lim'] for r in rows)
    zero_mg = sum(1 for r in rows if r['mg'] == 0)
    bey = sum(1 for r in rows if r['bey'] == 1)
    out.append(f'balance separations read: {len(rows)}; the last attached frame: reserve 0 on {len(rows) - room}, '
               f'> 0 on {room}; capture margin 0 on {zero_mg}; beyond on {bey}; limit named {dict(lim)}')
    if room:
        out.append('falls with reserve > 0 at the last attached frame:')
        for r in rows:
            if r['res'] and r['res'] > 0:
                out.append(f"  {r['file']} {r['script']} w{r['wave']} tS {r['lastTS']}: res {r['res']} mg {r['mg']} gr {r['gr']} kn {r['kn']} "
                           f"lim {r['lim']} bey {r['bey']} wp {r['wp']} fz {r['fz']} prev mg {r['prevMg']} -> one frame on {None if r['ahead'] is None else round(r['ahead'], 4)}")
        live = [r for r in rows if r['res'] and r['res'] > 0]
        reach = sum(1 for r in live if r['ahead'] is not None and r['ahead'] <= 0)
        light = sum(1 for r in live if r['fz'] == 1)
        out.append(f'  of these {len(live)}: the margin carried one frame at its rate reaches 0 on {reach}; the feet light (frozen) on {light}; '
                   f'neither on {sum(1 for r in live if not (r["ahead"] is not None and r["ahead"] <= 0) and r["fz"] != 1)}')
    lb = [r for r in falls if r['sep'] == 'lost board']
    if lb:
        out.append(f"'lost board' separations (MAX_FLIGHT, or the posture backstop with the flight limit dominant): {len(lb)}; "
                   f"label cause {dict(Counter(r['cause'] for r in lb))}; last attached reserve > 0 on {sum(1 for r in lb if r['res'] and r['res'] > 0)}: "
                   + ', '.join(f"{r['script']} w{r['wave']} s{r['seed']} {r['cause']} res {r['res']} fz {r['fz']}" for r in lb))
    nb = [r for r in falls if r['cause'] not in (None, 'balance')]
    if nb:
        out.append('other separations (label cause): last attached reserve ' +
                   ', '.join(f"{r['cause']}:{r['res']}" for r in nb[:40]) + (' ...' if len(nb) > 40 else ''))
        out.append(f"  of which reserve > 0: {sum(1 for r in nb if r['res'] and r['res'] > 0)} of {len(nb)}")
    # the 0.1 s before: lowest reserve
    pre = sorted(r['tailMin'] for r in rows if r['tailMin'] is not None)
    if pre:
        out.append(f'lowest reserve in the last 0.1 s before a balance fall: all {pre[-1] <= 1e-9 and "0" or "not all 0"}; max {pre[-1]}')
    # the bar empty and still standing: reserve 0 on frames of rides that never separate
    zero = []
    for r in rides:
        if r['fell']:
            continue
        run = best = 0
        n = 0
        for t, fr in r['frames']:
            if fr['f'].get('res') == 0:
                run += 1
                n += 1
                best = max(best, run)
            else:
                run = 0
        if n:
            zero.append((r, n, best))
    out.append(f'rides that never separate with the reserve at 0 on some frame: {len(zero)} of {sum(1 for r in rides if not r["fell"])}; '
               f'frames at 0 in all {sum(z[1] for z in zero)}; longest run {max((z[2] for z in zero), default=0)} frames '
               f'({max((z[2] for z in zero), default=0) / 60:.3f} s)')
    # deep leans: every standing frame >= 0.5 s before any fall, then only rides that never separate
    pts = lean_rows(rides)
    lean_summary(pts, out, 'standing frames (on >= 0.5 s more)')
    lean_summary([p for p in pts if not p[2]['fell']], out, 'rides that never separate')
    lean_summary([p for p in pts if not p[2]['fell'] and p[2]['script'].startswith('compress')], out, 'Compress rides that never separate')


def main():
    s = sys.argv[1]
    out = ['# 3.6z Part A, the judge from saved rows (judge.py)']
    sets = [
        ('3.6j off (today, 252 rides)', sorted(glob.glob(f'{s}/36j/scr/off/big_s*.jsonl')), f'{s}/review36j/m/off/big/rides.jsonl'),
        ('3.6x Part 2 ride (36 Big Compress, shared plans)', sorted(glob.glob(f'{s}/36x/p2/ride/big_s*.jsonl')), f'{s}/36x/p2/ride/rides.jsonl'),
        ('3.6x replays (the 10 best plans; their controls are 3.6j off rides)', sorted(glob.glob(f'{s}/36x/replay/*.jsonl')), None),
    ]
    for name, paths, labels in sets:
        rides = read_set(name, paths, labels)
        report(name, rides, out)
    print('\n'.join(out))


if __name__ == '__main__':
    main()
