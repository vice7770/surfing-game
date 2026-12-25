"""dec20.py: the area rule on the turn of 9 December (turn-entry/DESIGN.md, table 1.1: Compress, the stick 1 s after the stand, Big), from its own printed medians: lean, the ankle's share of the sole, the speed; the middle 0.55 m over the feet."""
import math
t=[0,.1,.2,.3,.4,.5,.75,1.0]; lean=[0,.4,2.8,5.6,8.1,11.7,22.8,30.8]; sole=[0,.06,.13,.28,.24,.38,.58,.68]; v=[9.5,9.5,9.8,10.2,10.5,10.6,10.7,10.8]; nose=[0,-.3,-1.4,-1.7,-.7,-.2,2.6,8.6]
def area(feet):
    s=0; out=[0]
    f=lambda i: 9.81*math.tan(math.radians(lean[i])-(sole[i]*.13/.55 if feet else 0))/v[i]
    for i in range(1,len(t)): s+=(f(i-1)+f(i))/2*(t[i]-t[i-1]); out.append(math.degrees(s))
    return out
print('s after the stick        ',' '.join('%5.2f'%x for x in t)); print('nose, measured           ',' '.join('%5.1f'%x for x in nose)); print('from the lean            ',' '.join('%5.1f'%x for x in area(False))); print('from the lean at the feet',' '.join('%5.1f'%x for x in area(True)))
