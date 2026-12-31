"""why.py "TAG:arm TAG:arm" seas [stick] [span]: why the nose comes less far round with the second arm than with the first (`count` plans, the same wave, stance, moment and stick; only pairs in which both still ride the turn after `span` s).
The nose's rate is the pull / speed over the ground; the pull is that per tan(rail) x tan(rail), the rail is that per body's lean x tan(lean), and the lean that of the lean asked x how much of it the body has. At every tick the two rides' rates
differ by those five factors; each gets its share of the difference by its logarithm (the shares add up). Ticks with less than 3 degrees of lean or rail, or a nose not coming round yet, stand by themselves as `the start`. Degrees, + = the second arm comes less far."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
arms = [tuple(a.split(':')) for a in sys.argv[1].split()]; seas = sys.argv[2].split(','); stick = sys.argv[3] if len(sys.argv) > 3 else '1'; span = float(sys.argv[4]) if len(sys.argv) > 4 else 1.5
D = {}; N = int(round(span * 60))
for tag, arm in arms:
    for r in runs(tag, seas):
        n = r.name.split()
        if len(n) < 6 or n[0] != 'count' or n[4] != arm or n[2] != stick or not derive(r): continue
        T = float(n[3]); i = at(r, T)
        if i is None or i + N >= len(r.t) or (r.fell is not None and r.fell < T + span): continue
        nose = -(r.nose - r.nose[i]); rate = np.gradient(nose) * 60; rate = np.convolve(np.pad(rate, 4, mode='edge'), np.ones(9) / 9, 'valid'); s = slice(i, i + N)
        D[(r.sea, r.wave, n[1], n[3]), (tag, arm)] = dict(nose=nose[i + N], rate=rate[s], lean=-r.bank[s], ask=-c(r, 'ask')[s], v=r.vg[s], through=c(r, 'through')[s], load=r.load[s], rail=-r.rail[s], roll=-r.roll[s], force=-r.force[s], press=r.cop[s])
K = [k for k in sorted({k for k, _ in D}) if all((k, a) in D for a in arms)]; tan = lambda x: np.tan(np.radians(x)); names = ['speed', 'lean asked', 'share of it leaned', 'rail under the lean', 'pull per rail', 'the start']
for stance in ('all', 'tall', 'crouch', 'compress'):
    Q = [k for k in K if stance in ('all', k[2])]; S_ = []
    if not Q: continue
    for k in Q:
        a, b = D[k, arms[0]], D[k, arms[1]]; d = a['rate'] - b['rate']; ok = (a['rate'] > 2) & (b['rate'] > 2) & (a['lean'] > 3) & (b['lean'] > 3) & (a['ask'] > 3) & (b['ask'] > 3) & (a['rail'] > 3) & (b['rail'] > 3)
        L = np.where(np.abs(np.log(np.maximum(a['rate'], 1e-9) / np.maximum(b['rate'], 1e-9))) < 1e-6, a['rate'], d / np.where(ok, np.log(np.maximum(a['rate'], 1e-9) / np.maximum(b['rate'], 1e-9)), 1)); ln = lambda f: np.where(ok, L * np.log(np.where(ok, f(a), 1) / np.where(ok, f(b), 1)), 0).sum() / 60
        S_.append([ln(lambda q: 1 / q['v']), ln(lambda q: tan(q['ask'])), ln(lambda q: tan(q['lean']) / tan(q['ask'])), ln(lambda q: tan(q['rail']) / tan(q['lean'])), ln(lambda q: q['rate'] * q['v'] / tan(q['rail'])), np.where(ok, 0, d).sum() / 60, d.sum() / 60])
    S_ = np.array(S_); m = lambda a, f: np.median([D[k, a][f].mean() for k in Q])
    print(f'{stance}: {len(Q)} pairs, nose {np.median([D[k, arms[0]]["nose"] for k in Q]):.0f} / {np.median([D[k, arms[1]]["nose"] for k in Q]):.0f} (means {np.mean([D[k, arms[0]]["nose"] for k in Q]):.1f} / {np.mean([D[k, arms[1]]["nose"] for k in Q]):.1f}) | lost {S_[:, 6].mean():.1f}: ' + ', '.join(f'{n} {S_[:, i].mean():.1f}' for i, n in enumerate(names)))
    for f in ('ask', 'lean', 'rail', 'force', 'press', 'load', 'v', 'through'): print(f'     {f:8s} ' + '  '.join(f'{t:.2f} s ' + ' / '.join(f'{np.median([D[k, a][f][min(N - 1, int(t * 60))] for k in Q]):5.2f}' for a in arms) for t in (0.25, 0.5, 0.75, 1, 1.25, 1.48)))
