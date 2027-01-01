"""One body for many low turns (README, "One body for many low turns"): `holds.py`'s search over the numbers of `skill.ts`, each generation paid on low turns drawn anew from the pool, ridden by any number of `top.ts` workers (do: 'skill'), one sea each, over a folder a sea.
usage: skills.py <config.json>   { desks: { sea: folder }, lows: file { name: { wave, closing, wall, through, heap } }, out (without ending), plan: file, begin (numbers or absent), heap, looks, gate (names of the heaps), generations, stop_at, random, lambda, rides, sigma }
Writes `<out>.jsonl` (a line a generation) and `<out>.json` (where it stands, to go on from); at `stop_at` the gate's count, and it ends there if the gate says no."""
import json,math,os,sys,threading,time
import numpy as np
C=json.load(open(sys.argv[1])); CAP=C.get('cap',16.); LOWS=json.load(open(C['lows'])); FE,PA=C.get('feels',9),7; BU=2+FE; GA=BU+3*PA; N=GA+2*PA*FE+2
SPREAD=np.array([.6,.6]+[.3]*FE+[.35]*(3*PA)+[.12]*(2*PA*FE)+[.5,.5])*C.get('spread',1.)
sea=lambda n:n.split('-')[0]; wave=lambda n:int(n.split('|')[0].split('-')[1]); heap=lambda h:[n for n,d in LOWS.items() if d.get('heap')==h]
def miss(rng,low):
    """The running sea's misses: the crest 0.02 to 0.05 s sooner or later, 12 to 38 cm away in all, 0.15 to 0.35 m/s faster or slower some way."""
    dz=rng.choice([-1,1])*max(1.,LOWS[low]['closing'])*rng.uniform(.02,.05); r=rng.uniform(.12,.38); dx=rng.choice([-1,1])*math.sqrt(max(0,r*r-dz*dz)); v=rng.uniform(.15,.35); a=rng.uniform(0,2*math.pi)
    return dict(dx=round(float(dx),3),dz=round(float(dz),3),vx=round(float(v*math.cos(a)),3),vz=round(float(v*math.sin(a)),3))
def hand(rng): return dict(off=round(float(rng.uniform(-.15,.05)),3),gap=round(float(rng.uniform(.25,.5)),3))
def draw(rng,names,n,even=True):
    """n low turns, as many of each sea as goes (`even`), none twice as long as there are enough, each with a hand and a miss of its own."""
    seas=sorted({sea(x) for x in names}) if even else ['']; out=[]; by={s:list(rng.permutation([x for x in names if sea(x)==s or not even])) for s in seas}; full={s:list(v) for s,v in by.items()}
    k=int(rng.integers(len(seas)))
    while len(out)<n:
        s=seas[k%len(seas)]; k+=1
        if not by[s]: by[s]=list(rng.permutation(full[s]))
        low=str(by[s].pop()); out.append(dict(low=low,hand=hand(rng),miss=miss(rng,low)))
    return out
IN,NEAR=(-42.,-14.),(-50.,-5.)
def where(low):
    """How the board points as the crest is 4.5 m behind, below the crest's line: 'in' 14 to 42 deg, 'near' 5 to 14 or 42 to 50, 'out' the rest."""
    a=LOWS[low]['above']; return 'in' if IN[0]<=a<IN[1] else 'near' if NEAR[0]<=a<NEAR[1] else 'out'
def drawn(rng,names,n):
    """A generation's low turns: two thirds point 14 to 42 deg below the crest's line, one third elsewhere (`where`; the coordinator, 31 December)."""
    if C.get('blind'): return draw(rng,names,n)
    k=round(n*2/3); return draw(rng,[x for x in names if where(x)=='in'],k)+draw(rng,[x for x in names if where(x)!='in'],n-k)
