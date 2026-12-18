"""Reduce edge replays to the approach, the first 0.20 s and contact transitions."""
import math
from collections import defaultdict
from edge_run import groups
from wave import source, label, records, save, here


def traces(key, starts, side, mode='edge'):
    seed, wave, lineup = key
    path = source(label(seed, wave, f'{mode}-{side}-{lineup}'),seed,side)
    parent = defaultdict(dict)
    for row in records(path,'edge'):
        tick = starts[row['script']]
        assert row['tick'] - tick == row['dt']
        parent[tick, row['id']][row['dt']] = row
    for (tick,arm), rows in parent.items():
        if arm == 'parent' or (arm != 'S' and tick != 926):
            continue
        a = {**parent[tick,'parent'],**rows}
        assert min(rows)==1 and max(a)>=10 and all(k in a for k in range(-1,max(a)+1))
        yield tick, arm, a


def timeline(a):
    for k in range(0,max(a)+1):
        t = (k-1)/60
        for j,u in enumerate(a[k]['sub']):
            t += u['h']
            yield k,j,t,u


def first(items):
    return next(iter(items),None)


def summary(ident,a):
    # The control tick is usually substep 1. Use the actual index on each step.
    rows = [a[k] for k in range(min(12,max(a))+1) if 'control' in a[k]]
    active = [r for r in rows if r.get('go') is not None and r.get('next') is not None]
    sub = list(timeline(a))
    early = [u for k,j,t,u in sub if k<=12]
    assert all(s['frozen']==(s['load']<.2) for _,_,_,s in sub)
    final = a[max(a)]
    if not final['up']:
        u = sub[-1][-1]
        if final['test']=='capture':
            assert not u['frozen'] and u['state']['weightPast'] and u['state']['beyond']
        if final['test']=='posture':
            assert u['err']>.25 and u['limit']!='none' and not u['fallen']
    def event(pred):
        return first(t for k,j,t,u in sub if pred(u))
    def endpoint(k):
        r=a[k]
        return dict(ref=r.get('ref'), bank=r['onset']['bank'],roll=r['onset']['roll'],
                    rail=r['sub'][r['control']]['rail'],ground=r['ground'],turn=r['turn'])
    r=dict(ident, **{k+'0':v for k,v in endpoint(0).items()})
    if 12 in a and a[12]['up']:
        r.update({k+'12':v for k,v in endpoint(12).items()})
    else:
        r.update({k+'12':None for k in endpoint(0)})
    r.update(controls=len(rows),considered=len(active),
             withheld=sum(abs(x['proposal']-x['next']) for x in active),
             minShare=min(x['share'] for x in rows),maxShare=max(x['share'] for x in rows),
             noPlane=sum(not u['pl'] for u in early),
             clipped=sum(abs(u['wanted']-u['target'])>1e-8 for u in early),
             bite=sum(abs(u['target']-max(-max(-u['lo'],u['hi']),min(max(-u['lo'],u['hi']),u['wanted'])))>1e-8 for u in early),
             sole=sum(abs(u['demand']-u['torque'])>1e-8 for u in early),
             substeps=len(early),firstApart=event(lambda u:not u['feasible']),
             firstLight=event(lambda u:u['frozen']),firstBeyond=event(lambda u:u['fallen']),
             fall=final.get('test'),last=sub[-1][2],lastNormal=sub[-1][-1]['load'])
    return r


def transitions(ident,a):
    steps = list(timeline(a))
    changes = {0,len(steps)-1}
    for i,(_,_,_,u) in enumerate(steps[1:],1):
        if u['frozen']!=steps[i-1][3]['frozen']:
            changes.update([i-1,i])
    for i in sorted(changes):
        k,j,t,u=steps[i]
        s=u['state'] or {}
        yield dict(ident,dt=k,sub=j,time=t,h=u['h'],load=u['load'],frozen=u['frozen'],
                   point=s.get('pointAcross'),drift=s.get('speedAcross'),omega=s.get('omega'),
                   half=u['half'],rx=u['rx'],rz=u['rz'],along=s.get('along'),front=u['front'],back=u['back'],
                   weightPast=s.get('weightPast'),beyond=s.get('beyond'),toward=s.get('toward'),
                   err=u['err'],limit=u['limit'],flight=u['flight'],test=a[k].get('test') if i==len(steps)-1 else None)


def compact(r):
    return {k:round(x,7) if isinstance(x,float) else x for k,x in r.items()}


def reduce():
    pairs,falls,focus=[],[],[]
    for key,starts in groups().items():
        for side in ['pocket','plain']:
            for tick,arm,a in traces(key,starts,side):
                ident=dict(seed=key[0],wave=key[1],track=key[2],tick=tick,side=side,arm=arm)
                pairs.append(summary(ident,a))
                falls.extend(transitions(ident,a))
                if tick not in [917,926,671]:continue
                for k,r in a.items():
                    if k < -36 or k > 120 or 'control' not in r:continue
                    u=r['sub'][r['control']]
                    focus.append(dict(ident,dt=k,j=r['control'],steer=r['steer'],speed=r['speed'],
                        pl=u['pl'],cap=r['planCap'],ask=r['ask'],ref=r['ref'],proposal=r.get('proposal'),
                        accepted=r.get('next'),cop=r['cop'],push=r['push'],age=r['age'],go=r['go'],share=r['share'],
                        raw=r['raw'],sent=r['sent'],twist=r['twist'],target=u['target'],rest=u['rest'],
                        torque=u['torque'],swing=u['swing'],swingTorque=u['swingTorque'],trunk=u['trunk'],
                        sched=r['scheduled'],rail=u['rail'],roll=u['roll'],rate=u['rate'],bank=r['measured'],
                        flowX=u['flowX'],flowZ=u['flowZ'],wet=r['wet'],pitch=r['pitch'],ground=r['ground'],
                        course=r['course'],nose=(r['onset'] or {}).get('hdg'),turn=r['turn'],force=r['magnitude'],
                        apart=r['apart'],steps=r['steps'],**{'J_'+s:v/60 for s,v in r['rollMoment'].items()}))
    assert len(pairs)==26
    for name,rows in [('edge',pairs),('edge-contacts',falls),('edge-focus',focus)]:
        save(here/(name+'.csv'),[compact(r) for r in rows])


if __name__=='__main__':
    reduce()
