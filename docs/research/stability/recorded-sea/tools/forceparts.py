"""forceparts.py <root/arm> <seas> [script part]: the late fast falls of the steering surfer by tenths from the water's first move: the water's sideways force on the board by source (`forces` in pulse.ts, `BoardBody.forces`), along the board across at each moment, + toward the beach; and what it holds up.
Closed against the change of momentum of board and surfer (the surfer's own contact with the water, his hand, is the rest)."""
import json,math,sys,statistics as st
MB,MR,G=2.54,73.0,9.80665; p=sys.argv[1]; deg=math.degrees; out=[]; KEYS=('pressure','buoyancy','addedMass','radiation','friction','fins','rails','froth','suction','bed')
for s in sys.argv[2].split(','):
    D={}
    for l in open(f'rs/runs/{p}/U/big_s{s}.jsonl'):
        d=json.loads(l)
        if d['kind'] in('km','summary'): D.setdefault((d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
    for (w,sc),v in D.items():
        S=v['summary'][0]; K=v.get('km',[]); f=S.get('fellAfterStand')
        if f is None or f>=8 or f<2.3 or len(K)<90 or K[-31]['v']<5.5 or 'f' not in K[0]: continue
        z=[k['w'][13] for k in K]; n=len(z)
        i0=next((i for i in range(max(0,n-66),n-13) if z[min(i+12,n-1)]-z[i]>=1.5),None)
        if i0 is None or i0<14: continue
        sg=1 if K[i0]['w'][20]>0 else -1; q=[]
        for a in range(-12,66,6):
            i,j=i0+a,i0+a+6
            if j>n-1: break
            part={k:0. for k in KEYS}; ups={k:0. for k in KEYS}; up=0.; side=0.
            for m in range(i,j):
                h=K[m]['w'][20]; ac=lambda x,zz:-sg*(x*math.cos(h)-zz*math.sin(h)); A,B=K[m]['w'],K[m+1]['w']
                side+=(MB*(ac(B[9],B[11])-ac(A[9],A[11]))+MR*(ac(B[3],B[5])-ac(A[3],A[5])))*10
                F=K[m+1]['f']
                for k in KEYS: part[k]+=ac(F[k][0],F[k][2])/6; ups[k]+=F[k][1]/6
                up+=sum(F[k][1] for k in KEYS)/6
            q.append((side,*[part[k] for k in KEYS],sum(part.values()),up,sg*-deg(K[j]['x'][0]),ups['pressure'],ups['buoyancy'],ups['addedMass']+ups['radiation'],ups['fins']+ups['rails']+ups['friction'],st.mean(K[m]['v'] for m in range(i,j)),deg(math.atan2(-part['pressure'],ups['pressure'])) if ups['pressure']>50 else float('nan')))
        out.append(q)
print('tenth | rides | momentum | '+' | '.join(KEYS)+' | sum of parts | holds up | roll')
for a in range(13):
    c=[q[a] for q in out if len(q)>a]
    if len(c)<3: break
    print(f"{-0.2+a*0.1:+.1f} | {len(c):2} | "+' | '.join(f"{st.median(x[m] for x in c):+.0f}" for m in range(len(KEYS)+4)))

print('tenth | rides | held up by: planing pressure | buoyancy | added mass and radiation | fins, rails, friction | speed through the water m/s | the pressure leans by deg | roll')
for a in range(13):
    c=[q[a] for q in out if len(q)>a]
    if len(c)<3: break
    L=len(KEYS)+4
    print(f"{-0.2+a*0.1:+.1f} | {len(c):2} | "+' | '.join(f"{st.median(x[m] for x in c if x[m]==x[m]):+.1f}" for m in range(L,L+6))+f" | {st.median(x[L-1] for x in c):+.0f}")
