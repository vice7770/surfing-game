"""falls.py <root> <arm>: where the rider is when he falls after 2 s, on the line drive: 0.6 s before the fall, his speed, metres ahead of the crest, the face's steepness, his lean, the stick, and whether the wave is catching him."""
import json,sys,collections,statistics as st
root,arm=sys.argv[1:3]; seeds=[1,2,3,4,5]
rows=[]
for s in seeds:
    R={};E={}
    for l in open(f'runs/{root}/{arm}/U/big_s{s}.jsonl'):
        d=json.loads(l); k=(d.get('wave'),d.get('script'))
        if d['kind']=='ride': R[k]=d
        elif d['kind']=='summary': E[k]=d
    for k in R:
        f=E[k].get('fellAfterStand')
        if f is None or f<2: continue
        r=R[k]; i=int((f-0.6)*60); j=max(0,i-30)
        ah=r['ah']; g=lambda q,n:(r[q][n] if n<len(r[q]) and r[q][n] is not None else float('nan'))
        rows.append((s,k[0],k[1][-5:],f,g('v',i),g('ah',i),(g('ah',i)-g('ah',j))/0.5,g('sl',i),g('b',i),g('r',i),g('st',i),g('h',i),E[k].get('cause'),max(x or 0 for x in r['v'][max(0,i-60):i+1])))
def cls(x):
    s,w,d,f,v,a,da,sl,b,ro,stk,h,c,vm=x
    if a<6.5 and da<-0.5 and sl>6: return 'wave catching him'
    if v>=8.5: return 'fast, in the turn'
    if a>=6.5 and v<8.5: return 'slowing on the flat'
    if sl>=10: return 'on the face, not being caught'
    return 'other'
C=collections.defaultdict(list)
for x in rows: C[cls(x)].append(x)
print(arm,len(rows),'falls after 2 s')
for k,v in sorted(C.items(),key=lambda t:-len(t[1])):
    m=lambda i: st.median(x[i] for x in v if x[i]==x[i])
    print(f"  {k:30s}{len(v):3d}  median: fall at {m(3):.1f} s, speed {m(4):.1f}, ahead {m(5):.1f} m, closing {-m(6):.1f} m/s, steep {m(7):.0f}, |lean| {st.median(abs(x[8]) for x in v):.0f}, left {sum(x[2].endswith('L') for x in v)}")
