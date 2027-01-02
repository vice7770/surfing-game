import { withSteepFoam } from './foamSteep';
import {
  BufferGeometry, Camera, Color, DataTexture, DoubleSide, FloatType, GLSL3, Mesh, NearestFilter, Points, RGBAFormat, RawShaderMaterial, RedFormat, Scene, Sphere,
  WebGLRenderTarget, type Blending, type IUniform, type MagnificationTextureFilter, type Texture, type TextureDataType, type WebGLRenderer,
} from 'three';
import { foamLanesOf, foamShape } from './foamLanes';

/**
 * The live foam's pieces on the graphics card (part 5 of the foam engine, contract 3.2 and 3.3): a ring of places, each one
 * piece of foam, in two float textures that swap each step.
 *
 * - `foamPlace`: x, y, z in metres, age in seconds (below 0: nobody lives there).
 * - `foamMove`: the speed in m/s, and the kind plus the radius over half a metre (whole part and fraction).
 */
export const FOAM_LIVE_WIDTH = 512;
export const FOAM_LIVE_HEIGHT = 256;
export const FOAM_LIVE_PLACES = FOAM_LIVE_WIDTH * FOAM_LIVE_HEIGHT;
/** One row a birth: x, y, z, radius, vx, vy, vz, kind + a random number. */
export const FOAM_BIRTH_STRIDE = 8;
/** The most rows of thrown foam in one step (3.2). */
export const FOAM_BIRTH_MOST = 512;
/** The ring's first places are for what is thrown, the oldest written over; in the rest the rolling mass fills itself up. */
export const FOAM_THROWN_PLACES = 32 * FOAM_LIVE_WIDTH;
/** The last places are for the fronts beyond the counting grid: pieces without a past, set anew each step from the fronts themselves (`foamPick.ts`, `pickFar`). */
export const FOAM_FAR_PLACES = 16 * FOAM_LIVE_WIDTH;
/** A radius is kept as a fraction of this, m, so it stays below it. */
export const FOAM_RADIUS_UNIT = 0.5;

export const FOAM_KIND = { clump: 0, crumb: 1, strand: 2, drop: 3, mist: 4 } as const;

/** Seconds of the sea in one step of the pieces. */
export const FOAM_STEP = 1 / 60;

/**
 * How long a piece of each kind lives, s, at a radius of 5 cm; it goes with the square root of the radius, and by the piece's
 * own chance from 0.6 to 1.4 of it.
 */
export const FOAM_LIFE = [4.0, 3.0, 2.2, 1.1, 1.6] as const;

/** GLSL: a piece's kind, radius and life from its two texels. `foamChance` is a number of its own that stays the same all its life. */
export const foamPiecePars = /* glsl */ `
float foamKind( vec4 move ) { return floor( move.w ); }
float foamRadius( vec4 move ) { return fract( move.w ) * ${FOAM_RADIUS_UNIT.toFixed(1)}; }
float foamChance( vec4 move ) { return fract( fract( move.w ) * 7919.0 ); }
float foamLife( vec4 move ) {
  float kind = foamKind( move );
  float life = kind < 0.5 ? ${FOAM_LIFE[0].toFixed(2)} : kind < 1.5 ? ${FOAM_LIFE[1].toFixed(2)} : kind < 2.5 ? ${FOAM_LIFE[2].toFixed(2)} : kind == 4.0 ? ${FOAM_LIFE[4].toFixed(2)} : ${FOAM_LIFE[3].toFixed(2)};
  return life * sqrt( foamRadius( move ) / 0.05 ) * mix( 0.6, 1.4, foamChance( move ) );
}
`;

/** CPU twin of `foamLife`. */
export function foamLife(kindAndRadius: number): number {
  const kind = Math.floor(kindAndRadius);
  const part = kindAndRadius - kind;
  const chance = (part * 7919) % 1;
  return FOAM_LIFE[kind > 4 ? 3 : kind] * Math.sqrt((part * FOAM_RADIUS_UNIT) / 0.05) * (0.6 + 0.8 * chance);
}

/** Who throws: where its part of the thrown rows starts, how many places it has, and the next one of them to be written. */
export interface FoamThrower { readonly from: number; readonly places: number; head: number }

/** Where the ring of thrown foam stands after `count` more: the oldest places are written over, and it starts again at its end. */
export function ringAfter(head: number, count: number, places = FOAM_THROWN_PLACES): number {
  return (head + count) % places;
}

const PRECISION = 'precision highp float;\nprecision highp int;\nprecision highp sampler2D;\n';

const FULL_VERTEX = `${PRECISION}
void main() {
  gl_Position = vec4( gl_VertexID == 1 ? 3.0 : - 1.0, gl_VertexID == 2 ? 3.0 : - 1.0, 0.0, 1.0 );
}
`;

