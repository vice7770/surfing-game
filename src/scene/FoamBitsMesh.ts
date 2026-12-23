import { BufferAttribute, DataTexture, DynamicDrawUsage, FloatType, InstancedBufferAttribute, InstancedBufferGeometry, MeshStandardMaterial, NearestFilter, Points, RGBAFormat, Vector4 } from 'three';
import { FOAM_HEAD, HEAD_PIECE_STRIDE, SectionRows, layHeadPieces } from '../wave/foamEngine/headPieces';
import { FOAM_HEAD_LOOK, HEAD_WHITE, headNoise, type HeadSea } from './FoamHeadMesh';
import { waterHeightPars } from './WaterSurface';
import { waterCubicPars } from './water/cubicSurface';
import { BIT_STRIP_STRIDE, SLOT_SHOWS_GLSL, layBitStrips, slotsDrawn, type BitSlab } from './water/foamBitStrips';
import { BIT_WIDE, type FoamBitsAsset } from './water/foamBitsAsset';
import { hazeLandKey, hazeLandRoute, onHazeLandChange, VIEW_TOWARD, withHazeLand } from './water/hazeLand';
import { horizonHazeUniforms } from './water/horizonHaze';
import { keepCompiledUniforms } from './water/keptUniforms';
import { pocketLook, pocketPars, pocketProgramKey } from './water/pocketGlsl';

/**
 * What the foam throws up and tears off, from the simulated roller's own particles (`?foamBits=blender`). Each is a sprite
 * that follows its baked path on the head's own clock and stands on the head as drawn: its place across the slab, ahead and
 * up go through the same stretching as the baked skin (`BIT_ON_HEAD`). How many show follows from the power lost there
 * (`foamBitStrips`). One draw; it reads the sections and the water's heights, keeps nothing and writes nothing.
 */
export const FOAM_BITS_LOOK = {
  /** They thin out from the first distance, m, and are gone at the second (P). */
  far: [28, 58] as const,
  /** From the first distance to the second, m, they grow to this many times their size: fewer then stand for more, as the head's own bits do (P). */
  grow: [9, 40, 2.4] as const,
  /** The most strips and the most draws of `BATCH` slots at once. */
  strips: 640,
  batches: 9000,
  /** A drop is drawn out along its way in this many s, an eye's blink of a camera (P). */
  blink: 1 / 160,
  /** How opaque a drop, a torn clump and mist are (P). */
  cover: [0.95, 0.95, 0.3] as const,
  /** A sprite stands this much of its radius, and this many m, nearer to the eye than its middle, or the skin's lumps cut it (P). */
  before: [0.8, 0.06] as const,
} as const;

/** Slots a draw takes at once. */
const BATCH = 8;
/** The textures its program reads, for the test that counts them. */
export const FOAM_BITS_SAMPLERS = ['waterSurface', 'fbPlace', 'fbStrips', 'fbSheet'] as const;

const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);
const L = FOAM_HEAD_LOOK;
const B = FOAM_BITS_LOOK;

/**
 * Where a baked place stands on the drawn head: the one function that turns "ahead" and "up" into metres, by the head's own
 * numbers and lines (`headVertex` in FoamHeadMesh; a test holds the two together). Off the body it goes on straight: what
 * flies high or runs before the foot is not squeezed as the skin's tips are.
 */
export const BIT_ON_HEAD = /* glsl */ `
vec2 fbOnHead( float x, vec4 crest, float ahead, float up ) {
  float tall = crest.z * mix( ${f(L.heights[0])}, ${f(L.heights[1])}, fhSmooth( vec2( x / ${f(L.heights[2])}, crest.x / ${f(L.heights[3])} + 23.5 ) ) );
  float foot = crest.y * mix( ${f(L.feet[0])}, ${f(L.feet[1])}, fhSmooth( vec2( x / ${f(L.feet[2])}, crest.x / ${f(L.feet[3])} + 41.5 ) ) );
  float live = smoothstep( 0.0, ${f(2 * FOAM_HEAD.least)}, crest.z );
  float high = min( up, 1.1 );
  high = ( high > 0.8 ? 0.8 + 0.35 * ( 1.0 - exp( ( 0.8 - high ) / 0.35 ) ) : high ) + max( 0.0, up - 1.1 );
  float reach = min( ahead, 1.15 );
  reach = ( reach > 1.0 ? 1.0 + 0.3 * ( 1.0 - exp( ( 1.0 - reach ) / 0.3 ) ) : reach ) + max( 0.0, ahead - 1.15 );
  if ( reach > 0.8 ) reach = 0.8 + ( reach - 0.8 ) * mix( 0.3, 1.0, smoothstep( 0.1, 0.8, tall ) );
  float lean = ${f(L.lean)} * max( 0.0, high ) * smoothstep( 0.2, 0.9, ahead );
  return vec2( crest.x + reach * foot + lean * tall, high * tall - 0.16 * ( 1.0 - live ) );
}
`;

