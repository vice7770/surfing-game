"""3.9b: the round's own reads (REGISTRATION.md §6), each arm against its base on the same water, per script group (the
turns, both sides pooled, and the straight rides): his place, the board's pitch, the speed on the screen and through the
water, the pull after a deep rail, and the stand-up.

usage: [SEEDS=1,2,3] [GROUP=big|med] [REL=2.0] [BAND=<3.8y band-off.json>] python3 -I stance.py <bench dir> <base> <arm> [<arm> ...]
  (each variant folder labelled: rides.jsonl, the report's own cause rule)

Per ride (standing frames; `f`, `o`, `p`, `b` rows keyed by round(tS * 60)):
- the place: `p.Cz` - 0.889 (m from mid-length, + toward the nose), median over the stick's frames 1.0 <= tS <= REL (turns)
  or over 1.0 <= tS <= 5.0 (straight); the stance point `p.Sz` - 0.889 (median, every frame); 3.8y's deep window (0.5 s
  from the first frame at tS >= 1.0 with the rail toward the steer >= 27.5 deg) with its band verdict (B, the 5-7 m/s grid);
- the pitch: `p.pit` (the board's pitch, deg, nose up +) and `p.at` (the pressure-weighted local attack, deg), medians over
  the same frames;
- the speed (m/s; km/h = x 3.6): `f.vG` (the HUD's ground speed) and `f.vW` (through the water) at tS 0 (the stand's frame),
  1, 2, 3, 4, 5; the loss over the 3 s after the release, v(REL) - v(REL + 3) (rides standing at REL + 3); the least vW from
  the release; on the straight rides, the speed held: the mean vW and vG over 1.0 <= tS <= 5.0;
- the pull: 3.8y's `sag` (G from the path through the water) at +0.1, +0.25, +0.5, +1.0 s after the deep rail's first frame;
- the stand-up (the `summary` row): pop -> stand (s), cue -> stand (s); popped but never stood (a fall before tS 0).
Paired: arm - base on the same ride, median (pairs; up/down).
"""
import json
import math
import os
import statistics as st
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
REL = float(os.environ.get('REL', 2.0))
HALF = 0.889
GRAV = 9.81
BAND_PATH = os.environ.get('BAND')
KMH = 3.6
TIMES = (0.0, 1.0, 2.0, 3.0, 4.0, 5.0)


def side(script):
    return 1 if script.endswith(':left') else -1 if script.endswith(':right') else 0


def group_of(script):
    if script == 'twin':
        return None
    return script.rsplit(':', 1)[0] + ':turn' if side(script) else script


def med(xs):
    xs = [x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x))]
    return st.median(xs) if xs else None


def fmt(x, n=3, sign=False):
    return '-' if x is None else (f'{x:+.{n}f}' if sign else f'{x:.{n}f}')


def load(folder):
    labels = {}
    if os.path.exists(f'{folder}/rides.jsonl'):
        for line in open(f'{folder}/rides.jsonl'):
            r = json.loads(line)
            labels[r['id']] = r
    rides, summ = {}, {}
    for seed in SEEDS:
        p = f'{folder}/{GROUP}_s{seed}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            head = line[9:17]
            if head.startswith('summary'):
                d = json.loads(line)
                if d.get('script') != 'twin':
                    summ[f'{GROUP}:s{seed}:w{d["wave"]}:{d["script"]}'] = d
                continue
            if line[9:11] not in ('f"', 'o"', 'b"', 'p"'):
                continue
            d = json.loads(line)
            if d['kind'] == 'f' and d.get('ph') != 'standing':
                continue
            rid = f'{GROUP}:s{seed}:w{d["wave"]}:{d["script"]}'
            fr = rides.setdefault(rid, {}).setdefault(round(d['tS'] * 60), {'tS': d['tS']})
            fr[d['kind']] = d
    return labels, rides, summ


