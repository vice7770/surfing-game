"""3.8h explore (this round's rows): left against right on the same seed, wave and stance (mirror pairs), on the 2 s turn:
the group (budget split), the fate, and the first half second's terms after the release (du, slope, Fp, Frw, rel)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import budget, split
S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
rows = {r['key']: r for r in budget.per_ride(f'{S}/38h/runs/bl', 3.0) if r['side'] != 0 and r['stance'] in ('none', 'compress', 'crouch')}
pairs = sorted({k.rsplit(':', 1)[0] for k in rows})
same_group = n = 0
for p in pairs:
    a, b = rows.get(p + ':left'), rows.get(p + ':right')
    if not a or not b:
        continue
    n += 1
    ga, gb = split.group(a), split.group(b)
    same_group += ga == gb
    ta, tb = split.terms(a, 'w05'), split.terms(b, 'w05')
    f = lambda t, k: f'{t[k]:+5.2f}' if t else '  -  '
    print(f'{p:22s} L {ga} {a["fate"]:10s} R {gb} {b["fate"]:10s} | w05 du {f(ta, "du")}/{f(tb, "du")} Frw {f(ta, "Frw")}/{f(tb, "Frw")} Fp {f(ta, "Fp")}/{f(tb, "Fp")} rel {f(ta, "rel")}/{f(tb, "rel")}')
print(f'{n} mirror pairs up at the release on both sides; the same group on {same_group}')
