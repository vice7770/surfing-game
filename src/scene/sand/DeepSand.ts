import {
  DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, UnsignedByteType, Vector3, Vector4, type Matrix4, type Texture, type WebGLRenderer,
} from 'three';
import { EARLY_DEPTH } from '../foamLive/earlyDepth';
import { CELL, PIECE, SandBed, type Points, type SoleInSand } from './SandBed';
import { SandThrow, THROWN } from './SandThrow';
import { lightForms, sandSun, type HeightGrid, type SandSun } from './sandLight';
import { RIPPLES, rippleGrid, troddenGrid } from './sandRipples';
import type { SandUnderfoot } from './sandFeet';
import { boardAtRest, boardBed, boardHeight, givesUnder, shownIn, stampOf, type BoardRest, type LaidInSand, type LaidKind } from './sandStamps';

/** The map that travels with the walker: points a side (`CELL` each), a whole number of pieces. */
const SIDE = 1536;
/** The most points round a place that its light looks at: a rim's shade under a low sun. */
const MARGIN = 21;
/** Two rings round a point that take sky from it, m. */
const RINGS = [0.025, 0.055] as const;
/** From the lowest point of a print to the highest beside it, m: how far a shade must be followed (a fin's narrow cut is deeper, and dark anyway). */
const DEEPEST = 0.07;
/**
 * A wide body goes deeper into sand than a narrow one at the same pressure, and the law in `sandStamps.ts` is a foot's: how many times its load a seat is
 * pressed with. From a foot's 8 cm to a seat's 30 cm the depth grows 5.6 times by Terzaghi and Peck's rule for footings, (2B / (B + 0.3 m))², and 1.9 times
 * by the root of the width (Bond 1961, dense sand; less in loose). 5 is a choice near the upper end: with less a seat was hardly seen.
 */
const WIDE_SEAT = 5;
/** How many points of the map are lit in one picture at the most: a foot's print has some 2500 with what lies round it. */
const POINTS: Record<SandDetail, number> = { full: 1600, some: 1200, none: 1200 };
/** The bytes' ranges: light from the sun up to 2.5 times flat sand's, the sky's up to 2 times, heights from −7 to +3 cm. */
const SUN_TOP = 2.5, SKY_TOP = 2, HEIGHT_LOW = -0.07, HEIGHT_SPAN = 0.1;
/** The map's empty value: flat, untouched sand. */
const FLAT = [Math.round(255 / SUN_TOP), Math.round(255 / SKY_TOP), Math.round(-255 * HEIGHT_LOW / HEIGHT_SPAN), 255];

/** What a body on the beach asks of the giving sand and does to it. Heights and angles are against the untouched beach, lengths in m, the world's axes. */
export interface GivingSand {
  /** The sand at a place: firm or loose, and the water over it. */
  under(x: number, z: number): SandUnderfoot;
  /** A walking foot's sole this picture. */
  press(sole: SoleInSand, dt: number): void;
  /**
   * Any other body, by its kind and place, every picture it is on the sand (one that hasn't moved costs nothing). When a picture goes by without it, or
   * its `depth` falls under 0, it has let go: its print stays, and loose sand trickles back into it for a moment.
   */
  lay(body: LaidInSand): void;
  /** The drawn board as it is, with its fins: on its bottom, its deck, its tail, tilted. `board` is its mesh's world matrix. */
  layBoard(board: Matrix4): void;
  /** How deep a body goes under `newtons` at a place, m: how much lower to draw it. For a seat, the load it rests with. */
  gives(kind: LaidKind, newtons: number, x: number, z: number): number;
  /** How the free board (3 kg) lies at a place: its middle's height over the beach and its nose's rise; `push` is a hand's, N, `along` m ahead of its middle. */
  boardAtRest(deckDown: boolean, x: number, z: number, push?: { force: number; along: number }): BoardRest;
  /** How the board lies on its bottom once both palms have pressed it and shifted it by `BEDDING.way` toward its nose: from how it lay before, over `BEDDING.seconds`, and it stays so. */
  boardBed(x: number, z: number): BoardRest;
  /**
   * The height of the board's middle over the beach while its nose is raised by `pitch` and the sand carries `newtons` of it: to roll the board down from
   * its tail onto its belly without leaving the sand (that roll makes the long print; the free board touches only a part of its length).
   */
  boardHeight(deckDown: boolean, pitch: number, x: number, z: number, newtons: number): number;
}

/** The part of three's own record of the card's state that sending needs (its types leave it out). */
interface State {
  activeTexture(slot: number): void;
  bindTexture(type: number, texture: WebGLTexture): void;
  pixelStorei(name: number, value: number | boolean): void;
}

/** How much of it a picture level draws: `full` High and Ultra, `some` Medium, `none` Low (the forms' light alone, the prints flat in the sand). */
export type SandDetail = 'full' | 'some' | 'none';

