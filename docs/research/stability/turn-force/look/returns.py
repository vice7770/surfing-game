"""python3 returns.py cross.jsonl [extra.jsonl ...]"""
import json,sys,math,statistics as st
from collections import defaultdict
cases=defaultdict(list)
for file in sys.argv[1:]:
    for row in map(json.loads,open(file)):
        cases[row['speed'],row['stance'],row['tilt']].append(row)
thresholds={}
for k,rows in cases.items():
    by=defaultdict(list)
    for r in rows:by[r['ask']].append(r)
    g=sorted(by)
    counts={a:sum(r['up']!=None for r in by[a]) for a in g}
    print(k,len(rows),g[0],''.join(str(counts[a]) for a in g),end=' ')
    for n in [2,3,1]:
        ok=[a for a in g if counts[a]>=n]
        continuous=[]
        for a in g:
            if a not in ok:break
            continuous.append(a)
        for tag,S in [('last',ok),('line',continuous)]:
            thresholds[(*k,n,tag)]=max(S,default=None)
        if ok:
            a=max(ok)
            print(f"{n}: {max(continuous,default=0)}-{a} ({counts[a]}/{len(by[a])})",end=' ')
        else: print(f"{n}: ---",end=' ')
    print()
for n in (2,3):
    for tag in ('last','line'):
        pairs=[(t,x-thresholds[v,s,0,n,tag]) for (v,s,t,j,m),x in thresholds.items() if j==n and m==tag and t and x and thresholds.get((v,s,0,n,tag))]
        if pairs:
            print(n,tag,len(pairs),'pairs to level. MAE plumb / normal',*[round(st.mean(abs(dx+b*t) for t,dx in pairs),2) for b in (0,1)],'shift',round(sum(t*dx for t,dx in pairs)/sum(t*t for t,dx in pairs),2))
            for v in (4.5,6,8):
                sub=[(t,x-thresholds[v,s,0,n,tag]) for (w,s,t,j,m),x in thresholds.items() if j==n and m==tag and w==v and t and x and thresholds.get((v,s,0,n,tag))]
                print(v,sub)
for v in [4.5,6,8]:
    x=[r for k in cases if k[0]==v for r in cases[k]]
    if not x:continue
    print('v',v,len(x),'max lean err',max(abs(r['release']-r['ask']) for r in x),'median / max abs last moment',st.median(abs(r['lastMoment']) for r in x),max(abs(r['lastMoment']) for r in x))
    for cutoff in [None,30,10]:
        sub=[r for r in x if not cutoff or abs(r['lastMoment'])<=cutoff]
        print('moment limit',cutoff,len(sub),'pred errors',[(b,sum((r['release']+b*r['tilt']<=math.degrees(math.atan(v*v/9.81/4.5)))!=(r['up'] is not None) for r in sub)) for b in (0,1)])

for n in [2,3]:
    for tag in ('last','line'):
        rows=[(v,s,t,x) for (v,s,t,j,m),x in thresholds.items() if j==n and m==tag and x]
        print(n,tag,'against formula',len(rows),*[round(st.mean(abs(x+b*t-math.degrees(math.atan(v*v/9.81/4.5))) for v,s,t,x in rows),2) for b in (0,1)])
for t in (0,6,10,-6,-10):
    for s in ('stand','compress'):
        by=[r for r in cases[4.5,s,t] if r['ask'] in [16,20,24,32,34,36]]
        print(t,s,''.join(str(int(r['up']!=None)) for r in by))
for cutoff in [None,30,10]:
    sub=[r for k in cases if k[2] for r in cases[k] if not cutoff or abs(r['lastMoment'])<=cutoff]
    print('tilt only moment limit',cutoff,len(sub),'pred errors',[(b,sum((r['release']+b*r['tilt']<=math.degrees(math.atan(r['speed']**2/9.81/4.5)))!=(r['up'] is not None) for r in sub)) for b in (0,1)])
