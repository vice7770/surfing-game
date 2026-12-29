// node --experimental-strip-types docs/research/stability/turn-force/look/ripple.mjs
// Standing, stick fully out, rigid stance length, water and rail level.
// AttachedRider.prepareBank after settling: no reversals, no quick lean.
import { TurnForce, comesUpFrom } from '../../../../../src/physics/turnForce.ts'
import { writeFileSync } from 'node:fs'
const D = 180/Math.PI, rate = 960, h = 1/rate, step = 1-Math.exp(-h/.05)
const mean = a => a.reduce((x,y)=>x+y,0)/a.length
const pp = a => Math.max(...a)-Math.min(...a)
const paced = (x,y) => x + Math.max(-1.4*h,Math.min(1.4*h,(y-x)*step))
const limit = v => Math.min(54,D*comesUpFrom(Math.max(1,v)))
function run(v,amp,hz,ahead) {
  const turn = Object.assign(new TurnForce(),{capCircle:4.5,capAhead:ahead})
  let asked=0, alone=0
  const caps=[], asks=[], isolated=[], raw=[], bare=[], instant=[], sticks=[]
  for(let i=-3*rate;i<2*rate;i++){
    const s = v + amp*Math.sin(2*Math.PI*hz*i*h)
    turn.feel(0,0,0,s,.85,h)
    const target = turn.lean(1,s,.85,asked)
    const forecast = s + Math.min(0,s-turn.wasFast)*ahead/.2
    if(Math.abs(limit(forecast)-D*turn.most)>1e-8) throw Error('cap mismatch')
    asked = paced(asked,target)
    alone = paced(alone,turn.most)
    if(i<0) continue
    caps.push(D*turn.most); asks.push(D*asked); isolated.push(D*alone)
    raw.push(D*comesUpFrom(forecast)); bare.push(D*comesUpFrom(s)); instant.push(limit(s))
    sticks.push(+(turn.most===target))
  }
  return {v,amp,hz,ahead,cycles:2*hz,circlePP:pp(raw),circleBias:mean(bare)-mean(raw),
    capPP:pp(caps),downFromSteady:limit(v)-mean(caps),forecastOnly:mean(instant)-mean(caps),
    midrangeDown:limit(v)-(Math.min(...caps)+Math.max(...caps))/2,
    pacedCapPP:pp(isolated),askPP:pp(asks),bound:mean(sticks)}
}
const out=[]
for(const ahead of [.5,.2,0]) for(const v of [6,8,10]) for(const amp of [.1,.2,.4]) for(const hz of [.5,1,2,3]) out.push(run(v,amp,hz,ahead))
const keys=Object.keys(out[0])
writeFileSync(new URL('ripple.csv',import.meta.url),[keys.join(','),...out.map(r=>keys.map(k=>+r[k].toFixed(4)).join(','))].join('\n')+'\n')
for(const a of [.5,.2,0]){
  // from constant 8, lose 2 m/s each second. Time at which cap first crosses the steady 6 m/s limit.
  const turn=Object.assign(new TurnForce(),{capCircle:4.5,capAhead:a})
  for(let i=0;i<2*rate;i++){
    const v=8-2*i*h
    turn.feel(0,0,0,v,.85,h);turn.lean(1,v,.85)
    if(turn.most<=comesUpFrom(6)){console.log({ahead:a,crossing:i*h});break}
  }
}
