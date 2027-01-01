"""Hands that see the wave (README, "A hand that sees the wave"): rides the rule of `eyes.ts` from many starts over `top.ts` workers (do: 'sees'), counts what the surfer is as the button goes down, and looks for a better rule on the searched waves.
usage: seer.py <out.json> <generations> <job.json...>   the search: BEGIN = a rule (json file), STANCE = Crouch | Low | Mid, ERR = 0 | 1, PER = starts a tape a generation, LAM, SIGMA."""
import json,math,os,sys,time
import numpy as np
NAMES=['begin','full','hold','more','damp','lo','hi','aim','turn','comes']
FIRST=dict(begin=0.,full=1.,hold=.4,more=.15,damp=.03,lo=.1,hi=.8,aim=-24.,turn=24.,comes=4.5)
WIDE=dict(begin=.08,full=.12,hold=.1,more=.12,damp=.03,lo=.08,hi=.12,aim=3.,turn=5.,comes=.5)
STANCES=dict(Crouch=dict(l2=1,r2=0),Low=dict(l2=0,r2=1),Mid=dict(l2=0,r2=0))
LIMIT=dict(begin=(0,1),full=(.4,1.8),hold=(0,1),more=(0,.8),damp=(0,.2),lo=(0,.6),hi=(.3,1),aim=(-40,-10),turn=(5,45),comes=(2.5,7))
def right(k): return bool(k) and -30<k[2]<=-18 and 12<=k[3]<=36 and k[6]>=45 and k[4]>=4.2
def right2(k): return right(k) and k[1]<5.2
def rule(x,stance): r={n:float(min(max(v,LIMIT[n][0]),LIMIT[n][1])) for n,v in zip(NAMES,x)}; return dict(r,**STANCES[stance])
def errors(rng,on=1): return dict(late=.2,over=.2,aim=round(float(rng.normal(0,4)),2),at=round(float(rng.normal(0,.08)),3),hold=round(float(rng.normal(0,.05)),3)) if on else dict(late=0.,over=0.,aim=0.,at=0.)
def tapes(files):
    out=[]
    for f in files:
        J=json.load(open(f))
        for k,t in enumerate(J['tapes']): out.append(dict(desk=J['desk'],tape=k,wave=f"{J['name']}-{t['wave']}",own='/seas/' in t['dir'],starts=[s['name'] for s in t['starts']]))
    return out
def ride(asks,trace=False,chunk=60,more=False,again=False):
    """asks: [(tape, rule, start, errors)]; what came of each, in the same order."""
    out=[None]*len(asks); by={}; sent=[]
    for i,(t,*_) in enumerate(asks): by.setdefault((t['desk'],t['tape']),[]).append(i)
    for (d,k),idx in by.items():
        for p in range(0,len(idx),chunk):
            part=idx[p:p+chunk]; hands=[]; at={}; rides=[]
            for i in part:
                _,h,s,e=asks[i]; q=json.dumps(h)
                if q not in at: at[q]=len(hands); hands.append(h)
                rides.append(dict(start=s,hand=at[q],errors=e))
            n=max([int(f.split('-')[1].split('.')[0]) for f in os.listdir(d) if f.startswith(('ask-','tell-','work-'))],default=-1)+1
            json.dump(dict(tape=k,hands=hands,rides=rides,trace=trace,more=more,again=again),open(d+'/tmp-m','w')); os.rename(d+'/tmp-m',f'{d}/ask-{n}.json'); sent.append((d,n,part))
    for d,n,part in sent:
        p=f'{d}/tell-{n}.json'; t=time.time()
        while not os.path.exists(p):
            if time.time()-t>7200: raise SystemExit('nobody answers '+p)
            time.sleep(.1)
        for i,v in zip(part,json.load(open(p))['v']): out[i]=v
        os.remove(p); [os.remove(d+'/'+f) for f in os.listdir(d) if f.startswith(f'work-{n}-')]
    return out
def price(o):
    """How far a ride is from a right state by rule 2: nothing for its middle, about 1 at its edge, 6 and more for a ride that never comes to the wave's press."""
    if o.get('lost') or not o.get('stood'): return None
    k=o.get('key')
    if not k: return 8. if o['fell'] is not None else 7.
    q=(k[2]+24)/6,(k[3]-24)/12; off=math.sqrt(min(9,q[0]**2)+min(6,q[1]**2))+.5*min(4,max(0,45-k[6])/5)+min(3,max(0,4.4-k[4])/.4)+min(3,max(0,k[1]-5.)/.6)
    return min(6.,off)-2.*right(k)-2.*right2(k)
