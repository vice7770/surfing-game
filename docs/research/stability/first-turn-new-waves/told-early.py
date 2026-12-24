"""told-early.py: the early falls (down in under 3 s after the stand) along the wave, today and with ?standDepth=told, owner's start, one surfer a wave.  python3 -I told-early.py"""
import os,sys,io,json,contextlib,collections
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from importlib.machinery import SourceFileLoader
with contextlib.redirect_stdout(io.StringIO()): z=SourceFileLoader('front',H+'/front.py').load_module().z
c=z.c; D=collections.defaultdict(dict); names=collections.Counter()
for fn in sorted(os.listdir(c.H)):
    if not fn.endswith('.jsonl'): continue
    for l in open(c.H+fn):
        if '"kind":"end"' not in l: continue
        d=json.loads(l)
        if d['start']!=0 or d['stand'] is None: continue
        names[d['style']]+=1; D[fn[:3],d.get('wave')][d['style']]=(d['fell']-d['stand']) if d['fell'] is not None else 99
print(dict(names))
pairs=[(a,a+'+told') for a in names if a+'+told' in names]+([('along','r2-1+told')] if 'r2-1+told' in names and 'along+told' not in names else [])
for a,b in pairs:
    out=[]
    for lab,f in(('older 1-3',lambda k:k[2]=='o' and int(k[1])<4),('new 1-3',lambda k:k[2]=='n' and int(k[1])<4),('older 4-6',lambda k:k[2]=='o' and int(k[1])>3),('new 4-6',lambda k:k[2]=='n' and int(k[1])>3)):
        V=[v for k,v in D.items() if f(k[0]) and a in v and b in v]; out.append(f"{lab}: {sum(v[a]<3 for v in V)} -> {sum(v[b]<3 for v in V)} of {len(V)}")
    print(f"{a:12s} {b:16s} | "+' | '.join(out))
