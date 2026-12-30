# clock.py <folder> <run,run,...> [window s] : of each fall, when the misread roll asks the ankles for a quarter of what the soles carry, and when the balance's reserve (and the capture point's own margin) goes under .3 for good
import json,sys,os,numpy as np,collections
np.seterr(all='ignore'); R=sys.argv[1].rstrip('/')+'/'; W=float(sys.argv[3]) if len(sys.argv)>3 else 2.0; D=np.pi/180; BAR=float(os.environ.get('BAR','.25')); LOAD=float(os.environ.get('LOAD','.35')); LOW=.3
def wrap(a): return (a+np.pi)%(2*np.pi)-np.pi
def rides(run):
    L=[json.loads(l) for l in open(R+run+'.jsonl') if l.strip()]; cols=next(d['columns'] for d in L if d.get('columns')); c={k:i for i,k in enumerate(cols)}
    m=np.memmap(R+run+'.f32',dtype=np.float32,mode='r').reshape(-1,len(cols))
    for d in L:
        if d.get('kind')=='ride' and d.get('count'): yield d,np.asarray(m[d['at']:d['at']+d['count']],float),c
def reading(x,c):
    q=[x[:,c[k]] for k in('qx','qy','qz','qw')]; fy=2*(q[1]*q[2]-q[3]*q[0]); sy=2*(q[0]*q[1]+q[3]*q[2]); uy=1-2*(q[0]**2+q[2]**2)
    cp=np.sqrt(np.clip(1-fy**2,1e-9,1)); true=np.arctan2(sy,uy); read=np.arctan2(np.sin(true),np.cos(true)*cp)
    return np.degrees(np.arcsin(np.clip(fy,-1,1))),true,read
def lastlow(v,t,e,gap=.1):
    low=v[:e]<LOW
    if not low[-3:].any(): return None
    i=e-1
    while i>=0 and not low[i]: i-=1
    start=i; hi=None
    while i>=0:
        if low[i]: start=i; hi=None
        else:
            hi=t[i] if hi is None else hi
            if hi-t[i]>gap: break
        i-=1
    return start
if __name__=='__main__':
    out=[]; chk=0
    for run in sys.argv[2].split(','):
        for d,x,c in rides(run):
            t=x[:,c['t']]; f=d.get('fell')
            if f is None: continue
            e=min(len(t),int(np.searchsorted(t,f-1e-6)))
            if e<10: continue
            nose,true,read=reading(x,c)
            # the stored column `roll` is the shipped reading: + the board's left; compare sizes
            chk=max(chk,float(np.nanmax(np.abs(np.abs(read[:e]/D)-np.abs(x[:e,c['roll']])))))
            err=wrap(read-true); ld=x[:,c['load']]; s=800*np.abs(err)/(.13*np.maximum(ld,.2)*716); ok=(ld>LOAD)
            res=np.fmax(0,np.nanmin(np.stack([x[:,c['reserve']],x[:,c['margin']],1-x[:,c['grip']],1-x[:,c['knee']]]),axis=0)) if os.environ.get('REPAIR','1')=='1' else x[:,c['reserve']]; mar=x[:,c['margin']]; w0=int(np.searchsorted(t,t[e-1]-W)); hit=np.where((s[w0:e]>BAR)&ok[w0:e])[0]
            te=t[w0+hit[0]] if len(hit) else None; r=lastlow(res,t,e); m=lastlow(mar,t,e); at=lambda i:None if i is None else float(t[i])
            i=r if r is not None else e-1; b=max(0,int(np.searchsorted(t,t[i]-.3)))
            out.append(dict(run=run,wave=d['wave'],arm=d['arm'],name=d['name'],fell=f,cause=d['cause'],test=d['test'],te=te,tr=at(r),tm=at(m),tf=float(t[e-1]),share_at=float(np.max(np.where(ok,s,0)[b:i+1])),nose_at=float(nose[i]),peak=float(np.max(np.where(ok,s,0)[w0:e])),peaknose=float(nose[w0:e].max()),errpk=float(np.max(np.abs(err[w0:e]))/D)))
    print(f'check: shipped reading rebuilt from the attitude against the stored column, largest difference {chk:.4f} deg | falls {len(out)} | window {W} s, bar {BAR}, load over {LOAD}')
    def line(name,v,key):
        n=len(v); A=[r for r in v if r['te'] is not None and r[key] is not None and r['te']<r[key]-1e-6]; S=[r for r in v if r['te'] is not None and (r[key] is None or r['te']>=r[key]-1e-6)]; Z=[r for r in v if r['te'] is None]
        lead=[r[key]-r['te'] for r in A]; md=lambda q:float(np.median(q)) if len(q) else float('nan')
        print(f"  {name:34s} falls {n:3d} | error first {len(A):3d} ({100*len(A)/max(1,n):3.0f} %, lead {md(lead):.2f} s) | after {len(S):3d} ({100*len(S)/max(1,n):3.0f} %) | never {len(Z):3d} ({100*len(Z)/max(1,n):3.0f} %)")
    G=lambda f:sorted({f(r) for r in out},key=str)
    for key,label in(('tr','reserve under .3'),('tm','capture point margin under .3')):
        print(label)
        for a in G(lambda r:r['arm']):
            V=[r for r in out if r['arm']==a]; line(a,V,key)
            for run in G(lambda r:r['run']): line(f'   {a} {run}',[r for r in V if r['run']==run],key)
    for a in G(lambda r:r['arm']):
        V=[r for r in out if r['arm']==a]; md=lambda q:float(np.median(q)) if len(q) else float('nan')
        print(a,'by test',collections.Counter(r['test'] for r in V),'| reserve red before the fall %.2f s, margin %.2f s | nose as the reserve goes red %.0f | biggest share in the .3 s up to it %.2f, over .25 in %d of %d | nose highest in the window %.0f, error %.1f'%(md([r['tf']-r['tr'] for r in V if r['tr'] is not None]),md([r['tf']-r['tm'] for r in V if r['tm'] is not None]),md([r['nose_at'] for r in V]),md([r['share_at'] for r in V]),sum(r['share_at']>.25 for r in V),len(V),md([r['peaknose'] for r in V]),md([r['errpk'] for r in V])))
