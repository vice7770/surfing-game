"""Wide tries in place of small ones (README, "Practice"): many whole movements ridden on from one copy as the button goes down, so that it is known for every start, misses and all, which of them turn it; a small set that covers the most starts is kept; what is felt as the button goes down then may tell which of them to take (`chooser.py`; it does not).
usage: choice.py <config.json>   as for `practice.py`; wave; more: file of `exist.py` whose movements join the set to choose from; wide, few (starts and movements kept), until (a function of the caller says when to stop)
Writes `<out>-wide.json`, `<out>-few.json`, `<out>-test.json`: { ys or kept, rides: [{ ride, felt, real, good, pay, high, nose: a number a movement }] }; begun again it goes on."""
import json,os,sys
import numpy as np
from importlib.machinery import SourceFileLoader
T=SourceFileLoader('practice',os.path.join(os.path.dirname(os.path.abspath(__file__)),'practice.py')).load_module(); S,B,C,M=T.S,T.B,T.C,T.M; N=130; SPREAD=np.array([.6,.6]+[.3]*7+[.35]*21+[.12]*98+[.5,.5]); FREE=np.r_[1:30,N-2:N]; NONE=dict(sizes=[31,7],w=[0.]*(31*7+7))
def crowd(seed=11,drawn=29,sig=.8):
    """What may be kept: nothing added to the fit; the movements that hold; those a search found for other states; random ones round the fit. ('add', numbers) or ('whole', numbers)."""
    r=np.random.default_rng(seed); tests={d['name'] for d in B.L if d['test']}; a=[('add',np.zeros(N))]+[('whole',np.array(M[n]['y'],float)) for n in sorted(M)]
    if C.get('more'): a+=[('whole',np.array(o['y2'],float)) for n,o in json.load(open(C['more'])).items() if o.get('found') and n not in tests]
    for _ in range(drawn): d=np.zeros(N); d[FREE]=sig*SPREAD[FREE]*r.normal(size=len(FREE)); a.append(('add',d))
    return a
def told(way,base): y=base+way[1] if way[0]=='add' else way[1].copy(); y[0]=base[0]; return [round(float(v),5) for v in y]
def ride(starts,ways):
    """Every start with every movement; the first rides from the beginning, the others from its copy."""
    v=S.ride([(np.array(told(ways[0],T.BASE[q['low']])),dict(q,net=0,dice=1,others=[told(w,T.BASE[q['low']]) for w in ways[1:]])) for q in starts],B.PLAN,chunk=C.get('block',10),more=dict(nets=[NONE],steps=True)); out=[]
    for q,d in zip(starts,v):
        a=[d]+d.get('twins',[])
        if len(a)==len(ways) and d.get('steps') and d['steps']['o']: out.append(dict(ride=q,felt=d['steps']['o'][0],key=d.get('key0'),real=[int(S.real(x)) for x in a],good=[int(bool(x.get('good'))) for x in a],pay=[round(sum(x['steps']['r']),3) for x in a],high=[x['high'] for x in a],nose=[x['nose'] for x in a]))
    return out
def keep(f,d): json.dump(d,open(f+'.tmp','w')); os.replace(f+'.tmp',f)
def cover(rides,n):
    """The n movements that turn the most starts between them, the first always; where two are level the better paid."""
    R=np.array([x['real'] for x in rides],float); A=np.array([x['pay'] for x in rides]); k=[0]
    while len(k)<n: has=R[:,k].max(1); w=[-1. if j in k else np.maximum(has,R[:,j]).mean()+.02*A[:,j].mean()+.1*R[:,j].mean() for j in range(R.shape[1])]; k.append(int(np.argmax(w)))
    return k
def main(until=lambda part:False):
    O=C['out_choice']; ways=crowd(); w=C.get('wave','m1-4'); pool=[d['name'] for d in B.L if not d['test'] and T.wv(d['name'])==w]; f=O+'-wide.json'; Z=json.load(open(f)) if os.path.exists(f) else dict(rides=[]); k=len(Z['rides'])//12
    while len(Z['rides'])<C.get('wide',48): r=np.random.default_rng(500+k); k+=1; Z['rides']+=ride([B.one(r,str(x)) for x in r.choice(pool,12,replace=False)],ways); keep(f,Z); print('wide',len(Z['rides']),'turned by any',np.mean([max(x['real']) for x in Z['rides']]).round(2),'by the fit',np.mean([x['real'][0] for x in Z['rides']]).round(2),flush=True)
    kept=cover(Z['rides'],C.get('few',16)); few=[ways[i] for i in kept]; f=O+'-few.json'; Y=json.load(open(f)) if os.path.exists(f) else dict(kept=kept,ways=[(a,b.tolist()) for a,b in few],rides=[]); kept=Y['kept']; few=[(a,np.array(b)) for a,b in Y['ways']]; print('kept',kept,flush=True)
    f=O+'-test.json'; X=json.load(open(f)) if os.path.exists(f) else None; k=len(Y['rides'])//40
    while X is None and not until('few'): r=np.random.default_rng(900+k); k+=1; Y['rides']+=ride([B.one(r,str(x)) for x in r.choice(pool,40,replace=False)],few); keep(O+'-few.json',Y); print('few',len(Y['rides']),'turned by any',np.mean([max(x['real']) for x in Y['rides']]).round(2),'by the fit',np.mean([x['real'][0] for x in Y['rides']]).round(2),flush=True)
    if X is None: r=np.random.default_rng(515); X=dict(kept=kept,rides=ride([B.one(r,a) for a in T.tests([w]) for _ in range(4)],few)); keep(f,X)
    print('test',len(X['rides']),'turned by any',sum(max(x['real']) for x in X['rides']),'by the fit',sum(x['real'][0] for x in X['rides']),flush=True)
if __name__=='__main__': T.staff(1); main()
