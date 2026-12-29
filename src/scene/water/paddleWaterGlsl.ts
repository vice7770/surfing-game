import { DataTexture, FloatType, NearestFilter, RGBAFormat, Vector2, Vector4, type MeshPhysicalMaterial } from 'three';
import { PADDLE } from '../../wave/paddleWater';
import { boardGroove, type GrooveShader } from './boardGrooveGlsl';
import { keepCompiledUniforms } from './keptUniforms';

/**
 * `?paddleWater=on` in the Canyon's Rich water: the small waves round a lying surfer (`src/wave/paddleWater.ts`), added to the
 * fine patch's own points (`groovePatch.ts`) and to its light. The other water's programs stay as they are, and so does this
 * patch's without the switch.
 */
export const PADDLE_LOOK = {
  /** They are waves of level water in an open sea: gone where the sea is this steep (tangent) and where it is white. */
  steep: { from: 0.5, to: 0.9 },
  foam: { from: 0.4, to: 0.9 },
  /** What is drawn of them, m from the board's middle: ahead of it, behind it, to a side; and how they end there. */
  ahead: 1.6,
  behind: 5.5,
  aside: 3,
  ends: 0.4,
  trails: 1.3,
  /** Stirred water: from here on, over this much, its ripples are gone, `wiped` of them. */
  smooth: { from: 0.1, over: 0.15, wiped: 0.85 },
  /**
   * And white: on so much of the froth's `crumbs` (its thickest and its thinnest, 96 % of it between) as `gain` of it less `from` says, over `edge`.
   * The froth's picture is `froth` m wide; `milk`: the cloud below and its colour.
   */
  white: { gain: 1.03, from: 0.1, edge: 0.2, crumbs: [0.82, 0.36], froth: 1.2, milk: 0.45, tint: [0.35, 0.8, 0.78] },
} as const;

const { size, cell } = PADDLE;
/** Four numbers a cell: height, slope along x and z, stirred (`PaddleWater.write`). */
export const paddleCells = new Float32Array(4 * size * size);
const texture = new DataTexture(paddleCells, size, size, RGBAFormat, FloatType);
texture.minFilter = texture.magFilter = NearestFilter;
texture.needsUpdate = true;

export const paddleUniforms = {
  paddleCells: { value: texture },
  /** Where cell (0, 0) lies, and the window's middle from there. */
  paddleOrigin: { value: new Vector2() },
  paddleMiddle: { value: new Vector2() },
  /** The board's middle and its level heading. */
  paddleBoard: { value: new Vector4(0, 0, 0, 1) },
  /** How much of it is drawn, 0 to 1. */
  paddleShare: { value: 0 },
};

/** The cells, `paddleCells` written anew. */
export function uploadPaddleCells(): void {
  texture.needsUpdate = true;
}

const n = (value: number) => value.toFixed(4);

const pars = /* glsl */ `
uniform highp sampler2D paddleCells;
uniform vec2 paddleOrigin;
uniform vec2 paddleMiddle;
uniform vec4 paddleBoard;
uniform float paddleShare;
varying vec3 vPaddle;
/** Height, slope and how stirred it is, at a place counted from cell (0, 0). */
vec4 paddleAt( vec2 at ) {
  vec2 g = at / ${n(cell)};
  vec2 low = floor( g );
  vec2 t = g - low;
  ivec2 i = ivec2( low );
  return mix( mix( texelFetch( paddleCells, i & ${size - 1}, 0 ), texelFetch( paddleCells, ( i + ivec2( 1, 0 ) ) & ${size - 1}, 0 ), t.x ),
    mix( texelFetch( paddleCells, ( i + ivec2( 0, 1 ) ) & ${size - 1}, 0 ), texelFetch( paddleCells, ( i + 1 ) & ${size - 1}, 0 ), t.x ), t.y );
}
`;

