import { MathUtils, Vector3, type Object3D } from 'three';
import type { BoardShape } from '../../physics/boardShape';
import { GROOVE_STRIDE } from '../../wave/boardGroove';
import { PaddleWater, type PaddleMoment } from '../../wave/paddleWater';
import { SteepMap, SteepStack } from '../../wave/steepMap';
import { BONES, MIDDLE_FINGER } from '../rig/humanoidBones';
import { POINT, type RiderPhase, type RiderVisualState } from '../rig/riderVisualState';
import { sampleSurfaceFoam, sampleSurfaceHeight, type SurfaceGrid } from '../WaterSurface';
import type { BoardGrooveView } from './boardGrooveGlsl';
import { sampleCubicHeight } from './cubicSurface';
import { GrooveOnWall } from './grooveOnWall';
import { GROOVE_PATCH, type GrooveLine } from './groovePatch';
import { throwHandDrops, type HandDrops } from './paddleDrops';
import { PADDLE_LOOK, paddleCells, paddleUniforms, uploadPaddleCells } from './paddleWaterGlsl';

/** The surfer lies on the board, or is only just getting off it or down to it. */
const LIES: readonly RiderPhase[] = ['prone', 'push', 'landing', 'recover'];
/** How long its going takes, s: for a surfer who has stood up, one who has fallen, a groove that takes over, and a board that begins to plane, between these speeds through the water, m/s. */
const GOES = { stood: 0.6, fallen: 1.5, groove: 0.4, fast: 0.4, from: 2.5, to: 3.5 } as const;
/**
 * A surfer who waits for a wave lies there for long, and the fine patch costs 3 to 7 ms of a picture on the graphics card. So it is there from a
 * stroke on until `stroke` s after the last one, when no white is left, and for waves higher than `comes`, m, until they are lower than `goes`: a
 * board that only goes up and down in a big sea makes 7 mm, one that a wave drags along 60. It comes and goes `within` these times, s.
 */
const STILL = { stroke: 5, comes: 0.04, goes: 0.03, within: { comes: 0.2, goes: 1.2 } } as const;
/** Between two of the fine patch's lines along the board, m, when it lies round this water alone and a cell longer. */
const LINES = (() => {
  const count = GROOVE_PATCH.along / GROOVE_PATCH.steps[0];
  return (PADDLE_LOOK.ahead + PADDLE_LOOK.behind) / (count - 1);
})();
/** A stroke's cycle, s: a cruising one, and a sprint's. */
const CYCLE = { cruise: 1.2, sprint: 60 / 70 } as const;

/** Whether the board has cut anything: under a slow one the groove's slices are there and hold no depth. */
function cuts({ slices, count }: BoardGrooveView): boolean {
  for (let o = 0; o < count * GROOVE_STRIDE; o += GROOVE_STRIDE) if (Math.max(slices[o + 4], slices[o + 5]) > 0.005) return true;
  return false;
}

/** The sea as the page has it. */
export interface PaddleSea {
  readonly init: { readonly grid: SurfaceGrid };
  /** `steep`: the lanes of its steep faces, in a sea that has them (`steepMap.ts`). */
  readonly snapshot: { readonly surface: Float32Array; readonly flow: Float32Array; readonly steep?: Float32Array };
  bedAt(x: number, z: number): number;
}

const toward = (value: number, target: number, most: number) => value + Math.sign(target - value) * Math.min(Math.max(0, most), Math.abs(target - value));

/**
 * The water round a lying surfer for the picture (`?paddleWater=on`): steps it by the drawn board and the drawn hands, says how
 * much of it is seen, and lays the fine patch under it. It works only while somebody lies on a board, and until its last wave is gone.
 */
export class PaddleWaterView {
  readonly water: PaddleWater;
  /** The player's row "Water round the board". */
  wanted = true;
  /** Whether this sea has it (`SurfZoneConfig.paddleWater`): not in a room. */
  asked = true;
  /** Set by the water that draws it: whether it does (Classic water does not). */
  drawn = false;
  private awake = false;
  private sea?: PaddleSea;
  private time = Number.NaN;
  private here = 0;
  private calm = 0;
  private alone = 0;
  private seen = 0;
  private stirs = false;
  private readonly hands = new Float64Array(6);
  private readonly arms = [Number.NaN, Number.NaN];
  private readonly board = new Float64Array(7);
  private readonly point = new Vector3();
  private body?: Object3D;
  private readonly bones: (Object3D | undefined)[] = [];
  private map?: SteepMap;
  private readonly stack = new SteepStack();
  private readonly spot = { z: 0, y: 0 };
  private readonly wall = new GrooveOnWall();
  private readonly slices = new Float32Array(2 * GROOVE_STRIDE);
  /** How far the board has gone since the patch last moved on by a cell, m, and where it was, from the origin. */
  private passed = 0;
  private wasX = 0;
  private wasZ = 0;
  private readonly own = { x: 0, z: 0, level: 0, dirX: 0, dirZ: 1, time: 0, slices: this.slices, count: 2, reach: { ahead: PADDLE_LOOK.ahead + LINES, behind: PADDLE_LOOK.behind, left: PADDLE_LOOK.aside, right: PADDLE_LOOK.aside }, wall: undefined as GrooveOnWall | undefined };
  private readonly moment: PaddleMoment = { board: this.board, hands: this.hands, arms: this.arms, sprint: 0, pushes: false, depth: 0, flowX: 0, flowZ: 0, heightAt: () => 0 };

