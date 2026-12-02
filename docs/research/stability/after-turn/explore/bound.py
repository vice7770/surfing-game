"""3.8h explore (this round's rows): how long the ankle's command sits at its bound (the o row's aSat) before the slow-end
falls: the time at the bound below 4 m/s, and the last unbroken stretch at it before the fall; the same from the release.
The 2 s turn's S group (split.py) and the 1 s turn's."""
import os, statistics as st, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import budget, split
from rows import load_run, standing
S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
for run, rel in (('bl', 3.0), ('b1', 2.0)):
    rides, labels, _ = load_run(f'{S}/38h/runs/{run}')
    rows = [r for r in budget.per_ride(f'{S}/38h/runs/{run}', rel) if r['side'] != 0 and r['stance'] in ('none', 'compress', 'crouch') and split.group(r) == 'S']
    out = []
    for r in rows:
        s = standing(rides[r['key']])
        fell = labels[r['key']]['fellAt']
        below = [fr for fr in s if fr['tS'] >= r['t4'] and fr['tS'] < fell]
        after = [fr for fr in s if fr['tS'] >= rel and fr['tS'] < fell]
        last = 0.0
        for fr in reversed(below):
            if fr.get('aSat') == 1:
                last += 1 / 60
            else:
                break
        out.append((sum(1 for fr in below if fr.get('aSat') == 1) / 60, len(below) / 60, last, sum(1 for fr in after if fr.get('aSat') == 1) / 60, len(after) / 60))
    if out:
        print(f'{run}: {len(out)} slow-end falls | below 4 m/s: at the bound {st.median(o[0] for o in out):.2f} s of {st.median(o[1] for o in out):.2f} s (median), '
              f'the last unbroken stretch before the fall {st.median(o[2] for o in out):.2f} s | from the release: at the bound {st.median(o[3] for o in out):.2f} s of {st.median(o[4] for o in out):.2f} s')
