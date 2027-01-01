"""The learner of a body that reacts while it turns (README, "Practice"): a small net (two layers of 64) corrects the seven parts' targets every 0.05 s on top of the movement the fit over five gives for the state's key; every start has a state, a hand and a miss of its own and is ridden on `tries` times from the button on, each with other tries of the net; paid step by step (`practice.ts`). Plain PPO in numpy.
usage: practice.py <config.json>   as for `breed.py`; states: file [{ name, closing, key, test: true | false }]; waves: the order in which they are let in; rides (an iteration), tries (rides a start), iterations, look (test every so many), log_spread (of its tries at first), crew: { wave count: { sea: workers } }, job (name before the sea), bundle
The next wave is let in when half of the test rides of those that are in are real. Writes `<out>.jsonl` (a line an iteration) and `<out>.npz` / `<out>.json` (where it stands); begun again it goes on. It starts and ends its own workers by `work`, a command that gets <job> <bundle> <id>."""
import json,math,os,subprocess,sys,time
import numpy as np
from importlib.machinery import SourceFileLoader
B=SourceFileLoader('breed',os.path.join(os.path.dirname(os.path.abspath(__file__)),'breed.py')).load_module(); S,C,PLAN=B.S,B.C,B.PLAN; M=B.movements(); wv=B.wv; BASE={d['name']:np.round(B.fit(d['key'],M),5) for d in B.L}; SIZES=[31,64,64,7]; MORE=15; SCALE=np.array(B.Q['scale'],float); MID=np.array([2.6,4.1,-23.5,21.5,5.8,0.05,54,-15,1.])
def fresh(rng,sizes,last): return [(rng.normal(size=(b,a))*(1/math.sqrt(a) if i<len(sizes)-2 else last/math.sqrt(a)),np.zeros(b)) for i,(a,b) in enumerate(zip(sizes[:-1],sizes[1:]))]
def go(net,x):
    """All layers' outputs."""
    h=[x]
    for i,(w,b) in enumerate(net): y=h[-1]@w.T+b; h.append(np.tanh(y) if i<len(net)-1 else y)
    return h
def back(net,h,g):
    out=[]
    for i in range(len(net)-1,-1,-1):
        if i<len(net)-1: g=g*(1-h[i+1]**2)
        out.append((g.T@h[i],g.sum(0))); g=g@net[i][0]
    return out[::-1]
class Adam:
    def __init__(s,lr): s.lr=lr; s.t=0; s.m=None; s.v=None
    def step(s,ps,gs,most=.5):
        n=math.sqrt(sum(float((g**2).sum()) for g in gs)); k=min(1,most/(n+1e-9)); gs=[g*k for g in gs]
        if s.m is None: s.m=[np.zeros_like(p) for p in ps]; s.v=[np.zeros_like(p) for p in ps]
        s.t+=1
        for p,g,m,v in zip(ps,gs,s.m,s.v): m*=.9; m+=.1*g; v*=.999; v+=.001*g*g; p-=s.lr*(m/(1-.9**s.t))/(np.sqrt(v/(1-.999**s.t))+1e-8)
