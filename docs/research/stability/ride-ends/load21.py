"""load21.py <out.pickle> <folder> [<folder> ...]: every stored ride of these folders in one pickle, with what order 21 asks for worked out beside the rows.
RIDES = the folder that holds them. Ride key: (size, sea, wave, hand). Rows by twentieths of a second after the stand up to 4.5 s (or 8, 10 where they were kept), then the last 0.8 s before a fall, thinned to the same twentieths.
Worked out: D, the metres ahead of the OWN crest (order 16's reading: where the gauge goes over to another crest the own one runs on at its last pace) and c, that crest's speed; X, the metres along the wave since the stand (+ the way it breaks), and Z, toward the beach (speed and way of travel added up);
the white of the wave: T(x), when it has come to the place x along the wave, from the straight surfer's rows."""
import json,glob,os,pickle,sys
from math import cos,sin,radians
RD=os.environ['RIDES']+'/'
OUT,FOLD=sys.argv[1],sys.argv[2:]
R={}; W={}; COLS=None
for fo in FOLD:
    for f in sorted(glob.glob(RD+fo+'/*.jsonl')):
        z=os.path.basename(f)[0]
        if z not in 'BM' or not os.path.basename(f)[1].isdigit(): continue
        if os.environ.get('ONLY') and not f.endswith(os.environ['ONLY']+'.jsonl'): continue
        sea=None
        for line in open(f):
            d=json.loads(line); k=d['kind']
            if k=='control':
                assert d['swell']==({'B':'big','M':'medium'}[z]) and d['line']=='reef'
                sea=d['seed']; COLS=COLS or d['cols']; assert COLS==d['cols']; hands=set(d['side'][0]) if d.get('side') else set(d['styles']); continue
            if k=='done' or d.get('start',0)!=0: continue
            wv=(z,sea,d['wave']); key=(*wv,d['style'])
            if k=='f': W.setdefault(wv,{}).setdefault('f',{})[round(d['tS'],2)]=(d['x'],d['ahead'],d['white'],d['front'],d['v'])
            elif k=='w': W.setdefault(wv,{}).setdefault('w',{})[round(d['tS'],2)]=d['w']
            elif k=='stand':
                g=R.setdefault(key,{}); g['stand']=d; g.setdefault('p',{}); g['folder']=fo
            elif k=='p': R[key]['p'][round(d['p'][0]*20)]=d['p']
            elif k=='last': R[key]['last']=d['rows']; R[key]['test']=d['test']; R[key]['cause']=d['cause']; R[key]['fell']=d['fell']
            elif k=='back': R[key]['back']=d
            elif k=='end':
                if d['stand'] is None: continue
                g=R[key]; g['end']=d; g['fell']=None if d['fell'] is None else round(d['fell']-d['stand'],3); g['lost']=d['lost']; g['cause']=d['cause']
C={n:i for i,n in enumerate(COLS)}
for key,g in R.items():
    P=dict(g['p'])
    for r in g.get('last') or []:          # sixty a second: the ones nearest to a twentieth fill what the rows leave out
        i=round(r[0]*20)
        if abs(r[0]-i/20)<.009 and i not in P: P[i]=r
    g['p']=P; D=None; c=None; X=Z=0.0; g['own']={}; g['XZ']={}; prev=None; sw=0
    for i in sorted(P):
        p=P[i]; a=p[C['ahead']]; cs=p[C['crestSpeed']]
        if prev is None: D=a; c=cs
        else:
            q=P[prev]; dt=p[0]-q[0]; tv=radians(q[C['travel']]); tv2=radians(p[C['travel']])
            X+=dt*.5*(q[1]*sin(tv)+p[1]*sin(tv2)); Z+=dt*.5*(q[1]*cos(tv)+p[1]*cos(tv2))
            if D is not None and c is not None:
                guess=D+(q[1]*cos(tv)-c)*dt
                if a is not None and abs(a-guess)<1.6*max(1,dt/.05): D=a; c=cs if cs is not None else c
                else: D=guess; sw+=1
            else: D,c=a,cs
        g['own'][i]=(D,c); g['XZ'][i]=(X,Z); prev=i
    g['other']=sw
pickle.dump((COLS,R,W),open(OUT,'wb'),protocol=4)
print(OUT,len(R),'rides',len(W),'waves')
