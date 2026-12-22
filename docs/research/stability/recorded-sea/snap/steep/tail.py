"""Record one Canyon window or replay matched RB turns against the live pairs."""
import gzip
import json
import sys

from live_snap import BUTTONS, GAME
from run import b, extra, here, job, press, run
from snap_trials import pulse
from wave import records, script, source


def sea(seed):
    return (extra if seed == 6 else extra.replace('&canyonSwell=legacy', '')) + '&flowW=pocket'


PLAY = press.replace('&backFoot=press', '') + '&snapFace=keep&pol=press'


def record(seed):
    wave, _ = GAME[seed]
    surf = script(.2, 44 if seed == 12 else 55, 'R')
    assert not (b/'sea'/f'allon16_s{seed}'/f'w{wave}.bin').exists()
    run('live', seed, bundle='tail-sea', EXTRA=sea(seed), SURF=surf, SCRIPTS=job[4]+',hisway,'+surf,
        TAIL_WAVE=str(wave), EXPECT_SPREAD='600' if seed == 12 else '150', REC_WIDE='on',
        VARIANTS=f'pocket/V={PLAY}&only=U@1,14')


def archive(seed):
    with gzip.open(here/'live-pairs.jsonl.gz') as f:
        return {(g['climb'], g['target']):g for g in map(json.loads,f) if g['stage']=='game' and g['seed']==seed}


def replay(name, drives, actions, *, seed=12, mode='keep', reuse=False):
    wave, _ = GAME[seed]
    surf = ','.join(script(c,g,'R') for c,g in drives)
    tag = name+str(seed)
    plan = b/'logs'/(tag+'.plan')
    arms = plan.with_suffix('.arms')
    inputs = [dict(a, legs=a.get('compress', [[0,1],[6,1]])) for a in actions]
    assert actions[:3] == BUTTONS and len({a['id'] for a in actions}) == len(actions)
    if reuse:
        assert json.loads(arms.read_text()) == inputs
    else:
        plan.write_text('{}')
        arms.write_text(json.dumps(inputs))
        play = PLAY.replace('&snapFace=keep', '&snapFace='+mode)
        run(tag, seed, wave, bundle='tail', VARIANTS=f'stock/steep={play}&only=U@1,16',
            SURF=surf, SCRIPTS=job[4]+',hisway,'+surf, EXTRA=sea(seed), SLIM='on',
            PLAN=str(plan), FORK='on', PRESS=str(arms), AFTER_ORDER='5.1')
    path = source(tag, seed, 'stock', 'steep')
    assert "lens table values unlike the recording's: 0\n" in (b/'logs'/f'{tag}-{seed}-{wave}.log').read_text()
    assert not list(records(path,'left')) and list(records(path,'done'))
    control, = records(path, 'control')
    opts = control['riderOptions']
    assert opts['snapFace']==mode and opts['waterPicture']=='face' and opts.get('backFoot') is None
    data = list(records(path,'press'))
    rows = {(r['script'],r['id']):r for r in data}
    assert len(rows) == len(data)
    sites = {s['script']:s for s in records(path,'site')}
    old = archive(seed)
    for c, g in drives:
        key = script(c,g,'R')
        site = sites.pop(key,None)
        live = old[c,g]
        assert site == live['site'], (site, live['site'])
        if not live['rides']:
            continue
        assert site['valid'] and site['theta'] >= 45 and site['aoc'] >= 0 and site['slope'] >= 35 and site['zdeg'] > 0
        rides = [rows.pop((key,a['id'])) for a in actions]
        assert rows.pop((key,'parent')) == dict(rides[0],id='parent')
        for r,i in zip(rides,(0,2,4)):
            if mode != 'keep' and i:
                continue
            before = dict(live['rides'][i],id=r['id'])
            assert dict(before,tail=r['tail'],coil=r.get('coil')) == dict(r,coil=r.get('coil')), (key,i,[k for k in before if before[k]!=r.get(k)])
        yield dict(seed=seed,wave=wave,climb=c,target=g,site=site,rides=rides)
    assert not rows and not sites


def release(start,k,gain):
    # Only for diagnosis. k names the first reduced step. Four steps
    # to the floor, twelve more there, eight back to full.
    return dict(pulse(start,15), id=f'f{start}-{k}-{gain}',
                fins=[[(k-2)/60,1],[(k+2)/60,gain],[(k+14)/60,gain],[(k+22)/60,1],[6,1]])


def screen():
    return BUTTONS + [release(start,k,gain) for start in (25,37)
                      for k in (start+11,start+29,start+47,100) for gain in (.25,0)]


def twist(start, k, torque, length):
    # Put both edges between controller samples. Before the first sample
    # at() returns the first value, so the first value must be zero.
    return dict(pulse(start,15), id=f't{start}-{k}-{torque}-{length}',
                tw=[[(k-1)/60,0],[(k-.5)/60,torque],[(k+length-.5)/60,torque],[(k+length)/60,0]],
                holdFrom=(k-.5)/60, hold=length/60)


def pilots():
    yield 'fin', screen()
    yield 'hips', BUTTONS + [
        twist(b,b+d,v,n) for b in (25,37) for d in (9,15,21,30)
        for v,n in ((60,10),(100,12),(100,20))]
    yield 'pair', BUTTONS + [
        dict(twist(b,b+15,v,n), id=f'm{b}-15-{v}-{n}-{p}', fins=release(b,b+15,p)['fins'])
        for b in (25,37) for v,n in ((60,10),(100,12)) for p in (.25,.5)]
    yield 'times', BUTTONS + [
        pulse(k,n) for k in (13,25,37,49,61) for n in (9,15,21,27) if pulse(k,n) not in BUTTONS]
    yield 'late', BUTTONS + [
        twist(b,k,v,n) for b in (25,37) for k in (72,88,102) for v,n in ((60,10),(100,12))]
    yield 'wind', BUTTONS + [
        twist(b,b+d,v,n) for b in (25,37)
        for d,v,n in ((0,-90,12),(6,-100,10),(12,-90,10),(15,-100,16),(15,-70,10),(24,-80,10))]


SELECT = [(.2,g) for g in (43,44,48)]
NEARBY = [d for d in GAME[12][1] if d not in SELECT]
WIND = BUTTONS + [
    twist(b,b+15,v,n) for b in (25,37) for v,n in ((-70,10),(-90,12),(-100,16))]


def cases():
    for name, actions in pilots():
        yield name, 12, [(.2,44),(.2,48)], actions, 'keep'
    yield 'new', 12, SELECT, WIND, 'keep'
    yield 'old', 6, GAME[6][1], WIND, 'keep'
    yield 'other', 12, NEARBY, BUTTONS, 'keep'
    yield 'select', 12, SELECT, BUTTONS, 'coil'
    yield 'hold', 6, GAME[6][1], BUTTONS, 'coil'
    yield 'rest', 12, NEARBY, BUTTONS, 'coil'


def collect(names, reuse):
    for name, seed, drives, actions, mode in cases():
        if names and name not in names:
            continue
        for g in replay(name, drives, actions, seed=seed, mode=mode, reuse=reuse):
            yield dict(g,stage=name)


if __name__ == '__main__':
    if sys.argv[1:2] == ['record']:
        record(int(sys.argv[2]))
    else:
        names = sys.argv[1:]
        assert set(names) <= {c[0] for c in cases()}
        for g in collect(names,False):
            print(g['stage'],g['seed'],g['climb'],g['target'],len(g['rides']),flush=True)
