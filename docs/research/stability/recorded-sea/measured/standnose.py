"""standnose.py <seas> <degs> <t0> <most lean> <least speed> <label=root/arm>...: how many starts are upright (|lean| <= most, speed >= least, 1.5 m or more ahead of the crest) for a tenth of a second with the nose past 80, 90, 100, 110, 120, within 1.2 s of the stick let go"""
import json,re,sys
seas=[int(x) for x in sys.argv[1].split(',')]; degs=sys.argv[2].split(','); t0=sys.argv[3]; BL=float(sys.argv[4]); VL=float(sys.argv[5]); arms=[x.split('=',1) for x in sys.argv[6:]]
KEY=lambda t: re.sub(r'c[\d.]+n[\d.]+','c',t)
def load(p):
    R={}
    for s in seas:
        try: L=open(f'{p}/V/big_s{s}.jsonl')
        except FileNotFoundError: continue
        for l in L:
            if '"ride"' in l[:20]:
                d=json.loads(l)
                if 'cm' in d and len(d['v'])>=37 and d['v'][36]>=4.5: R[(s,d['wave'],KEY(d['script']))]=d
    return R
A=[(n,load(p)) for n,p in arms]; K=sorted(set.intersection(*[set(a[1]) for a in A]),key=str); X=(70,80,90,100,110,120)
for n,R in A:
    tot={x:0 for x in X}; N=0
    for g in degs:
        c={x:0 for x in X}; m=0
        for k in K:
            if f'surf{t0}-{g}-' not in k[2]: continue
            d=R[k]; s=1 if re.search(r'\dL',k[2]) else -1
            j=next((i for i in range(40,len(d['h'])) if d['cm'][i]>=0 and d['cm'][i]%10 in (2,3) and d['st'][i]==0),None)
            if j is None: continue
            m+=1; best=-1; run=0
            for i in range(j,min(len(d['h']),j+72)):
                good=abs(d['b'][i])<=BL and d['v'][i]>=VL and (d['ah'][i] or -9)>=1.5
                run=run+1 if good else 0
                if run>=6: best=max(best,s*d['h'][i-3])
            for x in X: c[x]+=best>=x
        print(f'  {n:14s} let go at {g:3s} of {m:2d}: upright with the nose past '+', '.join(f'{x}: {c[x]}' for x in X))
