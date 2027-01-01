import { MathUtils, Matrix3, Quaternion, Vector2, Vector3, Vector4, type MeshPhysicalMaterial } from 'three';
import type { BoardShape } from '../../physics/boardShape';
import { keepCompiledUniforms } from './keptUniforms';
import { GROOVE, GROOVE_BANK, GROOVE_BANK_AT, GROOVE_SLICES, GROOVE_STRIDE, grooveBankLength, grooveFade } from '../../wave/boardGroove';
import { GrooveOnWall, uploadGrooveOnWall, type GrooveWall } from './grooveOnWall';
import { grooveWallAt, grooveWallUniforms, withBrokenGroove, withBrokenLight } from './grooveWall';
import { grooveTrailTo, grooveTrailUniforms, withMeltingTrail } from './grooveTrail';
import { GROOVE_FOAM, GROOVE_FOAM_AT, GrooveFoam, grooveFoamHere, grooveFoamPars, grooveFoamSeen, grooveFoamUniforms, withAirOnTop, withDeepAir } from './grooveFoam';
import { GROOVE_PATCH, type GrooveReach, groovePatchDiscard, groovePatchHeight, groovePatchMove, groovePatchPars, groovePatchPlace, groovePatchUniforms, groovePatchVertexPars } from './groovePatch';

/**
 * `?boardGroove=on` in the Canyon's Rich water: the fine patch round the board (`groovePatch.ts`) and the groove the board
 * cuts in it, by the law of `src/wave/boardGroove.ts`. Off, no program and no picture changes. It only adds lines, and
 * none that `waterMood.ts` looks for is touched.
 */
export const boardGroove = { on: false, /** `?grooveWall=broken` (`grooveWall.ts`). */ broken: false, /** `?grooveFold=out` (`BoardGrooveView.foldOut`). */ foldOut: false, /** `?boardSplash=engine`: the turn's foam lies in it (`grooveFoam.ts`). */ foam: false, /** `?grooveBank=on`: the water pushed up beside it (`GROOVE_BANK`). */ bank: false, /** `?grooveAir=top`: its foam's bubbles light none of the water under them (`grooveFoam.ts`). */ air: false, /** `?grooveRim=torn`: the white along a turn's outer edge runs out along the path (`BoardGrooveView.runRims`). */ rim: false, /** `?grooveDark=once`: the shade gives way where the ripples are calmed (`grooveCalmOnce`). */ dark: false, /** `?grooveTrail=melts`: the smooth water behind the board melts as it ages (`grooveTrail.ts`). */ trail: false };
const listeners = new Set<() => void>();
/** What the sea's config says, and what the player's row "Water round the board" says. */
let asked = false, wanted = true;

function refresh(): void {
  const on = asked && wanted;
  if (boardGroove.on === on) return;
  boardGroove.on = on;
  for (const listener of listeners) listener();
}

/** Called whenever the switch changes: the water's Rich program compiles again. */
export function onBoardGrooveChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The switch as a sea's config says (absent: off). */
export function applyBoardGrooveConfig(config: { boardGroove?: 'on'; grooveWall?: 'broken'; grooveFold?: 'out'; grooveBank?: 'on'; grooveAir?: 'top'; grooveRim?: 'torn'; grooveDark?: 'once'; grooveTrail?: 'melts' } | undefined): void {
  asked = config?.boardGroove === 'on';
  boardGroove.foldOut = config?.grooveFold === 'out';
  const broken = config?.grooveWall === 'broken', bank = config?.grooveBank === 'on', air = config?.grooveAir === 'top', rim = config?.grooveRim === 'torn', dark = config?.grooveDark === 'once', trail = config?.grooveTrail === 'melts';
  const changed = (boardGroove.broken !== broken || boardGroove.bank !== bank || boardGroove.air !== air || boardGroove.rim !== rim || boardGroove.dark !== dark || boardGroove.trail !== trail) && boardGroove.on;
  boardGroove.broken = broken;
  boardGroove.bank = bank;
  boardGroove.air = air;
  boardGroove.rim = rim;
  boardGroove.dark = dark;
  boardGroove.trail = trail;
  refresh();
  if (changed && boardGroove.on) for (const listener of listeners) listener();
}

/** The player's row, from the next picture; nothing without the switch. */
export function setBoardGrooveWanted(on: boolean): void {
  wanted = on;
  refresh();
}

/** `?boardSplash=engine`: the foam of a turn lies in the groove from now on, or no longer. */
export function setGrooveFoam(foam: boolean): void {
  if (boardGroove.foam === foam) return;
  boardGroove.foam = foam;
  if (boardGroove.on) for (const listener of listeners) listener();
}

/** The Rich program's cache-key part: empty with the switch off. */
export function boardGrooveProgramKey(): string {
  return boardGroove.on ? `-groove${boardGroove.broken ? '-broken' : ''}${boardGroove.foam ? '-foam' : ''}${boardGroove.bank ? '-bank' : ''}${boardGroove.air ? '-air' : ''}${boardGroove.rim ? '-rim' : ''}${boardGroove.dark ? '-dark' : ''}${boardGroove.trail ? '-trail' : ''}` : '';
}

/** Places along the hull, tail to nose, whose half width and bottom the program knows. */
const HULL_PLACES = 17;

/** What `BoardGrooveView.foldOut` works in: by slice the most the groove may be deep, m, and how hard it may look; and the path's ways on both sides of a mark. */
const FOLD = { depth: new Float32Array(GROOVE_SLICES), look: new Float32Array(GROOVE_SLICES) };
const WAY = { a: { x: 0, z: 0 }, b: { x: 0, z: 0 } };

/**
 * The groove as this picture draws it: the ride's slices (`BoardGroove.pack`), those along the hull carried with the drawn
 * board, those in the water aged from the snapshot's moment to the picture's.
 */
export class BoardGrooveView {
  /** The slices for the program, `GROOVE_STRIDE` numbers each; `count` of them. */
  readonly slices = new Float32Array(GROOVE_SLICES * GROOVE_STRIDE);
  count = 0;
  /** How much each slice belongs to a hard turn, 0 to 1 (`GROOVE_LOOK.hard`): the rest is drawn soft. */
  readonly hard = new Float32Array(GROOVE_SLICES);
  /** The same for its foam. */
  readonly foam = new Float32Array(GROOVE_SLICES);
  /** `?grooveFold=out`: by slice, 1 where the path turns wider than the groove is, 0 where it folds. */
  readonly fold = new Float32Array(GROOVE_SLICES).fill(1);
  /** The marks of the picture before, newest first: when each was left, s, and its `fold`; how many. */
  private readonly born = new Float64Array(GROOVE_SLICES);
  private readonly was = new Float32Array(GROOVE_SLICES);
  private folds = 0;
  /** `?grooveBank=on`: by slice, the section of the water pushed up beside it, m², over 0 to the left (`GrooveSlice.bank`). */
  readonly bank = new Float32Array(GROOVE_SLICES);
  /** `?grooveRim=torn`: how much white each slice has along its left and its right edge, 0 to 1 (`runRims`). */
  readonly rims = new Float32Array(GROOVE_SLICES * 2);
  /** `?boardSplash=engine`: what fed it, and by slice how strongly and at which way (`grooveFoam.ts`). */
  readonly fed = new GrooveFoam();
  readonly lies = new Float32Array(GROOVE_SLICES * 2);
  x = 0;
  z = 0;
  dirX = 0;
  dirZ = 1;
  time = 0;
  /** The board's mean speed over its marks, m/s: a slow one cuts clear water, a fast one leaves it white. */
  speed = 0;
  readonly reach: GrooveReach = { ahead: 0, behind: 0, left: 0, right: 0 };
  /** `?canyonFace=steep`: the slices on the sea's own places, where the patch is laid; absent without a wall (`grooveOnWall.ts`). */
  wall?: GrooveOnWall;
  /** The drawn board: its place, its turn, its length, and its half width and bottom at each of `HULL_PLACES`. */
  readonly at = new Vector3();
  /** Its height, m. */
  get level(): number {
    return this.at.y;
  }
  readonly turn = new Quaternion();
  readonly length: number;
  readonly hull: Vector2[];

  constructor(shape: Pick<BoardShape, 'length' | 'curves'>) {
    this.length = shape.length;
    this.hull = Array.from({ length: HULL_PLACES }, (_, k) => {
      const s = k / (HULL_PLACES - 1);
      return new Vector2(shape.curves.width(s) / 2, shape.curves.rocker(s));
    });
  }

