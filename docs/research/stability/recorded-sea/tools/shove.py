"""shove.py <root/arm> <seas>: the late fast falls of the steering surfer: from the step the water under the board starts to speed up, how much speed the board and the body take across the board,
how much along, the lean and the roll 0.1, 0.2 and 0.3 s later. Speeds over the ground in the board's own axes at that first step."""
import json,sys,math,statistics as st
deg=math.degrees; p=sys.argv[1]; out=[]
for s in sys.argv[2].split(','):
    D={}
    for l in open(f'rs/runs/{p}/U/big_s{s}.jsonl'):
        d=json.loads(l)
        if d['kind'] in('km','summary'): D.setdefault((d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
    for (w,sc),v in D.items():
        S=v['summary'][0]; K=v.get('km',[]); f=S.get('fellAfterStand')
        if f is None or f>=8 or f<2.3 or len(K)<90 or K[-31]['v']<5.5: continue
        z=[k['w'][13] for k in K]; n=len(z)
        # the first step of the last 1.1 s from which the water gains 1.5 m/s or more in 0.2 s
        i0=next((i for i in range(max(0,n-66),n-13) if z[min(i+12,n-1)]-z[i]>=1.5),None)
        if i0 is None: continue
        h=K[i0]['w'][20]; ac=lambda x,zz: x*math.cos(h)-zz*math.sin(h); al=lambda x,zz: x*math.sin(h)+zz*math.cos(h)
        sg=1 if h>0 else -1           # + = toward the beach side of the board (away from the wave)
        B=lambda i:(-sg*ac(K[i]['w'][9],K[i]['w'][11]),al(K[i]['w'][9],K[i]['w'][11])); R=lambda i:(-sg*ac(K[i]['w'][3],K[i]['w'][5]),al(K[i]['w'][3],K[i]['w'][5]))
        row=[]
        for dt in(6,12,18):
            j=min(i0+dt,n-1); Wa=lambda i:(-sg*ac(K[i]['w'][12],K[i]['w'][13]),al(K[i]['w'][12],K[i]['w'][13])); row.append((Wa(j)[0]-Wa(i0)[0],B(j)[0]-B(i0)[0],R(j)[0]-R(i0)[0],B(j)[1]-B(i0)[1],sg*-deg(K[j]['x'][2]),sg*-deg(K[j]['x'][0]),z[j]-z[i0],Wa(j)[1]-Wa(i0)[1]))
        out.append(row); print(f"{s} {w:2} {sc[7:]} fell {(n-1-i0)/60:.2f} s after the water starts to speed up | "+f"heading {deg(h):+.0f} | "+' | '.join(f"+{dt} s: water toward the beach {g:+.1f}, across the board {a:+.1f}, along it {m:+.1f}; board across {b:+.2f}, body {c:+.2f}, board along {d:+.2f}, lean {e:+.0f}, roll {r:+.0f}" for dt,(a,b,c,d,e,r,g,m) in zip((.1,.2,.3),row)))
for q,dt in enumerate((.1,.2,.3)): print(f"middle of {len(out)}, +{dt} s: water toward the beach {st.median(o[q][6] for o in out):+.2f}, across the board {st.median(o[q][0] for o in out):+.2f}, along it {st.median(o[q][7] for o in out):+.2f} m/s; board across {st.median(o[q][1] for o in out):+.2f}, body across {st.median(o[q][2] for o in out):+.2f}, board along {st.median(o[q][3] for o in out):+.2f}, lean {st.median(o[q][4] for o in out):+.0f}, roll {st.median(o[q][5] for o in out):+.0f}")
