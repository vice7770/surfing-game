"""One-substep contact swap with geometry fixed on two incoming 917 histories."""
import sys
from run import extra
from edge_run import groups, replay, read
from edge_reduce import compact, traces
from contact import steps
from wave import records, save, here, source

key = (4,1,'in')
samples = list(range(-90,43,3))
saved = read()
out, limits = [], []
for history in ('original','corrected'):
    if history=='corrected':
        for row in records(source('flow-4-1-in',4,'pocket','fixed'),'press'):
            saved['pocket'][*key,row['script']]['S']=row
    if '--reuse' in sys.argv:
        path = source('pair-'+history+'-pocket-in-4-1',4,'pocket')
    else:
        path = replay(key,groups()[key],'pocket',saved,mode='pair-'+history,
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
    tick,arm,a = next(traces(key,groups()[key],'pocket',mode='pair-'+history))
    assert tick==917 and arm=='S'
    requests = [r for r in steps(a) if r['dt']>=0]
    unmet = [r for r in requests if not r['met']]
    limits.append(compact(dict(history=history,through=requests[-1]['t'],
        first=unmet[0]['t'] if unmet else None,limit=unmet[0]['reason'] if unmet else None,
        unmetTo600ms=sum(r['h'] for r in unmet if r['t']<=.6+1e-9),
        wetAt24=next(r['wet'] for r in out if r['history']==history and r['arm']=='native' and r['dt']==24),
        up=a[max(a)]['up'])))
save(here/'flow-pair.csv',out)
save(here/'flow-support.csv',limits)