def apart(rides,v): return {w:[sum(1 for q in rides if where(q['low'])==w)]+[sum(1 for q,d in zip(rides,v) if where(q['low'])==w and (real(d) if k=='real' else d.get(k))) for k in('whole','real','good')] for w in('in','near','out')}
def next_ask(d): k=[int(f.split('-')[1].split('.')[0]) for f in os.listdir(d) if f.startswith(('ask-','tell-','work-'))]; return max(k,default=-1)+1
LOCK=threading.Lock(); NEXT={}
def ride(jobs,plan,track=False,chunk=None,moves=None,clock=False,more=None):
    """jobs: [(numbers or None, ride)]; the verdicts in the same order. One ask holds rides of one wave. `moves`: a set of movements, of which a ride with `choose` takes the one that feels nearest. `more`: what else the ask holds (the nets of `practice.py`)."""
    chunk=chunk or C.get('chunk',44); out=[None]*len(jobs); asked=[]; ways={}
    for i,(y,q) in enumerate(jobs): ways.setdefault((sea(q['low']),wave(q['low'])),[]).append(i)
    LOCK.acquire(); n={s:max(next_ask(d),NEXT.get(s,0)) for s,d in C['desks'].items()}
    for (s,w),idx in sorted(ways.items(),key=lambda kv:-len(kv[1])):
        parts=max(1,math.ceil(len(idx)/chunk))
        for p in range(parts):
            part=idx[p::parts]; ys=[]; keys={}; rides=[]
            for i in part:
                y,q=jobs[i]; o=dict(q)
                if y is not None:
                    if id(y) not in keys: keys[id(y)]=len(ys); ys.append([round(float(v),5) for v in y])
                    o['y']=keys[id(y)]
                rides.append(o)
            d=C['desks'][s]; json.dump(dict(wave=w,plan=plan,ys=ys,rides=rides,track=track,**(dict(set=moves) if moves else {}),**(dict(clock=True) if clock else {}),**(more or {})),open(d+'/tmp-m','w')); os.rename(d+'/tmp-m',f'{d}/ask-{n[s]}.json'); asked.append((d,n[s],part)); n[s]+=1
    NEXT.update(n); LOCK.release()
    for d,g,part in asked:
        p=f'{d}/tell-{g}.json'; t=time.time()
        while not os.path.exists(p):
            if time.time()-t>C.get('patience',21600): raise SystemExit(f'nobody answers {p}')
            time.sleep(.1)
        for i,v in zip(part,json.load(open(p))['v']): out[i]=v
        os.remove(p)
        for f in os.listdir(d):
            if f.startswith(f'work-{g}-'): os.remove(d+'/'+f)
    return out
def real(d):
    """A whole turn that is a top turn: the nose 20 deg or more at half the height or more (the coordinator, 31 December)."""
    return bool(d.get('whole')) and d['nose']>=20 and d['high']>=.5
W=lambda v,k:sum(1 for d in v if (real(d) if k=='real' else d.get(k)))
FLAT=C.get('flat',8.6)
def paid(d):
    """What a ride costs the search: a whole turn from a nose under 20 deg no less than FLAT, the middle cost of the rides that rose to 30 at half the height and did not finish, and the more the flatter."""
    c=d['cost']; return min(CAP,max(c,FLAT+(20-d['nose'])/8) if d.get('whole') and d['nose']<20 else c)
