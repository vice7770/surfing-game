"""Consume closed recordings, validate the matrix and retire just these generated .bin windows."""
from press_run import *
import time,os
sys.path.insert(0,str(s))
import score
def validate(seed,wave):
    expected={a['id'] for a in json.loads((s/'matrix.json').read_text())}
    for track in ('std','in','adj',*original):
        if track in original and not (b/'logs'/f'plan-{track}-{seed}-{wave}.json').exists():continue
        plan=json.loads((b/'logs'/f'plan-{track}-{seed}-{wave}.json').read_text())
        if not plan:continue
        for side in ('pocket','plain'):
            path=source(label(seed,wave,f'matrix-{side}-{track}'),seed,side)
            by=defaultdict(dict)
            for r in records(path,'press'):
                key=(side,wave,r['script'])
                assert r['id'] not in by[key]
                by[key][r['id']]=r
                assert len(r['trace'])==len(r['exposure'])
            assert all(set(g)==expected for g in by.values())
            assert set(k[2] for k in by)=={r['script'] for r in records(path,'fork')}
            if by:score.check(track,by)
    if (seed,wave)==(4,1):
        for side in ('pocket','plain'):
            def copies(kind):
                return {r['id']:r for r in records(source(label(seed,wave,f'{kind}-{side}-in'),seed,side),'press')}
            a=copies('solo')['none']
            others=copies('beside')
            assert a==copies('repeat')['none']==others['none']==dict(others['one'],id='none')
            assert a['rows']!=others['zero']['rows']
            assert a==dict(copies('matrix')['S'],id='none')
def finish(seed,wave):
    key=f'{seed}-{wave}'
    print('completing',key,flush=True)
    for scan,fn in [('forward',move),('aligned',align_wave)]:
        path=source(label(seed,wave,scan),seed,'pocket')
        if not path.exists() or not list(records(path,'done')):fn(seed,wave)
        arms(seed,wave,[scan])
    scans=['seek']
    if (seed,wave)==(4,1):
        test=source(label(seed,wave,'inside'),seed,'pocket')
        if not test.exists() or not list(records(test,'done')):
            grade(seed,wave,'inside','pocket',inside,SCAN='seek',PLACE_TICK='240',EXTRA_Z='26')
        for name,fn in [('late',later),('gentle',soften)]:
            p=source(label(seed,wave,name),seed,'pocket')
            if not p.exists() or not list(records(p,'done')):fn(seed,wave)
            scans.append(name)
    arms(seed,wave,scans)
    for scan in original:arms(seed,wave,[scan])
    validate(seed,wave)
    assert (b/'logs'/f'parity-{key}.csv').exists()
    (b/'logs'/f'scored-{key}').touch()
    if os.getenv('RETIRE')=='yes':
        water=b/'sea'/f'allon16_s{seed}'/f'w{wave}.bin'
        assert snapshot(seed,wave)['bytes']==water.stat().st_size
        water.unlink()
    print('checked',key,flush=True)
def main(seed):
    while True:
        folder=b/'sea'/f'allon16_s{seed}'
        pending=[]
        for p in sorted(folder.glob('w*.json'),key=lambda p:int(p.stem[1:])):
            wave=int(p.stem[1:])
            if (b/'logs'/f'scored-{seed}-{wave}').exists():continue
            if (b/'logs'/f'complete-{seed}-{wave}').exists():finish(seed,wave)
            else:pending.append(wave)
        live=source('live',seed,'plain')
        if not pending and live.exists() and b'{"kind":"done"' in live.read_bytes()[-256:]:
            # New windows can close during a matrix batch. Re-list after live completion.
            if all((b/'logs'/f'scored-{seed}-{int(p.stem[1:])}').exists() for p in folder.glob('w*.json')): return
        time.sleep(3)
if __name__=='__main__':main(int(sys.argv[1]))
