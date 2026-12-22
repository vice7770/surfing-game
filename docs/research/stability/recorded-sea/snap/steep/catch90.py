"""Follow the R45 quarter turn from the same press through the exit at +5.1 s."""
import gzip
import json
import sys

from readers import score, verify
from tail import BUTTONS, here, pulse, replay
from tail_review import measure
from wave import save


def block(start, count, value, rest=0):
    return [[(start-.75)/60,rest],[(start-.25)/60,value],
            [(start+count-.75)/60,value],[(start+count-.25)/60,rest],[6,rest]]


def trials():
    late = pulse(37,15)
    yield 'steer', BUTTONS + [
        dict(pulse(b,15,k),id=f'centre{b}at{k}')
        for b in (25,37) for k in (64,70,75,85,90,96,102,108,120,140)]
    yield 'legs', BUTTONS + [
        dict(late,id=f'rt{k}x{n}to{v}',compress=block(k,n,v,1))
        for k in (68,80,92,100,108) for n,v in ((18,0),(60,0),(60,.5))]
    yield 'ankle', BUTTONS + [
        dict(late,id=f'ankle{k}by{v}',an=block(k,18,v*3.141592653589793/180))
        for k in (68,80,88,96,104) for v in (-12,-6,6,12)]
    yield 'trim', BUTTONS + [
        dict(late,id=f'trim{k}by{v}',trim=block(k,30,v))
        for k in (68,80,92,100,108) for v in (-1,1)]


def assess(group):
    for r in group['rides']:
        m = measure(r)
        tr = r['trace']
        n = score.unwrap(tr,0)
        o = score.unwrap(tr,1)
        first = score.crossing(n,90)
        peak = max(range(min(len(n),121)),key=lambda i:n[i])
        yield dict(target=group['target'],arm=r['id'],fell=m['fall'],test=m['test'],
                   first90=round(first,3) if first else None,at90=round(score.value(o,first),2) if first else None,
                   peak2=round(n[peak],2),atPeak=peak,up5=m['up306'],nose2=m['nose2'],course2=m['course2'],
                   course3=m['course3'],course5=m['course5'],speed5=m['speed5'],reserve=m['minReserve'],
                   across=m['minAcross'],fastestHalf=verify(r)['half'],snap=m['snap'])


def pilot(name,arms,reuse):
    g, = replay('catch-'+name,[(.2,45)],arms,mode='coil',reuse=reuse)
    with gzip.open(here/'tail-pairs.jsonl.gz') as f:
        baseline, = [v for v in map(json.loads,f) if v['stage']=='rest' and v['target']==45]
    assert g['rides'][:3]==baseline['rides']
    for r in g['rides'][3:]:
        # A tap with its own start or duration may diverge before tick 64.
        reference = baseline['rides'][1 if r['exposure'][25][5] else 2]
        prefix = next((i for i in range(64) if r['exposure'][i][5]!=reference['exposure'][i][5]),64)
        assert r['trace'][:prefix]==reference['trace'][:prefix]
    fields=list(assess(g))
    for m in fields:
        print(name,m['arm'],m['fell'] or 'up',m['first90'],m['at90'],m['peak2'],m['course3'],flush=True)
    return fields


if __name__=='__main__':
    names=set(sys.argv[1:])-{'--reuse'}
    assert names<=set(dict(trials()))
    rows=[]
    for name,arms in trials():
        if not names or name in names:
            rows.extend(dict(screen=name,**m) for m in pilot(name,arms,'--reuse' in sys.argv))
    if not names:
        save(here/'catch90-pilot.csv',rows)
