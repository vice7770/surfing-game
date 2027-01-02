# tubes.py <name=ride.json>...: of each list: rides, down by 5 s, up at 9 s, middle; how many the lip went over (lip let go more than 1 m in front of them, or covered at all), covered 1 s and 2 s or more, longest;
# came out in front of the lip again (lip > 0.5 m behind), and rode on for 1 s and more after that
import json, sys
def one(d):
    c={k:i for i,k in enumerate(d['columns'])}; n=early=late=over=c1=c2=out=on=up=0; held=[]; cs=[]; ons=[]
    for r in d['rides']:
        if r.get('stand') is None or len(r['rows'])<2: continue
        rows=[x for x in r['rows'] if x[c['t']]>=r['stand']]; t0=r['stand']; n+=1
        step=(rows[-1][c['t']]-rows[0][c['t']])/(len(rows)-1); end=(r['fell'] if r.get('fell') is not None else rows[-1][c['t']])-t0; held.append(end)
        early+=r.get('fell') is not None and end<5; late+=end>=9; up+=r.get('fell') is None
        cov=sum(1 for x in rows if x[c['covered']])*step; i=next((k for k,x in enumerate(rows) if x[c['lip']] is not None and x[c['lip']]<-1),None)
        if cov>0 or i is not None: over+=1
        cs.append(cov); c1+=cov>=1; c2+=cov>=2
        if i is not None:
            j=next((k for k in range(i,len(rows)) if rows[k][c['lip']]>0.5),None)
            if j is not None: out+=1; more=end-(rows[j][c['t']]-t0); ons.append(more); on+=more>=1
    held.sort(); return n,early,late,held[n//2] if n else 0,up,over,c1,c2,max(cs or [0]),out,on
tot=None
for a in sys.argv[1:]:
    name,f=a.split('='); v=one(json.load(open(f)))
    print(f"{name}: {v[0]} rides; down by 5 s {v[1]}, up at 9 s {v[2]}, middle {v[3]:.1f} s, still up at the end {v[4]}; the lip over them {v[5]}; covered 1 s or more {v[6]}, 2 s or more {v[7]}, longest {v[8]:.1f} s; out in front again {v[9]}, and on for 1 s or more {v[10]}")
    tot=v if tot is None else tuple(max(p,q) if i in (3,8) else p+q for i,(p,q) in enumerate(zip(tot,v)))
if len(sys.argv)>2: print('all:',tot)
