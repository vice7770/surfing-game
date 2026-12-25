import { CustomBlending, DoubleSide, InstancedBufferGeometry, Mesh, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, SrcAlphaFactor, Uint16BufferAttribute, Vector4, ZeroFactor, type WebGLRenderer } from 'three';
import { waterHeightPars } from '../WaterSurface';
import { hazeLandKey, hazeLandRoute, onHazeLandChange, VIEW_TOWARD, withHazeLand } from '../water/hazeLand';
import { horizonHazeUniforms } from '../water/horizonHaze';
import { keepCompiledUniforms } from '../water/keptUniforms';
import type { FoamBoard } from './foamBoard';
import { type FoamSky, pieceFragmentPars, pieceCells, pieceColor, pieceLight, pieceMeans, PIECES_LOOK } from './FoamPieces';
import { PIECE_KIND, type PiecesAsset, type PiecesInfo } from './piecesAsset';

/**
 * Draws the board's splash (`FoamBoard`) with the foam engine's own pieces: the same sheet of forms, the same light and the same pixel program
 * as `FoamPieces`, so both are one foam. Only how a piece stands is its own: what flies faces the eye, drawn out along its way past the
 * board at the foot of the wall and torn into flecks higher up; what lies on the water lies flat on it and is eaten away into lace.
 *
 * They are blended and write no depth. The big foam's pieces are opaque and lie dozens deep, so their edges need nothing more; a splash is thin,
 * and with the two samples a pixel has under the glow at High an opaque piece has three steps of edge: it read as cut paper. All are nearly the
 * same white, so nothing is sorted. They are drawn after the water, which covers what is under it.
 */
export const BOARD_LOOK = {
  /** A flying piece is drawn so many times its radius, m; it hides about half of its own disc then. */
  drawn: 1.3,
  /**
   * The wall is combed at its foot: strands along the water's way past the board, so many times as long as wide, until each opens between these
   * times after it left, s, over the third.
   */
  combed: { long: 3.4, until: [0.08, 0.28] as const, over: 0.1 },
  /**
   * Of the pieces so many tear into a handful of flecks, that opens: its radius over the piece's at first, so much more a second, m, and at most; so many
   * of its flecks are missing. The rest stay lumps, no larger in radius than the last, m (clip 55: drops of 0.7 to 2.3 cm, lumps up to 7).
   */
  flecks: { share: 0.95, from: 1.6, opens: 0.26, most: 0.16, misses: 0.7, lumps: 0.026 },
  /** The haze over a hard turn: its radius at first and so much more a second, m; how much it covers in its middle; it shows between these ages, s. */
  mist: { from: 0.12, opens: 0.3, cover: 0.2, shows: [0.05, 0.3] as const },
  /** The foot of the wall stands in the shade of what is over it: so much light there, all of it so many s after it left; and each its own, less by up to the last. */
  shade: { foot: 0.66, until: 0.32, own: 0.22 },
  /**
   * What lies: from the first so far eaten away, to the second within the third, s (0 whole, 1 nothing left), each piece a little sooner or later, and toward its rim by the fourth more;
   * it grows by a share within so many s; over the last share of its life the rest of it goes. So whole it covers the water at first and when it is old.
   */
  lies: { eaten: [0.28, 0.66, 2] as const, own: 0.2, rim: 0.4, grows: 0.9, within: 1.6, gone: 0.5, cover: [0.95, 0.7] as const, light: 0.86, up: 0.012, near: 0.05 },
  /** How soft the cut of what is eaten is, and how wide the lace's own meshes are, m. */
  eats: 0.14,
  mesh: 0.045,
  /** Of a piece's own light and dark in the sheet so much shows (no pile shades it), and the sheet is read so many levels coarser: its forms are cut hard. */
  own: 0.9,
  soft: 0.8,
} as const;

