"""Reproduce the two game settings and recount quarter turns from the saved traces."""
import gzip
import json
import sys

from catch90 import BUTTONS, here, pulse, replay, score, verify
from lineup_review import check_csv, rounded
from tail import GAME
from tail_review import measure


DESIGN = {
    'crest': (12,[(.2,g) for g in (44,45,46)]),
    'near': (12,[d for d in GAME[12][1] if d not in ((.2,44),(.2,45),(.2,46))]),
    'old': (6,GAME[6][1]),
    'spread': (12,[(.2,45)]),
    'tap': (12,[(.2,45)]),
}


def plays(name):
    if name=='spread':
        return BUTTONS+[dict(pulse(start,15,k),id=f'k{start}at{k}') for start in [25,37]
                        for k in (74,76,78,79,81,82,84,86,88)]
    if name=='tap':
        return BUTTONS+[pulse(b,n) for b in (31,34,37,40,43) for n in (12,15,18) if pulse(b,n) not in BUTTONS]
    return BUTTONS


def compare(name,mode='catch',reuse=True):
    seed, drives = DESIGN[name]
    return replay('finish-'+name+'-'+mode,drives,plays(name),seed=seed,mode=mode,reuse=reuse)


def summarize(r):
    m = measure(r)
    tr, ex, s = r['trace'],r['exposure'],r['support']
    n = score.unwrap(tr,0)
    c = verify(r)
    active = [i for i,e in enumerate(ex) if e[11]>.06]
    peak = max(range(min(len(n),121)),key=lambda i:n[i])
    return rounded(dict(arm=r['id'],fall=m['fall'],test=m['test'],up2=m['up2'],up306=m['up306'],
        press=active[0] if active else None,held=len(active),first90=c['b'],course90=c['own'],
        seconds5to90=(c['b']-c['a'])/60 if c['b'] is not None else None,
        proxyPeak=c['peak'],proxyDwell=c['dwell'],peak2=n[peak],peakTick=peak,above90=score.dwell(n[:151],90),nose2=m['nose2'],
        course2=m['course2'],speed2=m['speed2'],nose3=score.value(n,180),course3=m['course3'],
        nose5=score.value(n,300),course5=m['course5'],speed5=m['speed5'],
        minAcross=min(x[9] for x in s),minAlong=min(x[10] for x in s),kneeLimit=sum(x[6]==0 for x in tr),
        minReserve=m['minReserve'],localPeak=m['localPeak'],localDwell=m['localDwell'],
        fast=c['fast'],snap=c['ok']))


def saved():
    with gzip.open(here/'tail-pairs.jsonl.gz') as f:
        return {(g['seed'],g['climb'],g['target']):g for g in map(json.loads,f) if g['stage'] in ('select','rest','hold')}


def collect():
    previous = saved()
    for name in DESIGN:
        if name in ('spread','tap'):
            before, = compare(name,'coil')
        for g in compare(name):
            key = g['seed'],g['climb'],g['target']
            assert g['site']==previous[key]['site']
            if name in ('spread','tap'):
                assert before['rides'][:3]==previous[key]['rides']
                assert g['rides'][:3]==primary['rides']
                yield dict(g,stage=name,rides=g['rides'][3:],base=before['rides'][3:])
            else:
                if key==(12,.2,45):
                    primary=g
                yield dict(g,stage=name,base=previous[key]['rides'])


def recount(groups):
    old = saved()
    for g in groups:
        key = g['seed'],g['climb'],g['target']
        stage = g['stage']
        assert len(g['rides'])==len(g['base'])
        actions = plays(stage)
        if stage in ('spread','tap'):
            actions = actions[3:]
        else:
            assert g['base']==old[key]['rides']
        assert old[key]['site']==g['site']
        for a,before,after in zip(actions,g['base'],g['rides'],strict=True):
            assert before['id']==after['id']==a['id']
            k = a['holdFrames']
            tap = a.get('snap')
            start, end = (round(tap[i][0]*60) for i in [1,3]) if tap else (0,0)
            for r in (before,after):
                assert all(e[5]==int(start<=i<end) for i,e in enumerate(r['exposure']))
                assert all(e[4]==(r['side'] if 0<i<k else 0) and s[0]==0 and s[1]==1 and t[25]==1
                           for i,(e,s,t) in enumerate(zip(r['exposure'],r['support'],r['trace'],strict=True)))
            for f in ('trace','exposure','support','tail','coil'):
                assert before[f][:k]==after[f][:k]
            assert all(e[11]<=0 for e in before['exposure'])
            change = summarize(after)
            if not change['held']:
                assert before==after
            else:
                # Check the measured pressure target against the previous
                # steps' bank and total force, independently of SnapCatch.
                ex = after['exposure']
                bank, load = ex[k-1][9:11]
                assert change['press']==k and any(x[0] for x in after['coil'][:k])
                assert bank>=48 and 1<=load<=4/3 and load>ex[k-2][10]
                assert change['held']<=(36 if load<1.2 else 30)
                assert all(abs(e[11]-(.063 if i<change['held'] else 0))<1e-8 for i,e in enumerate(ex[k:]))
            for mode,m in [('coil',summarize(before)),('catch',change)]:
                yield dict(stage=stage,seed=g['seed'],wave=g['wave'],climb=g['climb'],target=g['target'],
                           mode=mode,centre=k,**m)


if __name__=='__main__':
    data = here/'catch-pairs.jsonl.gz'
    if '--run' in sys.argv:
        for name in (sys.argv[2:] or DESIGN):
            for mode in (('coil','catch') if name in ('spread','tap') else ('catch',)):
                for g in compare(name,mode,False):
                    print(name,mode,g['target'],len(g['rides']),flush=True)
    else:
        if '--collect' in sys.argv:
            groups = list(collect())
            list(recount(groups))
            raw = b''.join((json.dumps(g,separators=(',',':'),allow_nan=False)+'\n').encode() for g in groups)
            data.write_bytes(gzip.compress(raw,mtime=0))
        with gzip.open(data) as f:
            groups = list(map(json.loads,f))
        rows = list(recount(groups))
        assert len(rows)==130
        assert all(not a['up306'] or b['up306'] for a,b in zip(rows[::2],rows[1::2]))
        check_csv('catch-turns.csv',rows)
        for stage in DESIGN:
            for mode in ('coil','catch'):
                subset=[r for r in rows if r['stage']==stage and r['mode']==mode and r['arm']!='tick80']
                print(stage,mode,len(subset),'up',sum(r['up306'] for r in subset),
                      '90 and up',sum(r['up306'] and r['first90'] is not None for r in subset))
