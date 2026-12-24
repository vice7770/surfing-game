import { DataTexture, FloatType, LinearFilter, RGBAFormat, RepeatWrapping, UnsignedByteType } from 'three';

/** CPU twins of the motion's hash. */
export function foamDice(a: number, b: number, c: number): number {
  let n = Math.imul(Math.imul(a, 1597334673) ^ Math.imul(b, 3812015801) ^ Math.imul(c, 2798796415), 1597334673);
  n ^= n >>> 15; n = Math.imul(n, 0x2c1b3c6d); n ^= n >>> 12; n = Math.imul(n, 0x297a2d39);
  return (n ^ (n >>> 15)) >>> 0;
}
export function foamDice4(a: number, b: number, c: number): [number, number, number, number] {
  const n = foamDice(a, b, c);
  const mix = (r: number) => { r ^= r >>> 16; r = Math.imul(r, 0x45d9f3b); r ^= r >>> 16; return (r >>> 8) / 16777216; };
  return [mix(n), mix(Math.imul(n, 16807) + 1), mix(Math.imul(n, 48271) + 3), mix(Math.imul(n, 69621) + 7)];
}

const SIDE = 256;
const NEXT = [57, 113] as const;
/** The picture's height: the chance itself, its first row once more so that it repeats, and from row 512 on the corners. A power of two, so that no place is rounded. */
const HIGH = 1024;
const CORNERS = 512;

/**
 * Chance as a picture that repeats every 256 places: one look at it, smoothed by the card between four neighbours, takes the place
 * of eight hashes. Red: a number for each place. Green: the same picture moved on, so that red and green are two layers
 * that follow each other. Blue and alpha: two more numbers. From row `CORNERS` on each place holds red of its four corners, so that
 * one look brings what the slope needs, too: (0, 0), (1, 0), (0, 1), (1, 1).
 */
export function foamChancePicture(): DataTexture {
  const data = new Uint8Array(4 * SIDE * HIGH);
  const red = (x: number, y: number) => foamDice(x % SIDE, y % SIDE, 3) >>> 24;
  for (let y = 0; y < SIDE; y += 1) for (let x = 0; x < SIDE; x += 1) {
    data.set([red(x, y), red(x + NEXT[0], y + NEXT[1]), foamDice(x, y, 5) >>> 24, foamDice(x, y, 6) >>> 24], 4 * (y * SIDE + x));
    data.set([red(x, y), red(x + 1, y), red(x, y + 1), red(x + 1, y + 1)], 4 * ((CORNERS + y) * SIDE + x));
  }
  data.copyWithin(4 * SIDE * SIDE, 0, 4 * SIDE);
  const picture = new DataTexture(data, SIDE, HIGH, RGBAFormat, UnsignedByteType);
  picture.minFilter = picture.magFilter = LinearFilter;
  picture.wrapS = picture.wrapT = RepeatWrapping;
  picture.needsUpdate = true;
  return picture;
}

/** GLSL: smooth chance from -1 to 1, one bump a unit, and four numbers from 0 to 1 for a cell and a count. */
export const foamChancePars = /* glsl */ `
uniform sampler2D foamChanceMap;
float foamNoise( vec3 p ) {
  vec2 i = floor( p.xy ), f = p.xy - i;
  f = f * f * ( 3.0 - 2.0 * f );
  float z = floor( p.z ), over = p.z - z;
  over = over * over * ( 3.0 - 2.0 * over );
  vec2 both = textureLod( foamChanceMap, ( mod( i + mod( z, ${SIDE}.0 ) * vec2( ${NEXT[0]}.0, ${NEXT[1]}.0 ), ${SIDE}.0 ) + f + 0.5 ) / vec2( ${SIDE}.0, ${HIGH}.0 ), 0.0 ).xy * 2.0 - 1.0;
  return mix( both.x, both.y, over );
}
/** The same in a layer \`z\`, a whole number, with how fast it changes: x the chance, yz its slope a unit. One look brings all four corners. */
vec3 foamNoiseSlope( vec2 p, float z ) {
  vec2 i = floor( p ), f = p - i;
  vec2 s = f * f * ( 3.0 - 2.0 * f ), ds = 6.0 * f * ( 1.0 - f );
  vec4 c = texelFetch( foamChanceMap, ivec2( mod( i + mod( z, ${SIDE}.0 ) * vec2( ${NEXT[0]}.0, ${NEXT[1]}.0 ), ${SIDE}.0 ) ) + ivec2( 0, ${CORNERS} ), 0 ) * 2.0 - 1.0;
  return vec3( mix( mix( c.x, c.y, s.x ), mix( c.z, c.w, s.x ), s.y ), ds.x * mix( c.y - c.x, c.w - c.z, s.y ), ds.y * mix( c.z - c.x, c.w - c.y, s.x ) );
}
vec4 foamChance4( float cell, float count ) {
  count = mod( count, 65536.0 );
  return texelFetch( foamChanceMap, ivec2( mod( vec2( cell + 71.0 * count, 29.0 * count + 7.0 * floor( cell / ${SIDE}.0 ) ), ${SIDE}.0 ) ), 0 );
}
`;