const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);
/** The big foam's own pixel program, but for a piece by itself: its own light and dark, no depth of its own, and what eats it away. */
const ALONE = { ...PIECES_LOOK, own: BOARD_LOOK.own, rim: [0.06, 0.85] as const, spray: { ...PIECES_LOOK.spray, misses: BOARD_LOOK.flecks.misses } };
const color = (info: PiecesInfo) => {
  const whole = pieceColor(info, ALONE).replace('if ( fpCover < 0.05 ) discard;', ''), depth = /^float fpZ = .*\n^gl_FragDepth = .*\n/m;
  if (!depth.test(whole)) throw new Error('The foam pieces changed: their depth is not where the board\'s splash takes it out');
  return whole.replace(depth, '').replace(/diffuseColor = [^;]*;/, (set) => `if ( vSpEaten.x > 0.0 ) {
  // Holes open and grow until only the threads between them are left: a net.
  vec2 spAt = vFpIn * vSpEaten.y * ${f(+(1 / BOARD_LOOK.mesh).toFixed(3))} + 40.0 * vSpEaten.z;
  float spNet = 0.62 * spThread( spAt ) + 0.38 * spThread( 2.3 * spAt + 11.0 );
  float spEaten = vSpEaten.x + ${f(BOARD_LOOK.lies.rim)} * dot( vFpIn, vFpIn );
  fpCover *= smoothstep( spEaten - ${f(BOARD_LOOK.eats)}, spEaten + ${f(BOARD_LOOK.eats)}, spNet );
}
if ( vSpEaten.x < 0.0 ) {
  // Mist: a soft puff, uneven, with nothing of the form in it.
  float spOut = dot( vFpIn, vFpIn );
  fpCover = spOut > 1.0 ? 0.0 : - vSpEaten.x * vFpNext.y * ( 1.0 - spOut ) * ( 1.0 - spOut ) * ( 0.6 + 0.8 * spThread( 2.6 * vFpIn + 40.0 * vSpEaten.z ) );
  fpA.rgb = vec3( 1.0 );
}
if ( fpCover < 0.012 ) discard;
${set}`);
};
/** The net's threads: 1 on one, 0 in the middle of a hole. */
const pixelPars = /* glsl */ `
flat varying vec3 vSpEaten; // how far eaten away (under 0: mist, and how much of it), its radius, its own number
float spThread( vec2 at ) {
  vec2 on = floor( at ), in_ = fract( at );
  in_ = in_ * in_ * ( 3.0 - 2.0 * in_ );
  vec4 a = vec4( fpDice( 17.0 * on, 0.31 ).x, fpDice( 17.0 * ( on + vec2( 1.0, 0.0 ) ), 0.31 ).x, fpDice( 17.0 * ( on + vec2( 0.0, 1.0 ) ), 0.31 ).x, fpDice( 17.0 * ( on + 1.0 ), 0.31 ).x );
  return 1.0 - 2.0 * abs( mix( mix( a.x, a.y, in_.x ), mix( a.z, a.w, in_.x ), in_.y ) - 0.5 );
}`;
const BATCH = 64;

const pars = (info: PiecesInfo) => /* glsl */ `
uniform highp sampler2D splashPlace, splashMove, splashIs;
uniform vec4 fpScreen;
uniform float splashLag;
uniform vec3 splashPace;
uniform vec3 waterSunDirection;
${waterHeightPars}
varying vec2 vFpIn;
flat varying vec4 vFpCell;
flat varying vec3 vFpNext;
flat varying vec3 vFpSunA;
flat varying vec3 vFpSunB;
flat varying vec3 vFpSkyA;
flat varying vec3 vFpSkyB;
flat varying vec2 vFpDepth;
varying float vFpThrough;
varying float vFpFoot;
varying vec3 vFpLight;
flat varying vec3 vSpEaten;
${pieceMeans(info)}
vec3 fpCells( float kind ) { return kind < 0.5 ? ${pieceCells(info, PIECE_KIND.clump)} : kind < 1.5 ? ${pieceCells(info, PIECE_KIND.crumb)} : ${pieceCells(info, PIECE_KIND.strand)}; }
`;

