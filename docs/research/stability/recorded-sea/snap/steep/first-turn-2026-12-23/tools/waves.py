"""The same script of first turns on several seas: name=files... ; how many surfers are up t s after the stand, straight against steering."""
import json,sys,collections
def load(files):
    A=[]
    for f in files:
        seed=int(''.join(c for c in f.split('/')[-1] if c.isdigit()))
        for l in open(f):
            r=json.loads(l); r['seed']=seed
            if r['kind']=='approach' and r['plan'] and r['end']!='cut off': A.append(r)
    return A
up=lambda r,t: r['end']!='fell' or r['up']>=t
for arg in sys.argv[1:]:
    name,files=arg.split('='); A=load(files.split(','))
    B=collections.defaultdict(dict)
    for r in A:
        p=r['plan']; B[(r['seed'],r['wave'],r['x'])][(p.get('stance') or 'R2','straight' if p.get('push')==0 else (p['dir'],p['t0']))]=r
    need=[('R2','straight')]+[('R2',(d,t)) for d in (-1,1) for t in (.2,.6,1.0)]+[(s,(d,.2)) for d in (-1,1) for s in ('L2','tall')]
    F=[v for v in B.values() if all(k in v for k in need)]; n=len(F)
    last=min(max(r['up'] for r in v.values()) for v in F) if F else 0
    print(f"{name}: {n} surfers")
    for t in (1.5,2.5,4,5.4,7.9):
        if t>5.5 and not any(r['up']>5.6 for v in F for r in v.values()): continue
        m=lambda s,t0: 100*sum(up(v[(s,(d,t0))],t) for v in F for d in (-1,1))/(2*n)
        print(f"   up {t} s after the stand: straight {100*sum(up(v[('R2','straight')],t) for v in F)/n:3.0f} % | first turn R2 at 0.2 / 0.6 / 1.0 s {m('R2',.2):3.0f} {m('R2',.6):3.0f} {m('R2',1.0):3.0f} % | L2 {m('L2',.2):3.0f} | tall {m('tall',.2):3.0f}")
    import statistics as st
    q=[v[('R2',(d,.2))] for v in F for d in (-1,1)]
    g=lambda i,t: st.median(abs(r['climb'][round(t*10)][i]) for r in q if len(r['climb'])>round(t*10)+3)
    s=lambda i,t: st.median(r['climb'][round(t*10)][i] for r in q if len(r['climb'])>round(t*10)+3 and r['climb'][round(t*10)][i] is not None)
    if q: print(f"   at the stand {s(2,0):.1f} m/s, {s(6,0):.1f} m ahead, slope {s(5,0):.0f}; 0.8 s later {s(2,.8):.1f} m/s, {s(6,.8):.1f} m, slope {s(5,.8):.0f}, lean {g(4,.8):.0f}; 1.2 s after the stick nose {g(0,1.4):.0f} deg")
