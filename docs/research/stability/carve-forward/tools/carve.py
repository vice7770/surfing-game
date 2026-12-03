"""3.8z: the round's own reads (REGISTRATION.md §6), each arm against its base on the same water, per stance group:
the read-out (`o.ct`), the place reached (`p.Cz` - 0.889 over the gate's frames, and 3.8y's deep window with its band verdict),
the pull (3.8y's `sag`: G from the path through the water at +0.1, +0.25, +0.5, +1.0 s after the rail first reaches 27.5 deg
toward the steer, tS >= 1.0), the speed (`o.vS` at tS 2.0, 2.5, 3.0, 4.0 and the least from the release to the end), and, on
m8, the after-turn roll-over (balance falls at or after the release with |rail| >= 40 deg and vS < 5 m/s at fellAt - 0.25 s).

usage: [SEEDS=1,2,3] [GROUP=big|med] [REL=2.0] [BAND=<band-off.json>] python3 -I carve.py <bench dir> <base> <arm> [<arm> ...]
  (each variant folder labelled: rides.jsonl)
"""
import json
import math
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
REL = float(os.environ.get('REL', 2.0))
HALF = 0.889
GRAV = 9.81
GATE = 25.0
BAND_PATH = os.environ.get('BAND')
STEERED = ('none:left', 'none:right', 'compress:left', 'compress:right', 'crouch:left', 'crouch:right') if GROUP == 'big' else ('hisway:left', 'hisway:right')


def side(script):
    return 1 if script.endswith(':left') else -1 if script.endswith(':right') else 0


def med(xs):
    xs = [x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x))]
    return st.median(xs) if xs else None


def fmt(x, n=3, sign=True):
    return '-' if x is None else (f'{x:+.{n}f}' if sign else f'{x:.{n}f}')


def load(folder):
    labels = {}
    for line in open(f'{folder}/rides.jsonl'):
        r = json.loads(line)
        labels[r['id']] = r
    rides = {}
    for seed in SEEDS:
        p = f'{folder}/{GROUP}_s{seed}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            if line[9:11] not in ('f"', 'o"', 'b"', 'p"'):
                continue
            d = json.loads(line)
            if d.get('script') not in STEERED:
                continue
            rid = f'{GROUP}:s{seed}:w{d["wave"]}:{d["script"]}'
            fr = rides.setdefault(rid, {}).setdefault(round(d['tS'] * 60), {'tS': d['tS']})
            fr[d['kind']] = d
    return labels, rides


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


def lasting(l):
    return bool(l) and l.get('stood') and not l.get('fell') and not l.get('cut')