/** One WebGL 2 pass: a whole target, or a cloud of points or triangles into it. Sums (`blending`) carry their own weights. With a tube's lanes among its uniforms it reads the water from them (`foamLanes.ts`). */
export class FoamPass {
  private readonly scene = new Scene();
  private readonly geometry = new BufferGeometry();
  readonly material: RawShaderMaterial;

  constructor(readonly uniforms: Record<string, IUniform>, fragment: string, points?: { vertex: string; blending?: Blending; triangles?: boolean }) {
    // On the Wave Pool's tube its programs ask the written wave (`foamLanes.ts`), with the Canyon's steep face for the water as it is drawn (`foamSteep.ts`).
    const drawn = 'foamLanes' in uniforms ? foamLanesOf(uniforms) : uniforms.steepHead ? withSteepFoam : (program: string) => program;
    this.material = new RawShaderMaterial({
      name: 'foam-live', glslVersion: GLSL3, uniforms, vertexShader: points ? PRECISION + drawn(points.vertex) : FULL_VERTEX, fragmentShader: PRECISION + drawn(fragment),
      depthTest: false, depthWrite: false, side: DoubleSide, premultipliedAlpha: true, transparent: points?.blending !== undefined, ...(points?.blending === undefined ? {} : { blending: points.blending }),
    });
    const shape = foamShape(uniforms);
    if (shape) {
      this.material.uniforms.tubeShape = { value: shape };
      this.material.customProgramCacheKey = () => 'foam-live-run';
    }
    this.geometry.setDrawRange(0, points ? 0 : 3);
    this.geometry.boundingSphere = new Sphere();
    const body = points && !points.triangles ? new Points(this.geometry, this.material) : new Mesh(this.geometry, this.material);
    body.frustumCulled = false;
    this.scene.add(body);
  }

  /**
   * Draw into `target`, over what is there unless `clear`. A pass that writes every texel clears too: the M1 works tile by tile, and what isn't
   * cleared it first fetches from memory, only to write over it. The caller has put `autoClear` off (`foamPasses`).
   */
  draw(renderer: WebGLRenderer, target: WebGLRenderTarget, { points, clear = false }: { points?: number; clear?: boolean } = {}): void {
    if (points !== undefined) this.geometry.setDrawRange(0, points);
    renderer.setRenderTarget(target);
    if (clear) renderer.clear(true, false, false);
    renderer.render(this.scene, CAMERA);
  }

  dispose(): void {
    this.material.dispose();
    this.geometry.dispose();
  }
}

const CAMERA = new Camera();
const CLEAR = new Color();

/** Run the foam's passes and leave the renderer as it was. */
export function foamPasses(renderer: WebGLRenderer, run: () => void): void {
  const target = renderer.getRenderTarget();
  const { autoClear } = renderer;
  const alpha = renderer.getClearAlpha();
  renderer.getClearColor(CLEAR);
  renderer.autoClear = false;
  renderer.setClearColor(0x000000, 0);
  try {
    run();
  } finally {
    renderer.setClearColor(CLEAR, alpha);
    renderer.autoClear = autoClear;
    renderer.setRenderTarget(target);
  }
}

/** A float target of `count` textures, read texel by texel. */
export function foamTarget(width: number, height: number, count: number, type: TextureDataType = FloatType, filter: MagnificationTextureFilter = NearestFilter): WebGLRenderTarget {
  return new WebGLRenderTarget(width, height, {
    count, type, format: RGBAFormat, minFilter: filter, magFilter: filter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false,
  });
}

const BIRTH_COLUMNS = 128;
const EMPTY_PLACE = [0, 0, 0, -1], EMPTY_MOVE = [0, 0, 0, 0], EMPTY_OVER = [-1000, 0, 0, 0];

/** The ring's three pictures: place and age, speed and kind, and the height over the water in one number. */
function ringTarget(): WebGLRenderTarget {
  const target = foamTarget(FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT, 3);
  target.textures[2].format = RedFormat;
  return target;
}

/** The ring itself and the pass that writes births into it. */
export class FoamState {
  private now = ringTarget();
  private next = ringTarget();
  private readonly rows = new Float32Array(FOAM_BIRTH_MOST * FOAM_BIRTH_STRIDE);
  private readonly rowTexture = new DataTexture(this.rows, BIRTH_COLUMNS, (2 * FOAM_BIRTH_MOST) / BIRTH_COLUMNS, RGBAFormat, FloatType);
  private readonly birth: FoamPass;
  private empty = true;
  /** The lip's part of the ring: all of the thrown rows, until something else throws, too. */
  readonly lip: FoamThrower = { from: 0, places: FOAM_THROWN_PLACES, head: 0 };
  readonly uniforms: { foamPlace: IUniform<Texture>; foamMove: IUniform<Texture> };
  /** How high each piece is over the water, m: below -900 an empty place, -500 one just thrown, which nobody has measured yet. */
  readonly over: IUniform<Texture>;

