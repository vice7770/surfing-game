"""foamwho.py <root/arm> [min speed] [from s] [what]: who rolls the board in a foam hit, by source (the bank ledger's rows `brd`, N·m about the board's heading; `what`=dk: deg/s²). + = toward the wave. Middle ride."""
import json,sys,glob,statistics as st
root=sys.argv[1]; vmin=float(sys.argv[2]) if len(sys.argv)>2 else 4.5; tmin=float(sys.argv[3]) if len(sys.argv)>3 else 1; what=sys.argv[4] if len(sys.argv)>4 else 'brd'
R={}
for p in glob.glob(f'rs/runs/{root}/U/big_s*.jsonl'):
    s=p.split('_s')[-1][:-6]
    for l in open(p):
        d=json.loads(l)
        if d['kind'] in('km','summary'): R.setdefault((s,d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
H=[]
for k,v in R.items():
    if not v.get('summary') or not v.get('km'): continue
    K=v['km']; f=v['summary'][0].get('fellAfterStand'); dry=12
    for i,r in enumerate(K):
        if r['ed'][0]>0: dry+=1; continue
        if dry>=12 and r['n']/60>=tmin and r['v']>=vmin: H.append((k,i,f is not None and f-r['n']/60<1.6))
        dry=0
src=['buoyancy','pressure','suction','addedMass','fins','gravity','carry','swing','twist','drive','limbs','ankle','hand','pitch','leg']
for nm,Q in(('falls within 1.6 s',[h for h in H if h[2]]),('rides on',[h for h in H if not h[2]])):
    if not Q: continue
    print(nm,len(Q),[(h[0][0],h[0][1],h[0][2][-4:],round(R[h[0]]['km'][h[1]]['n']/60,1)) for h in Q]); print('    t   n | '+' '.join(f'{a[:8]:>8s}' for a in src)+' |  other    all | roll  slide thick')
    for t in(-18,-9,-3,0,2,4,6,9,12,15,18,24,30):
        c=[]
        for k,i,_ in Q:
            K=R[k]['km']
            if not 0<=i+t<len(K): continue
            r=K[i+t]; s=1 if k[2].endswith('L') else -1
            if what not in r: continue
            g=57.3 if what=='dk' else 1
            b=r[what]; tot=sum(b.values()); e=[s*g*b.get(a,0) for a in src]
            c.append(e+[s*g*tot-sum(e),s*g*tot,-s*r['x'][0]*57.3,-s*r['x'][5]*57.3,r['ed'][2]*100 if r['ed'][0]==0 else 0])
        if len(c)<max(2,len(Q)//3): continue
        m=[st.median(q[j] for q in c) for j in range(len(c[0]))]
        print(f"  {t/60:5.2f} {len(c):2d} | "+' '.join(f'{z:8.1f}' for z in m[:len(src)])+f" | {m[-5]:6.1f} {m[-4]:6.1f} | {m[-3]:5.1f} {m[-2]:5.1f} {m[-1]:5.1f}")
