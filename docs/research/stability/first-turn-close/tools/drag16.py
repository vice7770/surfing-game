#!/usr/bin/env python3
"""drag16.py: order 16: where the speed goes. Per moment (0.1 s either side): what the water's slope pushes (load x g x slope along the board's way through the water) less what the speed really does = the brake, m/s^2. By phase of the ride and by lean and drift (nose less travel through the water)."""
import sys,statistics as st; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at,med
from math import cos,sin,radians,tan,hypot,atan2,degrees
Q=rides(); G=9.81
def parts(R):
    """[(t, dt-share: speed's own change, slope's push, brake, lean, drift, w, nose, load)]"""
    out=[]
    for i in range(2,len(R)-2):
        a,b,r=R[i-2],R[i+2],R[i]
        V=lambda q:(q['v']*cos(radians(q['travel'])),q['v']*sin(radians(q['travel'])))
        va,vb,v=V(a),V(b),V(r); wx,wy=v[0]-(r['flowBeach'] or 0),v[1]-(r['flowSide'] or 0); w=hypot(wx,wy)
        if w<1: continue
        ux,uy=wx/w,wy/w; acc=((vb[0]-va[0])*ux+(vb[1]-va[1])*uy)/(b['tS']-a['tS'])
        push=(r['load'] or 1)*G*(tan(radians(r['slopeBeach']))*ux+tan(radians(r['slopeSide']))*uy)
        out.append(dict(t=r['tS'],acc=acc,push=push,brake=push-acc,lean=r['lean'],drift=r['nose']-degrees(atan2(wy,wx)),w=w,wt=r['throughWater'],nose=r['nose'],load=r['load'],D=r['D'],pitch=r['pitch'],rate=(b['nose']-a['nose'])/(b['tS']-a['tS'])))
    return out
if __name__=='__main__':
    P=[]; 
    for k,d in Q.items():
        h=k[3].replace('+path','')
        if h.endswith('t') or h.startswith(('tap','mid','rep','pb')): continue
        if k[3].endswith('+path') and h[0]=='r': continue
        for x in parts(d['rows']): x['k']=k; P.append(x)
    print(len(P),'moments; speed through the water from the flow against the stored one: middle difference',round(med([x['w']-x['wt'] for x in P]),2),'spread',round(st.pstdev([x['w']-x['wt'] for x in P]),2))
    F=[x for x in P if x['D']>5.5]
    print('\nthe brake, m/s^2 (and in g for each g of load), on the water more than 5.5 m ahead of the crest, by lean and speed')
    for lo,hi in((0,5),(5,15),(15,25),(25,35),(35,50)):
        line=f'lean {lo:2d} to {hi:2d}'
        for a,b in((3,5),(5,7),(7,9),(9,12)):
            S=[x for x in F if lo<=abs(x['lean'])<hi and a<=x['wt']<b and abs(x['rate'])<200]
            line+=f' | {a}-{b} m/s {len(S):5d}: {med([x["brake"] for x in S]):4.1f} ({med([x["brake"]/G/max(.3,x["load"]) for x in S]):.2f}), drift {med([abs(x["drift"]) for x in S]):3.0f}' if len(S)>30 else f' | {a}-{b} m/s {len(S):5d}: -'
        print(line)
    print('\nthe same, lean 15 to 50, by drift')
    for lo,hi in((0,3),(3,6),(6,10),(10,15),(15,25)):
        line=f'drift {lo:2d} to {hi:2d}'
        for a,b in((3,5),(5,7),(7,9),(9,12)):
            S=[x for x in F if 15<=abs(x['lean'])<50 and lo<=abs(x['drift'])<hi and a<=x['wt']<b]
            line+=f' | {a}-{b} m/s {len(S):5d}: {med([x["brake"] for x in S]):4.1f} ({med([x["brake"]/G/max(.3,x["load"]) for x in S]):.2f})' if len(S)>30 else f' | {a}-{b} m/s {len(S):5d}: -'
        print(line)
