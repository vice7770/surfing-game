"""One-substep water comparison from both native histories at the 917 start."""
import sys
from edge_run import groups, replay, read
from edge_reduce import compact
from wave import records, save, here, source

key = (4,1,'in')
samples = list(range(-90,43,3))
saved = read()
out = []
for side in ('pocket','plain'):
    if '--reuse' in sys.argv:
        path = source('twin-'+side+'-in-4-1',4,side)
    else:
        path = replay(key,groups()[key],side,saved,mode='twin',EDGE_SHADOW=','.join(map(str,samples)))
    for r in records(path,'edge'):
        if 'shadow' not in r:
            continue
        for arm in ('native','swap'):
            x = r['shadow'][arm]
            level,slope,fx,fy,fz=x['water']
            out.append(compact(dict(history=side,arm=arm,dt=r['dt'],h=r['shadow']['h'],level=level,
                slope=slope,fx=fx,fy=fy,fz=fz,wet=x['wet'],mass=x['mass'],entrained=x['entrained'],
                Jpressure=x['torque'],Jroll=x['total'],normal=x['normal'],turn=x['turn'],limit=x['limit'])))
    assert [r['dt'] for r in out if r['history']==side and r['arm']=='native']==samples
save(here/'edge-pair.csv',out)
