# top.py TAG [seas]: the turn at the top in every game, same cells beside each other: where the stick went over, what came of it, and the next low turn. A throw under 30 degrees up the wave (from above) is no top turn and only counted
import sys; sys.path.insert(0,sys.path[0]); from lib import *
from collections import defaultdict
R=runs(sys.argv[1],sys.argv[2].split(',') if len(sys.argv)>2 else None); UP=30
def read(r):
    q=dict(sea=r.sea,wave=r.wave,arm=r.arm,name=r.name,fell=r.fell,thrown=False,top=False,low=r.t[-1] if r.fell is None else r.fell); B=r.begins
    if r.__dict__.get('gaveUp') or len(B)<4: return q
    th=B[3]; i=at(r,th)
    if i is None: return q
    n=len(r.t); e=min(n,i+90); s=r.seen; R0=r.round
    q.update(thrown=True,round=R0[i],seen=s[i],face=r.c('face')[i],ahead=-r.c('ahead')[i] if r.c('ahead')[i]<0 else r.c('ahead')[i],thr=r.c('through')[i],H=r.c('faceHeight')[i],top=R0[i]>=UP,th=th)
    hi=i+int(np.argmax(R0[i:min(n,i+60)])); q['back']=R0[hi]-R0[hi:e].min(); q['rate']=-np.nanmin(r.rate[i:e]) if np.isfinite(r.rate[i:e]).any() else None
    ks=[k for k in range(max(0,i-12),e) if np.isfinite(s[k]) and R0[k]>-45]
    if ks:
        k1=max(ks,key=lambda k:s[k]); q['nose']=s[k1]
        for nm,lev in(('level',0),('b45',-45)):
            z=[k for k in range(k1,e) if s[k]<=lev]
            if z: q[nm]=r.t[z[0]]-r.t[k1]
        a=[k for k in range(k1,e) if s[k]<=30]; b=[k for k in range(k1,e) if s[k]<=-30]
        if a and b and s[k1]>=30: q['t24']=r.t[b[0]]-r.t[a[0]]
    # how far the nose came round from above to along the wave and past it
    q['along']=next((r.t[k]-th for k in range(i,e) if R0[k]<=0),None); q['ends']=R0[min(e,n)-1]
    q['after']=None if r.fell is None else r.fell-th; q['f1']=r.fell is not None and r.fell-th<1
    if len(B)>4 and (j:=at(r,B[4])) is not None:
        z=min(n,j+90); lo=j+int(np.argmin(R0[j:min(n,j+30)])); q.update(next=True,turn=R0[lo:z].max()-R0[lo],nf=r.fell is not None and r.fell-B[4]<1.5)
    return q
Q=[read(r) for r in R]
def m(L,k):
    W=defaultdict(list)
    for q in L:
        if q.get(k) is not None and np.isfinite(q[k]): W[(q['sea'],q['wave'])].append(q[k])
    return mid([S.median(v) for v in W.values()])
print('| hand | game | rides | thrown | of them 30 up the wave | nose above, deg | seen | face | m before the crest | m/s | highest nose | to level | s | to 45 below | s | nose back, deg | along the wave again | s | quickest, deg/s | fell within 1 s | next low turn, deg | fell in it |\n|'+'---|'*22)
def row(label,arm,L):
    T=[q for q in L if q['thrown']]; O=[q for q in T if q['top']]; f=lambda k,d=0:('%.*f'%(d,m(O,k)) if O else '-'); c=lambda k:sum(q.get(k) is not None for q in O); N=[q for q in O if q.get('next')]
    print('| %s | %s | %d | %d | %d | %s | %s | %s | %s | %s | %s | %d | %s | %d | %s | %s | %d | %s | %s | %d | %s | %d of %d |'%(label,arm,len(L),len(T),len(O),f('round'),f('seen'),f('face',2),f('ahead',1),f('thr',1),f('nose'),c('level'),f('level',2),c('b45'),f('b45',2),f('back'),c('along'),f('along',2),f('rate'),sum(q['f1'] for q in O),('%.0f'%m(N,'turn') if N else '-'),sum(q['nf'] for q in N),len(N)))
arms=sorted({q['arm'] for q in Q},key=lambda a:a!='today')
for inp in('pad','pad34','keys'):
    for act in('stick','snap'):
        for a in arms: row(f'{inp}, {act}',a,[q for q in Q if q['arm']==a and q['name'].split()[2:]==[inp,act]])
for st in('R2up','tall','L2up'):
    for a in arms: row(st,a,[q for q in Q if q['arm']==a and q['name'].startswith(st)])
for w in sorted({(q['sea'],q['wave']) for q in Q}):
    for a in arms: row('%s wave %d'%w,a,[q for q in Q if q['arm']==a and (q['sea'],q['wave'])==w])
