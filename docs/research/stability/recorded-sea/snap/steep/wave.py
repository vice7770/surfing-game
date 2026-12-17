"""Process a completed dense window. Each output folder is unique per seed and wave."""
from run import b,here,s,job,run,press
import csv, hashlib, json, math, sys
from pathlib import Path
from collections import defaultdict

def source(mode,seed,side,group='V'):
    return b/'runs'/mode/side/group/f'big_s{seed}.jsonl'

def records(path,kind=None):
    with path.open() as f:
        for l in f:
            if kind is not None and not l.startswith('{"kind":"'+kind+'"'): continue
            yield json.loads(l)

def slides(seed,wave):
    return records(b/'runs'/'live'/f'map-{seed}-{wave}.jsonl')

def snapshot(seed,wave):
    return json.loads((b/'sea'/f'allon16_s{seed}'/f'w{wave}.json').read_text())

def save(path,rows):
    if not rows:return
    with path.open('w') as f:
        w=csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator='\n')
        w.writeheader()
        w.writerows(rows)

def rows_at(path,wave):
    return [l for l in path.read_bytes().splitlines() if b'"wave":' in l and json.loads(l).get('wave')==wave and not l.startswith(b'{"kind":"summary"')]

def check(seed,wave,mode,second='live',sides=('plain','pocket')):
    result=[]
    for side in sides:
        for group in ('S','V'):
            a=rows_at(source(second,seed,side,group),wave)
            c=rows_at(source(mode,seed,side,group),wave)
            first=next((k for k,(x,y) in enumerate(zip(a,c)) if x!=y),None)
            if a!=c:
                print(side,group,len(a),len(c),first,flush=True)
                if first is not None:print(a[first][:140],c[first][:140])
                raise AssertionError('live/replay divergence')
            result.append(dict(seed=seed,wave=wave,side=side,ride=group,comparison=mode,
               rows=len(a),standing=sum(l.startswith(b'{"kind":"f"') for l in a),
               sha256=hashlib.sha256(b'\n'.join(a)).hexdigest()))
    return result

def label(seed,wave,mode):
    return f'{mode}-{seed}-{wave}'

def grade(seed,wave,mode,side,scripts,**options):
    surf=','.join(scripts)
    name=label(seed,wave,mode)
    out=source(name,seed,side)
    run(name,seed,wave,VARIANTS=f'{side}/V={press}&pol=press&only=U@1,16',
        SURF=surf,SCRIPTS=job[4]+',hisway,'+surf,SLIM='on',FORK='on',**options)
    return out

def script(t,g,side):
    return f'hisway:surf{t}-{g}-1.5{side}c1.5n4-60-20'

baseline=[script(0.2,g,d) for g in (60,70,80) for d in 'LR']
grid=[script(t,g,d) for t in (0.2,0.5,0.8) for g in (60,70,80,90,100) for d in 'LR']

focused=[script(t,g,'R') for t,g in [(0.2,60),(0.2,70),(0.2,80),(2.7,50),(2.9,70),(3.3,60)]]

def discovery(seed,wave):
    key=f'{seed}-{wave}'
    mode='replay-'+key
    head=snapshot(seed,wave)
    assert all(f['pocket'] for f in head['frames'])
    run(mode,seed,wave,AUDIT=str(b/'runs'/'live'/f'map-{key}.jsonl'))
    audit=list(records(source(mode,seed,'pocket','S'),'audit'))
    assert audit and sum(a['hits'] for a in audit)>0 and max(a['largest'] for a in audit)==0, audit[:3]
    counts=check(seed,wave,mode)
    assert sum(r['standing'] for r in counts)>0
    log=(b/'logs'/f'{mode}-{key}.log').read_text()
    assert "lens table values unlike the recording's: 0\n" in log, log[-240:]
    save(b/'logs'/f'parity-{key}.csv',counts)
    print(key,'parity',sum(r['rows'] for r in counts),flush=True)
    for scan,scripts in [('normal',baseline),('lip34',baseline),('lip24',baseline),('seek',grid if seed==4 and wave in (1,3) else focused)]:
        path=grade(seed,wave,scan,'pocket',scripts,SCAN=scan,CLIP_NEAR={'lip34':'3.4','lip24':'2.4'}.get(scan,'0'))
        points=list(records(path,'site'))
        climbing=[r for r in points if qualifies(r)]
        print(key,scan,len(points),'max',max((r['slope'] for r in points),default=None),
              'order',sum(r['order'] for r in points),'hits',len(set(r['script'] for r in climbing)),flush=True)

def qualifies(r):
    return (r['valid'] and r['mode'] in (1,3) and r['aoc'] is not None and r['aoc']>=0
         and r['theta']>=45 and r['zdeg']>0 and r['slope']>=35)

if __name__=='__main__':
    discovery(*map(int,sys.argv[1:]))
