"""check.py: two statements of the README on the nine older seas of each size (later/, the stick at 1.1 to 1.6 s and all eight sticks): would L2 alone pass the three registered lines against the two pumps, and how near the edge of the sole the feet are while the surfer leans. Run in the folder that holds the rides."""
import json,glob
from math import comb
from statistics import median
chance=lambda a,b: min(1,2*sum(comb(a+b,i) for i in range(min(a,b)+1))/2**(a+b)) if a+b else 1
mean=lambda v: sum(v)/len(v) if v else None
for z in 'BM':
    E={}
    for f in sorted(glob.glob(f'later/{z}*.jsonl')):
        rows={}
        for l in open(f):
            d=json.loads(l)
            if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}
            elif not d.get('style','').endswith('+path'): continue
            elif d['kind']=='p': rows.setdefault((d['wave'],d['style']),[]).append(d['p'])
            elif d['kind']=='end' and d['stand'] is not None:
                t=[x for x in (None if d['fell'] is None else d['fell']-d['stand'],d['lost']) if x is not None]; h,s=d['style'][:-5].split('-'); e=min(t) if t else 99
                if s=='straight': continue
                s=float(s); p=[q for q in rows.get((d['wave'],d['style']),[]) if q[0]<=e]; at=lambda t: next((q for q in p if abs(q[0]-t)<=.026),None); a,b=at(s),at(s+1); n0=a and a[I['nose']]
                turn=any(q[0]>=s and q[I['nose']] is not None and n0 is not None and q[I['nose']]-n0>=45 and e>q[0]+.5 for q in p)
                lean=[abs(q[I['feet']]) for q in p if s+.6<=q[0]<=min(e-.3,s+2.5) and q[I['lean']] is not None and abs(q[I['lean']])>25 and q[I['feet']] is not None]
                E[(f,d['wave']),h,s]=dict(down=e<5,four=e<s+3.4,turn=turn,nose=None if not(a and b) or None in(n0,b[I['nose']]) else b[I['nose']]-n0,feet=lean)
    W=sorted({k[0] for k in E}); print('\n'+{'B':'Big','M':'Medium'}[z],len(W),'waves')
    for name,S in(('1.1 to 1.6 s',(1.1,1.2,1.3,1.4,1.5,1.6)),('all eight sticks',(1.,1.1,1.2,1.3,1.4,1.5,1.6,2.))):
        def side(w,hs,key): return mean([float(E[w,h,s][key]) for h in hs for s in S if (w,h,s) in E and E[w,h,s][key] is not None])
        for key in('four','turn','nose'):
            v=[(side(w,('l2',),key),side(w,('p3i','p6r'),key)) for w in W]; v=[x for x in v if None not in x]; lo,hi=sum(a<b-1e-9 for a,b in v),sum(a>b+1e-9 for a,b in v)
            print(f"   {name:17s} {dict(four='down by 3.4 s after the stick',turn='turn finished',nose='nose after one second, deg')[key]:32s} L2 alone {mean([a for a,_ in v]):6.2f}, the pumps {mean([b for _,b in v]):6.2f}; middle of the differences {median(a-b for a,b in v):+6.2f}; lower on {lo}, higher on {hi}, chance {chance(lo,hi):.5f}")
    for h in('l2','p3i','p6r'):
        F=[E[k]['feet'] for k in E if k[1]==h and 1<k[2]<2 and len(E[k]['feet'])>=5]; print(f"   {h}: while the lean is over 25 deg the feet press {median(median(v) for v in F):.0f} mm out in the middle, at most {median(max(v) for v in F):.0f} mm (middle of {len(F)} rides); at 125 mm or more at some moment in {100*mean([float(max(v)>=125) for v in F]):.0f} of 100")
