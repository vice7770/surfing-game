// Bundle like level.ts. ADDRESS = turn-ceiling/address.txt. No changes to the rider or its inputs beyond stick/stance.
// First turn toward -x, return toward +x. Tow equally per kg along the nose until the throw.
// Use the straight drag push of up.ts on recovery. Stop counting a return at the first new-side crossing back under 10.
import {appendFileSync} from 'node:fs'
import {Vector3} from 'three'
import {PlaneWater} from '../../../../../src/physics/PlaneWater'
import {forkOf} from '../../../../../scripts/rider-copy'
import {DEG,STEP,read,riderOptions,session,stanceInput,tow,type Any} from './lab'
const E=process.env,opts=riderOptions(E.ADDRESS!, 'turnForce=on'),speed=4.5
const nums=(x:string)=>x.split(',').map(Number)
const vec=new Vector3()
const ease=(t:number)=>{let x=Math.min(t/6,1);return x**3*(10-15*x+6*x*x)}
const nose=(s:Any)=>{const v=vec.set(0,0,1).applyQuaternion(s.board.orientation);return DEG*Math.atan2(v.x,v.z)}
const push=(s:Any,amount:number)=>{
  vec.set(0,0,1).applyQuaternion(s.rider.heading).multiplyScalar(amount)
  s.board.velocity.add(vec);s.rider.velocity.add(vec)
}
const keep=(s:Any,v:number)=>push(s,v-read(s).speed)
const save=(o:Any)=>appendFileSync(E.OUT!,JSON.stringify(o,(_,v)=>typeof v==='number'?+v.toFixed(5):v)+'\n')
for(const stance of ['stand','compress'] as const){
  if(E.STANCE&&E.STANCE!==stance)continue
  const input={paddle:false,...stanceInput(stance)}
  const flat=new PlaneWater({depth:6})
  const base=session(opts,speed,flat)
  if(!base.rider.turnForce)throw Error('off')
  let drag=0
  for(let i=0;i<90;i++){
    base.step(STEP,flat,{...input,steer:0})
    const d=tow(base,speed,STEP)
    if(i>=60)drag+=d/30
  }
  if(!base.rider.attached)throw Error('flat')
  for(const down of nums(E.DOWN??'6,10'))for(const start of nums(E.START??'4.5,6,7.5'))for(const low of nums(E.LOW??'1')){
    const face={depth:6,slopeX:0,slopeZ:0,level:0},water=new PlaneWater(face)
    const advance=(q:Any,steer:number)=>{q.step(STEP,water,{...input,steer});return q.rider.attached}
    const setSlope=(s:Any,angle:number,amount:number)=>{
      const p=s.board.position,y=water.surfaceAt(p.x,p.z),grad=-Math.tan(amount/DEG)
      face.slopeX=grad*Math.cos(angle/DEG);face.slopeZ=-grad*Math.sin(angle/DEG)
      face.level=y-p.x*face.slopeX-p.z*face.slopeZ
    }
    const cross=(s:Any)=>Math.atan(face.slopeX*Math.cos(nose(s)/DEG)-face.slopeZ*Math.sin(nose(s)/DEG))*DEG
    const dup=(s:Any)=>forkOf(s,[s.board.shape,flat,water],true)
    const a=session(opts,start,water)
    // Settle at the entry speed before the stick. Introduce the slope gently, with full cross-slope near the throw.
    for(let i=1;i<=60;i++){
      keep(a,start)
      if(E.STATIC)setSlope(a,-78,down*ease(i/6))
      if(!advance(a,0))break
    }
    const from=nose(a)
    let k=0
    while(a.rider.attached&&k<300&&from-nose(a)<65){
      if(!E.STATIC)setSlope(a,-78,down*ease(Math.max(0,from-nose(a))/9))
      keep(a,start-(start-speed)*Math.min(1,Math.max(0,from-nose(a))/65))
      if(!advance(a,-low*ease(++k)))break
    }
    const begin={stance,down,start,low,from,round:from-nose(a),at:k*STEP,lean65:read(a).lean,drag}
    if(!a.rider.attached||from-nose(a)<65){save({...begin,fail:'approach'});continue}
    const fixed={...face}
    for(const gap of nums(E.GAP??'12,15,18')){
      Object.assign(face,fixed)
      const b=dup(a)
      for(let j=1;j<=gap;j++){
        keep(b,speed)
        if(!advance(b,-low*(1-ease(j))))break
      }
      keep(b,speed)
      if(!E.STATIC)setSlope(b,nose(b),down)
      const run={...begin,pivot:!!E.PIVOT,kept:!!E.TOW,gap,tilt:cross(b),v:read(b).speed,old:read(b).lean,first:b.rider.turnForce.first}
      if(!b.rider.attached){save({...run,fail:'gap'});continue}
      if(E.SKIP&&b.rider.turnForce.first!==-1){save({...run,fail:'first'});continue}
      const main=dup(b), step=Number(E.STRIDE??3)
      let peak=-90,settled=false,topV=0,topTilt=0
      const targets=nums(E.TARGETS??'12,16,20,24,28,32,34,36,40,44')
      for(let j=1;j<=Number(E.END??90);j++){
        if(!advance(main,ease(j))){save({...run,fail:'held',j,peak,back:main.rider.turnForce.back});break}
        if(E.TOW)keep(main,speed)
        else push(main,drag*STEP)
        if(E.PIVOT)setSlope(main,nose(main),down)
        const r=read(main)
        if(r.lean>peak){peak=r.lean;topV=r.speed;topTilt=cross(main)}
        if(r.lean>=10)settled=true
        if(settled&&r.lean<10){save({...run,auto:true,j,peak,back:main.rider.turnForce.back});break}
        let target=0
        if(E.GRID){
          if(r.lean<targets[0])continue
          target=targets.shift()!
          while(r.lean>=targets[0])targets.shift()
        }else if(j%step||j<6||j<Number(E.FROM??0))continue
        const q=dup(main)
        let high=peak,up=null,fell=null,vPeak=topV,tiltPeak=topTilt
        for(let i=1;i<=126;i++){
          if(!advance(q,1-ease(i))){fell=i*STEP;break}
          push(q,drag*STEP)
          const u=read(q)
          if(u.lean>high){high=u.lean;vPeak=u.speed;tiltPeak=cross(q)}
          if(up===null&&high>=10&&Math.abs(u.lean)<10)up=i*STEP
          if(up!==null&&i+j>=120)break
        }
        save({...run,j,target,back:q.rider.turnForce.back||main.rider.turnForce.back,tiltOut:cross(main),out:r.lean,vOut:r.speed,ask:main.rider.leanAsked*DEG,high,vPeak,tiltPeak,up,fell})
        if(E.GRID&&!targets.length)break
      }
    }
  }
}



