// Inserted into the probe inside organicMode. Transient observation state lives
// outside the object graph copied by forkOf. No changes to the rider's methods
// or state on disk. A probe step includes an adaptive number of substeps.
let edge: Any;
if (plan) {
  const P = PlannedWaterBalance.prototype as Any;
  const C = WaterPictureController.prototype as Any;
  const A = AttachedRider.prototype as Any;
  const H = HumanBalance.prototype as Any;
  const onward = P.onward, reference = P.reference, tick = C.tick;
  const ankle = A.setAnkle, planing = A.planingStep;
  const bank = A.predictiveBank, capture = H.capture, capStep = A.captureStep;
  P.onward = function(this: Any, x: Any, a: number, b: number, v: number, out: Any) {
    const result = onward.call(this, x, a, b, v, out);
    if (edge && x === this.at) edge.proposal = -out[2] * DEG;
    return result;
  };
  P.reference = function(this: Any, v: number, bank: number, limits: Any) {
    const result = reference.call(this, v, bank, limits);
    if (edge) {
      const [cop, push] = this.feet[0] ?? [0,1];
      Object.assign(edge, {
        plannedV:v, ask:-bank*DEG, ref:-result.x[2]*DEG, refRate:-result.x[3]*DEG,
        next:this.at ? -this.at[2]*DEG : null, age:this.feet.length-1, cop, push,
        go:Math.abs(bank)>1e-6 ? this.go : null, tilt:-this.tilt*DEG,
      });
    }
    return result;
  };
  C.tick = function(this: Any, ...args: Any[]) {
    const result = tick.apply(this,args);
    if (edge) {
      const [sense,speed,depth,asked,twist,limits,rail] = args;
      Object.assign(edge, {
        control:edge.sub.length, speed, depth, requested:-asked*DEG, scheduled:rail*DEG,
        planCap:plannedLeanLimit(this.speeds[0],depth)*DEG, share:this.share,
        waterRaw:-this.water.raw[0]*DEG, waterSent:-this.water.sent[0]*DEG,
        raw:-this.raw[0]*DEG, sent:-this.sent[0]*DEG, twist:-result[1],
        predict:-this.predicted[2]*DEG, measured:-sense[0]*DEG, grip:limits.twist,
      });
    }
    return result;
  };
  A.setAnkle = function(this: Any,demand: number,angle: number) {
    if (edge) edge.demand = demand;
    return ankle.call(this,demand,angle);
  };
  A.planingStep = function(this: Any,b: Any,water: Any) {
    const result = planing.call(this,b,water);
    if (edge) {
      const flow = this.waterFlow;
      edge.water = {relativeV:Math.hypot(b.velocity.x-flow.x,b.velocity.z-flow.z),
        pl:this.planing, flowX:flow.x, flowZ:flow.z, level:this.sample.surfaceY-b.position.y};
    }
    return result;
  };
  A.predictiveBank = function(this: Any, h: number, roll: number, rail: number, rate: number) {
    const before = this.ankleRest;
    const result = bank.call(this,h,roll,rail,rate);
    if (edge) {
      const wanted = this.heldAnkleRaw - this.anklePlumb*roll;
      const lo = rail>0 ? -this.ankleBite : -this.ankleRoom;
      const hi = rail>0 ? this.ankleRoom : this.ankleBite;
      const target = Math.max(lo,Math.min(hi,wanted));
      edge.act = {h, ...edge.water, demand:edge.demand, startBank:this.bank.angle*DEG,
        relativeRate:this.bankSpeed/this.legLength*DEG, rail:rail*DEG, roll:roll*DEG, rate:rate*DEG,
        wanted:wanted*DEG, lo:lo*DEG, hi:hi*DEG, target:target*DEG,
        before:before*DEG, rest:this.ankleRest*DEG, torque:this.ankleTorque,
        swing:this.swing.angle*DEG, swingTorque:this.swingTorque, trunk:this.twistBody.active};
    }
    return result;
  };
  const settle = A.settleStanding;
  A.settleStanding = function(this: Any,...args: Any[]) {
    const result = settle.apply(this,args);
    if (edge) {
      // The board has not yet moved. Keep both impulses on its incoming axes.
      const [,h,b] = args;
      const inverse = b.orientation.clone().invert();
      const p = b.toLocal(this.position,new Vector3());
      const height = p.y - deckHeight(this.shape,p.z);
      const j = this.impulse.clone().applyQuaternion(inverse);
      const support = this.support;
      const x = j.y > 0 ? p.x - height*j.x/j.y + this.copRelief : null;
      const z = j.y > 0 ? p.z - height*j.z/j.y : null;
      const cross = x===null ? null : x-Math.min(support.xMax,Math.max(support.xMin,x));
      const along = z===null ? null : z-Math.min(support.zMax,Math.max(support.zMin,z));
      const rotor = this.rollAxis.clone().multiplyScalar(this.swingTorque)
        .addScaledVector(this.across,this.standingBody.hip.torque).multiplyScalar(h).applyQuaternion(inverse);
      const info = {
        x,z,cross,along,height,px:p.x,pz:p.z,rx:rotor.x,rz:rotor.z,
        bounds:[support.xMin,support.xMax,support.zMin,support.zMax], limitAtSolve:this.limit,
        normalCap:kneeStrength(this.parts[1]-this.base.y+this.leg.extension-ANKLE_HEIGHT)*h,
        friction:this.frictionUsed, request:j.toArray(),
        constrained:this.projected.clone().applyQuaternion(inverse).toArray(),
        pushScale:1, overPower:false, met:result, mg:this.mass*9.81,
      };
      edge.required = this.impulse.toArray();
      edge.inverse = inverse;
      edge.constraint = info;
    }
    return result;
  };
  const overPower = A.overPower, limitPush = A.limitPush;
  A.overPower = function(this: Any,...args: Any[]) {
    const over = overPower.apply(this,args);
    if (edge && edge.constraint) edge.constraint.overPower = over;
    return over;
  };
  A.limitPush = function(this: Any,...args: Any[]) {
    const scale = limitPush.apply(this,args);
    if (edge && edge.constraint) edge.constraint.pushScale = scale;
    return scale;
  };
  H.capture = function(this: Any, ...args: Any[]) {
    const s = capture.apply(this,args);
    if (edge) {
      const [p,v,f,half,front,back,rx,rz,load,h] = args;
      edge.sub.push({...edge.act,h,load,half,front,back,rx,rz,
        p:[p.x,p.y,p.z],v:[v.x,v.y,v.z],f:[f.x,f.y,f.z],
        frozen:this.frozen, fallen:this.fallen, state:this.frozen ? null : {...s}});
    }
    return s;
  };
  A.captureStep = function(this: Any,h: number,b: Any,load: number) {
    const result = capStep.call(this,h,b,load);
    if (edge) Object.assign(edge.sub.at(-1), {err:this.postureError, limit:this.limit, bankRaw:this.bankRaw*DEG,
      flight:this.flightTime, sway:Math.hypot(this.sway.x,this.sway.z),
      wet:b.wettedArea, velocity:this.velocity.toArray(), spin:b.angularVelocity.toArray(),
      feasible:this.feasible, required:edge.required, given:this.impulse.toArray(),
      constraint:edge.constraint, delivered:this.impulse.clone().applyQuaternion(edge.inverse).toArray()});
    return result;
  };
}
function endEdge(session: RideSession) {
  const rd=session.rider as Any, b=session.board as Any, q=b.orientation;
  const v=rd.velocity, f=rd.contact.force, weight=rd.mass*9.81, g=Math.hypot(v.x,v.z);
  const L=bankLedger;
  delete edge.act; delete edge.demand; delete edge.water; delete edge.required; delete edge.inverse; delete edge.constraint;
  Object.assign(edge,{
    onset:onsetRow(session), up:rd.attached, test:rd.fallTest, reserve:rd.balanceReserve,
    pitch:Math.asin(Math.max(-1,Math.min(1,2*(q.y*q.z-q.w*q.x))))*DEG,
    course:Math.atan2(v.x,v.z)*DEG, ground:g, magnitude:f.length()/weight,
    turn:(f.x*v.z-f.z*v.x)/(g*weight), wet:b.wettedArea, flow:[rd.waterFlow.x,rd.waterFlow.z],
    rollMoment:{...b.roll}, own:{...L.own}, deck:{...L.deck}, relative:{...L.relative},
    total:[L.ownTotal,L.deckTotal,L.relativeTotal], steps:L.steps, apart:L.apart,
    unit:[L.ankleOwn,L.ankleRelative,L.ankleDeck], singular:L.singular, closure:L.closure, residual:L.residual,
  });
}
