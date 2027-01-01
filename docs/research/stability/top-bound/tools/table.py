"""The table (README, "The table: a movement for the state at the press"): entries are an arrival and a press with the crest so many m behind the body; the key is what is felt as the button goes down (`skill.ts`, `keyAt`). It grows outward from the movements that hold: the nearest untried entry first rides the movements of its nearest solved ones; if one holds it is taken, else a search goes on from the best of them, with a small price for moving far from its numbers.
usage: table.py <config.json of skills.py> <pool.json> <state.json> <entries to try> <entries at a time in each sea>
pool.json: { plan, scale: [what one unit is for each of the nine], keys: file { entry: { key0 } } (a sea begins when its entries stand there), roots: { name: numbers }, entries: [{ name, closing, root?: name }] }   Every ride has the hand's miss (0.05 s round the press, 0.25 to 0.5 s to the throw) and the sea's. Solved: 10 of 16 fresh rides real. Roots are ridden as they are and lend their movement whether they pass or not; they do not count as entries. Two presses of one arrival that feel the same as the button goes down are one entry. State and rides are written after every generation and entry; begun again it goes on."""
import json,os,sys,threading,time
import numpy as np
from importlib.machinery import SourceFileLoader
H=os.path.dirname(os.path.abspath(__file__)); S=SourceFileLoader('skills',os.path.join(H,'skills.py')).load_module(); X=SourceFileLoader('cross',os.path.join(H,'cross.py')).load_module()
Q=json.load(open(sys.argv[2])); STATE=sys.argv[3]; MOST,LANES=int(sys.argv[4]),int(sys.argv[5]); PLAN=Q['plan']; SCALE=np.array(Q['scale'],float); E={e['name']:e for e in Q['entries']}; S.LOWS.update({n:dict(closing=e['closing']) for n,e in E.items()})
G,LAM,R,LOOKS=Q.get('generations',9),Q.get('tries',12),Q.get('rides',8),(3,6,9); NEED,OF=10,16; FAR=Q.get('far_price',.3); SIG=Q.get('sigma',.6); lock=threading.Lock()
C_SEAS=list(S.C['desks']); N=130; SPREAD=np.array([.6,.6]+[.3]*7+[.35]*21+[.12]*98+[.5,.5]); FREE=np.r_[0:30,N-2:N] if Q.get('free','some')=='some' else np.arange(N)  # the moments, the bumps and the share; the answers to what is felt stay the neighbour's
st=json.load(open(STATE)) if os.path.exists(STATE) else dict(keys={},done={},order=[],road={}); busy=set(); here=set(); closed=set()
def press(n): return float(n.split('@')[1])
def draw(n,k,rng): return [dict(low=n,hand=dict(press=press(n),off=round(float(rng.uniform(-.05,.05)),3),gap=round(float(rng.uniform(.25,.5)),3)),miss=S.miss(rng,n)) for _ in range(k)]
def log(n,mv,v):
    with lock: open(STATE.replace('.json','.rides.jsonl'),'a').write(''.join(json.dumps(dict(e=n,m=mv,r=int(S.real(o)),w=int(bool(o.get('whole'))),g=int(bool(o.get('good'))),nose=o['nose'],high=o['high'],by=o['by'],k=o.get('key0'),b=o['b'],th=o['th'],up=o.get('up')))+'\n' for o in v))
def far(a,b): return float(np.sqrt(np.mean(((np.array(a)-np.array(b))/SCALE)**2)))
def solved(): return {n:d for n,d in list(st['done'].items()) if d['solved']}
def lends(): return {n:d for n,d in list(st['done'].items()) if d['solved'] or d['how']=='root'}
def near(n,k):
    s=lends(); return sorted(((far(st['keys'][n],d['key']),m) for m,d in s.items()),key=lambda t:t[0])[:k]
def test(n,y,rng,mv,k=OF): v=S.ride([(y,q) for q in draw(n,k,rng)],PLAN); log(n,mv,v); return v
def put(): json.dump(st,open(STATE+'.tmp','w')); os.replace(STATE+'.tmp',STATE)
def save(n,d):
    with lock: st['done'][n]=d; st['order'].append(n); st['road'].pop(n,None); put(); print(time.strftime('%H:%M:%S',time.gmtime()),len(st['order']),n,'SOLVED' if d['solved'] else 'no',{k:d.get(k) for k in('how','real','good','whole','nose','high','from','dist','rides','seconds')},f"| {sum(1 for x in solved().values() if x['how']!='root')} solved of {sum(1 for x in st['done'].values() if x['how']!='root')} tried",flush=True)
