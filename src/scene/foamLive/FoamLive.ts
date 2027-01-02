import { SteepWall } from './foamSteep';
import { SteepBreak } from './steepBreak';
import { DataTexture, FloatType, NearestFilter, RGBAFormat, type Object3D, type PerspectiveCamera, type Vector3, type WebGLRenderer } from 'three';
import { BreakLine, type BreakingLine } from '../../wave/foamEngine/breakLine';
import { FOAM_BIRTH_CAPACITY, FOAM_FRONT_STRIDE, FOAM_LAWS, FoamBirths } from '../../wave/foamEngine/foamBirths';
import { FOAM_SECTION_STRIDE } from '../../wave/foamEngine/foamSections';
import type { WaterSurface } from '../WaterSurface';
import { FOAM_PACKED, type FoamWaterUniforms } from './foamFill';
import { bornHalfWay } from './foamLong';
import { FoamLanes } from './foamLanes';
import { FOAM_FAR_FROM, FoamMotion } from './foamMotion';
import type { FoamOrder } from '../water/foamEngine';
import { FoamPieces, PIECES_FIRST, PIECES_ORDER, type PiecesLook } from './FoamPieces';
import type { PiecesAsset } from './piecesAsset';
import { SPLASH_AT, SPLASH_STRIDE } from '../../wave/boardSplash';
import { BoardPieces } from './BoardPieces';
import { FoamBoard } from './foamBoard';
import { SnapFoam } from '../../wave/snapFoam';
import { SnapFoamPieces } from './SnapFoamPieces';
import { VeilPieces } from './VeilPieces';
import { FOAM_BIRTH_STRIDE, FOAM_FAR_PLACES, FOAM_LIVE_HEIGHT, FOAM_LIVE_WIDTH, FOAM_RADIUS_UNIT, FOAM_STEP, FOAM_THROWN_PLACES } from './foamState';

/** What the foam reads of the sea's snapshot. */
export interface FoamSea {
  readonly foamSections?: Float32Array;
  readonly foamSectionCount?: number;
  /** The Canyon's steep face, whose crest stands ahead of the sea's own (`steepMap.ts`); absent without it. */
  readonly steep?: Float32Array;
  /** What the board threw in the ride's last steps (`?boardSplash=engine`). */
  readonly splash?: Float32Array;
  readonly splashCount?: number;
  readonly status: { readonly seaTime: number };
}

const STILL = { x: 0, y: 0, z: 0 };
/** A written wave in place of the sea's sections (the Wave Pool's tube, `poolTubeFoam`): its breaking line and its water are known at any moment. */
export interface FoamWave {
  readonly line: BreakingLine & {
    readonly capacity: number;
    readonly lanes: Float32Array;
    readonly columns: { from: number; dx: number; count: number };
    step(time: number, dt: number): number;
    reset(): void;
  };
  /** Its surface, m; NaN where there is no water. */
  height(x: number, z: number, time: number): number;
  /** How fast its landing's foam goes on over the ground, in paces, least and most (`FoamBirths.landed`). */
  readonly landed: readonly [number, number];
  /** How fast it goes up, over the speed its lip comes down with, least and most (`FoamBirths.rises`). */
  readonly rises: readonly [number, number];
  /** How its pieces are drawn; the Canyon's way without it. */
  readonly look?: PiecesLook;
}

/** The most steps in one picture: after a longer stop the foam skips on. */
const MOST_STEPS = 30;
/** Rows of the front the card has room for at first; the Canyon rarely needs more. */
const FIRST_ROWS = 256;

/**
 * The live foam on the game's sea (part 5 of the foam engine): each picture it reads the breaking line of the sea's snapshot
 * (`BreakLine`), has the laws say what every place of it carries and throws (`FoamBirths`), moves the pieces on the graphics
 * card by steps of 1/60 s up to the sea's own time (`FoamMotion`) and shows them (`FoamPieces`). It only reads: nothing goes
 * back to the sea or the surfer. A sea that stands still stops the foam.
 */
