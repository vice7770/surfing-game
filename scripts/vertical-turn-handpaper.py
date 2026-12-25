"""Order 19, step 1: what a hand in the wave would give at the turn at the top, beside what is missing.
  python3 scripts/vertical-turn-handpaper.py <out of vertical-turn-handpaper.mjs> <out of vertical-turn-throw.mjs with tally.hand>
Three numbers in a row are the 10th, 50th and 90th of 100. N s and N m s; `inside` is the side the nose turns to; + roll lifts the inside edge, + yaw turns into the turn, + brake takes speed."""
import json,sys
def q(x,d=1):
    x=sorted(v for v in x if v is not None)
    return ' / '.join(str(round(x[min(len(x)-1,int(len(x)*p))],d)) for p in (.1,.5,.9)) if x else '-'
Z=[0.4,0.15,-0.1,-0.35,-0.6]; ARM=0; DT=1/60
def row(h): return dict(side=h[0],z=h[1],k=h[2],back=h[3],far=h[4],D=h[5:8],L=h[8:11],r=h[11:14],pace=h[14],cap=h[15],arm=h[16],wide=h[17],deep=h[18])
def hands(t): return [row(h) for h in t['hands'] if h[16]==ARM]
def give(h,inside,way,lift=True):
    F=[a+(b if lift else 0) for a,b in zip(h['D'],h['L'])]; r=h['r']
    n=(sum(a*a for a in way))**.5 or 1
    return dict(roll=r[0]*F[1]-r[1]*F[0],yaw=inside*(r[2]*F[0]-r[0]*F[2]),nod=r[1]*F[2]-r[2]*F[1],across=inside*F[0],up=F[1],on=F[2],brake=-sum(a*b for a,b in zip(F,way))/n,size=sum(a*a for a in F)**.5,cap=h['cap'],far=h['far'],pace=h['pace'])
def clip(t):  # where the clip's hand is, t from the highest nose
    if t<0.1 or t>0.68: return None
    z=0.4-(t-0.1)/0.58; return min(range(5),key=lambda i:abs(Z[i]-z)), 0 if t<0.3 else 1
KEYS=('roll','yaw','nod','across','up','on','brake')
def at(t,inside,z,k,back): 
    for h in hands(t):
        if h['side']==inside and h['z']==Z[z] and h['k']==k and (h['back']>0)==back: return h
def sums(ticks,inside,way,where,a,b,lift=True,flip=1):
    """N s and N m s of the hand from a to b s (from the highest nose), at the place `where(t, tick)` gives, or None; the arm's reach held to."""
    out=dict.fromkeys(KEYS,0.); out.update(n=0,out=0,cap=0,peak=0.,wet=0)
    for o in ticks:
        if not (a-1e-6<=o['T']<=b+1e-6): continue
        w=where(o['T'],o)
        if w is None: continue
        z,k,back=w; h=at(o,inside,z,k,back); out['n']+=1
        if h is None: out['out']+=1; continue
        g=give(h,inside,way(o),lift)
        for x in KEYS: out[x]+=g[x]*DT
        out['cap']+=g['cap']; out['peak']=max(out['peak'],g['size']); out['wet']+=g['size']>1
    out['roll']*=flip; return out
def path(back=True): return lambda t,o: (None if clip(t) is None else (*clip(t),back))
def best(o,inside,way,key,sign,lift=True):
    b=None
    for h in hands(o):
        if h['side']!=inside: continue
        v=sign*give(h,inside,way(o),lift)[key]
        if b is None or v>b[0]: b=(v,h)
    return b
def most(ticks,inside,way,key,sign,a,b):
    """the most any of the reachable places gives of `key` in the direction `sign`, tick by tick (nothing where it would go the other way)"""
    return sum(max(0,(best(o,inside,way,key,sign) or (0,))[0])*DT for o in ticks if a-1e-6<=o['T']<=b+1e-6)

