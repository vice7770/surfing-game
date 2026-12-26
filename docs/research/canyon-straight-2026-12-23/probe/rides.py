# rides.py <run> ...: wave by wave: from how many places it breaks, how far its white runs one way without a gap or a break ahead of it, how fast, its height where the white arrives, the breaking's power there; and the energy a metre of beach.
import json,sys,statistics as st
from read import follow,D,M,P
def waves(p):
    rows=[]; cfg=None; energy=None
    for l in open(D+p+'.jsonl'):
        d=json.loads(l)
        if d['kind']=='config': cfg=d
        elif d['kind']=='line': rows.append(d)
        elif d['kind']=='energy': energy=d
    xs=cfg['xs']; W=[]
    for d in rows:
        cols=d['cols']; seen=set(); lines=[]
        for i0 in (len(xs)//2+20,20,len(xs)//2,len(xs)-8,8):
            for c in cols[i0]:
                if c[0]>-20 or c[0]<-245 or c[1]<0.5: continue
                L=follow(cols,i0,c); key=(min(L),round(L[min(L)][0]))
                if key in seen or len(L)<0.45*len(xs): continue
                seen.add(key); lines.append(L)
        used=[]
        for L in sorted(lines,key=len,reverse=True):
            if any(st.median(abs(L[i][0]-U[i][0]) for i in L if i in U)<3 for U in used if set(L)&set(U)): continue
            used.append(L); best=None
            for w in W:
                t,Q=w[-1]; dt=d['t']-t
                if not 0<dt<=1.6: continue
                both=[i for i in L if i in Q]
                if len(both)<12: continue
                v=st.median((L[i][0]-Q[i][0]) for i in both)/dt
                if 2.5<=v<=9.5 and (best is None or abs(v-5.5)<best[0]): best=(abs(v-5.5),w)
            (best[1].append((d['t'],L)) if best else W.append([(d['t'],L)]))
    return cfg,W,energy
def segs(L,xs,lo=0.1,near=-35):
    on=[i for i,c in sorted(L.items()) if c[5]>=lo and c[0]<near]; out=[]
    for i in on:
        if out and i-out[-1][1]<=2: out[-1][1]=i
        else: out.append([i,i])
    return [(xs[a],xs[b]) for a,b in out if b>=a]
def run(w,xs,way):
    """The longest stretch of time in which one white's leading end (way +1: its right end) moves on, with nothing white within 40 m ahead of it."""
    best=(0,None); cur=None
    for t,L in w:
        S=segs(L,xs)
        ends=[(s[1] if way>0 else s[0]) for s in S]
        nxt=None
        if cur:
            c=[e for e in ends if -6<=way*(e-cur['x'])<=max(8,14*(t-cur['t']))]
            if c: nxt=min(c,key=lambda e:abs(way*(e-cur['x'])-4*(t-cur['t'])*1.6))
        if cur and nxt is not None:
            ahead=[e for s in S for e in s if 0<way*(e-nxt)<40]
            if ahead: cur=None
            else:
                cur['x']=nxt; cur['t']=t; i=min(L,key=lambda k:abs(xs[k]-nxt)); h=[L[k][1] for k in L if 4<=way*(xs[k]-nxt)<=14]
                cur['p'].append((t,nxt,M(h),L[i][0],max([L[k][6] for k in L if abs(xs[k]-nxt)<=8 and len(L[k])>6] or [float('nan')]),M([L[k][3] for k in L if 4<=way*(xs[k]-nxt)<=10])))
        elif cur and t-cur['t']>1.1: cur=None
        if not cur and ends:
            e=max(ends) if way>0 else min(ends); cur={'x':e,'t':t,'p':[(t,e,float('nan'),0,float('nan'),float('nan'))],'x0':e}
        if cur:
            far=way*(cur['p'][-1][1]-cur['x0'])
            if far>best[0]: best=(far,[*cur['p']])
    return best
if __name__=='__main__':
    for p in sys.argv[1:]:
        cfg,W,en=waves(p); xs=cfg['xs']; W=[w for w in W if w[-1][0]-w[0][0]>=6 and max(M([c[1] for c in L.values()]) for _,L in w)>=0.55*cfg['hs']]
        print(f"\n== {p}: {cfg.get('try','today')} {cfg['swell']} seed {cfg['seed']} spread {cfg['spreading']}: {len(W)} waves"); clean=0; whole=0
        for w in W:
            first=next(((t,segs(L,xs)) for t,L in w if segs(L,xs)),None); r=run(w,xs,1); l=run(w,xs,-1); b,way=(r,1) if r[0]>=l[0] else (l,-1)
            seenwhole=-M([c[0] for c in w[0][1].values()])>150 and -M([c[0] for c in w[-1][1].values()])<75; places=max((len(segs(L,xs)) for _,L in w if M([c[0] for c in L.values()])<-65),default=0)
            if seenwhole: whole+=1
            if b[0]>=80 and seenwhole: clean+=1
            s=f"   {w[0][0]:5.1f}-{w[-1][0]:5.1f} s, {-M([c[0] for c in w[0][1].values()]):4.0f} to {-M([c[0] for c in w[-1][1].values()]):3.0f} m out, height {max(M([c[1] for c in L.values()]) for _,L in w):4.2f}; places at once {places}; "
            if first and b[1]:
                q=b[1]; at=lambda u,k: M([e[k] for e in q if abs(way*(e[1]-q[0][1])-u)<=9 and e[k]==e[k]])
                s+=f"runs {'right' if way>0 else 'left '} {b[0]:3.0f} m from x {q[0][1]:4.0f} in {q[-1][0]-q[0][0]:4.1f} s ({b[0]/max(.5,q[-1][0]-q[0][0]):3.1f} m/s); height ahead at 0/40/80/120/160: "+' '.join(f"{at(u,2):4.2f}" for u in (5,40,80,120,160))+'; face '+' '.join(f"{at(u,5):2.0f}" for u in (5,40,80,120,160))+'; power kW/m '+' '.join(f"{at(u,4):4.1f}" for u in (5,40,80,120,160))
            print(s)
        print(f"   clean rides of 80 m or more: {clean} of {whole} waves seen whole")
        if en:
            f=en['flux']; print('   energy past each line, kW a metre: '+', '.join(f"{-m:.0f} m {v[0]}" for m,v in zip(en['marks'],f))); print(f"   lost from 170 to 30 m: {f[3][0]-f[-1][0]:.1f} kW a metre; the breaking's own work {en['work'][0]} (left {en['work'][1]}, beach part {en['work'][2]}, reef {en['work'][3]}, right {en['work'][4]})")