export class FoamLive {
  readonly motion: FoamMotion;
  readonly line: BreakingLine;
  /** The Canyon's line, read from the sea's sections. */
  private readonly sections?: BreakLine;
  private readonly lanes?: FoamLanes;
  readonly births: FoamBirths;
  readonly pieces: FoamPieces;
  /** The sea time the pieces stand at, s. */
  time = Number.NaN;
  private seaTime = Number.NaN;
  /** The Canyon's steep face, where the sea has one: what is thrown is born on it as it is drawn. */
  private readonly wall = new SteepWall();
  private readonly steep = new SteepBreak();
  /** Seconds of sea the card has not seen yet (0: it has no last state). */
  private fresh = 0;
  /** Room for the two halves of a long step. */
  private readonly thrown = new Float32Array(2 * FOAM_BIRTH_CAPACITY * FOAM_BIRTH_STRIDE);
  private pace?: 1 | 2;
  private readonly front: DataTexture;
  private readonly rows = { value: 0 };
  /** Thrown foam and the rolling mass apart, for pictures. */
  readonly parts = { mass: true, thrown: true };

  /**
   * `capacity`: the sections a snapshot can hold; `spacing`: the metres of beach each stands for; `pileTwo`: `?foamPile=two`.
   * Or a written `wave`, which needs neither of the first two.
   */
  constructor(asset: PiecesAsset, private readonly water: WaterSurface, capacity: number, spacing: number, pileTwo = false, private readonly wave?: FoamWave, private readonly order: FoamOrder = { first: false, near: false }) {
    if (wave) ({ capacity } = wave.line);
    // A list the sea's worker has taken back is empty: with it no wave would ever break, and nothing would say so.
    if (!(capacity > 0)) throw new Error('the live foam has no room for any section');
    this.line = wave?.line ?? (this.sections = new BreakLine(capacity, spacing));
    this.lanes = wave && new FoamLanes(wave.line.lanes, wave.line.columns);
    const uniforms = this.lanes ? { ...water.materialUniforms, ...this.lanes.uniforms } : water.materialUniforms;
    this.births = new FoamBirths(capacity);
    if (wave) {
      this.births.landed = wave.landed;
      this.births.rises = wave.rises;
    }
    const first = Math.min(FIRST_ROWS, 2 * capacity);
    this.front = new DataTexture(this.births.front.subarray(0, first * FOAM_FRONT_STRIDE), FOAM_FRONT_STRIDE / 4, first, RGBAFormat, FloatType);
    this.front.minFilter = this.front.magFilter = NearestFilter;
    this.motion = new FoamMotion(uniforms as unknown as FoamWaterUniforms, { foamFront: { value: this.front }, foamFrontRows: this.rows }, pileTwo);
    this.pieces = FoamPieces.of(asset, uniforms, this.motion, wave?.look, water.mesh.material, true, order.near);
    if (order.first) {
      const { mesh } = this.pieces, { onBeforeRender } = mesh;
      // What the water's first draw settles for this eye, the foam before it reads too: whether the steep face is there.
      mesh.onBeforeRender = (...args) => { water.placeFor(args[2], args[0]); onBeforeRender.apply(mesh, args); };
    }
  }

  /**
   * `?foamFirst=on`, before each picture: the pieces are drawn before the solid water, which is then worked out only where no foam stands before it. Both are
   * solid and say how far they are, so the picture is the same. `can`: not under the glow, which reads from the picture's alpha what may shine; a piece leaves
   * that as it finds it, and before the water it would find the sky's, which never shines.
   */
  drawFirst(can: boolean): void {
    if (this.order.first) this.pieces.mesh.renderOrder = can ? PIECES_FIRST : PIECES_ORDER;
  }

