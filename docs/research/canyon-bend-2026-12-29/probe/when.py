"""when.py <look...> : per caught wave, when after the catch the drawn crest first bends by 2 m or more over 30 m, and what it is then and at its most; the same of the sea's own water."""
import json, sys
import numpy as np
from bends import facts
L = lambda v: ' '.join(f'{q:5.1f}' if q == q else '   - ' for q in v)
for path in sys.argv[1:]:
    look = json.load(open(path + '.json')); rows = []
    for w in look['waves']:
        F = [r for r in facts(look, w, -40, 85) if r['drawn'] and r['own'] and r['t'] >= -1.5]
        def first(n, m=2.0): return next((r for r in F if r[n]['bend'] >= m), None)
        d, o = first('drawn'), first('own', 1.5); md = max(F, key=lambda r: r['drawn']['bend']); mo = max(F, key=lambda r: r['own']['bend'])
        rows.append([w['wave'], d['t'] if d else np.nan, d['drawn']['x'] if d else np.nan, d['drawn']['angle'] if d else np.nan, md['drawn']['bend'], md['t'], max(r['drawn']['angle'] for r in F), np.median([r['drawn']['out'] for r in F if r['drawn']['bend'] >= 2] or [np.nan]), np.median([-r['drawn']['back'] for r in F if r['drawn']['bend'] >= 2] or [np.nan]), o['t'] if o else np.nan, mo['own']['bend'], max(r['own']['angle'] for r in F)])
    print(f"\n{path.split('/')[-1]}: wave | drawn: first 2 m at s, x, face; most m, at s; steepest face; turn out, back (middle) | the sea's own: first 1.5 m at s, most m, steepest face")
    for r in rows: print('  ', L(r))
    print('   middle', L(np.nanmedian(np.array(rows, float), 0)[1:]))
