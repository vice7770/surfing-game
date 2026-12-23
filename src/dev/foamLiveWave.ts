/**
 * Dev only: a made-up straight wave for the live foam (`foam-live-sheet.html`), and what its front asks for, so that the
 * pieces' motion can be looked at and measured without the game's sea.
 *
 * The wave is a bore that runs toward +z at a steady pace: still water of depth `depth` ahead, `height` more at the crest.
 * Its pace and the power it loses follow from those two (momentum and mass across a jump). A wave that only partly breaks
 * loses less than a jump of its height: then its power is given. It is written into the same 1 m grid the game's sea has.
 */
import { DataTexture, FloatType, NearestFilter, RGBAFormat, RGFormat, Vector2, Vector4, type IUniform, type Texture } from 'three';

const G = 9.81;
const WATER = 1025;

export interface FoamWaveShape { depth: number; height: number; /** Front's length over its height. */ lean?: number; /** What it loses, W a metre, when it is not a whole jump. */ power?: number; /** The side of its grid's cells, m; 1 as the game's sea. */ cell?: number }

/**
 * Waves that lose 0.7, 2.65, 10 and 20 kW a metre of crest. The first and the last two are whole jumps, foam to the limit of
 * 0.35 of the height squared. `middle` is the Canyon's usual wave (docs/research/foam-engine/LAWS.md): 1.2 m high and only partly broken.
 */
export const FOAM_WAVES: Record<string, FoamWaveShape> = {
  weak: { depth: 0.8, height: 0.445 },
  middle: { depth: 1.6, height: 1.2, power: 2650 },
  strong: { depth: 1.5, height: 1.212 },
  heavy: { depth: 2.0, height: 1.6 },
  // A face of 65 degrees where it is steepest, for a front that lies along it (docs/research/foam-engine/START.md); far steeper than the game's grid of 1 m can hold.
  steep: { depth: 2.0, height: 2.4, lean: 0.7, power: 20000, cell: 0.25 },
};

export class FoamWave {
  readonly pace: number;
  /** What the front loses, W a metre. */
  readonly power: number;
  readonly front: number;
  readonly nx: number;
  readonly nz: number;
  readonly surface: Float32Array;
  readonly flow: Float32Array;
  readonly uniforms: { waterSurface: IUniform<Texture>; waterFlow: IUniform<Texture>; waterBed: IUniform<Texture>; waterGrid: IUniform<Vector4>; waterGridSize: IUniform<Vector2> };
  time = 0;

  constructor(readonly shape: FoamWaveShape, seconds = 24) {
    const { depth, height, lean = 3.5, cell = 1 } = shape;
    this.nx = 32 / cell + 1;
    const behind = depth + height;
    this.pace = Math.sqrt((G * behind * (depth + behind)) / (2 * depth));
    this.power = shape.power ?? (WATER * G * this.pace * height ** 3) / (4 * behind);
    this.front = lean * height;
    this.nz = Math.ceil((seconds * this.pace + 60) / cell);
    this.surface = new Float32Array(this.nx * this.nz * 2);
    this.flow = new Float32Array(this.nx * this.nz * 2);
    const texture = (data: Float32Array) => {
      const made = new DataTexture(data, this.nx, this.nz, RGFormat, FloatType);
      made.minFilter = made.magFilter = NearestFilter;
      made.needsUpdate = true;
      return made;
    };
    this.uniforms = {
      waterSurface: { value: texture(this.surface) }, waterFlow: { value: texture(this.flow) }, waterBed: { value: texture(new Float32Array(this.nx * this.nz * 2).fill(-depth)) },
      waterGrid: { value: new Vector4(-16, -40, cell, 0) }, waterGridSize: { value: new Vector2(this.nx, this.nz) },
    };
    this.at(0);
  }

  /** The crest's place, m. */
  get crest(): number { return this.pace * this.time; }

  /** Height over still water at `ahead` m in front of the crest (negative: behind it). */
  heightAhead(ahead: number): number {
    const { height } = this.shape;
    if (ahead >= this.front) return 0;
    if (ahead >= 0) {
      const t = 1 - ahead / this.front;
      return height * t * t * (3 - 2 * t);
    }
    return height * (0.45 + 0.55 * Math.exp(-((ahead / (8 * height)) ** 2)));
  }

