"""foamneed.py <root/arm> [min speed] [from s]: how hard the board goes toward the beach under a foam hit, what lean would go with it, and what lean the surfer has.
Across the board, + = toward the beach's side (away from the wave). Velocities over the ground; the acceleration is the change over the next and last 0.05 s. need = atan(a / g), the lean toward the beach at which the surfer's weight
goes along with the board; has = the surfer's own lean toward the beach. Middle ride."""
import json,sys,math,statistics as st
root=sys.argv[1]; vmin=float(sys.argv[2]) if len(sys.argv)>2 else 4.5; tmin=float(sys.argv[3]) if len(sys.argv)>3 else 2
H=json.load(open(f"lr/hits_{root.replace('/','_')}.json")); R={}
for s in {h['k'][0] for h in H}:
    for l in open(f'rs/runs/{root}/U/big_s{s}.jsonl'):
        d=json.loads(l)
        if d['kind'] in('km','summary'): R.setdefault((s,d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
H=[h for h in H if h['v']>=vmin and h['at']>=tmin]
die=lambda h:h['fell'] is not None and h['fell']-h['at']<1.6
def side(r,v):
    yaw=r['w'][20]; left=(math.cos(yaw),-math.sin(yaw)); return v[0]*left[0]+v[1]*left[1]
for nm,Q in(('falls within 1.6 s',[h for h in H if die(h)]),('rides on',[h for h in H if not die(h)])):
    print(nm,len(Q)); print('     t   n | board across  body across  board to the beach  body to the beach | a board  a body (across)  need  has | water across  water speed toward the beach | yaw off')
    for t in(-24,-12,-6,-3,0,3,6,9,12,15,18,24,30,36,42,48):
        c=[]
        for h in Q:
            K=R[tuple(h['k'])]['km']; i=h['i']+t
            if not 3<=i<len(K)-3: continue
            r=K[i]; s=-1 if h['k'][2].endswith('L') else 1   # the line to the left (L): the wave is on the surfer's left (+), so the beach is −
            vb=lambda q:(q['w'][9],q['w'][11]); vy=lambda q:(q['w'][3],q['w'][5])
            A=K[i-3];B=K[i+3]
            # accelerations in the world, then across the board now
            ab=[(b-a)/0.1 for a,b in zip(vb(A),vb(B))]; ay=[(b-a)/0.1 for a,b in zip(vy(A),vy(B))]
            a1=s*side(r,ab); a2=s*side(r,ay)
            c.append([s*side(r,vb(r)),s*side(r,vy(r)),vb(r)[1],vy(r)[1],a1,a2,math.degrees(math.atan(a2/9.81)),-s*-1*(-r['x'][2]*57.3)*(1),s*side(r,(r['w'][12],r['w'][13])),r['w'][13],abs(r['w'][20])*57.3])
        if len(c)<max(4,len(Q)//4): continue
        m=[st.median(q[i] for q in c) for i in range(len(c[0]))]
        print(f"  {t/60:5.2f} {len(c):3d} | {m[0]:8.2f} {m[1]:12.2f} {m[2]:14.2f} {m[3]:18.2f}        | {m[4]:6.1f} {m[5]:7.1f}          {m[6]:5.1f} {m[7]:5.1f} | {m[8]:8.2f} {m[9]:12.2f}           | {m[10]:4.0f}")
