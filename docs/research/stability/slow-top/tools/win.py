# win.py <tag> [side,side] [perfect's tag, w]: by arm: falls while the perfect body of the same start (runs w-*) is still on the front or down the wave ("to win"), the other falls, up after 1 2 3 s, down the wave, and the way and nose
import json,sys,os,numpy as np,collections
R=os.environ['RUNS'].rstrip('/')+'/'; tag=sys.argv[1]; pt=sys.argv[3] if len(sys.argv)>3 else 'w'
sides=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='-' else None
def load(run):
    L=[json.loads(l) for l in open(R+run+'.jsonl')]; C=L[0]['columns']; c={k:i for i,k in enumerate(C)}; m=np.memmap(R+run+'.f32',dtype=np.float32,mode='r').reshape(-1,len(C))
    for d in L:
        if d['kind']=='ride' and d['count']>0: yield d,np.array(m[d['at']:d['at']+d['count']],float),c
G=collections.OrderedDict()
for w in [q for q in (os.environ['ONLY'].split(',') if 'ONLY' in os.environ else ('m1-4','m2-8','b1-1')) if os.path.exists(R+tag+'-'+q+'.jsonl') and os.path.getsize(R+tag+'-'+q+'.f32')>0]:
    P={}
    for d,x,c in load(pt+'-'+w):
        n=d['plan']['name'].split('|',1)
        if n[0]!='soles': continue
        g=lambda k:x[:,c[k]]; bad=(g('ahead')<-.3)|(g('deck')>.5); dn=(g('share')<.45)&(g('through')>=6)&(g('ahead')>0)
        P[n[1]]=(g('t')[np.argmax(bad)] if bad.any() else 99, g('t')[np.argmax(dn)] if dn.any() else 99)
    for d,x,c in load(tag+'-'+w):
        h,n=d['plan']['name'].split('|',1); f=n.split('|')
        o=n; n=n.replace('|forward|','|none|').replace('|down|','|none|'); hand='' if o==n else ' '+d['plan']['hand']
        if h=='soles' or n not in P or (sides and f[0] not in sides): continue
        fell=d['fell'] if d['fell'] is not None else 99; bad,dn=P[n]; g=lambda k:x[:,c[k]]
        e=max(1,int(round(fell*60))) if fell<99 else len(x); q=x[:e]; down=((q[:,c['share']]<.45)&(q[:,c['through']]>=6)&(q[:,c['ahead']]>0)).any()
        ok=fell<99 and (fell<bad or dn<bad)
        for s in ('all',f[1]): G.setdefault((h+' '+d['arm']+hand,s),[]).append((ok,fell<99 and not ok,fell>1,fell>2,fell>3,down,min(dn,99)<bad,min(fell,4)))
print('arm, pace        n | falls to win, other falls | up of 100 after 1 2 3 s | down (perfect) | s standing')
for k,v in sorted(G.items(),key=lambda z:(z[0][1],z[0][0])): a=np.array(v,float); print(f"{k[0]:16s} {k[1]:5s} {len(a):3d} | {int(a[:,0].sum()):3d} {int(a[:,1].sum()):3d} | {100*a[:,2].mean():4.0f}{100*a[:,3].mean():4.0f}{100*a[:,4].mean():4.0f} | {int(a[:,5].sum()):3d} ({int(a[:,6].sum())}) | {a[:,7].mean():.2f}")
