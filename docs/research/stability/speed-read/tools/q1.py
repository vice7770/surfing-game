"""3.9a Q1: the screen against the water, by phase (REGISTRATION.md §1, §4).

usage: python3 -I q1.py            (b1 N, N2 and m8 N; the straight rides beside the turns; his recording's pattern)

Per ride, each phase's mean over its standing frames of: vG (the HUD), vW (through the water, the physics' flow), vU (past
the drawn water: the depth-averaged current), vH (the analyzer's, along the heading), the flow along the ground track w.g,
the depth-averaged current's u.g and the profile's (w - u).g, the height on the face ff, metres ahead of the crest aoc, the
crest's speed cs. Then the median over rides with its q25-q75 (n given). km/h where the HUD reads km/h.
"""
import math
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import KMH, at, fmt, load, med, q, standing, window  # noqa: E402

PHASES = {
    'N': [('stand', 0.0, 0.05), ('face', 0.5, 1.0), ('turn', 1.0, 2.0), ('after', 2.0, 3.0), ('slow', 3.0, 5.0)],
    'N2': [('stand', 0.0, 0.05), ('face', 0.5, 1.0), ('turn', 1.0, 3.0), ('after', 3.0, 4.0), ('slow', 4.0, 6.0)],
}
M8_EXTRA = [('late', 5.0, 8.0)]


def frame_terms(d):
    vx, vz = d['vb'][0], d['vb'][2]
    vg = math.hypot(vx, vz)
    gx, gz = (vx / vg, vz / vg) if vg > 1e-6 else (0.0, 0.0)
    w = d['w']
    u = d['ub']
    return {
        'vG': d['vG'], 'vW': d['vW'], 'vU': d['vU'], 'vH': d['vH'],
        'wg': w[0] * gx + w[2] * gz, 'ug': u[0] * gx + u[1] * gz, 'pg': (w[0] - u[0]) * gx + (w[2] - u[1]) * gz,
        'ff': d.get('ff'), 'aoc': d.get('aoc'), 'cs': d.get('cs'), 'prof': 1 if d['rg'] == 'profile' else 0, 'bore': 1 if d['rg'] == 'bore' else 0,
    }


KEYS = ['vG', 'vW', 'vU', 'vH', 'wg', 'ug', 'pg', 'ff', 'aoc', 'cs', 'prof', 'bore']


def ride_phase(rows, a, b):
    fr = window(rows, a, b)
    if not fr:
        return None
    t = [frame_terms(d) for d in fr]
    out = {}
    for k in KEYS:
        xs = [x[k] for x in t if x[k] is not None]
        out[k] = sum(xs) / len(xs) if xs else None
    out['gap'] = out['vG'] - out['vW']
    out['rel'] = out['gap'] / out['vW'] if out['vW'] > 0.5 else None
    return out


