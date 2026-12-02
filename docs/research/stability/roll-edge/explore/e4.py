"""(1) When the lean sent reaches 95 % of its largest value in tS 1.0-2.0 (deep turns); (2) the grid with the roll ahead:
pRoll + TAU x its rate (the difference over 1/60 s), moment gate on Mest."""
import sys, os, collections, statistics as st; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load
D = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38d/runs/'
TAU = float(os.environ.get('TAU', 0.1))
for arm in sys.argv[1:]:
    L, T = load(D + arm)
    pl = []; rides = []
    for k, s in T.items():
        r = L.get(k)
        if not r or not r['stood'] or (r['fell'] and r['fellAt'] <= 2.0) or 120 not in s or ':s1:w9:' in k: continue
        mx = max(s[i]['mS'] for i in range(60, 121) if i in s and 'mS' in s[i]) or max(s[i]['ask'] for i in range(60, 121) if i in s)
        key = 'mS' if mx and any(s[i].get('mS') for i in range(60, 121) if i in s) else 'ask'
        mx = max(s[i][key] for i in range(60, 121) if i in s)
        pl.append(next(i / 60 for i in range(60, 121) if i in s and s[i][key] >= 0.95 * mx))
        rides.append((k, s, r['fell'] and r['cause'] == 'balance' and r['fellAt'] < 3.5))
    nf = sum(a for *_, a in rides)
    print(f'{arm}: lean sent at 95 % of its top by tS median {st.median(pl):.2f} (q10 {sorted(pl)[len(pl)//10]:.2f}, q90 {sorted(pl)[9*len(pl)//10]:.2f}); TAU {TAU}')
    for R in (20, 22, 25):
        line = []
        for Ml in (0, 60, 65, 70):
            fc = lc = 0; ts = []
            for k, s, after in rides:
                t = None
                for i in range(61, 121):
                    if i not in s or i - 1 not in s or 'pBank' not in s[i]: continue
                    ahead = s[i]['pRoll'] + TAU * 60 * (s[i]['pRoll'] - s[i - 1]['pRoll'])
                    if ahead >= R and 800 * (s[i]['pBank'] - s[i]['pRoll'] - s[i]['aRest']) / 57.2958 >= Ml: t = i / 60; break
                if t is None: continue
                ts.append(t); fc += after; lc += not after
            line.append(f'M{Ml}: {fc}/{nf} f, {lc} l, t {st.median(ts) if ts else 0:.2f}')
        print(f'  R{R}: ' + ' | '.join(line))
