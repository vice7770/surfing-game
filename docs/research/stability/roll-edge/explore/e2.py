"""At tS 2.0: truth (roll, M) against the balance's estimate (pRoll; Mest = 800 (pBank - pRoll - aRest) in rad), and the
release table by each; then the first time each falling / lasting ride crosses roll 20/22/25 (truth and estimate)."""
import sys, os, collections, statistics as st; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load
D = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38d/runs/'
for arm in sys.argv[1:]:
    L, T = load(D + arm)
    tab = collections.defaultdict(lambda: [0, 0]); tabE = collections.defaultdict(lambda: [0, 0]); errs = []
    cross = collections.defaultdict(list)
    for k, s in T.items():
        r = L.get(k); a = s.get(120)
        if not r or not r['stood'] or (r['fell'] and r['fellAt'] <= 2.0) or not a or 'M' not in a or ':s1:w9:' in k: continue
        after = r['fell'] and r['cause'] == 'balance' and r['fellAt'] < 3.5
        Me = 800 * (a['pBank'] - a['pRoll'] - a['aRest']) / 57.2958
        errs.append(Me - a['M'])
        key = ('M>=70' if a['M'] >= 70 else 'M<70') + (' r>=25' if a['roll'] >= 25 else ' r<25'); tab[key][0] += after; tab[key][1] += 1
        key = ('Me>=70' if Me >= 70 else 'Me<70') + (' pr>=25' if a['pRoll'] >= 25 else ' pr<25'); tabE[key][0] += after; tabE[key][1] += 1
        for lv in (20, 22, 25):
            t = next((i / 60 for i in sorted(s) if 60 <= i <= 120 and s[i].get('pRoll', 0) >= lv and 800 * (s[i]['pBank'] - s[i]['pRoll'] - s[i]['aRest']) / 57.2958 >= 60), None)
            cross[(lv, after)].append(t)
    print(arm, 'truth', dict(tab), '| est', dict(tabE), '| Mest-M median %.1f q10 %.1f q90 %.1f' % (st.median(errs), sorted(errs)[len(errs)//10], sorted(errs)[9*len(errs)//10]))
    for (lv, after), ts in sorted(cross.items()):
        got = [t for t in ts if t is not None]
        print(f'   pRoll>={lv} & Mest>=60 by tS 2.0, {"falls" if after else "lasts"}: {len(got)}/{len(ts)}; first times median {st.median(got) if got else None}')
