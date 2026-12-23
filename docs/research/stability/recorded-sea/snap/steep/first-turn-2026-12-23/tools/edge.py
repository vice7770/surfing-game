"""How far out the feet press in a turn, by speed and by the board's roll on the water: is the sole's edge (0.13 m) nearer at speed?"""
import json,sys,collections,statistics as st
R=[]
for f in sys.argv[1:]:
    for l in open(f):
        r=json.loads(l)
        if r['kind']!='approach' or not r['plan'] or r['plan'].get('push')==0 or not r.get('climb'): continue
        d=r['plan']['dir']; c=r['climb']
        for i in range(8,len(c)-6):
            x=c[i]
            if x[3]<.15 or x[2]<5: continue
            R.append(dict(v=x[2],place=-x[14]*d if False else abs(x[14]),torque=abs(x[14])*x[15],push=x[15],roll=abs(x[16]),rel=abs(x[16]-x[12]),lean=x[4]*d,s=r['plan'].get('stance') or 'R2',droll=(abs(x[16])-abs(c[i-1][16]))/.1))
print('samples',len(R))
def tab(name,key,lo,hi,step,extra=lambda r:True):
    print(name); V=[5,7,8,9,10,11,11.6,13]
    print('            '+''.join(f"{a}..{b}".rjust(12) for a,b in zip(V,V[1:])))
    k=lo
    while k<hi:
        line=[]
        for a,b in zip(V,V[1:]):
            q=[r for r in R if a<=r['v']<b and k<=r[key]<k+step and extra(r)]
            line.append(f"{st.median(r['place'] for r in q):.3f} ({len(q)})".rjust(12) if len(q)>=6 else '-'.rjust(12))
        print(f"  {k:>3}..{k+step:<4}  "+''.join(line)); k+=step
steady=lambda r: .75<=r['push']<=1.35 and abs(r['droll'])<25
tab('place of the feet, m (median), board roll on the water, deg, steady','rel',5,45,5,steady)
tab('place of the feet, m (median), by the body lean, deg, steady','lean',5,45,5,steady)
q=lambda a,b: [r for r in R if a<=r['v']<b and 25<=r['lean']<40]
for a,b in ((7,9),(9,10),(10,11),(11,12),(12,13.5)):
    s=q(a,b)
    if s: print(f"{a}..{b} m/s, lean 25-40: samples {len(s)}, at the sole's edge {100*sum(r['place']>=.125 for r in s)/len(s):.0f} %, load under 0.7 {100*sum(r['push']<.7 for r in s)/len(s):.0f} %, over 1.3 {100*sum(r['push']>1.3 for r in s)/len(s):.0f} %, median roll {st.median(r['roll'] for r in s):.0f}, lean {st.median(r['lean'] for r in s):.0f}")
