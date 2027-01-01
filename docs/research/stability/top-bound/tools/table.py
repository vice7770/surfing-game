"""The table (README, "The table: a movement for the state at the press"): entries are an arrival and a press with the crest so many m behind the body; the key is what is felt as the button goes down (`skill.ts`, `keyAt`). It grows outward from the movements that hold: the nearest untried entry first rides the movements of its nearest solved ones; if one holds it is taken, else a search goes on from the best of them, with a small price for moving far from its numbers.
usage: table.py <config.json of skills.py> <pool.json> <state.json> <entries to try> <entries at a time>
pool.json: { plan, scale: [what one unit is for each of the nine], roots: { name: numbers }, entries: [{ name, closing, root?: name }] }   Every ride has the hand's miss (0.05 s round the press, 0.25 to 0.5 s to the throw) and the sea's. Solved: 10 of 16 fresh rides real. State and rides are written after every entry; begun again it goes on."""
import json,os,sys,threading,time
import numpy as np
from importlib.machinery import SourceFileLoader
H=os.path.dirname(os.path.abspath(__file__)); S=SourceFileLoader('skills',os.path.join(H,'skills.py')).load_module(); X=SourceFileLoader('cross',os.path.join(H,'cross.py')).load_module()
Q=json.load(open(sys.argv[2])); STATE=sys.argv[3]; MOST,LANES=int(sys.argv[4]),int(sys.argv[5]); PLAN=Q['plan']; SCALE=np.array(Q['scale'],float); E={e['name']:e for e in Q['entries']}; S.LOWS.update({n:dict(closing=e['closing']) for n,e in E.items()})
G,LAM,R,LOOKS=Q.get('generations',9),Q.get('tries',12),Q.get('rides',8),(3,6,9); NEED,OF=10,16; FAR=Q.get('far_price',.3); SIG=Q.get('sigma',.6); lock=threading.Lock()
N=130; SPREAD=np.array([.6,.6]+[.3]*7+[.35]*21+[.12]*98+[.5,.5]); FREE=np.r_[0:30,N-2:N] if Q.get('free','some')=='some' else np.arange(N)  # the moments, the bumps and the share; the answers to what is felt stay the neighbour's
st=json.load(open(STATE)) if os.path.exists(STATE) else dict(keys={},done={},order=[]); busy=set()
def press(n): return float(n.split('@')[1])
def draw(n,k,rng): return [dict(low=n,hand=dict(press=press(n),off=round(float(rng.uniform(-.05,.05)),3),gap=round(float(rng.uniform(.25,.5)),3)),miss=S.miss(rng,n)) for _ in range(k)]
def log(n,mv,v):
    with lock: open(STATE.replace('.json','.rides.jsonl'),'a').write(''.join(json.dumps(dict(e=n,m=mv,r=int(S.real(o)),w=int(bool(o.get('whole'))),g=int(bool(o.get('good'))),nose=o['nose'],high=o['high'],by=o['by'],k=o.get('key0'),b=o['b'],th=o['th'],up=o.get('up')))+'\n' for o in v))
def far(a,b): return float(np.sqrt(np.mean(((np.array(a)-np.array(b))/SCALE)**2)))
def solved(): return {n:d for n,d in st['done'].items() if d['solved']}
def near(n,k):
    s=solved(); return sorted(((far(st['keys'][n],d['key']),m) for m,d in s.items()),key=lambda t:t[0])[:k]
def test(n,y,rng,mv,k=OF): v=S.ride([(y,q) for q in draw(n,k,rng)],PLAN); log(n,mv,v); return v
def save(n,d):
    with lock: st['done'][n]=d; st['order'].append(n); json.dump(st,open(STATE+'.tmp','w')); os.replace(STATE+'.tmp',STATE); print(time.strftime('%H:%M:%S',time.gmtime()),len(st['order']),n,'SOLVED' if d['solved'] else 'no',{k:d.get(k) for k in('how','real','good','whole','nose','high','from','dist','rides','seconds')},f"| {len(solved())} solved of {sum(1 for x in st['done'].values() if x['how']!='root')} tried",flush=True)
