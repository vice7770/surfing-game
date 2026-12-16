"""harm.py: section 34 step 3. The slower rise (Nset12) against the same balance without it, pair by pair: Crouch, Snap, Medium and Practice in Compress and standing tall. The kinds of fall, the turn at 1.0 and 1.5 s after the stick (T1), and the rides' length.
Run from the folder that holds rs/runs: python3 -I tools/harm.py [arm, default Nset12]"""
import json,statistics as st,sys,os
sys.dont_write_bytecode=True
sys.path.insert(0,__file__.rsplit('/',1)[0])
from rides import load as lrides,turned
R='rs/runs/'; arm=sys.argv[1] if len(sys.argv)>1 else 'Nset12'
med=lambda q: st.median(q) if q else float('nan')
def load(root,a,gs,seeds):
    D={}
    for g in gs:
        for s in seeds:
            p=f'{R}{root}/{a}/{g}/big_s{s}.jsonl'
            if not os.path.exists(p): continue
            Q={}; done=False
            for l in open(p):
                d=json.loads(l)
                if d['kind']=='ride': Q[(d['wave'],d['script'])]=d
                elif d['kind']=='summary':
                    if d['stand'] is not None: D[(g,s,d['wave'],d['script'])]=(d['fellAfterStand'],d['cause'],Q.get((d['wave'],d['script'])))
                elif d['kind']=='done': done=True
            if not done: print('   not complete:',p)
    return D
def kinds(D,ks):
    e=b=s=o=u=0
    for k in ks:
        t,c,q=D[k]
        if t is None: u+=1; continue
        if t<2: e+=1; continue
        i=int(t*60); v=[x for x in q['v'][max(0,i-36):max(0,i-17)] if x is not None] if q else []
        if v and st.median(v)<6: s+=1
        elif c=='balance': b+=1
        else: o+=1
    return e,b,s,o,u
f=lambda t:8 if t is None else min(8,t)
def cmp(nm,A,B,say=True):
    ks=sorted(set(A)&set(B))
    if not ks: print(f'{nm:30} no rides yet'); return None
    ea,eb=kinds(A,ks),kinds(B,ks); d=[f(B[k][0])-f(A[k][0]) for k in ks]
    more=(eb[0]+eb[1])-(ea[0]+ea[1]); room=max(2,0.02*len(ks))
    if say: print(f"{nm:30} {len(ks):3} rides | before 2 s / balance / stall / other / up  {'/'.join(map(str,ea)):>15} -> {'/'.join(map(str,eb)):<15} two kinds {more:+d} (room {room:.1f}) {'OK' if more<=room else 'OVER'} | middle {st.median(f(A[k][0]) for k in ks):.2f} -> {st.median(f(B[k][0]) for k in ks):.2f} mean {st.mean(f(A[k][0]) for k in ks):.2f} -> {st.mean(f(B[k][0]) for k in ks):.2f} | longer {sum(x>=0.25 for x in d)} shorter {sum(x<=-0.25 for x in d)}")
    return ks
def turn(nm,ra,a,rb,b,seeds):
    X={k:r for s in seeds for k,r in lrides(R+ra,a,[s],('T1',)).items()}; Y={k:r for s in seeds for k,r in lrides(R+rb,b,[s],('T1',)).items()}
    ks=sorted(set(X)&set(Y)); out=[]
    for t in (1.0,1.5):
        i=round(60*t); p=[(turned(X[k],i),turned(Y[k],i)) for k in ks]; p=[(x,y) for x,y in p if x is not None and y is not None]
        out.append(f"+{t}: {med([x for x,_ in p]):.1f} -> {med([y for _,y in p]):.1f} (pair by pair {med([y-x for x,y in p]):+.1f}, {len(p)})")
    print(f"{'   '+nm:30} the 1 s turn "+' | '.join(out))
G=('T1','T2','C')
B=list(range(4,11))
cmp('Crouch, Big, turns, climbs',load('slk','B0ta',G,B),load('nvrk',arm,G,B)); turn('Crouch','slk','B0ta','nvrk',arm,[s for s in B if os.path.exists(f'{R}nvrk/{arm}/T1/big_s{s}.jsonl')])
for nm,sea,(c,t,u),(zc,zt,zu) in (('Medium',[101,103],('nvrm','nvrmt','nvrmu'),('slm','nvm','nvusm')),('Practice',[201,202],('nvrp','nvrpt','nvrpu'),('slp','nvp','nvusp'))):
    a,b=load(zc,'B0ta',('S','T1','T2','C','U'),sea),load(c,arm,('S','T1','T2','C','U'),sea)
    cmp(f'{nm}, Compress, all',a,b)
    for g in ('S','T1','T2','C','U'): cmp(f'   {g}',{k:v for k,v in a.items() if k[0]==g},{k:v for k,v in b.items() if k[0]==g})
    turn(f'{nm}, Compress',zc,'B0ta',c,arm,sea)
    a,b=load(zt,'N35h',G,sea),load(t,arm,G,sea); ua,ub=load(zu,'N35h',('U',),sea),load(u,arm,('U',),sea)
    cmp(f'{nm}, tall, turns and climbs',a,b); turn(f'{nm}, tall',zt,'N35h',t,arm,sea); cmp(f'{nm}, tall, steering',ua,ub)
a={**load('nvq','N35h',('Q','J'),[4,5])}; b={**load('nvrq',arm,('Q','J'),[4,5])}; cmp('Snap',a,b)
