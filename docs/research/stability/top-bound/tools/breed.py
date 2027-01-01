"""One body bred on right states alone (README, "One body bred on right states"): `skills.py`'s search over the 160 numbers of `skill.ts`, paid on right states that two hands have reached (`seen.py lows`), upright ones (the plain hand) and leaned ones (the hand that keeps a third of the stick), each ridden by the button that waits for the wave. The pay is ranked within each group and the two ranks are added, so that neither group drowns the other.
usage: breed.py <config.json>   { desks, lows, plan … as for `skills.py`, out; states: file [{ name, closing, key, group: 'upright' | 'leaned', gate: true | false }], pool: the table's pool.json (its plan), state: the table's state.json (the movements to begin from), key: the middle key of the states; generations, lambda, states_a_group (12), misses (2), sigma, random }
First every beginning rides 20 states of each group: the fit over the five movements nearest to the middle key, and the movements themselves. Then the generations from the best of them. Then the gate: the search's middle on the states kept for it, 4 rides each, and beside it, on the same states and misses, the fit over five for each state's own key. Writes `<out>.jsonl` and `<out>.json`; begun again it goes on."""
import json,math,os,sys,time
import numpy as np
from importlib.machinery import SourceFileLoader
S=SourceFileLoader('skills',os.path.join(os.path.dirname(os.path.abspath(__file__)),'skills.py')).load_module(); C=S.C; L=json.load(open(C['states'])); BY={d['name']:d for d in L}; S.LOWS.update({d['name']:dict(closing=d['closing']) for d in L}); Q=json.load(open(C['pool'])); PLAN=Q['plan']; SCALE=np.array(Q['scale'],float); GROUPS=('upright','leaned')
wv=lambda n:n.split('|')[0]; far=lambda a,b:float(np.sqrt(np.mean(((np.array(a)-np.array(b))/SCALE)**2)))
def movements(): return {a:d for a,d in json.load(open(C['state']))['done'].items() if d['real']>=8}
def fit(k,D,ridge=.3): five=sorted(D,key=lambda a:far(k,D[a]['key']))[:5]; X=np.array([np.array(D[n]['key'],float)/SCALE/3 for n in five]); V=np.array([D[n]['y'] for n in five],float); m=X.mean(0); A=X-m; return V.mean(0)+(np.array(k)/SCALE/3-m)@A.T@np.linalg.solve(A@A.T+ridge*np.trace(A@A.T)/len(five)*np.eye(len(five)),V-V.mean(0))
def one(rng,n): return dict(low=n,hand=dict(press=float(n.split('@')[1]),off=round(float(rng.uniform(-.05,.05)),3),gap=round(float(rng.uniform(.25,.5)),3)),miss=S.miss(rng,n))
class Deck:
    """A group's states in turn, none again before all have been."""
    def __init__(s,names,rng): s.names=list(names); s.rng=rng; s.left=[]
    def take(s,n):
        out=[]
        while len(out)<n:
            if not s.left: s.left=[str(x) for x in s.rng.permutation(s.names)]
            out.append(s.left.pop())
        return out
def names(group,gate): return [d['name'] for d in L if d['group']==group and d['gate']==gate]
def pay(v): return S.price(v)-.5*sum(1 for d in v if S.real(d) and d['high']>=.7)/len(v)
def told(q,v):
    """What came of the rides, each group apart: the counts, each wave's [rides, real], the height of the real ones (a fifth under, the middle, a fifth over), how many real ones at 0.7 or higher."""
    out={}
    for g in GROUPS:
        a=[(n['low'],d) for n,d in zip(q,v) if BY[n['low']]['group']==g]; r=[d for _,d in a if S.real(d)]; t=S.tell([d for _,d in a]); out[g]=dict(of=len(a),whole=t['whole'],real=t['real'],good=t['good'],waves={w:[sum(1 for n,_ in a if wv(n)==w),sum(int(S.real(d)) for n,d in a if wv(n)==w)] for w in sorted({wv(n) for n,_ in a})},high=[round(float(x),2) for x in np.percentile([d['high'] for d in r],[20,50,80])] if r else None,up7=sum(d['high']>=.7 for d in r))
    return out