# step 1, the surfer who can't fall: what the hand gives beside what the outside hand gave
A=[json.loads(l) for l in open(sys.argv[1])]
def share(h,n): return max(0,h/n) if abs(n)>1e-6 else 0
for kind in ('clean','late','early'):
    R=[o for o in A if o['kind']==kind]
    print(f'\n== {kind}: {len(R)} rides ({R[0]["stand"]}), nose',q([o['nose'] for o in R],0),'| high',q([o['high'] for o in R],2),'| round',q([o['round'] for o in R],0))
    for arm in (0,1):
        ARM=arm; T={}
        def add(k,v): T.setdefault(k,[]).append(v)
        for o in R:
            ticks=o['ticks']; 
            for t in ticks: t['T']=t['t']
            I=1 if sum(t['yaw'] for t in ticks if 0<=t['T']<=.5)>0 else -1; way=lambda t:t['way']; F=I   # + lifts the inside edge
            run=None;L=None
            for t in ticks:
                run=((run[0] if run else t['T']),t['T']) if -.3<=t['T']<=.72 and t['load']<.3 else None
                if run and (L is None or run[1]-run[0]>L[1]-L[0]): L=run
            need=lambda a,b:sum(I*t['roll']*DT for t in ticks if a-1e-6<=t['T']<=b+1e-6)
            add('0 light, s',L[1]-L[0]+DT if L else 0)
            if L and L[1]-L[0]>=.1:
                n=need(*L); s=sums(ticks,I,way,path(),*L,flip=F); add('1 light: roll the outside hand gave',n); add('1 light: roll of the clip hand',s['roll']); add('1 light: share, right way',share(s['roll'],n))
                sg=1 if n>0 else -1; add('1 light: most any place inside gives, right way',most(ticks,I,way,'roll',F*sg,*L)); add('1 light: share of that',most(ticks,I,way,'roll',F*sg,*L)/abs(n)); add('1 light: most the OTHER hand gives, right way',most(ticks,-I,way,'roll',F*sg,*L)); add('1 light: share of that other hand',most(ticks,-I,way,'roll',F*sg,*L)/abs(n))
            n=need(0,.5); add('2 0..0.5: roll the outside hand gave',n)
            s=sums(ticks,I,way,path(),-.3,.5,flip=F); d=sums(ticks,I,way,path(),-.3,.5,lift=False,flip=F)
            for k in KEYS: add('2 clip hand to 0.5: '+k,s[k])
            add('2 clip hand to 0.5, drag alone: roll',d['roll']); add('2 clip hand: out of reach',s['out']/max(1,s['n'])); add('2 clip hand: at the limit',s['cap']/max(1,s['n']-s['out'])); 
            s=sums(ticks,I,way,path(),.1,.68,flip=F)
            for k in ('yaw','brake','up','across'): add('3 clip hand all its time: '+k,s[k])
            for k,g in (('roll',1),('roll',-1),('yaw',1),('brake',1)): add(f'4 most any place -0.3..0.5: {k} {g:+d}',most(ticks,I,way,k,(F if k=='roll' else 1)*g,-.3,.5))
        print(f' -- arm {(1.25,1.45)[arm]} m')
        for k in sorted(T):
            x=T[k]; extra=f' | a third or more in {sum(v>=1/3 for v in x)}' if 'share' in k else ''; print(f'  {k:52} {q(x,2 if any(w in k for w in ("share","light, s","limit","reach")) else 1)} (n {len(x)}){extra}')

# step 1, our surfer's 30 fresh starts: what each lacks 0.35 s after the top against the good ride, and what the hand gives by then
M=73.;W0=3.3;INERTIA=4.5
A=[json.loads(l) for l in open(sys.argv[2])]; A=[o for o in A if 'ticks' in o]; way=lambda t:t['felt'][13:16]
for o in A:
    for t in o['ticks']: t['T']=round(t['t']-o['t'],3); t['load']=t['felt'][20]; t['yaw']=t['felt'][5]
