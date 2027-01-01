"""Does a right state have a movement at all (README, "Does each right state have a movement")? Every state its own search over 32 of the 130 numbers (the moments, the bumps, the share; the answers to what is felt stay as they were), all states side by side.
a) without any miss, the button as the wave says and the throw 0.35 s later: from the better of the fit over the five nearest movements and the nearest one, 16 tries a generation, until one real turn or 400 rides. b) from there with the hand's and the sea's misses: 12 tries on the same 8 misses a generation, 8 generations, then 24 fresh misses for the middle of the search, and the same 24 for what it began from.
usage: exist.py <config.json>   as for `breed.py`; states: file [{ name, closing, key, group }]; generations_a, generations_b
Writes `<out>.json` after every generation; begun again it goes on."""
import json,math,os,sys,time
import numpy as np
from importlib.machinery import SourceFileLoader
H=os.path.dirname(os.path.abspath(__file__)); B=SourceFileLoader('breed',os.path.join(H,'breed.py')).load_module(); S,C,PLAN=B.S,B.C,B.PLAN; N=130; SPREAD=np.array([.6,.6]+[.3]*7+[.35]*21+[.12]*98+[.5,.5]); FREE=np.r_[0:30,N-2:N]; n=len(FREE)
class Cma:
    """A plain search with a full covariance, in units of SPREAD; `o` holds all of it as lists."""
    def __init__(s,o): s.o=o
    @staticmethod
    def new(sig,lam): return dict(m=[0.]*n,sig=sig,lam=lam,g=0,C=np.eye(n).tolist(),pc=[0.]*n,ps=[0.]*n)
    def ask(s,rng): o=s.o; s.L=np.linalg.cholesky(np.array(o['C'])); z=rng.normal(size=(o['lam']//2,n)); z=np.concatenate([z,-z]); s.y=z@s.L.T; return np.array(o['m'])+o['sig']*s.y
    def tell(s,c):
        o=s.o; lam=o['lam']; mu=lam//2; w=np.log(lam/2+.5)-np.log(np.arange(1,mu+1)); w/=w.sum(); me=1/(w**2).sum(); cc=(4+me/n)/(n+4+2*me/n); cs=(me+2)/(n+me+5); c1=2/((n+1.3)**2+me); cm=min(1-c1,2*(me-2+1/me)/((n+2)**2+me)); da=1+2*max(0,math.sqrt((me-1)/(n+1))-1)+cs; chi=math.sqrt(n)*(1-1/(4*n)+1/(21*n*n)); k=np.argsort(c)[:mu]; d=(w[:,None]*s.y[k]).sum(0); Q=np.array(o['C']); pc,ps=np.array(o['pc']),np.array(o['ps']); o['g']+=1
        o['m']=(np.array(o['m'])+o['sig']*d).tolist(); ps=(1-cs)*ps+math.sqrt(cs*(2-cs)*me)*np.linalg.solve(s.L,d); q=np.linalg.norm(ps); h=q/math.sqrt(1-(1-cs)**(2*o['g']))/chi<1.4+2/(n+1); pc=(1-cc)*pc+h*math.sqrt(cc*(2-cc)*me)*d; Q=(1-c1-cm)*Q+c1*(np.outer(pc,pc)+(1-h)*cc*(2-cc)*Q)+cm*(w[:,None,None]*np.einsum('ij,ik->ijk',s.y[k],s.y[k])).sum(0); o['sig']*=math.exp(min(.6,cs/da*(q/chi-1))); o['C'],o['pc'],o['ps']=((Q+Q.T)/2).tolist(),pc.tolist(),ps.tolist()
def whole(y0,x): y=np.array(y0,float); y[FREE]+=SPREAD[FREE]*np.asarray(x); return y
def still(name): return dict(low=name,hand=dict(press=float(name.split('@')[1]),off=0.,gap=.35),miss={})
def part(d): return {k:d.get(k) for k in('nose','high','by','whole','good')}
def put(): json.dump(Z,open(OUT+'.tmp','w')); os.replace(OUT+'.tmp',OUT)
def tally(ph):
    for g in('upright','leaned'):
        a=[o for o in Z.values() if o['group']==g]
        if ph=='a': print(g,'found',sum(bool(o.get('found')) for o in a),'of',len(a),{w:f"{sum(bool(o.get('found')) for o in a if B.wv(o['name'])==w)}/{sum(B.wv(o['name'])==w for o in a)}" for w in sorted({B.wv(o['name']) for o in a})},flush=True)
        else: print(g,'with fresh misses, in 100',round(100*np.mean([o['last']['real'] for o in a])/24),'begun from',round(100*np.mean([o['last']['first'] for o in a])/24),{w:round(100*np.mean([o['last']['real'] for o in a if B.wv(o['name'])==w])/24) for w in sorted({B.wv(o['name']) for o in a})},flush=True)
if __name__=='__main__':
    OUT=C['out']+'.json'; GA,GB=C.get('generations_a',25),C.get('generations_b',8); M=B.movements()
    if os.path.exists(OUT): Z=json.load(open(OUT))
    else:
        Z={}; jobs=[]
        for d in B.L:
            near=min(M,key=lambda a:B.far(d['key'],M[a]['key'])); ys=[B.fit(d['key'],M),np.array(M[near]['y'],float)]; Z[d['name']]=dict(name=d['name'],group=d['group'],key=d['key'],away=round(B.far(d['key'],M[near]['key']),3),rides=2,ys=[y.tolist() for y in ys]); jobs+=[(y,still(d['name'])) for y in ys]
        v=S.ride(jobs,PLAN)
        for i,o in enumerate(Z.values()):
            a=v[2*i:2*i+2]; k=int(np.argmin([S.paid(x)-8*S.real(x) for x in a])); o['y0']=o.pop('ys')[k]; o['begun']=('fit','nearest')[k]; o['best']=dict(pay=S.paid(a[k]),x=[0.]*n,**part(a[k])); o['cma']=Cma.new(.8,16)
            if S.real(a[k]): o['found']=dict(rides=2,**part(a[k]))
        put(); tally('a')
    while True:
        t=time.time(); on=[o for o in Z.values() if 'found' not in o and not o.get('given') ]
        if not on: break
        asks=[]; 
        for o in on: c=Cma(o['cma']); rng=np.random.default_rng(1000*o['cma']['g']+sum(map(ord,o['name']))); asks.append((o,c,c.ask(rng)))
        v=S.ride([(whole(o['y0'],x),still(o['name'])) for o,c,xs in asks for x in xs],PLAN); i=0
        for o,c,xs in asks:
            r=v[i:i+len(xs)]; i+=len(xs); o['rides']+=len(xs); pay=[S.paid(d)-8*S.real(d) for d in r]; k=int(np.argmin(pay))
            if pay[k]<o['best']['pay']: o['best']=dict(pay=float(pay[k]),x=xs[k].tolist(),**part(r[k]))
            hit=[j for j,d in enumerate(r) if S.real(d)]
            if hit: o['found']=dict(rides=o['rides']-len(xs)+hit[0]+1,**part(r[k]))
            else: c.tell(pay)
            if not hit and o['cma']['g']>=GA: o['given']=True
        put(); print('a',len(on),'searched',sum('found' in o for o in Z.values()),'found',round(time.time()-t),'s',flush=True)
    tally('a')
    for o in Z.values():
        if 'b' not in o: o['y1']=whole(o['y0'],o['best']['x']).tolist(); o['b']=Cma.new(.4,12); o['road']=[]
    put()
    while True:
        t=time.time(); on=[o for o in Z.values() if o['b']['g']<GB]
        if not on: break
        asks=[]
        for o in on: c=Cma(o['b']); rng=np.random.default_rng(77+1000*o['b']['g']+sum(map(ord,o['name']))); asks.append((o,c,c.ask(rng),[B.one(rng,o['name']) for _ in range(8)]))
        v=S.ride([(y,q) for o,c,xs,ms in asks for y in [whole(o['y1'],x) for x in xs] for q in ms],PLAN); i=0
        for o,c,xs,ms in asks: r=v[i:i+8*len(xs)]; i+=8*len(xs); o['rides_b']=o.get('rides_b',0)+len(r); o['road'].append(S.W(r,'real')); c.tell([B.pay(r[8*k:8*k+8]) for k in range(len(xs))])
        put(); print('b generation',on[0]['b']['g'],'real in 100',{g:round(100*np.mean([o['road'][-1] for o in on if o['group']==g])/96) for g in('upright','leaned') if any(o['group']==g for o in on)},round(time.time()-t),'s',flush=True)
    jobs=[]
    for o in Z.values(): rng=np.random.default_rng(9000+sum(map(ord,o['name']))); q=[B.one(rng,o['name']) for _ in range(24)]; o['y2']=whole(o['y1'],o['b']['m']).tolist(); a,b=np.array(o['y2']),np.array(o['y1']); jobs+=[(a,x) for x in q]+[(b,x) for x in q]
    v=S.ride(jobs,PLAN)
    for i,o in enumerate(Z.values()): a,b=v[48*i:48*i+24],v[48*i+24:48*i+48]; o['last']=dict(real=S.W(a,'real'),good=S.W(a,'good'),first=S.W(b,'real'),high=[d['high'] for d in a if S.real(d)])
    put(); tally('a'); tally('b')
