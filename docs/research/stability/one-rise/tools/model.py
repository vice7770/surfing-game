"""model.py: one path for the body after the stand, tried in one dimension on flat water, before anything is built.
The body is one mass on the leg's spring and damper (AttachedRider.ts, 447e33803: 20,000 N/m, 0.35 of critical, 73 kg). y = its height over the landing crouch, m; P = the pose's height; leg = its fold (rest) and its true
length change (ext); y = P + ext. The legs fold by the game's own law (LEG_FREQUENCY 12, Compress as fast as the load gives way, Crouch 6 m/s2 and 1.5 m/s, up 15 m/s2 and caught by the spring).
today: `standRise=gentle` as it is. path: the new form.   python3 -I model.py"""
import math
M=73.0; K=20000.0; C=2*.35*math.sqrt(K*M); G=9.81; RISE=.28; H=1/240; DEPTH=.30; SHARE=.65
def gentle(u):
    a=.3; return (u-(a/math.pi)*math.sin(math.pi*u/a)) if u<a else u+((1-a)/math.pi)*math.sin(math.pi*(u-a)/(1-a))
def gentler(u):
    a=.3; return (1-math.cos(math.pi*u/a)) if u<a else 1+math.cos(math.pi*(u-a)/(1-a))
mj=lambda u:u**3*(10-15*u+6*u*u) if u<1 else 1.0
mjr=lambda u:30*u*u*(1-u)**2 if u<1 else 0.0
def ramp(t,at,over): return max(0.,min(1.,(t-at)/over)) if over>0 else float(t>=at)
def hands(name):
    """crouch 0..1 (a full L2 is 0.65 of the depth) and compress 0..1 at time t after the stand"""
    p=name.split('+'); f=[]
    for q in p:
        k,*a=q.split('@'); at=float(a[0].split('/')[0]) if a else 0.; ov=float(a[0].split('/')[1]) if a and '/' in a[0] else 0.
        f.append((k,at,ov))
    def g(t):
        c=r=0.
        for k,at,ov in f:
            if k=='L2': c=max(c,ramp(t,at,ov))
            if k=='R2': r=max(r,ramp(t,at,ov))
            if k=='R2off': r=min(r,1-ramp(t,at,ov))
            if k=='L2off': c=min(c,1-ramp(t,at,ov))
            if k=='pump': r=max(r,float(t>=at and (t-at)%ov<ov/2))
            if k=='own': r=max(r,float(at<=t<1.2 or (t>=1.5 and (t-1.5)%1.3<1)))
        return c,r
    return g
def ride(form,name,w=3.,lo=.80,hi=1.25,w2=None,lam=12.,T=5.,end='own',hand=1.2):
    g=hands(name); y=v=0.; P=0.; ext=0.; rest=rr=0.; deep=0.; load=M*G; on=False; py=pv=0.; out=[]; arrived=None; n=int(T/H)
    for i in range(n):
        t=i*H; c,r=g(t); asked=max(c*SHARE,r); want=-asked*DEPTH
        down=want<rest; comp=r>SHARE*c and r>0
        acc=(max(6.,load/M-.9*G) if comp else 6.) if down else 15.
        caught=1.0 if (not down) else 1e9 # projectionCatch, about 1 m/s on this spring
        vmax=1.5 if down else min(2.5,caught)
        a=max(-acc,min(acc,144*(want-rest)-24*rr)); nr=max(-vmax,min(vmax,rr+a*H)); nrest=max(-DEPTH,min(0.,rest+nr*H))
        slack=ext-load/K
        if comp and nrest<slack: nrest=min(0.,slack); nr=max(nr,(v-0))
        if form=='today' or (not on and asked<=0 and arrived is None and t<1.2):
            u=min(1,t/1.2); b,br=gentle(u),(gentler(u)/1.2 if u<1 else 0.)
            if form=='today':
                q=min(1,max(0,-rest)/.15); W=q*q*(3-2*q); w0=max(0,min(1,(asked-SHARE)/(1-SHARE)));
                if u<.3: deep=min(w0,deep+10*H) if w0>deep else max(w0,deep-10*H)
                W*=1-deep; o=mj(min(1,t/.8)); b=(1-W)*b+W*o
                nP=RISE*b
            else: nP=RISE*b
            Pr=(nP-P)/H if i else 0.
        elif arrived is not None: Pr=lam*(RISE-P); nP=P+Pr*H
        else:
            if not on: on=True; py,pv=P+ext,v; held=asked
            changed=hand is not None and t>=hand and abs(asked-held)>1e-9; held=asked
            goal=RISE-asked*DEPTH; ww=w if (w2 is None or P<RISE-.005) else w2
            a_=ww*ww*(goal-py)-2*ww*pv; a_=max((lo-1)*G,min((hi-1)*G,a_)); pv+=a_*H; py+=pv*H
            own=v+(K*(ext-nrest)+M*a_)/C; cap=lam*max(0.,RISE-P); Pr=max(0.,min(cap,own)); nP=P+Pr*H
            if Pr!=own:
                need=ext+(M*a_+C*(v-Pr))/K; need=max(-DEPTH-.02,min(0.,need)); nr=(need-rest)/H; nrest=need
            # The end: the pose's last way at its own rate and the legs' own law would both keep the push inside the band.
            left=lam*(RISE-nP); ownpush=(C*left+M*(144*(want-nrest)-24*nr))/M/G
            if changed: arrived=t; nrest=max(-DEPTH,min(0.,rest)); nr=rr; Pr=min(max(0.,own),lam*max(0.,RISE-P)); nP=P+Pr*H
            elif (RISE-nP<.001 and abs(py-goal)<.005 and abs(pv)<.03) if end=='place' else (lo-1<=ownpush<=hi-1 and abs(144*(want-nrest))<.2*G and left*C/M/G<hi-1 and abs(pv)<.12): arrived=t; nrest=max(-DEPTH,min(0.,nrest)); nr=max(-1.5,min(1.5,nr))
        rest,rr=nrest,nr
        er=v-Pr; F=max(0.,M*G-K*(ext-rest)-C*er); v+=(F/M-G)*H; y+=v*H; P=nP; ext=y-P; load=F
        out.append((t,y,P,rest,F/M/G,RISE+want))
    return out,arrived