def entry(n,root=None):
    rng=np.random.default_rng(sum(map(ord,n))*7+len(st['order'])); t0=time.time(); was=st['road'].get(n); rides=was['rides'] if was else 0
    def final(y,how,**more):
        """16 fresh rides: 10 real are the line."""
        nonlocal rides
        v=test(n,y,rng,n); rides+=OF; w=S.tell(v); ok=w['real']>=NEED; k=[o['key0'] for o in v if S.real(o) and o.get('key0')]
        return dict(solved=ok,how=how,real=w['real'],good=w['good'],whole=w['whole'],nose=w['nose'],high=w['high'],y=[round(float(a),4) for a in y],key=[round(float(a),3) for a in np.mean(k,0)] if ok else st['keys'][n],rides=rides,seconds=round(time.time()-t0),**more)
    if root: return save(n,final(np.array(Q['roots'][root],float),'root'))
    if was: m,d,y0,y,sig,road,best=was['from'],was['dist'],np.array(was['y0']),np.array(was['y']),was['sig'],was['road'],(was['best'][0],np.array(was['best'][1]))
    else:
        res=[]
        for d,m in near(n,4): y=np.array(st['done'][m]['y'],float); v=test(n,y,rng,m,8); rides+=8; res.append((X.price(v)-S.W(v,'real'),m,d,y,v))
        _,m,d,y,v=min(res,key=lambda t:t[0]); k=S.W(v,'real'); best=(k*2-1,y.copy())
        if k>=5:
            o=final(y,'taken',**{'from':m,'dist':round(d,2)})
            if o['solved']: return save(n,o)
            best=(o['real'],y.copy())
        y0=y.copy(); sig=SIG; road=[]
    sp=SPREAD[FREE]; mu=LAM//2; w=np.log(LAM/2+.5)-np.log(np.arange(1,mu+1)); w/=w.sum()
    for g in range(len(road)+1,G+1):
        z=rng.normal(0,1,(LAM//2,len(FREE))); z=np.concatenate([z,-z]); ys=np.repeat(y[None],LAM,0); ys[:,FREE]+=sig*sp*z; a=draw(n,R,rng); r=S.ride([(q,b) for q in ys for b in a],PLAN); log(n,f'{n}#{g}',r); rides+=len(r)
        own=[r[i*R:(i+1)*R] for i in range(LAM)]; c=[X.price(o)-2*S.W(o,'real')/R+FAR*float(np.mean(((q[FREE]-y0[FREE])/sp)**2)) for o,q in zip(own,ys)]; o=np.argsort(c)[:mu]; y=y.copy(); y[FREE]+=sig*sp*(w[:,None]*z[o]).sum(0); sig*=.95; road.append([S.W(r,'whole'),S.W(r,'real'),S.W(r,'good')])
        if g in LOOKS or (g>=2 and road[-1][1]>=.5*len(r)):
            v=test(n,y,rng,f'{n}#{g}m'); rides+=OF; k=S.W(v,'real')
            if k>=NEED-1:
                f=final(y,'searched',**{'from':m,'dist':round(d,2),'road':road})
                if f['solved']: return save(n,f)
                k=min(k,f['real'])
            if k>best[0]: best=(k,y.copy())
        with lock: st['road'][n]={'from':m,'dist':d,'y0':list(map(float,y0)),'y':list(map(float,y)),'sig':sig,'road':road,'best':[best[0],list(map(float,best[1]))],'rides':rides}; put()
        if g>=4 and road[-1][1]+road[-2][1]<.12*2*LAM*R: break
    save(n,dict(solved=False,how='searched',real=max(0,best[0]),y=[round(float(a),4) for a in best[1]],key=st['keys'][n],road=road,rides=rides,seconds=round(time.time()-t0),**{'from':m,'dist':round(d,2)}))
def admit(s):
    """The sea's entries as soon as their keys are there."""
    while True:
        try: K=json.load(open(Q['keys']))
        except Exception: K={}
        mine=[n for n in E if S.sea(n)==s]
        if mine and all(n in K for n in mine): break
        time.sleep(5)
    with lock:
        if s in here: return
        here.add(s); have={}
        for n in sorted(mine,key=lambda n:(not E[n].get('root'),press(n))):
            k=K[n].get('key0'); l=n.split('@')[0]
            if not k or (not E[n].get('root') and any(far(k,o)<.15 for o in have.get(l,[]))): continue
            have.setdefault(l,[]).append(k); st['keys'][n]=k
        print(s,'has',sum(S.sea(n)==s for n in st['keys']),'entries of',len(mine),flush=True)
def lane(s):
    admit(s)
    while True:
        with lock:
            r=[n for n in E if E[n].get('root') and S.sea(n)==s and n in st['keys'] and n not in st['done'] and n not in busy]; n=None; b=[x for x in busy if not E[x].get('root')]; tried=sum(1 for x in st['done'].values() if x['how']!='root')+len(b)
            if r: n=r[0]
            elif tried>=MOST: return
            elif lends():
                go=[e for e in st['road'] if S.sea(e)==s and e not in busy]; q=lends(); a=[(min(far(st['keys'][e],d['key']) for d in q.values()),e) for e in st['keys'] if S.sea(e)==s and e not in st['done'] and e not in busy and not E[e].get('root')]; n=go[0] if go else min(a)[1] if a else None
            if n: busy.add(n)
        if n is None: time.sleep(2); continue
        try: entry(n,E[n].get('root'))
        finally:
            with lock: busy.discard(n)
if __name__=='__main__':
    T=[threading.Thread(target=lane,args=(s,)) for _ in range(LANES) for s in C_SEAS]; [t.start() for t in T]; [t.join() for t in T]
    a=[d for d in st['done'].values() if d['how']!='root']; print('tried',len(a),'solved',sum(d['solved'] for d in a),'| roots',sum(d['solved'] for d in st['done'].values() if d['how']=='root'),'of',sum(d['how']=='root' for d in st['done'].values()))
