"""foamstrong.py <root/arm,> [seas]: every first touch at 4.5 m/s or more from 1 s on, by how strong the foam is (what the hull takes of its run in the first 0.4 s, 17 (thickness x development)^1.5, times the run across the board, m/s),
against the surfer's state at the touch: who is still up 1.6 s later. + = toward the wave (the side the foam comes from)."""
import json,sys,os,math,statistics as st
seas=sys.argv[2].split(',') if len(sys.argv)>2 else [str(i) for i in range(1,11)]
T=[]
for root in sys.argv[1].split(','):
    for s in seas:
        p=f'rs/runs/{root}/U/big_s{s}.jsonl'
        if not os.path.exists(p): continue
        R={}
        for l in open(p):
            if '"km"' not in l[:40] and '"summary"' not in l: continue
            try: d=json.loads(l)
            except Exception: continue
            if d['kind'] in('km','summary'): R.setdefault((d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
        for k,v in R.items():
            if not v.get('summary') or not v.get('km'): continue
            K=v['km']; f=v['summary'][0].get('fellAfterStand'); dry=12
            for i,r in enumerate(K):
                if r['ed'][0]>0: dry+=1; continue
                if dry>=12 and r['n']>=60 and r['v']>=4.5 and i>30:
                    yaw=r['w'][20]; left=(math.cos(yaw),-math.sin(yaw)); u0=[st.mean(K[j]['w'][a] for j in range(i-9,i-4)) for a in(12,13)]
                    du=(r['ed'][3]-u0[0])*left[0]+(r['ed'][4]-u0[1])*left[1]; sg=-math.copysign(1,du)   # + toward where it comes from
                    q=[K[j] for j in range(i,min(len(K),i+24)) if K[j]['ed'][0]==0]
                    str_=[min(1,17*(z['ed'][2]*z['ed'][6])**1.5)*abs((z['ed'][3]-u0[0])*left[0]+(z['ed'][4]-u0[1])*left[1]) for z in q]
                    T.append(dict(root=root,k=(s,)+k,at=r['n']/60,push=max(str_[-6:]) if str_ else 0,lean=sg*-r['x'][2]*57.3*1,rate=sg*-r['x'][3]*57.3,roll=sg*-r['x'][0]*57.3,yaw=abs(yaw)*57.3,v=r['v'],side=abs(du),down=f is not None and f-r['n']/60<1.6))
                dry=0
# the sign: the game's lean is -x, + to the surfer's left; the foam comes from the side -du points to
print(len(T),'touches,',sum(t['down'] for t in T),'down within 1.6 s')
for lo,hi in((0,.2),(.2,.4),(.4,.7),(.7,1.1),(1.1,9)):
    q=[t for t in T if lo<=t['push']<hi]
    if not q: continue
    m=lambda g:f"{st.median(g):5.1f}" if g else '   – '
    D=[t for t in q if t['down']];L=[t for t in q if not t['down']]
    print(f"push {lo:.1f}-{hi:.1f} m/s by 0.4 s: {len(q):3} touches, {len(D):2} down | at the touch, those down / up: lean {m([t['lean'] for t in D])} / {m([t['lean'] for t in L])}, its rate {m([t['rate'] for t in D])} / {m([t['rate'] for t in L])}, off straight in {m([t['yaw'] for t in D])} / {m([t['yaw'] for t in L])}, speed {m([t['v'] for t in D])} / {m([t['v'] for t in L])}")
for lo,hi in((.4,9),):
    q=sorted((t for t in T if t['push']>=lo),key=lambda t:t['lean'])
    print('\nthe strong ones by the lean at the touch:')
    for a,b in((-90,-8),(-8,-3),(-3,3),(3,8),(8,15),(15,90)):
        z=[t for t in q if a<=t['lean']<b]
        if z: print(f"  lean {a:4} to {b:3}: {len(z):3} touches, {sum(t['down'] for t in z):2} down")
    print('by the angle off straight in:')
    for a,b in((0,25),(25,40),(40,55),(55,70),(70,180)):
        z=[t for t in q if a<=t['yaw']<b]
        if z: print(f"  {a:3} to {b:3}°: {len(z):3} touches, {sum(t['down'] for t in z):2} down")