/** Everything of `?beachSand=deep` that is drawn on the ground: the ripples' light, the tracks' map and what the sand's program needs to read them. */
export class DeepSand {
  readonly bed = new SandBed();
  readonly thrown = new SandThrow();
  detail: SandDetail = 'full';
  private readonly bytes = new Uint8Array(SIDE * SIDE * 4);
  private readonly track = new DataTexture(this.bytes, SIDE, SIDE);
  private ripples?: DataTexture;
  private readonly sunSeen: SandSun = { x: 0, z: -1, rise: 1, share: 0 };
  private wind = 0;
  private blown?: HeightGrid & { wind: number };
  private trodden?: HeightGrid;
  /** The map's middle in the world's count of points, a whole number of pieces. */
  private middle = { x: NaN, z: NaN };
  private pending: Points[] = [];
  private even = false;
  /** What waits for its light, oldest first; `begun`: a part of it is done. */
  private dirty: (Points & { begun: boolean })[] = [];
  /** The next picture lights all that waits: another sun, or a walker who was set down elsewhere. */
  private whole = false;
  /** Which pieces' places in the map hold anything but untouched sand. */
  private readonly written = new Uint8Array((SIDE / PIECE) ** 2);
  /** Sent parts the smaller pictures of the map don't know yet, counted in pictures. */
  private stale = 0;
  /** The bodies on the sand but the walking feet, by kind and side: where they were last, how long they have lain still, and the part of the beach they touch. */
  private readonly laid = new Map<string, { at: number[]; still: number; seen: boolean; area?: Points; damp: number; soaked: number }>();
  private readonly frame = { at: new Vector3(), ax: new Vector3(), up: new Vector3(), ahead: new Vector3() };
  private readonly heights = new Float32Array((PIECE + 2 * MARGIN) ** 2);
  private readonly left = new Float32Array((PIECE + 2 * MARGIN) ** 2);
  private readonly light = { sun: new Float32Array((PIECE + 2 * MARGIN) ** 2), sky: new Float32Array((PIECE + 2 * MARGIN) ** 2) };

  readonly uniforms = {
    sandTrack: { value: this.track as Texture },
    /** The map's middle (world x and z, m), half its size, and one over its size. */
    sandTrackAt: { value: new Vector4(0, 0, SIDE * CELL / 2, 1 / (SIDE * CELL)) },
    sandRipples: { value: null as Texture | null },
    /** Where people walk: the bar's middle, how far round it, and half the width of the way down to the sea, m. */
    sandTrodden: { value: new Vector4(1e6, 1e6, 9, 1.7) },
    /** The sun's share of flat sand's light, how much of the forms is drawn, and the height over the sea the ripples begin at (from, to). */
    sandForms: { value: new Vector4(0.8, 0.8, 0.5, 0.75) },
  };

  constructor() {
    for (let k = 0; k < this.bytes.length; k += 4) this.bytes.set(FLAT, k);
    this.track.format = RGBAFormat;
    this.track.type = UnsignedByteType;
    this.track.wrapS = this.track.wrapT = RepeatWrapping;
    this.track.magFilter = LinearFilter;
    this.track.minFilter = LinearMipmapLinearFilter;
    this.track.generateMipmaps = true;
    this.track.anisotropy = 4;
    this.track.needsUpdate = true;
  }

  /** The sun and the wind the sand lies under; the ripples are lit anew only when one of them changed. */
  setSky(direction: Vector3, wind: number): void {
    const sun = sandSun(direction);
    const blown = wind < 0 ? -1 : 1;
    const same = Math.abs(sun.x - this.sunSeen.x) + Math.abs(sun.z - this.sunSeen.z) + Math.abs(sun.rise - this.sunSeen.rise) < 1e-4;
    if (this.ripples && same && blown === this.wind) return;
    Object.assign(this.sunSeen, sun);
    this.wind = blown;
    this.uniforms.sandForms.value.x = sun.share;
    this.lightRipples();
    this.repack();
  }

  private lightRipples(): void {
    const grid = this.blown?.wind === this.wind ? this.blown : this.blown = { ...rippleGrid(this.wind), wind: this.wind };
    this.trodden ??= troddenGrid();
    const bytes = new Uint8Array(grid.nx * grid.nz * 4);
    this.lightPiece(grid, bytes, 0, grid.nz);
    this.lightPiece(this.trodden, bytes, 2, grid.nz);
    this.ripples?.dispose();
    const map = new DataTexture(bytes, grid.nx, grid.nz);
    map.wrapS = map.wrapT = RepeatWrapping;
    map.magFilter = LinearFilter;
    map.minFilter = LinearMipmapLinearFilter;
    map.generateMipmaps = true;
    map.anisotropy = 8;
    map.needsUpdate = true;
    this.ripples = map;
    this.uniforms.sandRipples.value = map;
  }

