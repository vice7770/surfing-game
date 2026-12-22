import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';
import { pcg2d } from '../foamPattern';
import { churnTexture } from './churnTexture';

let texture: DataTexture | undefined;

/** The roller shares the surface's sampler and follows its active variant. */
export function hasCanyonChurn(map: unknown): boolean {
  return texture !== undefined && texture === map;
}

/** Keep the original churn density and height (RG). Bake two more fields
 * into the same mip chain: rolling folds (B) and irregular bubble rims (A).
 * Coordinates wrap before interpolation, including the distortion field. */
export function canyonChurnTexture(): DataTexture {
  if (texture) return texture;
  const { width, height, data } = churnTexture().image;
  if (!data) throw new Error('Missing churn texture data');
  const pixels = new Uint8Array(width * height * 4);
  const noise = new Float32Array(128 * 128);
  for (let i = 0; i < noise.length; i++) noise[i] = pcg2d(i % 128 + 829, i >> 7)[0] / 4294967295 - 0.5;
  const sample = (x: number, y: number, cells: number) => {
    const ix = Math.floor(x * cells), iy = Math.floor(y * cells);
    const fx = x * cells - ix, fy = y * cells - iy;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const mask = cells - 1; // All octaves have a power of two cells.
    const left = ix & mask, right = (ix + 1) & mask;
    const top = (iy & mask) * 128, bottom = ((iy + 1) & mask) * 128;
    const a = noise[top + left] * (1 - u) + noise[top + right] * u;
    const b = noise[bottom + left] * (1 - u) + noise[bottom + right] * u;
    return a * (1 - v) + b * v;
  };
  const byte = (value: number) => Math.round(255 * Math.min(1, Math.max(0, value)));
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const u = (i + 0.5) / width, v = (j + 0.5) / height;
      const x = u + 0.11 * sample(u, v, 8) + 0.018 * sample(u, v, 32);
      const y = v + 0.11 * sample(u + 0.37, v, 8) + 0.018 * sample(v, u, 32);
      const fine = sample(x, y, 128);
      const folds = sample(x, y, 8) + 0.6 * sample(y, x, 16) + 0.32 * sample(x, y, 32) + 0.19 * fine;
      const film = sample(x, y, 32) + 0.54 * sample(y, x, 64) + 0.29 * fine;
      const k = j * width + i;
      pixels[4 * k] = data[2 * k];
      pixels[4 * k + 1] = data[2 * k + 1];
      pixels[4 * k + 2] = byte(0.5 + 0.85 * folds);
      pixels[4 * k + 3] = byte(0.90 - 1.86 * Math.abs(film) + 0.17 * fine);
    }
  }
  texture = new DataTexture(pixels, width, height);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/** One pass in flow space per phase. Sample the smaller pattern on a
 * different axis so bubble patches don't repeat in lockstep with the folds.
 * Explicit gradients keep the mips stable across the conditional foam edge. */
export const canyonFoamPars = /* glsl */ `
vec2 canyonFoamPhase( vec2 p, vec2 dx, vec2 dy ) {
  const mat2 fine = mat2( 4.65, 3.06, -3.06, 4.65 );
  vec2 broad = textureGrad( waterChurnMap, p, dx, dy ).ba;
  vec2 small = textureGrad( waterChurnMap, fine * p, fine * dx, fine * dy ).ba;
  return mix( broad, small, vec2( 0.36, 0.57 ) );
}

// The pair of moving samples never resets in view. Ease the crossfade and
// preserve contrast half way through it, when two different patches overlap.
vec3 canyonFroth( vec2 p, vec2 flow, float amount ) {
  vec2 dx = dFdx( p ) / CHURN_TILE;
  vec2 dy = dFdy( p ) / CHURN_TILE;
  float pixel = CHURN_TILE * max( length( dx ), length( dy ) );
  float nearWeight = 1.0 - smoothstep( 0.075, 0.30, pixel );
  if ( amount <= 0.001 || nearWeight <= 0.0 ) return vec3( 0.5, 0.5, 0.0 );
  const float period = 1.15;
  // Vary the handoff along the crest. Away from the current both samples
  // coincide, so a stationary patch cannot pulse as the phases change.
  vec2 bend = sin( mat2( 0.61, -0.78, 0.88, 0.49 ) * p );
  float a = fract( waterTime / period + 0.08 * bend.y );
  float b = fract( a + 0.5 );
  float w = smoothstep( 0.0, 1.0, 1.0 - abs( 2.0 * a - 1.0 ) );
  vec2 shift = flow * ( period / CHURN_TILE );
  // Bend the broad pattern across the crest so no two adjacent tiles align.
  vec2 uv = ( p + 0.24 * bend ) / CHURN_TILE;
  vec2 phaseA = canyonFoamPhase( uv - ( a - 0.5 ) * shift, dx, dy );
  vec2 across = 0.18 * vec2( shift.y, -shift.x );
  vec2 phaseB = canyonFoamPhase( uv - ( b - 0.5 ) * shift + across, dx, dy );
  float contrast = 1.0 + 1.4 * w * ( 1.0 - w ) * smoothstep( 0.0, 0.5, length( flow ) );
  vec2 creases = clamp( 0.5 + ( mix( phaseB, phaseA, w ) - 0.5 ) * contrast, 0.0, 1.0 );
  return vec3( creases, nearWeight );
}

vec3 canyonFoldLight( vec3 detail ) {
  float depth = smoothstep( 0.19, 0.72, 0.56 * detail.x + 0.44 * detail.y );
  vec3 light = mix( vec3( 0.41, 0.57, 0.72 ), vec3( 1.25, 1.16, 1.08 ), depth );
  return light * ( 0.91 + 0.18 * smoothstep( 0.33, 0.65, detail.y ) );
}
`;

