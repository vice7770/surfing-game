"""Measure the first contact restriction and its impulse, in the incoming deck frame."""
from collections import Counter
import math
import sys
from edge_reduce import compact, traces
from edge_run import groups
from wave import save, here


def steps(a):
    for k in range(min(a),max(a)+1):
        t = (k-1)/60
        for j,u in enumerate(a[k]['sub']):
            t += u['h']
            d = u['constraint']
            want,allowed,got = d['request'],d['constrained'],u['delivered']
            # No joint request is applied to an infeasible leg. Only the projected
            # impulse, scaled if over power, reaches the rider.
            if not u['feasible']:
                assert math.dist(got,[d['pushScale']*x for x in allowed]) < 1e-8
            if d['limitAtSolve'] == 'tip':
                assert abs(d['cross'])+abs(d['along']) > 0
            reason = d['limitAtSolve']
            if reason == 'tip':
                reason = 'xz' if d['cross'] and d['along'] else 'x' if d['cross'] else 'z'
            if d['overPower']:reason='power'
            weight=u['h']*d['mg']
            lo,hi,aft,fore=d['bounds']
            def outside(x,low,high):
                return x-max(low,min(high,x))
            # Shadow balance of moments about the rider COM. These are
            # counterfactual checks on the same incoming impulse, never fed back.
            hipX=hipZ=actualX=actualZ=None
            if want[1]>0:
                hipX=outside(d['x']+d['rz']/want[1],lo,hi)
                hipZ=outside(d['z']-d['rx']/want[1],aft,fore)
            if got[1]>1e-10:
                actualX=outside(d['px']-d['height']*got[0]/got[1],lo,hi)
                actualZ=outside(d['pz']-d['height']*got[2]/got[1],aft,fore)
            # A straight leg has unbounded knee strength (standingBody.ts).
            # JSON.stringify encodes its infinite normal cap as null.
            cap = math.inf if d['normalCap'] is None else d['normalCap']
            yield dict(dt=k,j=j,t=t,h=u['h'],met=u['feasible'],reason=reason,
                copX=d['x'],copZ=d['z'],excessX=d['cross'],excessZ=d['along'],
                rotorExcessX=hipX,rotorExcessZ=hipZ,actualExcessX=actualX,actualExcessZ=actualZ,
                friction=d['friction'], knee=want[1]/cap, scale=d['pushScale'],
                **{name+axis:v for name,vec in [('ask',want),('project',allowed),('got',got)]
                   for axis,v in zip('XYZ',vec)},
                missing=math.dist(want,got),lostX=(want[0]-got[0])/weight,
                bank=u['startBank'],roll=u['roll'],rail=u['rail'],rate=u['rate'],
                target=u['target'],rest=u['rest'],ankle=u['torque'],hip=u['swingTorque'],wet=u['wet'])


def report(key,plans,side):
    for tick,arm,a in traces(key,plans,side):
        data=list(steps(a))
        ident=dict(seed=key[0],wave=key[1],track=key[2],tick=tick,side=side,arm=arm)
        # Negative times expose trouble on the approach. Window ends at
        # separation or +0.6 s. Keep all events at full temporal resolution.
        windows=[('approach',-0.5,-1/60),('early',-1/60,.2),('turn',.2,.6)]
        events=[]
        for name,start,end in windows:
            seq=[r for r in data if start+1e-9<r['t']<=end+1e-9]
            fail=[r for r in seq if not r['met']]
            if not seq:continue
            tot=Counter()
            for r in fail:tot[r['reason']]+=r['h']
            def beyond(r,which):
                return any(abs(r[which+axis] or 0)>1e-7 for axis in ['X','Z'])
            row=dict(ident,window=name,seconds=sum(r['h'] for r in seq),
                     first=fail[0]['t'] if fail else None,limit=fail[0]['reason'] if fail else None,
                     apart=sum(tot.values()),**{k:tot[k] for k in ('x','z','xz','slip','impact','power','flight')},
                     scaled=sum(r['h'] for r in seq if r['scale']<1-1e-10),
                     rotorFree=sum(r['h'] for r in fail if r['reason'] in ('x','z','xz') and not beyond(r,'rotorExcess')),
                     rotorExtra=sum(r['h'] for r in seq if r['met'] and beyond(r,'rotorExcess')),
                     outside=sum(r['h'] for r in seq if beyond(r,'actualExcess')),
                     error=sum(r['missing'] for r in fail),
                     lostX=sum(r['askX']-r['gotX'] for r in fail))
            assert set(tot)<=set(row),tot
            if fail:
                gap=max(fail,key=lambda r:r['missing'])
                for tag,entry in [('first',fail[0]),('peak',gap)]:
                    events.append(dict(ident,window=name,event=tag,**entry))
            yield row,events
            events=[]


if __name__=='__main__':
    rows,details=[],[]
    for key,plans in groups().items():
        if len(sys.argv)>1 and key[:2]!=tuple(map(int,sys.argv[1:3])):continue
        for side in ['pocket','plain']:
            for r,events in report(key,plans,side):
                rows.append(compact(r))
                details.extend(map(compact,events))
                if r['side']=='pocket' and r['arm']=='S' and r['apart']:
                    print(r['tick'],r['window'],round(r['first'],4),r['limit'],
                          'ms',[(k,round(r[k]*1000)) for k in ('x','z','xz','slip','impact','power','flight','scaled') if r[k]>0],
                          'lost',round(r['error'],2),flush=True)
    if len(sys.argv)==1:
        save(here/'constraint.csv',rows)
        save(here/'constraint-events.csv',details)
