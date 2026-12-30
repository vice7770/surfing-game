# fast.py "TAG:arm TAG:arm ..." [seas] [sticks]: a low turn held 1.5 s, one wave, stance, moment and stick for every arm (`count` plans; pairs = the rides that every arm has), by the speed over the ground at the stick, the stance and
# the stick. The first arm gives the speed. Pull: the best 0.3 s while the turn is ridden, g; lean: the body's; round: the nose, deg; 60: s until the nose has gone 60 round, where every arm gets there, and how many do; lost: km/h
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
arms=[tuple(a.split(':')) for a in sys.argv[1].split()]; seas=sys.argv[2].split(',') if len(sys.argv)>2 else None; sticks=sys.argv[3].split(',') if len(sys.argv)>3 else ['1','0.75']
D={}
for tag,arm in arms:
    for r in runs(tag,seas):
        n=r.name.split()
        if len(n)<6 or n[0]!='count' or n[4]!=arm or n[2] not in sticks or not derive(r): continue
        T=float(n[3]); q=turn(r,T,-1)
        if q is None: continue
        i=at(r,T); e=held_until(r,T); way=-(r.nose[i:]-r.nose[i]); q['v']=3.6*r.vg[i]
        for s in(1,1.5,2):
            k=at(r,T+s); q['w%g'%s]=None if k is None or k>e else way[k-i]
        k=at(r,T+1); q['l1']=None if k is None or k>e else -r.bank[k]
        z=np.nonzero(way[:max(1,e-i)]>=60)[0]; q['t60']=z[0]/60 if len(z) and z[0]/60<4 else None
        D[(r.sea,r.wave,n[1],n[2],n[3]),(tag,arm)]=q
K=[k for k in sorted({k for k,_ in D}) if all((k,a) in D for a in arms)]
print('Arms:',' / '.join(' '.join(a) for a in arms)); print('| km/h at the stick | stick | stance | rides | pull, g | lean after 1 s | deepest | round after 1 s | 1.5 s | 2 s | to 60, s (reached) | lost after 2 s, km/h | fell within 2 s | up after 5 s |\n|'+'---|'*14)
def cell(Q,key,f):
    P=[[q[key] for q in q3] for q3 in Q]; both=[p for p in P if all(v is not None and np.isfinite(v) for v in p)]
    return ' / '.join(f%np.median([p[j] for p in both]) for j in range(len(arms))) if both else '-'
for lo,hi in((38,99),(34,38),(0,34)):
    for sk in sticks:
        for st in('tall','crouch','compress'):
            Q=[[D[k,a] for a in arms] for k in K if k[2]==st and k[3]==sk and lo<=D[k,arms[0]]['v']<hi]
            if not Q: continue
            for q3 in Q:
                for q in q3: q['km2']=None if q['lost2'] is None else 3.6*q['lost2']
            tell=lambda x: ' / '.join(str(sum(1 for q3 in Q if x(q3[j]))) for j in range(len(arms)))
            print('|',' | '.join(['from 38' if lo==38 else '34 to 38' if lo else 'under 34',{'1':'full','0.75':'three quarters','0.5':'half'}[sk],{'tall':'standing','crouch':'Crouch','compress':'Compress'}[st],str(len(Q)),cell(Q,'pull','%.2f'),cell(Q,'l1','%.0f'),cell(Q,'bank','%.0f'),
                cell(Q,'w1','%.0f'),cell(Q,'w1.5','%.0f'),cell(Q,'w2','%.0f'),cell(Q,'t60','%.2f')+' ('+tell(lambda q:q['t60'] is not None)+')',cell(Q,'km2','%.0f'),tell(lambda q:not q['up2']),tell(lambda q:q['up5'])]),'|')
