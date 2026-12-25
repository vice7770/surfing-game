#!/usr/bin/env python3
"""near16.py: order 16, question 1. The distance ahead of the own crest, the speed and the nose after the stand, hand by hand, from first16.pickle.
Distance: along the wave's own way, from the board's middle to the crest of the wave the surfer stood up on, plus = ahead. Where the gauge jumps to another crest, the own one is carried on with its last speed (`own`)."""
import pickle,statistics as st,sys
T=__import__('os').environ.get('RIDES','.')+'/'
COLS,R=pickle.load(open(T+'seas/first16.pickle','rb')); C={n:i for i,n in enumerate(COLS)}
from math import cos,radians
def rides():
    """{key: dict(up=…, rows=[dict])}; the rows only while the surfer is up"""
    out={}
    for k,g in R.items():
        e=g['end']; x=[v for v in((e['fell']-e['stand']) if e['fell'] is not None else None,e['lost']) if v is not None]
        up=min(min(x) if x else 5.1,5.1); rows=[]; D=None; sw=0
        for p in g['p']:
            r={n:p[i] for n,i in C.items()}
            if r['tS']>up+1e-6: break
            a=r['ahead']; c=r['crestSpeed'] if r['crestSpeed'] is not None else (rows[-1]['c'] if rows else None)
            if D is None: D=a
            else:
                q=rows[-1]; dt=r['tS']-q['tS']; guess=D+(q['v']*cos(radians(q['travel']))-q['c'])*dt
                if a is not None and abs(a-guess)<1.6: D=a
                else: D=guess; sw+=1; c=q['c']
            r['D']=D; r['c']=c; rows.append(r)
        if rows and rows[0]['D'] is not None: out[k]=dict(up=up,rows=rows,other=sw,cause=e['cause'],lost=e['lost'],stand=g.get('stand'),end=e)
    return out
def at(d,t):
    if d['up']<=t: return None
    i=round(t/.05); return d['rows'][i] if i<len(d['rows']) else None
med=lambda v: st.median(v) if v else float('nan')
def inpocket(r,ground=False): return 2<=r['D']<=6 and (r['v'] if ground else r['throughWater'])>=.8*r['c']
if __name__=='__main__':
    Q=rides(); print(len(Q),'rides; the gauge left the own crest in',sum(d['other']>0 for d in Q.values()),'rides on',len({k[:3] for k,d in Q.items() if d['other']}),'waves')
    hands=[('straight','straight on, nothing held')]+[(f'none-{a}',f'nothing held, stick {a}') for a in('0.2','0.5','1')]+[(f'r2-{a}',f'R2, {a}') for a in('0.2','0.5','1','straight','0.2t','0.5t','1t')]+[(f'l2-{a}',f'L2, {a}') for a in('0.2','0.5','1','straight','0.2t','0.5t','1t')]+[(f'p{n}{b}-{a}',f'pump {n}{b}, {a}') for n in '236' for b in 'ir' for a in('0.2','1')]
    for size in 'MB':
        print('\n==','Medium' if size=='M' else 'Big','| up of rides, then middle: ahead m, through water m/s, nose deg | in the pocket at 3 s, 4 s: rides (waves), over the ground')
        for h,lab in hands:
            for s in('','+path'):
                if s and h.split('-')[0] in('straight','none','r2'): continue
                K=[k for k in Q if k[0]==size and k[3]==h+s]
                if not K: continue
                line=f'{lab:26s}{"new" if s else "   "} {len(K):3d}'
                for t in(1,2,3,4,4.5):
                    A=[a for a in(at(Q[k],t) for k in K) if a]
                    line+=f' | {t}s {len(A):2d}: {med([a["D"] for a in A]):4.1f} {med([a["throughWater"] for a in A]):4.1f} {med([a["nose"] for a in A]):4.0f}'
                for t in(3,4):
                    I=[k for k in K if at(Q[k],t) and inpocket(at(Q[k],t))]; G=[k for k in K if at(Q[k],t) and inpocket(at(Q[k],t),True)]
                    line+=f' | {t}s {len(I)} ({len({k[:3] for k in I})}), {len(G)}'
                print(line)
