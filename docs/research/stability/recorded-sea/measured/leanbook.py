"""leanbook.py <root/arm>[,<root/arm>...] <deg of the stick, or - for all> <from> <to> <step> [at=<nose deg>|rel]: the game's own books of the body's lean (LEANROW), medians, + = INTO the turn; time 0 = the stick let go (rel) or the nose past <deg>.
 body (N.m about the feet): gravity, ankle, hips (swing), carry (what the board's movement so far already gives), total; feet = what the feet's own movement under him takes (minus the coupling); the lean's acceleration (deg/s^2) and its half from the deck's roll.
 board (N.m about its long axis): pressure, rails, fins, buoyancy+suction, addedMass, rider (gravity+carry+swing+pitch+twist+yawCouple), total"""
import json,glob,re,math,statistics as st,sys
P=sys.argv[1].split(','); g=sys.argv[2]; t0,t1,dt=map(float,sys.argv[3:6]); at=sys.argv[6] if len(sys.argv)>6 else 'rel'
BO=['buoyancy','pressure','suction','friction','fins','rails','froth','addedMass','gyro','yawCouple','gravity','riderWater','carry','swing','twist','pitch','weight','total']
m=lambda L,n=0: f'{st.median(L):6.{n}f}' if L else '     -'
for p in P:
    R=[]
    for f in sorted(glob.glob(p+'/V/*.jsonl')):
        for l in open(f):
            if '"ride"' not in l[:20]: continue
            d=json.loads(l)
            if 'lg' not in d or len(d['v'])<37 or d['v'][36]<4.5: continue
            if g!='-' and not re.search(rf'surf[\d.]+-{g}-',d['script']): continue
            s=1 if re.search(r'\dL',d['script']) else -1; n=len(d['h']); h=[s*x for x in d['h']]
            if at=='rel': i=next((i for i in range(40,n) if d['cm'][i]>=0 and d['cm'][i]%10 in (2,3) and d['st'][i]==0),None)
            else: i=next((i for i in range(40,n) if h[i]>=float(at)),None)
            if i is None: continue
            b=[s*x for x in d['b']]; up=next((k for k in range(i,n) if b[k]<=10),None)
            R.append((d,s,i,n,h,b,up is not None and h[up]>30))
    for name,S in (('come up',[x for x in R if x[6]]),('do not',[x for x in R if not x[6]])):
        print(f'== {p} {g}: {name} {len(S)}')
        if not S: continue
        print('    t  n | nose lean roll  v   load | gravity ankle  hips  carry total  FEET  = | lean" deck" | board: press rails fins buoy+suc addM | rider  total | COP m')
        t=t0
        while t<=t1+1e-9:
            Y=[]
            for d,s,i,n,h,b,_ in S:
                j=i+round(t*60)
                if not (0<=j<n) or not d['lg'][j] or d['lg'][j][0][0] is None: continue
                A,B,C=d['lg'][j]; C=dict(zip(BO,C)); q=s
                Y.append([h[j],b[j],s*d['r'][j],d['v'][j],d['ld'][j],q*A[0],q*A[1],q*A[2],q*A[3],q*A[6],-q*A[7],q*A[6]-q*A[7],q*B[0],q*B[2],q*C['pressure'],q*C['rails'],q*C['fins'],q*(C['buoyancy']+C['suction']),q*C['addedMass'],q*(C['gravity']+C['carry']+C['swing']+C['pitch']+C['twist']+C['yawCouple']),q*C['total'],(d['cp'][j][0] if d.get('cp') else 0)])
            if len(Y)>=2:
                c=list(zip(*Y)); print(f'{t:5.2f} {len(Y):2d} |{m(c[0])}{m(c[1])}{m(c[2])}{m(c[3],1)}{m(c[4],2)} |',''.join(m(x) for x in c[5:12]),'|',m(c[12]),m(c[13]),'|',''.join(m(x) for x in c[14:19]),'|',m(c[19]),m(c[20]),'|',m(c[21],3))
            t+=dt
