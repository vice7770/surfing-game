# byload.py SEA:WAVE,… edges TAG~word … : the same hands split by the feet's load in the 0.13 s from the stick on (as in the first ride named)
import sys,os; a=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x','x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; A=a; exec(src); a=A
W=a[0].split(','); E=[float(x) for x in a[1].split(',')]; G={}
for x in a[2:]:
    tag,w=x.split('~'); G[x]={}
    for r in runs(tag,sorted({q.split(':')[0] for q in W})):
        if f'{r.sea}:{r.wave}' not in W or not r.name.endswith(' '+w) or not r.name.startswith('time'): continue
        d=more(look(r),r); d['lost']=r.fell
        if d['thrown']: o=int(np.searchsorted(r.t,d['over']-1e-3)); d['at']=float(r.c('load')[o:o+4].mean()); d['ln']=abs(float(r.c('bank')[o]))
        G[x][r.sea,r.wave,r.name[:-len(w)-1]]=d
B=G[a[2]]
for lo,hi in zip([-1]+E,E+[9]):
    K=[k for k,d in B.items() if d['thrown'] and lo<=d['at']<hi]; print(f"load at the stick {lo} to {hi}: {len(K)} hands ({', '.join(f'{s} {sum(k[0]==s for k in K)}' for s in sorted({k[0] for k in K}))})")
    for x,o in G.items():
        H=[o[k] for k in K if k in o and o[k]['thrown']]; c=[d['c45'] for d in H if d.get('c45') is not None]
        print(f"   {x:9s} {len(H)} | 20/45 {sum(d.get('c20') is not None for d in H)}/{len(c)}, within 0.65 {sum(v<=.65 for v in c)}, middle {F(mid(c))} | down 1/2 s {sum(d['lost'] is not None and d['lost']-d['over']<=1 for d in H)}/{sum(d['lost'] is not None and d['lost']-d['over']<=2 for d in H)}")
