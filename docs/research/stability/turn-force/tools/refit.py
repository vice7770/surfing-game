# refit.py TRAIN TEST [out.json] [lam]: the law of the water fitted again with deep and loaded turns, and tried on rides it has not seen. TRAIN and TEST: "lift-m1:1 low-m1:3,4,5 ..." (rows of onestep.ts in $TF/one, waves by the run's own list)
# The form is the game's (`waterLaw.ts`): 26 terms, a set for each stance and one more for a slow board; pulled toward today's weights where the rides say nothing. LOAD=1: seven terms more, by what the feet carry beyond a steady turn of that lean.
import sys,os,json,re,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from fit import *
TF=os.environ['TF']+'/'; HERE=os.path.dirname(os.path.abspath(__file__)); AT=(0,.195,.3); LOAD=int(os.environ.get('LOAD','0')); CLAMP=json.loads(os.environ.get('CLAMP','[1.25,3.5,1.3,2.5,3.0,0.5]'))
def old():
    s=open(HERE+'/../../../../../src/physics/waterLawData.ts').read(); s=s[s.index('WATER_LAWS'):]; s=s[s.index('= [')+2:]; s=re.sub(r'//.*','',s).replace(';',''); s=re.sub(r'(\w+):',r'"\1":',s); s=re.sub(r',(\s*[\]}])',r'\1',s)
    return [(np.array(l['law']),np.array(l['slow'])) for l in json.loads(s)]
def rows(spec):
    out=[]
    for x in spec.split():
        f,_,w=x.partition(':'); a=read(TF+'one/'+f+'.f32'); R=[json.loads(l) for l in open(TF+'runs/'+f+'.jsonl')]; W=[l['wave'] for l in R if l.get('kind')=='ride']
        wave=np.array(W)[col(a,'ride').astype(int)-1]
        if w: a=a[np.isin(wave,list(map(int,w.split(','))))]
        out.append(a)
    a=np.concatenate(out)
    return a[(col(a,'v')>2.5)&(abs(col(a,'x2'))<1.2)&(abs(col(a,'x0'))<1.3)&(col(a,'k')>6)&(col(a,'load')>.25)]
def T26(a,cl=CLAMP):
    h=lambda v,m: np.clip(v,-m,m); x=[col(a,f'x{i}') for i in range(10)]; v=col(a,'v')
    p,pd,t,td,r,b=(h(x[i],m) for i,m in zip((0,1,2,3,4,5),cl)); w=h(v-10,4)/5; A=abs(p); q=abs(t)
    F=[p,p*A,p**3,pd,pd*A,pd*p*p,b,b*A,b*p*p,r,r*A,r*p*p,t,t*q*q,td,td*q,p*w,p*A*w,b*w,r*w,pd*w,b*A*w,x[6],x[7],x[8],x[9]/100]
    if LOAD:
        e=excess(a); F+=[e*p,e*p*A,e*t,e*r,e*b,e*x[6],e*x[8]]
    return np.stack(F,1)
def excess(a):
    """what the feet carry beyond a steady turn at that lean, body weights"""
    return np.clip(col(a,'load')-np.sqrt(1+(0.8*np.tan(np.clip(abs(col(a,'x2')),0,1.0)))**2),-.6,.8)
def slow(a): return np.clip((9-col(a,'v'))/3,0,1)
def share(a):
    d=np.clip(col(a,'depth'),0,.3); g=np.zeros((len(a),3)); lo=d<.195
    g[lo,1]=d[lo]/.195; g[lo,0]=1-g[lo,1]; g[~lo,2]=(d[~lo]-.195)/.105; g[~lo,1]=1-g[~lo,2]; return g
def big(a,cl=CLAMP):
    F=T26(a,cl); s=slow(a)[:,None]; g=share(a); return np.concatenate([np.concatenate([F*g[:,[k]],F*s*g[:,[k]]],1) for k in range(3)],1)
def oldW(n): return np.concatenate([np.concatenate([np.vstack([l,np.zeros((n-26,4))]),np.vstack([s,np.zeros((n-26,4))])]) for l,s in old()])
def solve(a,lam):
    X=big(a); n=X.shape[1]//6; W0=oldW(n); Y=target(a)-X@W0
    b=np.minimum(14,(abs(col(a,'x2'))*D//5).astype(int)); cnt=np.bincount(b,minlength=15); w=1/np.sqrt(np.maximum(cnt[b],400)); w/=w.mean()
    cut=np.array([90,18,25,5.]); Y=np.clip(Y,-cut,cut); s=np.sqrt((X**2*w[:,None]).mean(0))+1e-9; Z=X/s
    for it in range(4):  # Huber
        if it==0: k=np.ones_like(Y)
        else:
            E=Y-Z@V; c=1.35*np.median(abs(E),0)/.675; k=np.minimum(1,c/np.maximum(abs(E),1e-9))
        V=np.stack([np.linalg.solve((Z*(w*k[:,q])[:,None]).T@Z+lam*len(X)*np.eye(Z.shape[1]),(Z*(w*k[:,q])[:,None]).T@Y[:,q]) for q in range(4)],1)
    return W0+V/s[:,None]
if __name__=='__main__':
    tr,te=rows(sys.argv[1]),rows(sys.argv[2]); lam=float(sys.argv[4]) if len(sys.argv)>4 else 1e-3; W=solve(tr,lam); print('train',len(tr),'test',len(te),'lam',lam)
    P=big(te)@W; show(te,[('law',law(te)),('new',P)],lambda a:abs(col(a,'x2'))*D,[0,5,10,15,20,25,30,35,40,45,50,55,62])
    print('by load, lean over 25'); m=abs(col(te,'x2'))*D>25; show(te[m],[('law',law(te)[m]),('new',P[m])],lambda a:col(a,'load'),[.6,.8,.9,1,1.1,1.2,1.3,1.4,1.6,1.8,2.1])
    if len(sys.argv)>3 and sys.argv[3]!='-':
        n=len(W)//6; json.dump([{'at':AT[k],'law':W[2*k*n:(2*k+1)*n].tolist(),'slow':W[(2*k+1)*n:(2*k+2)*n].tolist()} for k in range(3)],open(sys.argv[3],'w'))
