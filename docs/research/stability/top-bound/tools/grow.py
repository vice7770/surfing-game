"""The set grows (README, "A small set of movements"): again and again the low turn that no movement turns and that has the most such ones like it, with its nearest ones, gets a search of its own, begun from the movement of the set that does best there; the new movement rides all low turns of the search heap and joins the set.
usage: grow.py <config.json of skills.py> <set.json> <table.json> <log.jsonl> <until: UTC hour.minute or 0> <movements at most> <searches at once> [generations 16, tries 18, near 5, rides a low turn 3]
Goes on from what the files hold. A file <log>.stop ends it after the searches that are on."""
import json,math,os,sys,threading,time
import numpy as np
from importlib.machinery import SourceFileLoader
X=SourceFileLoader('cross',os.path.join(os.path.dirname(os.path.abspath(__file__)),'cross.py')).load_module(); S=X.S
SET,TAB,LOG,UNTIL,MOST,ATONCE=sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5],int(sys.argv[6]),int(sys.argv[7]); G,LAM,NEAR,R=[int(a) for a in (sys.argv[8:12]+['16','18','5','3'][len(sys.argv[8:12]):])]
M=json.load(open(SET)); T=json.load(open(TAB)); names=[q['low'] for q in T['rides']]; busy={}; lock=threading.Lock()
UN=np.array([8,.5,.2,6,6,.3]); WALL=[7,6,0,5,3,4]
here={}
for d in S.C['desks'].values():
    for f in os.listdir(d):
        if f.startswith('here-a'):
            for h in json.load(open(d+'/'+f)): here[h['name']]=h
def feel(n,soon=.8):
    """What is felt on low turn n when the crest is `soon` s away as felt."""
    c=np.array(here[n]['crest'],float)[:,1]; i=int(np.argmax(c<=soon)) if (c<=soon).any() else len(c)-1; return np.array(here[n]['feels'][i],float)[WALL]/UN
F=np.array([feel(n) for n in names]); DIST=np.sqrt(((F[:,None]-F[None])**2).mean(2))
def log(o): 
    with lock: open(LOG,'a').write(json.dumps(o)+'\n'); print(time.strftime('%H:%M',time.gmtime()),json.dumps({k:v for k,v in o.items() if k not in('each','taken','right','y')}),flush=True)
def pick():
    """The uncovered low turn with the most uncovered ones among its twelve nearest, and its nearest ones."""
    ok=X.count(M,T,True)[1]; un=~ok.any(0); tried={m['home'][0] for m in M}
    for i,n in enumerate(names):
        if n in tried or any(n in g for g in busy.values()): un[i]=False
    best=None
    for i in np.where(un)[0]:
        o=np.argsort(DIST[i])[1:13]; s=un[o].sum()-DIST[i][o].mean()
        if best is None or s>best[0]: best=(s,i)
    if best is None: return None
    i=best[1]; return [names[i]]+[names[j] for j in np.argsort(DIST[i])[1:NEAR+1]]
def search(k,group,rng):
    t=time.time(); at=[names.index(n) for n in group]; score=sorted((float(np.mean([X.paid(X.full(T['of'][m['name']][i])) for i in at])),j) for j,m in enumerate(M))[:3]; rides=X.draws(group,2,rng); first=[]
    for _,j in score:
        for d in(-3,0,3):
            y=np.array(M[j]['y'],float).copy(); y[:2]+=d/60/.03; first.append((X.price(S.ride([(y,q) for q in rides],M[j]['plan'])),j,y))
    c0,j,m=min(first,key=lambda f:f[0]); plan=json.loads(json.dumps(M[j]['plan']))
    if len(m)==130:
        # The two later feels join with answers of nothing; what they are measured against is the movement's own wall.
        m=S.wider(m); o=plan['own']; plan['mean']=[list(r[:7])+o['mean'][max(0,min(len(o['mean'])-1,i+round((plan['s0']-o['s0'])/X.STEP)))][7:] for i,r in enumerate(plan['mean'])]
    N=len(m); mu=LAM//2; w=np.log(LAM/2+.5)-np.log(np.arange(1,mu+1)); w/=w.sum(); me=1/(w**2).sum(); cs=(me+2)/(N+me+5); damps=1+cs; chi=math.sqrt(N)*(1-1/(4*N)); ps=np.zeros(N); sig=.8; road=[]
    spread=S.SPREAD
    for g in range(G):
        rides=X.draws(group,R,rng); z=rng.normal(0,1,(LAM,N)); z[0]=0 if g==0 else z[0]; xs=m+sig*spread*z; v=S.ride([(x,q) for x in xs for q in rides],plan); n=len(rides); own=[v[i*n:(i+1)*n] for i in range(LAM)]; o=np.argsort([X.price(x) for x in own])[:mu]; step=(w[:,None]*z[o]).sum(0); m=m+sig*spread*step
        ps=(1-cs)*ps+math.sqrt(cs*(2-cs)*me)*step; sig*=math.exp(min(.3,(cs/damps)*(np.linalg.norm(ps)/chi-1))); road.append([round(float(np.mean([X.price(x) for x in own])),2),round(X.price(own[int(o[0])]),2),S.W(v,'real')])
    end=S.ride([(m,q) for q in X.draws(group,4,rng)],plan); plan.pop('own',None); new=dict(name=f'm{k}',home=group,begun=M[j]['name'],plan=plan,y=[round(float(x),5) for x in m]); X.own(new,rng); new['at_home']=S.tell(end)
    each=[sum(S.real(o) for o in end[i*4:(i+1)*4]) for i in range(len(group))]; one={'rides':T['rides'],'of':{}}; X.table([new],one)
    with lock: T['of'].update(one['of']); M.append(new); json.dump(M,open(SET+'.tmp','w')); os.replace(SET+'.tmp',SET); json.dump(T,open(TAB+'.tmp','w')); os.replace(TAB+'.tmp',TAB); busy.pop(k)
    c,_,_=X.count(M,T); log(dict(new=new['name'],begun=new['begun'],kind=group,waves=sorted({S.LOWS[n]['wave'] for n in group}),first=round(c0,2),road=road[::3]+[road[-1]],real_of_4_each=each,at_home=new['at_home'],minutes=round((time.time()-t)/60,1),**c))
def over():
    if os.path.exists(LOG+'.stop') or len(M)>=MOST: return True
    if UNTIL!='0': h,mi=map(int,UNTIL.split('.')); g=time.gmtime(); a=(g.tm_hour-h)*60+g.tm_min-mi; return 0<=a<360
    return False
if __name__=='__main__':
    print(json.dumps(X.count(M,T)[0])); k=1+max([int(m['name'][1:]) for m in M if m['name'][0]=='m' and m['name'][1:].isdigit()]+[0]); th=[]
    while not over():
        th=[t for t in th if t.is_alive()]
        if len(th)<int(open(LOG+'.atonce').read()) if os.path.exists(LOG+'.atonce') else len(th)<ATONCE:
            with lock:
                g=pick()
                if g: busy[k]=g
            if g is None: break
            t=threading.Thread(target=search,args=(k,g,np.random.default_rng(1000+k))); t.start(); th.append(t); k+=1
        time.sleep(5)
    [t.join() for t in th]; log(dict(over=True,**X.count(M,T)[0]))
