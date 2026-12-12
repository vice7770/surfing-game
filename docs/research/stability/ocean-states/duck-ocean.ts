/**
 * 3.9k part 4, H3 (`docs/research/stability/ocean-states/REGISTRATION.md`): a copy of `scripts/duck-dive-report.ts`
 * with one opt-in flag, `--ocean '<extra>'`. Without it the copy runs exactly as the report (control C4). With it:
 * - the sea is Canyon B, Big, built through the game's `surfZoneConfigFor` with `location.search` set to his rider's
 *   address plus `<extra>` (the water's switches with it), and the paddlers are `RideSession`s of his rider (`RIDER_KEYS`);
 * - each paddler's dive is read (the nose's and tail's depth, the pitch 0.3 s into the press, the roll and its rate's
 *   sign flips, how the dive ended, the join's speed, the breath), and a paddler that comes off swims back (the `both`
 *   script: the stroke steered to the board and the reel held), timed from the knock-off to lying on the board for up to
 *   20 s, after its setback is taken (its setback inputs are the report's, replayed on still water as before);
 * - an idle rider lies at the ride's lineup (organic's place, nose to the beach) 20 s with no input, a new one every
 *   20 s of sea, apart from the episodes (D5);
 * - `--rows <path>` writes the dive and idle rows (JSON lines).
 *
 * Duck-dive report (the wipeout spec, Part A): prone paddlers heading out through
 * the inside of a spot's physical surf zone meet its broken waves, side by side
 * along the shore, one per way of meeting them: staying on top, or a 1.5 s
 * duck-dive started when the broken water is 2.5 m away (about 1–2 body lengths,
 * on time), 9 m away (early) or 0.3 m away (late); and on time and on top again
 * 15 m further inside (shallower). Each paddler is a ghost: it feels the water
 * and the lip and pushes back on neither. Its setback is how much further
 * shoreward it is, 4 s after the broken water reached it, than the same inputs
 * leave it on still water. Reported beside the gameplay survey's §5
 * expectations, not asserted. Writes docs/research/duck-dive-report.md.
 *
 *   npm run report:duckdive -- --seeds 2 --minutes 3
 *   npm run report:duckdive -- --spot beach --inside 20
 *   npm run report:duckdive -- --hold 3 --out /tmp/held.md   (a longer press)
 *   npm run report:duckdive -- --seeds 1 --seed-from 3 --json /tmp/seed3.json   (one seed of several run side by side)
 */
import { writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { appendFileSync } from 'node:fs';
import { DEFAULT_PHYSICAL_SETTINGS, surfZoneConfigFor, swellFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { deckHeight } from '../../../../src/physics/riderPosture';
import { rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';
import type { LipParcelSource } from '../../../../src/physics/DetachedSurfer';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { RideSession, type RideInput } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import type { SpotName } from '../../../../src/wave/Bathymetry';
import { SURF_ZONE_STEP, SurfZoneRunner } from '../../../../src/wave/SurfZoneRunner';

const option = (name: string): string | undefined => {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
};
const argument = (name: string, fallback: number): number => Number(option(name) ?? fallback);
const seedCount = argument('seeds', 2);
/** The first seed (`--seed-from`), so seeds can run as parallel processes; `--json <path>` also writes each result. */
const seedFrom = argument('seed-from', 1);
const jsonOut = option('json');
const minutes = argument('minutes', 3);
const spot = (option('spot') ?? 'canyon') as SpotName;
/** How far inside the break point the paddlers start, m (along the wave's travel). */
const inside = argument('inside', 25);
const output = option('out') ?? 'docs/research/duck-dive-report.md';
const settings = { ...DEFAULT_PHYSICAL_SETTINGS, spot, source: 'practice' as const };
const swell = swellFor(settings);
// 3.9k part 4 (H3): `--ocean '<extra>'`; unset, nothing below changes.
const OCEAN = option('ocean');
const ROWS = option('rows');
if (ROWS) writeFileSync(ROWS, '');
const OWNER = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on';
const RIDER_KEYS = [
  'stroke', 'swim', 'extension', 'duckBody', 'snap', 'snapQuick', 'snapPivot', 'snapRecentre', 'snapDepth', 'snapStamp',
  'agile', 'legDrive', 'hull', 'railSuction', 'compressPull', 'carveFlex', 'snapLegs', 'snapCross', 'legPower', 'rider',
  'feltFrame', 'kneeRoom', 'stanceReach', 'ankleLimit', 'ankleRange', 'bankClamp', 'bodyBank', 'askCap', 'stanceDeep',
  'deepen', 'armCarry', 'trunk', 'buoyFrame', 'waterHeel', 'mountAgree', 'riderBody', 'riderCost', 'plantFloor', 'plantSpeed',
  'deckHollow', 'snapUpturn', 'swing', 'faceTrim', 'holdLine', 'slowStand', 'leanPace', 'turnGains', 'pushAnkle', 'pushTwist', 'wobbleNotch', 'turnAim', 'turnPlan', 'notchScope', 'turnFirst', 'flows', 'legTwist', 'twistPicture', 'legTwistDamp', 'ankleLever', 'leanMetres', 'turnDip', 'rollEdge', 'boardFirst', 'reverseDip', 'entryPace',
] as const;
const oceanSettings = OCEAN === undefined ? undefined : physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
const oceanConfig = (seed: number): SurfZoneConfig & Record<string, unknown> => {
  (globalThis as { location?: { search: string } }).location = { search: `${OWNER}${OCEAN}` };
  return { ...surfZoneConfigFor(oceanSettings!, seed, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
};
const oceanOpts: Record<string, unknown> = {};
if (OCEAN !== undefined) { const c = oceanConfig(seedFrom); for (const key of RIDER_KEYS) if (c[key] !== undefined) oceanOpts[key] = c[key]; }
const newSession = (): RideSession => (OCEAN === undefined ? new RideSession() : new RideSession(oceanOpts as ConstructorParameters<typeof RideSession>[0]));
const direction = OCEAN === undefined ? swell.directionDegrees ?? settings.directionDegrees : oceanConfig(seedFrom).directionDegrees;
const rowOut = (line: unknown): void => { if (ROWS) appendFileSync(ROWS, `${JSON.stringify(line)}\n`); };
const DEG = 180 / Math.PI;
const oA = new Vector3();
const oB = new Vector3();
const oS = createWaterSample();
/** The board's trim and the deck's depth at its middle, nose and tail (m under the surface), its roll rate about its own forward (deg/s). */
function boardState(board: RideSession['board'], water: SurfWater) {
  const fwd = oA.set(0, 0, 1).applyQuaternion(board.orientation);
  const left = oB.set(1, 0, 0).applyQuaternion(board.orientation);
  const w = board.angularVelocity;
  const L = board.shape.length;
  const deck = (z: number): number => { const p = board.toWorld({ x: 0, y: deckHeight(board.shape, z), z }, new Vector3()); return water.surfaceAt(p.x, p.z) - p.y; };
  const bottom = (z: number): number => { const p = board.toWorld({ x: 0, y: board.shape.curves.rocker(Math.min(1, Math.max(0, z / L + 0.5))), z }, new Vector3()); return p.y - water.surfaceAt(p.x, p.z); };
  const p = board.position;
  water.sampleAt(p.x, water.surfaceAt(p.x, p.z) - 0.05, p.z, oS);
  const fx = oS.wet && !oS.outsideDomain ? oS.flowX : 0;
  const fz = oS.wet && !oS.outsideDomain ? oS.flowZ : 0;
  return {
    pit: Math.asin(Math.max(-1, Math.min(1, fwd.y))) * DEG, rol: Math.asin(Math.max(-1, Math.min(1, left.y))) * DEG,
    wr: (w.x * fwd.x + w.y * fwd.y + w.z * fwd.z) * DEG, dM: deck(0), dN: deck(L / 2 - 0.05), dT: deck(-L / 2 + 0.05),
    cN: bottom(L / 2 - 0.02), cM: bottom(0), cT: bottom(-L / 2 + 0.02), vy: board.velocity.y, eta: water.surfaceAt(p.x, p.z),
    dr: Math.hypot(board.velocity.x - fx, board.velocity.z - fz), vG: Math.hypot(board.velocity.x, board.velocity.z), spin: w.length(), brk: oS.breaking ?? 0,
  };
}
const fx3 = (o: Record<string, number>): Record<string, number> => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Number(v.toFixed(4))]));
const wrapPi = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
/** The swim-back script `both`: the stroke steered to the board's middle and the reel held; on the board, nothing. */
function swimBack(session: RideSession): RideInput {
  if (session.rider.attached || session.ducking) return { paddle: false, popUp: false, steer: 0 };
  const chest = session.surfer.getPartPosition('torso', oA);
  const c = session.board.centerOfMass;
  const bearing = Math.atan2(c.x - chest.x, c.z - chest.z);
  return { paddle: true, popUp: false, steer: Math.max(-1, Math.min(1, 2 * wrapPi(bearing - session.surfer.heading))), reel: true };
}
interface Dive { pitch03?: number; rollMax: number; flips: number; flipsBig: number; lastSign: number; lastBig: number; nose: number; tail: number; end?: string; endAt?: number; joinV?: number; lieAt?: number; lastJv?: number; brMin: number; lost: boolean }
interface Swim { sep: number; cause: string; grab?: number; on?: number; lie?: number; reFalls: number; brMin: number; ltMax: number; snapped: boolean; wasOn: boolean; t: number }

/** A duck-dive press lasts this long, s. */
const HOLD = argument('hold', 1.5);
/** The broken water counts from this breaking strength, and is looked for this far ahead, m. */
const BROKEN = 0.3;
const LOOK = 20;
/** Measured this long after the broken water reached the paddler, s; an episode gives up after GIVE_UP s. */
const AFTER = 4;
const GIVE_UP = 40;

interface Variant {
  name: string;
  /** The broken water's distance when the dive starts, m (undefined: stays on top). */
  diveAt?: number;
  /** Along shore from the others, m, and further inside, m. */
  along: number;
  deeper: number;
}

const VARIANTS: readonly Variant[] = [
  { name: 'on top', along: -6, deeper: 0 },
  { name: 'dive on time (2.5 m)', diveAt: 2.5, along: -2, deeper: 0 },
  { name: 'dive early (9 m)', diveAt: 9, along: 2, deeper: 0 },
  { name: 'dive late (0.3 m)', diveAt: 0.3, along: 6, deeper: 0 },
  { name: 'on top, 15 m inside', along: -2, deeper: 15 },
  { name: 'dive on time, 15 m inside', diveAt: 2.5, along: 2, deeper: 15 },
];

interface Paddler {
  variant: Variant;
  session: RideSession;
  start: Vector3;
  inputs: RideInput[];
  diveStart: number;
  hitAt: number;
  depth: number;
  done: boolean;
  fell?: { cause: string; at: number };
  dive?: Dive;
  swim?: Swim;
  /** H3: the paddler's own clock after its episode, s. */
  after?: number;
}

interface Result {
  setback: number;
  stayedOn: boolean;
  depth: number;
  /** Why and when it came off, s after the broken water reached it (negative: before). */
  fell?: { cause: string; at: number };
  /** H3 (`--ocean`): the dive's read and the swim back's clock, at the setback's time. */
  seed?: number;
  episode?: number;
  dive?: Record<string, unknown>;
  swim?: Record<string, unknown>;
}

const results = new Map<string, Result[]>(VARIANTS.map((variant) => [variant.name, []]));
const radians = (direction * Math.PI) / 180;
const travel = new Vector3(Math.sin(radians), 0, Math.cos(radians));
/** Heading out to sea: against the waves' travel. */
const seaward = Math.atan2(-travel.x, -travel.z);
let episodes = 0;
let abandoned = 0;
let seaSeconds = 0;

/** The same inputs on still water: how far along the waves' travel they take the board, m. */
function stillAlong(inputs: readonly RideInput[]): number {
  const water = new PlaneWater({ level: settings.tide, depth: 5 });
  const session = newSession();
  session.place({ x: 0, z: 0, heading: seaward, speed: 0, phase: 'prone' }, water);
  const from = session.board.position.clone();
  for (const input of inputs) session.step(SURF_ZONE_STEP, water, input);
  return session.board.position.clone().sub(from).dot(travel);
}

function runSeed(seed: number): void {
  const runner = OCEAN !== undefined ? new SurfZoneRunner(oceanConfig(seed), {}) : new SurfZoneRunner({
    spot, seed,
    significantHeight: swell.significantHeight, heightAt: (settings.source === 'practice' ? 'edge' : 'deep') as 'edge' | 'deep', peakPeriod: swell.peakPeriod, directionDegrees: direction,
    spreading: swell.spreading, bandwidth: swell.bandwidth, tide: settings.tide, windSpeed: settings.windSpeed,
  }, {});
  const ghostWater: SurfWater = {
    sampleAt: (x, y, z, out) => runner.water.sampleAt(x, y, z, out),
    surfaceAt: (x, z) => runner.water.surfaceAt(x, z),
    addReaction() {},
  };
  const recoil = new Vector3();
  const lip: LipParcelSource = {
    forEachContactNear: (center, reach, visit) => runner.simulation.lip.forEachContactNear(center, reach, (parcel) => {
      recoil.copy(parcel.velocity);
      visit(parcel);
      parcel.velocity.copy(recoil);
    }),
  };
  const here = createWaterSample();
  const point = new Vector3();
  const across = new Vector3(travel.z, 0, -travel.x);
  /** The broken water's distance seaward of `at`, m: 0 when it is there, Infinity when none within LOOK. */
  const brokenAhead = (at: Vector3): number => {
    for (let d = 0; d <= LOOK; d += 0.5) {
      point.copy(at).addScaledVector(travel, -d);
      runner.water.sampleAt(point.x, point.y, point.z, here);
      if (!here.outsideDomain && here.breaking >= BROKEN) return d;
    }
    return Infinity;
  };
  let paddlers: Paddler[] = [];
  let episodeTime = 0;
  const spawn = (): void => {
    paddlers = VARIANTS.map((variant) => {
      const session = newSession();
      const at = new Vector3(runner.focus.x, 0, runner.focus.z).addScaledVector(travel, inside + variant.deeper).addScaledVector(across, variant.along);
      session.place({ x: at.x, z: at.z, heading: seaward, speed: 0, phase: 'prone' }, ghostWater);
      return { variant, session, start: session.board.position.clone(), inputs: [], diveStart: -1, hitAt: -1, depth: 0, done: false };
    });
    episodeTime = 0;
  };
  spawn();
  const steps = Math.round((minutes * 60) / SURF_ZONE_STEP);
  const afters: { p: Paddler; result: Result; episode: number }[] = [];
  const idlers: { session: RideSession; t: number; id: number; etaPrev?: number }[] = [];
  let idleId = 0;
  const focus = runner.simulation.breakPoint();
  const lineX = OCEAN !== undefined ? focus.x + rideLineupAlong(runner.simulation.config) : 0;
  const lineZ = OCEAN !== undefined ? focus.z - rideLineupOffset(runner.simulation.config) : 0;
  for (let step = 0; step < steps; step += 1) {
    runner.advance(1);
    episodeTime += SURF_ZONE_STEP;
    if (OCEAN !== undefined) {
      // H3 (D5): the idle rider at the lineup, a new one every 20 s of sea.
      if (step % Math.round(20 / SURF_ZONE_STEP) === 0) {
        const session = newSession();
        session.place({ x: lineX, z: lineZ, heading: 0, speed: 0, phase: 'prone' }, ghostWater);
        idleId += 1;
        idlers.push({ session, t: 0, id: idleId });
      }
      for (let k = idlers.length - 1; k >= 0; k -= 1) {
        const it = idlers[k];
        it.session.step(SURF_ZONE_STEP, ghostWater, { paddle: false, popUp: false, steer: 0 });
        it.t += SURF_ZONE_STEP;
        const b = boardState(it.session.board, ghostWater);
        const dEta = it.etaPrev === undefined ? NaN : (b.eta - it.etaPrev) / SURF_ZONE_STEP;
        it.etaPrev = b.eta;
        if (Math.round(it.t / SURF_ZONE_STEP) % 6 === 0) rowOut({ kind: 'il', seed, id: it.id, t: Number(it.t.toFixed(3)), at: it.session.rider.attached ? 1 : 0, ...fx3({ ...b, dEta: Number.isFinite(dEta) ? dEta : 0 }) });
        if (it.t >= 20 - 1e-9 || !it.session.rider.attached || it.session.board.outsideDomain) {
          rowOut({ kind: 'ilx', seed, id: it.id, t: Number(it.t.toFixed(3)), on: it.session.rider.attached ? 1 : 0, out: it.session.board.outsideDomain ? 1 : 0 });
          idlers.splice(k, 1);
        }
      }
      // H3 (D1, D2): the swims back and the dives that outlast their episode (the report's own input after the press:
      // the stroke; off the board, the swim back).
      for (let k = afters.length - 1; k >= 0; k -= 1) {
        const { p, result, episode } = afters[k];
        const wasOn = p.session.rider.attached;
        const wasDucking = p.session.ducking;
        p.session.step(SURF_ZONE_STEP, ghostWater, p.swim ? swimBack(p.session) : { paddle: true, popUp: false, steer: 0, duckDive: 0 });
        p.session.strike(lip);
        p.after = (p.after ?? p.inputs.length * SURF_ZONE_STEP) + SURF_ZONE_STEP;
        oceanRead(p, p.session, ghostWater, p.after - SURF_ZONE_STEP, wasOn, wasDucking, false, episode, seed);
        result.dive = diveOut(p);
        if (p.swim) result.swim = swimOut(p.swim);
        if (settled(p) || p.session.board.outsideDomain) afters.splice(k, 1);
      }
    }
    for (const p of paddlers) {
      if (p.done) continue;
      const { session } = p;
      const ahead = brokenAhead(session.board.position);
      const t = p.inputs.length * SURF_ZONE_STEP;
      if (p.variant.diveAt !== undefined && p.diveStart < 0 && ahead <= p.variant.diveAt) p.diveStart = t;
      if (p.hitAt < 0 && ahead === 0) p.hitAt = t;
      const diving = p.diveStart >= 0 && t - p.diveStart < HOLD;
      const input: RideInput = { paddle: !diving, popUp: false, steer: 0, duckDive: diving ? 1 : 0 };
      p.inputs.push(input);
      const wasOn = session.rider.attached;
      const wasDucking = session.ducking;
      // H3: off the board, the swim back (the report's own input is still the one replayed on still water).
      session.step(SURF_ZONE_STEP, ghostWater, OCEAN !== undefined && p.swim ? swimBack(session) : input);
      if (OCEAN !== undefined) oceanRead(p, session, ghostWater, t, wasOn, wasDucking, diving, episodes, seed);
      session.strike(lip);
      if (wasOn && !session.rider.attached && !p.fell) {
        const phase = p.diveStart >= 0 && t - p.diveStart < HOLD ? 'ducking' : p.diveStart >= 0 ? 'after the dive' : 'on top';
        p.fell = { cause: `${session.separation ?? 'balance'} (${phase})`, at: p.hitAt >= 0 ? t - p.hitAt : -1 };
      }
      runner.water.sampleAt(session.board.position.x, session.board.position.y, session.board.position.z, here);
      if (diving) p.depth = Math.max(p.depth, here.surfaceY - session.board.position.y);
      if (session.board.outsideDomain) p.done = true;
      if (p.hitAt >= 0 && t - p.hitAt >= AFTER) {
        const along = session.board.position.clone().sub(p.start).dot(travel);
        results.get(p.variant.name)!.push({ setback: along - stillAlong(p.inputs), stayedOn: session.rider.attached, depth: p.depth, fell: p.fell,
          ...(OCEAN !== undefined ? { seed, episode: episodes, dive: diveOut(p), swim: p.swim ? swimOut(p.swim) : undefined } : {}) });
        p.done = true;
        // H3: a swim back not yet lying, or a dive not yet ended and lain on, goes on apart from the episodes.
        if (OCEAN !== undefined && !settled(p)) afters.push({ p, result: results.get(p.variant.name)!.at(-1)!, episode: episodes });
      }
    }
    if (paddlers.every((p) => p.done)) {
      episodes += 1;
      spawn();
    } else if (episodeTime > GIVE_UP) {
      abandoned += 1;
      spawn();
    }
  }
  seaSeconds += minutes * 60;
}

/** H3: the dive's and the swim back's reads, after each step of a paddler. */
function oceanRead(p: Paddler, session: RideSession, water: SurfWater, t: number, wasOn: boolean, wasDucking: boolean, diving: boolean, episode: number, seed: number): void {
  const b = boardState(session.board, water);
  if (p.diveStart >= 0 && t - p.diveStart <= 12) {
    const d = (p.dive ??= { rollMax: 0, flips: 0, flipsBig: 0, lastSign: 0, lastBig: 0, nose: 0, tail: 0, brMin: 1, lost: false });
    const since = t - p.diveStart;
    if (Math.abs(since - 0.3) < SURF_ZONE_STEP / 2) d.pitch03 = b.pit;
    if (diving) {
      const sgn = Math.sign(b.wr);
      if (sgn !== 0 && d.lastSign !== 0 && sgn !== d.lastSign) d.flips += 1;
      if (sgn !== 0) d.lastSign = sgn;
      if (Math.abs(b.wr) > 0.5 * DEG) { if (d.lastBig !== 0 && sgn !== d.lastBig) d.flipsBig += 1; d.lastBig = sgn; }
      d.nose = Math.max(d.nose, b.dN);
      d.tail = Math.max(d.tail, b.dT);
    }
    if (diving || session.ducking) d.rollMax = Math.max(d.rollMax, Math.abs(b.rol));
    d.brMin = Math.min(d.brMin, session.breath.level);
    if (session.ducking && session.surfer.active) {
      const m = session.surfer.linearMomentum(new Vector3()).divideScalar(session.surfer.mass);
      d.lastJv = m.sub(session.board.velocity).length();
    }
    if (wasDucking && !session.ducking && d.end === undefined) {
      d.endAt = since - HOLD;
      d.end = session.rider.attached ? 'hand-back' : session.recovery.state !== 'free' ? 'timeout' : 'grip-lost';
      d.joinV = d.lastJv;
      d.lost = d.end === 'grip-lost';
    }
    if (d.end !== undefined && d.lieAt === undefined && session.rider.attached && !session.rider.climbingOn && session.phase === 'prone') d.lieAt = since - HOLD;
    if (Math.round(since / SURF_ZONE_STEP) % 6 === 0) rowOut({ kind: 'dv', seed, episode, v: p.variant.name, t: Number(since.toFixed(3)), dk: session.ducking ? 1 : 0, at: session.rider.attached ? 1 : 0, ...fx3(b) });
  }
  // The swim back: from the first separation that is not the duck's own start.
  const off = !session.rider.attached && !session.ducking;
  if (wasOn && off && !p.swim) p.swim = { sep: t, cause: session.separation ?? '?', reFalls: 0, brMin: 1, ltMax: 0, snapped: false, wasOn: false, t };
  else if (p.swim && p.swim.wasOn && off) p.swim.reFalls += 1;
  if (p.swim) {
    const s = p.swim;
    s.t = t;
    if (s.grab === undefined && session.recovery.state !== 'free') s.grab = t;
    const on = session.rider.attached && !session.ducking;
    if (s.on === undefined && on) { s.on = t; s.grab ??= t; }
    if (s.on !== undefined && s.lie === undefined && on && !session.rider.climbingOn && session.phase === 'prone') s.lie = t;
    s.brMin = Math.min(s.brMin, session.breath.level);
    s.ltMax = Math.max(s.ltMax, session.leash.tension);
    s.snapped ||= session.leash.snapped;
    s.wasOn = on;
  }
}
/** H3: nothing left to read: no swim back short of lying within 20 s, no dive short of its end and lying within 12 s. */
function settled(p: Paddler): boolean {
  const s = p.swim;
  if (s && s.lie === undefined && s.t - s.sep < 20) return false;
  const d = p.dive;
  const t = p.after ?? p.inputs.length * SURF_ZONE_STEP;
  if (!s && d && (d.end === undefined || d.lieAt === undefined) && t - p.diveStart < 12) return false;
  return true;
}
function diveOut(p: Paddler): Record<string, unknown> | undefined {
  const d = p.dive;
  if (!d) return undefined;
  const n = (x?: number) => (x === undefined ? null : Number(x.toFixed(3)));
  return { pitch03: n(d.pitch03), rollMax: n(d.rollMax), flips: n(d.flips / HOLD), flipsBig: n(d.flipsBig / HOLD), nose: n(d.nose), tail: n(d.tail), end: d.end ?? null, endAfterLetGo: n(d.endAt), joinV: n(d.joinV), lieAfterLetGo: n(d.lieAt), brMin: n(d.brMin), lost: d.lost ? 1 : 0 };
}
function swimOut(s: Swim): Record<string, unknown> {
  const n = (x?: number) => (x === undefined ? null : Number((x - s.sep).toFixed(3)));
  return { cause: s.cause, grab: n(s.grab), on: n(s.on), lie: n(s.lie), reFalls: s.reFalls, brMin: Number(s.brMin.toFixed(4)), ltMax: Number(s.ltMax.toFixed(1)), snapped: s.snapped ? 1 : 0, last: n(s.t) };
}

const started = performance.now();
for (let seed = seedFrom; seed < seedFrom + seedCount; seed += 1) runSeed(seed);
const wall = (performance.now() - started) / 1000;

const fixed = (value: number, digits = 1) => (Number.isFinite(value) ? value.toFixed(digits) : '—');
const median = (values: number[]) => {
  if (values.length === 0) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const row = (name: string) => {
  const list = results.get(name)!;
  const setbacks = list.map((r) => r.setback);
  const dives = list.map((r) => r.depth).filter((depth) => depth > 0);
  return `| ${name} | ${list.length} | ${fixed(median(setbacks))} | ${fixed(Math.min(...setbacks))} to ${fixed(Math.max(...setbacks))} | ${list.length ? Math.round((100 * list.filter((r) => r.stayedOn).length) / list.length) : 0} % | ${dives.length ? fixed(median(dives), 2) : '—'} |`;
};
const falls = (name: string) => {
  const counts = new Map<string, number>();
  for (const r of results.get(name)!) if (r.fell) counts.set(r.fell.cause, (counts.get(r.fell.cause) ?? 0) + 1);
  const at = results.get(name)!.filter((r) => r.fell).map((r) => r.fell!.at);
  return counts.size ? `${[...counts].map(([cause, n]) => `${n} × ${cause}`).join(', ')}; median ${fixed(median(at))} s after the broken water reached it` : 'none';
};
const med = (name: string) => median(results.get(name)!.map((r) => r.setback));
const top = med('on top');
const timed = med('dive on time (2.5 m)');
const early = med('dive early (9 m)');
const late = med('dive late (0.3 m)');
const insideRatio = med('dive on time, 15 m inside') / med('on top, 15 m inside');
const verdict = (pass: boolean) => (pass ? 'met' : 'not met');

const report = `# Duck-dive report

The wipeout spec's Part A checks the duck-dive under broken water against the gameplay survey's §5: a well-timed dive is pushed shoreward much less than a paddler who stays on top, a late or early one does worse, and it is weaker in shallow inside water.

Prone paddlers start ${inside} m inside the ${spot} break point on the practice swell (Hs ${swell.significantHeight} m, Tp ${swell.peakPeriod} s), heading out to sea, side by side along the shore 4 m apart (so each meets nearly the same broken water), one per way of meeting it. A dive is a ${HOLD} s press of the Duck-dive action. The **setback** is how much further shoreward the board is ${AFTER} s after broken water (breaking ≥ ${BROKEN}) reached it than the same inputs leave it on still water. The paddlers are ghosts: they feel the water and the lip, and push back on neither.

${seedCount} seed(s), ${minutes} simulated min each: ${episodes} episodes measured, ${abandoned} abandoned (no broken water within ${GIVE_UP} s). Run time ${fixed(wall, 0)} s for ${fixed(seaSeconds, 0)} s of sea.

| way of meeting it | n | median setback, m | range, m | still on the board | median depth diving, m |
|---|---|---|---|---|---|
${VARIANTS.map((variant) => row(variant.name)).join('\n')}

## Why paddlers came off

${VARIANTS.map((variant) => `- ${variant.name}: ${falls(variant.name)}`).join('\n')}

## Against the survey (§5)

| check | expectation | measured | verdict |
|---|---|---|---|
| on time vs on top | much less (under half) | ${fixed(timed)} vs ${fixed(top)} m | ${verdict(timed < 0.5 * top)} |
| early and late vs on time | both worse | early ${fixed(early)}, late ${fixed(late)}, on time ${fixed(timed)} m | ${verdict(early > timed && late > timed)} |
| 15 m inside | weaker (dive/top ratio higher) | ${fixed(insideRatio, 2)} vs ${fixed(timed / top, 2)} | ${verdict(insideRatio > timed / top)} |

A check that is not met is investigated, never tuned into passing (the gameplay spec's principle 3).
`;
writeFileSync(output, report);
if (jsonOut) writeFileSync(jsonOut, JSON.stringify({ hold: HOLD, inside, seeds: [seedFrom, seedFrom + seedCount - 1], minutes, episodes, abandoned, results: Object.fromEntries(results) }));
console.log(report);