const vertexPars = /* glsl */ `
${waterHeightPars}
${waterCubicPars}
${headNoise}
${SLOT_SHOWS_GLSL}
${BIT_ON_HEAD}
uniform float waterTime;
uniform highp sampler2D fbPlace; // a column a frame, a row a slot
uniform highp sampler2D fbStrips; // a row a strip (foamBitStrips)
uniform vec4 fbSlab; // the slab's width, a strip's, m; slots a strip; frames
uniform float fbRun; // metres of run a frame
uniform vec4 fbScreen;
attribute vec2 fbBatch; // the strip, the first of its slots
varying vec4 vFbBit; // its way on the screen (2), its cell of the sheet, how opaque
varying vec4 vFbForm; // half its length and its width, m; its kind; the sheet's level
varying vec3 vFbOver; // over the water at its middle, m; how light it lies; its own shade of white
vec4 fbControl( int strip, float across ) {
  float g = clamp( 1.0 + 2.0 * across, 0.0, 4.0 );
  int n = min( int( g ), 3 );
  return mix( texelFetch( fbStrips, ivec2( n, strip ), 0 ), texelFetch( fbStrips, ivec2( n + 1, strip ), 0 ), g - float( n ) );
}
// The place of the slab that the head draws at x (slabPlace in foamBitStrips), and the frame its crest has turned it to.
float fbSlabAt( float x, float z ) { return x + ${f(L.widths[0])} * fhSmooth( vec2( x / ${f(L.widths[1])}, 3.5 ) ) + ${f(L.drift)} * ( waterTime - z / 6.35 ) + 0.5 * fbSlab.x / fbColumns; }
float fbFrameAt( float x, float z ) {
  return mod( ( z + ${f(L.turns[0])} * ( fhSmooth( vec2( x / ${f(L.turns[1])}, 11.5 ) ) + 0.5 * fhSmooth( vec2( x / ${f(L.turns[1] / 2.3)}, 17.5 ) ) ) ) / fbRun, fbSlab.w );
}
float fbNearer( float off ) { return off - fbSlab.x * floor( off / fbSlab.x + 0.5 ); }
`;