def price(v): c=np.sort([paid(d) for d in v]); third=max(1,len(c)//3); return float(.7*c.mean()+.3*c[-third:].mean()-CAP/8*(W(v,'real')+2.*W(v,'good'))/len(v))
def tell(v):
    w=[d for d in v if d.get('whole')]; return dict(of=len(v),whole=len(w),real=W(v,'real'),good=W(v,'good'),passes=W(v,'pass'),cost=round(float(np.mean([min(CAP,d['cost']) for d in v])),3),nose=round(float(np.median([d['nose'] for d in w])),1) if w else None,high=round(float(np.median([d['high'] for d in w])),2) if w else None)
def say(o): open(C['out']+'.jsonl','a').write(json.dumps(o)+'\n')
def wider(y):
    """130 numbers (7 feels) as 160 (9), the new answers at nothing."""
    y=np.array(y,float); z=np.zeros(N); a=2+7+3*PA; z[:2]=y[:2]; z[2:9]=y[2:9]; z[BU:GA]=y[9:a]; z[-2:]=y[-2:]
    for k in range(2*PA): z[GA+k*FE:GA+k*FE+7]=y[a+k*7:a+k*7+7]
    return z
def old(y80):
    """`hold.ts`'s 80 numbers as `skill.ts`'s."""
    y=np.zeros(N); y[:2]=y80[:2]; y[BU:BU+18]=y80[2:20]
    for a in(0,1):
        for m in range(6): y[GA+a*PA*FE+m*FE:GA+a*PA*FE+m*FE+5]=y80[20+a*30+m*5:20+a*30+m*5+5]
    return y
if __name__=='__main__':
    P=json.load(open(C['plan'])); LAM,RIDES=C.get('lambda',22),C.get('rides',24); rng=np.random.default_rng(C.get('random',1)); LOOK=draw(np.random.default_rng(77),heap(C['looks']),40); state=C['out']+'.json'; n=N
    mu=LAM//2; w=np.log(LAM/2+.5)-np.log(np.arange(1,mu+1)); w/=w.sum(); me=1/(w**2).sum(); cc=(4+me/n)/(n+4+2*me/n); cs=(me+2)/(n+me+5); c1=2/((n+1.3)**2+me); cmu=min(1-c1,2*(me-2+1/me)/((n+2)**2+me)); c1=min(.5,c1*(n+2)/3); cmu=min(1-c1,cmu*(n+2)/3); damps=1+2*max(0,math.sqrt((me-1)/(n+1))-1)+cs; chi=math.sqrt(n)*(1-1/(4*n)+1/(21*n*n))
    if os.path.exists(state): S=json.load(open(state)); m,pc,ps,D=[np.array(S[k]) for k in('mean','pc','ps','D')]; sig,g0,best=S['sigma'],S['g'],S['best']; rng=np.random.default_rng(C.get('random',1)*1000+g0)
    else: m=np.array(C.get('begin') or [0.]*n,float); pc=np.zeros(n); ps=np.zeros(n); D=np.ones(n); sig,g0,best=C.get('sigma',1.),0,None
    pool=heap(C['heap'])
    for g in range(g0,C['generations']):
        t=time.time(); rides=drawn(rng,pool,RIDES); z=rng.normal(0,1,(LAM,n))*np.sqrt(D)
        if g==0: z[0]=0
        xs=m+sig*SPREAD*z; rows=[np.round(x,5) for x in xs]; v=ride([(x,q) for x in rows for q in rides],P); own=[v[i*RIDES:(i+1)*RIDES] for i in range(LAM)]; cost=np.array([price(o) for o in own])
        order=np.argsort(cost)[:mu]; y=(w[:,None]*z[order]).sum(0); m=m+sig*SPREAD*y; ps=(1-cs)*ps+math.sqrt(cs*(2-cs)*me)*y/np.sqrt(D); L=float(np.linalg.norm(ps)); h=1. if L/math.sqrt(1-(1-cs)**(2*(g+1)))/chi<1.4+2/(n+1) else 0.
        pc=(1-cc)*pc+h*math.sqrt(cc*(2-cc)*me)*y; D=(1-c1-cmu)*D+c1*(pc**2+(1-h)*cc*(2-cc)*D)+cmu*(w[:,None]*z[order]**2).sum(0); sig*=math.exp(min(.6,(cs/damps)*(L/chi-1)))
        line=dict(g=g+1,sigma=round(sig,3),all=tell(v),best=tell(own[int(order[0])]),turned=sum(any(own[i][k].get('whole') for i in range(LAM)) for k in range(RIDES)),seconds=round(time.time()-t))
        if g==0: line['begin']=tell(own[0])
        if (g+1)%10==0 or g+1==C['generations']:
            c=ride([(m,q) for q in LOOK],P); line['look']=tell(c); line['apart']=apart(LOOK,c); line['price']=round(price(c),3)
            if best is None or price(c)<best['price']: best=dict(price=price(c),g=g+1,y=[round(float(q),5) for q in m],look=tell(c))
        say(line); json.dump(dict(mean=m.tolist(),pc=pc.tolist(),ps=ps.tolist(),D=D.tolist(),sigma=sig,g=g+1,best=best),open(state+'.tmp','w')); os.replace(state+'.tmp',state)
        if g+1==C.get('stop_at'):
            qs=draw(np.random.default_rng(4040),heap(C['gate']),40); new=ride([(m,q) for q in qs],P); say(dict(gate=tell(new),apart=apart(qs,new),asked=qs,rides=new)); print('in, near, out: of, whole, real, good',apart(qs,new)); print(f'after {g+1} generations: the gate',tell(new),'| the looks',best['look'],flush=True)
            if W(new,'whole')<10 or W(new,'good')<3 or W(new,'real')<5: print('the gate says stop'); break
