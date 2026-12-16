"""sidetip.py <root/arm> <seas>: the same falls as sidehold.py: which way the surfer tips when the whitewater comes, and the sideways push at the feet (the change of the surfer's own momentum)."""
import json,sys,math,statistics as st
deg=math.degrees; p=sys.argv[1]; MR=73.0; out=[]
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
        r=lambda i:ac(K[i]['w'][3],K[i]['w'][5]); F=lambda i,j:MR*(r(j)-r(i))/((j-i)/60)
        lean=lambda i:sg*-deg(K[min(i,n-1)]['x'][2]); roll=lambda i:sg*-deg(K[min(i,n-1)]['x'][0])
        out.append((F(i0-12,i0),F(i0+12,min(i0+18,n-1)),lean(i0),lean(i0+12),lean(i0+18),lean(n-1),roll(n-1),(n-1-i0)/60))
        print(f"{s} {w:2} {sc[7:]}: feet on the surfer sideways {out[-1][0]:+5.0f} -> {out[-1][1]:+5.0f} N | lean toward the wave at the start {out[-1][2]:+3.0f}, 0.2 s {out[-1][3]:+3.0f}, 0.3 s {out[-1][4]:+3.0f}, last {out[-1][5]:+3.0f} (roll {out[-1][6]:+3.0f}) after {out[-1][7]:.2f} s")
print('middle of',len(out),[round(st.median(o[q] for o in out),2) for q in range(8)],'tip toward the wave at the end:',sum(o[5]>0 for o in out))
