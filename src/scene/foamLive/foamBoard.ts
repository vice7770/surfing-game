import { DataTexture, FloatType, RGBAFormat, Vector4, type IUniform, type Texture, type WebGLRenderer, type WebGLRenderTarget } from 'three';
import { SPLASH, SPLASH_AT, SPLASH_BORN, SPLASH_BIRTH_STRIDE, SPLASH_FULL, SPLASH_KIND, SPLASH_STRIDE, splashBirths, splashIsWall, type SplashAmount } from '../../wave/boardSplash';
import { groovePars, grooveUniforms } from '../water/boardGrooveGlsl';
import { grooveOnWallUniforms, withWallPieces } from '../water/grooveOnWall';
import { steepLook } from '../water/steepGlsl';
import { foamWaterPars } from './foamFill';
import type { FoamMotion } from './foamMotion';
import { FOAM_STEP, FoamPass, foamPasses, foamTarget } from './foamState';
import type { SnapFoam } from '../../wave/snapFoam';
import { withSnapFoam } from './SnapFoamPieces';

/**
 * The board's splash on the graphics card (`?boardSplash=engine`; `docs/research/board-splash-2026-12-23/DESIGN.md`): what
 * `splashBirths` says is thrown flies as single pieces, falls back on the wave, and part of it lies there as flat foam that
 * rides with the water, spreads and thins until it is gone. It reads the water the foam engine reads (`foamWaterAt`), the groove
 * and the board, and nothing goes back to the sea or the ride.
 *
 * The pieces have places of their own, `SPLASH.places`, in pictures of their own: they have no weight in the pile and no neighbours, so
 * the pile's work isn't done for them, and the breaking wave keeps every place it has. The page knows when each piece is gone at the latest
 * and gives its place to another then, never before; with few places left fewer and larger ones are born.
 *
 * Three pictures: place and age (under 0 it waits); speed and radius; what it is (`SPLASH_KIND`, 0 nobody), how long it flies and lies, its own
 * number. One that lies keeps in its height how far the groove takes it under the wave, and is drawn on the water as that is drawn; in its
 * upward speed and its flight the groove's slope there.
 */
const WIDTH = 128;
/** With a turning board's wall in them (`SnapFoam`) twice as many places: up to 4000 pieces lie on the water from before the turn, and they may not keep its water out. */
const WALL_PLACES = 2 * SPLASH.places;
const BIRTH_COLUMNS = 3 * 64;
const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);
const GRAVITY = 9.81;

/** How the pieces go once they are born. */
export const SPLASH_MOTION = {
  /** What lands goes over into the water's own speed in so many s, and slides on with this share of its own at first. */
  settles: 0.25,
  slides: 0.3,
  /** A piece counts as landed only so long after it left, s: at the edge it starts at the water. */
  after: 0.06,
  /** The groove is looked for no farther from the board than this, m. */
  groove: 6,
  /** The groove's slope is taken over so far to each side, m. */
  wall: 0.05,
  /** How thick the board is for what flies past it, m, over its bottom. */
  board: 0.07,
} as const;

/** GLSL: how far the groove takes the water down (or up) at a place, m. */
const GROOVE_HERE = /* glsl */ `
float splashGroove( vec2 xz ) {
  if ( grooveCount < 2 || distance( xz, grooveBoardAt.xz ) > ${f(SPLASH_MOTION.groove)} ) return 0.0;
  vec4 trim;
  return grooveAt( xz, ivec2( 1, grooveCount ), trim );
}
`;