def per_ride(rid, fr, lab, bands):
    s = side(rid)
    ks = sorted(k for k in fr if 'o' in fr[k] and 'f' in fr[k])
    rec = {'id': rid, 'lab': lab}
    gate = [k for k in ks if fr[k]['tS'] >= 1.0 - 1e-9 and abs(fr[k]['f'].get('st') or 0) > 0.05 and s * fr[k]['o']['rail'] > GATE]
    rec['gate'] = len(gate)
    on = [k for k in ks if (fr[k]['o'].get('ct') or {}).get('on') or (fr[k]['o'].get('ct') or {}).get('sh', 0) > 0]
    rec['on'] = len(on)
    rec['shMax'] = max(((fr[k]['o'].get('ct') or {}).get('sh', 0) for k in ks), default=0)
    rec['dz'] = med([fr[k]['o']['ct']['dz'] for k in on]) if on else None
    rec['first'] = fr[on[0]]['tS'] if on else None
    pz = lambda k: None if 'p' not in fr[k] or fr[k]['p'].get('Cz') is None else fr[k]['p']['Cz'] - HALF
    rec['place'] = med([pz(k) for k in gate])
    # the place over the shift's own frames (share > 0.5), the arm's
    rec['placeOn'] = med([pz(k) for k in ks if (fr[k]['o'].get('ct') or {}).get('sh', 0) > 0.5])
    start = next((k for k in ks if fr[k]['tS'] >= 1.0 - 1e-9 and s * fr[k]['o']['rail'] >= 27.5), None)
    rec['start'] = None if start is None else fr[start]['tS']
    rec['G'] = {dt: (sag(fr, start, s, dt) if start is not None else None) for dt in (0.1, 0.25, 0.5, 1.0)}
    if start is not None:
        win = [k for k in range(start, start + 31) if k in fr and 'f' in fr[k] and 'o' in fr[k]]
        rec['deepZ'] = med([pz(k) for k in win])
        rec['deepV'] = med([fr[k]['f']['vW'] for k in win])
        rec['deepRail'] = med([s * fr[k]['o']['rail'] for k in win])
        if bands is not None and rec['deepZ'] is not None:
            rec['verdict'] = verdict(rec['deepZ'], rec['deepV'], rec['deepRail'], bands)
    vs = lambda t: (fr.get(round(t * 60)) or {}).get('o', {}).get('vS')
    rec['v'] = {t: vs(t) for t in (2.0, 2.5, 3.0, 4.0)}
    after = [fr[k]['o']['vS'] for k in ks if fr[k]['tS'] >= REL - 1e-9 and fr[k]['o'].get('vS') is not None]
    rec['vMin'] = min(after) if after else None
    rec['rail'] = {t: (None if not fr.get(round(t * 60)) or 'o' not in fr[round(t * 60)] else s * fr[round(t * 60)]['o']['rail']) for t in (1.5, 2.0, 2.5, 3.0)}
    rec['railMax'] = max((s * fr[k]['o']['rail'] for k in ks if 1.0 <= fr[k]['tS'] <= REL + 1e-9), default=None)
    # the after-turn roll-over
    rec['roll'] = None
    if lab and lab.get('fell') and lab.get('cause') == 'balance' and (lab.get('fellAt') or 0) >= REL - 1e-9:
        k = round((lab['fellAt'] - 0.25) * 60)
        x = fr.get(k)
        if x and 'o' in x and abs(x['o']['rail']) >= 40 and x['o'].get('vS') is not None and x['o']['vS'] < 5:
            rec['roll'] = (lab['fellAt'], x['o']['vS'], abs(x['o']['rail']))
    return rec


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


def paired(a, b, f):
    xs = [f(a[k]) - f(b[k]) for k in a if k in b and f(a[k]) is not None and f(b[k]) is not None]
    if not xs:
        return '-'
    return f'{st.median(xs):+.3f} ({len(xs)}; {sum(x > 0 for x in xs)}/{sum(x < 0 for x in xs)})'


