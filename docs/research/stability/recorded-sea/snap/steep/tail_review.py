"""Measure outward motion relative to water at the wet centre fin."""
import gzip
import json
import math
import sys

from lineup_review import check_csv, rounded
from readers import score, verify
from tail import archive, cases, collect, here


def motion(r):
    # trace[18] is centre-fin attack, [21] its immersed fraction. The bench
    # rounds forward speed to 1 mm/s and lateral terms to 0.1 mm/s.
    for t, e, (along, translation, rotation, local) in zip(r['trace'], r['exposure'], r['tail'], strict=True):
        outward = translation + rotation + local
        wet = t[21] >= .5 and along >= 2
        if wet:
            angle = math.degrees(math.atan2(outward,along))
            assert abs(angle-t[18]) < .02, (angle,t[18])
        steep = e[0] >= 35 and e[1] > 0
        yield wet, steep, outward, rotation


def distance(speed):
    # Rectangle rule on 60 Hz endpoints, including tick 120. Count
    # only outward motion. The local transverse axis turns with the board.
    return sum(max(0,v) for v in speed[1:121])/60


def measure(r):
    c = verify(r)
    tr, ex, sup = r['trace'], r['exposure'], r['support']
    assert len(tr) == len(ex) == len(sup) == (307 if r['fell'] is None else round(r['fell']*60))
    samples = list(motion(r))[:121]
    wet = [i for i,(w,_,_,_) in enumerate(samples) if w]
    face = [i for i in wet if samples[i][1]]
    peak = max(wet,key=lambda i:tr[i][18],default=None)
    angle = [tr[i][18] if w else 0 for i,(w,_,_,_) in enumerate(samples)]
    # Restrict the release measures to steep, shore-facing samples from
    # the first RB-up step. No such window exists on the steering control.
    end = max((i for i,e in enumerate(ex) if e[5]),default=None)
    released = [i for i in face if end is not None and i>end]
    # A crossing into dry water must not earn any outward distance there.
    return rounded(dict(arm=r['id'], fall=r['fell'], test=(r.get('fall') or {}).get('test'),
        up2=len(tr)>120, up306=len(tr)==307,
        nose2=score.value(c['n'],120), course2=score.value(c['o'],120),
        speed2=ex[120][3] if len(tr)>120 else None,
        noseGate=c['gate'], course90=c['own'], proxy=c['peak'], proxyDwell=c['dwell'], snap=c['ok'],
        wetTicks=len(wet), faceTicks=len(face), peakTick=peak,
        slopeAtPeak=ex[peak][0] if peak is not None else None,
        localPeak=max((angle[i] for i in wet), default=None), localDwell=score.dwell(angle),
        facePeak=max((angle[i] for i in face), default=None),
        faceSpeed=max((samples[i][2] for i in released),default=None),
        faceRotationSpeed=max((samples[i][3] for i in released),default=None),
        peakSpeed=max((samples[i][2] for i in wet),default=None),
        out=distance([v if w else 0 for w,_,v,_ in samples]),
        faceOut=distance([v if w and f else 0 for w,f,v,_ in samples]),
        rotation=distance([v if w else 0 for w,_,_,v in samples]),
        minReserve=min(t[3] for t in tr[:121]), minAcross=min(s[9] for s in sup[:121]),
        course3=score.value(score.unwrap(tr,1),180), speed3=ex[180][3] if len(tr)>180 else None,
        course5=score.value(score.unwrap(tr,1),300), speed5=ex[300][3] if len(tr)>300 else None))


def original(r):
    return {k:v for k,v in r.items() if k not in ('tail','coil')}