const MOTION = /* glsl */ `
uniform sampler2D splashPlace, splashMove, splashIs;
uniform vec2 splashWind;
uniform vec4 foamBody[ 4 ];
${foamWaterPars}
${groovePars}
${GROOVE_HERE}
layout( location = 0 ) out vec4 place;
layout( location = 1 ) out vec4 move;
layout( location = 2 ) out vec4 is;
const float dt = ${FOAM_STEP.toFixed(8)};
/** Out of the board, to its nearer side. */
void besideBoard( inout vec3 at, inout vec3 v, float radius ) {
  if ( grooveCount < 1 ) return;
  vec3 d = ( at - grooveBoardAt ) * grooveBoardAxes;
  float s = d.z / grooveBoardLength + 0.5;
  if ( s <= 0.0 || s >= 1.0 ) return;
  float g = s * float( grooveHull.length() - 1 );
  int k = min( int( g ), grooveHull.length() - 2 );
  vec2 hull = mix( grooveHull[ k ], grooveHull[ k + 1 ], g - float( k ) );
  float up = d.y - hull.y, room = hull.x + 0.5 * radius - abs( d.x );
  if ( room <= 0.0 || up < - radius || up > ${f(SPLASH_MOTION.board)} + radius ) return;
  float side = d.x < 0.0 ? -1.0 : 1.0;
  at += grooveBoardAxes[ 0 ] * side * room;
  float into = - side * dot( v, grooveBoardAxes[ 0 ] );
  if ( into > 0.0 ) v += grooveBoardAxes[ 0 ] * side * into;
}
/** Out of the surfer: a line from foot to head, as thick as its first end says. */
void besideBody( inout vec3 at, inout vec3 v ) {
  vec4 from = foamBody[ 0 ];
  if ( from.w <= 0.0 ) return;
  vec3 line = foamBody[ 1 ].xyz - from.xyz, d = at - from.xyz;
  float t = clamp( dot( d, line ) / max( 1e-4, dot( line, line ) ), 0.0, 1.0 );
  vec3 away = d - line * t;
  float far = length( away );
  if ( far >= from.w || far < 1e-4 ) return;
  away /= far;
  at += away * ( from.w - far );
  v += away * max( 0.0, - dot( v, away ) );
}
void main() {
  ivec2 me = ivec2( gl_FragCoord.xy );
  place = texelFetch( splashPlace, me, 0 );
  move = texelFetch( splashMove, me, 0 );
  is = texelFetch( splashIs, me, 0 );
  if ( is.x < 0.5 ) return;
  place.w += dt;
  vec2 slope;
  vec4 water = foamWaterAt( place.xz, slope );
  if ( is.x < 2.5 || is.x > 3.5 ) {
    if ( place.w > is.y ) { is.x = 0.0; return; }
    float tau = mix( ${f(SPLASH.drag[0])}, ${f(SPLASH.drag[1])}, fract( is.w * 53.0 ) );
    vec3 v = move.xyz + dt * ( ( vec3( splashWind.x, 0.0, splashWind.y ) - move.xyz ) / tau - vec3( 0.0, is.x > 3.5 ? ${f(+(GRAVITY * SPLASH.mist.sinks).toFixed(3))} : ${f(GRAVITY)}, 0.0 ) );
    vec3 at = place.xyz + v * dt;
    besideBoard( at, v, move.w );
    besideBody( at, v );
    place.xyz = at;
    move.xyz = v;
    water = foamWaterAt( place.xz, slope );
    float down = splashGroove( place.xz );
    if ( place.w > ${f(SPLASH_MOTION.after)} && place.y < water.x + down && v.y < water.y ) {
      if ( is.x < 1.5 || is.x > 3.5 ) { is.x = 0.0; return; }
      is.xy = vec2( ${f(SPLASH_KIND.lies)}, 0.0 );
      place = vec4( place.x, down, place.z, 0.0 );
      // From now on it is as large as foam that lies.
      move = vec4( mix( water.z, v.x, ${f(SPLASH_MOTION.slides)} ), 0.0, mix( water.w, v.z, ${f(SPLASH_MOTION.slides)} ), mix( ${f(SPLASH.lands.size[0])}, ${f(SPLASH.lands.size[1])}, fract( is.w * 31.0 ) ) * splashLarger );
    }
    return;
  }
  if ( place.w > is.z ) { is.x = 0.0; return; }
  move.xz += ( water.zw - move.xz ) * ( 1.0 - exp( - dt / ${f(SPLASH_MOTION.settles)} ) );
  place.xz += move.xz * dt;
  place.y = splashGroove( place.xz );
  // In the groove it lies along the groove's wall: the slope there, for the picture.
  vec2 e = vec2( ${f(SPLASH_MOTION.wall)}, 0.0 );
  bool deep = abs( place.y ) > 0.01;
  move.y = deep ? clamp( ( splashGroove( place.xz + e ) - splashGroove( place.xz - e ) ) / ( 2.0 * e.x ), -2.5, 2.5 ) : 0.0;
  is.y = deep ? clamp( ( splashGroove( place.xz + e.yx ) - splashGroove( place.xz - e.yx ) ) / ( 2.0 * e.x ), -2.5, 2.5 ) : 0.0;
}
`;

