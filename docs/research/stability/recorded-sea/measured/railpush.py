"""hump.py <out:group:sea,…> <arms>: what the feet's push (place x load, m x body weight) holds at each angle of the board against the water across it, in quasi-steady moments, by speed"""
import json,math,statistics as st,sys
D=180/math.pi
S={}
for q in sys.argv[1].split(','):
    out,g,s=q.split(':')
    for arm in sys.argv[2].split(','):
        try: f=open(f'runs/{out}/{arm}/{g}/big_s{s}.jsonl')
        except FileNotFoundError: continue
        for l in f:
            if '"ride"' not in l[:20]: continue
            d=json.loads(l)
            if not d.get('cp') or not d.get('ld'): continue
            n=len(d['v'])
            for i in range(30,n-20,3):
                if not d['cp'][i] or d['ld'][i] is None: continue
                h=d['h'][i]/D; tilt=math.atan(math.tan(d['sl'][i]/D)*math.sin(h))*D   # the face's fall is straight in; the part of it across the board
                r=d['r'][i]; rr=(d['r'][min(i+3,n-1)]-d['r'][i-3])*10
                S.setdefault(round(d['v'][i]),[]).append((r,tilt,d['cp'][i][0]*d['ld'][i],rr,d['b'][i],d['ld'][i],d['cp'][i][0]))
# which sign of the tilt fits: the board flat on the water with no push at all
allq=[x for v in S.values() for x in v if abs(x[3])<15 and abs(x[2])<0.01]
for sg in (1,-1): print('sign',sg,'spread of roll - tilt with no push: %.1f deg'%st.median([abs(x[0]-sg*x[1]) for x in allq]),len(allq))
sg=min((1,-1),key=lambda s:st.median([abs(x[0]-s*x[1]) for x in allq]))
for v in sorted(S):
    X=[x for x in S[v] if abs(x[3])<20 and x[5]>0.5]
    if len(X)<200: continue
    B={}
    for r,t,p,rr,b,ld,cp in X:
        a=r-sg*t; B.setdefault(int(abs(a)//3)*3,[]).append((p,abs(b),ld))
    print(v,'m/s',' | '.join(f"{k}-{k+3}: {st.median([y[0] for y in q])*100:.1f} cm (n{len(q)}, lean {st.median([y[1] for y in q]):.0f})" for k,q in sorted(B.items()) if len(q)>=25))