def table(groups):
    old = {seed:archive(seed) for seed in (12,6)}
    for g in groups:
        seed, c, target = g['seed'],g['climb'],g['target']
        live = old[seed][c,target]
        assert live['site'] == g['site']
        base = g['rides'][0]
        assert base['id']=='tick80'
        assert original(base) == live['rides'][0]
        if 'coil' not in base:
            for r,i in zip(g['rides'],(0,2,4)):
                assert original(r) == dict(live['rides'][i],id=r['id'])
        for r in g['rides']:
            ex, tr = r['exposure'], r['trace']
            rb = [i for i,e in enumerate(ex) if e[5]]
            start = rb[0] if rb else None
            if rb:
                assert rb == list(range(start,start+len(rb)))
            assert all(e[4] == (r['side'] if 0<i<80 else 0) for i,e in enumerate(ex))
            assert all(s[1] == 1 for s in r['support'])
            for f in ('trace','exposure','support','tail'):
                assert r[f][:start] == base[f][:start]
            if not r['id'].startswith(('f','m')):
                assert all(t[25]==1 for t in tr)
            meta = dict(stage=g['stage'],seed=seed,wave=g['wave'],climb=c,target=target,
                        rb=start,count=len(rb),slope=g['site']['slope'],reserve=tr[0][3])
            lead = [i for i,row in enumerate(r.get('coil',[])) if row[0]]
            yaw = None
            if 'coil' in r:
                assert len(r['coil']) == len(tr)
                if start and len(tr) > start+15:
                    yaw = r['side'] * r['coil'][start+15][3]
                if lead:
                    assert rb and len(lead) <= 12 and yaw > 0
                    assert lead == list(range(start+15,start+15+len(lead)))
                    assert all(r['side']*r['coil'][i][0]==90 for i in lead)
            yield rounded(meta | dict(leadTicks=len(lead),releaseYaw=yaw)) | measure(r)


def write_samples(groups):
    data = b''.join((json.dumps(g,separators=(',',':'),allow_nan=False)+'\n').encode() for g in groups)
    (here/'tail-pairs.jsonl.gz').write_bytes(gzip.compress(data,mtime=0))


def audit(groups):
    # Compare the ordinary controller with the solo address, including
    # every pre-release sample and the entire ride on any ineligible release.
    steady = {}
    pairs = count = 0
    for g in groups:
        key = g['seed'],g['climb'],g['target']
        if g['stage'] in ('new','old','other'):
            steady[key] = g
        elif g['stage'] in ('select','rest','hold'):
            before = steady.pop(key)
            assert g['site']==before['site'] and len(g['rides'])==3
            for base, r in zip(before['rides'],g['rides']):
                assert r['id']==base['id']
                first = next((i for i,x in enumerate(r['coil']) if x[0]),None)
                if first is None:
                    assert dict(base,coil=r['coil']) == r
                else:
                    for col in ('trace','exposure','support','tail'):
                        assert r[col][:first] == base[col][:first]
                    count += 1
                pairs += 1
    assert not steady and pairs == 33 and count > 0
    print(pairs,'pairs,',count,'shoulder leads')


GAME_STAGES = {'new','old','other','select','rest','hold'}


def compare(groups):
    # The full game pairs are enough to audit the result off the solver.
    # Publish a separate measurements table for the exploratory arms.
    live, pilots = [], []
    for g in groups:
        if g['stage'] in GAME_STAGES:
            live.append(dict(g,rides=g['rides'][:3]))
            if len(g['rides'])>3:
                pilots.append(g)
        else:
            pilots.append(g)
    audit(live)
    rows = [r for r in table(pilots) if r['stage'] not in GAME_STAGES or r['arm'].startswith(('t25-', 't37-'))]
    check_csv('tail-pilots.csv',rows)
    print(len(rows),'pilot rows,',sum(r['snap'] for r in rows),'registered Snaps')
    write_samples(live)


if __name__ == '__main__':
    data = here/'tail-pairs.jsonl.gz'
    if '--collect' in sys.argv:
        compare(list(collect([],True)))
    with gzip.open(data) as f:
        groups = list(map(json.loads,f))
    assert {g['stage'] for g in groups} == GAME_STAGES
    for name,seed,drives,actions,mode in cases():
        if name not in GAME_STAGES:
            continue
        selected = [g for g in groups if g['stage']==name]
        assert selected and all(g['seed']==seed for g in selected)
        old = archive(seed)
        assert [(g['climb'],g['target']) for g in selected] == [d for d in drives if old[d]['rides']]
        for g in selected:
            assert [r['id'] for r in g['rides']] == [a['id'] for a in actions[:3]]
            assert all(('coil' in r)==(mode=='coil') for r in g['rides'])
    audit(groups)
    rows = list(table(groups))
    check_csv('tail-turns.csv',rows)
    print(len(rows),'game rides,',sum(r['snap'] for r in rows),'registered Snaps')