/** The points: `on` which, at the `place` each is drawn, how `steep` the sea is there, and what becomes of `water`. */
const points = (on: string, place: string, steep: string, put: string) => /* glsl */ `
vPaddle = vec3( 0.0 );
if ( ${on} ) {
  vec2 at = ${place} - paddleOrigin;
  vec2 from = ${place} - paddleBoard.xy;
  float along = dot( from, paddleBoard.zw );
  float aside = abs( dot( from, vec2( paddleBoard.w, - paddleBoard.z ) ) );
  vec2 inside = abs( at - paddleMiddle );
  float share = paddleShare * smoothstep( 0.0, ${n(PADDLE_LOOK.ends)}, min( ${n(PADDLE_LOOK.ahead)} - along, ${n(PADDLE_LOOK.aside)} - aside ) )
    * smoothstep( 0.0, ${n(PADDLE_LOOK.trails)}, along + ${n(PADDLE_LOOK.behind)} )
    * smoothstep( 0.0, ${n(PADDLE_LOOK.ends)}, ${n((size * cell) / 2 - 0.1)} - max( inside.x, inside.y ) )
    * ( 1.0 - smoothstep( ${n(PADDLE_LOOK.steep.from)}, ${n(PADDLE_LOOK.steep.to)}, ${steep} ) )
    * ( 1.0 - smoothstep( ${n(PADDLE_LOOK.foam.from)}, ${n(PADDLE_LOOK.foam.to)}, waterFoamAt( waterXZ ) ) );
  if ( share > 0.0 ) {
    vec4 water = share * paddleAt( at );
    ${put}
  }
}
`;
const onFine = (place: string, steep: string) => points('paddleShare > 0.0', place, steep, 'waterHeight += water.x;\n    vPaddle = water.yzw;');
const onSea = onFine('waterXZ', 'length( waterCubicSample.yz )');
/** Under a steep face (`grooveOnWall.ts`), which only the Accurate sea has, a point is not drawn at the sea's own place. */
const onWall = onFine('wallAt', 'max( length( waterCubicSample.yz ), length( vSteepNormal.xz ) / max( 0.05, vSteepNormal.y ) )');
/** The pool's patch has the wave's own height and slope at its points, and its light goes by them: so by these too. */
const onPool = points('paddleShare > 0.0 && onPatch > 1.5', 'waterXZ', 'length( waterCubicSample.yz )', 'waterCubicSample += water.xyz;\n    vPaddle.z = water.w;');

/** The pixels, before the water's light: the smooth patches, where the water has its `own` slope and no ripples. */
const smooth = (own: string) => /* glsl */ `
waterSlope = mix( waterSlope, ${own}, ${n(PADDLE_LOOK.smooth.wiped)} * clamp( ( vPaddle.z - ${n(PADDLE_LOOK.smooth.from)} ) / ${n(PADDLE_LOOK.smooth.over)}, 0.0, 1.0 ) );
`;

/**
 * And the bubbles: a milky cloud under the surface, and the white on it, of the same froth as the breaking wave's
 * (`canyonFoamPhase`). Both go along with the water, as the patches do.
 */
const white = /* glsl */ `
{
  vec2 on = ( vWaterWorld.xz - paddleOrigin ) / ${n(PADDLE_LOOK.white.froth)}, onX = dFdx( on ), onY = dFdy( on );
  if ( vPaddle.z > ${n(PADDLE_LOOK.smooth.from)} ) {
    vec2 froth = canyonFoamPhase( on, onX, onY );
    // Twice, small and large: crumbs that lie together in clumps, not an even scatter.
    float crumb = 0.3 * froth.x + 0.5 * froth.y + 0.4 * canyonFoamPhase( 0.37 * on + 0.3, 0.37 * onX, 0.37 * onY ).x;
    float hollow = ( ${n(PADDLE_LOOK.white.crumbs[0])} - crumb ) / ${n(PADDLE_LOOK.white.crumbs[0] - PADDLE_LOOK.white.crumbs[1])};
    float bubbles = smoothstep( 0.0, ${n(PADDLE_LOOK.white.edge)}, ${n(PADDLE_LOOK.white.gain)} * vPaddle.z - ${n(PADDLE_LOOK.white.from)} - hollow );
    waterCrease *= mix( 1.0, dot( canyonFoldLight( vec3( froth, 1.0 ) ), vec3( 0.21, 0.72, 0.07 ) ), bubbles );
    waterUnder = mix( waterUnder, waterFoamWhite * vec3( ${PADDLE_LOOK.white.tint.map(n).join(', ')} ), ${n(PADDLE_LOOK.white.milk)} * smoothstep( ${n(PADDLE_LOOK.smooth.from)}, 1.0, vPaddle.z ) * ( 0.6 + 0.8 * froth.x ) );
    waterCover = max( waterCover, bubbles );
    laceYoung = max( laceYoung, bubbles );
  }
}
`;