  /** The water's mean speed there: what a steady wave needs to pass water on. */
  flowAhead(ahead: number): number {
    const eta = this.heightAhead(ahead);
    return (this.pace * eta) / (this.shape.depth + eta);
  }

  at(time: number): void {
    this.time = time;
    const { waterGrid, waterSurface, waterFlow } = this.uniforms;
    for (let j = 0; j < this.nz; j += 1) {
      const ahead = waterGrid.value.y + j * waterGrid.value.z - this.crest;
      const eta = this.heightAhead(ahead);
      const flow = this.flowAhead(ahead);
      for (let i = 0; i < this.nx; i += 1) {
        const n = 2 * (j * this.nx + i);
        this.surface[n] = eta;
        this.flow[n + 1] = flow;
      }
    }
    waterSurface.value.needsUpdate = true;
    waterFlow.value.needsUpdate = true;
  }
}

/** What a front asks for: the foam in its mass (m2, so m3 a metre of crest), the mass's length and mean depth (m), what it makes (m3 a second a metre), its eddies' speed, size and life. */
export interface FoamAsked { mass: number; length: number; depth: number; made: number; eddy: number; eddySize: number; eddyLife: number }

/** The advisor's laws (docs/research/foam-engine/LAWS.md), for a front of `power` W a metre. `slope` is the one number a picture has to decide (beta). */
export function foamAsked(power: number, pace: number, height: number, slope = 0.3): FoamAsked {
  const mass = Math.min(power / (WATER * G * pace * slope), 0.35 * height * height) / 0.45;
  const length = Math.min(3.3 * Math.sqrt(mass), 2.9 * height);
  const eddySize = 0.3 * height;
  const eddy = Math.cbrt((power * eddySize) / (WATER * 0.5 * length * height));
  return { mass, length, depth: mass / length, made: power / (0.45 * WATER * pace * pace), eddy, eddySize, eddyLife: eddySize / eddy };
}

/** The rows of `foamFront` (the order, 3.2) for `width` metres of the made-up wave, one a metre. */
export class FoamWaveFront {
  readonly rows: number;
  readonly asked: FoamAsked;
  readonly uniforms: { foamFront: IUniform<Texture>; foamFrontRows: IUniform<number> };
  private readonly data: Float32Array;

  constructor(private readonly wave: FoamWave, readonly width: number, slope = 0.3) {
    this.rows = Math.round(width);
    this.asked = foamAsked(wave.power, wave.pace, wave.shape.height, slope);
    this.data = new Float32Array(2 * 16 * this.rows);
    const texture = new DataTexture(this.data, 4, 2 * this.rows, RGBAFormat, FloatType);
    texture.minFilter = texture.magFilter = NearestFilter;
    this.uniforms = { foamFront: { value: texture }, foamFrontRows: { value: this.rows } };
  }

  /** A second row on each, half a metre behind it, that carries this share of its foam: for a moment two fronts lie over each other. */
  twice = 0;
  /** It stops breaking so many seconds in; what it carries then slides off at the law's rate, `stops` s to a share of 1/e. */
  stopsAt = Number.POSITIVE_INFINITY;
  stops = 2;
  /** Seconds from its breaking to the landing of its lip: the rows' clock counts from there, so it is negative before. */
  lands = 0;

  /** The wave as it stands now, `since` s after it began to break. */
  update(since: number): void {
    const { wave, asked } = this;
    const left = Math.exp(-Math.max(0, since - this.stopsAt) / this.stops);
    for (const [part, share] of [[0, left], [this.rows, this.twice * left]]) for (let i = 0; i < this.rows; i += 1) {
      this.data.set([
        i + 0.5 - this.rows / 2, wave.crest - (part ? 0.5 : 0), 0, 1,
        1, wave.pace, wave.shape.height, wave.shape.depth,
        share * asked.mass, Math.sqrt(share) * asked.length, Math.sqrt(share) * asked.depth, asked.eddy,
        0.37, since - this.lands, asked.eddySize, asked.eddyLife,
      ], 16 * (part + i));
    }
    this.uniforms.foamFrontRows.value = this.twice > 0 ? 2 * this.rows : this.rows;
    this.uniforms.foamFront.value.needsUpdate = true;
  }
}
