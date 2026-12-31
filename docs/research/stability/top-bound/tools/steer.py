"""Steering back onto a found turn (README, step 3b): asks the server (`top.ts`, do: 'steer') for rides with small misses, learns from them stretch by stretch how a miss and a correction carry on, works the answers out from the end backwards (a linear quadratic regulator with the senses 0.1 s late) and counts.
  python3 steer.py <desk> <out.json> <close starts as json> <fresh starts as json> <training starts as json>"""
import json,os,sys,time
import numpy as np
SENSES=int(os.environ.get('SENSES','2')); ROUNDS=int(os.environ.get('ROUNDS','4')); DESK,OUT=sys.argv[1:3]; CLOSE,FRESH,TRAIN=[json.loads(a) for a in sys.argv[3:6]]
HOLD,Z,M,D=3,32,6,np.pi/180; rng=np.random.default_rng(12); G=0; LOG=[]
LOT=np.array([.2,.2,.05,.05,.1,20.]); DEG=np.array([D/.2,D/.2,D/.05,D/.05,.1/6/.1,1.7/20])  # what a degree is of each part, in ones (legs: a sixtieth of their range, hips: 1.7 N m)
UNIT=np.array([.087]*3+[.05]*3+[.4]*3+[1.]*3+[.04]*3+[.4]*3+[.1,1.,.1,1.,.04,.4,.05,.6,.1,1.]+[4.]*3+[.3])
WISH=np.array([1.]*3+[1.]*3+[.5]*3+[1.]*3+[1.]*3+[1.]*3+[.05]*10+[0.]*4)
def note(*a): s=' '.join(str(x) for x in a); print(s,flush=True); LOG.append(s)
def ask(rides,table=None,log=False,hard=True):
    global G
    json.dump(dict(rides=rides,table=table,log=log,hard=hard),open(DESK+'/tmp-ask','w')); os.rename(DESK+'/tmp-ask',f'{DESK}/ask-{G}.json'); f=f'{DESK}/tell-{G}.json'; t=time.time()
    while not os.path.exists(f):
        if time.time()-t>5400: raise SystemExit('nobody answers')
        time.sleep(.1)
    v=json.load(open(f))['v']; G+=1
    if not log: return v,None
    raw=np.fromfile(f'{DESK}/tell-{G-1}.f32',np.float32).astype(float); out=[]; k=0
    for d in v: n=d['n']; out.append((raw[k:k+36*n].reshape(n,36),raw[k+36*n:k+42*n].reshape(n,6))); k+=42*n
    return v,out
def off(x,y):
    a=y[:4]*np.array([-1,-1,-1,1]); b=x[:4]; v=a[3]*b[:3]+b[3]*a[:3]+np.cross(a[:3],b[:3]); w=a[3]*b[3]-a[:3]@b[:3]; s=-2 if w<0 else 2
    return np.concatenate([s*v,[x[4]-y[4],x[5]-y[5],x[7]-y[7]],x[8:34]-y[8:34]])
def whole(v): return sum(1 for d in v if d.get('whole'))
def count(v): return f"whole {whole(v)} good {sum(1 for d in v if d.get('good'))} pass {sum(1 for d in v if d.get('pass'))} of {len(v)}"
def small(starts,n,deg,ticks): return [dict(s=starts[int(rng.integers(len(starts)))],ticks=int(rng.integers(-ticks,ticks+1)),miss=list(rng.uniform(-deg,deg,M)*DEG)) for _ in range(n)]
v0,f0=ask([dict(s=[0,0])],log=True,hard=False); S=f0[0][0]; end=int(round((v0[0]['at']+v0[0].get('both45',v0[0].get('to45',.3)))*60)); J=int(np.ceil(end/HOLD)); note('the found turn',{k:v0[0].get(k) for k in('nose','high','both45','whole','pass','by')},'ticks',len(S),'45 below at tick',end,'stretches',J)
DATA=[]  # rides as (z at each stretch, corrections at each stretch with the standing miss)
def take(rides,F):
    for r,(x,u) in zip(rides,F):
        n=min(len(x),len(S)); z=np.array([off(x[k],S[k])/UNIT for k in range(0,n,HOLD)]); w=np.array([u[min(k+1,len(u)-1)] for k in range(0,n,HOLD)])+np.array(r.get('miss',[0]*M)); DATA.append((z,w))
