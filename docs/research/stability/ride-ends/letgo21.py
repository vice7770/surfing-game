"""letgo21.py <folder with the rides>: the hand that keeps the nose at 47 to 67 degrees with the stick, beside the same hand that holds the stick over for two seconds and then lets it go for good (`t`), and beside one second of stick (`rep`), on the same waves. New rise, 18 seas (`new15`, the order-15 rides). Down = fall, or the own crest 2 m past."""
import json,glob,sys,collections,os
from math import comb
from base21 import med,life
F=sys.argv[1]; E=collections.defaultdict(dict); N={}
for f in sorted(glob.glob(F+'/*n.jsonl')):
    z=os.path.basename(f)[0]; sea=int(os.path.basename(f)[1:-7])
    for l in open(f):
        if '"kind":"end"' in l:
            e=json.loads(l)
            if e.get('start',0)!=0 or e.get('stand') is None: continue
            E[(z,sea,e['wave'])][e['style']]=life(e)
        elif '"kind":"p"' in l: pass
print(len(E),'waves; hands there:',sorted({h for v in E.values() for h in v})[:60])
def sign(a,b):
    n=a+b; return 1.0 if n==0 else min(1,2*sum(comb(n,k) for k in range(0,min(a,b)+1))/2**n)
P=[('l2-0.2+path','l2-0.2t+path'),('l2-0.5+path','l2-0.5t+path'),('l2-1+path','l2-1t+path'),('p3i-0.2+path','p3i-0.2t+path'),('p3i-1+path','p3i-1t+path'),('p3r-0.2+path','p3r-0.2t+path'),('p3r-1+path','p3r-1t+path'),('l2-1+path','rep-left+path'),('l2-1+path','rep-right+path')]
for z in 'BM':
    print('==',z,sum(k[0]==z for k in E),'waves'); tot=collections.Counter(); W=collections.defaultdict(lambda:[0,0]); n=0
    for a,b in P:
        q=[(k,v[a],v[b]) for k,v in E.items() if k[0]==z and a in v and b in v]
        if not q: continue
        s=[]
        for t in(3,4,5):
            x=sum(p is not None and p<t for _,p,_ in q); y=sum(p is not None and p<t for _,_,p in q); s.append(f'{t} s {x} / {y}')
            if not b.startswith('rep'): tot[t,0]+=x; tot[t,1]+=y
        if not b.startswith('rep'):
            n+=len(q)
            for k,p,r in q: W[k][0]+=(p is not None and p<5); W[k][1]+=(r is not None and r<5)
        lo=sum((p or 9)-(r or 9)>.3 for _,p,r in q); hi=sum((r or 9)-(p or 9)>.3 for _,p,r in q)
        print(f"  {a:14s} / {b:15s} {len(q):3d} waves, down by: "+', '.join(s)+f' | the one let go lasts 0.3 s longer on {hi}, shorter on {lo}')
    print(f"  all seven pairs, {n} rides each: down by "+', '.join(f'{t} s {tot[t,0]} held, {tot[t,1]} let go' for t in(3,4,5))+f" | by wave, down by 5 s: fewer let go on {sum(b<a for a,b in W.values())}, more on {sum(b>a for a,b in W.values())}, chance {sign(sum(b<a for a,b in W.values()),sum(b>a for a,b in W.values())):.3f}")
