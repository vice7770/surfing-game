"""3.8w: the registered class (REGISTRATION.md §6) per pair, W1 (the decision) and WF (reported), primary and comparison."""
import os, sys, io, contextlib
sys.path.insert(0, os.path.dirname(__file__))
import swing
tot = {}
for name in sys.argv[1:]:
    with contextlib.redirect_stdout(io.StringIO()):
        rows = swing.report(name)
    for o in rows:
        grp = 'primary' if o['prim'] else 'comparison'
        for wn in ('W1', 'WF'):
            d = o[wn][2]
            c = swing.cls(d)[0] if d else '-'
            tot.setdefault((grp, wn), {}).setdefault(c, 0)
            tot[(grp, wn)][c] += 1
            tot.setdefault((name, grp, wn), {}).setdefault(c, 0)
            tot[(name, grp, wn)][c] += 1
for k, v in tot.items():
    print(' '.join(k), dict(sorted(v.items())))