  /** One piece's two lights into two of the four bytes, its rows spread to `rows`. The whole gives as much light as flat sand: from afar the beach keeps its brightness. */
  private lightPiece(grid: HeightGrid, bytes: Uint8Array, first: number, rows: number): void {
    const { nx, nz } = grid, count = nx * nz;
    const light = { sun: new Float32Array(count), sky: new Float32Array(count) };
    lightForms(grid, this.sunSeen, 'wrap', light, undefined, 0.12, 0.35);
    let sun = 0, sky = 0;
    for (let k = 0; k < count; k += 1) { sun += light.sun[k]; sky += light.sky[k]; }
    sun = count / Math.max(1e-6, sun);
    sky = count / sky;
    let seed = 1;
    for (let j = 0; j < rows; j += 1) {
      const v = j * nz / rows, j0 = Math.floor(v), f = v - j0, a = j0 * nx, b = (j0 + 1) % nz * nx;
      for (let i = 0; i < nx; i += 1) {
        // A step of a byte is broken up by a little noise, so no smooth slope shows bands.
        seed = (seed * 16807) % 2147483647;
        const noise = seed / 2147483647, to = (j * nx + i) * 4 + first;
        bytes[to] = Math.min(255, (light.sun[a + i] * (1 - f) + light.sun[b + i] * f) * sun / SUN_TOP * 255 + noise);
        bytes[to + 1] = Math.min(255, (light.sky[a + i] * (1 - f) + light.sky[b + i] * f) * sky / SKY_TOP * 255 + noise);
      }
    }
  }

  clear(): void {
    this.bed.clear();
    this.thrown.clear();
    this.laid.clear();
    this.pending = [];
    this.dirty = [];
    this.middle = { x: NaN, z: NaN };
  }

  /** One foot this picture: `ground` the untouched beach's height under it, `dt` the picture's time. */
  press(sole: SoleInSand, ground: number, dt: number): void {
    // The two feet's work comes in turn, each every second picture: the foot itself covers what is late.
    if (this.even === (sole.side === 'left')) this.bed.press(sole);
    this.thrown.foots(sole, ground, dt);
  }

  /** What the walker, or whoever sits, lies or lays something down, has to do with this sand. `heightAt`: the untouched beach. */
  giving(under: GivingSand['under'], heightAt: (x: number, z: number) => number): GivingSand {
    return {
      under,
      press: (sole, dt) => this.press(sole, heightAt(sole.x, sole.z), dt),
      lay: (body) => this.lay(body, under(body.x, body.z)),
      layBoard: (board) => this.layBoard(board, under, heightAt),
      gives: (kind, newtons, x, z) => givesUnder(kind, kind === 'seat' ? newtons * WIDE_SEAT : newtons, under(x, z).firm),
      boardAtRest: (deckDown, x, z, push) => boardAtRest(deckDown, under(x, z).firm, push),
      boardBed: (x, z) => boardBed(under(x, z).firm),
      boardHeight: (deckDown, pitch, x, z, newtons) => boardHeight(deckDown, pitch, under(x, z).firm, newtons),
    };
  }

  /** One body that is no walking foot, where it is this picture. */
  lay(body: LaidInSand, { firm, water }: SandUnderfoot): void {
    const { at, ax, up, ahead } = this.frame, { kind, side, heading, depth, pitch = 0, roll = 0, size = 1 } = body;
    if (depth <= 0) return;
    const stamp = stampOf(kind);
    ahead.set(Math.sin(heading) * Math.cos(pitch), Math.sin(pitch), Math.cos(heading) * Math.cos(pitch));
    ax.set(Math.cos(heading), 0, -Math.sin(heading));
    up.crossVectors(ahead, ax);
    ax.multiplyScalar(Math.cos(roll)).addScaledVector(up, Math.sin(roll));
    up.crossVectors(ahead, ax);
    let low = stamp.low;
    if (pitch || roll) {
      low = Infinity;
      for (let k = 0; k < stamp.y.length; k += 1) if (stamp.y[k] < 10) low = Math.min(low, stamp.y[k] * up.y + (stamp.x0 + k % stamp.nx * CELL) * ax.y + (stamp.z0 + Math.floor(k / stamp.nx) * CELL) * ahead.y);
    }
    // The right hand's thumb lies on the inner side; a left hand is the same one turned over.
    if (kind === 'hand' && side === 'left') ax.negate();
    at.set(body.x, -depth - low * size, body.z);
    this.set(`${kind} ${side ?? ''}`, kind, size, firm, water);
  }

