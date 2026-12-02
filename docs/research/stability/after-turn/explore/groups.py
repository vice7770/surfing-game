"""3.8h explore (this round's rows): the groups S (slow end, balance falls), K (keeping) on both benches - the heading,
the run-on, the speed, the place on the wave and the lean at the release and half a second later (medians)."""
import os, statistics as st, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import budget, split
S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')
for run, rel in (('bl', 3.0), ('b1', 2.0)):
    rows = [r for r in budget.per_ride(f'{S}/38h/runs/{run}', rel) if r['side'] != 0 and r['stance'] in ('none', 'compress', 'crouch')]
    for g in 'SKWN':
        for sub, f in (('all', lambda r: True), ('deep', lambda r: r['stance'] != 'none'), ('tall', lambda r: r['stance'] == 'none')):
            sel = [r for r in rows if split.group(r) == g and f(r)]
            if not sel:
                continue
            d = lambda k, dk: med([r[dk][k] if r.get(dk) else None for r in sel])
            print(f"{run} {g} {sub:4s} n {len(sel):2d} | H REL {med([r['H0'] for r in sel]):5.1f} +0.5 {med([r['H05'] for r in sel]):5.1f} run-on {med([r['H05'] - r['H0'] if r['H05'] is not None and r['H0'] is not None else None for r in sel]):5.1f}"
                  f" | vS REL {med([r['vS0'] for r in sel]):5.2f} | roll REL {d('roll', 'd0'):5.1f} | face slope REL {d('slope', 'd0'):4.1f} deg, track from the fall line {d('tf', 'd0'):5.1f}, sigma {d('sig', 'd0'):+6.3f}"
                  f" | ff {d('ff', 'd0'):4.2f} aoc {d('aoc', 'd0'):5.1f} vSh {d('vSh', 'd0'):4.1f} cs {d('cs', 'd0'):4.1f} | +0.5: vSh {d('vSh', 'd0.5'):4.1f} cs {d('cs', 'd0.5'):4.1f} ff {d('ff', 'd0.5'):4.2f}"
                  f" | uphill share {med([r['uphill'] for r in sel]):4.2f} (n {sum(1 for r in sel if r['uphill'] is not None)})")