  /**
   * `packed`, `count`: the snapshot's; `lag` s from its moment to the drawn one (under 0: drawn behind it); `offset`
   * the drawn board over the snapshot's, m; `pose` the drawn board's place and turn (x, y, z, quaternion); `on` the steep face, in a sea that has it.
   */
  update(packed: ArrayLike<number>, count: number, time: number, lag: number, offset: { x: number; z: number }, pose: ArrayLike<number>, on?: GrooveWall): void {
    const dt = time - this.time;
    const had = this.speed > 0 && dt >= 0 && dt < 0.5;
    this.time = time;
    this.x = pose[0];
    this.z = pose[2];
    this.at.set(pose[0], pose[1], pose[2]);
    this.turn.set(pose[3], pose[4], pose[5], pose[6]);
    const [qx, qy, qz, qw] = [pose[3], pose[4], pose[5], pose[6]];
    const noseX = 2 * (qx * qz + qw * qy);
    const noseZ = 1 - 2 * (qx * qx + qy * qy);
    const level = Math.hypot(noseX, noseZ);
    const { slices, reach } = this;
    if (!on) this.wall = undefined;
    else (this.wall ??= new GrooveOnWall()).begin(on);
    const { wall } = this;
    wall?.at(this.x, this.z);
    let n = 0;
    let sumX = 0;
    let sumZ = 0;
    let path = 0;
    let first = -1;
    let broken = false;
    // `?grooveBank=on`: what stood beside the hull as the board came up, all of one age (`BoardGroove`): no part of the path behind it.
    const wake = boardGroove.bank && count >= GROOVE.live && packed[11] > 0 && packed[11] === packed[(GROOVE.live - 2) * GROOVE_STRIDE + 11] ? GROOVE.live - 1 : 0;
    for (let i = 0; i < count; i += 1) {
      const o = i * GROOVE_STRIDE;
      const live = packed[o + 11] < 0;
      const age = live ? 0 : packed[o + 11] + lag;
      const hull = live || i < wake;
      // A mark the drawn board has not reached yet, or one already gone.
      if (!live && (age <= 0 || age > GROOVE.fade.to + GROOVE.every)) continue;
      const to = n * GROOVE_STRIDE;
      // One left this very moment can lie a finger's width ahead of the drawn tail: two pieces of the groove over each other.
      // (`?grooveBank=on`: not the end of an older groove the board has come down on, which has no piece to it: it went and came back.)
      if (!hull && first < 0 && n > 0 && !(boardGroove.bank && packed[o + 6] < 0)) {
        const tail = to - GROOVE_STRIDE;
        if ((slices[tail] - packed[o]) * slices[tail + 2] + (slices[tail + 1] - packed[o + 1]) * slices[tail + 3] < GROOVE_LOOK.past) {
          broken ||= packed[o + 6] < 0;
          continue;
        }
      }
      for (let k = 0; k < GROOVE_STRIDE; k += 1) slices[to + k] = packed[o + k];
      this.bank[n] = boardGroove.bank ? packed[GROOVE_BANK_AT + i] ?? 0 : 0;
      if (broken) slices[to + 6] = -Math.abs(slices[to + 6]);
      broken = false;
      slices[to] += live ? offset.x : 0;
      slices[to + 1] += live ? offset.z : 0;
      slices[to + 11] = age;
      if (!hull) {
        if (first < 0) first = n;
      }
      wall?.put(n, slices);
      if (!hull && first < n) path += this.far(n, n - 1);
      sumX += slices[to + 2] * grooveFade(age);
      sumZ += slices[to + 3] * grooveFade(age);
      n += 1;
    }
    if (wall) {
      wall.bend(slices, n);
      sumX = sumZ = 0;
      for (let i = 0; i < n; i += 1) {
        const kept = grooveFade(slices[i * GROOVE_STRIDE + 11]);
        sumX += wall.ways[i * 4] * kept;
        sumZ += wall.ways[i * 4 + 1] * kept;
      }
    }
    this.count = n;
    const lasted = first < 0 ? 0 : slices[(n - 1) * GROOVE_STRIDE + 11] - slices[first * GROOVE_STRIDE + 11];
    // The marks come and go 24 times a second, and with them this mean: eased, or a picture's look jumps.
    const speed = lasted > 0.08 ? path / lasted : 0;
    this.speed = had && speed > 0 ? this.speed + (speed - this.speed) * (1 - Math.exp(-dt / GROOVE_LOOK.hard.settle)) : speed;
    if (first >= 0) this.runOut(first, n);
    this.harden(n);
    if (boardGroove.rim) this.runRims(first, n);
    if (boardGroove.foam) this.feed(first, n);
    if (boardGroove.foldOut && first >= 0) this.foldOut(first, n, dt);
    if (boardGroove.bank) this.bankEnds(first, n);
    // The patch lies along the groove as a whole, not along the nose: a second of a hard turn bends by a right angle.
    const sum = Math.hypot(sumX, sumZ);
    if (sum > 0.1) {
      this.dirX = sumX / sum;
      this.dirZ = sumZ / sum;
    } else if (level > 0.1) {
      this.dirX = noseX / level;
      this.dirZ = noseZ / level;
    }
    const ahead = level > 0.1 ? 1.5 * Math.abs(noseX * this.dirX + noseZ * this.dirZ) / level : 1.5;
    const aside = 0.6 + (level > 0.1 ? Math.abs(noseX * this.dirZ - noseZ * this.dirX) / level : 0);
    Object.assign(reach, { ahead, behind: ahead, left: aside, right: aside });
    for (let i = 0; i < n; i += 1) {
      const to = i * GROOVE_STRIDE;
      const age = slices[to + 11];
      const dx = slices[to] - this.x;
      const dz = wall ? wall.slices[to + 1] - wall.own : slices[to + 1] - this.z;
      const along = dx * this.dirX + dz * this.dirZ;
      if (along < -GROOVE_PATCH.behind) continue;
      const across = dx * this.dirZ - dz * this.dirX;
      const half = (Math.abs(slices[to + 6]) / 2 + GROOVE.widen * age + 0.1) * (wall ? wall.ways[i * 4 + 2] : 1);
      reach.ahead = Math.max(reach.ahead, along);
      reach.behind = Math.max(reach.behind, -along);
      const bank = this.bank[i], wide = bank === 0 ? 0 : GROOVE_LOOK.bank.lengths * grooveBankLength(bank, Math.abs(slices[to + 6]), age);
      reach.left = Math.max(reach.left, across + half + (bank > 0 ? wide : 0));
      reach.right = Math.max(reach.right, half - across + (bank < 0 ? wide : 0));
    }
    reach.behind = Math.min(GROOVE_PATCH.behind, reach.behind + GROOVE_PATCH.margin);
    reach.left = Math.min(GROOVE_PATCH.aside, reach.left + GROOVE_PATCH.margin);
    reach.right = Math.min(GROOVE_PATCH.aside, reach.right + GROOVE_PATCH.margin);
  }

  /** How far it is from slice `a` to slice `b`, m: on the steep face along it. */
  private far(a: number, b: number): number {
    const { slices, wall } = this;
    return wall ? wall.far(slices, a, b) : Math.hypot(slices[a * GROOVE_STRIDE] - slices[b * GROOVE_STRIDE], slices[a * GROOVE_STRIDE + 1] - slices[b * GROOVE_STRIDE + 1]);
  }

  /**
   * Where the board came up out of the water, or its cut grew shallow all at once, the groove runs out: from its newer end
   * its depth grows by at most `GROOVE_LOOK.runOut` per metre. Without it the groove ended like a tube cut through.
   */
  private runOut(first: number, n: number): void {
    const { slices } = this;
    const deep = (i: number) => Math.max(slices[i * GROOVE_STRIDE + 4], slices[i * GROOVE_STRIDE + 5]);
    // With no board in the water the newest mark is the end.
    let most = first > 0 ? deep(first - 1) : 0;
    for (let i = first; i < n; i += 1) {
      const o = i * GROOVE_STRIDE;
      most = i === 0 || slices[o + 6] < 0 ? 0 : most + GROOVE_LOOK.runOut * this.far(i, i - 1);
      const cut = deep(i);
      if (cut > most) for (const k of [4, 5, 7, 8, 9]) slices[o + k] *= most / cut;
      else most = cut;
    }
  }

  /** The path's way `half` m from mark `i` toward the newer (-1) or the older (1), into `way`, up to a cut link; how far that is, m. */
  private wayAt(i: number, to: -1 | 1, half: number, first: number, n: number, way: { x: number; z: number }): number {
    const { slices } = this, cut = (k: number) => slices[k * GROOVE_STRIDE + 6] < 0;
    let k = i, far = 0;
    way.x = slices[i * GROOVE_STRIDE + 2]; way.z = slices[i * GROOVE_STRIDE + 3];
    while (far < half && (to < 0 ? k > first && !cut(k) : k < n - 1 && !cut(k + 1))) {
      const next = k + to, long = this.far(k, next), part = Math.min(1, (half - far) / Math.max(1e-6, long)), o = next * GROOVE_STRIDE;
      way.x += (slices[o + 2] - way.x) * part; way.z += (slices[o + 3] - way.z) * part;
      far += long * part; k = next;
    }
    return far;
  }