  /** The Peeling tube's wave as its pieces read it, for whoever else asks for that water's height (`placeLight.ts`); none on the Canyon. */
  get lanesOfWave(): FoamLanes['uniforms'] | undefined { return this.lanes?.uniforms; }

  /** The board's splash (`?boardSplash=engine`), once a sea has asked for it. */
  board?: { places: FoamBoard; pieces: BoardPieces; wall?: SnapFoamPieces; veil?: VeilPieces };
  /** Whether the splash's programs have been drawn once. */
  private boardReady = false;
  /** Whether the board throws pieces now (its row says so): turned off, those there are gone at once. */
  private boardThrows = true;
  set boardOn(on: boolean) {
    if (this.boardThrows && !on) { this.board?.places.clear(); this.board?.veil?.veil.clear(); }
    this.boardThrows = on;
  }
  /** The sea's time the drawn board stands at, s: the splash is drawn there (not a number: at its own last step). */
  drawnAt = Number.NaN;

  /** The board throws its water as pieces from now on; its mesh is the caller's to show. `foam`: a turning board's wall as the wave's own foam (`?snapSplash=foam`), drawn with it, but never over the legs of the drawn surfer `body`. `film`: `FoamBoard.film`. `torn`: after that wall the soft veil (`?splashVeil=torn`). */
  takeBoard(foam = false, body?: Object3D, film = foam, torn = false): BoardPieces {
    const { pieces: { asset }, water: { materialUniforms, mesh: { material } } } = this, snap = foam ? new SnapFoam() : undefined;
    const places = new FoamBoard(this.motion, this.surface.height, snap, film), pieces = new BoardPieces(asset, materialUniforms, places, material), wall = snap && new SnapFoamPieces(asset, materialUniforms, places, snap, material);
    if (wall) { pieces.mesh.add(wall.mesh); wall.body = body; }
    const veil = snap && torn ? new VeilPieces(asset, materialUniforms, places, snap, this.motion.wind, material) : undefined;
    if (veil) pieces.mesh.add(veil.mesh);
    this.board = { places, pieces, wall, veil };
    this.boardReady = false;
    return this.board.pieces;
  }

  /** Where the surfer stands (feet to head, or lying) and the board (tail to nose), so that no foam is in them; nobody without. */
  setBody(feet?: Vector3, head?: Vector3, tail?: Vector3, nose?: Vector3): void {
    const { body } = this.motion;
    [[feet, head, 0.2], [tail, nose, 0.12]].forEach((part, n) => {
      const [from, to, thick] = part as [Vector3 | undefined, Vector3 | undefined, number];
      if (from && to) { body[2 * n].set(from.x, from.y, from.z, thick); body[2 * n + 1].set(to.x, to.y, to.z, 0); } else body[2 * n].w = 0;
    });
  }

  /** `?foamPace=picture`, before each picture: of how many steps of 1/60 s the pieces take one, two at 30 pictures a second (`foamLong.ts`). Without a call they take today's, one by one. */
  takeTogether(steps: 1 | 2): void {
    if (this.pace === undefined) this.motion.readyLong();
    this.pace = steps;
  }