def tell(v):
    n=[o for o in v if not o.get('lost')]; k=[o['key'] for o in n if o.get('key')]; return dict(of=len(v),stood=sum(bool(o.get('stood')) for o in n),wall=sum(bool(o.get('key')) and o['wall']>=45 for o in n),fell=sum(o.get('fell') is not None and not o.get('key') for o in n),key=len(k),right=sum(right(x) for x in k),right2=sum(right2(x) for x in k))
if __name__=='__main__':
    OUT,GENS=sys.argv[1],int(sys.argv[2]); TP=tapes(sys.argv[3:]); E=os.environ; ST=E.get('STANCE','Crouch'); ERR=int(E.get('ERR','1')); PER=int(E.get('PER','2')); LAM=int(E.get('LAM','14')); rng=np.random.default_rng(int(E.get('SEED','1')))
    b=json.load(open(E['BEGIN'])) if E.get('BEGIN') else FIRST; m=np.array([b[n] for n in NAMES],float); W=np.array([WIDE[n] for n in NAMES]); n=len(m); sig=float(E.get('SIGMA','.7')); C=np.eye(n); pc=np.zeros(n); ps=np.zeros(n); mu=LAM//2; w=np.log(LAM/2+.5)-np.log(np.arange(1,mu+1)); w/=w.sum(); me=1/(w**2).sum(); cc=(4+me/n)/(n+4+2*me/n); cs=(me+2)/(n+me+5); c1=2/((n+1.3)**2+me); cm=min(1-c1,2*(me-2+1/me)/((n+2)**2+me)); da=1+2*max(0,math.sqrt((me-1)/(n+1))-1)+cs; chi=math.sqrt(n)*(1-1/(4*n)+1/(21*n*n)); road=[]
    for g in range(GENS):
        t0=time.time(); B=np.linalg.cholesky(C); z=rng.normal(size=(LAM,n)); y=z@B.T; xs=m+sig*W*y; xs[0]=m if g==0 else xs[0]; y[0]=(xs[0]-m)/(sig*W); S=[(t,str(s),errors(rng,ERR)) for t in TP for s in rng.choice(t['starts'],PER if t['own'] else 3*PER,replace=False)]; v=ride([(t,rule(x,ST),s,e) for x in xs for t,s,e in S]); K=len(S); own=[v[i*K:(i+1)*K] for i in range(LAM)]; c=[]
        for x,o in zip(xs,own): p=[price(a) for a in o]; p=[a for a in p if a is not None]; over=sum(max(0,LIMIT[q][0]-a,a-LIMIT[q][1])/WIDE[q] for q,a in zip(NAMES,x)); c.append(float(np.mean(p))+.1*over)
        o=np.argsort(c)[:mu]; s=(w[:,None]*y[o]).sum(0); m=m+sig*W*s; ps=(1-cs)*ps+math.sqrt(cs*(2-cs)*me)*np.linalg.solve(B,s); h=np.linalg.norm(ps)/math.sqrt(1-(1-cs)**(2*(g+1)))/chi<1.4+2/(n+1); pc=(1-cc)*pc+h*math.sqrt(cc*(2-cc)*me)*s; C=(1-c1-cm)*C+c1*(np.outer(pc,pc)+(1-h)*cc*(2-cc)*C)+cm*(w[:,None,None]*np.einsum('ij,ik->ijk',y[o],y[o])).sum(0); sig*=math.exp(min(.6,cs/da*(np.linalg.norm(ps)/chi-1)))
        road.append(dict(g=g+1,sigma=round(sig,3),cost=round(float(np.mean(c)),3),least=round(min(c),3),all=tell(v),seconds=round(time.time()-t0))); json.dump(dict(stance=ST,err=ERR,rule={q:round(float(min(max(a,LIMIT[q][0]),LIMIT[q][1])),4) for q,a in zip(NAMES,m)},road=road),open(OUT,'w')); print(road[-1],flush=True)
