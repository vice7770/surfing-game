"""Grid: rides (deep turns, up at 2.0, s1 w9 apart) whose estimate crosses pRoll >= R with Mest >= Mlev at any tS 1.0-2.0:
falls after the release / crossed, and lasts that cross; the first crossing time's median; and the falls never crossing."""
import sys, os, collections, statistics as st; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load
D = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38d/runs/'
TEND = float(os.environ.get('TEND', 2.0))
for arm in sys.argv[1:]:
    L, T = load(D + arm)
    rides = []
    for k, s in T.items():
        r = L.get(k)
        if not r or not r['stood'] or (r['fell'] and r['fellAt'] <= TEND) or 120 not in s or ':s1:w9:' in k: continue
        after = r['fell'] and r['cause'] == 'balance' and r['fellAt'] < TEND + 1.5
        rides.append((k, s, after))
    nf = sum(a for _, _, a in rides)
    print(f'{arm}: {len(rides)} rides, {nf} fall after the release')
    for R in (18, 20, 22, 25):
        line = []
        for Ml in (0, 55, 60, 65, 70):
            fc = lc = 0; ts = []
            for k, s, after in rides:
                t = next((i / 60 for i in sorted(s) if 60 <= i <= round(TEND * 60) and 'pBank' in s[i] and s[i]['pRoll'] >= R and 800 * (s[i]['pBank'] - s[i]['pRoll'] - s[i]['aRest']) / 57.2958 >= Ml), None)
                if t is None: continue
                ts.append(t); fc += after; lc += not after
            line.append(f'M{Ml}: {fc}/{nf} f, {lc} l, t {st.median(ts) if ts else 0:.2f}')
        print(f'  R{R}: ' + ' | '.join(line))
