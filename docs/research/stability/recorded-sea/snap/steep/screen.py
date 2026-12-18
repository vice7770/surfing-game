"""Find the foam run straddling a drive, keeping the gauge and world coordinates separate."""
from wave import *
def nearest(f,x):
    if not f[8]: return f[5]+0.3*f[2]*(x-f[3]),0
    lane=min(f[8],key=lambda l:abs(l[0]-x))
    return lane[1]+0.3*f[2]*(x-lane[0]), lane[2] if abs(lane[0]-x)<=1 else 0
def locate(point,fronts):
    # The gauge aoc is a distance along its steering normal, used only to identify
    # the crest. Allow for the slant of the crest between the site and the lead.
    x=point['x']
    z=point['z']-(point['aoc'] or 0)
    candidates=[f for f in fronts if f[1]==1 and abs(nearest(f,x)[0]-z)<16]
    if not candidates:return dict(run=None,foam=None,dz=None,k=None)
    f=min(candidates,key=lambda f:abs(nearest(f,x)[0]-z))
    crest,k=nearest(f,x)
    return dict(run=f[0],foam=f[2]*(x-f[3]),dz=point['z']-crest,k=k)
def collect(seed,wave,scans):
    key=f'{seed}-{wave}'
    fronts=[r['fronts'] for r in slides(seed,wave)]
    result=[]
    for scan in scans:
        p=source(scan+'-'+key,seed,'pocket')
        data=defaultdict(list)
        for r in records(p,'site'):
            data[r['script']].append(r)
        for name,points in data.items():
            for r in points:r.update(locate(r,fronts[r['tick']]))
            good=[] if scan in ('normal','lip34','lip24') else [r for r in points if qualifies(r)]
            forward=[r for r in points if r['valid'] and r['aoc']!=None and r['aoc']>=0 and r['zdeg']>0 and r['theta']>=45 and r['mode'] in (1,3)]
            orders=[r for r in points if r['order']]
            best=max(forward or points,key=lambda r:r['slope'])
            matched=[r for r in forward if r['k'] and r['k']>0]
            m=max(matched,key=lambda r:r['slope'],default=None)
            event=orders[0] if orders else good[0] if good else best
            result.append(dict(seed=seed,scan=scan,event='order' if orders else 'hit' if good else 'peak' if forward else 'no-climb',
                seconds=points[-1]['age'],peak=best['slope'] if forward else None,maxAny=max(r['slope'] for r in points),
                maxMapped=m['slope'] if m else None,**event))
    return result
late=[script(t,g,'R') for t in (2.3,2.9,3.5,4.1) for g in (70,90)]
def later(seed,wave):
    return grade(seed,wave,'late','pocket',late,SCAN='seek')
def show(seed,wave,scans):
    data=collect(seed,wave,scans)
    for scan in scans:
        q=[r for r in data if r['scan']==scan]
        print(scan,len(q),sum(r['event']=='hit' for r in q),'hits')
        for d in 'RL':
            for r in sorted([r for r in q if d in r['script']],key=lambda r:r['slope'],reverse=True)[:3]:
                print(r['script'][11:23],r['event'],*[None if r[k]==None else round(r[k],2) for k in ('age','x','z','slope','aoc','theta','foam','k','maxMapped','maxAny')])
if __name__=='__main__':show(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3:])
gentle=[script(t,g,'R') for t in (2.7,3.0,3.3,3.6) for g in (40,50,60)]
def soften(seed,wave):
    return grade(seed,wave,'gentle','pocket',gentle,SCAN='seek')
inside=[script(0.2,g,'R') for g in (55,65,75,85,95)]
offset=dict(PLACE_TICK='192',EXTRA_Z='20')
def move(seed,wave):
    return grade(seed,wave,'forward','pocket',inside,SCAN='seek',**offset)
# Third lineup. Move 3 m towards +X to meet the same foam at a smaller offset.
align=[script(0.2,g,'R') for g in (55,65,75)]
more=dict(**offset,EXTRA_X='3')
def align_wave(seed,wave):
    return grade(seed,wave,'aligned','pocket',align,SCAN='seek',**more)