def show(name,**k):
    line=[]
    for form in('today','path'):
        o,arr=ride(form,name,**k); z=[x for x in o if x[0]>=.2]; lo=min(z,key=lambda x:x[4]); hi=max(z,key=lambda x:x[4]); early=[x for x in o if .2<=x[0]<=1.2]
        low=next((x[0] for i,x in enumerate(o) if x[0]>.1 and all(abs(q[1]-q[5])<.02 for q in o[i:i+24])),None)
        line.append(f"{form}: push {lo[4]:.2f} ({lo[0]:.2f} s) to {hi[4]:.2f} ({hi[0]:.2f} s); by the stance's height within 2 cm at {low if low is None else round(low,2)} s; steepest pose {max((b[2]-a[2])/H for a,b in zip(o,o[1:])):.1f} m/s"+(f"; the path ends at {arr:.2f} s" if arr else ('; no end by 3 s' if form=='path' else '')))
    print(f"{name:26s}| "+' | '.join(line))
def lift(name,**k):
    """what a pump lifts the body late in the ride, 2.4 to 4.9 s, cm"""
    return ' and '.join(f"{100*(max(x[1] for x in o if x[0]>2.4)-min(x[1] for x in o if x[0]>2.4)):.1f}" for o in (ride(f,name,**k)[0] for f in('today','path')))
if __name__=='__main__':
    ALL=['none','L2','L2@.2','L2@.5','R2@.1/.2','R2@.2','R2@.3','R2@.5','L2+R2@.2','L2+R2@.2/.2','L2+R2@.3','L2+R2@.6','L2+R2@.6/.2','L2+own@.2','L2+own@.3','L2+own@.6','L2+pump@.3/.8','L2+pump@.6/.8','R2@.2+R2off@.5','L2+L2off@.4','L2+R2@.2+R2off@.5']
    for k in(dict(w=3.,w2=6.),dict(w=3.,w2=8.),dict(w=4.,w2=8.),dict(w=3.,w2=8.,hand=None)):
        print('\n',k,'push from 0.2 s until the path ends (today: to 1.5 s), when the body is by the stance held, when the path ends; the pump\'s lift late, today and path, cm')
        for n in ALL:
            t0,_=ride('today',n,**k); o,arr=ride('path',n,**k); T=arr or 5.; a=[x[4] for x in t0 if .2<=x[0]<=1.5]; b=[x[4] for x in o if .2<=x[0]<=T]; after=[x[4] for x in o if T<x[0]<=T+.25]
            near=lambda o:next((round(x[0],2) for i,x in enumerate(o) if x[0]>.1 and all(abs(q[1]-q[5])<.02 for q in o[i:i+24])),None)
            print(f"{n:20s} {min(a):.2f} to {max(a):.2f} -> {min(b):.2f} to {max(b):.2f} | by the stance {near(t0)} -> {near(o)} s | ends {arr and round(arr,2)} s, push in the 0.25 s after it {min(after) if after else 0:.2f} to {max(after) if after else 0:.2f}"+(f" | lift {lift(n,**k)}" if 'own' in n or 'pump' in n else ''))
