"""runon.py <groups> <seas> <label=root/arm>...: how far a turn runs on after the stick is let go: the same rides in every arm (left and right), medians at fixed times after the first let-go"""
import json,os,statistics as st,sys
gs=sys.argv[1].split(','); seas=sys.argv[2].split(','); arms=[x.split('=',1) for x in sys.argv[3:]]
wrap=lambda a:(a+180)%360-180
D={}
for n,p in arms:
    R={}
    for g in gs:
        for s in seas:
            f=f'{p}/{g}/big_s{s}.jsonl'
            if not os.path.exists(f): continue
            for l in open(f):
                if '"ride"' not in l[:20]: continue
                d=json.loads(l); k=d['script'].split(':')[-1]
                if k not in ('left','right') or len(d['v'])<37 or d['v'][36]<4.5: continue
                s0=next((i for i,x in enumerate(d['st']) if abs(x)>.5),None)
                if s0 is None: continue
                e=next((i for i in range(s0,len(d['st'])) if abs(d['st'][i])<=.05),None)
                if e is None or e+10>len(d['h']): continue
                R[(g,s,d['wave'],d['script'])]=(d,s0,e)
    D[n]=R
both=set.intersection(*[set(R) for R in D.values()])
for g in gs:
    K=[k for k in both if k[0]==g]
    print(g,len(K),'turns in every arm; after the stick is let go, 0 / 0.25 / 0.5 / 1 / 1.5 / 2 s')
    for n in D:
        out=[];ln=[];sp=[]
        for t in (0,.25,.5,1,1.5,2):
            H=[];B=[];V=[]
            for k in K:
                d,s0,e=D[n][k]; i=e+round(t*60)
                if i<len(d['h']): H.append(abs(wrap(d['h'][i]-d['h'][s0]))); B.append(abs(d['b'][i])); V.append(d['v'][i])
            out.append(f'{st.median(H):.0f}' if H else '-'); ln.append(f'{st.median(B):.0f}' if B else '-'); sp.append(f'{st.median(V):.1f}' if V else '-')
        print(f'  {n:10s} turned {" / ".join(out)} | lean {" / ".join(ln)} | speed {" / ".join(sp)}')
