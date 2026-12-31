"""The search for a turn that holds (README, "The turn that holds"): separate-spread CMA (Ros and Hansen 2008, from cma.ts's formulas) over the 80 numbers of `hold.ts`, each candidate paid for the same new misses, the rides ridden by any number of `top.ts` workers (do: 'hold') over the folder `desk`.
usage: holds.py <config.json>   { desk, out (without ending), found, rule, closing (m/s), pool (training starts), check (starts of the check set), keep (starts of the held-out set), generations, stop_at (the gate), random, begin (80 numbers or absent), sigma }
Writes `<out>.jsonl` (a line a generation), `<out>.json` (where it stands, to go on from) and ends with the gate's count or the held-out one."""
import json,math,os,sys,time
import numpy as np
C=json.load(open(sys.argv[1])); DESK,OUT=C['desk'],C['out']; LAM,RIDES,CAP=C.get('lambda',20),C.get('rides',13),C.get('cap',8.); N=80
SPREAD=np.array([.6,.6]+[.35]*18+[.12]*60)*C.get('sigma',1.)
def draw(rng,starts,n,hand=3):
    """The running sea's misses and a hand's: another start, the crest 0.02 to 0.05 s sooner, 12 to 38 cm away in all, 0.15 to 0.35 m/s faster or slower some way, button and throw up to 0.05 s off, each by itself."""
    out=[]
    for _ in range(n):
        dz=C['closing']*rng.uniform(.02,.05); r=rng.uniform(.12,.38); dx=rng.choice([-1,1])*math.sqrt(max(0,r*r-dz*dz)); s=starts[int(rng.integers(len(starts)))]; v=rng.uniform(.15,.35); a=rng.uniform(0,2*math.pi)
        out.append(dict(s=s,miss=dict(eb=int(rng.integers(-hand,hand+1)),et=int(rng.integers(-hand,hand+1)),dx=round(float(dx),3),dz=round(float(dz),3),vx=round(float(v*math.cos(a)),3),vz=round(float(v*math.sin(a)),3))))
    return out
def next_ask():
    k=[int(f.split('-')[1].split('.')[0]) for f in os.listdir(DESK) if f.startswith(('ask-','tell-','work-'))]; return max(k,default=-1)+1
def ride(jobs,found=None,rule=None,chunk=C.get('chunk',52)):
    """jobs: [(y or None, ride)]; the verdicts in the same order."""
    asked=[]; g=next_ask()
    for i in range(0,len(jobs),chunk):
        rides=[{**q,**({} if y is None else dict(y=[round(float(v),5) for v in y]))} for y,q in jobs[i:i+chunk]]; json.dump(dict(found=found or C['found'],rule=rule or C['rule'],rides=rides),open(DESK+'/tmp-m','w')); os.rename(DESK+'/tmp-m',f'{DESK}/ask-{g}.json'); asked.append(g); g+=1
    out=[]; t=time.time()
    for g in asked:
        p=f'{DESK}/tell-{g}.json'; t=time.time()
        while not os.path.exists(p):
            if time.time()-t>C.get('patience',5400): raise SystemExit(f'nobody answers {g}')
            time.sleep(.1)
        out+=json.load(open(p))['v']; os.remove(p)
        for f in os.listdir(DESK):
            if f.startswith(f'work-{g}-'): os.remove(DESK+'/'+f)
    return out