const project = (info: PiecesInfo) => /* glsl */ `
int fpPiece = gl_InstanceID * ${BATCH} + gl_VertexID / 4;
ivec2 fpAt = ivec2( fpPiece % textureSize( splashIs, 0 ).x, fpPiece / textureSize( splashIs, 0 ).x );
vec4 spIs = fpAt.y < textureSize( splashIs, 0 ).y ? texelFetch( splashIs, fpAt, 0 ) : vec4( 0.0 );
vec4 mvPosition = vec4( 0.0, 0.0, 0.0, 1.0 );
gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
if ( spIs.x > 0.5 ) {
  vec4 place = texelFetch( splashPlace, fpAt, 0 );
  vec4 move = texelFetch( splashMove, fpAt, 0 );
  // The picture stands a little before or after the last step.
  float age = place.w + splashLag;
  bool lies = spIs.x > 2.5 && spIs.x < 3.5, mist = spIs.x > 3.5;
  vec3 at = place.xyz + move.xyz * splashLag;
  float sea = waterHeightAt( at.xz );
  if ( lies ) at.y = sea + place.y + ${f(BOARD_LOOK.lies.up)};
  mvPosition = viewMatrix * vec4( at, 1.0 );
  float away = - mvPosition.z;
  vec4 clip = projectionMatrix * mvPosition;
  bool seen = age >= 0.0 && away > ${f(PIECES_LOOK.near[0])} && all( lessThan( abs( clip.xy ), clip.ww + 0.8 * ( 1.0 + vec2( projectionMatrix[ 0 ][ 0 ], projectionMatrix[ 1 ][ 1 ] ) ) ) );
  if ( seen ) {
    float own = spIs.w, second = fract( own * 47.0 ), third = fract( own * 131.0 );
    float whole = smoothstep( ${f(PIECES_LOOK.near[0])}, ${f(PIECES_LOOK.near[1])}, away );
    vec2 corner = vec2( gl_VertexID % 4 == 0 || gl_VertexID % 4 == 3 ? -1.0 : 1.0, gl_VertexID % 4 < 2 ? -1.0 : 1.0 );
    vFpIn = corner;
    float flip = fract( own * 23.0 ) < 0.5 ? -1.0 : 1.0;
    float radius, times = 1.0, ragged, kind, relief = 0.0, out_ = 1.0;
    // The piece's own right, up and toward the eye, in the eye's space.
    vec3 right, up, face;
    vec2 light;
    vFpThrough = 0.0;
    vSpEaten = vec3( 0.0, 1.0, own );
    float covers = 1.0;
    if ( lies ) {
      vec2 e = vec2( 0.3, 0.0 );
      vec3 normal_ = normalize( vec3( waterHeightAt( at.xz - e ) - waterHeightAt( at.xz + e ), 0.6, waterHeightAt( at.xz - e.yx ) - waterHeightAt( at.xz + e.yx ) ) );
      // Seen from under the water it is not there.
      seen = dot( normal_, cameraPosition - at ) > 0.0;
      float turn = 6.2831853 * fract( own * 57.0 );
      vec3 along_ = normalize( vec3( cos( turn ), 0.0, sin( turn ) ) );
      along_ = normalize( along_ - normal_ * dot( along_, normal_ ) );
      right = ( viewMatrix * vec4( along_, 0.0 ) ).xyz;
      up = ( viewMatrix * vec4( cross( normal_, along_ ), 0.0 ) ).xyz;
      face = ( viewMatrix * vec4( normal_, 0.0 ) ).xyz;
      radius = move.w * ( 1.0 + ${f(BOARD_LOOK.lies.grows)} * ( 1.0 - exp( - age / ${f(BOARD_LOOK.lies.within)} ) ) ) * mix( 0.5, 1.0, smoothstep( 0.0, 0.12, age ) ) * whole;
      kind = third < 0.35 ? ${f(PIECE_KIND.strand)} : ${f(PIECE_KIND.clump)};
      if ( third < 0.35 ) out_ = 1.25;
      ragged = 2.0 * smoothstep( 0.0, ${f(BOARD_LOOK.lies.eaten[2])}, age );
      vFpFoot = 1.0;
      float old = smoothstep( 0.0, ${f(BOARD_LOOK.lies.eaten[2])}, age ), ends = smoothstep( ${f(1 - BOARD_LOOK.lies.gone)}, 1.0, age / max( 0.1, spIs.z ) );
      vSpEaten.x = mix( mix( ${f(BOARD_LOOK.lies.eaten[0])}, ${f(BOARD_LOOK.lies.eaten[1])}, old ) + ${f(BOARD_LOOK.lies.own)} * ( second - 0.5 ), 1.1, ends );
      covers = mix( ${f(BOARD_LOOK.lies.cover[0])}, ${f(BOARD_LOOK.lies.cover[1])}, old ) * ( 1.0 - ends * ends );
      light = vec2( ${f(BOARD_LOOK.lies.light)} ) * vec2( clamp( dot( normal_, waterSunDirection ) / max( 0.2, waterSunDirection.y ), 0.35, 1.25 ), 0.8 + 0.2 * normal_.y );
    } else {
      float opens = mix( ${f(BOARD_LOOK.combed.until[0])}, ${f(BOARD_LOOK.combed.until[1])}, second );
      float open_ = smoothstep( opens, opens + ${f(BOARD_LOOK.combed.over)}, age );
      bool fleck = third < ${f(BOARD_LOOK.flecks.share)} && open_ > 0.5;
      float gone = 1.0 - smoothstep( 0.86, 1.0, age / max( 0.05, spIs.y ) );
      radius = ${f(BOARD_LOOK.drawn)} * move.w * whole * gone * mix( 0.6, 1.0, smoothstep( 0.0, 0.05, age ) );
      vec2 way = ( viewMatrix * vec4( move.xyz - splashPace * ( 1.0 - open_ ), 0.0 ) ).xy;
      float goes = length( way );
      vec2 along = goes > 0.05 ? way / goes : vec2( 1.0, 0.0 );
      if ( fleck ) {
        // It breaks up: a handful of flecks that opens. No turn of its own, so that none turns within a picture.
        times = floor( mix( ${f(PIECES_LOOK.spray.times[0])}, ${f(PIECES_LOOK.spray.times[1])} + 0.99, fract( own * 29.0 ) ) );
        radius = whole * gone * min( ${f(BOARD_LOOK.flecks.most)}, ${f(BOARD_LOOK.flecks.from)} * move.w + ${f(BOARD_LOOK.flecks.opens)} * ( age - opens ) );
        kind = ${f(PIECE_KIND.crumb)};
        ragged = 0.0;
      } else {
        radius = mix( radius, min( radius, ${f(BOARD_LOOK.flecks.lumps)} ), open_ );
        kind = open_ < 0.5 ? ${f(PIECE_KIND.strand)} : ${f(PIECE_KIND.clump)};
        ragged = open_ < 0.5 ? 0.0 : 0.5 + 1.2 * smoothstep( 0.2, 0.8, age );
        out_ = sqrt( mix( ${f(BOARD_LOOK.combed.long)} * ( 0.8 + 0.4 * fract( own * 91.0 ) ), 1.2, open_ ) );
      }
      if ( mist ) {
        times = 1.0;
        out_ = 1.0;
        kind = ${f(PIECE_KIND.clump)};
        ragged = 0.0;
        radius = whole * ( ${f(BOARD_LOOK.mist.from)} + ${f(BOARD_LOOK.mist.opens)} * age ) * ( 0.7 + 0.6 * second );
        float lived = age / max( 0.05, spIs.y );
        vSpEaten.x = - ${f(BOARD_LOOK.mist.cover)} * smoothstep( ${f(BOARD_LOOK.mist.shows[0])}, ${f(BOARD_LOOK.mist.shows[1])}, age ) * ( 1.0 - smoothstep( 0.5, 1.0, lived ) );
      } else radius = min( radius, ${f(PIECES_LOOK.spans)} * away );
      right = vec3( along, 0.0 );
      up = vec3( - along.y, along.x, 0.0 );
      face = vec3( 0.0, 0.0, 1.0 );
      relief = 0.0;
      // Falling back it goes into the water without a straight cut; at the edge it starts at the water.
      vFpFoot = mix( 1.0, ( at.y - sea ) / 0.03, mist ? 1.0 : smoothstep( 0.06, 0.2, age ) * step( move.y, 0.0 ) );
      if ( mist ) covers = smoothstep( 0.0, 0.25, at.y - sea );
      float stands = mix( ${f(BOARD_LOOK.shade.foot)}, 1.0, smoothstep( 0.0, ${f(BOARD_LOOK.shade.until)}, age ) ) * ( 1.0 - ${f(BOARD_LOOK.shade.own)} * second * second );
      light = vec2( stands * stands, stands );
      float ahead = dot( normalize( at - cameraPosition ), waterSunDirection );
      float glow = max( 0.0, ${f(+(1 - PIECES_LOOK.through.ahead ** 2).toFixed(4))} / pow( ${f(+(1 + PIECES_LOOK.through.ahead ** 2).toFixed(4))} - ${f(2 * PIECES_LOOK.through.ahead)} * ahead, 1.5 ) - 1.0 );
      vFpThrough = 0.5 * ${f(PIECES_LOOK.through.most)} * open_ * glow / ( 1.0 + glow );
    }
    if ( seen && radius > 0.0 ) {
      vec3 cells = fpCells( kind );
      ragged = clamp( ragged + 0.4 * ( fract( own * 37.0 ) - 0.5 ), 0.0, cells.z - 1.0 );
      float row = min( floor( ragged ), max( 0.0, cells.z - 2.0 ) );
      float cell = cells.x + min( cells.y - 1.0, floor( fract( own * 7.0 ) * cells.y ) ) + ${f(info.cells[0])} * row;
      vFpNext = vec3( cells.z < 1.5 ? 0.0 : smoothstep( 0.2, 0.8, ragged - row ), covers, times > 1.0 ? times + 0.98 * own : 1.0 );
      float pixels = radius * projectionMatrix[ 1 ][ 1 ] / away * 0.5 * fpScreen.w;
      float level = clamp( log2( ${f(info.pixels / 2)} / max( pixels / times, 0.5 ) ) + ${f(BOARD_LOOK.soft)}, 0.0, 4.0 );
      vSpEaten.y = radius;
      vFpCell = vec4( ( vec2( mod( cell, ${f(info.cells[0])} ), floor( cell / ${f(info.cells[0])} ) ) + 0.5 ) / vec2( ${f(info.cells[0])}, ${f(info.cells[1])} ), level, relief );
      vFpIn.x *= flip;
      mat3 lying = mat3( flip * right, up, face );
      vec3 sun = ( viewMatrix * vec4( waterSunDirection, 0.0 ) ).xyz * lying;
      vec3 sky = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz * lying;
      vec3 meanA = fpMeans[ 2 * int( cell ) ];
      vec3 meanB = fpMeans[ 2 * int( cell ) + 1 ];
      vFpSunA = pow( max( sun, 0.0 ), vec3( 1.5 ) );
      vFpSunB = pow( max( - sun, 0.0 ), vec3( 1.5 ) );
      float mean = dot( meanA, vFpSunA ) + dot( meanB, vFpSunB );
      vFpSunA /= mean;
      vFpSunB /= mean;
      vFpSkyA = 0.2 + 0.8 * pow( max( sky, 0.0 ), vec3( 1.5 ) );
      vFpSkyB = 0.2 + 0.8 * pow( max( - sky, 0.0 ), vec3( 1.5 ) );
      mean = dot( meanA, vFpSkyA ) + dot( meanB, vFpSkyB );
      vFpSkyA /= mean;
      vFpSkyB /= mean;
      // Mist has no light of its own: the mean everywhere.
      if ( mist ) { vFpSunA = vFpSkyA = vec3( 1.0, 0.0, 0.0 ); vFpSunB = vFpSkyB = vec3( 0.0 ); }
      mvPosition.xyz += radius * ( corner.x * out_ * right + corner.y / out_ * up );
      // Flat on the water, a little nearer to the eye than it, on the same line of sight: the two are never at odds.
      if ( lies ) mvPosition.xyz *= 1.0 - min( 0.2, ( ${f(BOARD_LOOK.lies.near)} + 0.004 * away ) / max( 0.1, away ) );
      vFpLight = vec3( light, mvPosition.z );
      vFpDepth = vec2( projectionMatrix[ 2 ][ 2 ], projectionMatrix[ 3 ][ 2 ] );
      gl_Position = projectionMatrix * mvPosition;
    }
  }
}
`;

