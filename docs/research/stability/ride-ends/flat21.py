"""flat21.py <out base>: every stored ride on today's Canyon waves in one flat table for the value count (value21.mjs): 20 rows a second, one start, the game's own.
Folders: next11 (the new game), later, new15 (its +path), m1 and out15 (the rise before), out (nothing held, a smaller and a later turn), out18 and long (8 and 10 s). The longer sole and the told height are left out: other surfers."""
import json,glob,os,sys,array
sys.path.insert(0,'.')
from math import cos,sin,radians
RD=os.environ['RIDES']+'/'; OUT=sys.argv[1]
KEEP=['tS','v','throughWater','nose','travel','pitch','lean','load','reserve','slopeSide','slopeBeach','crestSpeed','high','white','depth','stick','roll']
def take(fo,h):
    if fo in('m1','out15'): return '+' not in h
    if fo=='new15': return h.endswith('+path')
    if fo=='out': return h in('none-0.2','none-0.5','tall','tallstraight','along','late','less','straight')
    if fo=='long': return h.split('-')[0] in('l2','straight') or h in('straight',) or h[:2] in('a','b','c','d') or h[0] in 'abcd'
    return True
A=array.array('f'); rides=[]; seen={}; dup=0
for fo,pat in(('next11','?[0-9].jsonl'),('later','?[0-9].jsonl'),('new15','?[0-9]n.jsonl'),('m1','?[0-9]n.jsonl'),('out15','?[0-9]n.jsonl'),('out','?[0-9]n.jsonl'),('out18','?[0-9].jsonl'),('long','?[0-9].jsonl')):
    n0=len(rides)
    for f in sorted(glob.glob(RD+fo+'/'+pat)):
        z=os.path.basename(f)[0]
        if z not in 'BM': continue
        P={}; E={}; L={}; sea=None; cap=0
        for line in open(f):
            if line.startswith('{"kind":"q"') or line.startswith('{"kind":"w"') or line.startswith('{"kind":"f"') or line.startswith('{"kind": "q"'): continue
            d=json.loads(line); k=d['kind']
            if k=='control': sea=d['seed']; assert d['line']=='reef' and d['swell']=={'B':'big','M':'medium'}[z],f; cols=d['cols']; ix=[cols.index(c) for c in KEEP]; ia=cols.index('ahead'); ic=cols.index('crestSpeed'); continue
            if d.get('start',0)!=0 or k=='done': continue
            h=d['style']
            if not take(fo,h): continue
            key=(d['wave'],h)
            if k=='p': P.setdefault(key,{})[round(d['p'][0]*20)]=d['p']; cap=max(cap,d['p'][0])
            elif k=='last': L[key]=d['rows']
            elif k=='end': E[key]=d
        for (wv,h),e in E.items():
            if e['stand'] is None or (wv,h) not in P: continue
            p=P[(wv,h)]
            for r in L.get((wv,h),[]):
                i=round(r[0]*20)
                if abs(r[0]-i/20)<.009 and i not in p: p[i]=r
            x=[v for v in((e['fell']-e['stand']) if e['fell'] is not None else None,e['lost']) if v is not None]; T=min(x) if x else None
            watched=max(T or 0,{'next11':5.1,'later':6.1,'new15':5.1,'m1':5.1,'out15':5.1,'out':6.0,'out18':8.0,'long':10.0}[fo])
            start=len(A)//(len(KEEP)+3); D=c=None; prev=None; X=0.0; n=0
            for i in sorted(p):
                q=p[i]; a=q[ia]; cs=q[ic]
                if prev is None: D=a; c=cs
                else:
                    o=p[prev]; dt=q[0]-o[0]; X+=dt*.5*(o[1]*sin(radians(o[4]))+q[1]*sin(radians(q[4])))
                    if D is not None and c is not None:
                        g=D+(o[1]*cos(radians(o[4]))-c)*dt
                        if a is not None and abs(a-g)<1.6*max(1,dt/.05): D=a; c=cs if cs is not None else c
                        else: D=g
                    else: D,c=a,cs
                A.extend([(-999.0 if q[j] is None else float(q[j])) for j in ix]+[-999.0 if D is None else float(D),X,-999.0 if c is None else float(c)]); prev=i; n+=1
            rides.append([fo,z,sea,wv,h,start,n,T,watched,1 if e['lost'] is not None and T==e['lost'] else 0])
    print(fo,len(rides)-n0,'rides')
open(OUT+'.f32','wb').write(A.tobytes()); json.dump({'cols':KEEP+['own','X','ownCrest'],'rides':rides},open(OUT+'.json','w'))
print(len(rides),'rides',len(A)//(len(KEEP)+3),'rows')
