"""3.9q: the diagnostics against A0 (REGISTRATION.md §4, §7.3, amendments A-C), cell by cell, today's water.

usage: python3 -I diag.py <bots dir> <arm> [<arm> ...]       files <bots dir>/<arm>/today_s<seed>.json, A0 the base
Per arm and cell (ψ 50/60, tall/Compress), over the seeds present in both: the held ψ (3.9j's: `psiNow` of the standing
samples from 0.5 s, p50, pooled) and its change from A0; the passes (3.9j's: >= 120 samples with share >= 0.3 and ground
speed >= 6); the ends; the board's own yaw 0 -> 0.5 s (p50, + toward the turn); the rider's and the fins' moments about
the face's normal (0.25-0.5 s and held seconds, bot means, p50); the fins' downhill moment on the world's up (held, as
§7.3 registered it); his place `Ch` (held steps from 0.5 s, p50, the dose check); the twist sent (held, p50) and the
twist clamps (D6).
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import held as H  # noqa: E402

CELLS = ((50, 0), (60, 0), (50, 1), (60, 1))


def docs_of(root, arm):
    d = os.path.join(root, arm)
    out = {}
    for name in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if name.startswith('today_s') and name.endswith('.json'):
            out[int(name[7:-5])] = json.load(open(os.path.join(d, name)))
    return out


def cell_stats(lines):
    psis, passes, ends, own5, rid5, fin5, ridH, finH, finW, ch, tw = [], 0, {}, [], [], [], [], [], [], [], []
    for l in lines:
        b, rows = l['bot'], l['rows']
        s = b['samples']
        good = 0
        for x in s:
            # 3.9j's `bots.py` exactly: t >= 0.5 as recorded, psiNow present.
            if x['riding'] and x['t'] >= 0.5 and x['psiNow'] is not None:
                psis.append(x['psiNow'])
            if x['riding'] and (x.get('share') or 0) >= 0.3 and (x.get('ground') or 0) >= 6:
                good += 1
        passes += good >= 120
        e = str(b.get('end', '?')).split(' at ')[0]
        ends[e] = ends.get(e, 0) + 1
        i5 = next((j for j, x in enumerate(s) if x['t'] >= 0.5 - 1e-6), None)
        if i5 is not None and s[i5]['riding'] and abs(s[i5]['t'] - 0.5) < 0.02:
            own5.append(H.wrapd(rows[i5]['hdg'] - rows[0]['hdg']) * l['meta']['dir'])
        w = [r for r, x in zip(rows, s) if x['riding'] and 0.25 - 1e-6 <= x['t'] <= 0.5 + 1e-6]
        if w:
            rid5.append(sum(r['nRid'] for r in w) / len(w))
            fin5.append(sum(r['nFin'] for r in w) / len(w))
        hs = [r for r, x in zip(rows, s) if x['riding'] and x['t'] >= 0.5]
        if hs:
            ridH.append(sum(r['nRid'] for r in hs) / len(hs))
            finH.append(sum(r['nFin'] for r in hs) / len(hs))
            finW.append(sum(r['yFin'] for r in hs) / len(hs))
            ch.extend(r['Ch'] for r in hs if r.get('Ch') is not None)
            tw.extend(r['twA'] for r in hs if r.get('twA') is not None)
    return {'n': len(lines), 'psi': H.q(psis, 0.5), 'passes': passes, 'ends': ends, 'own5': own5, 'rid5': rid5, 'fin5': fin5,
            'ridH': ridH, 'finH': finH, 'finW': finW, 'ch': H.q(ch, 0.5), 'tw': H.q(tw, 0.5)}


def main():
    root, arms = sys.argv[1], sys.argv[2:]
    base = docs_of(root, 'A0')
    for arm in arms:
        docs = docs_of(root, arm)
        seeds = sorted(set(docs) & set(base))
        if not seeds:
            print(f'\n### {arm}: no seed in common with A0 yet')
            continue
        extra = {k: docs[seeds[0]].get(k) for k in ('extra', 'trimHeld', 'stanceMove', 'twistSide', 'gain') if docs[seeds[0]].get(k) not in (None, '')}
        clamps = sum(docs[sd].get('twistClamps', 0) for sd in seeds)
        print(f'\n### {arm} against A0, today\'s water, seeds {",".join(map(str, seeds))} ({extra}{"; twist clamps " + str(clamps) if clamps else ""})\n')
        print('| cell | lines | held ψ p50, A0 → arm (Δ) | passes A0 → arm | ends A0 → arm | own yaw 0→0.5 s, A0 → arm | rider M⊥ 0.25–0.5 s | fins M⊥ 0.25–0.5 s | fins M (world up) held | Ch p50 held | twist sent p50 held |')
        print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
        for psi, comp in CELLS:
            pick = lambda dd: [l for sd in seeds for l in H.lines_of(dd[sd]) if l['bot']['psi'] == psi and l['bot']['compress'] == comp]
            a, b = cell_stats(pick(base)), cell_stats(pick(docs))
            d = None if a['psi'] is None or b['psi'] is None else b['psi'] - a['psi']
            endf = lambda e: ', '.join(f'{k} {v}' for k, v in sorted(e.items(), key=lambda kv: -kv[1]))
            m = lambda xs, n=1: H.fm(H.q(xs, 0.5), n)
            print(f"| ψ {psi} {'Compress' if comp else 'tall'} | {a['n']} / {b['n']} | {H.fm(a['psi'])} → {H.fm(b['psi'])} ({'+' if (d or 0) >= 0 else ''}{H.fm(d)}) | {a['passes']} → {b['passes']} | "
                  f"{endf(a['ends'])} → {endf(b['ends'])} | {m(a['own5'])} → {m(b['own5'])} | {m(a['rid5'])} → {m(b['rid5'])} | {m(a['fin5'])} → {m(b['fin5'])} | "
                  f"{m(a['finW'])} → {m(b['finW'])} | {H.fm(a['ch'], 3)} → {H.fm(b['ch'], 3)} | {H.fm(a['tw'], 0)} → {H.fm(b['tw'], 0)} |")


main()
