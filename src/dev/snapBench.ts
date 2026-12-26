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

/** o = {seed, gpu, react, live, strike, waves: last wave, only: [waves], xs: [m], zs: [m toward the beach from the usual place], edge: true for how far the white water is along the wave at the stand, faces: ['catch','coil','plain'], plans: SnapPlan[], taps: SnapTap[], after: s after the turn back, wait: s standing without the steep face} */
async function run(o: Any): Promise<void> {
  const settings = physicalSettingsFor('canyon', { swell: o.swell ?? 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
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
    out.lines.push(JSON.stringify({ kind: me.tap ? 'snap' : 'approach', wave: me.wave, ...(me.dz !== undefined ? { dz: me.dz } : {}), ...(me.edge ? { edge: me.edge } : {}), ...(me.edges ? { edges: me.edges } : {}), ...(me.waves ? { waves: me.waves } : {}), ...(me.turn ? { turn: me.turn } : {}), x: me.x, crossed: me.crossed ?? null, met: me.met ?? null, strike: me.strike, face: me.face, plan: me.plan ? { ...me.plan } : null, tap: me.tap ?? null, end, cause: me.session.rider.separation ?? null, placed: r(me.placed, 4), pop: r(me.pop ?? Number.NaN), stand: r(me.stand ?? Number.NaN, 4), t: r(t, 4), up: me.stand === undefined ? null : r(t - me.stand, 3), released: me.drive ? r(me.drive.released, 3) : null, ...(me.drive?.marks?.length ? { marks: me.drive.marks } : {}), site: me.site ?? null, rows: me.rows, ...(me.tap || !me.climb ? {} : { climb: me.climb.filter((_: unknown, n: number) => n % 6 === 0 || n > me.climb.length - 4) }) }));
    me.done = true;
  };
  // `mind: true`: what the balance has and sends on this tick, in its own signs (+ is a lean to the surfer's left): deg, deg/s and N·m.
  const mindOf = (rd: Any): Any[] => {
    const B = rd.waterBalance, W = B?.water; if (!W) return [];
    const p = W.predicted, d = (x: number) => r(x * DEG, 1);
    return [d(-rd.leanAsked), d(-rd.twistAsked), d(B.sent[0]), r(B.sent[1], 1), d(B.raw[0]), r(B.raw[1], 1), d(W.raw[0]), r(W.raw[1], 1), d(W.aim.x[0]), d(W.aim.x[2]), d(W.aim.u[0]), r(W.aim.u[1], 1), d(W.tilt),
      d(p[0]), d(p[1]), d(p[2]), d(p[3]), d(p[4]), d(p[5]), d(p[6]), d(p[7]), d(p[8]), r(p[9], 1), d(-rd.ankleRest), d(rd.ankleRoom), d(rd.ankleBite), r(rd.yawDepth, 3), W.at ? d(W.at[2]) : null, W.at ? d(W.at[0]) : null, d(-rd.bank.angle), r(-rd.ankleTorque, 0), r(-rd.swingTorque, 0), r(-rd.twistBody.active, 1), r(rd.legLoad / (rd.mass * 9.81), 2), d(-rd.squareNow)];
  };
  const look = (me: Any): Any[] => {
    const { session } = me, rd = session.rider, b = session.board, v = rd.velocity, f = face(session);
    return [r(headingOf(b) * DEG, 2), r(Math.atan2(v.x, v.z) * DEG, 2), r(Math.hypot(v.x, v.z), 2), r(rd.balanceReserve ?? 0, 3), r(rd.bank.angle * DEG, 1), r(f.slope, 1), me.frame?.valid ? r(me.frame.aheadOfCrest, 2) : null, me.last?.steer ?? 0, me.last?.compress ?? 0, me.last?.snap ?? 0, rd.snapping ? 1 : 0, r(rd.waterBalance?.share ?? 0, 2), r((rd.waterBalance?.waterTilt ?? 0) * DEG, 1), r(me.hit ?? 0, 2), r((rd.waterBalance?.pressPlace ?? 0), 3), r((rd.waterBalance?.pressPush ?? 0), 2), r(roll(b) * DEG, 1), r(b.velocity.y, 2), r(b.centerOfMass.y - f.y, 2), r(f.foam, 2), r(f.white, 2), r(f.fx, 1), r(f.fz, 1), r((rd.handLoad?.[0] ?? 0) + (rd.handLoad?.[1] ?? 0), 0), r(rd.handMoment ? rd.handMoment.dot(rd.rollAxis) : 0, 0), ...(o.mind ? [mindOf(rd)] : [])];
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
      // A surfer who waits for the white water looks fifteen times a second.
      const since = t - me.stand, was = me.drive.mode, near = me.plan?.foam as number | undefined;
      if (near !== undefined && was === 0 && (me.look = ((me.look ?? -1) + 1) % 4) === 0) me.off = whiteOff(me, -me.plan.dir, near + 1);
      const d = me.drive.next(since, board, frame, () => face(session), near === undefined ? undefined : () => me.off ?? Infinity);
      if (near !== undefined && was === 0 && me.drive.mode === 1) me.turn = { since: r(since, 2), ahead: frame.valid ? r(frame.aheadOfCrest, 1) : null, speed: r(Math.hypot(rider.velocity.x, rider.velocity.z), 1), off: me.off, x: r(board.centerOfMass.x, 1), z: r(board.centerOfMass.z, 1) };
      if (d.crouch > 0) req.crouch = d.crouch;
      if (was < 4 && me.drive.mode >= 4) { const p = board.centerOfMass, f = face(session); me.site = { t: r(t, 4), tick: Math.round((t - me.placed) / STEP), since: r(since, 3), x: r(p.x, 3), z: r(p.z, 3), slope: r(f.slope, 3), heading: r(me.drive.h * DEG, 2), speed: r(Math.hypot(rider.velocity.x, rider.velocity.z), 3), reserve: r(rider.balanceReserve, 3), ahead: r(frame.aheadOfCrest, 2), lean: r(rider.bank.angle * DEG, 1) }; }
      req.steer = d.steer; if (d.compress > 0) req.compress = d.compress; if (d.snap > 0) req.snap = d.snap; me.last = d;
      if (!me.trimmed && speedThroughWater(board, field, cueSample) >= 4.4) me.trimmed = true;
      if (!me.trimmed) req.trim = 1;
      else if (me.plan?.trim && me.drive.mode === 1) req.trim = me.plan.trim;
    }
    // `fore`: on a slow board with the stick centred the weight goes `shift` m toward the nose (all of it at `full` m/s through the water and under, none from `none`), eased in `ease` s. With `stick` it is the right stick that does it, `shift` of its way.
    if (me.fore && standing) {
      const F = me.fore, v = speedThroughWater(board, field, cueSample), slow = F.none > 1e6 ? 1 : Math.max(0, Math.min(1, (F.none - v) / (F.none - F.full))), free = Math.max(0, 1 - Math.abs(req.steer ?? 0) / 0.3);
      const want = t - me.stand < (F.from ?? 1.2) ? 0 : F.shift * slow * free;
      me.at = (me.at ?? 0) + (want - (me.at ?? 0)) * (1 - Math.exp(-STEP / (F.ease ?? 0.2))); if (F.stick) req.trim = me.at; else rider.copShift = me.at;
    }
    session.step(STEP, field, req);
    if (me.strike) { const lip = falling?.(), vx = rider.velocity.x, vy = rider.velocity.y, vz = rider.velocity.z; if (lip) session.strike(lip); me.hit = (me.hit ?? 0) + Math.hypot(rider.velocity.x - vx, rider.velocity.y - vy, rider.velocity.z - vz); }
    session.holdInside(R.bounds, STEP);
    if (me.stand === undefined && session.phase === 'standing') { me.stand = t; if (o.edge) me.edge = [whiteOff(me, -1), whiteOff(me, 1)]; }
  };
  // `zs`: the places where the surfers wait, m toward the beach from the usual one. Each has its own look-out 36 m behind it and counts its own waves.
  const posts = ((o.zs ?? [0]) as number[]).map((dz) => ({ dz, history: [] as number[], waves: 0, lastAt: -1e9 })), span = Math.round((0.5 * config.peakPeriod) / STEP), minRise = 0.3 * config.significantHeight;
  let waves = 0;
  /** How far along the wave the nearest white water is, m to the side of -x or of +x, `most` at most: looked for from the crest to 5 m in front of it. */
  const whiteOff = (me: Any, side: number, most = 60): number => {
    const p = me.session.board.centerOfMass, crest = p.z - (me.frame?.valid ? me.frame.aheadOfCrest : 4);
    const white = (x: number) => { for (let d = 0; d <= 5; d += 1) { water.setSampleTime(0); const w = water.sampleAt(x, water.surfaceAt(x, crest + d) - 0.05, crest + d, at) as Any; if (w.wet && !w.outsideDomain && (w.breaking ?? 0) > 0.3) return true; } return false; };
    for (let d = 0; d <= most; d += 1) if (white(p.x + side * d)) return d;
    return most + 1;
  };
  /** What the wave still has where the surfer is: the steepest slope toward the beach from 2 m behind the crest to 14 m in front of it, deg, how far in front of the crest that is, m, and the crest's height over the lowest water in front of it, m. */
  const waveAt = (me: Any): number[] => {
    const p = me.session.board.centerOfMass, crest = p.z - (me.frame?.valid ? me.frame.aheadOfCrest : 4), y: number[] = [];
    water.setSampleTime(0); for (let d = -2; d <= 14.01; d += 0.5) y.push(water.surfaceAt(p.x, crest + d));
    let most = 0, at0 = 0; for (let i = 2; i < y.length; i += 1) { const s = (y[i - 2] - y[i]) / 1; if (s > most) { most = s; at0 = -2 + (i - 1) * 0.5; } }
    return [r(Math.atan(most) * DEG, 1)!, at0, r(Math.max(...y.slice(0, 9)) - Math.min(...y.slice(4)), 2)!];
  };
  const after = R.afterWater.bind(R);
  R.afterWater = (n: number, input: Any) => {
    after(n, input);
    const t = solver.time as number;
    for (const post of posts) if (post.waves < o.waves) {
      const { dz, history } = post;
      history.push(water.surfaceAt(lineup.x, lineup.z + dz - 36)); if (history.length > span) history.shift(); const k = history.length;
      if (k >= 3 && history[k - 2] > history[k - 3] && history[k - 2] >= history[k - 1] && history[k - 2] - Math.min(...history) >= minRise && t - post.lastAt > 0.4 * config.peakPeriod) {
        post.lastAt = t; post.waves += 1;
        if (!o.only || o.only.includes(post.waves)) for (const x of o.xs as number[]) for (const strike of (o.strikes ?? [true]) as boolean[]) for (const name of o.faces as string[]) {
          const how = (o.variants?.[name] ?? {}) as Any, session = new RideSession({ ...options, snapFace: name === 'plain' || o.variants?.[name] ? undefined : name, ...(how.options ?? {}) } as Any);
          if (how.sole) (session.rider as Any).soleHalf = how.sole;
          if (how.hand) (session.rider as Any).handArm = how.hand;
          if (how.low) (session.rider as Any).stayLow = how.low;
          if (how.turnLegs) (session.rider as Any).turnLegs = how.turnLegs;
          if (how.square) (session.rider as Any).squareTo = how.square;
          if (how.up) (session.rider as Any).upFree = how.up;
          if (how.press) (session.rider as Any).waterBalance.pressRule = how.press;
          if (how.most) (session.rider as Any).waterBalance.leanMost = how.most;
          session.place({ x: lineup.x + x, z: lineup.z + dz, heading: 0, speed: 0, phase: 'prone' }, field);
          riders.push({ wave: post.waves, ...(o.zs ? { dz } : {}), ...(how.fore ? { fore: how.fore } : {}), x, strike, face: name, placed: t, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), rows: [] });
        }
      }
    }
    waves = Math.min(...posts.map((post) => post.waves));
    // `beam`: what the stick could do at its best. From `from` s after the stand on, every `every` s, each surfer goes on as one copy for each of `moves` (+ toward +x), and the `keep` best of a
    // start are kept: by their energy, the best of each way the nose may point first. The longest ride of each start is written down, with its stick by the clock.
    if (o.beam) {
      const B = o.beam as Any, groups = new Map<Any, Any[]>();
      for (const me of riders) if (me.nest && !me.done) groups.set(me.nest, [...(groups.get(me.nest) ?? []), me]);
      for (const G of groups.values()) {
        const since = t - G[0].stand, n = Math.round((since - B.from) / STEP);
        if (n < 0 || n % Math.round(B.every / STEP) !== 0 || since > B.until - 0.5) continue;
        const worth = (me: Any): number => {
          const { board, rider } = me.session, v = rider.velocity, ahead = me.frame?.valid ? me.frame.aheadOfCrest : -9;
          return (v.x * v.x + v.y * v.y + v.z * v.z) / 2 + 9.81 * board.centerOfMass.y - (ahead < 1 ? 40 : ahead > (B.near ?? 6.5) ? (B.metre ?? 6) * (ahead - (B.near ?? 6.5)) : 0) - (rider.balanceReserve < 0.15 ? 15 : 0);
        };
        const bin = (me: Any) => Math.floor((Math.max(-89, Math.min(89, headingOf(me.session.board) * DEG)) + 90) / 30);
        const L = G.map((me) => ({ me, w: worth(me), b: bin(me) })).sort((a, b) => b.w - a.w), best = new Set<Any>();
        for (let b = 0; b < 6; b += 1) { const q = L.find((z) => z.b === b); if (q) best.add(q); }
        const count = (b: number) => [...best].filter((z) => z.b === b).length;
        for (const q of L) if (best.size < B.keep && !best.has(q) && count(q.b) < Math.ceil(B.keep / 3)) best.add(q);
        const keep = [...best].sort((a, b) => b.w - a.w).slice(0, B.keep);
        for (const q of L) if (!keep.includes(q)) q.me.done = true;
        for (const { me } of keep) (B.moves as number[]).forEach((move, i) => {
          const sticks = [...me.plan.sticks], last = sticks.length ? sticks[sticks.length - 1][1] : 0; if (move !== last) sticks.push([r(since, 4), move]);
          const plan = { ...me.plan, sticks };
          if (i === B.moves.length - 1) { me.plan = plan; me.drive.plan = plan; } else riders.push({ ...copyOf(me, { plan }), climb: me.climb?.slice(), nest: me.nest });
        });
      }
      riders = riders.filter((me) => !me.done);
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
        if (me.stand !== undefined) { for (const plan of (o.live ? [o.plans[me.wave % o.plans.length]] : o.plans) as SnapPlan[]) riders.push(copyOf(me, { plan, ...(o.beam ? { nest: {} } : {}) })); me.done = true; }
        else if (session.phase === 'fallen' || !session.rider.attached) say(me, 'fell in the pop-up', t);
        else if (t - me.placed > 20) say(me, 'never stood', t);
        continue;
      }
      if (!me.tap) {
        const u = t - me.stand; if (session.rider.attached) me.climb = [...(me.climb ?? []), look(me)];
        // `edge: 'ride'`: how far the white water is on either side, twice a second.
        if (o.edge === 'ride' && Math.round(u / STEP) % 30 === 0) me.edges = [...(me.edges ?? []), [r(u, 1), whiteOff(me, -1, 30), whiteOff(me, 1, 30)]];
        if (me.nest) {
          const fell = !session.rider.attached || session.phase !== 'standing', nest = me.nest;
          if (!fell && u < o.beam.until) continue;
          me.done = true;
          const pace = me.climb.reduce((a: number, q: Any[]) => a + q[2], 0) / me.climb.length;
          if (!nest.best || u > nest.best.u + 1e-9 || (Math.abs(u - nest.best.u) < 1e-9 && pace > nest.best.pace)) nest.best = { me, u, pace, fell };
          if (!riders.some((q) => q.nest === nest && !q.done)) { say(nest.best.me, nest.best.fell ? 'fell' : 'up', nest.best.me.stand + nest.best.u); }
          continue;
        }
        if (o.wave && Math.round(u / STEP) % 30 === 0) me.waves = [...(me.waves ?? []), [r(u, 1), ...waveAt(me)]];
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