export class BoardPieces {
  readonly mesh: Mesh<InstancedBufferGeometry, MeshStandardMaterial>;
  private readonly inputs = { splashLag: { value: 0 }, splashPace: { value: [0, 0, 0] } };

  /** `water`: the water's own uniforms; `sky`: its material, whose sky lights the foam. */
  constructor(private readonly asset: PiecesAsset, water: Record<string, { value: unknown }>, private readonly board: FoamBoard, private readonly sky?: FoamSky) {
    const { info } = asset;
    const geometry = new InstancedBufferGeometry();
    geometry.setIndex(new Uint16BufferAttribute(Array.from({ length: BATCH }, (_, n) => [0, 1, 2, 0, 2, 3].map((k) => 4 * n + k)).flat(), 1));
    geometry.instanceCount = 0;
    const screen = new Vector4(0, 0, 1280, 720);
    const material = new MeshStandardMaterial({
      color: '#ffffff', roughness: 1, metalness: 0, transparent: true, depthWrite: false, side: DoubleSide,
      blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, water, board.uniforms, this.inputs, { fpSheetA: { value: asset.a }, fpSheetB: { value: asset.b }, fpScreen: { value: screen } });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${pars(info)}`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <begin_vertex>', 'vec3 transformed = vec3( 0.0 );')
        .replace('#include <project_vertex>', project(info));
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${pieceFragmentPars}\n${pixelPars}`)
        .replace('#include <color_fragment>', color(info))
        .replace(/#include <lights_(physical_fragment|fragment_begin|fragment_maps|fragment_end)>/g, '')
        .replace('#include <opaque_fragment>', pieceLight(ALONE));
      const haze = hazeLandRoute('front', 'rich');
      if (haze) {
        Object.assign(shader.uniforms, horizonHazeUniforms);
        withHazeLand(shader, { route: haze, pixelToward: VIEW_TOWARD });
      }
    };
    keepCompiledUniforms(material);
    material.customProgramCacheKey = () => `breakline-board-splash${hazeLandKey(hazeLandRoute('front', 'rich'))}`;
    onHazeLandChange(() => { material.needsUpdate = true; });
    this.mesh = new Mesh(geometry, material);
    this.mesh.onBeforeRender = (renderer: WebGLRenderer) => { renderer.getCurrentViewport(screen); };
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 0.5;
    this.mesh.name = 'board-splash';
    this.mesh.visible = false;
  }

  /**
   * Draw the pieces as the last step left them, `lag` s after it (under 0: before it), where the drawn board is; `pace` its velocity, m/s.
   * Once a picture; `shown` false: nothing.
   */
  follow(lag: number, pace: { x: number; y: number; z: number }, shown = true): void {
    const { mesh, board, sky } = this;
    mesh.visible = shown && !board.idle;
    mesh.geometry.instanceCount = mesh.visible ? Math.ceil(board.places.used / BATCH) : 0;
    if (!mesh.visible) return;
    this.inputs.splashLag.value = Math.max(-0.1, Math.min(0.1, lag));
    this.inputs.splashPace.value = [pace.x, pace.y, pace.z];
    if (!sky) return;
    const { material } = mesh;
    material.envMap = sky.envMap;
    material.envMapIntensity = sky.envMapIntensity;
    material.envMapRotation.copy(sky.envMapRotation);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    void this.asset;
  }
}