  /** Bring the foam to the sea's moment and show it for `view`; without sections it is gone. */
  update(renderer: WebGLRenderer, sea: FoamSea | undefined, view: PerspectiveCamera): void {
    if (!sea || !(this.wave || sea.foamSections)) { this.pieces.show(undefined); this.board?.pieces.follow(0, STILL, false); return; }
    const now = sea.status.seaTime, splash = this.boardThrows ? sea.splash : undefined;
    if (now !== this.seaTime) {
      const gap = now - this.seaTime;
      if (!(gap > 0 && now - this.time < MOST_STEPS * FOAM_STEP)) this.start(renderer, now, gap > 0);
      else this.fresh += gap;
      if (this.sections && sea.foamSections) {
        this.sections.read(sea.foamSections, sea.foamSectionCount ?? 0, now);
        this.wall.read(sea.steep);
        this.steep.write(this.sections, sea.steep, now);
      }
      this.seaTime = now;
    }
    const steps = Math.min(MOST_STEPS, Math.floor((now - this.time) / FOAM_STEP + 0.01));
    if (steps > 0) {
      // The motion throws the front's drops itself, out of the same water.
      this.births.drops = !(this.motion.filling.spray > 0);
      const { position } = view;
      const eye = { x: position.x, y: position.y, z: position.z, w: Math.tan((view.fov * Math.PI) / 360) / Math.tan(Math.PI / 8), pixel: (view.fov * Math.PI) / 180 / Math.max(1, renderer.domElement.height) };
      if (this.pace === 2) for (let left = steps; left > 0;) {
        // One that is left over goes the same way, with half the step.
        const long = Math.min(2, left), { thrown } = this, stride = FOAM_BIRTH_STRIDE;
        let count = 0;
        for (let n = 0; n < long; n += 1) {
          this.time += FOAM_STEP;
          this.wave?.line.step(this.time, FOAM_STEP);
          const born = this.births.step(this.line, this.time, FOAM_STEP, eye, this.surface, thrown.subarray(count * stride, (count + FOAM_BIRTH_CAPACITY) * stride));
          if (n > 0) bornHalfWay(thrown, count, count + born, stride, FOAM_STEP);
          count += born;
        }
        this.lanes?.send();
        this.send();
        this.rows.value = this.parts.mass ? this.births.fronts : 0;
        this.motion.step(renderer, this.time, thrown, this.parts.thrown ? count : 0, eye, { fresh: left === steps ? this.fresh : 'same', lag: Math.max(0, now - this.time), long });
        // The board's splash is born and flies step by step of the ride, as ever.
        if (splash) for (let n = long - 1; n >= 0; n -= 1) {
          const at = this.time - n * FOAM_STEP;
          this.board?.places.step(renderer, at, splash, sea.splashCount ?? 0, { fresh: left === steps && n === long - 1 ? this.fresh : 'same', lag: Math.max(0, now - at) });
        }
        left -= long;
      } else for (let n = 0; n < steps; n += 1) {
        this.time += FOAM_STEP;
        // The written wave as it stands at this step's own moment, so that the foam is the same at any number of pictures a second.
        this.wave?.line.step(this.time, FOAM_STEP);
        this.lanes?.send();
        const count = this.births.step(this.line, this.time, FOAM_STEP, eye, this.surface, this.thrown);
        this.send();
        this.rows.value = this.parts.mass ? this.births.fronts : 0;
        this.motion.step(renderer, this.time, this.thrown, this.parts.thrown ? count : 0, eye, { fresh: n === 0 ? this.fresh : 'same', lag: Math.max(0, now - this.time) });
        if (splash) this.board?.places.step(renderer, this.time, splash, sea.splashCount ?? 0, { fresh: n === 0 ? this.fresh : 'same', lag: Math.max(0, now - this.time) });
      }
      this.fresh = 0;
    }
    this.pieces.follow(this.motion, renderer, view);
    if (this.board && splash) {
      const last = Math.max(0, (sea.splashCount ?? 0) - 1) * SPLASH_STRIDE, [x, y, z] = [SPLASH_AT.vx, SPLASH_AT.vy, SPLASH_AT.vz].map((k) => splash[last + k]);
      const prepare = !this.boardReady;
      if (prepare) this.board.places.prepare(renderer);
      this.boardReady = true;
      const lag = Number.isNaN(this.drawnAt) ? 0 : this.drawnAt - this.time;
      this.board.pieces.follow(lag, { x, y, z }, true, prepare);
      this.board.wall?.follow(renderer, this.time, lag, prepare);
      this.followVeil(lag, prepare, splash, sea.splashCount);
    } else this.board?.pieces.follow(0, STILL, false);
  }

