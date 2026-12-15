"""3.9z R2 (REGISTRATION.md §8): on every standing step, a wet leg (L5[1] or L6[1] > 0) exactly when |Fleg| > 0.
Usage: python3 -I r2.py <steps.jsonl>. Prints the four cells and the exceptions by set, drive and phase, with examples."""
import json, sys
from collections import Counter
cells, exc, ex = Counter(), Counter(), {}
for line in open(sys.argv[1]):
    s = json.loads(line)
    wet = s['l5'] > 0 or s['l6'] > 0
    f = s['Fleg'] > 0
    cells[(wet, f)] += 1
    if wet != f:
        k = (s['set'], s['script'], s['ph'], 'wet, no force' if wet else 'force, dry')
        exc[k] += 1
        ex.setdefault(k[3], []).append((s['set'], s['script'], s['seed'], s['wave'], s['tS'], max(s['l5'], s['l6']), round(s['Fleg'], 2)))
print('cells (wet, force):', dict((f'{a},{b}', n) for (a, b), n in cells.items()))
print('exceptions:', sum(exc.values()))
for k, n in sorted(exc.items()):
    print(' ', k, n)
for kind, v in ex.items():
    v.sort(key=lambda x: -abs(x[5] if kind.startswith('wet') else x[6]))
    print(kind, 'largest:', v[:5])