  /**
   * `?grooveFold=out`: a groove is a section drawn along the board's path, and that holds while the path turns wider than the groove is.
   * In a very tight turn at the top the tail turns within the groove's own width: its inner edge stands still and then runs back
   * (`grooveFolds` cuts the link there), and what was drawn were smooth walls ending square, a glassy triangle at the crest. Toward such a
   * spot the groove now runs out from both sides as it does where the board came up, and what is hard in it goes over into the soft.
   * Its foam stays: that water is churned. Where the path never turns so tightly nothing changes.
   */
  private foldOut(first: number, n: number, dt: number): void {
    const { slices, hard, foam, fold } = this;
    const cutBefore = (i: number) => slices[i * GROOVE_STRIDE + 6] < 0;
    // Only marks: along the hull the slices' ways are those of its places, which a turning board moves each its own way.
    for (let i = first; i < n; i += 1) {
      const o = i * GROOVE_STRIDE, half = Math.abs(slices[o + 6]) / 2 + GROOVE.widen * slices[o + 11] + GROOVE.wall;
      if ((i > first && cutBefore(i)) || (i + 1 < n && cutBefore(i + 1))) { fold[i] = 0; continue; }
      // The path's radius over a stretch as long as the groove is wide: from mark to mark it is noise where they lie close.
      const newer = this.wayAt(i, -1, half, first, n, WAY.a), older = this.wayAt(i, 1, half, first, n, WAY.b), [a, b] = [WAY.a, WAY.b];
      const bend = Math.abs(Math.atan2(a.x * b.z - a.z * b.x, a.x * b.x + a.z * b.z));
      fold[i] = MathUtils.smoothstep(Math.max(2 * half, newer + older), half * bend, 2 * half * bend);
    }
    // A mark that comes or a link that is cut changes it from one picture to the next: each mark goes over in `GROOVE_LOOK.folds` s.
    const { born, was } = this, step = dt >= 0 && dt < 0.5 ? dt / GROOVE_LOOK.folds : 1;
    let k = 0;
    for (let i = first; i < n; i += 1) {
      const birth = this.time - slices[i * GROOVE_STRIDE + 11];
      while (k < this.folds - 1 && born[k] > birth + GROOVE.every / 4) k += 1;
      // A new mark begins as the newest one before it was.
      if (this.folds > 0) fold[i] = MathUtils.clamp(fold[i], was[k] - step, was[k] + step);
    }
    this.folds = n - first;
    for (let i = first; i < n; i += 1) { born[i - first] = this.time - slices[i * GROOVE_STRIDE + 11]; was[i - first] = fold[i]; }
    const deep = (i: number) => Math.max(slices[i * GROOVE_STRIDE + 4], slices[i * GROOVE_STRIDE + 5]);
    const { depth: most, look } = FOLD;
    for (let i = first; i < n; i += 1) {
      // Near 1 it holds no neighbour back either.
      most[i] = fold[i] * deep(i) + MathUtils.smoothstep(fold[i], 0.9, 1);
      look[i] = fold[i];
    }
    const { runOut, hard: { over } } = GROOVE_LOOK;
    for (let i = first + 1; i < n; i += 1) {
      const far = this.far(i, i - 1);
      most[i] = Math.min(most[i], most[i - 1] + runOut * far);
      look[i] = Math.min(look[i], look[i - 1] + far / over);
    }
    for (let i = n - 2; i >= first; i -= 1) {
      const far = this.far(i, i + 1);
      most[i] = Math.min(most[i], most[i + 1] + runOut * far);
      look[i] = Math.min(look[i], look[i + 1] + far / over);
    }
    for (let i = first; i < n; i += 1) {
      const cut = deep(i);
      if (cut > most[i]) for (const k of [4, 5, 7, 8, 9]) slices[i * GROOVE_STRIDE + k] *= most[i] / cut;
      hard[i] *= look[i];
      foam[i] *= look[i];
      this.bank[i] *= look[i];
    }
  }

  /**
   * `?grooveBank=on`: the bank runs out along the path over `GROOVE_LOOK.bank.ends` m: at its oldest mark, and where the board has left the water, there
   * within `GROOVE_BANK.leaves` s and not in one picture. At a link cut for a fold `foldOut` has eased it out already; without that switch it ends there too.
   */
  private bankEnds(first: number, n: number): void {
    if (first < 0) return;
    const { bank, slices } = this, { ends } = GROOVE_LOOK.bank, folds = !boardGroove.foldOut;
    const age = (i: number) => slices[i * GROOVE_STRIDE + 11], cut = (i: number) => slices[i * GROOVE_STRIDE + 6] < 0;
    const keep = (i: number, far: number, gone: number) => { bank[i] *= 1 - MathUtils.smoothstep(gone, 0, GROOVE_BANK.leaves) * (1 - MathUtils.smoothstep(far, 0, ends)); };
    // How long the board stayed out after a mark, s: to the next one, or till now. The slices along the hull have no age.
    for (let i = first, far = 0, gone = age(0) > 0 ? age(first) : 0; i < n; i += 1) {
      if (i > first) far += this.far(i, i - 1);
      const out = cut(i) ? age(i) - (i > 0 ? age(i - 1) : 0) : 0;
      if (cut(i) && (folds || out > 1.2 * GROOVE.every)) { far = 0; gone = folds ? 1 : out; }
      keep(i, far, gone);
    }
    for (let i = n - 1, far = 0; i >= first; i -= 1) {
      if (i < n - 1) far = folds && cut(i + 1) ? 0 : far + this.far(i, i + 1);
      keep(i, far, 1);
    }
  }

  /** `hard` for the first `n` slices: from how tightly the path bends over `along` m on both sides, how deep it was cut there, and the speed. */
  private harden(n: number): void {
    const { slices, hard } = this;
    const { along, bend, cut, speed, over, foam } = GROOVE_LOOK.hard;
    const fast = MathUtils.smoothstep(this.speed, speed.from, speed.to);
    const far = (i: number, k: number) => this.far(i, k);
    for (let i = 0; i < n; i += 1) {
      let from = i;
      let to = i;
      while (from > 0 && far(from, i) < along) from -= 1;
      while (to < n - 1 && far(to, i) < along) to += 1;
      let deep = 0;
      for (let k = from; k <= to; k += 1) deep = Math.max(deep, slices[k * GROOVE_STRIDE + 4], slices[k * GROOVE_STRIDE + 5]);
      const [a, b] = [from * GROOVE_STRIDE, to * GROOVE_STRIDE];
      const turned = Math.abs(Math.atan2(slices[a + 2] * slices[b + 3] - slices[a + 3] * slices[b + 2], slices[a + 2] * slices[b + 2] + slices[a + 3] * slices[b + 3]));
      const tight = turned / Math.max(along, far(from, to));
      hard[i] = fast * MathUtils.smoothstep(tight, bend.from, bend.to) * MathUtils.smoothstep(deep, cut.from, cut.to);
    }
    // A turn's bend ends from one mark to the next. What is hard stays so, and goes over into the soft along the path.
    // Its foam goes sooner: farther on the board is coming up, and the shallow side is the other one.
    this.foam.set(hard);
    for (const [list, reach] of [[hard, over], [this.foam, foam]] as const) {
      for (let i = 1; i < n; i += 1) list[i] = Math.max(list[i], list[i - 1] - far(i, i - 1) / reach);
      for (let i = n - 2; i >= 0; i -= 1) list[i] = Math.max(list[i], list[i + 1] - far(i, i + 1) / reach);
    }
  }

  /**
   * `?grooveRim=torn`: `rims` for the first `n` slices. The white along the outer edge goes by which side is the shallow one, how deep the cut is and how much of
   * a turn it is, and each of them can turn over from one slice to the next: the band stopped there, cut off along that slice. Here it is their mean over
   * `GROOVE_LOOK.white.runs` m of the path to each side, so it runs out and its lace tears open. Past the newest mark of a board that has left the water there is none.
   */
  private runRims(first: number, n: number): void {
    const { slices, rims } = this, { turn, cut, runs } = GROOVE_LOOK.white;
    const white = (i: number, side: number) => {
      const o = i * GROOVE_STRIDE, left = slices[o + 4], right = slices[o + 5];
      return MathUtils.smoothstep(slices[o + 10], turn.from, turn.to) * MathUtils.smoothstep(Math.max(left, right), cut.from, cut.to) * MathUtils.smoothstep(side ? left - right : right - left, -SHALLOW, SHALLOW);
    };
    for (let side = 0; side < 2; side += 1) {
      for (let i = 0; i < n; i += 1) {
        let sum = 0, all = 0;
        for (const to of [-1, 1]) {
          let way = 0, was = white(i, side);
          for (let k = i + to; way < runs; k += to) {
            if (k < 0 || k >= n) {
              if (k < 0 && first === 0) all += runs - way;
              break;
            }
            const far = this.far(Math.max(k, k - to), Math.min(k, k - to)), next = white(k, side), part = far > 0 ? Math.min(1, (runs - way) / far) : 1, end = was + (next - was) * part;
            sum += 0.5 * (was + end) * far * part;
            all += far * part;
            way += far;
            was = next;
          }
        }
        rims[2 * i + side] = all > 0 ? sum / all : white(i, side);
      }
    }
  }