def table(name, rides, phases):
    print(f'\n### {name}: {len(rides)} rides')
    print('| phase (tS) | n | HUD vG km/h [q25-q75] | through water vW km/h | past the drawn water vU km/h | along heading vH km/h | vG - vW km/h | (vG - vW)/vW | flow along the track w.g m/s (u.g + profile) | height on the face ff | ahead of crest aoc m | crest cs m/s | profile / bore share |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for ph, a, b in phases:
        xs = [ride_phase(r, a, b) for r in rides.values()]
        xs = [x for x in xs if x]
        if len(xs) < 3:
            continue
        g = lambda k, s=1: [x[k] * s if x[k] is not None else None for x in xs]
        print(f'| {ph} ({a:.1f}-{b:.1f}) | {len(xs)} | {fmt(med(g("vG", KMH)), 1)} [{fmt(q(g("vG", KMH), .25), 1)}-{fmt(q(g("vG", KMH), .75), 1)}] | {fmt(med(g("vW", KMH)), 1)} [{fmt(q(g("vW", KMH), .25), 1)}-{fmt(q(g("vW", KMH), .75), 1)}]'
              f' | {fmt(med(g("vU", KMH)), 1)} | {fmt(med(g("vH", KMH)), 1)} | {fmt(med(g("gap", KMH)), 1, True)} | {fmt(med(g("rel")), 2, True)} [{fmt(q(g("rel"), .25), 2, True)}..{fmt(q(g("rel"), .75), 2, True)}]'
              f' | {fmt(med(g("wg")), 2, True)} ({fmt(med(g("ug")), 2, True)} {fmt(med(g("pg")), 2, True)}) | {fmt(med(g("ff")), 2)} | {fmt(med(g("aoc")), 1)} | {fmt(med(g("cs")), 1)} | {fmt(med(g("prof")), 2)} / {fmt(med(g("bore")), 2)} |')


def pick(info, f):
    return {k: v for k, v in info['rides'].items() if f(k[2]) and standing(v)}


HIS = [(0.0, 31), (1.0, 36), (2.0, 35), (3.0, 27), (4.3, 22), (5.0, 19)]
TIMES = [0.0, 1.0, 2.0, 3.0, 4.5, 5.0]


def his_pattern(cands):
    print('\n### His recording\'s pattern (b1 N and N2 Compress turns; REGISTRATION.md §4)')
    match = {}
    for (var, key), rows in cands.items():
        peak = max((d['vG'] * KMH for d in standing(rows) if 0.5 <= d['tS'] <= 2.0), default=None)
        d45 = at(rows, 4.5)
        if peak is not None and 32 <= peak <= 40 and d45 is not None and d45['vG'] * KMH <= 24:
            match[(var, key)] = rows
    how = 'matching the rule'
    if not match:
        how = 'the nearest three (no ride matches the rule)'
        def cost(rows):
            c = 0
            for t, k in HIS:
                d = at(rows, t, 0.02)
                c += (d['vG'] * KMH - k) ** 2 if d else 400
            return c
        match = dict(sorted(cands.items(), key=lambda kv: cost(kv[1]))[:3])
    print(f'{len(match)} rides {how}: ' + ', '.join(f'{v}:s{k[0]}:w{k[1]}:{k[2]}' for v, k in match))
    print('| tS | his HUD km/h | n | bench HUD vG km/h | through water vW km/h | past the drawn water vU km/h |')
    print('| --- | --- | --- | --- | --- | --- |')
    for t in TIMES:
        ds = [at(r, t, 0.02) for r in match.values()]
        ds = [d for d in ds if d]
        his = next((k for tt, k in HIS if abs(tt - t) < 0.31), None)
        print(f'| {t:.1f} | {his if his is not None else "-"} | {len(ds)} | {fmt(med([d["vG"] * KMH for d in ds]), 1)} | {fmt(med([d["vW"] * KMH for d in ds]), 1)} | {fmt(med([d["vU"] * KMH for d in ds]), 1)} |')


if __name__ == '__main__':
    b1 = load('b1', 'N')
    b1b = load('b1', 'N2')
    m8 = load('m8', 'N')
    turns = lambda s: s.startswith('compress:') and s != 'compress:straight'
    straight = lambda s: s in ('compress:straight', 'hisway', 'none:straight')
    table('b1 N, Compress turns (1 s stick)', pick(b1, turns), PHASES['N'])
    table('b1 N2, Compress turns (2 s stick)', pick(b1b, turns), PHASES['N2'])
    table('b1 N, straight (compress:straight, hisway, none:straight)', pick(b1, straight), PHASES['N'])
    table('m8 N, his way turns (hisway:left|right)', pick(m8, lambda s: s in ('hisway:left', 'hisway:right')), PHASES['N'] + M8_EXTRA)
    table('m8 N, straight (hisway, compress:straight, none:straight)', pick(m8, straight), PHASES['N'] + M8_EXTRA)
    cands = {('N', k): v for k, v in pick(b1, turns).items()}
    cands.update({('N2', k): v for k, v in pick(b1b, turns).items()})
    his_pattern(cands)
