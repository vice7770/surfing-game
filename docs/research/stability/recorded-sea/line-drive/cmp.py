"""cmp.py <seeds> <rootA/armA> <rootB/armB> ...: the line drive's counts on the waves and drives every arm has ridden, side by side, and ride by ride against the first."""
import json,sys,statistics as st
seeds=sys.argv[1].split(','); arms=sys.argv[2:]
def load(p):
    R={};E={}
    for l in open(p):
        d=json.loads(l); k=(d.get('wave'),d.get('script'))
        if d['kind']=='ride': R[k]=d
        elif d['kind']=='summary': E[k]=d
    return {k:(E[k].get('fellAfterStand'),R[k]['v']) for k in R if k in E}
D={a:{} for a in arms}
for a in arms:
    root,arm=a.split('/')
    for s in seeds:
        try: L=load(f'runs/{root}/{arm}/U/big_s{s}.jsonl')
        except FileNotFoundError: continue
        for k,v in L.items(): D[a][(s,)+k]=v
keys=set.intersection(*[set(D[a]) for a in arms])
print(len(keys),'rides in common')
def back(f,v):
    n=int((f if f is not None else 8)*60); low=None
    for x in v[:n]:
        x=x or 0
        if low is None or x<low: low=x
        if low is not None and low<=6.5 and x>=low+2.5 and x>=7.5: return True
        if x>9 and low is not None and low>6.5: low=x
    return False
for a in arms:
    g=[D[a][k] for k in keys]
    f=[x[0] for x in g]
    e=sum(1 for x in f if x is not None and x<2); m=sum(1 for x in f if x is not None and 2<=x<8); u=sum(1 for x in f if x is None or x>=8)
    sp=[]
    for x,v in g:
        n=int((x if x is not None else 8)*60)
        sp.append(sum((v[i] or 0) if i<n and i<len(v) else 0 for i in range(300,480))/180)
    ends=[x if x is not None else 8 for x in f]
    print(f"{a:12s} before 2 s {e:3d} | 2-8 s {m:3d} | lasts {u:3d} | median end {st.median(ends):.1f} | mean v 5-8 s {st.mean(sp):.2f}")
b=arms[0]
for a in arms[1:]:
    d=[((D[a][k][0] if D[a][k][0] is not None else 8)-(D[b][k][0] if D[b][k][0] is not None else 8),k) for k in keys]
    same=sum(1 for x,_ in d if abs(x)<0.02); better=sorted([x for x in d if x[0]>=0.25],key=lambda x:-x[0]); worse=sorted([x for x in d if x[0]<=-0.25],key=lambda x:x[0])
    print(a,'against',b,': the same',same,'| later by 0.25 s or more',len(better),'| sooner',len(worse),'| longest gains',[f'{x:+.1f}' for x,_ in better[:8]],'losses',[f'{x:+.1f}' for x,_ in worse[:8]])