  /** `lies` for the first `n` slices, the marks from `first` on: under the hull there is none but at the tail, which is the last slice before them. */
  private feed(first: number, n: number): void {
    const { slices, lies } = this, tail = Math.max(0, first - 1), [whole, none] = GROOVE_FOAM.behind;
    let gone = 0, sinceEnd = first > 0 ? Infinity : 0;
    for (let i = 0; i < n; i += 1) {
      if (i > tail) gone += this.far(i, i - 1);
      if (i > 0) sinceEnd = slices[i * GROOVE_STRIDE + 6] < 0 ? 0 : sinceEnd + this.far(i, i - 1);
      this.fed.at(this.time - slices[i * GROOVE_STRIDE + 11], lies, 2 * i);
      // It fades with its mark as well as with the way: after a fall the marks stand close together, and each was taken away with its foam still whole, a straight edge going up the wall.
      lies[2 * i] *= first < 0 || i < tail ? 0 : (1 - MathUtils.smoothstep(gone, whole, none)) * MathUtils.smoothstep(sinceEnd, 0, GROOVE_FOAM.begins) * grooveFade(slices[i * GROOVE_STRIDE + 11]);
    }
  }

  clear(): void {
    this.fed.clear();
    this.count = 0;
  }
}

const n = (value: number): string => (Number.isInteger(value) ? value.toFixed(1) : String(value));

/** How the groove is lit, and where it gives way. */
export const GROOVE_LOOK = {
  /** The shade at its deepest, reached at `full` m of depth. */
  shade: 0.35,
  full: 0.2,
  /** A mark counts once the board's tail is this far past it, m. */
  past: 0.04,
  /** The most a groove deepens per metre from where it ends toward its older part: 25 cm deep half a metre on. */
  runOut: 0.5,
  /** `?grooveFold=out`: a mark goes over from whole to folded, or back, in so many seconds at the least. */
  folds: 0.12,
  /**
   * On the walls of a hard turn, from `from` to `to` steep (tangent), the ripples go down to `left` of themselves, as on
   * freshly cut water. In full, each flashed once where the dark wall bends into the bottom: a row of ticks like a zip.
   */
  calm: { from: 0.1, to: 0.45, left: 0.1 },
  /**
   * Behind a board that does not turn hard the hull has wiped the small ripples out: over the whole width of a groove cut
   * `from` to `to` m deep they go down to `calm.left`, and come back as it fades. Left on, they ran on through a slow
   * turn's deep hollow and were bent by it like uneven glass.
   */
  fresh: { from: 0.01, to: 0.05 },
  /** A wall this steep (tangent) lies in the same shade: lit in full, the far wall of a slow board's groove was a bright tube. */
  side: { from: 0.2, to: 0.8 },
  /**
   * With `?grooveDark=once` a wall steeper than `from` to `to` (tangent) mirrors no sun: from where its ripples begin to be calmed (`calm`), nothing breaks
   * the mirror up. Where such a wall leaned to the sun all of it lit up at once, and two white blades with teeth stood in the water behind a hard turn.
   */
  sun: { from: 0.1, to: 0.3 },
  /** How much brighter the water stands at the groove's edges, in full at `raised` m and over: thin water lets the sun through. */
  edge: 1,
  raised: 0.08,
  /**
   * A small lip along each edge, `high` m, a bump `wide` m to each side, for a groove deeper than `from` to `to` m, gone
   * in about `gone` s: some 18 degrees steep, so that also a shallow groove shows a light and a dark line. Drawn only:
   * it stays inside the 2 cm the law is good to. The edge's light is for shallow grooves: from `deep.from` to `deep.to` m
   * it goes down to `dim`, where it made the far wall a bright tube.
   */
  lip: { high: 0.015, wide: 0.04, from: 0.015, to: 0.05, gone: 0.4, deep: { from: 0.08, to: 0.16 }, dim: 0.15 },
  /**
   * The foam (step 4). In a turn (`turn`: the share of a turn's cut) that cuts `cut.from` to `cut.to` m deep (a fast
   * straight board wobbles as tightly, 7 cm deep), and from `speed.from` to `speed.to` m/s, a white band `band` m wide lies along the outer
   * edge, the shallow side, and the middle stays clean; where a groove from `deep.from` to `deep.to` m deep has come up
   * again, a little on the hump: a slow board's, not a fast flat one's, which is too shallow. The band is young, churned foam: `air`.
   * `?grooveRim=torn`: along the path the band is the mean over `runs` m to each side (`BoardGrooveView.runRims`).
   */
  white: { speed: { from: 5, to: 7 }, turn: { from: 0.35, to: 0.8 }, cut: { from: 0.1, to: 0.18 }, band: 0.3, bright: 1.1, deep: { from: 0.1, to: 0.25 }, hump: 0.85, air: 0.3, runs: 0.9 },
  /**
   * What counts as a hard turn: a path that bends this tightly (1/m) over `along` m to each side, cut this deep (m), at
   * this mean speed (m/s); from there it goes over into the soft along `over` m of the path, its foam along `foam` m; the speed is eased over `settle` s. The rest, a slow board and a straight one, is drawn `soft`.
   */
  hard: { along: 0.7, bend: { from: 0.03, to: 0.07 }, cut: { from: 0.06, to: 0.09 }, speed: { from: 5.3, to: 6.3 }, over: 1.2, foam: 0.35, settle: 0.25 },
  /**
   * Behind a board that does not turn hard the water is only a little smoother and darker, with no line to point at: its
   * walls lit no steeper than `slope` (tangent), so that the ripples, some 0.1 to 0.2 steep, still turn it to the sun as
   * they do beside it; each edge blended over `blend` m more; `line`, how much is left of the lip, the edge's light and
   * the foam; and `shade` of a turn's shade. Its depth is the law's.
   */
  soft: { slope: 0.15, blend: 0.12, line: 0, shade: 0.5 },
  /**
   * `?grooveBank=on`: the patch reaches so many of its lengths out over the bank; along the path the bank runs out over `ends` m. It gives way to the drawn board: under it and up to `beside[0]` m beside its rail or behind its tail it stays under the bottom's plane, from `beside[1]` m on it is free.
   */
  bank: { lengths: 4, ends: 0.8, beside: [0.03, 0.2] },
  /** Over these slopes of the wave (tangent), and between these values of its foam, it fades out. */
  steep: { from: 1.3, to: 1.9 },
  foam: { from: 0.7, to: 1.3 },
  /** The steepest the wall is lit as (tangent): a steeper one is a black line from above. */
  wall: 1.5,
} as const;

/** The slices as the program reads them: three vec4 each, `BoardGroove.pack`'s order. */
export const grooveUniforms = {
  grooveSlices: { value: Array.from({ length: GROOVE_SLICES * 3 }, () => new Vector4()) },
  grooveCount: { value: 0 },
  /** How white this speed leaves a turn's outer edge, 0 to 1. */
  grooveWhite: { value: 0 },
  /** `BoardGrooveView.hard` and `foam` by turns, and `GROOVE_LOOK.soft` (slope, blend, line, shade). */
  grooveHard: { value: new Float32Array(GROOVE_SLICES * 2) },
  grooveSoft: { value: new Vector4(GROOVE_LOOK.soft.slope, GROOVE_LOOK.soft.blend, GROOVE_LOOK.soft.line, GROOVE_LOOK.soft.shade) },
  /** The drawn board (`BoardGrooveView`): its place, its axes (columns: left, up, nose), its half width and bottom from tail to nose, its length. */
  grooveBoardAt: { value: new Vector3() },
  grooveBoardAxes: { value: new Matrix3() },
  grooveHull: { value: Array.from({ length: HULL_PLACES }, () => new Vector2()) },
  grooveBoardLength: { value: 1 },
  /** The shade in the hollow, the light on the raised edge, and the steepest the wall is lit as (`GROOVE_LOOK`). */
  grooveLight: { value: new Vector3(GROOVE_LOOK.shade, GROOVE_LOOK.edge, GROOVE_LOOK.wall) },
};

