"""Advisor read: the hull's attack, load and pressure drag by group and speed, against Savitsky's equilibrium trim (3.8h bl rows)."""
import math, os, sys, statistics as st
TOOLS = '/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/after-turn/docs/research/stability/after-turn/tools'
sys.path.insert(0, TOOLS); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import budget, split
from rows import load_run, standing
from savitsky import trim
RUN = sys.argv[1]; REL = float(os.environ.get('REL', 3.0))
rows = [r for r in budget.per_ride(RUN, REL) if r['side'] != 0 and r['stance'] in ('none', 'compress', 'crouch')]
rides, labels, _ = load_run(RUN)
def dot(a, b): return sum(x*y for x, y in zip(a, b))
def sub(a, b): return [x-y for x, y in zip(a, b)]
def norm(a): return math.sqrt(dot(a, a))
def implied_lcg(N, v, att):
    lo, hi = 0.2, 1.2
    for _ in range(50):
        mid = 0.5*(lo+hi)
        t, _, _ = trim(N, v, lcg=mid)
        if t > att: lo = mid
        else: hi = mid
    return 0.5*(lo+hi)
def frames(r, t0, t1):
    out = []
    for fr in standing(rides[r['key']]):
        if not (t0 <= fr['tS'] <= t1) or 'vb' not in fr: continue
        if r['fellAt'] and fr['tS'] > r['fellAt'] - 0.25: continue
        u = sub(fr['vb'], fr['w']); U = norm(u)
        bu = fr['bu']
        att = math.degrees(math.asin(max(-1, min(1, -dot(u, bu)/U))))
        W = (fr['mb'] + fr['mr'])*9.81
        e = [u[0], 0, u[2]]; ne = norm(e); e = [x/ne for x in e]
        sig = fr['sl'][0]*e[0] + fr['sl'][1]*e[2]
        along = lambda F: F[0]*e[0] + F[2]*e[2] + sig*F[1]
        N = dot(fr['Fp'], bu)
        out.append(dict(t=fr['tS'], v=U, roll=abs(fr['roll']), att=att, NW=N/W, N=N, Fp=-along(fr['Fp']), Ffr=-along(fr['Ffr']), wet=fr['wet'], W=W))
    return out
for g in ('S', 'K'):
    sel = [r for r in rows if split.group(r) == g]
    for wname, t0, t1 in (('turn 2.0-3.0', 2.0, REL), ('REL..+0.5', REL, REL+0.5), ('REL+0.5..+1.0', REL+0.5, REL+1.0)):
        fs = [f for r in sel for f in frames(r, t0, t1)]
        for lo, hi in ((9, 12), (8, 9), (7, 8), (6, 7), (5, 6), (4, 5), (3, 4)):
            b = [f for f in fs if lo <= f['v'] < hi and f['N'] > 100]
            if len(b) < 8: continue
            m = lambda k: st.median(f[k] for f in b)
            sav = [trim(f['N'], f['v'], lcg=0.615)[0] for f in b]
            sav5 = [trim(f['N'], f['v'], lcg=0.5)[0] for f in b]
            ratio = [f['Fp'] / (f['N']*math.tan(math.radians(s))) for f, s in zip(b, sav)]
            lcg = [implied_lcg(f['N'], f['v'], f['att']) for f in b]
            print(f"{g} {wname:14s} v {lo}-{hi} n {len(b):4d} roll {m('roll'):4.0f} attack {m('att'):5.1f} | Savitsky tau(LCG .615/.50) {st.median(sav):4.1f}/{st.median(sav5):4.1f} | N/W {m('NW'):4.2f} Fp {m('Fp'):5.0f} N  Ffr {m('Ffr'):4.0f} | Fp / (N tan tau_Sav.615) {st.median(ratio):4.2f} | implied LCG {st.median(lcg):4.2f} m | wet {m('wet'):4.2f}")