/** Sizes of eddies in the table: from 2^-4 m in steps of the root of 2. */
export const EDDY_SIZES = 16;
const FIRST = -8;
/** Waves a size: two generations that fade into each other, a coarse and a fine field each, of four waves. */
const WAVES = 16;

/**
 * The eddies' waves, worked out once a step for all pieces: for each size sixteen waves of two texels. The first: which way
 * it pushes, how hard, and its phase. The second: the wave's own direction over its length, and how many seconds it has stood behind the front.
 */
export class FoamEddies {
  private readonly data = new Float32Array(4 * 2 * WAVES * EDDY_SIZES);
  readonly picture = new DataTexture(this.data, 2 * WAVES, EDDY_SIZES, RGBAFormat, FloatType);

  at(time: number, life_: number, size_: number, fine: number): void {
    for (let row = 0; row < EDDY_SIZES; row += 1) {
      const size = 2 ** (0.5 * (row + FIRST));
      // About one turn: such an eddy runs at half the root of g times its size (LAWS.md: 1.36 m/s at 0.6 m).
      const life = (life_ * Math.sqrt(size / size_)) / (0.5 * Math.sqrt(9.81));
      const now = [0, 0.5].map((k) => time / (2 * life) + k), since = now.map((t) => t - Math.floor(t)), weight = since.map((s) => 1 - Math.abs(2 * s - 1));
      const whole = Math.sqrt((1 + fine * fine) * (weight[0] ** 2 + weight[1] ** 2));
      for (let k = 0; k < 2; k += 1) for (let small = 0; small < 2; small += 1) for (let i = 0; i < 4; i += 1) {
        const seed = 2 * (Math.floor(now[k]) % 65536) + k + 77 * small;
        const a = foamDice4(i, seed, 11), b = foamDice4(i, seed, 29);
        const h = 2 * a[0] - 1, turn = 6.2831853 * a[1], flat = Math.sqrt(1 - h * h);
        const way = [flat * Math.cos(turn), h, flat * Math.sin(turn)];
        const unit = (v: number[]) => { const l = Math.hypot(...v); return v.map((c) => c / l); };
        const axis = unit([0, 1, 2].map((c) => 2 * b[c] - 1 + 1e-3));
        const push = unit([axis[1] * way[2] - axis[2] * way[1] + 1e-4, axis[2] * way[0] - axis[0] * way[2] + 1e-4, axis[0] * way[1] - axis[1] * way[0] + 1e-4]);
        const hard = (0.707 * weight[k] * (small ? fine : 1)) / whole, waves = 3.14159265 / (small ? 0.5 * size : size);
        this.data.set([push[0] * hard, push[1] * hard, push[2] * hard, 6.2831853 * a[2], way[0] * waves, way[1] * waves, way[2] * waves, since[k] * 2 * life], 8 * (row * WAVES + 8 * k + 4 * small + i));
      }
    }
    this.picture.needsUpdate = true;
  }
}

/** GLSL: the eddies at a place in front of the crest, `back` m/s slower than it, as large as `size`; needs `foamShares`. */
export const foamEddyPars = /* glsl */ `
uniform sampler2D foamEddies;
vec3 eddiesOf( vec3 place, vec2 back, int row ) {
  vec3 sum = vec3( 0.0 );
  for ( int i = 0; i < ${WAVES}; i ++ ) {
    vec4 push = texelFetch( foamEddies, ivec2( 2 * i, row ), 0 ), wave = texelFetch( foamEddies, ivec2( 2 * i + 1, row ), 0 );
    sum += push.xyz * cos( dot( wave.xyz, place + vec3( back.x, 0.0, back.y ) * wave.w ) + push.w );
  }
  return sum;
}
vec3 eddies( vec3 place, vec2 back, float size ) {
  float l = 2.0 * log2( size );
  int row = clamp( int( floor( l ) ) + ${-FIRST}, 0, ${EDDY_SIZES - 2} );
  vec2 share = foamShares( smoothstep( 0.35, 0.65, fract( l ) ) );
  vec3 sum = vec3( 0.0 );
  if ( share.x > 0.0 ) sum += share.x * eddiesOf( place, back, row );
  if ( share.y > 0.0 ) sum += share.y * eddiesOf( place, back, row + 1 );
  return sum;
}
`;