const vertex = /* glsl */ `
int fbStrip = int( fbBatch.x + 0.5 );
vec4 fbAt = texelFetch( fbStrips, ivec2( 5, fbStrip ), 0 ); // the piece's x and width; since its landing; its pace
vec4 fbMine = texelFetch( fbStrips, ivec2( 6, fbStrip ), 0 ); // the strip's start on the slab, where it stands across, how many show, which it is
float fbSlot = fbBatch.y + position.z;
int fbRow = int( fbMine.w * fbSlab.z + fbSlot + 0.5 );
float fbFull = fbSlot < fbSlab.z ? fbShows( fbMine.z, fbSlot ) : 0.0;
vec3 fbPosition = vec3( 0.0 );
vec3 fbGo = vec3( 0.0 );
vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );
float fbKind = 0.0;
float fbRadius = 0.0;
float fbFrame = 0.0;
if ( fbFull > 0.0 ) {
  float fbMid = ( fbMine.w + 0.5 ) * fbSlab.y;
  float fbAcross = fbMine.y;
  vec4 fbA;
  vec4 fbB;
  // Its frame is the crest's where it stands, and where it stands is in its frame: found in three turns, to a centimetre.
  for ( int n = 0; n < 3; n ++ ) {
    float x = fbAt.x + ( fbAcross - 0.5 ) * fbAt.y;
    float z = fbControl( fbStrip, fbAcross ).x;
    fbFrame = fbFrameAt( x, z );
    fbA = texelFetch( fbPlace, ivec2( int( fbFrame ), fbRow ), 0 );
    fbB = texelFetch( fbPlace, ivec2( int( mod( floor( fbFrame ) + 1.0, fbSlab.w ) ), fbRow ), 0 );
    fbA.x = fbNearer( fbA.x - fbMid );
    fbB.x = fbA.x + fbNearer( fbB.x - fbMid - fbA.x );
    float goal = fbMine.x + 0.5 * fbSlab.y + mix( fbA.x, fbB.x, fract( fbFrame ) );
    fbAcross = clamp( fbAcross + ( goal - fbSlabAt( x, z ) ) / fbAt.y, -0.5, 1.5 );
  }
  float fbPart = fract( fbFrame );
  // A kind is no number to blend: each frame's size by itself, and the kind of the one that has a size.
  vec2 fbSizes = fract( vec2( fbA.w, fbB.w ) );
  fbKind = floor( fbSizes.x > fbSizes.y ? fbA.w : fbB.w );
  fbRadius = mix( fbSizes.x, fbSizes.y, fbPart ) * ${f(BIT_WIDE)} * mix( 0.4, 1.0, fbFull );
  fbFull *= smoothstep( 0.0, 0.004, fbRadius );
  float x = fbAt.x + ( fbAcross - 0.5 ) * fbAt.y;
  vec4 crest = fbControl( fbStrip, fbAcross );
  vec3 at = mix( fbA.xyz, fbB.xyz, fbPart );
  vec2 stands = fbOnHead( x, crest, at.y, at.z );
  fbPosition = vec3( x, waterCubic( vec2( x, stands.x ) ).x + stands.y, stands.x );
  // Its way over the water: the crest's run and its own from frame to frame.
  vec3 own = ( fbB.xyz - fbA.xyz ) * fbAt.w / fbRun;
  fbGo = vec3( own.x, own.z * crest.z, fbAt.w + own.y * crest.y );
}
`;

const project = /* glsl */ `
#include <project_vertex>
{
  float away = - mvPosition.z;
  float radius = fbRadius * mix( 1.0, ${f(B.grow[2])}, smoothstep( ${f(B.grow[0])}, ${f(B.grow[1])}, away ) );
  float least = away / ( projectionMatrix[ 1 ][ 1 ] * fbScreen.w );
  float lone = fract( 0.6180339 * float( fbRow ) );
  bool drop = fbKind < 0.5;
  vec2 way = ( viewMatrix * vec4( fbGo, 0.0 ) ).xy;
  float drawn = drop ? 0.5 * ${f(+B.blink.toFixed(5))} * length( way ) : 0.0;
  float turn = 6.2831853 * ( lone + ( floor( 3.0 * fract( 7.0 * lone ) ) - 1.0 ) * fbFrame / fbSlab.w );
  vec2 along = drop ? way / max( 1e-4, length( way ) ) : vec2( cos( turn ), sin( turn ) );
  float wide = max( radius, least );
  float full = min( 1.0, radius / least );
  // Its sprite is its slot's own from its first moment to its last.
  float cell = floor( fract( 13.0 * lone ) * ( drop || fbKind > 1.5 ? 4.0 : 8.0 ) ) + ( drop ? 8.0 : fbKind < 1.5 ? 0.0 : 12.0 );
  float near = drop ? smoothstep( 0.8, 2.5, away ) : fbKind < 1.5 ? smoothstep( 0.5, 1.8, away ) : smoothstep( 0.8, 3.0, away );
  vFbBit = vec4( along, cell, fbFull * full * full * near * ( drop ? ${f(B.cover[0])} : fbKind < 1.5 ? ${f(B.cover[1])} : ${f(B.cover[2])} ) );
  vFbForm = vec4( wide + drawn, wide, fbKind, 0.0 );
  float size = ( wide + drawn ) * projectionMatrix[ 1 ][ 1 ] / away * fbScreen.w;
  vFbForm.w = clamp( log2( 128.0 * vFbForm.x / ( vFbForm.y * size ) ) - 0.5, 0.0, 5.0 );
  vFbOver = vec3( fbPosition.y - waterCubic( fbPosition.xz ).x, 1.0, 0.94 + 0.12 * fract( 29.0 * lone ) );
  vec4 stands = mvPosition;
  stands.xyz *= 1.0 - min( 0.5, ( ${f(B.before[0])} * radius + ${f(B.before[1])} ) / max( 0.2, away ) );
  gl_Position = vFbBit.w > 0.004 && away > 0.2 ? projectionMatrix * stands : vec4( 2.0, 2.0, 2.0, 1.0 );
  gl_PointSize = size;
}`;

