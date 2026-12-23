"""Does the board swing to and fro in a deep turn? Windows of 0.8 s at 6 to 8 (and 8 to 10) m/s with the board 25 deg or more over: the swing of the turning rate about its own line, deg/s peak to peak, the same surfers on each board."""
import json,sys,collections,statistics as st
import math
out=collections.defaultdict(lambda: collections.defaultdict(list)); rides=collections.defaultdict(set); n=collections.Counter()
for f in sys.argv[1:]:
    for l in open(f):
        r=json.loads(l)
        if r['kind']!='approach' or not r['plan'] or r['end']=='cut off': continue
        c=r['climb']; h=[x[0] for x in c]; n[r['face']]+=1
        un=[h[0]] if h else []
        for a,b in zip(h,h[1:]): un.append(un[-1]+((b-a+180)%360-180))
        rate=[(b-a)*10 for a,b in zip(un,un[1:])]
        i=2
        while i+9<len(rate):
            w=c[i:i+9]; v=st.mean(x[2] for x in w); roll=st.mean(abs(x[16]) for x in w)
            if roll>=25 and all(x[3]>0.05 for x in w):
                y=rate[i:i+8]; m=(len(y)-1)/2; my=st.mean(y); k=sum((j-m)*(q-my) for j,q in enumerate(y))/sum((j-m)**2 for j in range(len(y)))
                d=[q-my-k*(j-m) for j,q in enumerate(y)]
                key='6-8 m/s' if 6<=v<8 else '8-10 m/s' if 8<=v<10 else '10+ m/s' if v>=10 else 'under 6'
                out[key][r['face']].append(max(d)-min(d)); rides[(key,r['face'])].add((f,r['wave'],r['x'],json.dumps(r['plan'],sort_keys=True)))
            i+=4
for key in ('under 6','6-8 m/s','8-10 m/s','10+ m/s'):
    for face,x in sorted(out[key].items(), key=lambda q:(q[0]!='now',q[0])):
        x=sorted(x); print(f"{key:<9} {face:<26} windows {len(x):>4} in {len(rides[(key,face)]):>3} rides | swing of the turning rate, deg/s: median {st.median(x):5.1f}, 90th {x[int(.9*(len(x)-1))]:5.1f}, most {x[-1]:5.1f} | over 60 deg/s: {sum(q>60 for q in x)/len(x):.0%}")
print(dict(n))