def fit(ridge=3.,hold=None):
    R=[]
    for j in range(J):
        X,Y,W=[],[],[]
        for i,(z,u) in enumerate(DATA):
            if (hold is not None and i%5==hold) or len(z)<=j+1: continue
            far=max(np.abs(z[j][:6]).max(),np.abs(z[j+1][:6]).max()); 
            if far>12: continue
            X.append(np.concatenate([z[j],u[j],u[j-1] if j>0 else np.zeros(M),u[j-2] if j>1 else np.zeros(M),[1]])); Y.append(z[j+1]); W.append(1/(1+(far/4)**2))
        X,Y,W=np.array(X),np.array(Y),np.array(W)[:,None]; n=X.shape[1]; P=np.eye(n)*ridge; P[-1,-1]=1e-3; base=np.zeros((n,Z)); base[:Z,:Z]=np.eye(Z)  # without knowledge a miss stays as it is
        C=base+np.linalg.solve(X.T@(W*X)+P,X.T@(W*(Y-X@base))); R.append((C[:Z].T,C[Z:Z+M].T,C[Z+M:Z+2*M].T,C[Z+2*M:Z+3*M].T,C[-1]))
    return R
def quality():
    # each fifth of the rides foretold by the others: 0.05 s and 0.1 s ahead, the share of what is off there that is not foretold; and how a miss grows by itself
    e1=[[] for _ in range(J)]; e2=[[] for _ in range(J)]; a1=[[] for _ in range(J)]; I=WISH>=.5
    for h in range(5):
        R=fit(hold=h)
        for i,(z,u) in enumerate(DATA):
            if i%5!=h: continue
            for j in range(min(J,len(z)-1)):
                if np.abs(z[j][:6]).max()>8 or np.abs(z[j+1][:6]).max()>12: continue
                U=lambda k:u[k] if k>=0 else np.zeros(M); st=lambda j,x:R[j][0]@x+R[j][1]@U(j)+R[j][2]@U(j-1)+R[j][3]@U(j-2)+R[j][4]; p=st(j,z[j]); e1[j].append(((p-z[j+1])[I]**2).mean()); a1[j].append((z[j+1][I]**2).mean())
                if j+2<min(J,len(z)) and np.abs(z[j+2][:6]).max()<=12: e2[j].append((((st(j+1,p)-z[j+2])[I]**2).mean(),(z[j+2][I]**2).mean()))
    m=lambda v:float(np.sqrt(np.mean(v))) if len(v) else float('nan')
    note('not foretold after 0.05 s, share, per 0.1 s of the turn',[round(m(e1[j])/m(a1[j]),2) for j in range(0,J,2)]); note('not foretold after 0.10 s, share',[round(m([x[0] for x in e2[j]])/m([x[1] for x in e2[j]]),2) for j in range(0,J-1,2)])
    R=fit(); W=np.sqrt(WISH); K=[j for j in range(J)]; gr=[]
    for j in K[:-1]: A=R[j+1][0]@R[j][0]; I6=np.array([0,1,2,3,4,5]+list(range(9,18))); gr.append(round(float(np.sqrt((np.linalg.svd(A[np.ix_(I6,I6)],compute_uv=False)**2).mean())),2))
    note('a miss grows in 0.1 s by itself: times (root mean square over all directions)',gr[::2]); note('the worst direction',[round(float(np.linalg.svd((R[j+1][0]@R[j][0])[np.ix_(I6,I6)],compute_uv=False)[0]),1) for j in K[:-1:2]])
