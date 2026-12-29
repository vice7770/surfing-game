// Bundle with a copy of turn-ceiling/lab.ts (see prepare.py). Compare up.ts, slope=1, hands=keep.
// Prepare the same signed cross-slope at every release, irrespective of how
// far the nose turned during the artificial hold. The plane pivots about
// the board only in the fixture. Freeze it before letting the rider go.
import { appendFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { PlaneWater } from '../../../../../src/physics/PlaneWater'
import { forkOf } from '../../../../../scripts/rider-copy'
import { DEG, STEP, holdLean, read, riderOptions, session, stanceInput, tow, type Hold } from './lab'
const E=process.env,opts=riderOptions(E.ADDRESS!, 'turnForce=on')
const numbers=(s:string)=>s.split(',').map(Number)
const f=new Vector3(), side=new Vector3()
const began=Date.now()
let count=0
for(const speed of numbers(E.SPEEDS??'5,7,9')) for(const stance of ['stand','crouch','compress'] as const){
  const flat=new PlaneWater({depth:6})
  const base=session(opts,speed,flat)
  if(!base.rider.turnForce) throw Error('missing TurnForce')
  base.rider.turnForce.capCircle=4.5
  const stand={paddle:false,steer:0,...stanceInput(stance)}
  const fixture=():Hold=>({on:true,lean:0,rate:3,torque:0,time:0,rail:0,seek:0,moment:0,calm:60,yaw:0})
  holdLean(base,fixture())
  let drag=0
  for(let i=0;i<90;i++){
    base.step(STEP,flat,stand)
    const p=tow(base,speed,STEP)
    if(i>=60) drag+=p/30
  }
  for(const tilt of numbers(E.TILTS??'0,6,10,-6,-10')){
    // Bracket the last angle that returns on both starts. Three tests
    // bisect seven angles. Share the common ramp up to each test angle.
    const probes=E.ANGLES?numbers(E.ANGLES):[]
    const step=Number(E.GRID??6)
    const first=step===4?(speed===5?12:16):speed===5?12:speed===7?24:36
    const tested = new Map<number,number>()
    const cache=new Map<number,any>()
    const lead=forkOf(base,[base.board.shape,flat],true), leadHold=fixture()
    holdLean(lead,leadHold)
    const face={depth:6,slopeX:0,slopeZ:0,level:0}
    const rampWater=new PlaneWater(face)
    let ramped=0
    function advance(s:any,h:Hold,water:PlaneWater,plane:typeof face,degrees:number){
        const r=s.rider
        h.lean=degrees/DEG
        s.step(STEP,water,{...stand,steer:1})
        const {board}=s
        const p=board.position, y=water.surfaceAt(p.x,p.z)
        side.set(1,0,0).applyQuaternion(r.heading)
        const grad=Math.tan(Math.min(1,degrees/12)*tilt/DEG)
        plane.slopeX=side.x*grad
        plane.slopeZ=side.z*grad
        plane.level=y-p.x*plane.slopeX-p.z*plane.slopeZ
        f.set(0,0,1).applyQuaternion(r.heading)
        const v=board.velocity.dot(f), miss=speed-v
        board.velocity.addScaledVector(f,miss)
        r.velocity.addScaledVector(f,miss)
        h.rail=Math.max(-12/DEG,Math.min(65/DEG,h.rail-Math.max(-.8,Math.min(.8,.004*h.moment))*STEP))
        return v
    }
    let lo=-1,hi=step===4?15:7
    while(E.ANGLES?probes.length:hi-lo>1){
      if(Date.now()>Number(E.END))process.exit(2)
      const m=Math.floor((lo+hi)/2)
      const ask=E.ANGLES?probes.shift()!:first+step*m
      let success=0
      const end=Math.round(ask/40/STEP)
      while(ramped<end){
        ++ramped
        advance(lead,leadHold,rampWater,face,ramped*40*STEP)
        if(ramped%3===0)cache.set(ramped,{s:forkOf(lead,[lead.board.shape,flat,rampWater],true),h:{...leadHold},plane:{...face}})
      }
      const {s,h,plane}=cache.get(end)
      holdLean(s,h)
      const water=new PlaneWater(plane)
      const r=s.rider as any
      const ramp=0
      let residual=0, vMin=100,vMax=0
      for(let i=1;i<=ramp+90;i++){
        const v=advance(s,h,water,plane,ask)
        if(i>ramp+30){
          residual+=h.moment/30
          vMin=Math.min(vMin,v);vMax=Math.max(vMax,v)
        }
        if(i!==ramp+60&&i!==ramp+90)continue
        const a=read(s)
        if(!Number.isFinite(a.lean)||Math.abs(a.speed-speed)>.001) throw Error('release')
        // Drop the fixture by copying data only, restoring all original prototype methods.
        const q=forkOf(s,[s.board.shape,water,flat],true)
        const rd=q.rider as any
        if(Object.hasOwn(rd,'coupleStanding')) throw Error('still held')
        const red=rd.balanceReserve, vSeen=rd.turnForce.fast, asked=rd.leanAsked*DEG
        let up:number|null=null, fell:number|null=null, last=a, low=speed
        for(let j=1;j<=126;j++){
          q.step(STEP,water,{...stand,steer:Math.max(0,1-j/6)})
          if(!rd.attached){fell=j*STEP;break}
          f.set(0,0,1).applyQuaternion(rd.heading).multiplyScalar(drag*STEP)
          q.board.velocity.add(f);rd.velocity.add(f)
          last=read(q)
          low=Math.min(low,last.speed)
          if(up===null&&Math.abs(last.lean)<10) {up=j*STEP;break}
        }
        const data={speed,stance,tilt,ask,settle:(i-ramp)*STEP,release:a.lean,v:a.speed,vSeen,vMin,vMax,
          roll:a.rail,rail:a.rail+tilt,residual,drag,asked,red,up,fell,last:last.lean,low}
        appendFileSync(E.OUT!,JSON.stringify(data,(_,v)=>typeof v==='number'?+v.toFixed(5):v)+'\n')
        if(up!==null)success++
        count++;residual=0;vMin=100;vMax=0
      }
      tested.set(ask,success)
      if(success===2)lo=m
      else hi=m
    }
    console.error(speed,stance,tilt,count,(Date.now()-began)/1000,JSON.stringify([...tested]))
  }
}