const fragmentPars = /* glsl */ `
uniform vec3 waterFoamColor;
uniform vec3 waterSunDirection;
uniform vec3 waterSunRadiance;
uniform sampler2D fbSheet;
varying vec4 vFbBit;
varying vec4 vFbForm;
varying vec3 vFbOver;
`;
const color = /* glsl */ `
vec2 fbAt = ( gl_PointCoord * 2.0 - 1.0 ) * vec2( 1.0, - 1.0 ); // on the screen, right and up
vec2 fbIn = vec2( dot( fbAt, vFbBit.xy ), dot( fbAt, vec2( - vFbBit.y, vFbBit.x ) ) * vFbForm.x / vFbForm.y ); // along its way, across it
if ( max( abs( fbIn.x ), abs( fbIn.y ) ) >= 1.0 ) discard;
vec4 fbCell = textureLod( fbSheet, ( vec2( mod( vFbBit.z, 4.0 ), floor( vFbBit.z / 4.0 ) ) + 0.5 + vec2( 0.49, - 0.49 ) * fbIn ) * 0.25, vFbForm.w );
// Soft where it dips into the water.
float fbDry = smoothstep( 0.0, vFbForm.z > 1.5 ? vFbForm.y : 0.4 * vFbForm.y + 0.01, vFbOver.x + fbAt.y * vFbForm.x + 0.5 * vFbForm.y );
float fbCover = fbCell.a * vFbBit.w * fbDry;
if ( fbCover < 0.004 ) discard;
vec2 fbSlope = fbCell.rg * 2.0 - 1.0;
vec3 fbNormal = vec3( fbSlope.x * vFbBit.xy + fbSlope.y * vec2( - vFbBit.y, vFbBit.x ), sqrt( max( 0.05, 1.0 - dot( fbSlope, fbSlope ) ) ) );
float fhOpen = mix( vFbForm.z < 0.5 ? 0.9 : 0.4, 1.0, fbCell.b ) * vFbOver.y;
float fhThin = 0.0;
float fhSpeck = 0.0;
// A drop is a lens: it shows the sky and the sun behind it, brighter than foam.
vec4 fhGrain = vec4( 0.0, 0.0, 0.0, vFbOver.z * ( vFbForm.z < 0.5 ? 1.15 : 1.0 ) );
diffuseColor = vec4( vec3( max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) ) ), fbCover );
`;
/** Lit as the skin is: its own form, bent to the sky, for the light goes through foam. */
const normalOf = /* glsl */ `#include <normal_fragment_maps>
normal = normalize( fbNormal + ( viewMatrix * vec4( 0.0, ${f(L.soften)}, 0.0, 0.0 ) ).xyz );`;

export class FoamBitsMesh {
  readonly mesh: Points<InstancedBufferGeometry, MeshStandardMaterial>;
  /** The power every section has lost times this: the capture tool's weak and strong pictures of one moment. */
  power = 1;
  /** How many slots were drawn, and how many showed (the fading ones in part). */
  readonly drawn = { strips: 0, slots: 0, shows: 0 };
  private readonly slab: BitSlab;
  private readonly pieces = new Float32Array(FOAM_HEAD_LOOK.capacity * HEAD_PIECE_STRIDE);
  /** The strips now drawn (`layBitStrips`), `drawn.strips` of them. */
  readonly strips = new Float32Array(FOAM_BITS_LOOK.strips * BIT_STRIP_STRIDE);
  private readonly table: DataTexture;
  private readonly batches: InstancedBufferAttribute;