def sag(fr, k0, s, dt):
    """3.8y's: G at dt after frame k0 from the path through the water (the heading's rate, +-3 frames)."""
    k = k0 + round(dt * 60)
    heads = {}
    for j in range(k - 4, k + 4):
        x = fr.get(j)
        if not x or 'b' not in x:
            continue
        vb, w = x['b']['vb'], x['b']['w']
        heads[j] = (math.atan2(vb[0] - w[0], vb[2] - w[2]), math.hypot(vb[0] - w[0], vb[2] - w[2]))
    rates = []
    for j in range(k - 3, k + 4):
        if j in heads and j - 1 in heads:
            d = heads[j][0] - heads[j - 1][0]
            rates.append(((d + math.pi) % (2 * math.pi) - math.pi) * 60)
    c = fr.get(k)
    if not rates or not c or 'o' not in c or k not in heads:
        return None
    rail = s * c['o']['rail']
    if rail <= 0:
        return None
    return heads[k][1] * s * st.mean(rates) / (GRAV * math.tan(math.radians(rail)))


def cell_of(vw, rail):
    if vw is None or rail is None or vw < 4.5 or vw >= 7.5 or rail < 27.5:
        return None
    return f'{int(math.floor(vw + 0.5))}|{30 if rail < 35 else 40 if rail < 42.5 else 45}'


def verdict(z, vw, rail, bands, m=0.025):
    c = cell_of(vw, rail)
    if c is None:
        return 'off'
    band = bands[c]['B']
    if not band:
        return 'noband'
    for lo, hi in band:
        if lo - m - 1e-9 <= z <= hi + m + 1e-9:
            return 'in'
    return 'behind' if z < min(p[0] for p in band) - m else 'ahead'


def per_ride(rid, fr, lab, sm, bands):
    script = rid.split(':', 3)[3]
    s = side(script)
    ks = sorted(k for k in fr if 'f' in fr[k])
    rec = {'id': rid, 'lab': lab, 'group': group_of(script)}
    lo, hi = (1.0, REL) if s else (1.0, 5.0)
    span = [k for k in ks if lo - 1e-9 <= fr[k]['tS'] <= hi + 1e-9]
    pf = lambda k, f: None if 'p' not in fr[k] or fr[k]['p'].get(f) is None else fr[k]['p'][f]  # noqa: E731
    rec['place'] = med([None if pf(k, 'Cz') is None else pf(k, 'Cz') - HALF for k in span])
    rec['stancePt'] = med([None if pf(k, 'Sz') is None else pf(k, 'Sz') - HALF for k in ks])
    rec['pitch'] = med([pf(k, 'pit') for k in span])
    rec['attack'] = med([pf(k, 'at') for k in span])
    v = lambda t, f: (fr.get(round(t * 60)) or {}).get('f', {}).get(f)  # noqa: E731
    first = ks[0] if ks else None
    rec['vW'] = {t: (fr[first]['f']['vW'] if t == 0.0 and first is not None and first == 0 else v(t, 'vW')) for t in TIMES}
    rec['vG'] = {t: (fr[first]['f']['vG'] if t == 0.0 and first is not None and first == 0 else v(t, 'vG')) for t in TIMES}
    if s:
        a, b = v(REL, 'vW'), v(REL + 3.0, 'vW')
        rec['lossW'] = None if a is None or b is None else a - b
        a, b = v(REL, 'vG'), v(REL + 3.0, 'vG')
        rec['lossG'] = None if a is None or b is None else a - b
        after = [fr[k]['f']['vW'] for k in ks if fr[k]['tS'] >= REL - 1e-9]
        rec['vMin'] = min(after) if after else None
        start = next((k for k in ks if fr[k]['tS'] >= 1.0 - 1e-9 and 'o' in fr[k] and s * fr[k]['o']['rail'] >= 27.5), None)
        rec['start'] = None if start is None else fr[start]['tS']
        rec['G'] = {dt: (sag(fr, start, s, dt) if start is not None else None) for dt in (0.1, 0.25, 0.5, 1.0)}
        if start is not None:
            win = [k for k in range(start, start + 31) if k in fr and 'f' in fr[k] and 'o' in fr[k]]
            rec['deepZ'] = med([None if pf(k, 'Cz') is None else pf(k, 'Cz') - HALF for k in win])
            rec['deepV'] = med([fr[k]['f']['vW'] for k in win])
            rec['deepRail'] = med([s * fr[k]['o']['rail'] for k in win])
            if bands is not None and rec['deepZ'] is not None:
                rec['verdict'] = verdict(rec['deepZ'], rec['deepV'], rec['deepRail'], bands)
    else:
        held = [k for k in ks if 1.0 - 1e-9 <= fr[k]['tS'] <= 5.0 + 1e-9]
        rec['heldW'] = st.mean(fr[k]['f']['vW'] for k in held) if held else None
        rec['heldG'] = st.mean(fr[k]['f']['vG'] for k in held) if held else None
    rec['popStand'] = None if not sm or sm.get('stand') is None or sm.get('pop') is None else sm['stand'] - sm['pop']
    rec['cueStand'] = None if not sm or sm.get('stand') is None or sm.get('cue') is None else sm['stand'] - sm['cue']
    return rec


