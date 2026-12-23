"""The same counts with a ride ended where the surfer goes over for good (lean past 45 deg and never back under it), not where the game calls the fall: python3 -I honest.py <least speed> <arm a> <glob a> <arm b> <glob b> [<least> <arm a> …]"""
import json, sys, glob, re, statistics as st
def rd(arm,g):
    D={}
    for f in [x for q in g.split(',') for x in glob.glob(f'runs/{q}.jsonl')]:
        n=f.split('/')[-1][:-6]; m=re.search(r'([ab]?)(\d+)$',n)
        for l in open(f):
            r=json.loads(l); p=r.get('plan')
            if r['kind']=='approach' and p and 'climb' in r and r['face']==arm and r['end']!='cut off': D[(re.sub(r'(now|up|[ab]|\d|finm|fnm|fin|fn)','',n),m[2],m[1] or 'a',r['wave'],r['x'],p['dir'],p.get('stance','R2'),p['deg'])]=r
    return D
def over(r):
    if r['end']!='fell': return min(r['up'],12)
    c=r['climb']; i=len(c)
    while i>0 and abs(c[i-1][4])>45: i-=1
    return min(r['up'],12,i/10) if i<len(c) else min(r['up'],12)
tot=[]
for q in range(1,len(sys.argv),5):
    least=float(sys.argv[q]); a,ga,b,gb=sys.argv[q+1:q+5]; A,B=rd(a,ga),rd(b,gb)
    ks=[k for k in A if k in B and (lambda c:c[2]>=least and (c[6] or 0)>=1 and c[19]<.5)(A[k]['climb'][min(2,len(A[k]['climb'])-1)])]
    for name,u in (('as the game calls it',lambda r:min(r['up'],12)),('until they go over',over)):
        g=[(u(A[k]),u(B[k])) for k in ks]
        if name[0]=='u': tot+=g
        print(f"{ga:9s} {b} {name:22s} {len(g)} rides: {st.mean(x for x,_ in g):.2f} -> {st.mean(y for _,y in g):.2f} s, longer {sum(y>x+.3 for x,y in g)}, shorter {sum(y<x-.3 for x,y in g)}; up at 4/5/8/10 s {'/'.join(str(sum(x>t for x,_ in g)) for t in (4,5,8,10))} -> {'/'.join(str(sum(y>t for _,y in g)) for t in (4,5,8,10))}")
g=tot; n=len(g); print(f"all, until they go over: {n} rides {st.mean(x for x,_ in g):.2f} -> {st.mean(y for _,y in g):.2f} s, longer {sum(y>x+.3 for x,y in g)}, shorter {sum(y<x-.3 for x,y in g)}; of 100 up at 2/3/4/5/6/8/10 s today {'/'.join(str(round(100*sum(x>t for x,_ in g)/n)) for t in (2,3,4,5,6,8,10))}, with it {'/'.join(str(round(100*sum(y>t for _,y in g)/n)) for t in (2,3,4,5,6,8,10))}")
