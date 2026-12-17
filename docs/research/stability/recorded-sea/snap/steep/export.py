"""Pack only numeric bench outputs and audit digests. Never copy a water or lens file."""
from atlas import *
from readers import write,sides
from finish import validate

def add_grid_gaps(atlas,row):
    times=[x for x in atlas if x['pocketN35'] and x['wave']==row['wave'] and x['seed']==row['seed']]
    if not times:return dict(first35MinusOrder=None,dxFirst=None,dzFirst=None)
    first=times[0]
    def delta(k,point):
        return min(first['pocket'+k+'Max'],max(first['pocket'+k+'Min'],point))-point
    return dict(first35MinusOrder=first['sea_s']-row['time'],dxFirst=delta('X',row['x']),dzFirst=delta('Z',row['z']))

def pack(waves,complete=True):
    series=[]
    with gzip.GzipFile(filename=str(here/'map.csv.gz'),mode='wb',mtime=0) as f,io.TextIOWrapper(f) as stream:
        writer=csv.writer(stream,lineterminator='\n')
        writer.writerow(['seed','wave','tick','sea_s','fromStand_s','run','view','foamX','pocketX','dFoamX','dArc','x','crestZ','edge']+[f'{j/4:.2f}' for j in range(33)])
        for seed,wave in waves:series+=grid_wave(seed,wave,writer)
    save(here/'extent.csv',series)
    orders=[]
    starts=[]
    count=[]
    audit=[]
    archive=[]
    verification=[]
    first={}
    for seed,wave in waves:
        key=f'{seed}-{wave}'
        head=snapshot(seed,wave)
        first.setdefault(seed,wave)
        validate(seed,wave)
        mode='replay-'+key
        count+=check(seed,wave,mode)
        if wave==first[seed] and complete:count+=check(seed,wave,'direct',sides=['plain'])
        checks=list(records(source(mode,seed,'pocket','S'),'audit'))
        assert len(checks)==math.ceil(len(head['frames'])/30)
        assert "lens table values unlike the recording's: 0\n" in (b/'logs'/f'{mode}-{key}.log').read_text()
        assert max(a['largest'] for a in checks)==0
        assert not any(list(records(source(mode,seed,j,k),'left')) for j in sides for k in ('S','V'))
        verification.append(dict(seed=seed,wave=wave,place=head['placed'],stand=head['stand'],frames=len(head['frames']),
            bytes=head['bytes'],halfSeconds=len(checks),checked=sum(a['hits'] for a in checks),skipped=sum(a['miss'] for a in checks),
            maxError=max(a['largest'] for a in checks),steepChecked=sum(a['changed'] for a in checks),maxSlope=max(a['highest'] for a in checks),lensWrong=0))
        scans=['normal','lip34','lip24','seek','forward','aligned']
        if (seed,wave)==(4,1):scans+=['late','gentle','inside']
        data=collect(seed,wave,scans)
        for scan in scans:
            file=source(label(seed,wave,scan),seed,'pocket')
            end=list(records(file,'summary'))
            left=list(records(file,'left'))
            points=[p for p in data if p['scan']==scan]
            assert list(records(file,'done'))
            if scan in ('normal','lip34','lip24'):assert not any(r['order'] and r['slope']>=35 for r in points)
            audit.append(dict(seed=seed,wave=wave,scan=scan,stood=len(points),orders=sum(p['order'] for p in points),
                hits=sum(p['event']=='hit' for p in points),left=len(left),firstLeft=left[0]['t'] if left else None,
                peak=max((p['maxAny'] for p in points),default=None),attempted=len(end)))
            for r in points:
                q=next(m for m in end if m['script']==r['script'])
                orders.append(dict(**r,fall=q['fellAfterStand'],cause=q['cause'],**add_grid_gaps(series,r)))
        fronts=[o['fronts'] for o in slides(seed,wave)]
        for track in ('std','in','adj'):
            plan=json.loads((b/'logs'/f'plan-{track}-{key}.json').read_text())
            if not plan:continue
            for side in sides:
                file=source(f'matrix-{side}-{track}-{key}',seed,side)
                pre={r['script']:r for r in records(file,'site')}
                post={r['script']:r for r in records(file,'fork')}
                base={r['script']:r for r in records(file,'press') if r['id']=='S'}
                for name,tick in plan.items():
                    r=pre.get(name,{})
                    z=post.get(name,{})
                    c=base.get(name,{})
                    assert not r or r['tick']==tick and r['time']==head['frames'][tick]['t']
                    if side=='pocket':assert r['slope']>=35 and r['zdeg']>0 and r['valid']
                    loc=locate(r,fronts[tick]) if r else {}
                    s0=z.get('speed')
                    starts.append(dict(seed=seed,wave=wave,lineup=track,drive=name,side=side,tick=tick,sea_s=head['frames'][tick]['t'],
                        **{k:r.get(k) for k in ('age','x','z','slope','zdeg','other','aoc','speed','q','lean','ground','heading','theta')},
                        **{k:loc.get(k) for k in ('run','foam','k')},forkSlope=z.get('slope'),forkQ=z.get('q'),forkSpeed=s0,
                        need=s0*math.radians(65)/(.4*9.81) if s0 else None,stickFall=c.get('fell'),
                        stickUp=len(c['trace'])>120 if c else None,order=bool(r),fork=bool(z)))
                for kind in (['matrix','solo','repeat','beside'] if (key,track)==('4-1','in') else ['matrix']):
                    for r in records(source(f'{kind}-{side}-{track}-{key}',seed,side),'press'):
                        archive.append([side,kind,seed,track,r])
    write('checks.csv',verification)
    write('parity.csv',count)
    write('scans.csv',audit)
    write('drives.csv',orders)
    write('starts.csv',starts)
    with gzip.GzipFile(filename=str(here/'rows.jsonl.gz'),mode='wb',mtime=0) as f:
        for record in archive:
            f.write((json.dumps(record,separators=(',',':'),allow_nan=False)+'\n').encode())
if __name__=='__main__':
    pack(cohort())