def main():
    bench, base, arms = sys.argv[1], sys.argv[2], sys.argv[3:]
    bands = json.load(open(BAND_PATH)) if BAND_PATH else None
    data = {}
    for a in [base] + arms:
        labels, rides = load(f'{bench}/{a}')
        data[a] = {rid: per_ride(rid, fr, labels.get(rid), bands) for rid, fr in rides.items() if labels.get(rid, {}).get('stood')}
    stances = sorted({rid.split(':')[3] for a in data for rid in data[a]})
    print(f'# 3.8z carve reader: {bench}, base {base}, arms {arms}, group {GROUP}, seeds {SEEDS}, release tS {REL}\n')
    for stance in stances:
        print(f'## {stance}\n')
        print('| arm | stood | gate frames > 0 (rides) | ct.on rides | first open tS (median) | greatest share (median) | shift added (median, m) | rail peak to release | place in gate frames | place with share > 0.5 | deep window: n, place | in / behind / ahead / no band / off |')
        print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
        for a in [base] + arms:
            rs = [r for rid, r in data[a].items() if rid.split(':')[3] == stance]
            vc = {}
            for r in rs:
                if r.get('verdict'):
                    vc[r['verdict']] = vc.get(r['verdict'], 0) + 1
            deep = [r for r in rs if r['start'] is not None]
            print(f"| {a} | {len(rs)} | {sum(r['gate'] > 0 for r in rs)} | {sum(r['on'] > 0 for r in rs)} | {fmt(med([r['first'] for r in rs]), 2, False)} | {fmt(med([r['shMax'] for r in rs if r['on']]), 2, False)} | {fmt(med([r['dz'] for r in rs]))} | {fmt(med([r['railMax'] for r in rs]), 1, False)} | {fmt(med([r['place'] for r in rs]))} | {fmt(med([r['placeOn'] for r in rs]))} | {len(deep)}, {fmt(med([r.get('deepZ') for r in deep]))} | {vc.get('in', 0)} / {vc.get('behind', 0)} / {vc.get('ahead', 0)} / {vc.get('noband', 0)} / {vc.get('off', 0)} |")
        print('\n**The place, paired arm - base** (gate frames: rides where both have them; deep window: rides where both have it)\n')
        for a in arms:
            A = {k: v for k, v in data[a].items() if k.split(':')[3] == stance}
            B = {k: v for k, v in data[base].items() if k.split(':')[3] == stance}
            print(f"- {a}: gate frames {paired(A, B, lambda r: r['place'])}; deep window {paired(A, B, lambda r: r.get('deepZ'))}")
        print('\n**The pull: G from the path, after the rail first reaches 27.5 deg toward the steer** (median [n]; paired arm - base)\n')
        print('| arm | rides with a deep rail | first tS (median) | +0.1 s | +0.25 s | +0.5 s | +1.0 s |')
        print('| --- | --- | --- | --- | --- | --- | --- |')
        for a in [base] + arms:
            rs = [r for rid, r in data[a].items() if rid.split(':')[3] == stance]
            cells = []
            for dt in (0.1, 0.25, 0.5, 1.0):
                g = [r['G'][dt] for r in rs if r['G'][dt] is not None]
                cells.append(f'{fmt(med(g), 2, False)} [{len(g)}]')
            print(f"| {a} | {sum(r['start'] is not None for r in rs)} | {fmt(med([r['start'] for r in rs]), 2, False)} | {' | '.join(cells)} |")
        for a in arms:
            A = {k: v for k, v in data[a].items() if k.split(':')[3] == stance}
            B = {k: v for k, v in data[base].items() if k.split(':')[3] == stance}
            print(f"- {a} - {base}: " + '; '.join(f"+{dt} s {paired(A, B, lambda r, dt=dt: r['G'][dt])}" for dt in (0.1, 0.25, 0.5, 1.0)))
        print('\n**The speed and the rail** (o.vS, m/s; the rail toward the steer, deg), median; paired arm - base (median (pairs; up/down))\n')
        print('| arm | vS 2.0 | vS 2.5 | vS 3.0 | vS 4.0 | least vS from the release | rail 1.5 | rail 2.0 | rail 2.5 | rail 3.0 |')
        print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
        for a in [base] + arms:
            rs = [r for rid, r in data[a].items() if rid.split(':')[3] == stance]
            print(f"| {a} | " + ' | '.join(fmt(med([r['v'][t] for r in rs]), 2, False) for t in (2.0, 2.5, 3.0, 4.0)) + f" | {fmt(med([r['vMin'] for r in rs]), 2, False)} | " + ' | '.join(fmt(med([r['rail'][t] for r in rs]), 1, False) for t in (1.5, 2.0, 2.5, 3.0)) + ' |')
        for a in arms:
            A = {k: v for k, v in data[a].items() if k.split(':')[3] == stance}
            B = {k: v for k, v in data[base].items() if k.split(':')[3] == stance}
            print(f"- {a} - {base}: " + '; '.join(f"vS {t} {paired(A, B, lambda r, t=t: r['v'][t])}" for t in (2.0, 2.5, 3.0, 4.0)) + f"; least vS {paired(A, B, lambda r: r['vMin'])}; rail 1.5 {paired(A, B, lambda r: r['rail'][1.5])}; rail 2.0 {paired(A, B, lambda r: r['rail'][2.0])}")
        print('\n**The after-turn roll-over** (balance falls at or after the release with |rail| >= 40 deg and vS < 5 m/s at fellAt - 0.25 s)\n')
        for a in [base] + arms:
            rs = sorted((r for rid, r in data[a].items() if rid.split(':')[3] == stance and r['roll']), key=lambda r: r['id'])
            falls = [r for rid, r in data[a].items() if rid.split(':')[3] == stance and r['lab'].get('fell') and r['lab'].get('cause') == 'balance' and (r['lab'].get('fellAt') or 0) >= REL - 1e-9]
            print(f"- {a}: {len(rs)} of {len(falls)} balance falls after the release; " + ', '.join(f"{r['id'].split(':', 1)[1]} at {r['roll'][0]:.2f} s, {r['roll'][1]:.2f} m/s, {r['roll'][2]:.0f} deg" for r in rs))
        print()


if __name__ == '__main__':
    main()
