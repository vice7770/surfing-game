"""press48.py: section 48(e). The one second turns (T1) on the held wave under several arms or drives, the same rides by wave and side, the first arm as the measure: up after 8 s (lost and new against it), the mean, the falls
(before 2 s; at speed by rule 9, under and past 100 deg of turning; out of speed; other), how far round 1.5 s after the stick, the speed. Run from the folder that holds rs/runs: python3 -I tools/press48.py name=root/arm ...
GROUP=T1|T2|C and SEAS=1,3,5,4 change what is read."""
import sys,statistics as st,os,json
sys.dont_write_bytecode=True
T=os.path.dirname(os.path.abspath(__file__))
src=open(T+'/harm.py').read().split("G=('T1','T2','C')")[0]
av=sys.argv; sys.argv=[av[0]]; __file__=T+'/harm.py'; exec(src); sys.argv=av
G=os.environ.get('GROUP','T1'); SE=[int(x) for x in os.environ.get('SEAS','1,3,5,4').split(',')]
def unwrap(h):
    o=[h[0]]
    for x in h[1:]: o.append(o[-1]+(((x-o[-1]+180)%360-180) if x is not None else 0))
    return o
L=[]
for a in av[1:]:
    n,p=a.split('=',1); r,m=p.rsplit('/',1); D=load(r,m,(G,),SE)
    L.append((n,{(k[1],k[2],k[3].split(':')[-1]):v for k,v in D.items()}))
K=sorted(set.intersection(*[set(D) for _,D in L])); print('rides an arm',len(K),'seas',sorted({k[0] for k in K}))
base=L[0][1]
def far(q,i): H=unwrap(q['h']); return abs(H[i]-H[min(60,len(H)-1)])
for n,D in L:
    c=dict(early=0,thrown=0,round=0,slow=0,other=0,up=0); ts=[]
    for k in K:
        t,cs,q=D[k]; ts.append(8 if t is None else min(8,t))
        if t is None or t>8: c['up']+=1; continue
        if t<2: c['early']+=1; continue
        i=int(t*60); v=[x for x in q['v'][max(0,i-36):max(0,i-17)] if x is not None]
        if v and st.median(v)<6: c['slow']+=1
        elif cs!='balance': c['other']+=1
        else: c['thrown' if max(abs(x-unwrap(q['h'])[min(60,len(q['h'])-1)]) for x in unwrap(q['h']))<100 else 'round']+=1
    both=[k for k in K if all(len(E[k][2]['v'])>150 for _,E in L)]
    h=st.mean(far(D[k][2],150) for k in both)
    sp=' '.join(f"{t}s {st.mean(D[k][2]['v'][int(t*60)] for k in Q):.1f}" for t in (2.5,3,4,5,6) for Q in [[k for k in K if all(len(E[k][2]['v'])>t*60 for _,E in L)]] if Q)
    lost=sum(1 for k in K if (base[k][0] is None or base[k][0]>8) and not(D[k][0] is None or D[k][0]>8)); new=sum(1 for k in K if not(base[k][0] is None or base[k][0]>8) and (D[k][0] is None or D[k][0]>8))
    print(f"{n:16} up {c['up']:2} (lost {lost}, new {new}) mean {st.mean(ts):.2f} | <2 s {c['early']:2} thrown {c['thrown']:2} past 100 {c['round']:2} slow {c['slow']:2} other {c['other']} | turned 1.5 s after the stick {h:.0f}° | speed {sp}")
