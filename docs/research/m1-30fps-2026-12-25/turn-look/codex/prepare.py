"""Run from repository root with ADDRESS=<turn-ceiling>/address.txt, T=<scratch directory>.
Only the imports of lab change. Add telemetry to level and ride, preserving their steps.
Outputs for bundling can be removed after the run. The two original tools are unchanged.
"""
import os,json,pathlib
here=pathlib.Path(__file__).parent
tmp=pathlib.Path(os.environ['T'])
lab=pathlib.Path(os.environ['ADDRESS']).with_name('lab.ts').read_text()
(here/'lab.ts').write_text(lab.replace("'../../../../","'../../../../../"))
tools=here.parent/'tools'
def change(s,a,b):
    if s.count(a)!=1: raise ValueError(a)
    return s.replace(a,b)
s=(tools/'level.ts').read_text().replace("from './settings'","from '../tools/settings'")
s=change(s,'const pull: number[]', '''const track: number[][] = []
  const pull: number[]''')
s=change(s,'end = t;', '''track.push([t,b.velocity.x,b.velocity.z,yaw,r.leanAsked*DEG,r.turnForce.most*DEG,
    r.turnForce.fast, r.turnForce.pull,r.bank.angle*DEG,r.legLength])
    end = t;''')
s=change(s,'return { b5:', 'return { track, b5:')
s=change(s,'Math.round((out + 2.5) / STEP)','60')
(here/'track.ts').write_text(s)
s=(tools/'ride.ts').read_text()
for k in ('hands','rows','sea','swim','settings'):
    s=s.replace("from './"+k+"'", "from '../tools/"+k+"'")
# 'cap' of the stock rows is the old leanProbe.cap. Add actual limit and speed EMA to the rows.
s=change(s,'import { COLUMNS, rowOf }','import { COLUMNS as base, rowOf }')
s=change(s,'const E = process.env',"""const COLUMNS=[...base,'limit','ema','railBody','smoothedTilt','speedRead','wasTilt']
const E = process.env""")
s=change(s,'ride.count += 1;', '''const tf=session.rider.turnForce
    if(!tf)throw Error('missing TurnForce on tape')
    ride.rows.set([tf.most*180/Math.PI,tf.wasFast,tf.body,tf.tilt,tf.fast,tf.wasTilt],ride.count*W+base.length)
    ride.count += 1;''')
(here/'replay.ts').write_text(s)
# Tape replaces the water on every step, so skip the replay's redundant initial spin-up.
sea=change((tools/'sea.ts').read_text(),'new SurfZoneSimulation(config)',"new SurfZoneSimulation(config, 'warm')")
(here/'water.ts').write_text(sea)
(here/'replay.ts').write_text(change(s,"from '../tools/sea'","from './water'"))
plans=[]
for ahead in [.5,.2]:
    for when in [.7,1.7]:
        for stance in ['stand','crouch','compress']:
            plans.append(dict(name=f'{stance}-{when}-{ahead}',stick=[[when,1,.1]],ends=when+2.6,
                trims=True,set=dict(capCircle=4.5,capAhead=ahead),
                **({} if stance=='stand' else {'l2' if stance=='crouch' else 'r2':[[0,1,.1]]})))
(tmp/'plans.json').write_text(json.dumps(plans))
