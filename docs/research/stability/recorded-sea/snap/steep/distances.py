"""Align existing orders to contemporaneous steep cells where possible."""
import csv,gzip,math
from collections import defaultdict
from readers import here,med,write
from figure import table
def key(r):return int(r['seed']),int(r['wave'])
maps=defaultdict(list)
cells=defaultdict(list)
for row in table('extent.csv'):
    maps[key(row)].append(row)
with gzip.open(here/'map.csv.gz','rt') as f:
    for r in csv.DictReader(f):
        if r['view']!='pocket' or r['edge']=='1':continue
        for j in range(33):
            if r['steepMask'][j]=='1':cells[key(r),int(r['tick'])].append((float(r['x']),float(r['crestZ'])+j/4))
rows=[]
for r in table('drives.csv'):
    if r['event']!='order':continue
    index=key(r)
    allowed=[o for o in maps[index] if int(o['pocketN35'] or 0)>0]
    x,z,t=[float(r[k]) for k in ('x','z','time')]
    info={k:r[k] for k in ('seed','wave','scan','script','age','time','slope','aoc','x','z','foam')}
    record=dict(nearest_s=None,concurrent=False,dx=None,dz=None,distance=None)
    if allowed:
        near=min(allowed,key=lambda p:abs(float(p['sea_s'])-t))
        dt=float(near['sea_s'])-t
        positions=cells[index,int(near['tick'])]
        d,dx,dz=min((math.hypot(u-x,v-z),u-x,v-z) for u,v in positions)
        record=dict(nearest_s=dt,concurrent=abs(dt)<=0.25001,dx=dx,dz=dz,distance=d)
    rows.append(dict(**info,**record))
write('distance.csv',rows)
stats=[]
for k,v in maps.items():
    samples=[o for o in v if int(o['pocketN35'] or 0)>0]
    spans=[]
    for o in samples:
        t=float(o['fromStand_s'])
        if not spans or t-spans[-1][-1]>.51:spans.append([])
        spans[-1].append(t)
    def numbers(rows,key):return [float(o[key]) for o in rows if o[key]!='']
    def middle(field):return med(numbers(samples,field))
    def peak(field):return max(numbers(v,field),default=None)
    normal=[r for r in rows if key(r)==k and r['scan']=='normal']
    stats.append(dict(seed=k[0],wave=k[1],run=v[0]['run'],samples=len(v),withFront=sum(bool(o['foamX']) for o in v),
        plainMax=peak('plainMax'),pocketMax=peak('pocketMax'),plain35=sum(int(r['plainN35'] or 0)>0 for r in v),
        steep35=len(samples),sampleSeconds=len(samples)*.5,firstLast_s=' | '.join(f'{a[0]:.2f}..{a[-1]:.2f}' for a in spans),
        foamFrom=middle('pocketFoamMin'),foamTo=middle('pocketFoamMax'),zFrom=middle('pocketAheadMin'),zTo=middle('pocketAheadMax'),
        normalOrders=len(normal),concurrent=sum(r['concurrent'] for r in normal),
        medianDistance=med(r['distance'] for r in normal if r['concurrent'])))
write('waves.csv',stats)
