"""3.9a Q2: the take-off, the new rider (N) against the old (O: as it ships; Ol: with his cue) (REGISTRATION.md §5).

usage: python3 -I q2.py [b1 m8]

Pairs: the same seed, wave and script, standing in both. At the stand: vG, vW, the height on the face ff, metres ahead of the
crest aoc, the face's height fh, the slope along the track; the times today -> stand, cue -> stand, pop -> stand (the sx row).
At tS 1.0 and 2.0 on the straight scripts: vG, vW. Medians of the paired differences, with the count of pairs below zero.
Why: the level budget (budget.py) over tS 0-1 and 1-2 on the straight scripts, paired; and the old rider's three pushes'
work (the wk ledger: assist, carry, leanOut) over 0-1, 1-2 and 2-5 on every script, as J and as speed dW / (M v).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import budget  # noqa: E402
from rows import KMH, at, fmt, load, med, standing  # noqa: E402

STRAIGHT = ('compress:straight', 'none:straight', 'hisway')


def stand_read(info, key):
    rows = info['rides'].get(key)
    sx = info['sx'].get(key)
    if not rows or not sx or sx['stand'] is None:
        return None
    d = at(rows, 0.0, 0.02)
    if d is None:
        d = next((x for x in rows if x['tS'] is not None), None)
    if d is None:
        return None
    vx, vz = d['vb'][0], d['vb'][2]
    vg = math.hypot(vx, vz)
    sig = (d['sl'][0] * vx + d['sl'][1] * vz) / vg if vg > 1e-6 else None
    out = {'vG': d['vG'], 'vW': d['vW'], 'ff': d.get('ff'), 'aoc': d.get('aoc'), 'fh': d.get('fh'), 'slope': math.degrees(math.atan(sig)) if sig is not None else None,
           'todayToStand': sx['stand'] - sx['today'] if sx['today'] is not None else None, 'cueToStand': sx['stand'] - sx['cue'] if sx['cue'] is not None else None,
           'popToStand': sx['stand'] - sx['pop'] if sx['pop'] is not None else None, 'standT': sx['stand']}
    for t in (1.0, 2.0, 3.0, 4.5):
        e = at(rows, t, 0.02)
        out[f'vG{t}'] = e['vG'] if e else None
        out[f'vW{t}'] = e['vW'] if e else None
    st = budget.steps(rows)
    for name, a, b in (('b01', 0.0, 1.0), ('b12', 1.0, 2.0), ('b25', 2.0, 5.0)):
        out[name] = budget.sums(budget.window(st, a, b))
        # The old rider's pushes: their work over the window (J, the wk ledger's change) and as speed dW / (M v).
        wa, wb = at(rows, a, 0.02), at(rows, b, 0.02)
        if wa and wb:
            M = wb['mb'] + wb['mr']
            v = 0.5 * (wa['vW'] + wb['vW'])
            work = {k: wb['wk'][i] - wa['wk'][i] for k, i in (('assist', 3), ('carry', 4), ('leanOut', 5))}
            out[f'{name}.work'] = work
            out[f'{name}.workV'] = {k: x / (M * max(v, 1.0)) for k, x in work.items()}
        else:
            out[f'{name}.work'] = None
            out[f'{name}.workV'] = None
    return out


def show_pairs(bench, A, B, scripts, label):
    keys = [k for k in A if k[2] in scripts and k in B and A[k] and B[k]]
    print(f'\n#### {bench}: {label}, {len(keys)} pairs (scripts {", ".join(scripts)})')
    print('| quantity | first, median | second, median | paired difference first - second, median [q25..q75] | pairs below zero |')
    print('| --- | --- | --- | --- | --- |')
    rows = [('vG at the stand (km/h)', 'vG', KMH), ('vW at the stand (km/h)', 'vW', KMH), ('height on the face ff at the stand', 'ff', 1), ('metres ahead of the crest at the stand', 'aoc', 1),
            ('face height fh at the stand (m)', 'fh', 1), ('slope along the track at the stand (deg)', 'slope', 1), ('catch (window open) -> stand (s)', 'todayToStand', 1),
            ('cue -> stand (s)', 'cueToStand', 1), ('pop -> stand (s)', 'popToStand', 1), ('stand, s since placed', 'standT', 1),
            ('vG at tS 1.0 (km/h)', 'vG1.0', KMH), ('vW at tS 1.0 (km/h)', 'vW1.0', KMH), ('vG at tS 2.0 (km/h)', 'vG2.0', KMH), ('vW at tS 2.0 (km/h)', 'vW2.0', KMH),
            ('vG at tS 3.0 (km/h; descriptive)', 'vG3.0', KMH), ('vW at tS 3.0 (km/h; descriptive)', 'vW3.0', KMH), ('vG at tS 4.5 (km/h; descriptive)', 'vG4.5', KMH), ('vW at tS 4.5 (km/h; descriptive)', 'vW4.5', KMH)]
    for name, k, s in rows:
        a = [A[x][k] * s if A[x][k] is not None else None for x in keys]
        b = [B[x][k] * s if B[x][k] is not None else None for x in keys]
        d = [x - y for x, y in zip(a, b) if x is not None and y is not None]
        if not d:
            continue
        ds = sorted(d)
        print(f'| {name} | {fmt(med(a), 2)} | {fmt(med(b), 2)} | {fmt(med(d), 2, True)} [{fmt(ds[len(ds) // 4], 2, True)}..{fmt(ds[(3 * len(ds)) // 4], 2, True)}] | {sum(x < 0 for x in d)} of {len(d)} |')
    return keys


def show_budget(bench, A, B, keys, label):
    print(f'\n#### {bench}: {label}, the level budget paired (m/s over the window; means, which sum)')
    terms = ['du', 'slope', 'Fp', 'Fb', 'Ffr', 'Ffin', 'Frl', 'Fam', 'Frad', 'Fr', 'as', 'cy', 'lo', 'rel', 'wch', 'res']
    print('| window | n | ' + ' | '.join(f'{t} first / second / diff' for t in terms) + ' |')
    print('| --- | --- | ' + ' | '.join('---' for _ in terms) + ' |')
    for w in ('b01', 'b12', 'b25'):
        ks = [k for k in keys if A[k][w] and B[k][w]]
        if not ks:
            continue
        cells = []
        for t in terms:
            a = sum(A[k][w][t] for k in ks) / len(ks)
            b = sum(B[k][w][t] for k in ks) / len(ks)
            cells.append(f'{a:+.2f} / {b:+.2f} / {a - b:+.2f}')
        print(f'| {w} | {len(ks)} | ' + ' | '.join(cells) + ' |')


def show_work(bench, info, label):
    print(f'\n#### {bench}: {label}, the old rider\'s three pushes (the work ledger)')
    print('| scripts | window | n | assist J (m/s) | carry J (m/s) | leanOut J (m/s) | rides with any push |')
    print('| --- | --- | --- | --- | --- | --- | --- |')
    for name, f in (('straight', lambda s: s in STRAIGHT), ('turns', lambda s: s not in STRAIGHT)):
        for w in ('b01', 'b12', 'b25'):
            xs = [v for k, v in info.items() if f(k[2]) and v and v.get(f'{w}.work')]
            if not xs:
                continue
            cell = lambda k: f'{med([x[f"{w}.work"][k] for x in xs]):+.1f} ({med([x[f"{w}.workV"][k] for x in xs]):+.3f}); mean {sum(x[f"{w}.workV"][k] for x in xs) / len(xs):+.3f}'
            anyp = sum(1 for x in xs if any(abs(x[f'{w}.work'][k]) > 0.5 for k in ('assist', 'carry', 'leanOut')))
            print(f'| {name} | {w} | {len(xs)} | {cell("assist")} | {cell("carry")} | {cell("leanOut")} | {anyp} |')


if __name__ == '__main__':
    for bench in sys.argv[1:] or ['b1', 'm8']:
        reads = {}
        for var in ('N', 'O', 'Ol'):
            info = load(bench, var)
            reads[var] = {k: stand_read(info, k) for k in info['rides']}
            stood = sum(1 for v in reads[var].values() if v)
            print(f'{bench} {var}: {len(info["rides"])} rides with s rows, {stood} stood')
        allscripts = sorted({k[2] for v in reads.values() for k in v})
        for A, B in (('N', 'Ol'), ('N', 'O'), ('Ol', 'O')):
            print(f'\n### {bench}: {A} against {B}')
            show_pairs(bench, reads[A], reads[B], tuple(s for s in allscripts), f'{A} - {B}, every script, at the stand')
            keys = show_pairs(bench, reads[A], reads[B], STRAIGHT, f'{A} - {B}, straight scripts')
            show_budget(bench, reads[A], reads[B], keys, f'{A} - {B}, straight scripts')
            # Descriptive (added after the registered rows were read, about 23:30 UTC): the turns paired, where the old
            # rider's CARVE_CARRY acts (the stick 1.0-2.0 s), at tS 1.0 / 2.0 and their budget over 1-2 and 2-5.
            turns = tuple(s for s in allscripts if s not in STRAIGHT)
            tkeys = show_pairs(bench, reads[A], reads[B], turns, f'{A} - {B}, turn scripts (descriptive)')
            show_budget(bench, reads[A], reads[B], tkeys, f'{A} - {B}, turn scripts (descriptive)')
        for var in ('O', 'Ol'):
            show_work(bench, reads[var], var)