  /** The drawn board where it is this picture, its bottom, its deck or its fins in the sand. */
  layBoard(board: Matrix4, under: GivingSand['under'], heightAt: (x: number, z: number) => number): void {
    const { at, ax, up, ahead } = this.frame;
    board.extractBasis(ax, up, ahead);
    at.setFromMatrixPosition(board);
    const { x, z } = at, ground = heightAt(x, z), { firm, water } = under(x, z);
    // Heights over the untouched beach, whose slope is taken as one plane under the whole board.
    const gx = heightAt(x + 0.5, z) - heightAt(x - 0.5, z), gz = heightAt(x, z + 0.5) - heightAt(x, z - 0.5);
    at.y -= ground;
    if (at.y > 1.2) return;
    for (const axis of [ax, up, ahead]) axis.y -= gx * axis.x + gz * axis.z;
    if (up.y > 0) {
      this.set('board', 'board', 1, firm, water);
    } else {
      ax.negate();
      up.negate();
      this.set('board', 'deck', 1, firm, water);
    }
  }

  /** Lays the body whose frame is in `frame`, unless it has settled where it is. */
  private set(key: string, kind: LaidKind, size: number, firm: number, water: number): void {
    const { at, ax, up, ahead } = this.frame;
    const now = [at.x, at.y, at.z, ax.y * 0.3, ahead.x * 0.5, ahead.y * 0.5, ahead.z * 0.5];
    const old = this.laid.get(key);
    const moved = old ? Math.max(...now.map((v, k) => Math.abs(v - old.at[k]))) : 1;
    const still = old && moved < 2e-4 ? old.still + 1 : 0;
    if (old) old.seen = true;
    if (old && still > 12) { old.still = still; return; }
    const damp = Math.min(1, Math.max(0, firm)), t = Math.min(1, Math.max(0, (water - 0.01) / 0.03)), soaked = t * t * (3 - 2 * t);
    const stamp = shownIn(kind, firm), gone = old ? Math.hypot(now[0] - old.at[0], now[2] - old.at[2]) : 0;
    const way = old && gone > 4e-4 ? { x: (now[0] - old.at[0]) / gone, z: (now[2] - old.at[2]) / gone } : undefined;
    const touched = this.bed.lay(stamp, at, ax, up, ahead, size, damp, soaked, way);
    if (!touched) { if (old) old.seen = false; return; }
    const area = old?.area ? { x0: Math.min(old.area.x0, touched.x0), x1: Math.max(old.area.x1, touched.x1), z0: Math.min(old.area.z0, touched.z0), z1: Math.max(old.area.z1, touched.z1) } : touched;
    this.laid.set(key, { at: now, still, seen: true, area, damp, soaked });
  }

  /** Bodies nobody laid this picture have let go. */
  private letGo(): void {
    for (const [key, body] of this.laid) {
      if (!body.seen) {
        this.laid.delete(key);
        if (body.area) this.bed.loosen(body.area, body.damp, body.soaked);
      }
      body.seen = false;
    }
  }

  /** A wave's work on the tracks, and the thrown sand's flight. */
  advance(dt: number, depthAt: (x: number, z: number) => number, heightAt: (x: number, z: number) => number, sun: { x: number; y: number; z: number }): void {
    // A picture without time moves nobody: nothing has let go in it.
    if (!(dt > 0)) return;
    this.even = !this.even;
    this.letGo();
    this.bed.settle(dt);
    this.bed.wash(dt, depthAt);
    this.thrown.update(dt, heightAt, sun);
  }

  setDetail(detail: SandDetail): void {
    this.detail = detail;
    this.thrown.setLimit(THROWN[detail]);
  }

  /** Before a picture: the map follows `x`, `z`, and what changed is lit and sent. */
  update(renderer: WebGLRenderer, x: number, z: number): void {
    const mx = Math.round(x / CELL / PIECE) * PIECE, mz = Math.round(z / CELL / PIECE) * PIECE;
    if (mx !== this.middle.x || mz !== this.middle.z) this.travel(mx, mz);
    for (const area of this.bed.takeChanged()) { const { x0, x1, z0, z1 } = this.around(area); this.wait(x0, x1, z0, z1); }
    // A share of it each picture, the oldest first: a print that a wave takes, or one under a foot, may lag a few pictures.
    const { dirty } = this;
    for (let left = this.whole ? Infinity : POINTS[this.detail]; left > 0 && dirty.length;) {
      const area = dirty[0], wide = area.x1 - area.x0, rows = Math.min(area.z1 - area.z0, 2 * Math.ceil(left / wide / 2));
      this.pack(area.x0, area.x1, area.z0, area.z0 + rows);
      left -= wide * rows;
      area.z0 += rows;
      area.begun = true;
      if (area.z0 >= area.z1) dirty.shift();
    }
    this.whole = false;
    this.send(renderer);
  }

  /** A changed rectangle with what lies round it, as far as a rim's shade falls under this sun and the rings reach. Even ends: the sky is worked out at every second point. */
  private around({ x0, x1, z0, z1 }: Points): Points {
    const far = Math.min(MARGIN, Math.ceil(Math.max(0.02 / this.sunSeen.rise, RINGS[1]) / CELL));
    return { x0: x0 - far & ~1, x1: x1 + far + 1 & ~1, z0: z0 - far & ~1, z1: z1 + far + 1 & ~1 };
  }

