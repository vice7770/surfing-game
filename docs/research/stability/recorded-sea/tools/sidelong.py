"""sidelong.py <root/arm> <seas>: the late fast falls of the steering surfer, tenth by tenth from the step the water under the board speeds up to the fall: side force of the water on board and surfer together, the feet's push on the surfer, the water's speed across, the lean, the roll, what the feet carry, and how fast the board goes sideways against the surfer.
+ = toward the beach side of the board; lean and roll + = toward the wave."""
import json,sys,math,statistics as st
deg=math.degrees; p=sys.argv[1]; MB,MR=2.54,73.0; out=[]
for s in sys.argv[2].split(','):
    D={}
    for l in open(f'rs/runs/{p}/U/big_s{s}.jsonl'):
        d=json.loads(l)
        if d['kind'] in('km','summary'): D.setdefault((d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
    for (w,sc),v in D.items():
        S=v['summary'][0]; K=v.get('km',[]); f=S.get('fellAfterStand')
        if f is None or f>=8 or f<2.3 or len(K)<90 or K[-31]['v']<5.5: continue
        z=[k['w'][13] for k in K]; n=len(z)
        i0=next((i for i in range(max(0,n-66),n-13) if z[min(i+12,n-1)]-z[i]>=1.5),None)
        if i0 is None or i0<14: continue
        h=K[i0]['w'][20]; sg=1 if h>0 else -1; ac=lambda x,zz:-sg*(x*math.cos(h)-zz*math.sin(h))
        b=lambda i:ac(K[i]['w'][9],K[i]['w'][11]); r=lambda i:ac(K[i]['w'][3],K[i]['w'][5]); wa=lambda i:ac(K[i]['w'][12],K[i]['w'][13])
        q=[]
        for a in range(-12,66,6):
            i,j=i0+a,i0+a+6
            if j>n-1: break
            fb=MB*(b(j)-b(i))*10; fr=MR*(r(j)-r(i))*10
            q.append((fb+fr,fr,wa(j),sg*-deg(K[j]['x'][2]),sg*-deg(K[j]['x'][0]),st.mean(K[m]['w'][18] for m in range(i,j)),(b(j)-b(i0))-(r(j)-r(i0)),K[j]['v']))
        out.append(q)
print('tenths from the water | rides | on the two N | feet on the surfer N | water across m/s | lean | roll | the feet carry N | board sideways against the surfer m/s | speed')
for a in range(13):
    c=[q[a] for q in out if len(q)>a]
    if len(c)<4: break
    print(f"{-0.2+a*0.1:+.1f}..{-0.1+a*0.1:+.1f} | {len(c):2} | "+' | '.join(f"{st.median(x[m] for x in c):+.1f}" for m in range(8)))
