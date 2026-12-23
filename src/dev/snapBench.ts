/** Dev only (scratch): the steep Snap tried on the game's own sea, without the drawing. Rows of surfers paddle in from the bench's place on every wave, climb, turn back on the steep face, and each turn goes on as one copy per button timing. The switches come from the page's own address. */
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { RideSession } from '../physics/RideSession';
import { createWaterSample } from '../physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../physics/takeOffCue';
import { WaveFrameGauge } from '../physics/waveFrame';
import { GpuBoussinesq } from '../wave/gpu/GpuBoussinesq';
import { SurfZoneRunner } from '../wave/SurfZoneRunner';
import { foamFelt } from '../wave/testWave';
import { forkOf } from '../../docs/research/stability/recorded-sea/fork';
import { headingOf, SnapDrive, type SnapMeet, type SnapPlan, type SnapTap } from './snapDrive';

type Any = any;
const DEG = 180 / Math.PI, STEP = 1 / 60;
const out: Any = ((window as Any).snapBench = { lines: [] as string[], done: false, t: 0, riders: 0 });
const r = (x: number, d = 2) => (Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : null);

/** o = {seed, gpu, react, live, strike, waves: last wave, only: [waves], xs: [m], faces: ['catch','coil','plain'], plans: SnapPlan[], taps: SnapTap[], after: s after the turn back, wait: s standing without the steep face} */
async function run(o: Any): Promise<void> {
  const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  const gpu = o.gpu !== false, config = { ...surfZoneConfigFor(settings, o.seed, true), compute: gpu ? 'auto' : 'cpu' } as Any;
  out.config = { seed: config.seed, spreading: config.spreading, hs: config.significantHeight, tp: config.peakPeriod, components: config.componentCount, waterPicture: config.waterPicture, snapFace: config.snapFace, flowW: config.flowW, pocket: config.canyonPocket, line: config.canyonLine };
  const runner = SurfZoneRunner.forWorker(config, { rider: true, stance: 'regular' } as Any, gpu ? 'warm' : 'spun-up');
  if (gpu) { if (!(await runner.useDevice((s) => GpuBoussinesq.create(s)))) throw new Error('no device'); await runner.spinUp(); }
  runner.setSprayEnabled(false);
  if (gpu) runner.enableSoloWaterPrefetch();
  const R = runner as Any, water = R.water, lineup = R.rideLineup.clone() as Vector3, sim = R.simulation, solver = sim.solver, options = R.rideOptions;
  if (!options || options.waterPicture !== config.waterPicture || options.leanIn !== config.leanIn) throw new Error('the surfer has no settings of the game');
  out.options = JSON.parse(JSON.stringify(options));
  R.session = undefined; R.board = undefined;
  const direction = (config.directionDegrees * Math.PI) / 180, CUE = config.cueLater === 'on';
  const cueSample = createWaterSample(), at = createWaterSample();
  const field = {
    sampleAt: (a: number, b: number, c: number, s: Any) => water.sampleAt(a, b, c, s), surfaceAt: (a: number, b: number) => water.surfaceAt(a, b), setSampleTime: (d: number) => water.setSampleTime(d),
    addReaction: (a: number, b: number, x: number, y: number, z: number) => { if (o.react) water.addReaction(a, b, x, y, z); },
  } as Any;
  const shared = (s: Any) => [field, water, R, sim, solver, config, options, s.board.shape];
  const roll = (b: Any) => { const q = b.orientation, x = 1 - 2 * (q.y * q.y + q.z * q.z), y = 2 * (q.x * q.y + q.w * q.z), z = 2 * (q.x * q.z - q.w * q.y); return Math.atan2(y, Math.hypot(x, z)); };
  const face = (s: Any) => { const p = s.board.centerOfMass; water.setSampleTime(0); const w = water.sampleAt(p.x, p.y, p.z, at) as Any; return { y: w.surfaceY as number, valid: w.wet && !w.outsideDomain, zdeg: Math.atan(-w.slopeZ) * DEG, slope: Math.atan(Math.hypot(w.slopeX, w.slopeZ)) * DEG, foam: w.voidFraction ?? 0, white: w.breaking ?? 0, fx: w.flowX as number, fz: w.flowZ as number }; };
  // What the falling lip hits with, as `SurfZoneRunner.afterWater` picks it.
  const falling = !foamFelt(config) ? undefined : sim.poolWave ? () => sim.poolWave.curtain : !R.contactQueries ? () => sim.lip : () => sim.crash?.thrown;
  out.lip = !foamFelt(config) ? 'none' : sim.poolWave ? 'curtain' : !R.contactQueries ? 'lip' : sim.crash?.thrown ? 'thrown' : 'contact only';
  /** Nothing of `snapFace` acts before the button, so a copy made at the turn back can go on with less of it than its parent had. */
  const setFace = (session: Any, face: string | undefined) => {
    if (!face) return;
    const rd = session.rider;
    if (!rd.snapCatch || !rd.snapCoil || rd.waterBalance.snapFace !== 'keep') throw new Error('copies come from a surfer with the whole help');
    if (face !== 'catch') rd.snapCatch = undefined;
    if (face !== 'catch' && face !== 'coil') rd.snapCoil = undefined;
    if (face === 'plain') rd.waterBalance.snapFace = undefined;
  };
  let riders: Any[] = [];
  const copyOf = (me: Any, more: Any) => {
    const session = forkOf(me.session, shared(me.session)), gauge = forkOf(me.gauge, shared(me.session)), old = me.drive as SnapDrive | undefined;
    const drive = new SnapDrive(more.plan ?? old!.plan, more.tap);
    if (old) Object.assign(drive, { mode: old.mode, h: old.h, rate: old.rate, released: old.released, k: old.k, seen: old.seen.slice() });
    if (session.rider.waterBalance) session.rider.waterBalance.charge = drive.plan.charge;
    return { ...me, session, gauge, drive, rows: [], ...more };
  };
  const say = (me: Any, end: string, t: number) => {
    out.lines.push(JSON.stringify({ kind: me.tap ? 'snap' : 'approach', wave: me.wave, x: me.x, crossed: me.crossed ?? null, met: me.met ?? null, strike: me.strike, face: me.face, plan: me.plan ? { ...me.plan } : null, tap: me.tap ?? null, end, cause: me.session.rider.separation ?? null, placed: r(me.placed, 4), pop: r(me.pop ?? Number.NaN), stand: r(me.stand ?? Number.NaN, 4), t: r(t, 4), up: me.stand === undefined ? null : r(t - me.stand, 3), released: me.drive ? r(me.drive.released, 3) : null, site: me.site ?? null, rows: me.rows, ...(me.tap || !me.climb ? {} : { climb: me.climb.filter((_: unknown, n: number) => n % 6 === 0 || n > me.climb.length - 4) }) }));
    me.done = true;
  };
  const look = (me: Any): Any[] => {
    const { session } = me, rd = session.rider, b = session.board, v = rd.velocity, f = face(session);
    return [r(headingOf(b) * DEG, 2), r(Math.atan2(v.x, v.z) * DEG, 2), r(Math.hypot(v.x, v.z), 2), r(rd.balanceReserve ?? 0, 3), r(rd.bank.angle * DEG, 1), r(f.slope, 1), me.frame?.valid ? r(me.frame.aheadOfCrest, 2) : null, me.last?.steer ?? 0, me.last?.compress ?? 0, me.last?.snap ?? 0, rd.snapping ? 1 : 0, r(rd.waterBalance?.share ?? 0, 2), r((rd.waterBalance?.waterTilt ?? 0) * DEG, 1), r(me.hit ?? 0, 2), r((rd.waterBalance?.pressPlace ?? 0), 3), r((rd.waterBalance?.pressPush ?? 0), 2), r(roll(b) * DEG, 1), r(b.velocity.y, 2), r(b.centerOfMass.y - f.y, 2), r(f.foam, 2), r(f.white, 2), r(f.fx, 1), r(f.fz, 1), r((rd.handLoad?.[0] ?? 0) + (rd.handLoad?.[1] ?? 0), 0), r(rd.handMoment.dot(rd.rollAxis), 0)];
  };
  const step = (me: Any, t: number): void => {
    const { session, gauge } = me, { board, rider } = session;
    const frame = gauge.update(field, board.centerOfMass, board.velocity, STEP, 55); me.frame = frame;
    const prone = session.phase === 'prone', standing = session.phase === 'standing';
    const req: Any = { paddle: false, sprint: false, popUp: false, steer: 0 };
    if (me.stand === undefined) {
      if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) me.seen = true;
      const closing = frame.crestSpeed - frame.speedShoreward, to = me.seen && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Infinity;
      const today = prone && (rider.popUpCue || inTakeOffWindow(frame)), cue = prone && playerCue(today, today && CUE ? speedThroughWater(board, field, cueSample) : 0, CUE);
      let pop = false;
      if (prone && me.pop === undefined && me.seen) { if (to <= 2) me.sprinting = true; if (cue) { pop = true; me.pop = t; } }
      req.paddle = prone && !pop && me.pop === undefined; req.sprint = prone && me.sprinting === true && !pop; req.popUp = pop;
    } else if (standing) {
      const since = t - me.stand, was = me.drive.mode, d = me.drive.next(since, board, frame, () => face(session));
      if (d.crouch > 0) req.crouch = d.crouch;
      if (was < 4 && me.drive.mode >= 4) { const p = board.centerOfMass, f = face(session); me.site = { t: r(t, 4), tick: Math.round((t - me.placed) / STEP), since: r(since, 3), x: r(p.x, 3), z: r(p.z, 3), slope: r(f.slope, 3), heading: r(me.drive.h * DEG, 2), speed: r(Math.hypot(rider.velocity.x, rider.velocity.z), 3), reserve: r(rider.balanceReserve, 3), ahead: r(frame.aheadOfCrest, 2), lean: r(rider.bank.angle * DEG, 1) }; }
      req.steer = d.steer; if (d.compress > 0) req.compress = d.compress; if (d.snap > 0) req.snap = d.snap; me.last = d;
      if (!me.trimmed && speedThroughWater(board, field, cueSample) >= 4.4) me.trimmed = true;
      if (!me.trimmed) req.trim = 1;
      else if (me.plan?.trim && me.drive.mode === 1) req.trim = me.plan.trim;
    }
    session.step(STEP, field, req);
    if (me.strike) { const lip = falling?.(), vx = rider.velocity.x, vy = rider.velocity.y, vz = rider.velocity.z; if (lip) session.strike(lip); me.hit = (me.hit ?? 0) + Math.hypot(rider.velocity.x - vx, rider.velocity.y - vy, rider.velocity.z - vz); }
    session.holdInside(R.bounds, STEP);
    if (me.stand === undefined && session.phase === 'standing') me.stand = t;
  };
  const history: number[] = [], span = Math.round((0.5 * config.peakPeriod) / STEP), minRise = 0.3 * config.significantHeight;
  let waves = 0, lastAt = -1e9;
  const after = R.afterWater.bind(R);
  R.afterWater = (n: number, input: Any) => {
    after(n, input);
    const t = solver.time as number;
    if (waves < o.waves) {
      history.push(water.surfaceAt(lineup.x, lineup.z - 36)); if (history.length > span) history.shift(); const k = history.length;
      if (k >= 3 && history[k - 2] > history[k - 3] && history[k - 2] >= history[k - 1] && history[k - 2] - Math.min(...history) >= minRise && t - lastAt > 0.4 * config.peakPeriod) {
        lastAt = t; waves += 1;
        if (!o.only || o.only.includes(waves)) for (const x of o.xs as number[]) for (const strike of (o.strikes ?? [true]) as boolean[]) for (const name of o.faces as string[]) {
          const how = (o.variants?.[name] ?? {}) as Any, session = new RideSession({ ...options, snapFace: name === 'plain' || o.variants?.[name] ? undefined : name, ...(how.options ?? {}) } as Any);
          if (how.sole) (session.rider as Any).soleHalf = how.sole;
          if (how.hand) (session.rider as Any).handArm = how.hand;
          if (how.low) (session.rider as Any).stayLow = how.low;
          if (how.press) (session.rider as Any).waterBalance.pressRule = how.press;
          if (how.most) (session.rider as Any).waterBalance.leanMost = how.most;
          session.place({ x: lineup.x + x, z: lineup.z, heading: 0, speed: 0, phase: 'prone' }, field);
          riders.push({ wave: waves, x, strike, face: name, placed: t, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), rows: [] });
        }
      }
    }
    for (const me of riders.slice()) {
      if (o.slopes && me.plan && !me.tap) {
        // The heading as the drive will find it this step, before the climb takes the step itself.
        const { board } = me.session, look0 = forkOf(me.gauge, shared(me.session)).update(field, board.centerOfMass, board.velocity, STEP, 55), now = face(me.session), aoc = look0.valid ? look0.aheadOfCrest : Number.NaN;
        const h = me.plan.dir * Math.atan2(Math.sin(headingOf(board) - Math.atan2(look0.directionX, look0.directionZ)), Math.cos(headingOf(board) - Math.atan2(look0.directionX, look0.directionZ)));
        if ((me.drive.mode === 1 || me.drive.mode === 3) && aoc >= 0 && h * DEG >= 45 && now.valid && now.zdeg > 0) for (const slope of o.slopes as number[]) {
          if (now.slope < slope || me.crossed?.includes(slope)) continue;
          me.crossed = [...(me.crossed ?? []), slope];
          for (const tap of o.taps as SnapTap[]) {
            const c = copyOf(me, { tap, plan: { ...me.plan, slope } }); setFace(c.session, tap.face); step(c, t);
            if (!c.session.rider.attached || c.session.phase !== 'standing') say(c, 'fell', t); else { c.rows.push(look(c)); riders.push(c); }
          }
        }
      }
      step(me, t);
      const { session } = me;
      // (After the step: a copy takes its own first step on the next.) The wave catches the surfer up again: flat water under the board after the first turn, then the face. One copy for each thing a player may do then.
      if (o.meet && me.plan && !me.tap && !me.plan.meet && me.drive.mode === 3 && session.rider.attached && session.phase === 'standing') {
        const now = face(me.session).slope;
        if (now < 4) me.flat = true;
        for (const at of o.meetAt as number[]) if (me.flat && now >= at && !me.caught?.includes(at)) {
          me.caught = [...(me.caught ?? []), at];
          for (const meet of o.meet as SnapMeet[]) riders.push(copyOf(me, { plan: { ...me.plan, meet }, met: { at, t: r(t - me.stand, 2) }, wait: t - me.stand + (o.meetFor ?? 3) }));
        }
      }
      if (!me.plan) {
        // `live`: every surfer pushes the water (`react`), so nobody is copied: one arm to a run, and all the surfers of one wave turn the same way (the plans go round by the wave).
        if (me.stand !== undefined) { for (const plan of (o.live ? [o.plans[me.wave % o.plans.length]] : o.plans) as SnapPlan[]) riders.push(copyOf(me, { plan })); me.done = true; }
        else if (session.phase === 'fallen' || !session.rider.attached) say(me, 'fell in the pop-up', t);
        else if (t - me.placed > 20) say(me, 'never stood', t);
        continue;
      }
      if (!me.tap) {
        const u = t - me.stand; if (session.rider.attached) me.climb = [...(me.climb ?? []), look(me)];
        if (!session.rider.attached || session.phase !== 'standing') say(me, 'fell', t);
        else if (me.drive.mode >= 4) { for (const tap of o.taps as SnapTap[]) { const c = copyOf(me, { tap }); setFace(c.session, tap.face); c.rows.push(look(c)); riders.push(c); } say(me, 'turned back', t); }
        else if (u >= (me.wait ?? o.wait ?? 9)) say(me, 'no steep face', t);
        continue;
      }
      if (!session.rider.attached || session.phase !== 'standing') say(me, 'fell', t);
      else { me.rows.push(look(me)); if (me.rows.length > (o.after ?? 5.1) * 60) say(me, 'up', t); }
    }
    riders = riders.filter((me) => !me.done); out.riders = riders.length;
  };
  let k = 0;
  const wall = performance.now();
  while (waves < o.waves || riders.length > 0) {
    if (gpu) await runner.advanceAsync(1); else { runner.advance(1); if (k % 20 === 0) await new Promise((next) => setTimeout(next, 0)); }
    out.t = solver.time; k += 1; out.waves = waves; out.pace = r((k * STEP) / ((performance.now() - wall) / 1000), 2);
    if (solver.time > (o.until ?? 1e9)) break;
  }
  for (const me of riders) say(me, 'cut off', solver.time);
  out.done = true; out.device = !!sim.device; sim.device?.dispose();
}
(window as Any).startSnapBench = (o: Any) => { run(o).catch((e: unknown) => { out.error = e instanceof Error ? `${e.message}\n${e.stack}` : String(e); out.done = true; }); return 'started'; };
out.loaded = true;
