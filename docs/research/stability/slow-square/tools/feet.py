"""feet.py <runs> [arms]: the falls after 2.5 s on a board under 7.5 m/s with the stick centred, as the lean last passes 3 to 30 deg: what the balance asks, what the ankle and the board do, where the feet press. Medians. Not registered (M7)."""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import read as q
from statistics import median
S = sys.argv[1]
def last_pass(L,deg):
    i=len(L)-1
    if abs(L[i]['b'])<deg: return None
    while i>0 and abs(L[i-1]['b'])>=deg: i-=1
    return i
for w in sys.argv[2:] or ['off']:
    R=q.rows(S+'/'+w); K=[]
    for k,F in R.items():
        t=q.fell(F)
        if not t or t<=2.5: continue
        L=[r for r in F if 'b' in r and r['at']]; i=last_pass(L,12)
        if i is None or i<20 or L[i]['tS']<2.3 or L[i]['st'] or L[i]['vW']>=7.5: continue
        K.append((k,L,i))
    print(w,'slow falls',len(K))
    print('lean | rides | speed | share of the new balance | plan | lean rate | roll, rail | nose rate, track rate toward the lean | feet cm toward the lean | ankle deg | cm that would hold the body still over a board that goes straight (1 m x tan) | load')
    for deg in (3,6,9,12,20,30):
        P=[]
        for k,L,_ in K:
            j=last_pass(L,deg)
            if j is None or j<6 or L[j]['tS']<2.1: continue
            s=1 if L[j]['b']>0 else -1; r=L[j]; a=L[j-6]; dt=r['tS']-a['tS']
            P.append((r['vW'],r['sh'] or 0,s*(r.get('pl') or 0),s*(r['b']-a['b'])/dt,s*r['ro'],s*r['rl'],s*r['yaw'],s*q.wrap(r['crs']-a['crs'])/dt,s*r['cp']*100,s*r['an'],100*math.tan(abs(r['b'])/57.3),r['ld'],L[-1]['tS']-r['tS']))
        m=[median(x[i] for x in P) for i in range(13)]
        print(f"{deg:3d} | {len(P)} | {m[0]:.1f} | {m[1]:.2f} | {m[2]:.1f} | {m[3]:.0f} | {m[4]:.0f}, {m[5]:.0f} | {m[6]:.0f}, {m[7]:.0f} | {m[8]:.1f} | {m[9]:.1f} | {m[10]:.0f} | {m[11]:.2f} | {m[12]:.2f} s before the end")