  constructor(shape: BoardShape) {
    this.water = new PaddleWater(shape);
  }

  /** How much of it is seen, 0 to 1. */
  get share(): number {
    return paddleUniforms.paddleShare.value;
  }

  /**
   * One picture at `time` s of the sea, once the surfer has been posed. `surfer`: none to be seen with its board; `body` the model whose
   * hands they are; `groove` the board's own; `drops` where the board's drops go, for the hands'; `surfaceAt` the drawn water's height,
   * where it is not the sea's own (the Wave Pool).
   */
  update(time: number, surfer: Readonly<RiderVisualState> | undefined, body: Object3D | undefined, sea: PaddleSea, groove: BoardGrooveView, drops?: HandDrops, surfaceAt?: (x: number, z: number) => number): void {
    const lies = surfer !== undefined && LIES.includes(surfer.phase);
    if (this.awake && (sea !== this.sea || body !== this.body)) this.sleep();
    if (!this.awake && !(lies && this.drawn)) return;
    // Once no number, for ever none: such a picture is not taken.
    if (!this.drawn || !surfer || ![time, ...surfer.boardPosition, ...surfer.boardQuaternion].every(Number.isFinite)) {
      this.sleep();
      return;
    }
    // A pause: the last picture stands.
    if (this.awake && time === this.time) return;
    if (!this.awake) {
      this.awake = true;
      this.sea = sea;
      this.water.clear();
      this.here = 1;
      this.time = time;
    }
    let dt = time - this.time;
    this.time = time;
    this.here = toward(this.here, lies ? 1 : 0, dt / (surfer.phase === 'fallen' ? GOES.fallen : GOES.stood));
    if (this.here <= 0) {
      this.sleep();
      return;
    }
    this.read(surfer, body, sea, lies, surfaceAt);
    if (!this.water.picture(dt, this.moment)) {
      // Anew, after a jump of the board or of the clock too, and up from nothing: a surfer may lie down on a board that planes.
      this.calm = this.alone = this.seen = this.passed = this.wasX = this.wasZ = dt = 0;
      this.stirs = false;
    }
    if (drops) this.water.hit.forEach((speed, side) => { if (speed > 0) throwHandDrops(drops, time, speed, this.hands, side, this.water, this.moment); });
    this.calm = toward(this.calm, 1 - MathUtils.smoothstep(this.water.speed, GOES.from, GOES.to), dt / GOES.fast);
    this.alone = toward(this.alone, cuts(groove) ? 0 : 1, dt / GOES.groove);
    const { highest, idle } = this.water;
    this.stirs = idle < STILL.stroke || highest > (this.stirs ? STILL.goes : STILL.comes);
    this.seen = toward(this.seen, this.stirs ? 1 : 0, dt / (this.stirs ? STILL.within.comes : STILL.within.goes));
    const share = MathUtils.smoothstep(this.here, 0, 1) * this.calm * this.alone * MathUtils.smoothstep(this.seen, 0, 1);
    paddleUniforms.paddleShare.value = share;
    if (share > 0) this.write(surfer);
  }

  /** Nothing of it is left, and the next picture begins anew: also for a surfer who has been put somewhere else. */
  sleep(): void {
    this.awake = false;
    paddleUniforms.paddleShare.value = 0;
  }