const birthVertex = (places: number) => /* glsl */ `
uniform sampler2D rows;
flat out vec4 bornPlace, bornMove, bornIs;
void main() {
  int at = 3 * gl_VertexID;
  vec4 a = texelFetch( rows, ivec2( at % ${BIRTH_COLUMNS}, at / ${BIRTH_COLUMNS} ), 0 );
  vec4 b = texelFetch( rows, ivec2( at % ${BIRTH_COLUMNS} + 1, at / ${BIRTH_COLUMNS} ), 0 );
  vec4 c = texelFetch( rows, ivec2( at % ${BIRTH_COLUMNS} + 2, at / ${BIRTH_COLUMNS} ), 0 );
  // The kind, the place among the places and the rope (64 steps) travel in one number.
  int packed_ = int( b.w ), slot = ( packed_ / 8 ) % ${places};
  bornPlace = vec4( a.xyz, c.z );
  bornMove = vec4( b.xyz, a.w );
  bornIs = vec4( float( packed_ % 8 ) + float( packed_ / ${8 * places} ) * ${f(0.45 / 63)}, c.xy, c.w );
  vec2 texel = vec2( float( slot % ${WIDTH} ), float( slot / ${WIDTH} ) ) + 0.5;
  gl_Position = vec4( texel / vec2( ${f(WIDTH)}, ${f(places / WIDTH)} ) * 2.0 - 1.0, 0.0, 1.0 );
  gl_PointSize = 1.0;
}
`;
const BIRTH_FRAGMENT = /* glsl */ `
flat in vec4 bornPlace, bornMove, bornIs;
layout( location = 0 ) out vec4 place;
layout( location = 1 ) out vec4 move;
layout( location = 2 ) out vec4 is;
void main() { place = bornPlace; move = bornMove; is = bornIs; }
`;

/** Which places are free: the page knows when each piece is gone at the latest. */
export class SplashPlaces {
  /** The sea's time each place is free from, s. */
  readonly until: Float64Array;
  /** One past the last place in use. */
  used = 0;
  alive = 0;
  private from = 0;

  constructor(readonly many: number = SPLASH.places) { this.until = new Float64Array(many).fill(-Infinity); }

  /** At `time`: what is still in use. The search for free places begins at the first again, so that they stay together. */
  at(time: number): void {
    let last = 0, alive = 0;
    for (let k = 0; k < this.used; k += 1) if (this.until[k] > time) { last = k + 1; alive += 1; }
    this.used = last;
    this.alive = alive;
    this.from = 0;
  }

  /** A free place, taken until `until`; -1 with none. */
  take(time: number, until: number): number {
    for (let k = this.from; k < this.many; k += 1) {
      if (this.until[k] > time) continue;
      this.until[k] = until;
      this.from = k + 1;
      this.used = Math.max(this.used, k + 1);
      this.alive += 1;
      return k;
    }
    this.from = this.many;
    return -1;
  }

  clear(): void {
    this.until.fill(-Infinity);
    this.used = this.alive = this.from = 0;
  }
}

/** With few places left fewer and larger pieces are born: from this share of them in use on, down to the last at none left. */
const CROWDED = 0.75, WALL_CROWDED = 0.92;
export function splashCrowd(amount: SplashAmount, alive: number, places: number = SPLASH.places, crowded = CROWDED): SplashAmount {
  const over = Math.min(1, Math.max(0, (alive / places - crowded) / (1 - crowded)));
  const share = 1 - 0.7 * over;
  return over > 0 ? { share: amount.share * share, larger: amount.larger / Math.sqrt(share) } : amount;
}