def entry(n,root=None):
    rng=np.random.default_rng(sum(map(ord,n))*7+len(st['order'])); t0=time.time(); rides=0; neigh=[(0.,None)] if root else near(n,4); res=[]
    for i,(d,m) in enumerate(neigh):
        y=np.array(Q['roots'][root] if root else st['done'][m]['y'],float); v=test(n,y,rng,root or m,8); rides+=8; res.append((X.price(v)-S.W(v,'real'),m,d,y,v))
    res.sort(key=lambda t:t[0]); _,m,d,y,v=res[0]; how='root' if root else 'taken'
    def final(y,how):
        nonlocal rides
        v=test(n,y,rng,n); rides+=OF; w=S.tell(v)
        if w['real']<NEED: return None
        k=[o['key0'] for o in v if S.real(o) and o.get('key0')]; return dict(solved=True,how=how,real=w['real'],good=w['good'],whole=w['whole'],nose=w['nose'],high=w['high'],y=[round(float(a),4) for a in y],key=[round(float(a),3) for a in np.mean(k,0)],rides=rides,seconds=round(time.time()-t0),**({'from':m,'dist':round(d,2)} if m else {}))
    if S.W(v,'real')>=5:
        o=final(y,how)
        if o: return save(n,o)
    y0=y.copy(); sp=SPREAD[FREE]; sig=SIG; mu=LAM//2; w=np.log(LAM/2+.5)-np.log(np.arange(1,mu+1)); w/=w.sum(); road=[]; best=(S.W(v,'real')/8,y.copy())
    for g in range(1,G+1):
        z=rng.normal(0,1,(LAM//2,len(FREE))); z=np.concatenate([z,-z]); ys=np.repeat(y[None],LAM,0); ys[:,FREE]+=sig*sp*z; a=draw(n,R,rng); r=S.ride([(q,b) for q in ys for b in a],PLAN); log(n,f'{n}#{g}',r); rides+=len(r)
        own=[r[i*R:(i+1)*R] for i in range(LAM)]; c=[X.price(o)-2*S.W(o,'real')/R+FAR*float(np.mean(((q[FREE]-y0[FREE])/sp)**2)) for o,q in zip(own,ys)]; o=np.argsort(c)[:mu]; y=y.copy(); y[FREE]+=sig*sp*(w[:,None]*z[o]).sum(0)*1.0; sig*=.95; road.append([S.W(r,'whole'),S.W(r,'real'),S.W(r,'good')])
        if g in LOOKS or (g>=2 and road[-1][1]>=.55*len(r)):
            v=test(n,y,rng,f'{n}#{g}m'); rides+=OF; k=S.W(v,'real')
            if k/OF>best[0]: best=(k/OF,y.copy())
            if k>=NEED:
                f=final(y,'searched')
                if f: f['road']=road; return save(n,f)
            if g>=6 and sum(q[1] for q in road)<=2: break
    save(n,dict(solved=False,how='root' if root else 'searched',real=round(best[0]*OF),y=[round(float(a),4) for a in best[1]],key=st['keys'][n],road=road,rides=rides,seconds=round(time.time()-t0),**({'from':m,'dist':round(d,2)} if m else {})))
def keys():
    """The key of every entry without misses: what is felt as the button goes down."""
    n=[e for e in E if e not in st['keys']]
    if not n: return
    v=S.ride([(np.zeros(N),dict(low=e,hand=dict(press=press(e),off=0.,gap=.35),miss={})) for e in n],PLAN)
    for e,o in zip(n,v):
        if o.get('key0'): st['keys'][e]=o['key0']
    json.dump(st,open(STATE,'w')); print('keys of',len(st['keys']),'entries',flush=True)
def lane():
    while True:
        with lock:
            r=[n for n,e in E.items() if e.get('root') and n not in st['done'] and n not in busy and n in st['keys']]; n=None; tried=sum(1 for x in st['done'].values() if x['how']!='root')+sum(1 for b in busy if not E[b].get('root'))
            if r: n=r[0]
            elif solved() and tried<MOST:
                s=solved(); a=[(min(far(st['keys'][e],d['key']) for d in s.values()),e) for e in E if e in st['keys'] and e not in st['done'] and e not in busy and not E[e].get('root')]; n=min(a)[1] if a else None
            elif tried>=MOST: return
            if n: busy.add(n)
        if n is None:
            if not busy: return
            time.sleep(2); continue
        try: entry(n,E[n].get('root'))
        finally:
            with lock: busy.discard(n)
if __name__=='__main__':
    keys(); T=[threading.Thread(target=lane) for _ in range(LANES)]; [t.start() for t in T]; [t.join() for t in T]
    s=solved(); a=[d for d in st['done'].values() if d['how']!='root']; print('tried',len(a),'solved',sum(d['solved'] for d in a),'| roots',sum(d['solved'] for d in st['done'].values() if d['how']=='root'),'of',sum(d['how']=='root' for d in st['done'].values()))