  /** A rectangle waits for its light. */
  private wait(x0: number, x1: number, z0: number, z1: number): void {
    const half = SIDE / 2, { x, z } = this.middle;
    x0 = Math.max(x0, x - half); x1 = Math.min(x1, x + half);
    z0 = Math.max(z0, z - half); z1 = Math.min(z1, z + half);
    if (x0 >= x1 || z0 >= z1) return;
    // The same place twice is one work, unless much between them would be lit for nothing.
    for (const d of this.dirty) {
      if (d.begun) continue;
      const a0 = Math.min(d.x0, x0), a1 = Math.max(d.x1, x1), b0 = Math.min(d.z0, z0), b1 = Math.max(d.z1, z1);
      if ((a1 - a0) * (b1 - b0) > 1.1 * ((x1 - x0) * (z1 - z0) + (d.x1 - d.x0) * (d.z1 - d.z0))) continue;
      d.x0 = a0; d.x1 = a1; d.z0 = b0; d.z1 = b1;
      return;
    }
    this.dirty.push({ x0, x1, z0, z1, begun: false });
  }

  /** The map moves by whole pieces: only the ones that come in are written, over the ones that went out. */
  private travel(mx: number, mz: number): void {
    const half = SIDE / 2, old = this.middle, count = SIDE / PIECE;
    this.middle = { x: mx, z: mz };
    if (!(Math.abs(mx - old.x) + Math.abs(mz - old.z) < SIDE / 4)) this.whole = true;
    this.uniforms.sandTrackAt.value.set(mx * CELL, mz * CELL, half * CELL, 1 / (SIDE * CELL));
    for (let b = 0; b < count; b += 1) for (let a = 0; a < count; a += 1) {
      const x0 = mx - half + a * PIECE, z0 = mz - half + b * PIECE;
      if (x0 >= old.x - half && x0 < old.x + half && z0 >= old.z - half && z0 < old.z + half) continue;
      const i = x0 / PIECE, j = z0 / PIECE, slot = this.slot(i, j);
      if (this.written[slot]) { this.fillFlat(x0, z0); this.written[slot] = 0; }
      // Its own prints and the shade of its neighbours'.
      for (let q = j - 1; q <= j + 1; q += 1) for (let p = i - 1; p <= i + 1; p += 1) {
        const box = this.bed.piece(p, q)?.box;
        if (!box || box.x1 <= box.x0) continue;
        const area = this.around({ x0: p * PIECE + box.x0, x1: p * PIECE + box.x1, z0: q * PIECE + box.z0, z1: q * PIECE + box.z1 });
        this.wait(Math.max(area.x0, x0), Math.min(area.x1, x0 + PIECE), Math.max(area.z0, z0), Math.min(area.z1, z0 + PIECE));
      }
    }
  }

  /** A piece's place in the map. */
  private slot(i: number, j: number): number {
    const count = SIDE / PIECE;
    return (((j % count) + count) % count) * count + ((i % count) + count) % count;
  }

  /** Untouched sand over a piece's place. */
  private fillFlat(x0: number, z0: number): void {
    const { bytes } = this, x = ((x0 % SIDE) + SIDE) % SIDE, z = ((z0 % SIDE) + SIDE) % SIDE;
    for (let j = 0; j < PIECE; j += 1) for (let i = 0, to = ((z + j) * SIDE + x) * 4; i < PIECE; i += 1, to += 4) for (let k = 0; k < 4; k += 1) bytes[to + k] = FLAT[k];
    this.pending.push({ x0, x1: x0 + PIECE, z0, z1: z0 + PIECE });
  }

  private repack(): void {
    const { x, z } = this.middle;
    if (Number.isNaN(x)) return;
    this.dirty = [];
    this.middle = { x: NaN, z: NaN };
    this.travel(x, z);
  }

  /** Lights a rectangle of points and writes its bytes; more than a piece a side is cut up. */
  private pack(x0: number, x1: number, z0: number, z1: number): void {
    const half = SIDE / 2;
    x0 = Math.max(x0, this.middle.x - half); x1 = Math.min(x1, this.middle.x + half);
    z0 = Math.max(z0, this.middle.z - half); z1 = Math.min(z1, this.middle.z + half);
    for (let zs = z0; zs < z1; zs += PIECE) for (let xs = x0; xs < x1; xs += PIECE) this.packPiece(xs, Math.min(x1, xs + PIECE), zs, Math.min(z1, zs + PIECE));
  }

