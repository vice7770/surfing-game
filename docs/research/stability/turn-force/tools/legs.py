# legs.py TAG [seas]: the legs pushed long in a low turn, the stance let go beside the stance held (`leg` plans: one wave, stance, stick and moment), by the speed through the water at the letting go: the gentle push alone (`old`) and the push as
# built (`new`). Front: the share of the weight on the front foot, worked out from where the feet press along the board between the two feet, 63 cm apart; light: the longest run under 0.7 body weights from the letting go to 0.3 s after
# the legs are out; knees: the share of the knees' strength used; lean kept: at two thirds of the legs' way, less the lean at the letting go
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
tag=sys.argv[1]; seas=sys.argv[2].split(',') if len(sys.argv)>2 else None
R={}
for r in runs(tag,seas):
    n=r.name.split()
    if not derive(r): continue
    r.front=100*(c(r,'copz')+.589)/.63; r.th=c(r,'through'); r.knee=c(r,'knee'); r.rest=c(r,'rest'); r.bk=np.abs(r.bank); r.nz=r.nose
    R[r.sea,r.wave,n[1],n[2],n[3],n[4],n[5] if len(n)>5 else '']=r
rows=[]
for k,r in R.items():
    if k[5]=='held': continue
    h=R.get(k[:5]+('held','')); let=float(k[6][3:]); T=float(k[4])+let
    if h is None: continue
    i,j=at(r,T),at(h,T)
    if i is None or j is None or i+12>=len(r.t) or j+12>=len(h.t): continue
    a=i+4; l0=r.rest[i]; e=next((m for m in range(a,min(len(r.t),i+90)) if r.rest[m]>=.04*l0),min(len(r.t),i+90)-1); t23=next((m for m in range(a,len(r.t)) if r.rest[m]>=l0/3),len(r.t)-1)
    seg=slice(a,e+1); w=lambda x,s:float((x[s]*r.load[s]).sum()/max(.01,r.load[s].sum())); jj=slice(j+4,min(len(h.t),j+4+e+1-a)); half=(a+e)//2
    b=best=0
    for v in r.load[a:e+18]<.7: b=b+1 if v else 0; best=max(best,b)
    b=bh=0
    for v in h.load[j+4:j+4+e+18-a]<.7: b=b+1 if v else 0; bh=max(bh,b)
    q=dict(sea=r.sea,wave=r.wave,k=k,v=r.th[i],full=l0,time=(e-a)/60,front=w(r.front,seg),f1=w(r.front,slice(a,half)),fr2=w(r.front,slice(half,e+1)),fh=float((h.front[jj]*h.load[jj]).sum()/max(.01,h.load[jj].sum())),load=r.load[seg].max(),lh=h.load[jj].max() if jj.stop>jj.start else None,lo=r.load[a:e+18].min(),light=best/60,lighth=bh/60,knee=r.knee[seg].max(),kneeh=h.knee[jj].max() if jj.stop>jj.start else None,l23=r.bk[t23]-r.bk[i],lean=r.bk[i])
    alive=lambda x,s:x.fell is None or x.fell>T+s
    for s in (.5,1,1.5,2):
        ka,kb=at(r,T+s),at(h,T+s)
        ok=ka is not None and kb is not None and alive(r,s) and alive(h,s); q['w%g'%s]=(-(r.nose[ka]-r.nose[i]))-(-(h.nose[kb]-h.nose[j])) if ok else None
        q['v%g'%s]=3.6*((r.vg[ka]-r.vg[i])-(h.vg[kb]-h.vg[j])) if ok else None; q['tv%g'%s]=3.6*((r.th[ka])-(h.th[kb])) if ok else None
    q['f2']=not alive(r,2); q['h2']=not alive(h,2); q['f5']=not alive(r,5); q['h5']=not alive(h,5); q['when']=None if r.fell is None else r.fell-T; q['cause']=r.cause; rows.append(q)
m=lambda Q,k,d=0:('%.'+str(d)+'f')%np.median([q[k] for q in Q if q.get(k) is not None]) if [1 for q in Q if q.get(k) is not None] else '-'
print('| m/s at the letting go | push | pushes | weight on the front foot, % (first half, second) | the same, held | load, most | least | held, most | light for 0.15 s | knees, 90th and most | lean kept, deg | further round than held after 0.5, 1, 1.5, 2 s | km/h over held after 0.5, 1, 2 s | fell within 2 s (held) |\n|'+'---|'*14)
for lo,hi in((5,7),(7,9),(9,10),(10,20)):
    for arm,name in(('old','before'),('new','now')):
        Q=[q for q in rows if lo<=q['v']<hi and q['k'][5]==arm]
        if Q: print('|',' | '.join(['%d to %d'%(lo,hi) if hi<20 else 'from 10',name,str(len(Q)),'%s (%s, %s)'%(m(Q,'front'),m(Q,'f1'),m(Q,'fr2')),m(Q,'fh'),m(Q,'load',2),m(Q,'lo',2),m(Q,'lh',2),str(sum(q['light']>=.15 for q in Q)),'%.2f, %.2f'%(np.percentile([q['knee'] for q in Q],90),max(q['knee'] for q in Q)),m(Q,'l23'),' '.join(m(Q,k) for k in('w0.5','w1','w1.5','w2')),' '.join(m(Q,k,1) for k in('v0.5','v1','v2')),'%d (%d)'%(sum(q['f2'] for q in Q),sum(q['h2'] for q in Q))]),'|')