export class FoamBoard {
  private now: ReturnType<typeof foamTarget>;
  private next: ReturnType<typeof foamTarget>;
  /** A step's pieces (`splashBirths`, `SnapFoam`); and those of all steps that come at once, as the card gets them, with room for so many: beside a wall today's spray has places of its own. */
  private readonly births: Float32Array;
  private readonly most: number;
  private readonly rows: Float32Array;
  private readonly rowTexture: DataTexture;
  private readonly bear: FoamPass;
  private readonly fly: FoamPass;
  readonly places: SplashPlaces;
  readonly uniforms: Record<'splashPlace' | 'splashMove' | 'splashIs', IUniform<Texture>>;
  /** How many of them, and how large (`SPLASH.less`). */
  amount: SplashAmount = SPLASH_FULL;
  /** The sea's time of the last row whose pieces were born, s. */
  private lastRow = -Infinity;
  private empty = true;
  /** Pieces born so far (the tests and the tools). */
  born = 0;
  private hadWater = false;
  /** The surfer's line from foot to head, as the pieces' flight has it (`BoardPieces`). */
  readonly body: Vector4[];

  /** `wall`: a turning board's wall is thrown as the wave's own foam (`?snapSplash=foam`), and not drawn elsewhere. `film`: the rows are those of `?snapSplash`, in which a thin film shows what its kilos hide (`SPLASH_FILM`). */
  constructor(private readonly motion: FoamMotion, private readonly surfaceAt: (x: number, z: number) => number, readonly wall?: SnapFoam, readonly film = wall !== undefined) {
    this.births = new Float32Array((wall ? SPLASH_BORN : SPLASH.most) * SPLASH_BIRTH_STRIDE);
    const height = Math.ceil((3 * (wall ? SPLASH_BORN : SPLASH.most)) / BIRTH_COLUMNS);
    this.most = wall ? (height * BIRTH_COLUMNS) / 3 : SPLASH.most;
    this.rows = new Float32Array(BIRTH_COLUMNS * height * 4);
    this.rowTexture = new DataTexture(this.rows, BIRTH_COLUMNS, height, RGBAFormat, FloatType);
    const flight = wall ? withSnapFoam(MOTION) : MOTION, places = wall ? WALL_PLACES : SPLASH.places;
    this.places = new SplashPlaces(places);
    [this.now, this.next] = [foamTarget(WIDTH, places / WIDTH, 3), foamTarget(WIDTH, places / WIDTH, 3)];
    this.body = motion.body as Vector4[];
    this.uniforms = { splashPlace: { value: this.now.textures[0] }, splashMove: { value: this.now.textures[1] }, splashIs: { value: this.now.textures[2] } };
    this.bear = new FoamPass({ rows: { value: this.rowTexture } }, BIRTH_FRAGMENT, { vertex: birthVertex(places) });
    this.fly = new FoamPass({
      ...this.uniforms, ...motion.pile.waterUniforms, ...grooveUniforms, ...(steepLook.on ? grooveOnWallUniforms : {}), foamBody: { value: motion.body as Vector4[] }, splashWind: { value: motion.wind }, splashLarger: { value: 1 },
    }, `uniform float splashLarger;\n${steepLook.on ? withWallPieces(flight) : flight}`);
  }

  /** Whether anything flies or lies. */
  get idle(): boolean { return this.places.used === 0; }