  private packPiece(x0: number, x1: number, z0: number, z1: number): void {
    const { heights, left, light, bytes } = this;
    const nx = x1 - x0 + 2 * MARGIN, nz = z1 - z0 + 2 * MARGIN;
    const any = this.bed.block(x0 - MARGIN, z0 - MARGIN, nx, nz, heights, left);
    if (any) lightForms({ heights, nx, nz, dx: CELL, dz: CELL }, this.sunSeen, 'hold', light, { x0: MARGIN, x1: nx - MARGIN, z0: MARGIN, z1: nz - MARGIN }, Math.min(MARGIN * CELL, DEEPEST / this.sunSeen.rise), 0.25, RINGS, true);
    for (const i of [x0, x1 - 1]) for (const j of [z0, z1 - 1]) this.written[this.slot(Math.floor(i / PIECE), Math.floor(j / PIECE))] = 1;
    for (let z = z0; z < z1; z += 1) {
      const row = (((z % SIDE) + SIDE) % SIDE) * SIDE;
      let from = (z - z0 + MARGIN) * nx + MARGIN;
      for (let x = x0; x < x1; x += 1, from += 1) {
        const to = (row + ((x % SIDE) + SIDE) % SIDE) * 4;
        if (!any) { bytes[to] = FLAT[0]; bytes[to + 1] = FLAT[1]; bytes[to + 2] = FLAT[2]; bytes[to + 3] = FLAT[3]; continue; }
        bytes[to] = Math.min(255, light.sun[from] / SUN_TOP * 255 + 0.5);
        bytes[to + 1] = Math.min(255, light.sky[from] / SKY_TOP * 255 + 0.5);
        bytes[to + 2] = Math.max(0, Math.min(255, (heights[from] - HEIGHT_LOW) / HEIGHT_SPAN * 255 + 0.5));
        bytes[to + 3] = left[from] * 255 + 0.5;
      }
    }
    this.pending.push({ x0, x1, z0, z1 });
  }

  /** Sends what was written: a few rectangles as they are, many as the whole map. */
  private send(renderer: WebGLRenderer): void {
    const { pending, track } = this;
    if (!pending.length) {
      if (!this.stale) return;
      const gl = renderer.getContext() as WebGL2RenderingContext, state = renderer.state as unknown as State;
      state.activeTexture(gl.TEXTURE0);
      state.bindTexture(gl.TEXTURE_2D, (renderer.properties.get(track) as { __webglTexture: WebGLTexture }).__webglTexture);
      gl.generateMipmap(gl.TEXTURE_2D);
      this.stale = 0;
      return;
    }
    this.pending = [];
    if (pending.length > 40) track.needsUpdate = true;
    const kept = renderer.properties.get(track) as { __webglTexture?: WebGLTexture; __version?: number };
    // The whole map, the first time and after a far jump.
    if (!kept.__webglTexture || kept.__version !== track.version) { renderer.initTexture(track); this.stale = 0; return; }
    const wrap = (v: number) => ((v % SIDE) + SIDE) % SIDE;
    const parts: [number, number, number, number][] = [];
    for (const { x0, x1, z0, z1 } of pending) for (let z = z0; z < z1;) {
      const tz = wrap(z), nz = Math.min(z1 - z, SIDE - tz);
      for (let x = x0; x < x1;) {
        const tx = wrap(x), nx = Math.min(x1 - x, SIDE - tx);
        parts.push([tx, tz, nx, nz]);
        x += nx;
      }
      z += nz;
    }
    // Not by three's `copyTextureToTexture`: after each `resetState` (the sea's waves, every picture) it asks the card for five settings and waits for the
    // answers, 2 ms a picture here.
    const gl = renderer.getContext() as WebGL2RenderingContext, state = renderer.state as unknown as State;
    state.activeTexture(gl.TEXTURE0);
    state.bindTexture(gl.TEXTURE_2D, kept.__webglTexture!);
    state.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    state.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    state.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    state.pixelStorei(gl.UNPACK_ROW_LENGTH, SIDE);
    for (const [x, z, nx, nz] of parts) {
      state.pixelStorei(gl.UNPACK_SKIP_PIXELS, x);
      state.pixelStorei(gl.UNPACK_SKIP_ROWS, z);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, x, z, nx, nz, gl.RGBA, gl.UNSIGNED_BYTE, this.bytes);
    }
    for (const name of [gl.UNPACK_ROW_LENGTH, gl.UNPACK_SKIP_PIXELS, gl.UNPACK_SKIP_ROWS]) state.pixelStorei(name, 0);
    // The smaller pictures of the map, which only sand some way off reads, are made every fourth picture and once more at the end.
    if (++this.stale >= 4) { gl.generateMipmap(gl.TEXTURE_2D); this.stale = 0; }
  }

  dispose(): void {
    this.track.dispose();
    this.ripples?.dispose();
    this.thrown.dispose();
  }
}

