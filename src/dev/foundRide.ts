/**
 * Dev only: a stored ride of the turn at the top (`docs/research/stability/wall-turn/README.md`, "To ride a stored ride again") ridden again in the game's own running sea, for the film page (`surfMovie.ts`, `?foundRide=<file>`)
 * and for its check without pictures (`scripts/turn-film/ride.ts`). The surfer is put on the wave standing, as the record says; from then on the hands (`FaceDrive`), the plan of the body (`driveBody`) and the table's answers
 * (`rideTable.ts`) do on every tick what they do on the bench, on the sea's own water, and the surfer pushes that water as in play. Nothing of the ride's physics is changed; without the word in the address none of this is loaded.
 */
import { RideSession, type RiderPlacement } from '../physics/RideSession';
import type { SurfWater, WaterSample } from '../physics/SurfWater';
import type { SurfZoneRunner } from '../wave/SurfZoneRunner';
import { driveBody, valueAt, type BodyPlan, type Part } from './bodyPlan';
import { FaceDrive } from './faceDrive';
import type { FaceRide, FaceSpec } from './faceRide';
import { RecordedWall, type RecordedWave } from './recordedWall';
import { W, Z, answer, off, sense, type Table } from './rideTable';
import { SeaWall } from './seaWall';
import { SurfHand } from './surfHand';

type Any = any;
const STEP = 1 / 60;
/** `at`: the moment of the sea's own clock, s, and the wall's height the table is read for; `spec`: the ride's line; `crest`: about where the wave's crest is then beside the white, z, to tell it from the other waves. */
export interface Found { at: { moment: number; high: number }; spec: FaceSpec; table?: Table; crest?: number }

/** The game's own placing for the step before: the page's camera and the drawn surfer go there with it. `x`, `z`: where the ride begins on the bench; `way`: which way the wave runs. */
export const placementOf = ({ spec }: Found, x: number, z: number, way: number): RiderPlacement => ({ x, z, heading: (way * spec.heading * Math.PI) / 180, speed: spec.speed, phase: 'standing', followSurface: true });

/** One wave of the running sea, told as a kept one is: there is only now. */
class SeaWave implements RecordedWave {
  readonly from = -Infinity; readonly to = Infinity; time = 0;
  constructor(readonly wall: SeaWall, private readonly water: SurfWater) {}
  seek(): void { /* The sea goes on by itself. */ }
  get front(): number { return this.wall.front; }
  get way(): 1 | -1 { return this.wall.way; }
  crestAt(x: number): number { return this.wall.crestAt(0, x); }
  footAt(x: number): number { return this.wall.footAt(x); }
  highAt(x: number): number { return this.wall.highAt(x); }
  shareAt(x: number): number { return this.wall.shareAt(x); }
  setSampleTime(offset: number): void { this.water.setSampleTime?.(offset); }
  addReaction(): void { /* Only read from; the surfer's session has the water itself. */ }
  surfaceAt(x: number, z: number): number { return this.water.surfaceAt(x, z); }
  sampleAt(x: number, y: number, z: number, out: WaterSample): WaterSample { return this.water.sampleAt(x, y, z, out); }
}

/** The wave a ride starts on: of the walls that stand now, the one that is `high` beside its white, or whose crest there is nearest to `crest`. */
export function wallFor(runner: SurfZoneRunner, found: Found): SeaWall {
  const sim = runner.simulation, { lanes, map } = sim.steep!, SLOT = lanes.length / 3; let best = Infinity, wall: SeaWall | undefined;
  for (let s = 0; s < 3; s += 1) {
    const o = s * SLOT; if (!(lanes[o + 1] > 0)) continue; const x = lanes[o + 4] + (lanes[o + 5] < 0 ? -1 : 1), one = new SeaWall(sim), lane: Any = {}; if (!map.laneAt(s, x, lane)) continue;
    if (!one.find(x, lane.zc + lane.d)) continue; const far = found.crest === undefined ? Math.abs(one.highAt(x) - found.at.high) : Math.abs(one.crestAt(0, x) - found.crest);
    if (far < best) { best = far; wall = one; }
  }
  if (!wall) throw new Error('No steep wall stands at the ride\'s moment');
  return wall;
}

