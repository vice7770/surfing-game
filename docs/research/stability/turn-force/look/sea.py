"""Measure short reversals in a held turn. Run on prefixes of replay.ts files."""
from pathlib import Path
import math,sys,statistics as st,csv,json,array
here=Path(__file__).parent
def save(name,rows):
    with (here/name).open('w',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=rows[0],lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
def bumps(x):
    # Local prominence, using up to 1s on each side. Both legs must last at
    # least five frames (half a period at 3 Hz). Clip at any taller peak.
    # A monotone braking ramp contributes zero. Repeat for troughs.
    best=(0,0,0,0)
    for sign in [1,-1]:
        a=[sign*y for y in x]
        for i in range(5,len(a)-5):
            if a[i]<=a[i-1] or a[i]<a[i+1]:continue
            feet=[]
            for d in (-1,1):
                k=i
                for n in range(1,61):
                    j=i+d*n
                    if j<0 or j>=len(a) or a[j]>a[i]:break
                    if a[j]<a[k]:k=j
                feet.append(k)
            l,r=feet
            if min(i-l,r-i)>=5:
                best=max(best,(a[i]-max(a[l],a[r]),l,i,r))
    return best
def circle(v):return math.degrees(math.atan(max(1,v)**2/(4.5*9.81)))
out=[]
for file in sys.argv[1:]:
    rows=list(map(json.loads,open(file+'.jsonl')))
    cols=rows[0]['columns'];w=len(cols)
    buf=array.array('f',Path(file+'.f32').read_bytes())
    for r in rows:
        if r['kind']!='ride':continue
        assert not r.get('out')
        key=r['name'].split('-')
        start=float(key[1]);ahead=float(key[2])
        full=[dict(zip(cols,buf[i*w:(i+1)*w])) for i in range(r['at'],r['at']+r['count'])]
        # Exclude the possible partial step at detachment and anything where the rule switched off.
        take=[]
        for z in full:
            if z['stick']<.99999: continue
            if r['fell']!=None and z['t']>=r['fell']-.009:break
            if not math.isfinite(z['limit']) or z['forward']!=z['speedRead'] or z['speedRead']<3:break
            take.append(z)
        if not take:continue
        for z in take:
            v=z['speedRead']
            pred=v+min(0,v-z['ema'])*ahead/.2
            assert abs(z['limit']-min(54,circle(pred)))<.001
            z['cost']=min(54,circle(v))-z['limit']
            z['absAsk']=abs(z['ask'])
            z['body']=abs(z['bank'])
        line=dict(sea=rows[0]['swell'],wave=r['wave'],stance=key[0],start=start,ahead=ahead,
            n=len(take),fell=r['fell'],v0=round(take[0]['speedRead'],3),v1=round(take[-1]['speedRead'],3))
        for k in ('speedRead','limit','absAsk','body'):
            amp,l,i,u=bumps([z[k] for z in take])
            line[k]=round(amp,4)
            line[k+'At']=round(take[i]['t'],3) if amp else None
            if k=='limit':
                line['from']=round(take[l]['t'],3) if amp else None
                line['to']=round(take[u]['t'],3) if amp else None
                line['extrapolation']=round(take[i]['cost'],3) if amp else None
        out.append(line)
save('sea.csv',out)
for a in [.5,.2]:
    q=[r for r in out if r['ahead']==a]
    if not q:continue
    print(a,len(q),'waves',len({(r['sea'],r['wave']) for r in q}),'frames',sum(r['n'] for r in q))
    for k in ('speedRead','limit','absAsk','body'):
        vals=[r[k] for r in q]
        print(k,'nonzero/median/max',sum(x>0 for x in vals),st.median(vals),max(vals))
    print('fell by 2s',sum(r['fell']!=None and r['fell']-r['start']<=2 for r in q))
    print('largest',max(q,key=lambda r:r['limit']))
