# beside.py TAG [kind=top|snap] [n]: every ride's best turn at the top beside the clips' own range, in the time map's measures; then the share of hands inside the range, and the best rides one by one
import sys; sys.path.insert(0,sys.path[0]); from lib import *
RANGE={'top':{'C0-T1':(.38,.50),'T1-T3':(.22,.30),'T2-T4':(.21,.28),'T1-T5':(.38,.50),'T1-T6':(.73,1.02),'rise':(2.0,3.3),'climbed':(1.3,1.9),'noseUp':(30,58)},
       'snap':{'C0-T1':(.44,.63),'T1-T3':(.17,.22),'T2-T4':(0,.13),'T1-T5':(.21,.30),'T1-T6':(.40,.58),'rise':(1.8,3.2),'climbed':(1.1,1.8),'noseUp':(43,92)}}
WORD={'noseUp':'highest nose','C0-T1':'bottom to highest nose','T1-T3':'to level','T2-T4':'30 up to 30 below','T1-T5':'to 45 below','T1-T6':'stops turning','rise':'hips rise, m/s','climbed':'hips climb, m'}
tag=sys.argv[1]; kind=sys.argv[2] if len(sys.argv)>2 else 'top'; N=int(sys.argv[3]) if len(sys.argv)>3 else 8; K=RANGE[kind]; SLACK=.15
def best(r):
    b=None
    for m in r.tops:
        M=m['measures']
        if (M.get('noseUp') or 0)<25: continue
        s=sum(M.get(k) is not None and K[k][0]*(1-SLACK)<=M[k]<=K[k][1]*(1+SLACK) for k in K); g=sum(M.get(k) is not None for k in K)
        if b is None or (s,g)>(b[0],b[1]): b=(s,g,m)
    return b
R=runs(tag); arms=sorted({r.arm for r in R},key=lambda a:a!='today')
for a in arms:
    L=[r for r in R if r.arm==a]; T=[(best(r),r) for r in L]; T=[x for x in T if x[0]]
    print(f'\n**{a}: {len(L)} rides, {len(T)} with a nose 25 up or more**\n\n| measure | clips | middle | came at all | inside |\n|---|---|---|---|---|')
    for k in K:
        V=[b[2]['measures'].get(k) for b,_ in T]; H=[v for v in V if v is not None]
        print('| %s | %.2f to %.2f | %s | %d | %d (%.0f %%) |'%(WORD[k],*K[k],'%.2f'%S.median(H) if H else '-',len(H),sum(K[k][0]<=v<=K[k][1] for v in H),100*sum(K[k][0]<=v<=K[k][1] for v in H)/len(L)))
    T.sort(key=lambda x:(-x[0][0],-x[0][1]))
    for b,r in T[:N]:
        M=b[2]['measures']; t1=b[2]['moments']['T1']['t']; i=at(r,t1)
        print(f"{b[0]} of {len(K)} | {r.sea} {r.wave} | {r.name} | top at {t1:.2f} s, face {r.c('face')[i]:.2f}, {r.c('through')[i]:.1f} m/s, lean {r.c('bank')[i]:.0f}, load {r.c('load')[i]:.1f} | "+', '.join(f'{k} {M[k]:.2f}' if M.get(k) is not None else f'{k} -' for k in K)+f" | fell {'-' if r.fell is None else f'{r.fell-t1:+.2f} {r.test}'}")