flat=lambda net:[round(float(x),5) for w,b in net for a in(w,b) for x in a.ravel()]
def like(x,mean,ls): return (-.5*((x-mean)/np.exp(ls))**2-ls).sum(1)
class Learner:
    def __init__(s,seed): rng=np.random.default_rng(seed); s.p=fresh(rng,SIZES,.01); s.v=fresh(rng,[SIZES[0]+MORE,64,64,1],1.); s.ls=np.full(SIZES[-1],float(C.get('log_spread',-1.))); s.a,s.c=Adam(C.get('lr',3e-4)),Adam(1e-3); s.rng=rng
    def params(s): return [x for l in s.p for x in l]+[s.ls]
    def learn(s,rides):
        """rides: [(o, a, r, what the critic knows besides)]."""
        O=np.concatenate([x[0] for x in rides]); A=np.concatenate([x[1] for x in rides]); K=np.concatenate([np.repeat(x[3][None],len(x[0]),0) for x in rides]); X=np.c_[O,K]; val=go(s.v,X)[-1][:,0]*3; adv=np.zeros(len(O)); i=0; G,L=C.get('gamma',.995),.95
        for o,_,r,_ in rides:
            n=len(r); last=0.
            for k in range(n-1,-1,-1): d=r[k]+(G*val[i+k+1] if k+1<n else 0.)-val[i+k]; last=d+G*L*last; adv[i+k]=last
            i+=n
        ret=adv+val; was=like(A,go(s.p,O)[-1],s.ls); z=(adv-adv.mean())/(adv.std()+1e-8); old=go(s.p,O)[-1].copy(); ols=s.ls.copy(); n=len(O); kl=0.; used=0
        for ep in range(C.get('epochs',8)):
            for j in np.array_split(s.rng.permutation(n),max(1,n//C.get('batch',1024))):
                h=go(s.p,O[j]); mean=h[-1]; e=(A[j]-mean)/np.exp(s.ls); rt=np.exp(np.clip(like(A[j],mean,s.ls)-was[j],-5,5)); use=(rt*z[j]<=np.clip(rt,.8,1.2)*z[j])|((rt>.8)&(rt<1.2)); g=-(use*rt*z[j])[:,None]/len(j); gm=g*e/np.exp(s.ls); gl=(g*(e**2-1)).sum(0)-C.get('entropy',.002); q=back(s.p,h,gm); s.a.step(s.params(),[y for l in q for y in l]+[gl]); np.clip(s.ls,-2.5,.3,out=s.ls)
                h=go(s.v,X[j]); d=(h[-1][:,0]-ret[j]/3)[:,None]/len(j); q=back(s.v,h,d); s.c.step([y for l in s.v for y in l],[y for l in q for y in l],1.)
            m=go(s.p,O)[-1]; kl=float((s.ls-ols+(np.exp(2*ols)+(old-m)**2)/(2*np.exp(2*s.ls))-.5).sum(1).mean()); used=ep+1
            if kl>C.get('kl',.03): break
        return dict(steps=n,kl=round(kl,4),epochs=used,explains=round(float(1-np.var(ret-val)/(np.var(ret)+1e-9)),2),spread=round(float(np.exp(s.ls).mean()),3))
def known(q): m=q['miss']; d=B.BY[q['low']]; return np.r_[[m.get('dx',0)*3,m.get('dz',0)*3,m.get('vx',0)*3,m.get('vz',0)*3,q['hand']['off']*20,(q['hand']['gap']-.37)*8],np.clip((np.array(d['key'])-MID)/SCALE,-4,4)]
def many(jobs,more): return S.ride(jobs,PLAN,chunk=C.get('chunk',40),more=more)
crew={}; TRIES=C.get('tries',4)
def staff(k):
    """The workers for the first k waves."""
    want={(s,i) for s,n in C['crew'][str(k)].items() for i in range(n)}
    for s,i in sorted(set(crew)-want): open(f"{C['desks'][s]}/stop-{i}",'w').close(); crew.pop((s,i))
    for s,i in sorted(want-set(crew)):
        f=f"{C['desks'][s]}/stop-{i}"
        if os.path.exists(f): os.remove(f)
        crew[s,i]=subprocess.Popen(['zsh',C['work'],'600',C['job']+s,C['bundle'],'address.txt',str(i)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
def test(net,names,who):
    r=np.random.default_rng(515); q=[B.one(r,a) for a in names for _ in range(4)]; v=many([(BASE[a['low']],dict(a,net=0) if net else a) for a in q],dict(nets=[dict(sizes=SIZES,w=flat(net))]) if net else None); n=[a['low'] for a in q]; w={x:[sum(wv(a)==x for a in n),sum(S.real(d) for a,d in zip(n,v) if wv(a)==x)] for x in sorted({wv(a) for a in n})}; h=[d['high'] for d in v if S.real(d)]
    return dict(who=who,of=len(v),real=S.W(v,'real'),good=S.W(v,'good'),whole=S.W(v,'whole'),waves=w,high=round(float(np.median(h)),2) if h else None,nose=round(float(np.median([d['nose'] for d in v if S.real(d)])),1) if h else None)
def tests(W): a=[[d['name'] for d in B.L if d['test'] and wv(d['name'])==w] for w in W]; k=math.ceil(40/len(W)); return [n for x in a for n in x[:k]][:40 if len(W)>1 else 40]
def main():
    out=C['out']; L=Learner(C.get('random',1)); rng=np.random.default_rng(C.get('random',1)+7); it=0; k=1; base={}
    if os.path.exists(out+'.npz'):
        Z=np.load(out+'.npz',allow_pickle=True)['z'].item(); L.p,L.v,L.ls,L.a,L.c=Z['p'],Z['v'],Z['ls'],Z['a'],Z['c']; it,k,base=Z['it'],Z['k'],Z['base']; rng=np.random.default_rng(it*1000+3)
    staff(k); pool=lambda w:[d['name'] for d in B.L if not d['test'] and wv(d['name'])==w]
    while it<C['iterations']:
        t=time.time(); W=C['waves'][:k]
        if k not in base: base[k]=test(None,tests(W),'the fit over five'); S.say(dict(it=it,**base[k])); print(it,base[k],flush=True)
        R=C['rides']; q=[dict(B.one(rng,str(rng.choice(pool(W[i%k])))),net=0,dice=int(rng.integers(1,2**31)),dices=[int(x) for x in rng.integers(1,2**31,TRIES-1)]) for i in range(R//TRIES)]; v=many([(BASE[a['low']],a) for a in q],dict(nets=[dict(sizes=SIZES,w=flat(L.p),spread=[float(x) for x in np.exp(L.ls)])],steps=True)); t1=time.time(); q,v=zip(*[(a,x) for a,d in zip(q,v) for x in [d]+d.get('twins',[])]); R=len(v)
        got=[(np.array(d['steps']['o']),np.array(d['steps']['a']),np.array(d['steps']['r']),known(a)) for a,d in zip(q,v) if d.get('steps') and len(d['steps']['r'])]; line=L.learn(got); it+=1
        line=dict(it=it,waves=k,rides=R,real=round(100*S.W(v,'real')/R,1),good=round(100*S.W(v,'good')/R,1),whole=round(100*S.W(v,'whole')/R,1),pay=round(float(np.mean([g[2].sum() for g in got])),3),**line,seconds=round(t1-t),learns=round(time.time()-t1,1)); S.say(line)
        if it%C.get('look',15)==0:
            x=test(L.p,tests(W),'practised'); S.say(dict(it=it,**x)); print(it,{a:line[a] for a in('real','good','pay','explains','spread','seconds')},'| test',x['real'],x['good'],'of',x['of'],x['waves'],'base',base[k]['real'],flush=True)
            if x['real']>=.5*x['of'] and k<len(C['waves']): k+=1; staff(k); print('the next wave is let in:',C['waves'][:k],flush=True)
        np.savez(out+'.tmp.npz',z=dict(p=L.p,v=L.v,ls=L.ls,a=L.a,c=L.c,it=it,k=k,base=base)); os.replace(out+'.tmp.npz',out+'.npz')
    for s,i in list(crew): open(f"{C['desks'][s]}/stop-{i}",'w').close()
if __name__=='__main__': main()