near=lambda o,T:min(o['ticks'],key=lambda t:abs(t['T']-T))
for arm in (0,1):
    ARM=arm
    for qq in (.35,1):
        R=[o for o in A if o['q']==qq]; good=[o for o in R if o['start']==-1][0]; I=1 if sum(t['yaw'] for t in good['ticks'] if 0<=t['T']<=.4)>0 else -1; g=near(good,.35); tn=lambda o:sum(I*t['yaw']*DT for t in o['ticks'] if 0<=t['T']<=.35)
        print(f'\n== arm {(1.25,1.45)[arm]} m, spread x {qq}, inside {I:+d}')
        if qq==1:
            print('   the good ride: T, weight, hips to the inside cm | hand: out m, pace, push N, across, up, roll (+ lifts the inside edge), yaw into the turn, brake, reach')
            for T in (-.3,-.2,-.1,0,.1,.2,.3,.4,.5,.6,.68):
                o=near(good,T); w=clip(o['T']) or (0,0); h=at(o,I,w[0],w[1],True)
                if h is None: print('   %5.2f %5.2f %4.0f | out of reach'%(o['T'],o['load'],100*I*o['felt'][7])); continue
                e=give(h,I,way(o)); print('   %5.2f %5.2f %4.0f | %4.2f %4.1f %4.0f %5.0f %5.0f %5.0f %5.0f %5.0f %5.2f'%(o['T'],o['load'],100*I*o['felt'][7],h['wide'],e['pace'],e['size'],e['across'],e['up'],I*e['roll'],e['yaw'],e['brake'],e['far']))
            for nm,(a,b) in {'-0.3..0.5':(-.3,.5),'light .33...55':(.33,.55),'0.1..0.68':(.1,.68)}.items(): print('   good ride',nm,{k:round(v,1) for k,v in sums(good['ticks'],I,way,path(),a,b,flip=I).items()})
        F=[o for o in R if o['start']>=0]; T={}
        def add(k,v): T.setdefault(k,[]).append(v)
        print('   come round',sum(o['round']>=110 for o in F),'land',sum(bool(o['fine']) for o in F),'of',len(F))
        for o in F:
            c='A lands' if o['fine'] else 'B round, falls' if o['round']>=110 else 'C not round'
            if o['ticks'][-1]['T']<.35: add(c+': over before 0.35 s',1); continue
            n=near(o,.35); need=-M*(W0*I*(n['felt'][7]-g['felt'][7])+I*(n['felt'][10]-g['felt'][10])); s=sums(o['ticks'],I,way,path(),-.3,.35,flip=I); l=sums(o['ticks'],I,way,path(),.1,.68,flip=I)
            add(c+': 1 across lacking, N s (+ inside)',need); add(c+': 1 across lacking, size',abs(need)); add(c+': 1 across, clip hand',s['across']); add(c+': 1 across, clip hand share',max(0,s['across']/need)); add(c+': 1 across, best place share',most(o['ticks'],I,way,'across',1 if need>0 else -1,-.3,.35)/abs(need)); add(c+': 1 across, other hand best share',most(o['ticks'],-I,way,'across',1 if need>0 else -1,-.3,.35)/abs(need))
            y=INERTIA*(tn(good)-tn(o))/.35; add(c+': 2 turn lacking, N m s',y); add(c+': 2 turn, clip hand by 0.35',s['yaw']); add(c+': 2 turn, best place by 0.35',most(o['ticks'],I,way,'yaw',1,-.3,.35))
            if y>2: add(c+': 2 turn, clip hand share',max(0,s['yaw']/y)); add(c+': 2 turn, best place share',most(o['ticks'],I,way,'yaw',1,-.3,.35)/y)
            add(c+': 3 clip hand roll all its time',l['roll']); add(c+': 3 clip hand yaw all its time',l['yaw']); add(c+': 3 clip hand brake',l['brake']); add(c+': 3 out of reach',l['out']/max(1,l['n']))
        for k in sorted(T):
            x=T[k]; extra=f' | a third or more in {sum(v>=1/3 for v in x)}' if 'share' in k else ''; print(f'   {k:50} {q(x,2 if "share" in k or "reach" in k else 1)} (n {len(x)}){extra}')
