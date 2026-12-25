"""base21.py: what the readers of order 21 share."""
import pickle,statistics as st
from math import sin,cos,radians,degrees,atan,tan,hypot
from white21 import arrive,pace,load
CN=['tS','v','through','nose','travel','roll','pitch','lean','feet','want','load','capture','margin','reserve','slopeSide','slopeBeach','ahead','crestSpeed','high','white','flowSide','flowBeach','flowUp','up','depth','stick','limit','told','tall','share','asked']
C={n:i for i,n in enumerate(CN)}
def med(v): v=[x for x in v if x is not None]; return st.median(v) if v else float('nan')
def quant(v,f):
    v=sorted(x for x in v if x is not None)
    if not v: return float('nan')
    i=f*(len(v)-1); a=int(i); return v[a]+(i-a)*(v[min(a+1,len(v)-1)]-v[a])
def life(e):
    x=[v for v in((e['fell']-e['stand']) if e['fell'] is not None else None,e['lost']) if v is not None]; return min(x) if x else None
def stick(hand):
    s=hand.split('+')[0].split('-')
    if len(s)<2 or s[1] in('straight',): return None
    try: return float(s[1].rstrip('t'))
    except ValueError: return None
def family(hand):
    h=hand.split('-')[0]
    return {'r2':'R2','l2':'L2','straight':'R2'}.get(h,'pump' if h[0]=='p' and h[1:2].isdigit() else h)
def whites(W,R):
    out={}
    for wv in W:
        g=R.get((*wv,'straight'))
        if not g: continue
        E,first=arrive(W[wv],g['stand']['x']); out[wv]=(E,pace(E))
    return out
def edge(ew,t):
    """where the white's edge is along the wave at that time, m from where the surfers stood up; before and after what was seen it runs on at the wave's own pace"""
    if ew is None or ew[1] is None or ew[1]<=1: return None
    E,s=ew
    if t<=E[0][0]: return E[0][1]+(t-E[0][0])*s
    for (a,x),(b,y) in zip(E,E[1:]):
        if a<=t<=b: return x+(y-x)*(t-a)/(b-a) if b>a else y
    return E[-1][1]+(t-E[-1][0])*s
def under(p):
    """the slope of the water under the board along the way it travels, degrees: + downhill"""
    tr=radians(p[C['travel']] or 0); return degrees(atan(tan(radians(p[C['slopeBeach']] or 0))*cos(tr)+tan(radians(p[C['slopeSide']] or 0))*sin(tr)))
def steep(p): return degrees(atan(hypot(tan(radians(p[C['slopeBeach']] or 0)),tan(radians(p[C['slopeSide']] or 0)))))
