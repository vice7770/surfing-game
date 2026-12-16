"""whotwists.py <rows with told.log>... : what makes the trunk's and the ankles' commands in a steady lean: the plan's own, and each state's miss times its gain, by how the face tilts under him.
Ticks with a lean of 15 deg or more that is asked for and has settled (its rate under 40 deg/s). Counted toward the side he leans to; middle values, deg."""
import json,sys
from statistics import median
D=57.29577951308232
N=['roll','roll rate','lean','lean rate','nose','slide','twist','twist rate','ankle lag','hips lag']
B=[(12,30,'leaning down the face, over 12 deg'),(5,12,'down it, 5 to 12'),(-5,5,'a level face'),(-12,-5,'up it, 5 to 12'),(-30,-12,'up it, over 12')]
got={b:([],[]) for b in B}
for p in sys.argv[1:]:
    for l in open(p):
        if not l.startswith('{"kind":"true"'): continue
        d=json.loads(l)
        if 'k' not in d or 'w' not in d or d['t']<1.2 or (d['w'].get('lens') or 0)>0: continue
        x=d['x']; s=1 if x[2]>0 else -1
        if abs(x[2])*D<15 or abs(x[3])*D>40 or s*d['at'][3]*D<15: continue
        tilt=-s*d['w']['cs']
        for b in B:
            if b[0]<=tilt<b[1]:
                for q in (0,1):
                    g=d['k'][q]; got[b][q].append([s*d['u'][q]*D,s*d['au'][q]*D]+[-s*g[j]*(d['xh'][j]-d['ax'][j])*D for j in range(10)]+[s*x[2]*D,s*d['ax'][2]*D,s*d['at'][3]*D,s*x[0]*D,s*x[4]*D])
for q,name in ((1,'THE TRUNK (+ with the turn)'),(0,'THE ANKLES (+ onto the rail he leans over)')):
    print(name); print('%-36s ticks |  sent | plan  | '%''+' | '.join('%-5s'%z[:10] for z in N)+' || lean, the plan\'s, aimed | roll | nose/s')
    for b in B:
        v=got[b][q]
        if len(v)<40: continue
        m=[median(c) for c in zip(*v)]
        print('%-36s %5d | %+5.0f | %+5.0f | '%(b[2],len(v),m[0],m[1])+' | '.join('%+5.0f'%z for z in m[2:12])+' || %+3.0f %+3.0f %+3.0f | %+3.0f | %+3.0f'%tuple(m[12:]))
