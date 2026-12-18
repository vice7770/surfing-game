"""One-substep contact swap with geometry fixed on the 917 and 671 histories."""
import sys
from run import extra
from edge_run import groups, replay, read
from edge_reduce import compact, traces
from contact import steps
from wave import records, save, here, source

early = '--early' in sys.argv
key = (1,9,'std') if early else (4,1,'in')
seed,wave,track = key
target = 671 if early else 917
plans = {k:v for k,v in groups()[key].items() if v==target}
samples = list(range(-90,13 if early else 43,3))
suffix = '-671' if early else ''
saved = read()
out, limits = [], []
for history in ('original','corrected'):
    if history=='corrected':
        for row in records(source(f'flow-{seed}-{wave}-{track}',seed,'pocket','fixed'),'press'):
            saved['pocket'][*key,row['script']]['S']=row
    if '--reuse' in sys.argv:
        path = source(f'pair-{history}-pocket-{track}-{seed}-{wave}',seed,'pocket')
    else:
        path = replay(key,plans,'pocket',saved,mode='pair-'+history,
                      FLOW_SHADOW='on',EDGE_SHADOW=','.join(map(str,samples)),
                      EXTRA=extra+('&flowW=pocket' if history=='corrected' else ''))
    for r in records(path,'edge'):
        if 'shadow' not in r:
            continue
        a,b = (r['shadow'][arm] for arm in ('native','swap'))
        assert a['water'][:3]==b['water'][:3] and a['water'][4]==b['water'][4]
        assert a['wet']==b['wet']
        for arm in ('native','swap'):
            x = r['shadow'][arm]
            level,slope,fx,fy,fz=x['water']
            out.append(compact(dict(history=history,arm=arm,dt=r['dt'],h=r['shadow']['h'],level=level,
                slope=slope,fx=fx,fy=fy,fz=fz,wet=x['wet'],mass=x['mass'],entrained=x['entrained'],
                Jpressure=x['torque'],Jroll=x['total'],normal=x['normal'],turn=x['turn'],limit=x['limit'])))
    assert [r['dt'] for r in out if r['history']==history and r['arm']=='native']==samples
    tick,arm,a = next(traces(key,plans,'pocket',mode='pair-'+history))
    assert tick==target and arm=='S'
    requests = [r for r in steps(a) if r['dt']>=0]
    unmet = [r for r in requests if not r['met']]
    last = a[max(a)]
    end = last['sub'][-1]
    state = end['state'] or {}
    limits.append(compact(dict(history=history,through=requests[-1]['t'],
        first=unmet[0]['t'] if unmet else None,limit=unmet[0]['reason'] if unmet else None,
        unmetTo600ms=sum(r['h'] for r in unmet if r['t']<=.6+1e-9),
        unmetTo200ms=sum(r['h'] for r in unmet if r['t']<=.2+1e-9),
        wetAt12=next(r['wet'] for r in out if r['history']==history and r['arm']=='native' and r['dt']==12),
        up=last['up'],test=last.get('test'),normalEnd=end['load'],postureEnd=end['err'],
        pointAcross=state.get('pointAcross'),pastAcross=state.get('pastAcross'),reach=state.get('reach'),
        weightPast=state.get('weightPast'))))
save(here/f'flow-pair{suffix}.csv',out)
save(here/f'flow-support{suffix}.csv',limits)