const axis = [new Vector3(), new Vector3(), new Vector3()] as const;

/** `?grooveBank=on`: `BoardGrooveView.bank`. */
const grooveRimUniforms = { grooveRims: { value: new Float32Array(GROOVE_SLICES * 2) } };
const grooveBankUniforms = { grooveBankOf: { value: new Float32Array(GROOVE_SLICES) } };

/** The slices and the board for the next picture. */
export function uploadGroove(view: Readonly<BoardGrooveView>): void {
  grooveUniforms.grooveCount.value = view.count;
  grooveWallAt(view.time);
  grooveTrailTo(view.time);
  for (let i = 0; i < view.count; i += 1) {
    grooveUniforms.grooveHard.value[i * 2] = view.hard[i];
    grooveUniforms.grooveHard.value[i * 2 + 1] = view.foam[i];
  }
  grooveFoamUniforms.grooveFed.value.set(view.lies);
  grooveBankUniforms.grooveBankOf.value.set(view.bank);
  grooveRimUniforms.grooveRims.value.set(view.rims);
  const { from, to } = GROOVE_LOOK.white.speed;
  grooveUniforms.grooveWhite.value = MathUtils.smoothstep(view.speed, from, to);
  for (let k = 0; k < view.count * 3; k += 1) grooveUniforms.grooveSlices.value[k].fromArray(view.slices, k * 4);
  if (view.wall) uploadGrooveOnWall(view.wall, view.count);
  grooveUniforms.grooveBoardAt.value.copy(view.at);
  const [x, y, z] = axis;
  x.set(1, 0, 0).applyQuaternion(view.turn);
  y.set(0, 1, 0).applyQuaternion(view.turn);
  z.set(0, 0, 1).applyQuaternion(view.turn);
  grooveUniforms.grooveBoardAxes.value.set(x.x, y.x, z.x, x.y, y.y, z.y, x.z, y.z, z.z);
  for (const [k, place] of grooveUniforms.grooveHull.value.entries()) place.copy(view.hull[k]);
  grooveUniforms.grooveBoardLength.value = view.length;
}

/**
 * On the shallow side the board's edge is out of the water: the white, the lip and its light begin at the back third of the board
 * and grow to full over this distance, m.
 */
const GROWS = 0.5;

/** A side counts as the shallow one from so many m less deep than the other. */
const SHALLOW = 0.02;

/** `grooveSlice` and `grooveAt` (`src/wave/boardGroove.ts`) in GLSL. */
export const groovePars = /* glsl */ `
uniform vec4 grooveSlices[ ${GROOVE_SLICES * 3} ];
uniform int grooveCount;
uniform float grooveWhite;
uniform vec2 grooveHard[ ${GROOVE_SLICES} ];
uniform vec4 grooveSoft;
uniform vec3 grooveLight;
uniform vec3 grooveBoardAt;
uniform mat3 grooveBoardAxes;
uniform vec2 grooveHull[ ${HULL_PLACES} ];
uniform float grooveBoardLength;
/** How far the shallow side's edge has grown here, 0 beside the front of the board to 1 (GROWS). */
float grooveGrown = 1.0;
/** How much the hull has wiped the small ripples out here (GROOVE_LOOK.fresh), 0 to 1. */
float grooveWiped = 0.0;
/** trim: what is drawn on top of the law (GROOVE_LOOK): the lip, m; the edge's light, 0 to 1; the foam; how hard the turn is. */
float grooveSlice( float across, vec4 b, vec4 c, vec2 hardness, out vec4 trim ) {
  float hard = hardness.x;
  float width = max( 0.05, b.z );
  float t = max( 0.0, c.w );
  float edge = 0.5 * width + ${n(GROOVE.widen)} * t;
  float place = clamp( across / edge, -1.0, 1.0 );
  float depth = mix( b.y, b.x, 0.5 * ( place + 1.0 ) );
  float omega = ${n(GROOVE.rate)} * sqrt( ${n(9.81 * Math.PI)} / width );
  float early = max( 0.0, 1.0 - ${n(GROOVE.lag)} * place * place );
  float phase = omega * t * early;
  float gone = t * early / ( ${n(GROOVE.last)} * sqrt( width ) );
  gone *= gone; gone *= gone; gone *= gone;
  float inside = exp( - min( gone, 60.0 ) );
  float beside = 1.0 / ( 1.0 + t * t * ${n(1 / GROOVE.sides ** 2)} );
  float peak = ${n(GROOVE.turnTime)} * sqrt( width );
  float x = t * early / peak;
  float flat_ = sin( phase ) / omega * inside;
  float push = mix( flat_, ${n(GROOVE.turnPush)} * peak * x * exp( 0.5 - 0.5 * x * x ), c.z );
  float bottom = - ( depth * cos( phase ) * inside + b.w * push ) * mix( beside, 1.0, early );
  float plain = smoothstep( ${n(GROOVE.hump.deep.from)}, ${n(GROOVE.hump.deep.to)}, max( b.x, b.y ) ) * ( 1.0 - smoothstep( ${n(GROOVE.hump.turn.from)}, ${n(GROOVE.hump.turn.to)}, c.z ) );
  float most = ${n(GROOVE.hump.ahead)} - ${n(GROOVE.hump.ahead - GROOVE.hump.even)} * plain - depth * beside;
  float close = max( 0.0, 1.0 - abs( most - bottom ) * ${n(1 / GROOVE.hump.soft)} );
  bottom = min( most, bottom ) - close * close * ${n(GROOVE.hump.soft / 4)};
  bottom = bottom <= ${n(GROOVE.hump.free)} ? bottom : ${n(GROOVE.hump.most)} - ${n(GROOVE.hump.most - GROOVE.hump.free)} * exp( ( ${n(GROOVE.hump.free)} - bottom ) / ${n(GROOVE.hump.most - GROOVE.hump.free)} );
  float away = abs( across );
  float outer = smoothstep( edge - ${n(0.6 * GROOVE.widen)} * t, edge + ${n(GROOVE.wall)} + grooveSoft.y * ( 1.0 - hard ), away );
  float spread = max( ${n(GROOVE.edge.least)}, ${n(GROOVE.edge.spread)} * width );
  float stand = ( across > 0.0 ? c.x : c.y ) * exp( - max( 0.0, away - edge ) / spread - t * t * ${n(1 / GROOVE.edge.gone ** 2)} );
  float fade = 1.0 - smoothstep( ${n(GROOVE.fade.from)}, ${n(GROOVE.fade.to)}, t );
  float deep = max( b.x, b.y );
  float bump = ( away - edge - ${n(GROOVE_LOOK.lip.wide)} ) / ${n(GROOVE_LOOK.lip.wide)};
  float lip = smoothstep( ${n(GROOVE_LOOK.lip.from)}, ${n(GROOVE_LOOK.lip.to)}, deep ) * exp( - bump * bump - t * t * ${n(1 / GROOVE_LOOK.lip.gone ** 2)} );
  float shallow = smoothstep( ${n(-SHALLOW)}, ${n(SHALLOW)}, ( across > 0.0 ? b.y - b.x : b.x - b.y ) );
  float grown = mix( 1.0, grooveGrown, shallow );
  float light = mix( 1.0, ${n(GROOVE_LOOK.lip.dim)}, smoothstep( ${n(GROOVE_LOOK.lip.deep.from)}, ${n(GROOVE_LOOK.lip.deep.to)}, deep ) );
  float band = grooveWhite * smoothstep( ${n(GROOVE_LOOK.white.turn.from)}, ${n(GROOVE_LOOK.white.turn.to)}, c.z ) * shallow * smoothstep( ${n(GROOVE_LOOK.white.cut.from)}, ${n(GROOVE_LOOK.white.cut.to)}, deep )
    * smoothstep( edge, edge + ${n(GROOVE.wall)}, away ) * ( 1.0 - smoothstep( edge + ${n(GROOVE_LOOK.white.band / 3)} * grown, edge + 0.01 + ${n(GROOVE_LOOK.white.band)} * grown * ( 1.0 + t ), away ) );
  float closed = smoothstep( ${n(GROOVE_LOOK.white.deep.from)}, ${n(GROOVE_LOOK.white.deep.to)}, deep ) * smoothstep( 0.6, 1.0, t / ( ${n(GROOVE.last)} * sqrt( width ) ) ) * ( 1.0 - smoothstep( 0.2, 0.9, abs( place ) ) );
  trim.w = hard;
  grooveWiped = max( grooveWiped, ( 1.0 - outer ) * fade * smoothstep( ${n(GROOVE_LOOK.fresh.from)}, ${n(GROOVE_LOOK.fresh.to)}, deep ) );
  trim.xyz = fade * grown * mix( vec3( grooveSoft.z ), vec3( 1.0 ), hardness.xxy ) * vec3( ${n(GROOVE_LOOK.lip.high)} * lip, light * max( lip, outer * smoothstep( 0.0, ${n(GROOVE_LOOK.raised)}, stand ) ), max( ${n(GROOVE_LOOK.white.bright)} * band, ${n(GROOVE_LOOK.white.hump)} * closed ) );
  return mix( bottom, stand, outer ) * fade;
}
/** Only the pieces near.x to near.y are looked at: piece i lies between the slices i - 1 and i. */
float grooveAt( vec2 xz, ivec2 near, out vec4 trim ) {
  trim = vec4( 0.0 );
  vec2 grooveNose = grooveBoardAxes[ 2 ].xz;
  float third = - grooveBoardLength / 6.0;
  grooveGrown = 1.0 - smoothstep( third - ${n(GROWS)}, third, dot( xz - grooveBoardAt.xz, grooveNose ) / max( 0.1, length( grooveNose ) ) );
  float low = 0.0;
  float high = 0.0;
  for ( int i = max( near.x, 1 ); i <= near.y && i < grooveCount; i ++ ) {
    vec4 older = grooveSlices[ 3 * i ];
    vec4 b = grooveSlices[ 3 * i + 1 ];
    if ( b.z < 0.0 ) continue;
    vec2 o = xz - older.xy;
    float ahead = dot( o, older.zw );
    if ( ahead < 0.0 ) continue;
    vec4 newer = grooveSlices[ 3 * i - 3 ];
    vec2 w = xz - newer.xy;
    float behind = dot( w, newer.zw );
    if ( behind > 0.0 || ahead - behind < 1e-6 ) continue;
    float u = ahead / ( ahead - behind );
    float left = mix( o.x * older.w - o.y * older.z, w.x * newer.w - w.y * newer.z, u );
    vec4 nb = grooveSlices[ 3 * i - 2 ];
    nb.z = abs( nb.z );
    vec4 here;
    float h = grooveSlice( left, mix( b, nb, u ), mix( grooveSlices[ 3 * i + 2 ], grooveSlices[ 3 * i - 1 ], u ), mix( grooveHard[ i ], grooveHard[ i - 1 ], u ), here );
    trim = max( trim, here );
    low = min( low, h );
    high = max( high, h );
  }
  return low + high;
}
/** As it is drawn: the law and its lip. */
float grooveDrawn( vec2 xz, ivec2 near ) {
  vec4 trim;
  float h = grooveAt( xz, near, trim );
  return h + trim.x;
}
/** The slice nearest to (x, z). */
float grooveNearest( vec2 xz ) {
  float best = 1e9;
  float at = 0.0;
  for ( int i = 0; i < grooveCount; i ++ ) {
    vec2 d = xz - grooveSlices[ 3 * i ].xy;
    float far = dot( d, d );
    if ( far < best ) {
      best = far;
      at = float( i );
    }
  }
  return at;
}
/** The height of the drawn board's bottom over (x, z), and how surely that place is under it (0 beside it). */
vec2 grooveBottom( vec2 xz ) {
  vec3 left = grooveBoardAxes[ 0 ];
  vec3 up = grooveBoardAxes[ 1 ];
  vec3 nose = grooveBoardAxes[ 2 ];
  float across = left.x * nose.z - left.z * nose.x;
  if ( across < 0.2 ) return vec2( 0.0 );
  vec2 hull = vec2( 0.0 );
  vec2 place = vec2( 0.0 );
  float s = 0.0;
  for ( int n = 0; n < 2; n ++ ) {
    vec2 d = xz - grooveBoardAt.xz - up.xz * hull.y;
    place = vec2( d.x * nose.z - d.y * nose.x, left.x * d.y - left.z * d.x ) / across;
    s = place.y / grooveBoardLength + 0.5;
    float g = clamp( s, 0.0, 1.0 ) * ${(HULL_PLACES - 1).toFixed(1)};
    int k = int( min( floor( g ), ${(HULL_PLACES - 2).toFixed(1)} ) );
    hull = mix( grooveHull[ k ], grooveHull[ k + 1 ], g - float( k ) );
  }
  float under = ( 1.0 - smoothstep( hull.x, hull.x + 0.03, abs( place.x ) ) ) * ( s > -0.01 && s < 1.0 ? 1.0 : 0.0 );
  return vec2( grooveBoardAt.y + left.y * place.x + up.y * hull.y + nose.y * place.y, under );
}
`;

