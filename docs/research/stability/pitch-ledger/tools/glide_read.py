"""3.8l glide reader: per arm, stance and speed, the means over the read window's rows within TOL (0.3 m/s) of the target speed,
against the game law (the advisor's game_hull_2d.py) at the measured load point and load, and Savitsky at two beams.
usage: python3 -I glide_read.py <glide/arm.jsonl> [...]"""
import json, math, os, statistics as st, sys
S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38l/advisor'
sys.path.insert(0, S)
import game_hull_2d as gh
from savitsky_ref import trim as sav
G = 9.81
TOL = float(os.environ.get('TOL', 0.3))
def law(V, x, load):
    gh.MR = load / G - gh.MB
    r = gh.equilibrium(V, x)
    if not r: return None
    th, hh, f = r[0]
    return math.degrees(th), f['lw'], f['cp'], f['tail']
def m(rows, k): 
    xs = [d[k] for d in rows if d.get(k) is not None]
    return st.mean(xs) if xs else float('nan')
def sd(rows, k):
    xs = [d[k] for d in rows if d.get(k) is not None]
    return st.pstdev(xs) if len(xs) > 1 else float('nan')
for path in sys.argv[1:]:
    arm = os.path.basename(path).replace('.jsonl', '')
    rows = [json.loads(l) for l in open(path)]
    rides = {(d['stance'], d['target']): d for d in rows if d['kind'] == 'ride'}
    print(f'== {arm} ({path})')
    print('stance target | n v th(face) | N=L+B Nfeet | axis att (sd) at(local) | load: Nz Gz Cz Sz | hull Lz Bz wA-wF Lw A beam | tail | game law @Nz: att lw cp tail | Sav tau b.464 / b=A/Lw')
    for (stance, target), rd in sorted(rides.items(), key=lambda x: (x[0][0], -x[0][1])):
        g = [d for d in rows if d['kind'] == 'g' and d['stance'] == stance and d['target'] == target and abs(d['v'] - d['target']) <= TOL]
        if rd['fell'] is not None or len(g) < 30:
            print(f'{stance:9s} {target:4} | fell {rd["fell"]} v {rd["v"]} rows {len(g)}'); continue
        V = m(g, 'v'); N = m(g, 'L') + m(g, 'B'); Nz = m(g, 'Nz'); A = m(g, 'A'); Lw = m(g, 'Lw')
        gl = law(V, Nz, N)
        beam = A / Lw if Lw > 0 else float('nan')
        s1 = sav(N, V, 0.464, m(g, 'Lz'))[0]; s2 = sav(N, V, beam, m(g, 'Lz'))[0]
        gls = f'{gl[0]:5.2f} {gl[1]:4.2f} {gl[2]:5.3f} {gl[3]*100:4.1f}' if gl else 'none'
        print(f'{stance:9s} {target:4} | {len(g):3d} {V:5.2f} {m(g,"th"):5.2f} | {N:5.0f} {m(g,"N"):5.0f} | {m(g,"att"):5.2f} ({sd(g,"att"):4.2f}) {m(g,"at"):5.2f} | '
              f'{Nz:5.3f} {m(g,"Gz"):5.3f} {m(g,"Cz"):5.3f} {m(g,"Sz"):5.3f} | {m(g,"Lz"):5.3f} {m(g,"Bz"):5.3f} {m(g,"wA"):4.2f}-{m(g,"wF"):4.2f} {Lw:4.2f} {A:5.3f} {beam:5.3f} | '
              f'{m(g,"tD")*100:4.1f} | {gls} | {s1:5.2f} / {s2:5.2f}')
    print('moments (board-alone, N.m, + nose up): stance target | mP mB mFr mFin mAm mRad mGy | mFt mHip mCpl | mRid mTot || pair: pressure buoyancy gravity carry pitch(ankle/hip) friction fins | pmT')
    for (stance, target), rd in sorted(rides.items(), key=lambda x: (x[0][0], -x[0][1])):
        g = [d for d in rows if d['kind'] == 'g' and d['stance'] == stance and d['target'] == target and abs(d['v'] - d['target']) <= TOL]
        if rd['fell'] is not None or len(g) < 30: continue
        pm = lambda k: st.mean([d['pm'].get(k, 0) for d in g])
        print(f'{stance:9s} {target:4} | ' + ' '.join(f'{m(g,k):6.1f}' for k in ('mP','mB','mFr','mFin','mAm','mRad','mGy')) + ' | '
              + ' '.join(f'{m(g,k):6.1f}' for k in ('mFt','mHip','mCpl')) + f' | {m(g,"mRid"):6.1f} {m(g,"mTot"):6.2f} || '
              + ' '.join(f'{pm(k):6.1f}' for k in ('pressure','buoyancy','gravity','carry','pitch','friction','fins')) + f' | {m(g,"pmT"):6.1f}  closure max {max(d["pcl"] for d in g):.1e}')