  constructor(readonly asset: FoamBitsAsset, columns: number, private readonly uniforms: Record<string, { value: unknown }>) {
    const { info } = asset;
    this.slab = { wide: info.wide, columns, bins: info.bins, slots: info.slots, power: info.power };
    this.table = new DataTexture(this.strips, BIT_STRIP_STRIDE / 4, FOAM_BITS_LOOK.strips, RGBAFormat, FloatType);
    this.table.magFilter = this.table.minFilter = NearestFilter;
    const geometry = new InstancedBufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(BATCH * 3).map((_, n) => (n % 3 === 2 ? (n - 2) / 3 : 0)), 3));
    geometry.setAttribute('normal', new BufferAttribute(new Int8Array(BATCH * 3), 3, true));
    this.batches = new InstancedBufferAttribute(new Uint16Array(FOAM_BITS_LOOK.batches * 2), 2);
    this.batches.setUsage(DynamicDrawUsage);
    geometry.setAttribute('fbBatch', this.batches);
    geometry.instanceCount = 0;
    const screen = new Vector4(0, 0, 1280, 720);
    const material = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, metalness: 0, transparent: true, depthWrite: false });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms, {
        fbPlace: { value: asset.place }, fbStrips: { value: this.table }, fbSheet: { value: asset.sheet }, fbScreen: { value: screen },
        fbSlab: { value: [info.wide, info.wide / info.bins, info.slots, info.frames] }, fbRun: { value: info.runPerFrame },
      });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n#define fbColumns ${f(columns)}\n${vertexPars}${pocketLook.on ? pocketPars : ''}`)
        .replace('#include <beginnormal_vertex>', vertex)
        .replace('#include <begin_vertex>', `vec3 transformed = fbPosition;${pocketLook.on ? '\ntransformed.z += pocketShift( fbPosition.xz ).x;' : ''}`)
        .replace('#include <project_vertex>', project);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${fragmentPars}`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n${color}`)
        .replace('#include <normal_fragment_maps>', normalOf)
        .replace('#include <opaque_fragment>', HEAD_WHITE);
      const haze = hazeLandRoute('front', 'rich');
      if (haze) {
        Object.assign(shader.uniforms, horizonHazeUniforms);
        withHazeLand(shader, { route: haze, pixelToward: VIEW_TOWARD });
      }
    };
    keepCompiledUniforms(material);
    material.customProgramCacheKey = () => `breakline-foam2-baked-bits${hazeLandKey(hazeLandRoute('front', 'rich'))}${pocketProgramKey()}`;
    onHazeLandChange(() => { material.needsUpdate = true; });
    this.mesh = new Points(geometry, material);
    this.mesh.onBeforeRender = (renderer) => { renderer.getCurrentViewport(screen); };
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -0.3;
    this.mesh.name = 'foam-engine-baked-bits';
  }

  /** The strips of a new snapshot and how many of their slots show, for an eye at x, z. */
  update(sea: HeadSea, dx: number, eye: { x: number; z: number }): void {
    const { drawn, strips } = this;
    const count = sea.foamSections ? sea.foamSectionCount ?? 0 : 0;
    drawn.strips = drawn.slots = drawn.shows = 0;
    let batch = 0;
    if (count > 0) {
      const rows = new SectionRows(sea.foamSections!, count, dx);
      const [from, gone] = FOAM_BITS_LOOK.far;
      const pieces = layHeadPieces(rows, this.pieces, (x, z) => Math.hypot(x - eye.x, z - eye.z) < gone);
      drawn.strips = layBitStrips(rows, this.pieces, pieces, this.slab, this.uniforms.waterTime.value as number, strips, this.power);
      for (let n = 0; n < drawn.strips; n += 1) {
        const o = n * BIT_STRIP_STRIDE;
        const off = Math.hypot(strips[o + 20] - eye.x, strips[o + 8] - eye.z);
        const shows = strips[o + 26] * Math.min(1, Math.max(0, (gone - off) / (gone - from)));
        strips[o + 26] = shows;
        drawn.shows += shows;
        const slots = slotsDrawn(shows, this.slab.slots);
        drawn.slots += slots;
        for (let slot = 0; slot < slots && batch < FOAM_BITS_LOOK.batches; slot += BATCH) {
          this.batches.array[2 * batch] = n;
          this.batches.array[2 * batch + 1] = slot;
          batch += 1;
        }
      }
      this.table.needsUpdate = true;
      this.batches.clearUpdateRanges();
      this.batches.addUpdateRange(0, 2 * batch);
      this.batches.needsUpdate = true;
    }
    this.mesh.geometry.instanceCount = batch;
    this.mesh.visible = batch > 0;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.table.dispose();
    this.asset.place.dispose();
    this.asset.sheet.dispose();
  }
}