def table(R,price,late=SENSES,last=3.,way=.3):
    n=Z+2*M; Q=np.zeros((n,n)); Q[:Z,:Z]=np.diag(WISH)*way; V=np.zeros((n,n)); V[:Z,:Z]=np.diag(WISH)*last; K=[None]*J
    for j in range(J-1,-1,-1):
        A,B0,B1,B2,_=R[j]; F=np.zeros((n,n)); H=np.zeros((n,M)); F[:Z,:Z]=A; F[:Z,Z:Z+M]=B1; F[:Z,Z+M:]=B2; F[Z+M:,Z:Z+M]=np.eye(M); H[:Z]=B0; H[Z:Z+M]=np.eye(M)
        K[j]=np.linalg.solve(np.eye(M)*price+H.T@V@H,H.T@V@F); C=F-H@K[j]; V=Q+C.T@V@C+price*K[j].T@K[j]
    rows=[]
    for j in range(J):
        g=np.zeros((M,Z+4*M+1))
        if j>=late:
            # what is off now, foretold from what was felt `late` stretches ago and from the corrections since; c: the standing part of the rules
            L=np.zeros((Z,Z+4*M+1)); L[:,:Z]=np.eye(Z)
            for i in range(j-late,j):
                A,B0,B1,B2,c=R[i]; L=A@L; L[:,-1]+=c
                for B,back in((B0,j-i),(B1,j-i+1),(B2,j-i+2)):
                    if back<=4: L[:,Z+M*(back-1):Z+M*back]+=B
            g=-K[j][:,:Z]@L; g[:,Z:Z+M]-=K[j][:,Z:Z+M]; g[:,Z+M:Z+2*M]-=K[j][:,Z+M:]
        g=g.copy(); g[:,:Z]/=UNIT; rows.append(g.tolist())
    return dict(late=late,S=S.tolist(),G=rows)
noise=lambda sd:(rng.normal(0,1,(J+16,M))*np.array([.4,.4,.5,.5,.5,.5])*sd).tolist()
close=[dict(s=[0,0])]+[dict(s=s) for s in CLOSE]+[dict(s=[0,0],ticks=k) for k in(-4,-2,2,4)]; fresh=[dict(s=FRESH[i%len(FRESH)],ticks=int(rng.integers(-6,7)),miss=list(rng.uniform(-5,5,M)*DEG)) for i in range(40)]; tries=small(TRAIN,60,3,3)
res=dict(open=dict(close=ask(close)[0],fresh=ask(fresh)[0],tries=ask(tries)[0])); note('as it stands: close',count(res['open']['close']),'| fresh',count(res['open']['fresh']),'| 60 like the training',count(res['open']['tries']))
best=None
for turn in range(ROUNDS):
    rides=small(TRAIN,260 if turn==0 else 160,3,3)
    for r in rides: r['noise']=noise(1. if turn==0 else .5)
    v,F=ask(rides,table=best and best[2],log=True,hard=False); take(rides,F); note(f'round {turn}: {len(DATA)} rides to learn from; whole among the new ones',count(v)); quality(); R=fit()
    for price in ((.3,1,3,10,30) if turn==0 else (.1,.3,1,3,10)):
        t=table(R,price); v,_=ask(tries,table=t); mean=float(np.mean([min(12,d['cost']) for d in v])); note(f'  price {price}: 60 like the training',count(v),'mean cost',round(mean,2))
        if best is None or (whole(v),-mean)>best[0]: best=((whole(v),-mean),price,t,turn)
c,_=ask(close,table=best[2]); f,_=ask(fresh,table=best[2]); res['steered']=dict(price=best[1],turn=best[3],tries=best[0],close=c,fresh=f); note('steered (round',best[3],'price',best[1],'): close',count(c),'| fresh',count(f))
# which of the three kinds of miss breaks it: the fresh rides again, each with one kind only
for name,keep in(('the start',('s',)),('the moments',('ticks',)),('the plan',('miss',))):
    some=[{**dict(s=[0,0]),**{k:v for k,v in q.items() if k in keep}} for q in fresh]; a,_=ask(some); b,_=ask(some,table=best[2]); res['only '+name]=[a,b]; note(f'  fresh with a miss of {name} only: as it stands',count(a),'| steered',count(b))
json.dump(dict(log=LOG,**res,table=best[2]),open(OUT,'w')); open(DESK+'/stop','w').write('')