  /** The veil after what the board throws (`?splashVeil=torn`), drawn beside the pieces: also when none of those is left. */
  private followVeil(lag: number, prepare: boolean, splash?: ArrayLike<number>, count = 0): void {
    const { board } = this;
    if (!board?.veil) return;
    board.veil.follow(this.time, lag, splash, count, prepare);
    if (board.veil.mesh.visible) board.pieces.mesh.visible = true;
  }

  /**
   * Every program of the foam once, those of the list of pieces for `view` too, though no wave may break yet, and those of the board's splash while it throws one,
   * though no board may turn yet; the pieces themselves are the scene's to draw. The foam starts anew after it.
   */
  rehearse(renderer: WebGLRenderer, view: PerspectiveCamera): void {
    this.motion.rehearse(renderer);
    this.pieces.light(renderer, view);
    if (this.board && this.boardThrows) {
      this.board.places.rehearse(renderer);
      this.board.pieces.takeSky();
      // With the program that counts the wall's light, on nobody, or it was made in the middle of the first throw.
      this.board.wall?.follow(renderer, 0, 0, true);
      this.followVeil(0, true);
      this.boardReady = true;
    }
    this.forget();
  }

  /** The next picture starts the foam anew, as on another sea. */
  forget(): void { this.time = this.seaTime = Number.NaN; }

  /** The fronts to the card: the texture is as tall as they need, and grows by doubling. */
  private send(): void {
    const { front, births } = this;
    if (births.fronts === 0) return;
    let { height } = front.image;
    while (height < births.fronts) height = Math.min(2 * height, 2 * births.capacity);
    if (height !== front.image.height) {
      front.dispose();
      front.image = { data: births.front.subarray(0, height * FOAM_FRONT_STRIDE), width: FOAM_FRONT_STRIDE / 4, height };
    }
    front.needsUpdate = true;
  }

  private readonly seaHeight = (x: number, z: number): number => this.water.contactHeightAt(x, z);

  /** The drawn water for what is thrown: no height where the sand is dry. */
  private readonly surface = { height: (x: number, z: number) => { const y = this.wave ? this.wave.height(x, z, this.time) : this.wall.height(x, z, this.seaHeight); return y > -1e3 ? y : Number.NaN; } };

  /** Another sea, or one that went on without the foam: it starts with none. */
  private start(renderer: WebGLRenderer, now: number, same: boolean): void {
    if (!same || Number.isNaN(this.time)) this.births.reset();
    this.wave?.line.reset();
    this.motion.clear(renderer);
    this.board?.places.clear();
    this.board?.veil?.veil.clear();
    this.time = now - FOAM_STEP;
    this.fresh = 0;
  }

