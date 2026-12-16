"""foammiss.py <root/arm> [min speed] [from s]: what the balance did not foresee through a foam hit: the ten states as they are less what it took them to be (its forecast over the 0.1 s its senses are late), middle ride, signed to the line's side (+ toward the wave). And the forces by source across the board."""
import json,sys,math,statistics as st
root=sys.argv[1]; vmin=float(sys.argv[2]) if len(sys.argv)>2 else 4.5; tmin=float(sys.argv[3]) if len(sys.argv)>3 else 2
H=json.load(open(f"lr/hits_{root.replace('/','_')}.json")); R={}
for s in {h['k'][0] for h in H}:
    for l in open(f'rs/runs/{root}/U/big_s{s}.jsonl'):
        d=json.loads(l)
        if d['kind'] in('km','summary'): R.setdefault((s,d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
H=[h for h in H if h['v']>=vmin and h['at']>=tmin]
die=lambda h:h['fell'] is not None and h['fell']-h['at']<1.6
N=['roll','rollrate','lean','leanrate','turnrate','slip','twist','twistrate']
SRC=['pressure','buoyancy','addedMass','fins','rail','friction','radiation']
for nm,Q in(('falls within 1.6 s',[h for h in H if die(h)]),('rides on',[h for h in H if not die(h)])):
    print(nm,len(Q)); print('   t    n '+' '.join(f'{a[:8]:>8s}' for a in N)+' | across: '+' '.join(f'{a[:8]:>8s}' for a in SRC)+'      sum | up sum | gx-shore speed')
    for t in(-24,-12,-6,0,3,6,9,12,15,18,24,30,36,42,48):
        c=[]
        for h in Q:
            K=R[tuple(h['k'])]['km']; i=h['i']+t
            if not 0<=i<len(K): continue
            r=K[i]; s=1 if h['k'][2].endswith('L') else -1
            e=[-s*(a-b)*57.3 for a,b in zip(r['x'][:8],r['xh'][:8])]
            yaw=r['w'][20]; left=(math.cos(yaw),-math.sin(yaw)); f=r['f']
            ac=[s*(f[k][0]*left[0]+f[k][2]*left[1]) if k in f else 0 for k in SRC]; tot=sum(s*(v[0]*left[0]+v[2]*left[1]) for v in f.values())
            c.append(e+ac+[tot,sum(v[1] for v in f.values()),r['w'][11]])
        if len(c)<max(4,len(Q)//4): continue
        m=[st.median(q[i] for q in c) for i in range(len(c[0]))]
        print(f"  {t/60:5.2f} {len(c):3d} "+' '.join(f'{z:8.2f}' for z in m[:8])+' |         '+' '.join(f'{z:8.0f}' for z in m[8:16])+f' | {m[16]:5.0f} | {m[17]:.2f}')
