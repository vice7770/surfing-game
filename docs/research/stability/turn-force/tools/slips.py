# slips.py <run> … : does the light board slip under the surfer, and what does that do to the look ahead of turnForce.ts (section 21)?
# slip = what the board has lost against surfer and board together, m/s, each speed followed over 0.2 s. First line: how large it gets with the stick out. Then the speed foretold for half a second on against the speed that came,
# in the steps in which the board slows hard (over 0.84 m/s under the speed followed): as before, and with the slip left out (SLIPS, SLIPS_EASE); and how many rides are asked for another lean by over half a degree
import json,os,sys,numpy as np
B=os.environ['TF']+'/runs/'; SLIPS,EASE=float(os.environ.get('SLIPS',.4)),float(os.environ.get('EASE',.1)); K=1-np.exp(-1/12); BOARD,SURFER=3.2,73.
def lag(v):
    f=v[0]; o=[]
    for q in v: f+=(q-f)*K; o.append(q-f)
    return np.array(o)
deepest=lambda v:np.degrees(np.arctan(np.maximum(1,v)**2/(9.81*4.5)))
for run in sys.argv[1:]:
    L=[json.loads(l) for l in open(B+run+'.jsonl') if l.strip()]; C=next(d['columns'] for d in L if 'columns' in d); c={k:i for i,k in enumerate(C)}; m=np.memmap(B+run+'.f32',dtype=np.float32,mode='r'); m=m[:len(m)//len(C)*len(C)].reshape(-1,len(C)); S=[]; E=[]; n=other=0
    for d in L:
        if d.get('kind')!='ride' or d['count']<60: continue
        x=np.array(m[d['at']:d['at']+d['count']],float); g=lambda k:x[:,c[k]]; t=g('t')-g('t')[0]
        nx,nz=2*(g('qx')*g('qz')+g('qw')*g('qy')),1-2*(g('qx')**2+g('qy')**2); l=np.hypot(nx,nz); nx,nz=nx/l,nz/l; flow=g('flowx')*nx+g('flowz')*nz
        v=g('vx')*nx+g('vz')*nz-flow; body=np.gradient(g('bx'),1/60)*nx+np.gradient(g('bz'),1/60)*nz-flow; body[:2]=body[2]
        a=lag(v); s=lag((BOARD*v+SURFER*body)/(BOARD+SURFER))-a; on=(np.abs(g('stick'))>.05)&(t<(d['fell'] or 1e9)-.1)
        if not on.any(): continue
        n+=1; w=0; h=[]
        for z in np.clip((s-SLIPS)/EASE,0,1): w=max(w*(1-K),z); h.append(w)
        old=np.minimum(0,a); new=old*(1-np.array(h)); other+=np.abs(deepest(v+2.5*new)-deepest(v+2.5*old))[on].max()>.5; S+=list(s[on])
        i=np.nonzero(on[:-30]&(t[:-30]+.5<(d['fell'] or 1e9)-.1)&(old[:-30]<-.84))[0]; E+=[(2.5*old[j]-min(0,v[j+30]-v[j]),2.5*new[j]-min(0,v[j+30]-v[j])) for j in i]
    E=np.array(E).reshape(-1,2); r=lambda e:'%+.2f, rms %.2f'%(e.mean(),np.sqrt((e**2).mean())) if len(e) else '-'
    print(run,n,'rides; slip 50/95/99 %%: %.2f %.2f %.2f m/s | foretold less came, m/s, %d hard steps: before %s; with the slip left out %s | rides asked for another lean %d'%(*np.percentile(S,[50,95,99]),len(E),r(E[:,0]),r(E[:,1]),other))
