# python3 live-split.py live-<tag>.json: where the engine's graphics time goes. Every block of half a second is held against the mean of its
# neighbours of the other state, so what comes and goes on the card or in the sea falls out.
import json,sys,random,statistics as S
R=json.load(open(sys.argv[1])); random.seed(1)
print('the game:',' | '.join(sorted({r.get('waves','not noted: older than 24 December 2026, 07:20 UTC') for r in R})))
def blocks(r):
    B={}
    for name,ms,*_ in r['gpuRows']:
        if isinstance(name,str): B.setdefault(name,[]).append(ms)
    return sorted((int(n.split(':')[1]),n.split(':')[0],S.median(v)) for n,v in B.items() if len(v)>8)
def less(B,a,b):
    d=[]
    for k,w,m in B:
        if w!=a: continue
        left=[x for x in B if x[1]==b and x[0]<k]; right=[x for x in B if x[1]==b and x[0]>k]
        near=([left[-1]] if left and k-left[-1][0]<7 else [])+([right[0]] if right and right[0][0]-k<7 else [])
        if near: d.append(m-S.mean(x[2] for x in near))
    boot=sorted(S.median(random.choices(d,k=len(d))) for _ in range(2000)) if len(d)>3 else [float('nan')]*2000
    return f"{S.median(d):+.2f} ms ({boot[50]:+.2f} to {boot[1949]:+.2f}, {len(d)} blocks)" if d else '-'
for r in R:
    B=blocks(r); print(r['round'],r['arm'],r['part'],{w:round(S.median(m for _,v,m in B if v==w),2) for w in ('all','corners','undrawn','still','base','steps','old','new') if any(v==w for _,v,_ in B)},'load',r['load'],'sea',r['seaPace'])
    if any(v=='base' for _,v,_ in B) and not any(v=='steps' for _,v,_ in B):
        for v in sorted({v for _,v,_ in B}-{'base'}): print(f"   {v:12} against today",less(B,v,'base'))
        continue
    if any(v=='old' for _,v,_ in B):
        for name,a,b in (('old','old','undrawn'),('new','new','undrawn'),('saved','old','new')): print(f"   {name:10}",less(B,a,b))
        continue
    if any(v=='steps' for _,v,_ in B):
        for name,a,b in (('movement','steps','base'),('drawing','base','undrawn')): print(f"   {name:10}",less(B,a,b))
        continue
    for name,a,b in (('pixels','all','corners'),('corners','corners','undrawn'),('movement','undrawn','still'),('all three','all','still')): print(f"   {name:10}",less(B,a,b))