/** `added` put in after `line`, or before it, which the program must hold once. */
function beside(program: string, line: string, added: string, before = false): string {
  if (program.split(line).length !== 2) throw new Error(`The water round a paddler needs this line of the fine patch's program once: ${line}`);
  return program.replace(line, () => (before ? `${added}\n${line}` : `${line}\n${added}`));
}

/** The smooth patches, the white and what both read, in the pixels of either water. */
function pixels(fragment: string, own: string): string {
  let f = beside(fragment, 'vec3 waterWorldNormal = normalize( vec3( -waterSlope.x, 1.0, -waterSlope.y ) ) * faceDirection;', smooth(own), true);
  // Without the foam's lace (`?foamLook=…`) the patches stay smooth and have no white.
  const cover = 'float laceFresh = foamLaceFresh, laceYoung = laceFresh;';
  if (f.includes(cover) && f.includes('vec2 canyonFoamPhase(')) f = beside(f, cover, white);
  return beside(f, 'void main() {', 'varying vec3 vPaddle;\nuniform vec2 paddleOrigin;', true);
}

/** On the fine patch's finished program (`withBoardGroove`). */
export function withPaddleWater(shader: GrooveShader): void {
  if (!boardGroove.on) return;
  Object.assign(shader.uniforms, paddleUniforms);
  // Before the groove, which then cuts into it; and after the height the colour's depth and the steep face's map go by.
  const at = shader.vertexShader.includes('vec2 wallAt = waterXZ;') ? onWall : onSea;
  shader.vertexShader = beside(beside(shader.vertexShader, 'float grooveBeside = waterHeight;', at), 'void main() {', pars, true);
  shader.fragmentShader = pixels(beside(shader.fragmentShader, 'vec2 grooveCut = waterSlope;', 'waterSlope += vPaddle.xy;', true), 'grooveCut');
}

/** On the Wave Pool's finished program, whose own patch has a point every 12.5 cm round the surfer (`poolPatch.ts`). */
export function withPoolPaddle(shader: GrooveShader): void {
  Object.assign(shader.uniforms, paddleUniforms);
  shader.vertexShader = beside(beside(shader.vertexShader, 'float waterHeight = waterCubicSample.x;', onPool, true), 'void main() {', pars, true);
  shader.fragmentShader = pixels(shader.fragmentShader, 'waterSurfaceSlope');
}

/** A water's material with the water round a paddler in it: `put` in after all else, while it is `wanted`. */
export function paddleMaterial(water: MeshPhysicalMaterial, put = withPaddleWater, wanted = () => true): MeshPhysicalMaterial {
  const { onBeforeCompile, customProgramCacheKey } = water;
  water.onBeforeCompile = (shader, renderer) => {
    onBeforeCompile.call(water, shader, renderer);
    if (wanted()) put(shader);
  };
  water.customProgramCacheKey = () => `${customProgramCacheKey.call(water)}${wanted() ? '-paddle' : ''}`;
  // Outside all else: the program that comes back when it is wanted again finds its own.
  return keepCompiledUniforms(water);
}