def standup(summ):
    """Per ride id: (popped, stood, fell before the stand)."""
    out = {}
    for k, d in summ.items():
        popped = d.get('pop') is not None
        stood = d.get('stand') is not None
        out[k] = (popped, stood, popped and not stood and d.get('fell') is not None)
    return out


def paired(a, b, f):
    xs = [f(a[k]) - f(b[k]) for k in a if k in b and f(a[k]) is not None and f(b[k]) is not None]
    if not xs:
        return '-'
    return f'{st.median(xs):+.3f} ({len(xs)}; {sum(x > 1e-12 for x in xs)}/{sum(x < -1e-12 for x in xs)})'


def main():
    bench, base, arms = sys.argv[1], sys.argv[2], sys.argv[3:]
    bands = json.load(open(BAND_PATH)) if BAND_PATH else None
    data, ups = {}, {}
    for a in [base] + arms:
        labels, rides, summ = load(f'{bench}/{a}')
        data[a] = {rid: per_ride(rid, fr, labels.get(rid), summ.get(rid), bands) for rid, fr in rides.items()}
        ups[a] = standup(summ)
    print(f'# 3.9b stance reader: {bench}, base {base}, arms {arms}, group {GROUP}, seeds {SEEDS}, release tS {REL}\n')
    print('## The stand-up (every scripted ride but the twin)\n')
    print('| arm | popped | stood | fell before the stand | pop -> stand (median s) | cue -> stand (median s) |')
    print('| --- | --- | --- | --- | --- | --- |')
    for a in [base] + arms:
        u = ups[a]
        print(f"| {a} | {sum(x[0] for x in u.values())} | {sum(x[1] for x in u.values())} | {sum(x[2] for x in u.values())} | "
              f"{fmt(med([r['popStand'] for r in data[a].values()]), 3)} | {fmt(med([r['cueStand'] for r in data[a].values()]), 3)} |")
    for a in arms:
        lost = sorted(k for k in ups[base] if ups[base][k][1] and not ups[a].get(k, (0, 0, 0))[1])
        won = sorted(k for k in ups[a] if ups[a][k][1] and not ups[base].get(k, (0, 0, 0))[1])
        print(f"- {a} - {base}: pop -> stand {paired(data[a], data[base], lambda r: r['popStand'])} s; stood with the base, not with the arm: {lost}; the reverse: {won}")
    groups = sorted({r['group'] for a in data for r in data[a].values() if r['group']})
    for g in groups:
        turn = g.endswith(':turn')
        sel = lambda a: {k: r for k, r in data[a].items() if r['group'] == g}  # noqa: E731
        print(f'\n## {g}\n')
        print('**The place and the pitch** (medians over rides; m from mid-length, + toward the nose; deg nose up)\n')
        print('| arm | rides | stance point Sz | place Cz | pitch | local attack |' + (' deep window: n, place | in / behind / ahead / no band / off |' if turn else ''))
        print('| --- | --- | --- | --- | --- | --- |' + (' --- | --- |' if turn else ''))
        for a in [base] + arms:
            rs = list(sel(a).values())
            row = f"| {a} | {len(rs)} | {fmt(med([r['stancePt'] for r in rs]), 3, True)} | {fmt(med([r['place'] for r in rs]), 3, True)} | {fmt(med([r['pitch'] for r in rs]), 2)} | {fmt(med([r['attack'] for r in rs]), 2)} |"
            if turn:
                vc = {}
                for r in rs:
                    if r.get('verdict'):
                        vc[r['verdict']] = vc.get(r['verdict'], 0) + 1
                deep = [r for r in rs if r['start'] is not None]
                row += f" {len(deep)}, {fmt(med([r.get('deepZ') for r in deep]), 3, True)} | {vc.get('in', 0)} / {vc.get('behind', 0)} / {vc.get('ahead', 0)} / {vc.get('noband', 0)} / {vc.get('off', 0)} |"
            print(row)
        for a in arms:
            A, B = sel(a), sel(base)
            line = f"- {a} - {base}: place {paired(A, B, lambda r: r['place'])} m; pitch {paired(A, B, lambda r: r['pitch'])} deg; attack {paired(A, B, lambda r: r['attack'])} deg"
            if turn:
                line += f"; deep-window place {paired(A, B, lambda r: r.get('deepZ'))} m"
            print(line)
        print('\n**The speed** (medians, m/s [km/h]; vG the HUD\'s ground speed, vW through the water)\n')
        cols = ' | '.join(f'tS {t:.0f}' for t in TIMES)
        extra = ' | loss vW REL->REL+3 | loss vG | least vW from REL |' if turn else ' | held vW 1-5 | held vG 1-5 |'
        print(f'| arm | speed | {cols}{extra}')
        print('| --- | --- | ' + ' | '.join('---' for _ in TIMES) + (' | --- | --- | --- |' if turn else ' | --- | --- |'))
        for a in [base] + arms:
            rs = list(sel(a).values())
            for f in ('vG', 'vW'):
                cells = []
                for t in TIMES:
                    m = med([r[f][t] for r in rs])
                    cells.append('-' if m is None else f'{m:.2f} [{m * KMH:.1f}]')
                if turn:
                    tail = (f" | {fmt(med([r['lossW'] for r in rs]), 2)} | {fmt(med([r['lossG'] for r in rs]), 2)} | {fmt(med([r['vMin'] for r in rs]), 2)} |" if f == 'vW' else ' | | | |')
                else:
                    tail = (f" | {fmt(med([r['heldW'] for r in rs]), 2)} | {fmt(med([r['heldG'] for r in rs]), 2)} |" if f == 'vW' else ' | | |')
                print(f'| {a} | {f} | ' + ' | '.join(cells) + tail)
        for a in arms:
            A, B = sel(a), sel(base)
            parts = [f"{f} tS {t:.0f} {paired(A, B, lambda r, f=f, t=t: r[f][t])}" for f in ('vW', 'vG') for t in TIMES]
            if turn:
                parts += [f"loss vW {paired(A, B, lambda r: r['lossW'])}", f"loss vG {paired(A, B, lambda r: r['lossG'])}", f"least vW {paired(A, B, lambda r: r['vMin'])}"]
            else:
                parts += [f"held vW {paired(A, B, lambda r: r['heldW'])}", f"held vG {paired(A, B, lambda r: r['heldG'])}"]
            print(f'- {a} - {base} (m/s): ' + '; '.join(parts))
        if turn:
            print('\n**The pull: G from the path, after the rail first reaches 27.5 deg toward the steer** (median [n])\n')
            print('| arm | rides with a deep rail | first tS | +0.1 s | +0.25 s | +0.5 s | +1.0 s |')
            print('| --- | --- | --- | --- | --- | --- | --- |')
            for a in [base] + arms:
                rs = list(sel(a).values())
                cells = []
                for dt in (0.1, 0.25, 0.5, 1.0):
                    gs = [r['G'][dt] for r in rs if r['G'][dt] is not None]
                    cells.append(f'{fmt(med(gs), 2)} [{len(gs)}]')
                print(f"| {a} | {sum(r['start'] is not None for r in rs)} | {fmt(med([r['start'] for r in rs]), 2)} | " + ' | '.join(cells) + ' |')
            for a in arms:
                A, B = sel(a), sel(base)
                print(f"- {a} - {base}: " + '; '.join(f"+{dt} s {paired(A, B, lambda r, dt=dt: r['G'][dt])}" for dt in (0.1, 0.25, 0.5, 1.0)))


if __name__ == '__main__':
    main()
