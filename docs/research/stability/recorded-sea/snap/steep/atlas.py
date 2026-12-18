"""Write the grid, one line per half second and foam offset, and a compact time series."""
from screen import *
import gzip, io, statistics

def cohort():
    return sorted((int(p.parent.name.split('_s')[-1]),int(p.stem[1:])) for p in (b/'sea').glob('allon16_s*/w*.json'))

def match(seed,wave,survey):
    normal=source(label(seed,wave,'normal'),seed,'pocket')
    stand=next(records(normal,'site'))
    incident=defaultdict(list)
    for o in survey:
        dt=o['time']-stand['time']
        if not (0<=dt<=10):continue
        for f in o['fronts']:
            if f[1]!=1:continue
            estimate=stand['z']-stand['aoc']+6.6*dt
            incident[f[0]].append(abs(nearest(f,stand['x'])[0]-estimate))
    gap,id=min(((statistics.median(v),k) for k,v in incident.items()),default=(999,None))
    print(seed,wave,id,round(gap,2),{k:round(statistics.median(v),1) for k,v in incident.items()})
    return (id if gap<18 else None),stand['time']-stand['age']

def span(values):
    return [min(values),max(values)] if values else [None,None]

def arc(rows,view):
    dist={0:0.}
    for way in [-1,1]:
        for i in range(way,-23 if way==-1 else 19,way):
            near=rows[i-way][view]
            far=rows[i][view]
            dist[i]=None if near[2] or far[2] or dist[i-way]==None else dist[i-way]+way*math.hypot(1,far[0]-near[0])
    return dist

def grid_wave(seed,wave,writer):
    survey=[o for o in slides(seed,wave) if o['tick']%30==0]
    run,stand=match(seed,wave,survey)
    heights=[]
    for o in survey:
        f=next((x for x in o['fronts'] if x[0]==run),None)
        base=[seed,wave,o['tick'],round(o['time'],5),round(o['time']-stand,4),run]
        sets=[[],[]]
        if f:
            rows={i:pair for id,i,*pair in o['grid'] if id==run}
            arcs=[arc(rows,j) for j in range(2)]
            for i,pair in rows.items():
                x=f[3]+f[2]*i
                for h,(z,top,edge,samples) in enumerate(pair):
                    def fmt(p):return '' if p is None else f'{p:.3f}'
                    keep=[]
                    for j,v in enumerate(samples):
                        if v is not None and not edge and v[1]>0:
                            sets[h].append((v[0],i,j/4,x,z+j/4,v[1],arcs[h][i]))
                        keep.append('' if not v else f'{v[0]:.2f}/{v[1]:.2f}')
                    writer.writerow(base+['pocket' if h else 'plain',fmt(f[3]),fmt(f[4]),i,fmt(arcs[h][i]),fmt(x),fmt(z),int(edge),''.join('1' if v and not edge and v[0]>=35 and v[1]>0 else '0' for v in samples)]+keep)
        rec=dict(zip(['seed','wave','tick','sea_s','fromStand_s','run'],base))
        rec.update(foamX=f[3] if f else None,pocketX=f[4] if f else None)
        for h,key in enumerate(('plain','pocket')):
            high=[p for p in sets[h] if p[0]>=35]
            rec[key+'Max']=max((p[0] for p in sets[h]),default=None)
            rec[key+'Zmax']=max((p[5] for p in sets[h]),default=None)
            rec[key+'N35']=len(high) if f else None
            for j,name in [(1,'Foam'),(2,'Ahead'),(3,'X'),(4,'Z'),(6,'Arc')]:
                rec[key+name+'Min'],rec[key+name+'Max']=span([p[j] for p in high if p[j]!=None])
        heights.append({k:round(v,4) if type(v)==float else v for k,v in rec.items()})
    return heights

def atlas(waves):
    series=[]
    with gzip.GzipFile(filename=str(here/'map.csv.gz'),mode='wb',mtime=0) as f,io.TextIOWrapper(f) as stream:
        writer=csv.writer(stream,lineterminator='\n')
        writer.writerow(['seed','wave','tick','sea_s','fromStand_s','run','view','foamX','pocketX','dFoamX','dArc','x','crestZ','edge','steepMask']+[f'{j/4:.2f}' for j in range(33)])
        for seed,wave in waves:series+=grid_wave(seed,wave,writer)
    save(here/'extent.csv',series)
    return series
if __name__=='__main__':atlas(cohort())
