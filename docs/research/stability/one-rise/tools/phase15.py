"""phase15.py: in the pump on the nine Big seas, does it matter whether the stick goes over while R2 is held or let go? The rides with the stick later than a second (later/), down within 4 s of the stick, by the wave.
R2 (hand p3i): at once from 0.3 s, let go at 1.2 s, at once again at 1.5 s, let go at 2.5 s. Slow pump (p6r): over 0.2 s from 0.6 s, let go at 1.2 s, over 0.2 s again from 1.5 s."""
import json,glob,os,re,sys
T=os.environ.get('RIDES','.')+'/'
from math import comb
L={}
for f in sorted(glob.glob(T+'later/*.jsonl')):
    m=re.search(r'/([MB])(\d)',f)
    if '"kind":"done"' not in open(f,'rb').read()[-200:].decode().replace(' ',''): continue
    for l in open(f):
        if '"kind":"end"' not in l[:40].replace(' ',''): continue
        d=json.loads(l)
        if d['stand'] is None: continue
        x=[v for v in((d['fell']-d['stand']) if d['fell'] is not None else None,d['lost']) if v is not None]; L[m[1],m[2],d['wave'],d['style']]=min(x) if x else 99
ch=lambda a,b:(lambda n:min(1,2*sum(comb(n,i) for i in range(min(a,b)+1))/2**n) if n else 1)(a+b)
for size in 'BM':
    W=sorted({k[:3] for k in L if k[0]==size}); print('Big' if size=='B' else 'Medium',len(W),'waves')
    down=lambda w,h,t,new: L[w+(f'{h}-{t}'+('+path' if new else ''),)]<float(t)+4
    for h,name in(('p3i','pump, R2 from 0.3 s'),('p6r','slow pump, R2 from 0.6 s'),('l2','L2 alone')):
        for new in(False,True):
            print(f"  {name:26s} {'new  ' if new else 'today'} down within 4 s of the stick:",'  '.join(f"{t}: {sum(down(w,h,t,new) for w in W)}" for t in('1','1.1','1.2','1.3','1.4','1.5','1.6','2')))
            for a,b,what in((('1.1','1.2'),('1.3','1.4'),'R2 held / let go'),(('1.5','1.6'),('1.3','1.4'),'R2 pressed again / let go')):
                x=[(sum(down(w,h,t,new) for t in a),sum(down(w,h,t,new) for t in b)) for w in W]; m=sum(u>v for u,v in x); l=sum(u<v for u,v in x)
                print(f"       stick {a[0]} and {a[1]} against {b[0]} and {b[1]} ({what}): {sum(u for u,_ in x)} against {sum(v for _,v in x)} of {2*len(W)}; more down on {m} waves, fewer on {l}, chance {ch(m,l):.3f}")