/** From the points to the pixels: the bank's slope. The bank is the wave's water and is lit as that is. */
const BANK_SLOPE = 'varying vec2 vBankSlope;\n';
/** The bank's slope is taken over so many m to each side. */
const BANK_STEP = 0.03;

/** `program` with `line`, which it must hold once, as `instead`. */
function bankLine(program: string, line: string, instead: string): string {
  if (program.split(line).length !== 2) throw new Error(`The bank beside the groove needs this line once: ${line}`);
  return program.replace(line, () => instead);
}

/**
 * `groovePars` with `grooveBank` (`src/wave/boardGroove.ts`), for the point program alone: `grooveAt` leaves in `grooveBank` how high the water pushed aside
 * stands there, m, and in `grooveBankSlope` its slope; `grooveBottom` how far a place is beside the drawn board. The bank is broad and soft enough for the
 * points to carry its light: a pixel looks at a few pieces only, and where it changed from some to others beside a bend a thin line stood in the water.
 */
function withBank(pars: string): string {
  const { rises, high, inner, closes, spread, least, half } = GROOVE_BANK;
  let p = bankLine(pars, 'float grooveAt( vec2 xz, ivec2 near, out vec4 trim ) {', `uniform float grooveBankOf[ ${GROOVE_SLICES} ];
float grooveBank = 0.0;
vec2 grooveBankSlope = vec2( 0.0 );
/** How far beside the drawn board's rail, or behind its tail or ahead of its nose, m; under 0 on it. */
float grooveBeyond = 1000.0;
/** x: the section, m² (over 0: to the left); y: the cut's width; z: the age. */
float grooveBankAt( float across, vec3 of ) {
  if ( across * of.x <= 0.0 ) return 0.0;
  float size = abs( of.x );
  float width = max( 0.05, of.y );
  float t = max( 0.0, of.z );
  float edge = 0.5 * width + ${n(GROOVE.widen)} * t;
  float inner = min( edge, ${n(inner)} + ${n(closes)} * t );
  float outer = max( ${n(least)}, 0.5 * ( size / min( ${n(high)}, ${n(rises)} * sqrt( size ) ) - 0.5 * min( ${n(inner)}, 0.5 * width ) ) ) + ${n(spread)} * t;
  float s = abs( across ) - edge;
  float shape = s > 0.0 ? ( 1.0 + s / outer ) * exp( - s / outer ) : 1.0 - smoothstep( 0.0, inner, - s );
  return size / ( 1.0 + t * t * ${n(1 / half ** 2)} ) / ( 2.0 * outer + 0.5 * inner ) * shape * ( 1.0 - smoothstep( ${n(GROOVE.fade.from)}, ${n(GROOVE.fade.to)}, t ) );
}
/** The bank \`by\` farther on, from the places against the piece's two slices; \`sway\`: how far its edges wander there (\`grooveWall.ts\`). */
float grooveBankOn( vec2 by, float sway, vec2 o, vec2 w, vec4 older, vec4 newer, vec3 from, vec3 to ) {
  o += by; w += by;
  float ahead = dot( o, older.zw );
  float u = clamp( ahead / max( 1e-6, ahead - dot( w, newer.zw ) ), 0.0, 1.0 );
  return grooveBankAt( sway + mix( o.x * older.w - o.y * older.z, w.x * newer.w - w.y * newer.z, u ), mix( from, to, u ) );
}
float grooveAt( vec2 xz, ivec2 near, out vec4 trim ) {`);
  p = bankLine(p, '  float low = 0.0;\n', '  float low = 0.0;\n  grooveBank = 0.0;\n  grooveBankSlope = vec2( 0.0 );\n');
  p = bankLine(p, '    if ( b.z < 0.0 ) continue;\n', `    bool folds = b.z < 0.0;
    if ( folds && grooveBankOf[ i ] == 0.0 && grooveBankOf[ i - 1 ] == 0.0 ) continue;
    b.z = abs( b.z );
`);
  p = bankLine(p, '    nb.z = abs( nb.z );\n', `    nb.z = abs( nb.z );
    vec3 bankFrom = vec3( grooveBankOf[ i ], b.z, grooveSlices[ 3 * i + 2 ].w );
    vec3 bankTo = vec3( grooveBankOf[ i - 1 ], nb.z, grooveSlices[ 3 * i - 1 ].w );
    float bank = grooveBankAt( left, mix( bankFrom, bankTo, u ) );
    if ( bank > grooveBank ) {
      grooveBank = bank;
      vec2 e = vec2( ${n(BANK_STEP)}, 0.0 );
      float sway = left - mix( o.x * older.w - o.y * older.z, w.x * newer.w - w.y * newer.z, u );
      grooveBankSlope = vec2( grooveBankOn( e, sway, o, w, older, newer, bankFrom, bankTo ) - grooveBankOn( - e, sway, o, w, older, newer, bankFrom, bankTo ),
        grooveBankOn( e.yx, sway, o, w, older, newer, bankFrom, bankTo ) - grooveBankOn( - e.yx, sway, o, w, older, newer, bankFrom, bankTo ) ) * ${n(0.5 / BANK_STEP)};
    }
    if ( folds ) continue;
`);
  return bankLine(p, '  float under = ( 1.0 - ', '  grooveBeyond = max( abs( place.x ) - hull.x, max( - s, s - 1.0 ) * grooveBoardLength );\n  float under = ( 1.0 - ');
}