/** What the sand's program needs before its own `main`. With `early` the card can throw hidden points away although the program writes a depth. */
export function deepSandPars(detail: SandDetail, early: boolean): string {
  return /* glsl */ `
${detail !== 'none' && early ? EARLY_DEPTH : ''}
uniform sampler2D sandTrack;
uniform vec4 sandTrackAt;
uniform sampler2D sandRipples;
uniform vec4 sandForms;
uniform vec4 sandTrodden;
${detail === 'none' ? '' : `// The map rounded over two of its points.
vec4 sandRounded( vec2 at, vec2 gradX, vec2 gradY ) {
  const vec2 d = vec2( ${(0.5 * CELL).toFixed(6)}, -${(0.5 * CELL).toFixed(6)} );
  gradX *= sandTrackAt.w;
  gradY *= sandTrackAt.w;
  return 0.25 * ( textureGrad( sandTrack, ( at + d.xx ) * sandTrackAt.w, gradX, gradY ) + textureGrad( sandTrack, ( at + d.xy ) * sandTrackAt.w, gradX, gradY )
    + textureGrad( sandTrack, ( at + d.yx ) * sandTrackAt.w, gradX, gradY ) + textureGrad( sandTrack, ( at + d.yy ) * sandTrackAt.w, gradX, gradY ) );
}
`}`;
}

/** How many steps the eye's line is followed down into the sand, and their height, m. */
const MARCH = { full: [16, 0.0055], some: [9, 0.0098] } as const;

/**
 * In the sand's program, after its colour and before what it mirrors: the forms' light. `sandWorld`, `sandWet`, `sandBroad`, `sandLow`, `sandMottled` and
 * `sandView` are the sand's own (`sandTexture.ts`).
 */
