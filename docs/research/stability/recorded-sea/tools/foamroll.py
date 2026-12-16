"""foamroll.py <root/arm> [min speed] [from s]: what rolls the board in a foam hit. Across the line, + = toward the wave. From the rows: the roll's acceleration, the ankle's torque on the board, so the water's own roll torque
(with the board's roll inertia I left as a number), against the board's roll, the cross flow and the layer."""
import json,sys,math,statistics as st
root=sys.argv[1]; vmin=float(sys.argv[2]) if len(sys.argv)>2 else 4.5; tmin=float(sys.argv[3]) if len(sys.argv)>3 else 2
H=json.load(open(f"lr/hits_{root.replace('/','_')}.json")); R={}
for s in {h['k'][0] for h in H}:
    for l in open(f'rs/runs/{root}/U/big_s{s}.jsonl'):
        d=json.loads(l)
        if d['kind'] in('km','summary'): R.setdefault((s,d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
H=[h for h in H if h['v']>=vmin and h['at']>=tmin]
die=lambda h:h['fell'] is not None and h['fell']-h['at']<1.6
for nm,Q in(('falls within 1.6 s',[h for h in H if die(h)]),('rides on',[h for h in H if not die(h)])):
    print(nm,len(Q)); print('     t   n |  roll  rate  accel(deg/s2) | lean | ankle cmd  ankle torque | cross flow m/s  thick cm | push')
    for t in(-24,-12,-6,-3,0,2,4,6,8,10,12,15,18,21,24,30):
        c=[]
        for h in Q:
            K=R[tuple(h['k'])]['km']; i=h['i']+t
            if not 2<=i<len(K)-2: continue
            r=K[i]; s=1 if h['k'][2].endswith('L') else -1
            acc=-s*(K[i+2]['x'][1]-K[i-2]['x'][1])*57.3*15
            cf=r['v']*math.tan(r['x'][5])*-s
            c.append([-s*r['x'][0]*57.3,-s*r['x'][1]*57.3,acc,-s*r['x'][2]*57.3,-s*r['u'][0]*57.3,s*r['w'][19],cf,r['ed'][2]*100 if r['ed'][0]==0 else 0,r['ct'][0]])
        if len(c)<max(4,len(Q)//4): continue
        m=[st.median(q[i] for q in c) for i in range(len(c[0]))]
        print(f"  {t/60:5.2f} {len(c):3d} | {m[0]:5.1f} {m[1]:5.0f} {m[2]:8.0f}       | {m[3]:4.1f} | {m[4]:6.1f} {m[5]:10.0f}      | {m[6]:8.2f} {m[7]:10.1f}     | {m[8]:.2f}")
