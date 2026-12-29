import json,math,numpy as np,glob,statistics as S
from collections import defaultdict
import os; B=os.environ['TF']+'/'
G=9.81
class Ride: pass
def runs(tag,seas=None):
    """every ride of runs/<tag>-<sea>"""
    out=[]
    for f in sorted(glob.glob(B+'runs/'+tag+'-*.jsonl')):
        sea=f[:-6].split('-')[-1]
        if seas and sea not in seas: continue
        L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); I={c:i for i,c in enumerate(C)}
        M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r') if any(l.get('count') for l in L) else None
        for l in L:
            if l.get('kind')!='ride': continue
            r=Ride(); r.sea=sea; r.wave=l['wave']; r.name=l['name']; r.fell=l['fell']; r.cause=l['cause']; r.stand=l['stand']; r.out=l.get('out',False); r.plan=l['plan']; r.I=I
            r.a=np.array(M[l['at']*W:(l['at']+l['count'])*W]).reshape(-1,W) if l['count'] else None
            out.append(r)
    return out
def c(r,k): return r.a[:,r.I[k]].astype(float)
def derive(r):
    """the lines and the pull of one ride, on its standing rows"""
    if r.a is None or not len(r.a): return False
    ok=c(r,'phase')==3; r.a=r.a[ok]
    if len(r.a)<20: return False
    r.t=c(r,'t'); r.nose=np.degrees(np.unwrap(np.radians(c(r,'nose')))); r.vg=np.hypot(c(r,'vx'),c(r,'vz'))
    psi=np.radians(r.nose); dx,dy,dz=c(r,'bx')-c(r,'px'),c(r,'by')-c(r,'py'),c(r,'bz')-c(r,'pz')
    r.force=np.degrees(np.arctan2(dx*np.cos(psi)-dz*np.sin(psi),dy)); r.bank=c(r,'bank'); r.roll=c(r,'roll'); r.rail=c(r,'rail'); r.cop=c(r,'copx')*1000
    r.load=np.sqrt(c(r,'fx')**2+c(r,'fy')**2+c(r,'fz')**2)/(MASS*G); r.res=np.clip(np.minimum(np.minimum(c(r,'margin'),1-c(r,'grip')),1-c(r,'knee')),0,1); r.bar=c(r,'reserve')   # today's reserve for every arm alike; and what the bar showed
    n=len(r.t); k=9; r.rate=np.full(n,np.nan); r.rate[k:n-k]=(r.nose[2*k:]-r.nose[:n-2*k])/(2*k/60)
    r.pull=np.radians(r.rate)*r.vg/G   # nose rate over 0.3 s x speed over the ground, g, + to the board's left
    return True
MASS=73.0
def at(r,t):
    """the row nearest to t, None once the ride is over"""
    i=int(np.searchsorted(r.t,t-1e-3)); return i if i<len(r.t) else None
def mid(x):
    x=[v for v in x if v is not None and np.isfinite(v)]; return S.median(x) if x else float('nan')
def bywave(rows,key):
    """middle over the rides of a wave first, then over the waves; and how many waves and rides"""
    W=defaultdict(list)
    for q in rows:
        v=q[key]
        if v is not None and np.isfinite(v): W[(q['sea'],q['wave'])].append(v)
    return (S.median([S.median(v) for v in W.values()]) if W else float('nan')),len(W),sum(map(len,W.values()))
def held_until(r,T):
    """the last row of the turn that is still ridden: up to the last time the bar stood at 0.3 or more before the fall (the turn of a surfer who falls over is no turn of theirs)"""
    if r.fell is None: return len(r.t)
    ok=np.nonzero(r.res>=.3)[0]; return int(ok[-1])+1 if len(ok) else 0