export function deepSandFragment(detail: SandDetail): string {
  const march = detail !== 'none' && MARCH[detail];
  return /* glsl */ `
{
  vec2 at = sandWorld;
  vec2 gradX = dFdx( sandWorld ), gradY = dFdy( sandWorld );
  vec4 track = vec4( ${(1 / SUN_TOP).toFixed(4)}, ${(1 / SKY_TOP).toFixed(4)}, ${(-HEIGHT_LOW / HEIGHT_SPAN).toFixed(4)}, 1.0 );
  vec2 off = abs( at - sandTrackAt.xy ) / sandTrackAt.z;
  float near = 1.0 - smoothstep( 0.80, 0.96, max( off.x, off.y ) );
  float sunk = 0.0;
${march ? '  float hollow = 0.0;\n' : ''}  // Points of 27 cm of the map's small pictures tell where nothing was ever pressed, wider than a rim's shade: there the sand is as it was.
  if ( near > 0.0 && textureLod( sandTrack, at * sandTrackAt.w, 5.0 ).a < 0.9985 ) {
${march ? `    // Only where a foot has been: the eye's line is followed down into the sand to where it meets it.
    if ( textureLod( sandTrack, at * sandTrackAt.w, 4.0 ).a < 0.998 ) {
      vec2 slant = sandView.xz / max( 0.16, sandView.y );
      float lod = max( 0.0, log2( min( length( gradX ), length( gradY ) ) * ${(1 / CELL).toFixed(1)} ) );
      float over = 0.0, high = 0.02, was = 0.02, lowest = 0.0;
      const float STEP = ${march[1].toFixed(4)};
      for ( int i = 0; i < ${march[0]}; ++i ) {
        float ground = textureLod( sandTrack, ( sandWorld + slant * high ) * sandTrackAt.w, lod ).b * ${HEIGHT_SPAN} - ${-HEIGHT_LOW};
        over = high - ground;
        lowest = min( lowest, ground );
        if ( over <= 0.0 ) { high += STEP * ( -over ) / max( 1e-5, was - over ); break; }
        was = over;
        high -= STEP;
      }
      // Where that line went over a hollow, seen from near, the place is searched once more on rounded ground: a steep wall that runs askew to the map's points
      // looked like a comb. Not in the shallow prints on damp sand, which showed none and would lose their small toes.
      hollow = max( smoothstep( 0.019, 0.026, -lowest ), smoothstep( 0.001, 0.004, -lowest ) * ( 1.0 - smoothstep( 0.02, 0.4, sandWet ) ) ) * ( 1.0 - smoothstep( 0.5, 1.5, lod ) );
      if ( hollow > 0.0 ) {
        float under = high - 1.5 * STEP, upper = high + 1.5 * STEP;
        for ( int i = 0; i < 5; ++i ) {
          float middle = 0.5 * ( under + upper );
          if ( middle > sandRounded( sandWorld + slant * middle, vec2( 0.0 ), vec2( 0.0 ) ).b * ${HEIGHT_SPAN} - ${-HEIGHT_LOW} ) upper = middle; else under = middle;
        }
        high = mix( high, 0.5 * ( under + upper ), hollow );
      }
      at = sandWorld + slant * high;
      sunk = max( 0.0, -high ) * near;
    }
` : ''}    vec4 seen = textureGrad( sandTrack, at * sandTrackAt.w, gradX * sandTrackAt.w, gradY * sandTrackAt.w );
${march ? '    if ( hollow > 0.0 ) seen = mix( seen, sandRounded( at, gradX, gradY ), hollow );\n' : ''}    track = mix( track, seen, near );
  }
${march ? `  // A foot in its hollow is seen down to the sand it stands on: there the picture's depth is the hollow's, never nearer than the beach.
  gl_FragDepth = sunk > 0.0004
    ? max( gl_FragCoord.z, 1.0 - ( 1.0 - gl_FragCoord.z ) / ( 1.0 + sunk / max( 0.05, cameraPosition.y - vSeabedWorld.y ) ) ) : gl_FragCoord.z;
` : ''}
  float away = length( cameraPosition - vSeabedWorld );
  float seenForms = 1.0 - smoothstep( 14.0, 46.0, away );
  float fromSun = track.r * ${SUN_TOP.toFixed(1)}, fromSky = track.g * ${SKY_TOP.toFixed(1)};
  float dryForms = seenForms * ( 1.0 - smoothstep( 0.02, 0.4, sandWet ) ) * smoothstep( sandForms.z, sandForms.w, sandHeight + 0.05 * sandLow ) * track.a;
  if ( dryForms > 0.004 ) {
    // One piece laid twice, moved along by a slow field, so that it never shows as a piece; the slow field also bends its crests by some ten degrees.
    vec2 lain = at + vec2( 0.55, 0.42 ) * vec2( sandLow, sandBroad );
    vec2 grid = vec2( ${(1 / RIPPLES.width).toFixed(6)}, ${(1 / RIPPLES.length).toFixed(6)} );
    vec2 gx = gradX * grid, gy = gradY * grid;
    float lay = sandValue( at * 0.23 + vec2( 7.0, 3.0 ) ) * 6.0;
    float layAt = floor( lay );
    vec4 blown = textureGrad( sandRipples, lain * grid + sin( vec2( 3.0, 7.0 ) * layAt ), gx, gy );
${detail === 'none' ? '' : `    vec4 next = textureGrad( sandRipples, lain * grid + sin( vec2( 3.0, 7.0 ) * ( layAt + 1.0 ) ), gx, gy );
    blown = mix( blown, next, smoothstep( 0.36, 0.64, fract( lay ) ) );
`}    // Where the wind sweeps the sand, over some ten metres, and where people walk: round the bar and from it to the sea.
    float swept = smoothstep( -0.42, 0.3, ( 2.0 * sandValue( sandWorld / 11.0 + vec2( 3.4, 8.2 ) ) - 1.0 ) + 0.3 * sandMottled + 0.25 * sandBroad );
    vec2 bar = sandWorld - sandTrodden.xy;
    float walked = 1.0 - smoothstep( 0.55, 1.15, length( bar ) / sandTrodden.z + 0.22 * sandBroad );
    float path = abs( bar.x + 3.0 + 1.4 * sandLow ) / sandTrodden.w + 0.35 * sandMottled;
    walked = max( walked, ( 1.0 - smoothstep( 0.6, 1.7, path ) ) * step( bar.y, 0.0 ) );
    float ripples = dryForms * mix( 0.1, 1.0, swept ) * ( 1.0 - walked );
    float prints = dryForms * max( walked, 0.42 * ( 1.0 - swept ) );
    fromSun *= 1.0 + ripples * ( blown.r * ${SUN_TOP.toFixed(1)} - 1.0 ) + prints * ( blown.b * ${SUN_TOP.toFixed(1)} - 1.0 );
    fromSky *= 1.0 + ripples * ( blown.g * ${SKY_TOP.toFixed(1)} - 1.0 ) + prints * ( blown.a * ${SKY_TOP.toFixed(1)} - 1.0 );
  }
  // A film of water fills the small forms and throws light into their shade.
  float light = 1.0 + sandForms.y * ( 1.0 - 0.4 * sandGloss ) * ( mix( fromSky, fromSun, sandForms.x ) - 1.0 );
  // Damp sand pressed together shows its water: a print there is a little darker than the strip, as today's drawn one. It grows evenly from
  // the first touch to a foot's depth: with a step at some depth between, a board's wide bed had a band with straight edges across it.
  light *= 1.0 - 0.22 * sandWet * near * clamp( ( ${-HEIGHT_LOW} - ${HEIGHT_SPAN} * track.b ) / 0.0095, 0.0, 1.0 );
  // In the shade the light comes from the sunny sand round it: a little warmer (a choice).
  vec3 warm = light * mix( vec3( 1.0 ), vec3( 1.06, 1.0, 0.92 ), clamp( 1.0 - light, 0.0, 1.0 ) );
  diffuseColor.rgb *= mix( vec3( 1.0 ), warm, clamp( vSeabedSand, 0.0, 1.0 ) );
}
`;
}