  /** What is there now, read back from the card (slow; for the film and the tests). */
  count(renderer: WebGLRenderer, along?: [number, number, number]): Record<string, number | string> {
    const place = new Float32Array(FOAM_LIVE_WIDTH * FOAM_LIVE_HEIGHT * 4);
    const move = new Float32Array(place.length);
    renderer.readRenderTargetPixels(this.motion.state.present, 0, 0, FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT, place, undefined, 0);
    renderer.readRenderTargetPixels(this.motion.state.present, 0, 0, FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT, move, undefined, 1);
    const here: number[] = [];
    // By the distance from the eye: the foam there, and what the fronts ask for.
    const rings = [10, 20, 40, 80, 160, Infinity], lies = rings.map(() => 0), asks = rings.map(() => 0), eye = this.motion.from;
    const ring = (x: number, z: number) => rings.findIndex((far) => Math.hypot(x - eye.x, z - eye.z) < far);
    // Fronts far off are carried by the far pieces, not by the mass: they are counted by the metre, those that have foam and those that show a piece.
    const farMetres = new Set<number>(), farShown = new Set<number>();
    let farAsks = 0;
    for (let n = 0; n < this.births.fronts; n += 1) {
      const o = 16 * n, row = this.births.front, asked = row[o + 4] * row[o + 8];
      if (row[o + 13] < 0) continue;
      const t = Math.min(1, Math.max(0, (Math.max(Math.abs(row[o] - eye.x), Math.abs(row[o + 1] - eye.z)) - FOAM_FAR_FROM) / 20)), off = t * t * (3 - 2 * t);
      asks[ring(row[o], row[o + 1])] += asked * (1 - off);
      farAsks += asked * off;
      if (off === 1 && row[o + 8] > 0.15) farMetres.add(Math.floor(row[o]));
    }
    // What lies behind the front, or before its toe, is no longer the front's.
    const sizes: number[][] = rings.map(() => []), astray = rings.map(() => 0);
    const left = rings.map(() => 0), beds = new Map<number, number[]>();
    for (let n = 0; n < this.births.fronts; n += 1) { const o = 16 * n, metre = Math.floor(this.births.front[o]); for (const m of [metre - 1, metre, metre + 1]) { const list = beds.get(m); if (list) list.push(o); else beds.set(m, [o]); } }
    const inFront = (x: number, z: number) => { const row = this.births.front; return (beds.get(Math.floor(x)) ?? []).some((o) => { const ahead = (x - row[o]) * row[o + 2] + (z - row[o + 1]) * row[o + 3]; return ahead > -1 && ahead < 1.6 * row[o + 9]; }); };
    const ahead = new Array(14).fill(0), speed = new Array(14).fill(0), rise = new Array(14).fill(0), many = new Array(14).fill(0);
    const ages: number[] = [];
    const beside = new Array(12).fill(0);
    // How high they stand over the water: the far fronts' pieces, those thrown further than 80 m away, and how large these are.
    const high: [number[], number[], number[]] = [[], [], []];
    let far = 0, alive = 0, flying = 0, foam = 0, low = 0, near = 0, inside = 0;
    const { body } = this.motion;
    for (let n = 0; n < place.length; n += 4) {
      if (place[n + 3] < 0) continue;
      if (n >= place.length - 4 * FOAM_FAR_PLACES) { far += 1; farShown.add(Math.floor(place[n])); high[0].push(place[n + 1] - this.surface.height(place[n], place[n + 2])); continue; }
      alive += 1;
      if (n < 4 * FOAM_THROWN_PLACES) { flying += 1; if (Math.hypot(place[n] - eye.x, place[n + 2] - eye.z) > 80) { high[1].push(place[n + 1] - this.surface.height(place[n], place[n + 2])); high[2].push(2 * (move[n + 3] % 1) * FOAM_RADIUS_UNIT); } }
      const radius = (move[n + 3] % 1) * FOAM_RADIUS_UNIT;
      foam += (4.18879 / FOAM_PACKED) * radius ** 3;
      lies[ring(place[n], place[n + 2])] += (4.18879 / FOAM_PACKED) * radius ** 3;
      const at = ring(place[n], place[n + 2]);
      if (!inFront(place[n], place[n + 2])) { left[at] += (4.18879 / FOAM_PACKED) * radius ** 3; astray[at] += 1; }
      sizes[at].push(2 * radius);
      if (along && Math.abs(place[n + 2] - along[2]) < 9) { const k = Math.floor((place[n] - along[0] + 12) / 3); if (k >= 0 && k < 12) beside[k] += ((4.18879 / FOAM_PACKED) * radius ** 3) / 3; }
      if (along && place[n] >= along[0] && place[n] < along[1] && Math.abs(place[n + 2] - along[2]) < 6) { here.push(2 * radius); const bin = Math.floor((place[n + 2] - along[2] + 2.5) / 0.5); if (bin >= 0 && bin < 14) ahead[bin] += ((4.18879 / FOAM_PACKED) * radius ** 3) / (along[1] - along[0]) / 0.5; if (bin >= 0 && bin < 14) { many[bin] += 1; speed[bin] += move[n + 2]; rise[bin] += place[n + 1] - this.surface.height(place[n], place[n + 2]); } ages.push(place[n + 3]); }
      const y = this.surface.height(place[n], place[n + 2]);
      if (Number.isNaN(y) || place[n + 1] < y - 0.6) low += 1;
      // How far its middle is from the surfer's and the board's lines: within the thickness it is in them.
      for (let k = 0; k < 4; k += 2) {
        const [from, to] = [body[k], body[k + 1]];
        if (!(from.w > 0)) continue;
        const along = [to.x - from.x, to.y - from.y, to.z - from.z], off = [place[n] - from.x, place[n + 1] - from.y, place[n + 2] - from.z];
        const t = Math.min(1, Math.max(0, (off[0] * along[0] + off[1] * along[1] + off[2] * along[2]) / Math.max(1e-4, along[0] ** 2 + along[1] ** 2 + along[2] ** 2)));
        const away = Math.hypot(off[0] - along[0] * t, off[1] - along[1] * t, off[2] - along[2] * t);
        if (away < 1) near += 1;
        if (away < from.w) inside += 1;
      }
    }
    const { births } = this;
    here.sort((a, b) => a - b);
    return { time: +this.time.toFixed(3), alive, needs: Math.round(this.motion.needs), far, farFoam: +farAsks.toFixed(1), farMetres: `${[...farMetres].filter((x) => farShown.has(x)).length} of ${farMetres.size}`, thrown: flying, foam: +foam.toFixed(1), asked: +births.held().toFixed(1), fronts: births.fronts, pieces: births.pieces, dryOrDeep: low, high: high.map((all) => { all.sort((a, b) => a - b); return [0.5, 0.9, 0.99].map((q) => (all[Math.floor(q * (all.length - 1))] ?? 0).toFixed(2)).join('/'); }).join('  '), countByDistance: rings.map((r, i) => { const all = sizes[i].sort((a, b) => a - b); return `${r}: ${all.length} (${astray[i]}) ${(100 * (all[all.length >> 1] ?? 0)).toFixed(1)} cm`; }).join('  '), byDistance: rings.map((far, k) => `${far}: ${lies[k].toFixed(0)}/${asks[k].toFixed(0)} (${left[k].toFixed(0)})`).join('  '), nearSurfer: near, inSurfer: inside, ...(along ? { here: here.length, hereFoam: +(here.reduce((sum, size) => sum + (4.18879 / 8 / FOAM_PACKED) * size ** 3, 0) / (along[1] - along[0])).toFixed(3), hereAhead: ahead.map((v) => (100 * v).toFixed(0)).join(' '), hereAges: ages.sort((a, b) => a - b) && [0.1, 0.5, 0.9, 0.99].map((q) => (ages[Math.floor(q * (ages.length - 1))] ?? 0).toFixed(2)).join('/'), hereSpeed: speed.map((v, n) => (v / Math.max(1, many[n])).toFixed(1)).join(' '), hereOver: rise.map((v, n) => (100 * v / Math.max(1, many[n])).toFixed(0)).join(' '), hereBeside: beside.map((v) => v.toFixed(2)).join(' '), hereSizes: [0.1, 0.5, 0.9].map((q) => (100 * (here[Math.floor(q * (here.length - 1))] ?? 0)).toFixed(0)).join('/') } : {}) };
  }

  dispose(): void {
    this.motion.dispose();
    this.board?.places.dispose();
    this.board?.pieces.dispose();
    this.board?.wall?.dispose();
    this.board?.veil?.dispose();
    this.pieces.dispose();
    this.lanes?.dispose();
    this.front.dispose();
  }
}

/** How many sections a snapshot of the sea can hold. */
export const foamCapacity = (sections: { readonly length: number }): number => sections.length / FOAM_SECTION_STRIDE;

/** Another slope for the laws and so for the pieces (`?foamSlope=`), before the first `FoamLive`. */
export function setFoamSlope(slope: number): void {
  (FOAM_LAWS as { slope: number }).slope = slope;
}
