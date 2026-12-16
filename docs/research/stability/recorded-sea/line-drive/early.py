"""early.py: does a sooner turn pay? Over the line drive's rides (l4: seas 1-5, l6: seas 6-10): the time the path first reaches 35 deg along the wave, how far ahead of the crest he gets, the lowest speed after, and whether he lasts 8 s or gets his speed back."""
import json,statistics as st,sys
rides=[]
for root,seeds in (('l4',(1,2,3,4,5)),('l6',(6,7,8,9,10))):
    for arm in sys.argv[1:]:
        for s in seeds:
            R={};E={}
            for l in open(f'runs/{root}/{arm}/U/big_s{s}.jsonl'):
                d=json.loads(l); k=(d.get('wave'),d.get('script'))
                if d['kind']=='ride': R[k]=d
                elif d['kind']=='summary': E[k]=d
            for k in R:
                f=E[k].get('fellAfterStand'); n=int((f if f is not None else 8)*60); r=R[k]; v=[x or 0 for x in r['v'][:n]]; ch=r['ch'][:n]; ah=[x for x in r['ah'][:n]]
                if n<150: continue   # falls before 2.5 s say nothing about the turn
                t=next((i/60 for i in range(len(ch)) if ch[i] is not None and ch[i]>=35),None)
                far=max([a for a in ah if a is not None] or [0]); lo=99;got=False;mn=min(v[120:] or [0])
                for i in range(120,len(v)):
                    lo=min(lo,v[i])
                    if lo<=6.5 and v[i]>=lo+2.5 and v[i]>=7.5: got=True
                end=f if f is not None else 8.0
                rides.append(dict(arm=arm,t=t,far=far,mn=mn,got=got,last=f is None,end=end,vtop=max(v[:150])))
print(len(rides),'rides that last 2.5 s or more; never reach 35 deg:',sum(r['t'] is None for r in rides))
q=[r for r in rides if r['t'] is not None]; q.sort(key=lambda r:r['t'])
def line(name,g): print(f"{name:26s} n {len(g):3d} | turned 35 deg by {st.median(r['t'] for r in g):.2f} s | furthest ahead {st.median(r['far'] for r in g):4.1f} m | lasts 8 s {100*sum(r['last'] for r in g)/len(g):3.0f} % | speed back {100*sum(r['got'] for r in g)/len(g):3.0f} % | median end {st.median(r['end'] for r in g):.1f} s | lowest speed {st.median(r['mn'] for r in g):.1f} m/s")
k=len(q)//4
for i in range(4): line(f'quarter {i+1} (soonest first)',q[i*k:(i+1)*k if i<3 else len(q)])
q2=sorted(rides,key=lambda r:r['far'])
k=len(q2)//4
for i in range(4):
    g=q2[i*k:(i+1)*k if i<3 else len(q2)]; print(f"by distance, quarter {i+1}: furthest {min(r['far'] for r in g):.1f} to {max(r['far'] for r in g):.1f} m | lasts {100*sum(r['last'] for r in g)/len(g):.0f} % | speed back {100*sum(r['got'] for r in g)/len(g):.0f} % | median end {st.median(r['end'] for r in g):.1f}")