/** Runs after the roller and the optional foam reflectance have been composed.
 * Rework the cover before the water/foam mix, so reflections in the gaps
 * follow the new cover too. Never seed whitewater outside an existing break. */
export function withCanyonFoam(fragment: string, roller: boolean): string {
  const draw = 'diffuseColor.rgb = mix( waterUnder,';
  if (fragment.split(draw).length !== 2) throw new Error('Expected one Rich surface foam composition');
  const front = roller ? 'waterRollerCover' : '0.0';
  const threads = roller ? /* glsl */ `
    // Preserve the connected edges of the existing moving lace as the
    // sheet drains. Restrict it to lightly aerated water outside the core.
    float film = smoothstep( 0.003, 0.045, mat ) * ( 1.0 - smoothstep( 0.28, 0.77, mat ) );
    float threads = waterLace * ( 1.0 + 0.42 * folds + 0.68 * rims );
    float strands = smoothstep( 0.17, 0.59, threads ) * film * ( 1.0 - crest );
    broken = max( broken, strands * ( 0.61 + 0.38 * froth.x ) );` : '';
  const fringe = roller ? /* glsl */ `
    // Carve channels and collect fine bubbles at the moving toe. Keep the
    // effect inside the drawn band, fading to zero at either end of its coverage.
    float toe = 1.0 - smoothstep( 0.04, 0.36, waterRollerFresh );
    float margin = 4.0 * waterRollerCover * ( 1.0 - waterRollerCover ) * toe;
    float tufts = smoothstep( 0.32, 0.65, 0.58 * froth.x + 0.42 * froth.y );
    broken = mix( broken, max( sheet, tufts ), 0.94 * margin );` : '';
  return fragment.replace('void main() {', canyonFoamPars + '\nvoid main() {').replace(draw, /* glsl */ `
  // Carry surface bubbles with the local water. Interpolating toward the
  // crest velocity across a narrow edge stretched them into parallel bands.
  vec3 froth = canyonFroth( vWaterWorld.xz, vWaterFlow, max( vWaterFoam, waterCover ) );
  if ( froth.z > 0.0 ) {
    float crest = max( waterFresh, ${front} );
    float mat = clamp( vWaterFoam, 0.0, 1.0 );
    float folds = froth.x - 0.5;
    float rims = froth.y - 0.5;
    // The thin film gathers into irregular islands as the bubbles drain.
    // Keep broad variations from the original lace and the face streaks.
    float local = mix( mat, waterLace, 0.25 ) + 0.92 * folds + 0.85 * rims;
    float lace = smoothstep( 0.20, 0.67, local ) * smoothstep( 0.0, 0.13, mat );
    float sheet = mix( 0.14 * mat + 0.86 * lace, 1.0, smoothstep( 0.58, 1.0, mat ) );
    float breaking = max( 0.0, waterCover - waterLace );
    float broken = mix( max( sheet, breaking ), waterCover, crest );${fringe}
    // Puncture the mat first in the hollows. A fresh lip stays much denser.
    float pores = 1.0 - smoothstep( 0.13, 0.41, froth.x * 0.57 + froth.y * 0.43 );
    broken *= 1.0 - pores * mix( 0.90, 0.44, crest );${threads}
    waterCover = mix( waterCover, clamp( broken, 0.0, 1.0 ), froth.z );
    vec3 foldLight = mix( vec3( 1.0 ), canyonFoldLight( froth ), froth.z );
    waterCrease *= dot( foldLight, vec3( 0.21, 0.72, 0.07 ) );
    ${roller ? `// Let the light through the band recede with its visible foam.
    waterCrease = mix( waterCrease, 1.16, strands * froth.z );
    waterRollerCover = min( waterRollerCover, waterCover );
    waterBandShare = waterRollerCover / max( waterCover, 1e-4 );
    waterBandAlbedo *= foldLight;` : ''}
  }
  ${draw}`);
}

/** The raised front moves along its own arc. Following it in world XZ
 * would stretch the texture vertically at the nose. */
export function canyonFrontColor(toe: boolean): string {
  return /* glsl */ `
  vec3 foam = canyonFroth( vRfSection.xy, vec2( 0.0, vRfSection.z ), vRfShade.x );
  float relief = foam.z * vRfShade.w;
  diffuseColor.rgb *= mix( vec3( 1.0 ), canyonFoldLight( foam ), relief );
  float density = 0.58 * foam.x + 0.42 * foam.y;
  float edge = max( ${toe ? 'vRfToe' : '0.0'}, 0.65 * ( 1.0 - smoothstep( 0.0, 0.32, vRfSection.w ) ) );
  float open = max( edge, 1.0 - vRfShade.x );
  float fringe = 1.0 - smoothstep( 0.12 + 0.32 * open, 0.42 + 0.28 * open, density );
  diffuseColor.a *= 1.0 - relief * fringe * mix( 0.42, 1.0, open );
  if ( diffuseColor.a < 0.012 ) discard;`;
}
