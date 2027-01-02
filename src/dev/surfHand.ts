/**
 * Dev only: one test surfer's hand on the game's own surf zone (`SurfZoneRunner`), for the surf film (`surfMovie.ts`) and its
 * scout (`scripts/surf-film/scout.ts`). It paddles in from the line-up, stands by the game's own cue and then steers by the
 * wave (`surfDrives.ts`) or by a plain list, as `first-turn-new-waves/turn.ts` does. The bench decides after the water's step
 * and before the surfer's, so the hand sits at the surfer's own step (`session.step`), not at the page's request.
 */
import { Vector3 } from 'three';
import { createWaterSample, type SurfWater } from '../physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../physics/takeOffCue';
import { WaveFrameGauge } from '../physics/waveFrame';
import { RIDER_PHASES, type SurfZoneRunner } from '../wave/SurfZoneRunner';
import { drive, driveStick } from './surfDrives';

/** Seconds since the stand, stick (+ along the wave's open side), L2 (crouch), R2 (compress), L3 (a press of the front pump), R1 (Snap). */
export type Key = [since: number, stick: number, crouch: number, compress: number, frontPump?: number, snap?: number];
/** The hand: a `drive` with its stance held `from` s after the stand on (to `until`), or `keys`, each held to the next. */
export interface Hand { /** The surfer lies on the board and waits, whatever comes. */ waits?: boolean; drive?: string; hold?: 'crouch' | 'compress'; from?: number; until?: number; keys?: Key[]; /** False: no weight forward after the stand. */ trims?: boolean }
export interface HandPlan { placed: number; start: { x: number; z: number }; hand: Hand }
/** One step: second of the sea, phase (its place in `RIDER_PHASES`), board place, board turn, board speed, hips, head, stick, L2, R2, m ahead of the crest, share of the face, balance left. */
export const ROW = ['t', 'phase', 'x', 'y', 'z', 'qx', 'qy', 'qz', 'qw', 'vx', 'vy', 'vz', 'hx', 'hy', 'hz', 'ex', 'ey', 'ez', 'stick', 'l2', 'r2', 'ahead', 'face', 'reserve'] as const;
const STEP = 1 / 60, DEG = 180 / Math.PI, WAY = -1;

export class SurfHand {
  readonly rows: number[][] = [];
  standAt?: number; popAt?: number; fellAt?: number; cause?: string;
  /** What was held in the last step, for the drawing. */
  last: Record<string, unknown> = { paddle: false, popUp: false, steer: 0 };
  private readonly gauge = new WaveFrameGauge({ directionX: 0, directionZ: 1 });
  private readonly sample = createWaterSample();
  private readonly helm = drive();
  private seen = false; private sprinting = false; private trimmed = false; private pressed = -1;
  private readonly undo: () => void;

  constructor(private readonly runner: SurfZoneRunner, private readonly plan: HandPlan) {
    const session = (runner as unknown as { session: any }).session, own = session.step;
    session.step = (dt: number, water: SurfWater, ridden: object) => {
      const input = this.decide(session, water);
      this.last = input;
      own.call(session, dt, water, { ...ridden, ...input });
      this.note(session, input);
    };
    this.undo = () => { session.step = own; };
  }

  release(): void { this.undo(); }
  get placement() { return { x: this.plan.start.x, z: this.plan.start.z, heading: 0, speed: 0, phase: 'prone' as const }; }
  private get time() { return this.runner.simulation.solver.time - this.plan.placed; }

  private decide(session: any, water: SurfWater): Record<string, unknown> {
    const { hand } = this.plan, t = this.time, { board } = session, p = board.centerOfMass, q = board.orientation;
    const f = this.gauge.update(water, p, board.velocity, STEP, 55);
    this.frame = f;
    if (hand.waits || !session.rider.attached) return { paddle: false, popUp: false, steer: 0 };
    if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) this.seen = true;
    const closing = f.crestSpeed - f.speedShoreward, toCrest = this.seen && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
    const prone = session.phase === 'prone', later = (this.runner as unknown as { config: { cueLater?: string } }).config.cueLater === 'on';
    const today = prone && (session.rider.popUpCue || inTakeOffWindow(f)), cue = prone && playerCue(today, today && later ? speedThroughWater(board, water, this.sample) : 0, later);
    let pop = false;
    if (prone && this.popAt === undefined && this.seen) { if (toCrest <= 2) this.sprinting = true; if (cue) pop = true; }
    if (pop) this.popAt = t;
    const input: Record<string, unknown> = { paddle: prone && !pop && this.popAt === undefined, sprint: prone && this.sprinting && !pop, popUp: pop, steer: 0 };
    if (session.phase !== 'standing') return input;
    const since = this.standAt === undefined ? -1 : t - this.standAt;
    if (hand.hold && since >= (hand.from ?? 0.2) && (hand.until === undefined || since < hand.until)) input[hand.hold] = 1;
    if (hand.trims === false) this.trimmed = true;
    if (!this.trimmed) { if (speedThroughWater(board, water, this.sample) >= 4.4) this.trimmed = true; else input.trim = 1; }
    if (hand.drive) {
      const nose = Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x ** 2 + q.y ** 2)) * DEG;
      input.steer = WAY * driveStick(hand.drive, this.helm, since, (WAY * nose) / DEG, WAY * Math.atan2(board.velocity.x, board.velocity.z), Math.hypot(board.velocity.x, board.velocity.z), f, STEP);
    }
    if (hand.keys) {
      const at = hand.keys.filter((key) => since >= key[0] - 1e-9).length - 1, key = hand.keys[at];
      if (key) {
        input.steer = WAY * key[1];
        if (key[2]) input.crouch = key[2];
        if (key[3]) input.compress = key[3];
        if (key[4] && at !== this.pressed) input.frontPump = true;
        if (key[5]) input.snap = key[5];
        this.pressed = at;
      }
    }
    return input;
  }
  private frame: any;

  private note(session: any, input: Record<string, unknown>): void {
    const t = this.time, { board, rider } = session, f = this.frame;
    if (session.phase === 'standing') this.standAt ??= t;
    if (!rider.attached && this.fellAt === undefined) { this.fellAt = t; this.cause = session.separation ?? undefined; }
    const c = board.centerOfMass, q = board.orientation, v = board.velocity, r = (x: number) => Math.round(x * 1e4) / 1e4, phase = RIDER_PHASES.indexOf(session.phase);
    const hips = session.renderPoint(0, new Vector3()), head = session.renderPoint(2, new Vector3());
    this.rows.push([r(this.runner.simulation.solver.time), phase, r(c.x), r(c.y), r(c.z), r(q.x), r(q.y), r(q.z), r(q.w), r(v.x), r(v.y), r(v.z), r(hips.x), r(hips.y), r(hips.z), r(head.x), r(head.y), r(head.z),
      r(WAY * (input.steer as number)), Number(input.crouch ?? 0), Number(input.compress ?? 0), f.valid ? r(f.aheadOfCrest) : NaN, f.valid ? r(f.faceFraction) : NaN, r(rider.attached ? rider.balanceReserve ?? 1 : 0)]);
  }
}