/**
 * Point program: the bank over the groove. Near the drawn board and on it, it stays under the bottom's plane, so it lies against the rail and no water comes
 * over the deck or a foot; what lies there without it stays as it is.
 */
const bankHeight = /* glsl */ `
    float bankHere = vGrooveKept * bankOver;
    float bankRoom = max( 0.0, grooveWas - grooveDeep - waterHeight );
    waterHeight += mix( min( bankHere, bankRoom ), bankHere, smoothstep( ${n(GROOVE_LOOK.bank.beside[0])}, ${n(GROOVE_LOOK.bank.beside[1])}, grooveBeyond ) );
`;
function withBankHeight(height: string): string {
  const own = 'waterHeight += grooveHere;\n', last = 'smoothstep( 0.4, 0.7, - grooveHere / grooveDeep ) );\n';
  return `vBankSlope = vec2( 0.0 );${bankLine(bankLine(height, own, `float bankOver = grooveBank;\n    vBankSlope = vGrooveKept * grooveBankSlope;\n    ${own}`), last, `${last}${bankHeight.slice(1)}`)}`;
}

/**
 * Point program, after the fine patch's own height: the groove's height, and how much of it is kept. It fades at the
 * patch's rim, on a wall too steep for one height a place, and in white water, whose foam would hang over it.
 */
const grooveHeight = /* glsl */ `
vGrooveKept = 0.0;
vGrooveNear = 0.0;
float grooveBeside = waterHeight;
if ( grooveShare > 0.0 && grooveCount > 1 ) {
  vGrooveKept = grooveShare * ( 1.0 - smoothstep( ${n(GROOVE_LOOK.steep.from)}, ${n(GROOVE_LOOK.steep.to)}, length( waterCubicSample.yz ) ) )
    * ( 1.0 - smoothstep( ${n(GROOVE_LOOK.foam.from)}, ${n(GROOVE_LOOK.foam.to)}, waterFoamAt( waterXZ ) ) );
  vGrooveNear = grooveNearest( waterXZ );
  if ( vGrooveKept > 0.0 ) {
    float grooveWas = waterHeight;
    float grooveHere = vGrooveKept * grooveDrawn( waterXZ, ivec2( 1, grooveCount ) );
    waterHeight += grooveHere;
    // Under the board the water lies on its bottom: where the groove comes most of the way there, it goes all the way, so none stands on a dry deck.
    vec2 grooveHullAt = grooveBottom( waterXZ );
    float grooveDeep = grooveWas - grooveHullAt.x + 0.01;
    if ( grooveHullAt.y > 0.0 && grooveDeep > 0.0 ) waterHeight = mix( waterHeight, min( waterHeight, grooveWas - grooveDeep ), grooveHullAt.y * smoothstep( 0.4, 0.7, - grooveHere / grooveDeep ) );
  }
}
`;
/**
 * Point program, once the water's own depth and foam are read. The colour keeps the depth of the water beside the groove: a cut
 * half a metre wide is lit through its sides. Worked out for the cut itself, a hollow in a metre of water showed the sand
 * through what was left of it, and with the hollow's shade on it a brown stain. The pixels lay the groove's foam over the water's.
 */
const grooveOver = 'vWaterDepth += grooveBeside - waterHeight;\nvWaterFoamHere = vWaterFoam;\nvWaterAirHere = vWaterAir;';
/**
 * Pixel program, first of all: the groove at this very pixel, so that its walls, edges and foam do not hang on how fine
 * the patch's triangles are. The maths is cheap; the water's shading is not, and small triangles shade a pixel over and over.
 */
const grooveSeen = /* glsl */ `
vWaterFoam = vWaterFoamHere;
vWaterAir = vWaterAirHere;
vec2 grooveWide = max( abs( dFdx( vWaterWorld.xz ) ), abs( dFdy( vWaterWorld.xz ) ) );
if ( vGrooveKept > 0.0 ) {
  vec2 at = vWaterWorld.xz;
  // Over at least half the pixel's own width: from afar no line falls between two pixels.
  float e = clamp( 0.5 * max( grooveWide.x, grooveWide.y ), 0.015, 0.05 );
  // The points have found the nearest slice, so a pixel looks at the pieces beside it alone, not at all of them.
  // Two pieces on, not one: the newest mark can lie right at the tail.
  ivec2 near = ivec2( floor( vGrooveNear ), ceil( vGrooveNear ) + 2.0 );
  vec4 trim;
  float h = grooveAt( at, near, trim ) + trim.x;
  groove = vGrooveKept * vec4( h, ( grooveDrawn( at + vec2( e, 0.0 ), near ) - grooveDrawn( at - vec2( e, 0.0 ), near ) ) / ( 2.0 * e ),
    ( grooveDrawn( at + vec2( 0.0, e ), near ) - grooveDrawn( at - vec2( 0.0, e ), near ) ) / ( 2.0 * e ), trim.y );
  grooveTurn = trim.w;
  // All of the slope alike, not only its steepest: a slope cut off at its limit has a line where it reaches it.
  groove.yz *= min( 1.0, grooveLight.z / max( 1e-3, length( groove.yz ) ) ) * mix( min( 1.0, grooveSoft.x / grooveLight.z ), 1.0, trim.w );
  float foam = vGrooveKept * trim.z;
  vWaterFoam = max( vWaterFoam, foam );
  vWaterAir = max( vWaterAir, ${n(GROOVE_LOOK.white.air)} * foam );
}
`;
/** Pixel program: the groove's slope in the water's normal, less light the deeper it lies, more where it stands up. */
const grooveSlope = 'waterSlope += groove.yz;\n  vec2 grooveCut = waterSlope;';
/** Pixel program, after every ripple, just before the normal: `GROOVE_LOOK.calm` in a hard turn, `fresh` in the rest. */
const grooveNormal = 'vec3 waterWorldNormal = normalize(';
const grooveCalms = `mix( vGrooveKept * grooveWiped, smoothstep( ${n(GROOVE_LOOK.calm.from)}, ${n(GROOVE_LOOK.calm.to)}, length( groove.yz ) ), grooveTurn )`;
const grooveCalm = `waterSlope = mix( waterSlope, grooveCut, ${n(1 - GROOVE_LOOK.calm.left)} * ${grooveCalms} );`;
const grooveShade = /* glsl */ `
{
  float grooveShade = 1.0 - grooveLight.x * mix( grooveSoft.w, 1.0, grooveTurn ) * max( smoothstep( 0.0, ${n(GROOVE_LOOK.full)}, - groove.x ),
    smoothstep( ${n(GROOVE_LOOK.side.from)}, ${n(GROOVE_LOOK.side.to)}, length( groove.yz ) ) * smoothstep( 0.0, 0.02, - groove.x ) );
  float grooveBody = grooveShade * ( 1.0 + ( faceDirection > 0.0 ? grooveLight.y * groove.w : 0.0 ) );
  reflectedLight.directDiffuse *= grooveBody;
  reflectedLight.indirectDiffuse *= grooveBody;
  reflectedLight.indirectSpecular *= grooveShade;
}
`;

/**
 * `?grooveDark=once`: the hollow behind the board is darkened once, not twice. The shade takes up to 35 % of its light; the ripples calmed
 * there (`calm`, `fresh`) take their glints as well, and behind a slow board the two together were a black hole. Where the ripples are calmed
 * the shade gives way by as much. And no steep wall flashes in the sun (`GROOVE_LOOK.sun`).
 */
const grooveCalmOnce = `grooveCalmed = ${grooveCalms};
  waterSlope = mix( waterSlope, grooveCut, ${n(1 - GROOVE_LOOK.calm.left)} * grooveCalmed );`;
