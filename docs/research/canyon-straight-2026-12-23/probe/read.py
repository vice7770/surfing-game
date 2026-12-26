# read.py <run> ...: each wave of a screen, from above: the bend of its unbroken part and of its whole line over the map, how fast the white runs, the height where the white reaches it, the face ahead, the foam still on it.
import json,sys,statistics as st,math
import os; D=os.environ['OUTDIR']+'/'
P=lambda v,q: sorted(v)[min(len(v)-1,int(q*len(v)))] if v else float('nan'); M=lambda v: st.median(v) if v else float('nan')
def follow(cols,i0,c,step=7.0):
    L={i0:c}
    for s in (-1,1):
        z=c[0]; i=i0
        while 0<=i+s<len(cols):
            i+=s; near=[k for k in cols[i] if abs(k[0]-z)<=step]
            if not near: break
            k=min(near,key=lambda k:abs(k[0]-z)); z=k[0]; L[i]=k
    return L
for p in (sys.argv[1:] if __name__=="__main__" else []):
    cfg=None; rows=[]; on=[]; tail=''
    for l in open(D+p+'.jsonl'):
        d=json.loads(l)
        if d['kind']=='config': cfg=d
        elif d['kind']=='line': rows.append(d)
        elif d['kind']=='onset': on.append(d)
        elif d['kind'] in('blown','done'): tail+=' '+json.dumps(d)
    xs=cfg['xs']; print(f"\n== {p}: {cfg['try']} {cfg['swell']} seed {cfg['seed']} spread {cfg['spreading']} rows {len(rows)}{tail}\n   {cfg.get('note','')}")
    got={}; clean={}; front={}
    for d in rows:
        cols=d['cols']; seen=set()
        for i0 in (len(xs)//2+20,20,len(xs)//2,len(xs)-8):
            for c in cols[i0]:
                if c[0]>-25 or c[0]<-230 or c[1]<0.5: continue
                L=follow(cols,i0,c); key=(min(L),round(L[min(L)][0]))
                if key in seen or len(L)<0.7*len(xs): continue
                seen.add(key); z=[v[0] for v in L.values()]; D20=20*round(-st.median(z)/20)
                got.setdefault(D20,[]).append(max(z)-min(z))
                u=[v[0] for i,v in L.items() if v[5]<0.05]
                if len(u)>12: clean.setdefault(D20,[]).append(max(u)-min(u))
                wh=[i for i,v in L.items() if v[5]>=0.1]; front.setdefault(D20,[]).append(100*len(wh)/len(L))
    print('   m out | bend whole line: median, nine tenths | unbroken part | % of the line white | lines')
    for D20 in sorted(got,reverse=True): print(f"   {D20:4d}  | {M(got[D20]):5.1f} {P(got[D20],.9):5.1f} | {M(clean.get(D20,[])):5.1f} | {M(front[D20]):4.0f} | {len(got[D20])}")
    # waves by their first white: onsets grouped by the crest they belong to (along x, next column within 1.2 s)
    on.sort(key=lambda o:o['t']); waves=[]
    for o in on:
        if o['z']>-30: continue
        best=None
        for w in waves:
            q=w[-1]
            if o['t']-q['t']>6: continue
            near=[a for a in w[-60:] if abs(a['x']-o['x'])<=8 and 0<=o['t']-a['t']<2.5 and abs((o['z']-a['z'])-6.0*(o['t']-a['t']))<14]
            if near: best=w; break
        (best.append(o) if best else waves.append([o]))
    waves=[w for w in waves if max(a['x'] for a in w)-min(a['x'] for a in w)>30]
    print('   waves (first white): t, x and m out where it starts | how far it runs along the beach, in what time, m/s | height at start / 40 / 80 / 120 / 160 m along | face there | breaks where depth')
    for w in waves:
        a=w[0]; end=max(w,key=lambda q:q['x']); lx=a['x']
        def at(u,k):
            v=[q[k] for q in w if abs(q['x']-lx-u)<=5]; return M(v)
        # pace: slope of t against x to the right
        R=[q for q in w if q['x']>=lx]; ps=[]
        for i in range(0,len(R)):
            for j in range(i+1,len(R)):
                if R[j]['x']-R[i]['x']>=15 and R[j]['t']>R[i]['t']: ps.append((R[j]['x']-R[i]['x'])/(R[j]['t']-R[i]['t']))
        print(f"    {a['t']:5.1f}  x {a['x']:6.1f}  {-a['z']:4.0f} m | {min(q['x'] for q in w):5.0f} to {end['x']:4.0f} in {w[-1]['t']-a['t']:4.1f} s, {M(ps):5.1f} m/s | "+' '.join(f"{at(u,'H'):4.2f}" for u in (0,40,80,120,160))+' | '+' '.join(f"{at(u,'face'):3.0f}" for u in (0,40,80,120,160))+' | '+' '.join(f"{at(u,'d'):4.2f}" for u in (0,40,80,120,160)))
