# pairs.py OLD NEW by [arms today,fin] [sea prefixes]: the nose in pairs (same wave, stance, moment and stick), today / new: degrees round 1, 1.5 and 2 s after the stick, s to 45 and 60 degrees, km/h after 2 s; the middle over a wave's
# pairs, then over the waves; only pairs where both rides have the number. And the falls within 2.5 s, those apart where the feet carry under 0.75 body weights a quarter of a second after the stick (the board still drops)
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
old,new,by=sys.argv[1],sys.argv[2],sys.argv[3].split(','); a0,a1=(sys.argv[4] if len(sys.argv)>4 else 'today,fin').split(','); seas=sys.argv[5].split(',') if len(sys.argv)>5 else None
D={}
for tag,arm in ((old,a0),(new,a1)):
    for r in runs(tag,seas):
        n=r.name.split()
        if len(n)<6 or n[0]!='count' or n[4]!=arm or not derive(r): continue
        T=float(n[3]); i=at(r,T)
        if i is None: continue
        way=-(r.nose[i:]-r.nose[i]); q={}
        for s in (1,1.5,2):
            k=at(r,T+s); q[f'd{s}']=None if k is None else way[k-i]
        for g in (45,60):
            k=np.nonzero(way>=g)[0]; q[f't{g}']=k[0]/60 if len(k) and k[0]/60<4 else None
        k=at(r,T+2); q['v2']=None if k is None else r.vg[k]*3.6
        q['early']=r.fell is not None and r.fell-T<=2.5; k=at(r,T+.25); q['drops']=k is not None and r.load[max(i,k-2):k+3].mean()<.75
        D[(r.sea,r.wave,n[1],n[2],n[3]),arm]=q
K=sorted({k[0] for k in D if (k[0],a0) in D and (k[0],a1) in D}); order=['tall','crouch','compress']
rows=[dict(k='Big' if k[0][0]=='b' else 'Medium',stance=k[2],stick=k[3],wait=k[4],sea=k[0],wave=k[1],a=D[k,a0],b=D[k,a1]) for k in K]
print('| Sea | '+' | '.join(by)+' | pairs | round 1 s | 1.5 s | 2 s | to 45, s (reached) | to 60, s (reached) | km/h after 2 s | falls within 2.5 s | of these, the board drops |\n|'+'---|'*(10+len(by)))
for big in ('Medium','Big'):
    g=[q for q in rows if q['k']==big]
    for b in sorted({tuple(q[x] for x in by) for q in g},key=lambda x:tuple(order.index(y) if y in order else float(y) for y in x)):
        x=[q for q in g if tuple(q[y] for y in by)==b]
        def two(key,f):
            P=[dict(sea=q['sea'],wave=q['wave'],a=q['a'][key],b=q['b'][key]) for q in x if q['a'][key] is not None and q['b'][key] is not None]
            return f%(bywave(P,'a')[0],bywave(P,'b')[0]) if P else '-'
        got=lambda key:' (%d, %d)'%tuple(sum(q[s][key] is not None for q in x) for s in 'ab')
        print('| '+' | '.join([big,*b,str(len(x)),two('d1','%.0f / %.0f'),two('d1.5','%.0f / %.0f'),two('d2','%.0f / %.0f'),two('t45','%.2f / %.2f')+got('t45'),two('t60','%.2f / %.2f')+got('t60'),two('v2','%.0f / %.0f'),'%d / %d'%tuple(sum(q[s]['early'] for q in x) for s in 'ab'),'%d / %d'%tuple(sum(q[s]['early'] and q[s]['drops'] for q in x) for s in 'ab')])+' |')
