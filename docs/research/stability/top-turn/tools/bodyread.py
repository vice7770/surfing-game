# bodyread.py TAG [all] : rides whose body follows a found movement: the highest nose as the beach sees it and what comes after it, by plan
import json,os,sys,glob,collections,statistics as S,numpy as np
T=os.environ['TT']+'/runs/'
def turns(tag):
    for f in sorted(glob.glob(f'{T}{tag}-strip?.jsonl')):
        L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); c=C.index; ok=os.path.getsize(f[:-5]+'f32'); M=np.memmap(f[:-5]+'f32',dtype=np.float32,mode='r') if ok else None
        for d in L:
            if d.get('kind')!='ride' or not d['count']: continue
            a=np.array(M[d['at']*W:(d['at']+d['count'])*W]).reshape(-1,W).astype(float); g=lambda k,a=a,c=c:a[:,c(k)]; x,y,z,q=(g(k) for k in('qx','qy','qz','qw')); nx,ny=2*(x*z+q*y),2*(y*z-q*x)
            se=np.where(np.hypot(nx,ny)<.35,np.nan,np.degrees(np.arctan2(ny,-nx))); sl=np.degrees(np.arctan(np.hypot(g('slopeX'),g('slopeZ')))); n=len(a)-(d['fell'] is not None)
            r={'d':d,'start':L[0]['starts'][d['wave']-1],'a':a,'g':g,'se':se,'sl':sl,'n':n}
            up=[i for i in range(12,n) if np.isfinite(se[i]) and 0<se[i]<=90 and g('face')[i]>=.15 and g('load')[i]>.2]
            if up:
                k=max(up,key=lambda i:se[i]); r.update(top=k,nose=se[k],face=g('face')[k],foam=g('foam')[k],v=g('through')[k])
                for b in(0,20,45): r[b]=next(((i-k)/60 for i in range(k,n) if np.isfinite(se[i]) and se[i]<=-b),None)
            yield r
if __name__=='__main__':
    G=collections.defaultdict(list); m=lambda q:'-' if not q else f'{S.median(q):.2f}'
    for r in turns(sys.argv[1]): G[r['d']['name']].append(r)
    for n,q in G.items():
        t=[r for r in q if 'top' in r]; good=[r for r in t if r['nose']>=30 and r[45] is not None and r['foam']>=0]
        print(f"{n:26s}: {len(q)} rides, nose seen {m([r['nose'] for r in t])} at {m([r['face'] for r in t])}, 45 below {len(good)}, of these from 30 up in {m([r[45] for r in good])} s (nose {m([r['nose'] for r in good])} at {m([r['face'] for r in good])}); in the upper half {sum(r['face']>=.5 for r in good)}; the videos' {sum(r['face']>=.5 and r[45]<=.65 for r in good)}; falls {m([r['d']['fell'] for r in q if r['d']['fell']])}")
        if len(sys.argv)>2:
            for r in q: s=r['start']; print('     ',s,{k:(round(float(r[k]),2) if r.get(k) is not None else None) for k in('nose','face','foam','v',0,20,45) if k in r},'top at',round((r['top']+1)/60,2) if 'top' in r else None,'fell',r['d']['fell'],r['d']['test'])