W=lambda v,k:sum(1 for d in v if d.get(k))
def price(v):
    c=np.sort([min(CAP,d['cost']) for d in v]); third=max(1,len(c)//3); return .7*c.mean()+.3*c[-third:].mean()-1.*W(v,'whole')/len(v)-2.*W(v,'good')/len(v)
def tell(v): return dict(of=len(v),whole=W(v,'whole'),good=W(v,'good'),passes=W(v,'pass'),cost=round(float(np.mean([min(CAP,d['cost']) for d in v])),3),nose=round(float(np.median([d['nose'] for d in v if d.get('whole')])),1) if W(v,'whole') else None,high=round(float(np.median([d['high'] for d in v if d.get('whole')])),2) if W(v,'whole') else None)
def say(o): open(OUT+'.jsonl','a').write(json.dumps(o)+'\n')
if __name__=='__main__':
    rng=np.random.default_rng(C.get('random',1)); CHECK=draw(np.random.default_rng(77),C['check'],40); state=OUT+'.json'; n=N
    mu=LAM//2; w=np.log(LAM/2+.5)-np.log(np.arange(1,mu+1)); w/=w.sum(); me=1/(w**2).sum(); cc=(4+me/n)/(n+4+2*me/n); cs=(me+2)/(n+me+5); c1=2/((n+1.3)**2+me); cmu=min(1-c1,2*(me-2+1/me)/((n+2)**2+me)); c1=min(.5,c1*(n+2)/3); cmu=min(1-c1,cmu*(n+2)/3); damps=1+2*max(0,math.sqrt((me-1)/(n+1))-1)+cs; chi=math.sqrt(n)*(1-1/(4*n)+1/(21*n*n))
    if os.path.exists(state): S=json.load(open(state)); m,pc,ps,D=[np.array(S[k]) for k in('mean','pc','ps','D')]; sig,g0,best=S['sigma'],S['g'],S['best']; rng=np.random.default_rng(C.get('random',1)*1000+g0)
    else: m=np.array(C.get('begin') or [0.]*n,float); pc=np.zeros(n); ps=np.zeros(n); D=np.ones(n); sig,g0,best=1.,0,None
    for g in range(g0,C['generations']):
        t=time.time(); miss=draw(rng,C['pool'],RIDES); z=rng.normal(0,1,(LAM,n))*np.sqrt(D); 
        if g==0: z[0]=0
        xs=m+sig*SPREAD*z; v=ride([(x,q) for x in xs for q in miss]); own=[v[i*RIDES:(i+1)*RIDES] for i in range(LAM)]; cost=np.array([price(o) for o in own])
        order=np.argsort(cost)[:mu]; y=(w[:,None]*z[order]).sum(0); m=m+sig*SPREAD*y; ps=(1-cs)*ps+math.sqrt(cs*(2-cs)*me)*y/np.sqrt(D); L=float(np.linalg.norm(ps)); h=1. if L/math.sqrt(1-(1-cs)**(2*(g+1)))/chi<1.4+2/(n+1) else 0.
        pc=(1-cc)*pc+h*math.sqrt(cc*(2-cc)*me)*y; D=(1-c1-cmu)*D+c1*(pc**2+(1-h)*cc*(2-cc)*D)+cmu*(w[:,None]*z[order]**2).sum(0); sig*=math.exp(min(.6,(cs/damps)*(L/chi-1)))
        line=dict(g=g,sigma=round(sig,3),all=tell(v),best=tell(own[int(order[0])]),seconds=round(time.time()-t))
        if g==0: line['begin']=tell(own[0])
        if (g+1)%10==0 or g+1==C['generations']:
            c=ride([(m,q) for q in CHECK]); line['check']=tell(c); line['price']=round(price(c),3)
            if best is None or price(c)<best['price']: best=dict(price=price(c),g=g+1,y=[round(float(q),5) for q in m],check=tell(c))
        say(line); json.dump(dict(mean=m.tolist(),pc=pc.tolist(),ps=ps.tolist(),D=D.tolist(),sigma=sig,g=g+1,best=best),open(state+'.tmp','w')); os.replace(state+'.tmp',state)
        if g+1==C.get('stop_at'):
            new=ride([(m,q) for q in draw(np.random.default_rng(4040),C['pool']+C['check'],40)]); print(f"{C['found']} after {g+1} generations: 13 new close rides",tell(new[:13]),'| 40',tell(new),'| the check set by tens',best['check'],flush=True); say(dict(gate=tell(new[:13]),forty=tell(new)))
            if W(new[:13],'whole')<7: break
    if C.get('last'):
        keep=draw(np.random.default_rng(9090),C['keep'],40); a=ride([(best['y'],q) for q in keep]); b=ride([(None,q) for q in keep]); o=ride([(None,q) for q in keep],rule=dict(button='clock',throw='gap')); print('40 held out: searched',tell(a),'| as found, the same rule',tell(b),'| as found by the clock',tell(o)); say(dict(held=tell(a),found=tell(b),clock=tell(o),rides=a))
