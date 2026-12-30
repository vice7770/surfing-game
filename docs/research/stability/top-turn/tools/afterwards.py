# afterwards.py FILE… : what becomes of the throws of the wall's turn, those alike counted once: comes round to 45 / 20 / level / never, by it how many go over the crest's back (the crest beside them in front of the board or the board on its last 3 parts of 100) and how many fall within 0.5 and 1 s of the highest nose
import json,sys,collections,numpy as np
G=collections.defaultdict(list); seenrides=set()
for f in sys.argv[1:]:
    L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r')
    for d in L[1:]:
        if d.get('kind')!='ride' or not d['count']: continue
        x=np.array(M[d['at']*W:(d['at']+d['count'])*W],float).reshape(-1,W); c=lambda k:x[:,C.index(k)]; sn=np.where(c('snap')>.05)[0]
        if not len(sn): continue
        t=c('t'); o=next((j for j in range(sn[0],len(t)) if c('stick')[j]<-.49),None); up=c('phase')==3
        if o is None or not up[min(o+3,len(t)-1)]: G['falls before the throw'].append((0,0,0)); continue
        key=(round(float(x[min(o+12,len(x)-1),C.index('x')]),4),round(float(x[min(o+12,len(x)-1),C.index('y')]),4))
        if key in seenrides: continue
        seenrides.add(key); fx=2*(c('qx')*c('qz')+c('qw')*c('qy')); fy=2*(c('qy')*c('qz')-c('qw')*c('qx')); n=np.degrees(np.unwrap(np.arctan2(fy,-fx))); n-=360*np.round(n[o]/360); e=o
        while e<len(t)-1 and up[e+1] and e<o+60: e+=1
        top=o+int(np.argmax(n[o:min(e,o+40)+1])); lo=[next((j for j in range(top,min(e,top+39)+1) if n[j]<=v),None) for v in(0,-20,-45)]; kind='45 below' if lo[2] else '20 below' if lo[1] else 'level' if lo[0] else 'never level'
        over=bool(np.any((c('face')[o:e+1]>=.97)|(c('ahead')[o:e+1]<0))); fall=t[e]-t[top]; G[kind].append((over,e<len(t)-1 and fall<=.5,e<len(t)-1 and fall<=1))
for k in('45 below','20 below','level','never level','falls before the throw'):
    v=np.array(G[k]) if G[k] else np.zeros((0,3)); print(f"{k:24s} {len(v):3d} | over the crest {int(v[:,0].sum()) if len(v) else 0} | down within 0.5 s {int(v[:,1].sum()) if len(v) else 0}, 1 s {int(v[:,2].sum()) if len(v) else 0}")
