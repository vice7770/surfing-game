"""Today, the first law and the chosen one with surfers that push the water, on the seas all three have: python3 -I law.py puR:7 puL:7 pmR:3.5 pmT:3.5 [least time a ride lasts today for the turn, s]"""
import json, sys, glob, re, collections, statistics as st
sets=[a for a in sys.argv[1:] if ':' in a]; last=float(next((a for a in sys.argv[1:] if ':' not in a),6))
wrap=lambda x:(x+180)%360-180; u=lambda r:min(r['up'],12)
def rd(p,arm):
    D={}; S=set()
    for f in glob.glob(f'runs/{p}{arm}[ab]*.jsonl'):
        m=re.search(arm+r'([ab])(\d+)\.jsonl$',f)
        if not m: continue
        log=f.replace('runs/','logs/').replace('.jsonl','.log')
        try:
            if 'finished' not in open(log).read(): continue
        except OSError: continue
        S.add((m[1],m[2]))
        for l in open(f):
            r=json.loads(l); q=r.get('plan')
            if r['kind']=='approach' and q and 'climb' in r and r['end']!='cut off': D[(p,m[1],m[2],r['wave'],r['x'],q['dir'],q.get('stance','R2'),q['deg'])]=r
    return D,S
tot=collections.defaultdict(list)
def line(name,rows):
    # rows: (today, first, chosen)
    for i,n in ((0,'today'),(1,'first law'),(2,'chosen')):
        v=[u(r[i]) for r in rows]
        if not v: continue
        t=[u(r[0]) for r in rows]
        G=[r for r in rows if r[0]['up']>=last]
        d=[r[3]*(wrap(r[i]['climb'][40][0])-wrap(r[0]['climb'][40][0])) for r in G if len(r[i]['climb'])>40 and len(r[0]['climb'])>40]
        e=f"; nose at 4 s in the {len(d)} that last {last:g} s today {st.median(d):+.1f}, {sum(x<-10 for x in d)} lose more than 10" if i and len(d)>3 else ''
        print(f"{name:12s} {n:9s} {len(v):4d}  {st.mean(v):.2f} s  +{sum(b>a+.3 for a,b in zip(t,v))}/-{sum(b<a-.3 for a,b in zip(t,v))}  up 4/5/6/8/10 s {'/'.join(str(sum(x>k for x in v)) for k in (4,5,6,8,10))}{e}")
allr=[]
for s in sets:
    p,least=s.split(':'); least=float(least)
    (A,Sa),(B,Sb),(C,Sc)=rd(p,'now'),rd(p,'up'),rd(p,'arm'); S=Sa&Sb&Sc
    ks=[k for k in A if k in B and k in C and (k[1],k[2]) in S and (lambda c:c[2]>=least and (c[6] or 0)>=1 and c[19]<.5)(A[k]['climb'][min(2,len(A[k]['climb'])-1)])]
    rows=[(A[k],B[k],C[k],k[5]) for k in ks]; allr+=rows
    line(f"{p} {len({(k[2],k[3]) for k in ks})}w",rows)
if len(sets)>1:
    line('all',allr); n=len(allr)
    if n:
        for i,nm in ((0,'today'),(1,'first law'),(2,'chosen')): print(f"{nm:9s} of 100 up after 0..12 s: "+' '.join(str(round(100*sum(u(r[i])>=t for r in allr)/n)) for t in range(13)))