  constructor() {
    this.uniforms = { foamPlace: { value: this.now.textures[0] }, foamMove: { value: this.now.textures[1] } };
    this.over = { value: this.now.textures[2] };
    this.birth = new FoamPass({ rows: { value: this.rowTexture }, head: { value: 0 }, from: { value: 0 }, places: { value: FOAM_THROWN_PLACES } }, /* glsl */ `
flat in vec4 bornPlace;
flat in vec4 bornMove;
layout( location = 0 ) out vec4 place;
layout( location = 1 ) out vec4 move;
layout( location = 2 ) out float over;
void main() { place = bornPlace; move = bornMove; over = - 500.0; }
`, { vertex: /* glsl */ `
uniform sampler2D rows;
uniform int head, from, places;
flat out vec4 bornPlace;
flat out vec4 bornMove;
void main() {
  ivec2 at = ivec2( ( 2 * gl_VertexID ) % ${BIRTH_COLUMNS}, ( 2 * gl_VertexID ) / ${BIRTH_COLUMNS} );
  vec4 a = texelFetch( rows, at, 0 );
  vec4 b = texelFetch( rows, at + ivec2( 1, 0 ), 0 );
  bornPlace = vec4( a.xyz, 0.0 );
  // The kind's fraction is the birth's random number: it moves the radius by less than a thousandth and gives the piece a chance of its own.
  bornMove = vec4( b.xyz, floor( b.w ) + clamp( a.w / ${FOAM_RADIUS_UNIT.toFixed(1)} + ( fract( b.w ) - 0.5 ) * 0.0005, 0.001, 0.999 ) );
  int slot = from + ( head + gl_VertexID ) % places;
  vec2 texel = vec2( float( slot % ${FOAM_LIVE_WIDTH} ), float( slot / ${FOAM_LIVE_WIDTH} ) ) + 0.5;
  gl_Position = vec4( texel / vec2( ${FOAM_LIVE_WIDTH}.0, ${FOAM_LIVE_HEIGHT}.0 ) * 2.0 - 1.0, 0.0, 1.0 );
  gl_PointSize = 1.0;
}
` });
  }

  /** The target the motion writes; `swap` then makes it the present one. */
  get target(): WebGLRenderTarget { return this.next; }
  /** The target that holds the present state (the measuring page reads it back). */
  get present(): WebGLRenderTarget { return this.now; }

  swap(): void {
    [this.now, this.next] = [this.next, this.now];
    this.uniforms.foamPlace.value = this.now.textures[0];
    this.uniforms.foamMove.value = this.now.textures[1];
    this.over.value = this.now.textures[2];
  }

  /** Empty the picture the motion writes next: rows it doesn't draw hold nobody, and the card needn't fetch the old one. */
  wipe(renderer: WebGLRenderer, target = this.next): void {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    renderer.setRenderTarget(target);
    // Age -1 everywhere: nobody lives there.
    gl.clearBufferfv(gl.COLOR, 0, EMPTY_PLACE);
    gl.clearBufferfv(gl.COLOR, 1, EMPTY_MOVE);
    gl.clearBufferfv(gl.COLOR, 2, EMPTY_OVER);
  }

  /** Empty the ring. */
  clear(renderer: WebGLRenderer): void {
    renderer.setClearColor(0x000000, 0);
    for (const target of [this.now, this.next]) this.wipe(renderer, target);
    this.lip.head = 0;
    this.empty = false;
  }

  /** Write this step's births of one thrower over the oldest places of its part. Rows past `FOAM_BIRTH_MOST` are left out. */
  bear(renderer: WebGLRenderer, rows: Float32Array, count: number, by: FoamThrower = this.lip): void {
    if (this.empty) this.clear(renderer);
    const born = Math.min(count, FOAM_BIRTH_MOST);
    if (born <= 0) return;
    this.rows.set(rows.subarray(0, born * FOAM_BIRTH_STRIDE));
    this.rowTexture.needsUpdate = true;
    for (const name of ['head', 'from', 'places'] as const) this.birth.uniforms[name].value = by[name];
    this.birth.draw(renderer, this.now, { points: born });
    by.head = ringAfter(by.head, born, by.places);
  }

  dispose(): void {
    this.now.dispose();
    this.next.dispose();
    this.rowTexture.dispose();
    this.birth.dispose();
  }
}