  /**
   * One step of 1/60 s up to the sea's `time`: the pieces go on, and those of the ride's steps up to then are born (`rows`, `count` of them, oldest
   * first). `fresh`, `lag`: as `FoamMotion.step` has them, which has gone before.
   */
  step(renderer: WebGLRenderer, time: number, rows: ArrayLike<number> | undefined, count: number, { fresh, lag }: { fresh: number | 'same'; lag: number }): void {
    this.places.at(time - FOAM_STEP);
    const had = this.places.used > 0;
    let born = 0;
    const { many, alive } = this.places, amount = this.wall ? splashCrowd(this.amount, alive, many, WALL_CROWDED) : splashCrowd(this.amount, alive);
    for (let n = 0; rows && n < count; n += 1) {
      const o = n * SPLASH_STRIDE, at = rows[o + SPLASH_AT.time];
      if (at <= this.lastRow + 0.5 * FOAM_STEP || at > time + 0.5 * FOAM_STEP) continue;
      this.lastRow = at;
      // Rows of a time long gone: the page stood still.
      if (time - at > 0.6) continue;
      const late = Math.max(0, time - at);
      let beside = amount;
      if (this.wall) {
        // The wall's own pieces; it has to see every step (`SnapFoam`). As it begins and ends, the water that no pressed bottom throws still flies as today, the less the more of the wall stands: without it the spray went out for some steps.
        born = this.write(this.wall.births(rows, o, FOAM_STEP, this.surfaceAt, this.births, this.amount, amount), time, late, born);
        if (this.wall.stands >= 1) continue;
        if (this.wall.stands > 0) beside = { ...amount, share: amount.share * (1 - this.wall.stands) };
      } else if (splashIsWall(rows, o)) continue; // Beside the drawn wall (`SnapSheetMesh`) none fly.
      born = this.write(splashBirths(rows, o, FOAM_STEP, this.surfaceAt, this.births, beside, true), time, late, born);
    }
    if (!had && born === 0) { this.hadWater = false; return; }
    foamPasses(renderer, () => {
      if (this.empty) this.wipe(renderer);
      // The pile takes the sea's new state only while there is foam in it.
      if (this.motion.idle && (fresh !== 'same' || !this.hadWater)) this.motion.pile.takeWater(renderer, this.hadWater && fresh !== 'same' ? fresh : 0);
      this.motion.pile.waterUniforms.foamWaterLag.value = lag;
      this.hadWater = true;
      if (had) {
        this.fly.uniforms.splashLarger.value = this.amount.larger;
        this.fly.draw(renderer, this.next);
        [this.now, this.next] = [this.next, this.now];
        ['splashPlace', 'splashMove', 'splashIs'].forEach((name, k) => { this.uniforms[name as 'splashPlace'].value = this.now.textures[k]; });
      }
      if (born > 0) { this.rowTexture.needsUpdate = true; this.bear.draw(renderer, this.now, { points: born }); }
    });
    this.born += born;
  }

  /** `count` births into the picture of rows after `from` others, each with a free place; how many there are then. A row `late` s old is that much further. */
  private write(count: number, time: number, late: number, from: number): number {
    let to = from;
    for (let n = 0; n < count && to < this.most; n += 1) {
      const b = n * SPLASH_BIRTH_STRIDE, { births, rows } = this;
      const age = births[b + 10] + late, lasts = births[b + 8] + births[b + 9] - age;
      const slot = this.places.take(time, time + lasts + 2 * FOAM_STEP);
      if (slot < 0) break;
      const o = to * 12;
      rows[o] = births[b] + births[b + 4] * late; rows[o + 1] = births[b + 1] + births[b + 5] * late; rows[o + 2] = births[b + 2] + births[b + 6] * late; rows[o + 3] = births[b + 3];
      rows[o + 4] = births[b + 4]; rows[o + 5] = births[b + 5]; rows[o + 6] = births[b + 6]; const kind = Math.floor(births[b + 7] + 1e-4);
      rows[o + 7] = 8 * this.places.many * Math.round(((births[b + 7] - kind) / 0.45) * 63) + 8 * slot + kind + 0.25;
      rows[o + 8] = births[b + 8]; rows[o + 9] = births[b + 9]; rows[o + 10] = age; rows[o + 11] = births[b + 11];
      to += 1;
    }
    return to;
  }

  /** Its programs are compiled now, on nobody, and not at the first splash in the middle of a ride. */
  prepare(renderer: WebGLRenderer): void {
    if (!this.empty) return;
    foamPasses(renderer, () => {
      this.wipe(renderer);
      this.fly.draw(renderer, this.next);
      this.rowTexture.needsUpdate = true;
      this.bear.draw(renderer, this.next, { points: 1 });
      this.wipe(renderer);
    });
  }

  /** The same behind the loading picture, as often as it is asked (`ReadyPrograms` asks first and draws later); whoever was there is gone, and the next splash finds it empty. */
  rehearse(renderer: WebGLRenderer): void {
    this.clear();
    this.prepare(renderer);
    this.clear();
  }

  /** Nobody anywhere. Inside `foamPasses`. */
  private wipe(renderer: WebGLRenderer): void {
    for (const target of [this.now, this.next]) { renderer.setRenderTarget(target); renderer.clear(true, false, false); }
    this.empty = false;
  }

  /** Another sea, or time run back. */
  clear(): void {
    this.places.clear();
    this.wall?.clear();
    this.lastRow = -Infinity;
    this.empty = true;
    this.hadWater = false;
  }

  /** The present state (the tools read it back). */
  get present(): WebGLRenderTarget { return this.now; }

  dispose(): void {
    for (const thing of [this.now, this.next, this.rowTexture, this.bear, this.fly]) thing.dispose();
  }
}