def turn(r,T,sg,span=2.0,lead=1.5):
    """the turn that begins with the stick at T: sg = the way the nose goes (+ left). Pull and lines are read while the turn is ridden (`held_until`)"""
    i=at(r,T)
    if i is None: return None
    e=max(i+1,held_until(r,T)); j=min(e,i+int(span*60)); L=min(e,i+int(lead*60)); q={'sea':r.sea,'wave':r.wave,'name':r.name,'v0':r.vg[i],'th0':c(r,'through')[i]}
    q['fell']=r.fell; q['up1']=float(r.fell is None or r.fell-T>1); q['up2']=float(r.fell is None or r.fell-T>2); q['up5']=float(r.fell is None or r.fell-T>5); z=r.res[i:min(len(r.t),i+120)]; q['hair']=float(q['up2'] and len(z)>0 and z.min()<.1)   # up after 2 s, but with less than 0.1 of the bar left on the way
    for s in (1,2):
        k=at(r,T+s); q[f'lost{s}']=None if k is None or k>e else r.vg[i]-r.vg[k]
    k=at(r,T+1); q['deg1']=None if k is None or k>e else sg*(r.nose[k]-r.nose[i])
    q['deg']=max(sg*(r.nose[i:j]-r.nose[i])) if j>i else None
    p=sg*r.pull[i:max(i,j-9)]; ok=np.isfinite(p)
    if ok.any():
        k=i+int(np.nanargmax(np.where(ok,p,-9))); w=slice(max(0,k-9),k+10); q.update(pull=p[k-i],pullat=r.t[k]-T,vp=r.vg[w].mean(),load=r.load[w].mean(),cop=sg*r.cop[w].mean(),bankp=sg*r.bank[w].mean(),forcep=sg*r.force[w].mean(),rollp=sg*r.roll[w].mean(),railp=sg*r.rail[w].mean(),dep=c(r,'depth')[w].mean())
    else: q.update(pull=None,vp=None,load=None,cop=None,bankp=None,forcep=None,rollp=None,railp=None)
    # the best 0.96 s of the turn as well, as the sensors' turns last: the nose's way over it x the middle speed
    w=58; q['pull1']=None
    if j-i>w: q['pull1']=max(math.radians(sg*(r.nose[k+w]-r.nose[k]))/(w/60)*r.vg[k:k+w].mean()/G for k in range(i,j-w))
    k=i+int(np.argmax(sg*r.bank[i:L])); q['leg']=math.dist([c(r,x)[k] for x in('bx','by','bz')],[c(r,x)[k] for x in('px','py','pz')])*100   # from where the feet press to the body's middle at the deepest lean, cm
    q['bank']=(sg*r.bank[i:L]).max(); q['force']=np.percentile(sg*r.force[i:L],97); q['roll']=(sg*r.roll[i:L]).max(); q['rail']=(sg*r.rail[i:L]).max(); q['copmax']=np.percentile(sg*r.cop[i:L],95); q['res']=r.res[i:min(len(r.t),i+int(span*60))].min(); q['loadmax']=np.percentile(r.load[i:L],97)
    red=np.nonzero(r.res[i:]<.3)[0]; q['warn']=None if r.fell is None or not len(red) else r.fell-r.t[i+last_run(r.res[i:]<.3)]
    return q
def last_run(m):
    """where the last unbroken run of True begins"""
    k=len(m)-1
    while k>0 and m[k-1]: k-=1
    return k
def speedbin(v): v*=3.6; return 'under 32' if v<32 else '32-40' if v<=40 else 'over 40'
def turnbar(r):
    """the bar as `TurnForce.bar` shows it, worked out from a ride's rows: for rides stored before the bar stayed on while the surfer comes up out of the turn"""
    today=np.clip(r.res,0,1); x=np.abs(r.bank)/np.degrees(np.arctan(np.maximum(1,c(r,'through'))**2/(G*4.5))); lean=np.where(x<.8,1-.7*x/.8,np.clip(.3*(1-x)/.2,0,1))
    asks=c(r,'asks'); on=(asks>0)|(np.abs(c(r,'ask'))>=.5); out=np.empty(len(today)); over=9.0; mix=0.0; asked=0.0
    for k in range(len(today)):
        over=0 if on[k] else over+1/60; mix+=((1 if over<1.5 else 0)-mix)*(1-math.exp(-1/60/.15)); asked=min(asks[k],asked+1/60/.1)
        out[k]=today[k]+(min(lean[k],max(0,1-.7*asked))-today[k])*mix
    return out