def ranks(c): r=np.empty(len(c)); r[np.argsort(c)]=np.arange(len(c)); return r
if __name__=='__main__':
    n=S.N; LAM,ST,MI,GENS=C.get('lambda',22),C.get('states_a_group',12),C.get('misses',2),C['generations']; rng=np.random.default_rng(C.get('random',1)); state=C['out']+'.json'; M=movements(); deck={g:Deck(names(g,False),rng) for g in GROUPS}
    mu=LAM//2; w=np.log(LAM/2+.5)-np.log(np.arange(1,mu+1)); w/=w.sum(); me=1/(w**2).sum(); cc=(4+me/n)/(n+4+2*me/n); cs=(me+2)/(n+me+5); c1=2/((n+1.3)**2+me); cmu=min(1-c1,2*(me-2+1/me)/((n+2)**2+me)); c1=min(.5,c1*(n+2)/3); cmu=min(1-c1,cmu*(n+2)/3); damps=1+2*max(0,math.sqrt((me-1)/(n+1))-1)+cs; chi=math.sqrt(n)*(1-1/(4*n)+1/(21*n*n))
    if os.path.exists(state): Z=json.load(open(state)); m,pc,ps,D=[np.array(Z[k]) for k in('mean','pc','ps','D')]; sig,g0=Z['sigma'],Z['g']; rng=np.random.default_rng(C.get('random',1)*1000+g0); deck={g:Deck(names(g,False),rng) for g in GROUPS}
    else:
        B={'the fit over five':S.wider(fit(C['key'],M)),**{a:S.wider(d['y']) for a,d in M.items()}}; r0=np.random.default_rng(5); look=[one(r0,a) for g in GROUPS for a in Deck(names(g,False),r0).take(20)]; v=S.ride([(np.array(y),q) for y in B.values() for q in look],PLAN); res={}
        for i,a in enumerate(B): o=v[i*40:(i+1)*40]; res[a]=pay(o[:20])+pay(o[20:]); S.say(dict(begin=a,pay=round(res[a],3),**told(look,o))); print(a,round(res[a],2),{g:x['real'] for g,x in told(look,o).items()},'real of 20 each',flush=True)
        a=min(res,key=res.get); print('begun from',a,flush=True); m=np.array(B[a],float); pc=np.zeros(n); ps=np.zeros(n); D=np.ones(n); sig,g0=C.get('sigma',.7),0
    for g in range(g0,GENS):
        t=time.time(); rides=[one(rng,a) for x in GROUPS for a in deck[x].take(ST) for _ in range(MI)]; K=len(rides); z=rng.normal(0,1,(LAM,n))*np.sqrt(D)
        if g==0: z[0]=0
        xs=m+sig*S.SPREAD*z; v=S.ride([(x,q) for x in xs for q in rides],PLAN); own=[v[i*K:(i+1)*K] for i in range(LAM)]; a,b=[np.array([pay(o[k*ST*MI:(k+1)*ST*MI]) for o in own]) for k in(0,1)]; order=np.argsort(ranks(a)+ranks(b)+1e-3*(a+b))[:mu]; y=(w[:,None]*z[order]).sum(0); m=m+sig*S.SPREAD*y; ps=(1-cs)*ps+math.sqrt(cs*(2-cs)*me)*y/np.sqrt(D); U=float(np.linalg.norm(ps)); h=1. if U/math.sqrt(1-(1-cs)**(2*(g+1)))/chi<1.4+2/(n+1) else 0.
        pc=(1-cc)*pc+h*math.sqrt(cc*(2-cc)*me)*y; D=(1-c1-cmu)*D+c1*(pc**2+(1-h)*cc*(2-cc)*D)+cmu*(w[:,None]*z[order]**2).sum(0); sig*=math.exp(min(.6,(cs/damps)*(U/chi-1))); s=told(rides*LAM,v)
        S.say(dict(g=g+1,sigma=round(sig,3),**s,best={x:q['real'] for x,q in told(rides,own[int(order[0])]).items()},seconds=round(time.time()-t))); json.dump(dict(mean=m.tolist(),pc=pc.tolist(),ps=ps.tolist(),D=D.tolist(),sigma=sig,g=g+1),open(state+'.tmp','w')); os.replace(state+'.tmp',state); print(g+1,{x:f"{q['real']} ({q['good']}) of {q['of']}" for x,q in s.items()},round(sig,3),round(time.time()-t),'s',flush=True)
    r1=np.random.default_rng(4040); q=[one(r1,a) for g in GROUPS for a in names(g,True) for _ in range(4)]; near={a['low']:fit(BY[a['low']]['key'],M) for a in q}; v=S.ride([(m,a) for a in q]+[(near[a['low']],a) for a in q],PLAN); a,b=v[:len(q)],v[len(q):]
    for who,o in(('bred',a),('the fit over five',b)): S.say(dict(gate=who,after=GENS,**told(q,o),rides=[dict(low=k['low'],real=int(S.real(d)),good=int(bool(d.get('good'))),nose=d['nose'],high=d['high'],by=d['by'],key0=d.get('key0')) for k,d in zip(q,o)])); print('the gate after',GENS,who,json.dumps(told(q,o)),flush=True)