  private read(surfer: Readonly<RiderVisualState>, body: Object3D | undefined, sea: PaddleSea, lies: boolean, surfaceAt?: (x: number, z: number) => number): void {
    const { init: { grid }, snapshot: { flow, steep } } = sea;
    const { moment, hands, board, point } = this, { x, y, z } = surfer.boardPosition;
    board.set([x, y, z, ...surfer.boardQuaternion]);
    if (body !== this.body) {
      this.body = body;
      (['left', 'right'] as const).forEach((side, i) => { this.bones[i] = body?.getObjectByName(BONES.fingers[side][MIDDLE_FINGER][0]); });
    }
    for (let i = 0; i < 2; i += 1) {
      const bone = this.bones[i];
      (bone ? bone.getWorldPosition(point) : point.copy(surfer.points[i ? POINT.rightHand : POINT.leftHand])).toArray(hands, i * 3);
    }
    const { cycle, strokes, left, right, leftEffort, rightEffort } = surfer.stroke;
    this.arms[0] = strokes && leftEffort > 0 ? left : Number.NaN;
    this.arms[1] = strokes && rightEffort > 0 ? right : Number.NaN;
    // Of both arms: the sweep of a turn on the spot is as quick, with one; and the cycle stays as it was when they come to rest.
    const both = Number.isFinite(cycle) && this.arms.every((arm) => arm >= 0);
    moment.sprint = both ? MathUtils.clamp((CYCLE.cruise - cycle) / (CYCLE.cruise - CYCLE.sprint), 0, 1) : 0;
    moment.pushes = lies;
    if (this.map?.data !== steep) this.map = steep && new SteepMap(steep);
    moment.heightAt = surfaceAt ?? this.drawnAt;
    moment.depth = moment.heightAt(x, z) - sea.bedAt(x, z);
    const own = this.ownZ(x, z);
    moment.flowX = sampleSurfaceHeight(flow, grid, x, own);
    moment.flowZ = sampleSurfaceFoam(flow, grid, x, own);
  }

  private readonly seaAt = (x: number, z: number): number => sampleCubicHeight(this.sea!.snapshot.surface, this.sea!.init.grid, x, z);
  /** Where the sea has the water that is drawn at (x, z): across shore from there under a steep face. */
  private ownZ(x: number, z: number): number {
    if (this.map) this.stack.at(this.map, x);
    else this.stack.count = 0;
    return this.stack.own(z);
  }
  /** The drawn water's height, as the fine patch's points have it (`wallPoint`). */
  private readonly drawnAt = (x: number, z: number): number => {
    const own = this.ownZ(x, z);
    return this.stack.put(own, this.seaAt(x, own), this.spot).y;
  };

  private write({ boardPosition: { x, y, z } }: Readonly<RiderVisualState>): void {
    const { water, own, slices, wall } = this, { dirX, dirZ } = water, { steep } = this.sea!.snapshot;
    water.write(paddleCells);
    uploadPaddleCells();
    paddleUniforms.paddleOrigin.value.set(water.originX, water.originZ);
    paddleUniforms.paddleMiddle.value.set(water.windowX, water.windowZ);
    paddleUniforms.paddleBoard.value.set(x, z, dirX, dirZ);
    // Its lines stand still in the water and it moves on by whole cells: small patches of white would pulse as the lines ran over them.
    const fromX = x - water.originX, fromZ = z - water.originZ;
    this.passed = MathUtils.euclideanModulo(this.passed + (fromX - this.wasX) * dirX + (fromZ - this.wasZ) * dirZ, LINES);
    this.wasX = fromX;
    this.wasZ = fromZ;
    Object.assign(own, { x: x - this.passed * dirX, z: z - this.passed * dirZ, level: y, dirX, dirZ, time: this.time, wall: steep && wall });
    // Two slices as wide as makes the patch's lines run evenly (`groovePatchBend`).
    for (let i = 0; i < 2; i += 1) {
      const away = i ? -PADDLE_LOOK.behind : PADDLE_LOOK.ahead;
      slices.set([x + away * dirX, z + away * dirZ, dirX, dirZ], i * GROOVE_STRIDE);
      slices[i * GROOVE_STRIDE + 6] = 0.8 * PADDLE_LOOK.aside;
    }
    if (!steep) return;
    // The patch lies on the sea's own places.
    wall.begin({ lanes: steep, seaAt: this.seaAt });
    wall.at(own.x, own.z);
    wall.put(0, slices);
    wall.put(1, slices);
  }

  /** What the fine patch is laid round: the groove, as wide as this water needs while it is seen, or without one this water alone. */
  line(groove: BoardGrooveView): GrooveLine {
    if (this.share <= 0) return groove;
    if (!cuts(groove)) return this.own;
    const { reach } = groove, { x, z, level, dirX, dirZ, time, slices, count, wall } = groove;
    return { x, z, level, dirX, dirZ, time, slices, count, wall, reach: {
      ahead: Math.max(reach.ahead, PADDLE_LOOK.ahead), behind: Math.max(reach.behind, PADDLE_LOOK.behind), left: Math.max(reach.left, PADDLE_LOOK.aside), right: Math.max(reach.right, PADDLE_LOOK.aside),
    } };
  }
}
