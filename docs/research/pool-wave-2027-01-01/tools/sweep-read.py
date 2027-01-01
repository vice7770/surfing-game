# sweep-read.py <name> <parts> [angle=60]: one row a floor: the face at 2, 6 and 10 m from the white on an edge of that angle (so many metres before the line on the strip), the crest's speed there, how far it lags at the line, the next crest
import json,sys,os,math
S=os.path.dirname(os.path.abspath(__file__))+'/'
name,parts=sys.argv[1],int(sys.argv[2]); ang=float(sys.argv[3]) if len(sys.argv)>3 else 60; k=math.tan(math.radians(ang)); rows=[]
for p in range(parts): rows+=json.load(open(S+f'{name}-{p}-out.json'))
rows.sort(key=lambda c:(c['H'],c['D'],c['climb'],-c['line']))
def at(c,z,f):
    L=sorted(c['lines'],key=lambda l:l['z'])
    for a,b in zip(L,L[1:]):
        if a['z']<=z<=b['z']: u=(z-a['z'])/(b['z']-a['z']); return a[f]+(b[f]-a[f])*u
    return float('nan')
print(f"edge at {ang:.0f}°          | from the white: 1 m        2 m         6 m         10 m  (height, middle/steepest slope) | crest m/s at 2, 6 m | lag at the line, at 2 m | next crest | white 2, 6 m behind the line")
for c in rows:
    s=f"{c['name']:36s} |"
    for m in (1,2,6,10): z=-60-m*k; s+=f" {at(c,z,'H'):.2f} {at(c,z,'mid'):2.0f}/{at(c,z,'steep'):2.0f}° |"
    s+=f" {at(c,-60-2*k,'v'):.1f} {at(c,-60-6*k,'v'):.1f} | {at(c,-60,'behind'):+.1f} {at(c,-60-2*k,'behind'):+.1f} | {at(c,-60,'other'):.2f} | {at(c,-58,'white'):.2f} {at(c,-54,'white'):.2f}"
    print(s)