/** `answers: false`: the plan alone, without the table. The sea has to stand at the ride's moment when this is made; the first step after it is the ride's first. */
export class FoundHand extends SurfHand {
  readonly wall: SeaWall;
  /** What was off at each tick, as `off` tells it, and what the table sent in place of the ride's own numbers. */
  readonly told: { off: number[]; put: Partial<Record<Part, number>> }[] = [];
  private readonly ride: Any;
  private readonly body: BodyPlan;
  private readonly S?: Float64Array;
  private readonly put: Partial<Record<Part, number>> = {};
  private readonly here = new Float64Array(W);
  private readonly dx: Float64Array;
  private n = 0;

  constructor(runner: SurfZoneRunner, private readonly found: Found, private readonly answers = true) {
    const { spec } = found, { body, options, ...others } = spec.trials ?? {}, R = runner as Any, { water } = R, now = runner.simulation.solver.time;
    if (Object.keys(others).length || spec.lip || spec.white) throw new Error('The player knows a ride\'s switches and its body plan, no other trial');
    if (!body) throw new Error('The ride has no body plan');
    if (Math.abs(now - found.at.moment) > STEP / 2) throw new Error(`The sea stands at ${now.toFixed(4)} s, the ride begins at ${found.at.moment}`);
    const wall = wallFor(runner, found), wave = new SeaWave(wall, water), face = new RecordedWall(wave, 0, -wave.way * wave.front) as Any; face.z0 = 0;
    // The bench builds a new surfer for every ride, with the ride's switches on top of the player's.
    const session = new RideSession({ ...R.rideOptions, ...options }), side = wave.way, x = wave.front + side * (spec.along ?? 1), at = { x, z: face.crestAt(0, x) + spec.ahead };
    R.session = session; R.board = session.board; water.setSampleTime?.(0);
    // Put on the water as the ride's finder did it: the cells of the steep face's answers still hold what another board asked for, and a hair at the start is 0.9 m two seconds after the turn.
    const { steepCell } = water; water.steepCell = 0;
    session.place(placementOf(found, at.x, at.z, side), water);
    water.steepCell = steepCell;
    super(runner, { placed: found.at.moment, start: at, hand: {} });
    this.wall = wall; this.body = body; this.S = found.table && Float64Array.from(found.table.S); this.dx = new Float64Array(found.table?.n ?? Z);
    const ride: Any = this.ride = { session, water, face, side, drive: new FaceDrive(spec, spec.heading, side) }, self = this;
    Object.defineProperties(ride, { time: { get: () => self.n * STEP }, along: { get: () => face.along(session.board.centerOfMass.x, 0) }, ahead: { get: () => { const c = session.board.centerOfMass; return c.z - face.crestAt(0, c.x); } } });
    driveBody(ride as FaceRide, { plan: body, put: (part) => this.put[part] });
    this.answer();
  }

  /** After a step, on the water it was ridden on: what the table sends on the next tick. */
  private answer(): void {
    const T = this.found.table, { put, body, n, here, dx, S } = this; if (!T || !S || !this.ride.session.rider.attached) return;
    const row = n - T.from; if (row < 0 || row >= T.ticks) { for (const p of Object.keys(put) as Part[]) delete put[p]; return; }
    this.ride.water.setSampleTime?.(0); sense(this.ride, here, 0, this.found.at.high / T.high); off(here, S, row * W, dx);
    if (this.answers) answer(T, row, dx, (p) => valueAt(body[p], body, (T.from + row + 1) * STEP) ?? 0, (p, sent) => { put[p] = sent; });
    this.told[n] = { off: Array.from(dx, (v) => Math.round(v * 1e3) / 1e3), put: { ...put } };
  }

  protected override decide(session: Any, water: SurfWater): Record<string, unknown> {
    this.frame = (this as Any).gauge.update(water, session.board.centerOfMass, session.board.velocity, STEP, 55);
    this.wall.follow(); this.n += 1;
    const { ride } = this, c = session.board.centerOfMass, none = { compress: undefined, crouch: undefined, snap: undefined, backFoot: undefined, trim: undefined };
    if (!session.rider.attached) return { paddle: false, popUp: false, steer: 0, ...none };
    return { ...none, ...ride.drive.next(ride.time, session.board, ride.face.highOf(c.x, water.surfaceAt(c.x, c.z))) };
  }

  protected override note(session: Any, input: Record<string, unknown>): void { super.note(session, input); this.answer(); }
}
