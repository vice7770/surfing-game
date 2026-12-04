"""3.9c Q1: the forces per arm against the bottom-only ITTC friction and W tan(attack) (REGISTRATION.md §3).

usage: [RUNS=<root>] python3 -I forces.py [bench ...]   (default b1 m8; root <scratch>/39c/reads, holding <bench>/<arm>)

3.9a's level budget (`budget.py`) and its per-frame references (`q3.frame_ref`), per arm A0, D, DH:
  F  = friction along the track / ITTC 1957 on the bottom's wetted area A (Re on Lw), band 1.00-1.15;
  P  = (hull pressure + buoyancy) along the surface's track / (load x tan atk), load = L + B, band 0.95-1.05;
  PW = the same / (M g tan atk), frames with load 0.85-1.15 M g (beside it, not a line).
Groups: b1 Compress turns, m8 his-way turns (windows tS 1.0-2.0 and 2.0-5.0), straight rides (b1 compress:straight + hisway,
m8 hisway + compress:straight; 1.0-2.0 and 2.0-5.0). Per ride the window's mean over its frames (standing, to 0.25 s before a
fall), then the median over rides with the q25-q75. Descriptive beside: Dp and Db (N, along the track), friction and ITTC (N),
the deck's wet share dW/dA (the b rows), the hull's total / load at vW 5.5-6.5 m/s, the closure (|R|/Mg median, q90) and
the per-ride residual.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import budget  # noqa: E402
import rows as R  # noqa: E402
from q3 import frame_ref  # noqa: E402
from rows import med, q  # noqa: E402

ROOT = os.environ.get('RUNS', '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39c/reads')
R.S = ROOT
ARMS = ('A0', 'D', 'DH')
G = 9.81


def deck_share(bench, arm, seeds=(1, 2, 3)):
    """{(seed, wave, script): {round(tS*60): (dA, dW)}} from the b rows."""
    out = {}
    for s in seeds:
        p = R.path(bench, arm, s)
        if not os.path.exists(p):
            continue
        for line in open(p):
            if line.startswith('{"kind":"b"'):
                d = json.loads(line)
                if d.get('dA') is None or d.get('tS') is None:
                    continue
                out.setdefault((s, d['wave'], d['script']), {})[round(d['tS'] * 60)] = (d['dA'], d['dW'])
    return out


def read(bench, arm, scripts, a, b):
    info = R.load(bench, arm)
    deck = deck_share(bench, arm)
    per = []
    closure = []
    resid = []
    for k, rows in info['rides'].items():
        if k[2] not in scripts or not R.standing(rows):
            continue
        s = info['sum'].get(k)
        fell = s['fellAfterStand'] if s else None
        end = min(b, fell - 0.25) if fell is not None else b
        if end <= a + 0.1:
            continue
        w = budget.window(budget.steps(rows), a, end)
        if not w:
            continue
        sm = budget.sums(w)
        resid.append(abs(sm['res']))
        closure.extend(x['R'] for x in w)
        rr = [(x, frame_ref(x)) for x in w]
        rr = [(x, r) for x, r in rr if r]
        if not rr:
            continue
        def mean(f):
            xs = [f(x, r) for x, r in rr]
            xs = [v for v in xs if v is not None]
            return sum(xs) / len(xs) if xs else None
        dk = deck.get(k, {})
        dsh = [dk.get(round(x['fr']['tS'] * 60)) for x, _ in rr]
        dsh = [d[1] / d[0] for d in dsh if d and d[0] > 1e-4]
        per.append({
            'k': k,
            'V': mean(lambda x, r: r['V']),
            'F': mean(lambda x, r: r['fric'] / r['ittc'] if r['ittc'] > 1 else None),
            'P': mean(lambda x, r: r['hullP'] / r['savP'] if r['savP'] and r['savP'] > 5 else None),
            'PW': mean(lambda x, r: r['hullP'] / (r['W'] * math.tan(math.radians(r['atk']))) if r['atk'] > 0.5 and 0.85 * r['W'] <= r['load'] <= 1.15 * r['W'] else None),
            'Dp': mean(lambda x, r: -x['N']['Fp']),
            'Db': mean(lambda x, r: -x['N']['Fb']),
            'fric': mean(lambda x, r: r['fric']),
            'ittc': mean(lambda x, r: r['ittc']),
            'atk': mean(lambda x, r: r['atk']),
            'loadW': mean(lambda x, r: r['load'] / r['W']),
            'A': mean(lambda x, r: x['fr']['A']),
            'tot': mean(lambda x, r: r['total'] / r['load'] if 5.5 <= r['V'] <= 6.5 and r['load'] > 100 else None),
            'deckWet': (sum(dsh) / len(dsh)) if dsh else None,
            'deckN': len(dsh),
        })
    closure.sort()
    return per, closure, resid


def col(per, f):
    return [p[f] for p in per if p[f] is not None]


def fmtq(xs, n=2):
    if not xs:
        return '-'
    return f'{med(xs):.{n}f} [{q(xs, .25):.{n}f}-{q(xs, .75):.{n}f}]'


def band(x, lo, hi):
    return 'in' if lo <= x <= hi else ('under' if x < lo else 'over')


GROUPS = {
    'b1': [('Compress turns', ('compress:left', 'compress:right')), ('straight (compress:straight + hisway)', ('compress:straight', 'hisway'))],
    'm8': [('his-way turns', ('hisway:left', 'hisway:right')), ('straight (hisway + compress:straight)', ('hisway', 'compress:straight'))],
}

if __name__ == '__main__':
    for bench in sys.argv[1:] or ['b1', 'm8']:
        for name, scripts in GROUPS[bench]:
            for a, b in ((1.0, 2.0), (2.0, 5.0)):
                print(f'\n### {bench} {name}, tS {a:.1f}-{b:.1f}')
                print('| arm | rides | vW m/s | **F** friction/ITTC(bottom) | **P** (pressure+buoyancy)/(load tan atk) | PW /(Mg tan atk) | friction N / ITTC N | Dp N | Db N | atk deg | load/W | A m2 | deck wet share | hull total/load 5.5-6.5 |')
                print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
                got = {arm: read(bench, arm, scripts, a, b) for arm in ARMS}
                for arm in ARMS:
                    per, closure, resid = got[arm]
                    if not per:
                        print(f'| {arm} | 0 | | | | | | | | | | | | |')
                        continue
                    F, P = col(per, 'F'), col(per, 'P')
                    tag = f' ({band(med(F), 1.0, 1.15)})' if F else ''
                    tagp = f' ({band(med(P), 0.95, 1.05)})' if P else ''
                    print(f'| {arm} | {len(per)} | {med(col(per, "V")):.2f} | {fmtq(F)}{tag} | {fmtq(P)}{tagp} | {fmtq(col(per, "PW"))} | {med(col(per, "fric")):.1f} / {med(col(per, "ittc")):.1f} | '
                          f'{med(col(per, "Dp")):.1f} | {med(col(per, "Db")):+.1f} | {med(col(per, "atk")):.1f} | {med(col(per, "loadW")):.2f} | {med(col(per, "A")):.3f} | '
                          f'{fmtq(col(per, "deckWet"))} | {fmtq(col(per, "tot"), 3)} (n {len(col(per, "tot"))}) |')
                print('\nclosure per arm (|R|/Mg median, q90; per-ride residual median m/s):', '; '.join(
                    (f'{arm} {got[arm][1][len(got[arm][1]) // 2]:.4f}, {got[arm][1][int(0.9 * len(got[arm][1]))]:.4f}; {med(got[arm][2]):.3f}' if got[arm][1] else f'{arm} -') for arm in ARMS))
