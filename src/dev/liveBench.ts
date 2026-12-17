/** My own test page (never committed): the live game's sea, stepped as its worker steps it but without the drawing, with a row of surfers on the same wave, each ridden the player's way by a script. */
import { Vector3 } from 'three';
import { RideSession } from '../physics/RideSession';
import { createWaterSample } from '../physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../physics/takeOffCue';
import { WaveFrameGauge } from '../physics/waveFrame';
import { GpuBoussinesq } from '../wave/gpu/GpuBoussinesq';
import { SurfZoneRunner } from '../wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';

type Any = any;
const DEG = 180 / Math.PI, STEP = 1 / 60;
const out: Any = ((window as Any).liveBench = { lines: [] as string[], done: false, t: 0, rides: 0 });
const r = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d;

/** o = {seconds, react, strike, gpu, turn, at: [metres along the beach from the game's own place], sprint, high, up, r2} */
async function run(config: SurfZoneConfig, o: Any): Promise<void> {
  const gpu = o.gpu !== false;
  const runner = SurfZoneRunner.forWorker({ ...config, compute: gpu ? 'auto' : 'cpu' }, { rider: true, stance: 'regular' } as Any, gpu ? 'warm' : 'spun-up');
  if (gpu) { if (!(await runner.useDevice((s) => GpuBoussinesq.create(s)))) throw new Error('no device'); await runner.spinUp(); }
  runner.setSprayEnabled(false);
  if (gpu && o.prefetch !== false) runner.enableSoloWaterPrefetch();
  const R = runner as Any, water = R.water, lineup = R.rideLineup as Vector3, sim = R.simulation, options = R.rideOptions;
  R.session = undefined; R.board = undefined; // the row rides in its place
  const direction = (config.directionDegrees! * Math.PI) / 180;
  const sample = createWaterSample(), cueSample = createWaterSample(), across = new Vector3(), fwd = new Vector3(), point = new Vector3(), momentum = new Vector3();
  const row = ((o.row ?? (o.at ?? [0]).map((x: number) => ({ x }))) as Any[]).map((spec: Any, i: number) => {
    const x = spec.x ?? 0;
    const session = new RideSession(options) as Any, home = lineup.clone(); home.x += x;
    const me: Any = { i, x, way: spec.way ?? 'sit', from: spec.from ?? 22, sprintAt: spec.sprint ?? 0, side0: spec.side, home, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), side: i % 2 ? -1 : 1, n: 0, phase: 'wait', waited: 0, rows: [], press: 0, steer: 0, hit: 0, handed: 0 };
    me.water = {
      sampleAt: (a: number, b: number, c: number, s: Any) => water.sampleAt(a, b, c, s), surfaceAt: (a: number, b: number) => water.surfaceAt(a, b), setSampleTime: (d: number) => water.setSampleTime(d),
      addReaction: (a: number, b: number, jx: number, jy: number, jz: number) => { me.handed += Math.hypot(jx, jz); if (o.react !== false) water.addReaction(a, b, jx, jy, jz); },
    };
    session.reset(home, 0, me.water);
    return me;
  });
  const finish = (me: Any, end: string, t: number) => {
    out.lines.push(JSON.stringify({ i: me.i, x: me.x, way: me.way, from: me.from, sprint: me.sprintAt, wave: me.wave0 ?? 0, n: ++me.n, side: me.side, end, cause: me.session.rider.separation, popAt: r(me.pop ?? 0), popV: r(me.popV ?? 0, 1), stand: r(me.stand ?? 0), at: r(t), up: me.rows.length ? me.rows[me.rows.length - 1][0] : null, hit: r(me.hit, 1), rows: me.rows }));
    out.rides += 1; Object.assign(me, { phase: 'retry', rows: [], press: 0, steer: 0, side: me.side0 ?? -me.side, stand: 0, pop: 0, hit: 0 });
  };
  // o.more: the water at the board's middle, 0.9 m before it and 0.9 m behind it: height over the hull's point, slope along and across the board (deg), flow along and across (m/s), foam; and the board's own turning and rising.
  const spot = createWaterSample() as Any, at = new Vector3(), side = new Vector3();
  const more = (me: Any, board: Any, _t: number) => {
    side.set(1, 0, 0).applyQuaternion(board.orientation); const hx = fwd.x / Math.hypot(fwd.x, fwd.z), hz = fwd.z / Math.hypot(fwd.x, fwd.z), L: Any[] = [];
    for (const d of [1.2, 0, -0.9]) { at.copy(board.centerOfMass).addScaledVector(fwd, d); me.water.sampleAt(at.x, at.y, at.z, spot);
      L.push([r(spot.surfaceY - at.y, 2), r(Math.atan(spot.slopeX * hx + spot.slopeZ * hz) * DEG, 0), r(Math.atan(spot.slopeX * hz - spot.slopeZ * hx) * DEG, 0), r(spot.flowX * hx + spot.flowZ * hz, 1), r(spot.flowX * hz - spot.flowZ * hx, 1), r(spot.voidFraction ?? 0, 2), r(spot.lensThickness ?? 0, 2), r(spot.breaking ?? 0, 2)]); }
    const lens = sim.roller?.riseAt?.(board.centerOfMass.x, board.centerOfMass.z) ?? null;
    return [L, lens === null ? null : r(lens, 2), r(board.velocity.y, 1), r(board.centerOfMass.z - lineup.z, 1)];
  };
  const ride = (me: Any, t: number) => {
    const { session, gauge } = me, rider = session.rider, board = session.board, w = me.wave; let ph = session.phase as string;
    const req: Any = { paddle: false, popUp: false, steer: 0, retry: false, stance: 'regular' };
    if (me.phase === 'retry') { session.reset(me.home, 0, me.water); gauge.reset(); me.phase = 'wait'; me.waited = t; ph = 'prone'; me.go = undefined; me.seen = false; me.sprinting = false; }
    else if (me.phase === 'wait') {
      const v = Math.hypot(board.velocity.x, board.velocity.z);
      if (ph === 'prone') {
        if (w && w.valid && w.aheadOfCrest > 3 && w.crestSpeed > 2) me.seen = true;
        const closing = w ? w.crestSpeed - w.speedShoreward : 0, toCrest = me.seen && w?.valid && w.aheadOfCrest > 0 && closing > 0.5 ? w.aheadOfCrest / closing : 1e9;
        if (me.way === 'bench') { if (me.go === undefined && trigger === t) { me.go = t; me.wave0 = waveNo; session.reset(me.home, 0, me.water); gauge.reset(); me.seen = false; } req.paddle = me.go !== undefined; if (me.go !== undefined && t - me.go > 20) { me.phase = 'retry'; } }
        else { const go = w && ((w.aheadOfCrest > 2 && w.aheadOfCrest < me.from && w.faceHeight >= (o.high ?? 1.8)) || v > 3.2); req.paddle = !!go; me.wave0 = waveNo; }
        if (me.sprintAt && req.paddle && toCrest <= me.sprintAt) me.sprinting = true; if (me.sprinting && req.paddle) req.sprint = true;
        const today = rider.popUpCue || (w !== undefined && inTakeOffWindow(w));
        const cue = today && (config.cueLater !== 'on' || playerCue(today, speedThroughWater(board, me.water, cueSample), true));
        if (cue && me.seen) { req.popUp = true; req.paddle = true; me.phase = 'pop'; me.pop = t; me.popV = v; } else if (t - me.waited > 120) me.phase = 'retry';
      } else if (ph === 'fallen') me.phase = 'retry';
    } else if (me.phase === 'pop') {
      if (ph === 'standing') { me.phase = 'up'; me.stand = t; } else if (ph === 'fallen') finish(me, 'pop-up', t); else if (ph === 'prone' && t - me.pop > 3) finish(me, 'lay back', t);
    }
    if (me.phase === 'up') {
      const u = t - me.stand, till = 1 + (o.turn ?? 1);
      me.press = Math.max(0, Math.min(1, me.press + (u >= (o.r2 ?? 0.2) && u < till ? 1 : -1) / 12)); me.steer = Math.max(0, Math.min(1, me.steer + (u >= 1 && u < till ? 1 : -1) / 12));
      if (me.press > 0) req.compress = me.press; if (me.steer > 0) req.steer = me.steer * me.side;
      across.set(1, 0, 0).applyQuaternion(board.orientation); fwd.set(0, 0, 1).applyQuaternion(board.orientation);
      const lip = me.lip ?? 0; me.hit += lip;
      me.rows.push([r(u, 3), r(rider.bank.angle * DEG, 1), r(Math.asin(Math.max(-1, Math.min(1, across.y))) * DEG, 1), r(rider.balanceReserve), r(speedThroughWater(board, me.water, sample), 1), r(Math.atan2(fwd.x, fwd.z) * DEG, 0), w ? r(w.aheadOfCrest, 1) : null, r(lip, 1), r(me.handed, 1), r(Math.asin(Math.max(-1, Math.min(1, fwd.y))) * DEG, 1), r(board.position.x - lineup.x, 1), ...(o.more ? more(me, board, t) : [])]);
      if (ph === 'fallen') finish(me, 'fell', t); else if (u > (o.up ?? 8)) finish(me, 'still up', t);
    }
    me.handed = 0;
    water.withSurfaceNodeCache(() => session.step(STEP, me.water, req));
    if (o.strike !== false) {
      const v0x = rider.velocity.x, v0y = rider.velocity.y, v0z = rider.velocity.z;
      session.strike(sim.lip); me.lip = rider.attached ? Math.hypot(rider.velocity.x - v0x, rider.velocity.y - v0y, rider.velocity.z - v0z) * rider.mass : 0;
    }
    session.holdInside(R.bounds, STEP);
    const body = rider.attached ? board : undefined;
    const p = body ? body.centerOfMass : session.surfer.centerOfMass(point), vel = body ? body.velocity : session.surfer.linearMomentum(momentum).divideScalar(session.surfer.mass);
    me.wave = water.withSurfaceNodeCache(() => gauge.update(water, p, vel, STEP, 0));
  };
  // The row rides where the game's own surfer does: after the water has moved and before the next step is sent off.
  let now = 0; const after = R.afterWater.bind(R); R.afterWater = (step: number, input: Any) => { after(step, input); look(now); for (const me of row) ride(me, now); };
  const history: number[] = [], span = Math.round((0.5 * config.peakPeriod!) / STEP), minRise = 0.3 * config.significantHeight!;
  let trigger = -1, waveNo = 0, last = -1e9;
  const look = (t: number) => { history.push(water.surfaceAt(lineup.x, lineup.z - 36)); if (history.length > span) history.shift(); const n = history.length;
    if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= minRise && t - last > 0.4 * config.peakPeriod!) { last = trigger = t; waveNo += 1; } };
  const steps = Math.round(o.seconds / STEP);
  for (let k = 0; k < steps; k += 1) {
    const t = k * STEP;
    now = t; await runner.advanceAsync(1);
    out.t = t; if (k % 600 === 0) (document.getElementById('log')!.textContent = `${r(t, 0)} s, ${out.rides} rides`);
  }
  out.done = true; out.device = !!runner.simulation.device; runner.simulation.device?.dispose();
}
(window as Any).startLiveBench = (config: SurfZoneConfig, o: Any) => { run(config, o).catch((e: unknown) => { out.error = e instanceof Error ? `${e.message}\n${e.stack}` : String(e); out.done = true; }); return 'started'; };
out.loaded = true;
