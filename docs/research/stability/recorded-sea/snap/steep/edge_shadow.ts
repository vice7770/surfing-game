// Optional, disposable one-substep hull checks. The native prepared rider
// (including its controller and the forces on the body) is held fixed.
// Each variant starts with an independent copy of the incoming board.
if (plan && process.env.EDGE_SHADOW) {
  const B = BoardBodyClass.prototype as Any, A = AttachedRider.prototype as Any;
  const alternative = process.env.FLOW_SHADOW ? PhysicalSurfWater.forSimulation(
    Object.create(sim,{config:{value:{...sim.config,flowW:sim.config.flowW==='pocket'?undefined:'pocket'}}}),undefined,1
  ) : undefined;
  const substep = B.substep, prepare = A.prepare;
  const wanted = process.env.EDGE_SHADOW.split(',').map(Number);
  let snapshot: Any, replace: Any;
  A.prepare = function(this: Any,h: number,b: Any,w: Any) {
    if (replace) { Object.assign(this,replace); return; }
    const result = prepare.call(this,h,b,w);
    if (snapshot) snapshot.rider = forkOf(this,snapshot.shared);
    return result;
  };
  B.substep = function(this: Any,h: number,w: Any) {
    if (!edge || this.stepElapsed !== 0 || !wanted.includes(edge.dt) || edge.id === '30') {
      return substep.call(this,h,w);
    }
    const shared = [water,sim,sim.solver,config,this.shape];
    const incoming = forkOf(this,shared);
    const p = incoming.position, g = incoming.rider.velocity;
    const weight = incoming.rider.mass*9.81, ground = Math.hypot(g.x,g.z);
    const sample = (view: Any) => {
      view.setSampleTime(-incoming.stepSpan);
      const q = view.sampleAt(p.x,p.y,p.z,createWaterSample());
      return [q.surfaceY-p.y,Math.atan(Math.hypot(q.slopeX,q.slopeZ))*DEG,q.flowX,q.flowY,q.flowZ];
    };
    const read = (b: Any) => {
      const r = b.rider, f = r.impulse, roll = b.roll, sum = (a: number[]) => a.reduce((x,y)=>x+y,0);
      return { wet:b.wettedArea, entrained:sum(b.entrained), mass:sum(b.addedMass),
        pressure:b.forces.pressure.toArray(), torque:roll.pressure, total:roll.total,
        normal:r.captureLoad, turn:(f.x*g.z-f.z*g.x)/(h*weight*ground), limit:r.limit,
        velocity:b.velocity.toArray(), spin:b.angularVelocity.toArray(), rider:r.velocity.toArray(),
        angular:r.angularVelocity.dot(incoming.rider.rollAxis)*DEG, impulse:f.toArray() };
    };
    snapshot = {shared};
    const result = substep.call(this,h,w);
    const prepared = snapshot.rider;
    snapshot = undefined;
    const row = edge;
    edge = undefined;
    const on = bankLedger.on;
    bankLedger.on = false;
    try {
      const other = alternative ?? (physical === plain ? shaped : plain);
      const run = (view: Any) => {
        const board = forkOf(incoming,shared);
        replace = forkOf(prepared,shared);
        const waterAtStart = sample(view);
        substep.call(board,h,{
          sampleAt:(x: number,y: number,z: number,out: Any) => {
            if (!replay!.inside(x,z)) throw Error('outside paired water');
            return view.sampleAt(x,y,z,out);
          },
          surfaceAt:(x: number,z: number) => view.surfaceAt(x,z), addReaction:()=>{},
        });
        replace = undefined;
        return {water:waterAtStart, ...read(board)};
      };
      const native = run(physical), swap = run(other);
      const {water: _, ...original} = native;
      if (JSON.stringify(original)!==JSON.stringify(read(this))) throw Error('native clone changed');
      row.shadow = {h,native,swap};
    } finally {
      replace = undefined;
      bankLedger.on = on;
      edge = row;
    }
    return result;
  };
}