const grooveShadeOnce = grooveShade.replace('  float grooveBody =', '  grooveShade = mix( grooveShade, 1.0, grooveCalmed );\n  float grooveBody =')
  .replace('  reflectedLight.indirectSpecular *= grooveShade;', (line) => `${line}\n  reflectedLight.directSpecular *= 1.0 - smoothstep( ${n(GROOVE_LOOK.sun.from)}, ${n(GROOVE_LOOK.sun.to)}, length( groove.yz ) );`);

export type GrooveShader = { uniforms: Record<string, { value: unknown }>; vertexShader: string; fragmentShader: string };

/** `added` put in after `line`, which the program must hold once. */
function after(program: string, line: string, added: string): string {
  if (program.split(line).length !== 2) throw new Error(`The board's groove needs this line of the water's program once: ${line}`);
  return program.replace(line, () => `${line}\n${added}`);
}

/** Whether the program being built is the fine patch's. */
let fine = false;

/** The water's material for the fine patch: the same program and the groove in it, which all other water does without. */
export function grooveMaterial(water: MeshPhysicalMaterial): MeshPhysicalMaterial {
  const material = water.clone();
  material.onBeforeCompile = (shader, renderer) => {
    fine = true;
    try {
      water.onBeforeCompile(shader, renderer);
    } finally {
      fine = false;
    }
  };
  // Every uniform its programs were ever handed, so a cached program finds its own (`keptUniforms.ts`).
  keepCompiledUniforms(material);
  material.customProgramCacheKey = () => `${water.customProgramCacheKey()}-fine`;
  return material;
}

/**
 * The switch on the tank's Rich program, just before the water's mood; off, the program is left as it is. All the sea's
 * pixels run the water's program, so it only learns to give way: the groove is in the fine patch's (`grooveMaterial`).
 */
export function withBoardGroove(shader: GrooveShader): void {
  if (!boardGroove.on) return;
  Object.assign(shader.uniforms, groovePatchUniforms);
  if (!fine) {
    shader.fragmentShader = after(shader.fragmentShader, '#include <clipping_planes_fragment>', groovePatchDiscard)
      .replace('void main() {', () => `${groovePatchPars}void main() {`);
    return;
  }
  Object.assign(shader.uniforms, grooveUniforms);
  if (boardGroove.broken) Object.assign(shader.uniforms, grooveWallUniforms);
  if (boardGroove.bank) Object.assign(shader.uniforms, grooveBankUniforms);
  let v = after(shader.vertexShader, 'vec2 waterXZ = ( modelMatrix * vec4( position, 1.0 ) ).xz;', groovePatchPlace);
  v = after(v, 'float waterHeight = waterCubicSample.x;', groovePatchHeight + (boardGroove.bank ? withBankHeight(grooveHeight) : grooveHeight));
  v = after(v, 'vec3 transformed = vec3( position );', `${groovePatchMove}\n${grooveOver}`);
  const own = boardGroove.bank ? withBank(groovePars) : groovePars;
  shader.vertexShader = v
    .replace('void main() {', () => `${groovePatchPars}${groovePatchVertexPars}${boardGroove.broken ? withBrokenGroove(own) : own}varying float vGrooveKept;\nvarying float vGrooveNear;\nvarying float vWaterFoamHere;\nvarying float vWaterAirHere;\n${boardGroove.bank ? BANK_SLOPE : ''}void main() {`);
  // The water's foam and air under their own names, so every other line of the program finds them: the pixel's own now.
  let f = shader.fragmentShader;
  for (const name of ['vWaterFoam', 'vWaterAir']) {
    const was = `varying float ${name};`;
    if (f.split(was).length !== 2) throw new Error(`The board's groove needs ${was} once`);
    f = f.replace(was, `varying float ${name}Here;\nfloat ${name};`);
  }
  const foam = '  vWaterAir = max( vWaterAir, ';
  if (grooveSeen.split(foam).length !== 2 || groovePars.split(GROOVE_FOAM_AT).length !== 2) throw new Error('The groove changed: its foam has no place');
  const foamed = boardGroove.foam ? grooveSeen.replace(/(\n {2}vWaterAir = max\( vWaterAir, .*;\n)/, (line) => `${line}${grooveFoamSeen}`) : grooveSeen;
  const laid = boardGroove.foam ? `${grooveFoamPars}${groovePars.replace(GROOVE_FOAM_AT, () => `${GROOVE_FOAM_AT}${grooveFoamHere}`)}` : groovePars;
  const [lies, seen] = boardGroove.air ? withAirOnTop(boardGroove.rim ? withTornRim(laid) : laid, foamed) : [boardGroove.rim ? withTornRim(laid) : laid, foamed];
  if (boardGroove.rim) Object.assign(shader.uniforms, grooveRimUniforms);
  if (boardGroove.foam) Object.assign(shader.uniforms, grooveFoamUniforms);
  if (boardGroove.trail) Object.assign(shader.uniforms, grooveTrailUniforms);
  if (boardGroove.foam || boardGroove.air) f = withDeepAir(f, boardGroove.air);
  f = after(f, '#include <clipping_planes_fragment>', seen);
  const slopes = ['vec2 waterSlope = waterSurfaceSample.yz;', 'vec2 waterSlope = vWaterSurfaceSlope;'];
  f = after(f, slopes.find((line) => f.includes(line)) ?? slopes[0], boardGroove.bank ? grooveSlope.replace('groove.yz;', 'groove.yz;\n  waterSlope += vBankSlope;') : grooveSlope);
  if (f.split(grooveNormal).length !== 2) throw new Error(`The board's groove needs this line of the water's program once: ${grooveNormal}`);
  f = f.replace(grooveNormal, () => `${boardGroove.dark ? grooveCalmOnce : grooveCalm}\n  ${grooveNormal}`);
  f = after(f, '#include <aomap_fragment>', boardGroove.dark ? grooveShadeOnce : grooveShade);
  const aged = boardGroove.trail ? withMeltingTrail(lies) : lies, pars = boardGroove.broken ? withBrokenGroove(aged) : aged;
  shader.fragmentShader = f.replace('void main() {', () => `${pars}varying float vGrooveKept;\nvarying float vGrooveNear;\nvec4 groove = vec4( 0.0 );\nfloat grooveTurn = 0.0;\n${boardGroove.dark ? 'float grooveCalmed = 0.0;\n' : ''}${boardGroove.bank ? BANK_SLOPE : ''}void main() {`);
  if (boardGroove.broken) shader.fragmentShader = withBrokenLight(shader.fragmentShader);
}

/** `?grooveRim=torn`: `grooveSlice` takes how much white lies along the edge from `BoardGrooveView.rims`. */
function withTornRim(pars: string): string {
  const { turn, cut } = GROOVE_LOOK.white, slice = 'float grooveSlice(', here = '    vec4 here;\n';
  const band = `grooveWhite * smoothstep( ${n(turn.from)}, ${n(turn.to)}, c.z ) * shallow * smoothstep( ${n(cut.from)}, ${n(cut.to)}, deep )`;
  for (const line of [slice, here, band]) if (pars.split(line).length !== 2) throw new Error(`The white along the groove's edge needs this once: ${line}`);
  return pars.replace(slice, () => `uniform vec2 grooveRims[ ${GROOVE_SLICES} ];\n/** How much white lies along the left and the right edge here. */\nvec2 grooveRim = vec2( 0.0 );\n${slice}`)
    .replace(here, () => `${here}    grooveRim = mix( grooveRims[ i ], grooveRims[ i - 1 ], u );\n`)
    .replace(band, 'grooveWhite * ( across > 0.0 ? grooveRim.x : grooveRim.y )');
}

/**
 * The white line a turn leaves (`BoardFanMesh`, `CARVE_LINE`) lies flat over the water, and would hang over the groove. In
 * the Rich water its lace starts as the groove fades, and its dense first part is the groove's own foam. Off, the text itself.
 */
export function grooveLine(fragment: string, on = boardGroove.on): string {
  if (!on) return fragment;
  const v = after(fragment, 'float age = vLine.y;', 'float grooveGone = fanRich > 0.5 ? 0.0 : 1.0;');
  const rising = 'float lace = smoothstep( 0.4';
  const alpha = 'if ( alpha < 0.01 ) discard;';
  for (const line of [rising, alpha]) if (v.split(line).length !== 2) throw new Error(`The white line needs ${line} once`);
  return v.replace(rising, () => `rising *= grooveGone;\n  ${rising}`)
    .replace(alpha, () => `alpha *= max( grooveGone, smoothstep( ${n(GROOVE.fade.from)}, ${n(GROOVE.fade.to)}, age ) );\n  ${alpha}`);
}
