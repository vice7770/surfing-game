"""RB held alongside RT on the recovered approaches. Run from the repository root."""
import sys
from flow_check import trials
from recovery import HELD
from readers import score
from wave import b, here, save, script

# The first step already belongs to the parent. Tick 1 is the first independent
# input. The first screen centres the stick at tick 80 regardless of heading.
STARTS = {(4, 1): [54, 55], (4, 8): [44, 55]}
TIMES = [(0, 0)] + [(start, count) for start in range(1, 62, 12) for count in (15, 30)] + [(1, 79)]


def pulse(start, count, release=80):
    arm = dict(id=f'rb{start}x{count}' if count else 'tick80', holdFrames=release, legs=HELD)
    if count:
        # The probe interpolates in seconds. Put the ramps between samples.
        arm['snap'] = [[(start-.75)/60, 0], [(start-.25)/60, 1],
                       [(start+count-.75)/60, 1], [(start+count-.25)/60, 0]]
    return arm


def mean(samples, column):
    return sum(row[column] for row in samples)/len(samples) if samples else None


def summarise(start, count, r, base, release):
    if r is None:
        return {}
    trace, ex = r['trace'], r['exposure']
    assert len(trace) == len(ex) and (len(ex)>180 or r['fell'] is not None)
    # Exposure 0..4 are the recovery probe. 5..12 are snapping, water share,
    # reversal pace, dip clock (s), signed bank (deg), total load (BW) and
    # desired and realised fore-aft pressure positions (m). New probes also record
    # the loaded rear share at index 13 (null without contact).
    assert all(len(e) in (13,14) and e[5]==int(start <= i < start+count) for i,e in enumerate(ex))
    assert all(e[4] == (r['side'] if i < release else 0) for i,e in enumerate(ex) if i)
    assert all(t[25]==1 for t in trace), 'fin multiplier changed'
    first = start or len(ex)
    for field in ('trace','exposure'):
        assert r[field][:first] == base[field][:first], (field, r['id'], 'different before input')
    c = score.calc(r)
    pressed = ex[start:start+count]
    early = ex[start:start+15] if count and len(ex)>=start+15 else []
    course3 = score.unwrap(trace[:181], 1)[-1] if len(trace)>180 else None
    return dict(first5=c['a'], first90=c['b'], byDeadline=c['gate'], noseInHalf=c['half'],
                at90=c['own'], fin=c['peak'], dwell=c['dwell'], localDwell=c['local'],
                fast=c['fast'], snap=c['ok'], up3=len(ex)>180,
                exit3=ex[180][3] if len(ex)>180 else None, course3=course3,
                reserve3=trace[180][3] if len(trace)>180 else None, framesHeld=len(pressed),
                blend=mean(pressed,6), pace=mean(pressed,7), turn15=mean(early,2),
                load15=mean(early,10), target15=mean(early,11), pressure15=mean(early,12),
                bankBefore=ex[start-1][9] if count and len(ex)>=start else None,
                bankAfter=early[-1][9] if early else None)


def run_set(key, targets, timing, side, tag, reuse=False, bundle='snap', releases=(80,), lineup='in', *, climb_at=.2):
    seed, wave = key
    name = f'{tag}-{seed}-{wave}'
    drives = {script(climb_at, t, 'R'): t for t in targets}
    arms, commands = [], {}
    for release in releases:
        for i,n in timing:
            arm = pulse(i,n,release)
            if release != 80:
                arm['id'] += f'-free{release}'
            arms.append(arm)
            commands[arm['id']] = (i,n,release)
    baselines = {}
    for side, _, drive, arm, r, f in trials(
            (seed,wave,lineup), name, [(side,'steep')], drives, {}, reuse,
            arms, duration=3.15, bundle=bundle):
        start, count, release = commands[arm]
        if count == 0:
            baselines[drive,release] = r
        extra = summarise(start,count,r,baselines[drive,release],release)
        out = dict(seed=seed,wave=wave,target=drives[drive],mode=side,start=start,hold=count,release=release,**f,**extra)
        yield {k: round(v,6) if isinstance(v,float) else v for k,v in out.items()}


def table(path, data):
    keys = list(dict.fromkeys(k for row in data for k in row))
    save(path,[{k:r.get(k) for k in keys} for r in data])


if __name__ == '__main__':
    data = []
    for key, targets in STARTS.items():
        if len(sys.argv)>2 and tuple(map(int,sys.argv[1:3]))!=key:
            continue
        data.extend(run_set(key, targets, TIMES, 'stock', 'rb', '--reuse' in sys.argv))
    if len(sys.argv)<=2:
        table(here/'snap-inputs.csv',data)
    else:
        table(b/'logs'/f'rb-{sys.argv[1]}-{sys.argv[2]}.csv',data)
