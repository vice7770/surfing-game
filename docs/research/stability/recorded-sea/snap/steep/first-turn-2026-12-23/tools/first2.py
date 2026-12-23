"""The first seconds after the stand, surfer by surfer: nobody steering against the same surfer steering at 0.2, 0.6, 1.0 and 1.5 s, in each stance."""
import json,sys,collections,statistics as st
A=[]
for f in sys.argv[1:]:
    seed=int(''.join(c for c in f.split('/')[-1] if c.isdigit()))
    for l in open(f):
        r=json.loads(l); r['seed']=seed
        if r['kind']=='approach' and r['plan'] and r['end']!='cut off': A.append(r)
B=collections.defaultdict(dict)
for r in A:
    p=r['plan']; B[(r['seed'],r['wave'],r['x'])][(p.get('stance') or 'R2', 'straight' if p.get('push')==0 else (p['dir'],p['t0']))]=r
full={k:v for k,v in B.items() if len(v)==27}
print('surfers',len(B),'with all 27 rides',len(full))
up=lambda r,t: r['end']!='fell' or r['up']>=t
for s in ('R2','L2','tall'):
    for t in (1.5,2.5,4,5.4):
        c=sum(up(v[(s,'straight')],t) for v in full.values()); n=len(full)
        q=' '.join(f"{t0}: {sum(up(v[(s,(d,t0))],t) for v in full.values() for d in (-1,1))/2:5.1f}" for t0 in (.2,.6,1.0,1.5))
        print(f"{s:>4} still up {t} s after the stand, of {n}: straight {c:>3} | steering from {q}")
print('surfers who ride straight past 4 s in R2 but fall within 4 s when they steer at 0.2 s (either way):')
a=[k for k,v in full.items() if up(v[('R2','straight')],4)]; b=[k for k,v in full.items() if not up(v[('R2','straight')],4)]
print('  straight up',len(a),': steering both ways up',sum(all(up(full[k][('R2',(d,.2))],4) for d in (-1,1)) for k in a),', one way',sum(sum(up(full[k][('R2',(d,.2))],4) for d in (-1,1))==1 for k in a),', neither',sum(not any(up(full[k][('R2',(d,.2))],4) for d in (-1,1)) for k in a))
print('  straight down',len(b),': steering both ways up',sum(all(up(full[k][('R2',(d,.2))],4) for d in (-1,1)) for k in b),', one way',sum(sum(up(full[k][('R2',(d,.2))],4) for d in (-1,1))==1 for k in b),', neither',sum(not any(up(full[k][('R2',(d,.2))],4) for d in (-1,1)) for k in b))
print('seed wave x | speed, ahead at the stand | time up: straight R2 L2 tall | steering at .2 .6 1. 1.5 to the right, to the left (R2)')
for k in sorted(B):
    v=B[k]; g=lambda key: (f"{v[key]['up']:.1f}{'' if v[key]['end']=='fell' else '+'}" if key in v else '-').rjust(5)
    r=next(iter(v.values())); c=r['climb'][0]
    print(f"{k[0]:>3} w{k[1]:<2} {k[2]:>4} | {c[2]:4.1f} m/s {c[6] if c[6] is not None else '-':>5} m | {g(('R2','straight'))} {g(('L2','straight'))} {g(('tall','straight'))} | {' '.join(g(('R2',(-1,t))) for t in (.2,.6,1.0,1.5))} | {' '.join(g(('R2',(1,t))) for t in (.2,.6,1.0,1.5))}")
