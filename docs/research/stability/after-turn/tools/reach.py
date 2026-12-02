"""3.8h A/B: does the breaking wave reach the slow board before the fall? Per turn up at the release (tall, Compress,
Crouch; left and right), from the b rows.

usage: REL=3.0 python3 -I reach.py <run dir> [LIST=1]

Per ride: slowing (vS < 4 after REL, before the fall) or keeping (vS >= 6 to REL + 1.5); the fate; at the release the
board's shoreward speed over ground against the crest's (vSh - cs, m/s) and metres ahead of the crest (aoc); over REL to
the fall (or REL + 1.5 for the rides that last; the last 0.05 s before the fall left out): the largest breaking at the
board (brk), the first tS with brk >= 0.3, the largest water force on the rider's body (|Frw|, N) and the first tS with
|Frw| >= 50 N, the largest height of the surface over the board's centre (sy, m), the least aoc and the largest height on
the face (ff); and the body's bank toward the steer at the first frame below 4 m/s.
"Reached": |Frw| >= 50 N or brk >= 0.3 before the fall (registered after the first trace was read: an added split).
"""
import math
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import load_run, side_of, stance_of, standing  # noqa: E402

REL = float(os.environ.get('REL', 3.0))


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')


def per_ride(run, rel=None):
    rel = REL if rel is None else rel
    rides, labels, _ = load_run(run)
    out = []
    for key, frames in rides.items():
        stc, side = stance_of(key), side_of(key)
        if stc not in ('none', 'compress', 'crouch'):
            continue
        lab = labels.get(key)
        if not lab or not lab['stood'] or (lab['fell'] and lab['fellAt'] <= rel):
            continue
        s = [fr for fr in standing(frames) if 'vb' in fr]
        a = [fr for fr in s if abs(fr['tS'] - rel) < 0.009]
        if not a:
            continue
        a = a[0]
        fell = lab['fellAt'] if lab['fell'] else None
        end = (fell - 0.05) if fell else rel + 1.5
        win = [fr for fr in s if rel <= fr['tS'] <= end]
        if not win:
            continue
        t4 = next((fr['tS'] for fr in s if fr['tS'] > rel and fr['vS'] < 4 and (fell is None or fr['tS'] < fell)), None)
        keeping = all(fr['vS'] >= 6 for fr in s if rel <= fr['tS'] <= rel + 1.5)
        frw = [math.sqrt(sum(x * x for x in fr['Frw'])) for fr in win]
        brk = [fr['brk'] for fr in win]
        f4 = next((fr for fr in s if t4 is not None and abs(fr['tS'] - t4) < 0.009), None)
        r = {'key': key, 'stance': stc, 'side': side, 'fate': ('fall' if lab['cause'] == 'balance' else lab['cause']) if fell else 'lasts', 'fellAt': fell,
             'slowing': t4 is not None, 'keeping': keeping, 't4': t4,
             'pace': (a['vSh'] - a['cs']) if a.get('fv') else None, 'aoc0': a.get('aoc') if a.get('fv') else None,
             'brkMax': max(brk), 'tBrk': next((fr['tS'] for fr in win if fr['brk'] >= 0.3), None),
             'frwMax': max(frw), 'tFrw': next((fr['tS'] for fr, f in zip(win, frw) if f >= 50), None),
             'syMax': max(fr['sy'] for fr in win), 'aocMin': min((fr['aoc'] for fr in win if fr.get('fv')), default=None),
             'ffMax': max((fr['ff'] for fr in win if fr.get('fv')), default=None),
             'bank4': side * f4['bank'] if f4 and side else (f4['bank'] if f4 else None)}
        r['reached'] = r['frwMax'] >= 50 or r['brkMax'] >= 0.3
        out.append(r)
    return out


if __name__ == '__main__':
    for run in sys.argv[1:]:
        rows = per_ride(run)
        turns = [r for r in rows if r['side'] != 0]
        print(f'== {os.path.basename(run)} REL {REL}: {len(turns)} turns up at the release')
        for lab, f in (('slowing', lambda r: r['slowing']), ('keeping', lambda r: r['keeping']), ('neither', lambda r: not r['slowing'] and not r['keeping'])):
            for grp, g in (('deep', lambda r: r['stance'] != 'none'), ('tall', lambda r: r['stance'] == 'none')):
                xs = [r for r in turns if f(r) and g(r)]
                if not xs:
                    continue
                fates = {}
                for r in xs:
                    fates[r['fate']] = fates.get(r['fate'], 0) + 1
                print(f'  {lab:7s} {grp}: n {len(xs):2d} fates {fates} | reached by the breaking wave before the fall/end {sum(r["reached"] for r in xs):2d}'
                      f' (balance falls among them {sum(1 for r in xs if r["reached"] and r["fate"] == "fall")}) | pace vSh-cs at REL {med([r["pace"] for r in xs]):+5.2f} m/s'
                      f' | aoc REL {med([r["aoc0"] for r in xs]):5.1f} least {med([r["aocMin"] for r in xs]):5.1f} | ff max {med([r["ffMax"] for r in xs]):4.2f}'
                      f' | brk max {med([r["brkMax"] for r in xs]):4.2f} | |Frw| max {med([r["frwMax"] for r in xs]):6.1f} N | sy max {med([r["syMax"] for r in xs]):+5.3f}')
        if os.environ.get('LIST'):
            for r in sorted(turns, key=lambda r: (not r['slowing'], r['stance'] == 'none', r['key'])):
                print(f"   {r['key']:28s} {'slow' if r['slowing'] else 'keep' if r['keeping'] else '    '} {r['fate']:10s} {('%.2f' % r['fellAt']) if r['fellAt'] else '  -  '}"
                      f" t4 {('%.2f' % r['t4']) if r['t4'] else '  -  '} | pace {r['pace'] if r['pace'] is not None else float('nan'):+5.2f} aoc0 {r['aoc0'] if r['aoc0'] is not None else float('nan'):5.1f}"
                      f" aocMin {r['aocMin'] if r['aocMin'] is not None else float('nan'):5.1f} ffMax {r['ffMax'] if r['ffMax'] is not None else float('nan'):4.2f}"
                      f" | brkMax {r['brkMax']:4.2f} at {('%.2f' % r['tBrk']) if r['tBrk'] else '  -  '} | |Frw|max {r['frwMax']:6.1f} at {('%.2f' % r['tFrw']) if r['tFrw'] else '  -  '}"
                      f" | syMax {r['syMax']:+5.3f} | bank at t4 {r['bank4'] if r['bank4'] is not None else float('nan'):+5.1f} | reached {int(r['reached'])}")
