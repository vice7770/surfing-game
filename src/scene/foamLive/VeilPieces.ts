import { CustomBlending, DataTexture, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, RepeatWrapping, RGFormat, SrcAlphaFactor, type Texture, Uint16BufferAttribute, UnsignedByteType, Vector2, ZeroFactor } from 'three';
import type { SnapFoam } from '../../wave/snapFoam';
import { SplashVeil, VEIL_STRIDE } from '../../wave/splashVeil';
import { waterHeightPars } from '../WaterSurface';
import { hourFoamSky, hourFoamSun } from '../water/hourTints';
import { keepCompiledUniforms } from '../water/keptUniforms';
import { steepLook, steepProgramKey } from '../water/steepGlsl';
import type { FoamBoard } from './foamBoard';
import { type FoamSky, pieceFragmentPars, pieceLight, PIECES_LOOK } from './FoamPieces';
import { FOAM_STEP } from './foamState';
import { PIECE_KIND, kindCells, type PiecesAsset } from './piecesAsset';
import { seededRandom } from '../../wave/random';
import { withSteepHeights } from './steepHeights';

/**
 * Draws the veil after a sharp turn's wall of water (`?splashVeil=torn`; `SplashVeil`, `src/wave/splashVeil.ts`): a few dozen wide, thin pieces over each other, each torn by the breaking wave's own
 * sheet of forms, so that the sea shows through in holes and strings from the start. Lit by the foam's own light.
 *
 * Where a piece is follows from its birth and its age alone (`flies`), so nothing is kept on the card and the same moment always gives the same picture. A mesh and a program of its own: what
 * the other pieces are drawn with is as it was, to the letter. It has no haze of the distance: it is never further off than the surfer is.
 */
export const VEIL_LOOK = {
  /** Torn off the wall it flies on with what it had, and the air stops it in so many s; it sinks at so many m/s: drops of 0.2 mm. */
  stops: 0.18,
  sinks: 0.65,
  /** A piece begins at this share of its width and opens within so many s. */
  from: 0.35,
  within: 0.3,
  /** It is so much longer than wide along its throw, first and last. */
  long: [1.9, 1.25] as const,
  /** It covers so much in its middle: it comes between the first two ages, s, for before that the wall itself is there; and over the last share of its life it goes. */
  cover: 0.25,
  comes: [0.08, 0.6] as const,
  goes: 0.55,
  /** How much of its area is eaten away when it comes and when it goes; and how soft the edge of a hole is. */
  eaten: [-0.6, 0.1] as const,
  soft: 0.6,
  /** A piece's rim is eaten so much further than its middle, and so much further one that left at the edge of the thrown water: in the middle it is one haze, and it is torn from its sides and its top inward, where it is also so much thinner. */
  rim: 0.15,
  edge: 0.5,
  thins: 0.65,
  /** The tile that tears it (`veilTile`) is so wide across the throw and so long along it, m, and its threads so many times finer. A piece has its holes up to so far beside the next one's, m; the threads are the same for all, or they wipe each other out. */
  tile: [1.2, 1.8] as const,
  finer: 1.3,
  /** So many small forms make the threads, each so much of the tile wide. */
  woven: [2000, [0.05, 0.11]] as const,
  apart: 0.3,
  /** So much of it stands in its threads and drops, first and last: water in the air falls apart into them. */
  threads: [0.35, 0.75] as const,
  /** Thin over the water: it ends within so many m of it. */
  foot: 0.35,
  /** Near the lens it is gone, from the first to the second, m. */
  near: [1.2, 3] as const,
  /** Before the surfer it keeps so little, from so far beside their line on, m. */
  surfer: { keeps: 0.2, beside: [0.25, 0.8] as const },
  /** Its light: so much of the sun's, seen away from it and toward it (fine drops send it on, hardly back), and of the sky's; so far to white, for light goes from drop to drop in it; the thin parts so much darker; and what the sun behind it sends through, over the big foam's. */
  sun: [0.35, 1.05] as const,
  sky: 1,
  white: 0.4,
  thin: 0.12,
  glow: 0.3,
} as const;

const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);
/** Lines to each side of a piece's grid: its foot and its nearness to the surfer are worked out there. */
const GRID = 5;
const GRAVITY = 9.81;

const vertexPars = (L = VEIL_LOOK) => /* glsl */ `
attribute vec4 veilFrom;
attribute vec4 veilGoes;
attribute vec4 veilOwn;
attribute vec4 veilWide;
attribute vec4 veilThrow;
attribute vec4 veilSweep;
uniform float veilNow;
uniform vec2 veilWind;
uniform vec4 foamBody[ 4 ];
uniform vec3 waterSunDirection;
${waterHeightPars}
varying vec2 vFpIn;
varying vec3 vFpLight;
varying float vFpThrough;
varying float vVeilCover;
varying vec2 vVeilAt;
flat varying vec2 vVeilBeside;
flat varying vec2 vVeil;
/** Where it is after so many s: with the water it left with, as that flies (\`SnapSheet.place\`), and from \`veilGoes.w\` on by itself. */
vec3 veilFlies( float age ) {
  float with_ = min( age, veilGoes.w ), alone = age - with_, slows = max( 0.05, veilWide.z ), keeps = exp( - with_ / slows );
  vec3 ends = vec3( veilWind.x, ${f(-GRAVITY)} * slows, veilWind.y ), v = ends + ( veilGoes.xyz - ends ) * keeps;
  vec3 at = veilFrom.xyz + ends * with_ + ( veilGoes.xyz - ends ) * slows * ( 1.0 - keeps );
  vec3 drifts = vec3( veilWind.x + veilOwn.x, ${f(-L.sinks)}, veilWind.y + veilOwn.y );
  return at + drifts * alone + ( v - drifts ) * ${f(L.stops)} * ( 1.0 - exp( - alone / ${f(L.stops)} ) );
}
`;

const project = (L = VEIL_LOOK) => /* glsl */ `
vec4 mvPosition = vec4( 0.0, 0.0, 0.0, 1.0 );
gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
float age = veilNow - veilFrom.w, lived = age / max( 0.1, veilWide.y ), own = veilOwn.z;
if ( age >= 0.0 && lived < 1.0 ) {
  vec3 at = veilFlies( age );
  mvPosition = viewMatrix * vec4( at, 1.0 );
  float away = - mvPosition.z;
  float strong = ${f(L.cover)} * ( 1.0 - ${f(L.thins)} * veilWide.w ) * veilOwn.w * smoothstep( ${f(L.comes[0])}, ${f(L.comes[1])}, age ) * ( 1.0 - smoothstep( ${f(1 - L.goes)}, 1.0, lived ) );
  if ( strong > 0.004 && away > ${f(L.near[0])} ) {
    float open_ = 1.0 - exp( - age / ${f(L.within)} ), radius = veilWide.x * mix( ${f(L.from)}, 1.0, open_ ), out_ = sqrt( mix( ${f(L.long[0])}, ${f(L.long[1])}, open_ ) );
    // It lies along what threw it, and turns a little as it hangs.
    vec2 way = ( viewMatrix * vec4( veilGoes.xyz - vec3( veilOwn.x, 0.0, veilOwn.y ), 0.0 ) ).xy;
    float leans = ( length( way ) > 0.05 ? atan( way.y, way.x ) : 1.5708 ) + 0.5 * ( fract( own * 83.0 ) - 0.5 ) * ( 1.0 + age );
    vec2 along = vec2( cos( leans ), sin( leans ) );
    vFpIn = position.xy;
    vec2 off = radius * ( position.x * out_ * along + position.y / out_ * vec2( - along.y, along.x ) );
    vec3 world = at + ( vec4( off, 0.0, 0.0 ) * viewMatrix ).xyz;
    float sea = waterHeightAt( world.xz );
    vVeilCover = strong * smoothstep( 0.0, ${f(L.foot)}, world.y - sea ) * smoothstep( ${f(L.near[0])}, ${f(L.near[1])}, away );
    // The surfer is never behind it: what the eye sees before their line gives way.
    if ( foamBody[ 0 ].w > 0.0 ) {
      vec3 ray = normalize( world - cameraPosition ), a = foamBody[ 0 ].xyz - world, b = foamBody[ 1 ].xyz - world;
      vec3 flatA = a - ray * dot( a, ray ), line = b - ray * dot( b, ray ) - flatA;
      float t = clamp( - dot( flatA, line ) / max( 1e-5, dot( line, line ) ), 0.0, 1.0 );
      float covers = smoothstep( -0.5, 0.1, dot( mix( a, b, t ), ray ) ) * ( 1.0 - smoothstep( ${f(L.surfer.beside[0])}, ${f(L.surfer.beside[1])}, length( flatA + line * t ) ) );
      vVeilCover *= mix( 1.0, ${f(L.surfer.keeps)}, covers );
    }
    // What tears it is one pattern for the whole throw, which stands in the air it is in and sinks and drifts with it: where pieces lie over each other the holes stay open.
    float since = veilNow - veilThrow.w;
    vec3 stands = world - veilThrow.xyz - vec3( veilWind.x + veilOwn.x, ${f(-L.sinks)}, veilWind.y + veilOwn.y ) * since;
    vec2 seen = ( viewMatrix * vec4( stands, 0.0 ) ).xy, sweep = ( viewMatrix * vec4( veilSweep.xyz - vec3( veilOwn.x, 0.0, veilOwn.y ), 0.0 ) ).xy;
    // It lies along the throw as that is seen, so its strings and gaps run the way the water went; upright, they stood as single puffs.
    sweep = normalize( sweep + vec2( 0.0, 0.5 ) );
    vVeilAt = vec2( dot( seen, vec2( sweep.y, - sweep.x ) ), dot( seen, sweep ) );
    vVeilBeside = ${f(L.apart)} * vec2( fract( own * 57.0 ), fract( own * 29.0 ) );
    vVeil = vec2( mix( ${f(L.eaten[0])}, ${f(L.eaten[1])}, lived ) + ${f(L.edge)} * veilWide.w, mix( ${f(L.threads[0])}, ${f(L.threads[1])}, lived ) );
    vec3 eye = normalize( at - cameraPosition );
    float ahead = dot( eye, waterSunDirection );
    float glow = max( 0.0, ${f(+(1 - PIECES_LOOK.through.ahead ** 2).toFixed(4))} / pow( ${f(+(1 + PIECES_LOOK.through.ahead ** 2).toFixed(4))} - ${f(2 * PIECES_LOOK.through.ahead)} * ahead, 1.5 ) - 1.0 );
    vFpThrough = ${f(+(L.glow * PIECES_LOOK.through.most).toFixed(4))} * glow / ( 1.0 + glow );
    mvPosition.xy += off;
    vFpLight = vec3( mix( ${f(L.sun[0])}, ${f(L.sun[1])}, smoothstep( -0.6, 0.8, ahead ) ), ${f(L.sky)}, mvPosition.z );
    gl_Position = projectionMatrix * mvPosition;
  }
}
`;

/** Its pixels: two of the sheet's forms, one wide and one fine, eat into a round that has no edge; nothing of the rest of the program is needed (`BoardPieces` ends its soft ones the same way). */
const color = (L = VEIL_LOOK) => /* glsl */ `
float veilFar = dot( vFpIn, vFpIn );
if ( veilFar >= 1.0 || vVeilCover < 0.002 ) discard;
float veilWhole = 1.0 - veilFar, veilHoles = texture2D( veilTile, ( vVeilAt + vVeilBeside ) * vec2( ${f(+(1 / L.tile[0]).toFixed(4))}, ${f(+(1 / L.tile[1]).toFixed(4))} ) ).r;
float veilThread = texture2D( veilTile, vVeilAt * vec2( ${f(+(L.finer / L.tile[0]).toFixed(4))}, ${f(+(L.finer / L.tile[1]).toFixed(4))} ) + 0.37 ).g;
float veilEaten = vVeil.x + ${f(L.rim)} * veilFar, veilStands = smoothstep( veilEaten, veilEaten + ${f(L.soft)}, veilHoles );
float fpCover = vVeilCover * veilStands * smoothstep( 0.0, 0.7, veilWhole ) * mix( 1.0, 3.0 * veilThread * veilThread, vVeil.y );
if ( fpCover < 0.002 ) discard;
vec4 fpA = vec4( 1.0 ), fpB = vec4( 0.0 );
const vec3 vFpSunA = vec3( 1.0, 0.0, 0.0 ), vFpSunB = vec3( 0.0 ), vFpSkyA = vec3( 1.0, 0.0, 0.0 ), vFpSkyB = vec3( 0.0 );
diffuseColor = vec4( vec3( ( 1.0 - ${f(L.thin)} * ( 1.0 - veilStands ) ) * max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) ) ), fpCover );
`;

const TILE = 512;
/** `field` in its order: the least 0, the most 1 and each value as often as any other, so that what is under a share of it is that share of its area. Counted in bins: a sort of a whole tile would hold the page up. */
export function evenly(field: Float32Array, bins = 4096): Float32Array {
  let least = Infinity, most = -Infinity;
  for (const v of field) { least = Math.min(least, v); most = Math.max(most, v); }
  const counts = new Float64Array(bins), bin = (v: number) => Math.min(bins - 1, Math.floor(((v - least) / Math.max(1e-9, most - least)) * bins)), out = new Float32Array(field.length);
  for (const v of field) counts[bin(v)] += 1;
  // Each bin to the middle of the places it takes.
  for (let k = 0, under = 0; k < bins; k += 1) { const own = counts[k]; counts[k] = (under + 0.5 * own) / field.length; under += own; }
  for (let k = 0; k < field.length; k += 1) out[k] = counts[bin(field[k])];
  return out;
}
/** `field`, a tile `side` wide, blurred over `reach` places to each side; it joins its own ends. */
export function blurred(field: Float32Array, side: number, reach: number): Float32Array {
  let from = field;
  for (const [along, across] of [[1, side], [side, 1]]) {
    const out = new Float32Array(field.length);
    for (let row = 0; row < side; row += 1) {
      const at = (k: number) => from[row * across + (((k % side) + side) % side) * along];
      let sum = 0;
      for (let k = -reach; k <= reach; k += 1) sum += at(k);
      for (let k = 0; k < side; k += 1) { out[row * across + k * along] = sum / (2 * reach + 1); sum += at(k + reach + 1) - at(k - reach); }
    }
    from = out;
  }
  return from;
}
/** What tears the veil: the breaking wave's own torn forms and nets (`pieces-a.png`), thrown over each other on a tile that joins its own ends. Red its soft holes, from few and wide ones; green its threads, from many small ones on the same tile: a small tile over and over showed as a pattern. Both `evenly`. */
function veilTile({ info, a }: PiecesAsset): Texture {
  const canvas = typeof document === 'undefined' ? undefined : document.createElement('canvas'), random = seededRandom(7, 0x7e11);
  if (canvas) canvas.width = canvas.height = TILE;
  const pen = canvas?.getContext('2d', { willReadFrequently: true });
  /** `many` forms, each `least` to `most` of the tile wide. */
  const woven = (many: number, least: number, most: number): Float32Array => {
    const field = new Float32Array(TILE * TILE);
    if (!pen) return field;
    const { from, count, ages } = kindCells(info, PIECE_KIND.clump), { pixels, cells: [columns] } = info;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, TILE, TILE);
    for (let n = 0; n < many; n += 1) {
      const cell = from + Math.floor(random() * count) + (n % 3 === 0 ? 1 : ages - 1) * columns, x = random() * TILE, y = random() * TILE, turn = 2 * Math.PI * random(), wide = TILE * (least + (most - least) * random());
      pen.globalAlpha = 0.45 + 0.4 * random();
      for (const dx of [-TILE, 0, TILE]) for (const dy of [-TILE, 0, TILE]) {
        if (Math.abs(x + dx - TILE / 2) > TILE / 2 + wide || Math.abs(y + dy - TILE / 2) > TILE / 2 + wide) continue;
        pen.setTransform(Math.cos(turn), Math.sin(turn), -Math.sin(turn), Math.cos(turn), x + dx, y + dy);
        pen.drawImage(a.image as CanvasImageSource, (cell % columns) * pixels, Math.floor(cell / columns) * pixels, pixels, pixels, -wide / 2, -wide / 2, wide, wide);
      }
    }
    const { data } = pen.getImageData(0, 0, TILE, TILE);
    for (let k = 0; k < field.length; k += 1) field[k] = Math.max(0, data[4 * k + 3] - 12);
    return field;
  };
  const soft = (field: Float32Array, reach: number) => blurred(blurred(field, TILE, reach), TILE, reach), fine = woven(VEIL_LOOK.woven[0], ...VEIL_LOOK.woven[1]), finer = soft(fine, 5), out = new Uint8Array(2 * fine.length);
  // The threads take a little of their own softened field, or in the gaps the last trace of a drawn cell's straight edge would be put in order too, and show.
  const holes = evenly(soft(woven(170, 0.15, 0.33), 8)), threads = evenly(fine.map((v, k) => v + 0.5 * finer[k]));
  for (let k = 0; k < fine.length; k += 1) { out[2 * k] = Math.round(255 * holes[k]); out[2 * k + 1] = Math.round(255 * threads[k]); }
  const tile = new DataTexture(out, TILE, TILE, RGFormat, UnsignedByteType, undefined, RepeatWrapping, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter);
  tile.generateMipmaps = true;
  tile.needsUpdate = true;
  return tile;
}

/** Light that has gone from drop to drop comes out whiter than it went in. */
const whitened = (L = VEIL_LOOK) => `outgoingLight = mix( outgoingLight, vec3( dot( outgoingLight, vec3( 0.2126, 0.7152, 0.0722 ) ) ), ${f(L.white)} );\n#include <opaque_fragment>`;

export class VeilPieces {
  readonly veil = new SplashVeil();
  readonly mesh: Mesh<InstancedBufferGeometry, MeshStandardMaterial>;
  private readonly inputs = { veilNow: { value: 0 }, veilWind: { value: new Vector2() } };
  private readonly rows: InstancedInterleavedBuffer;
  private readonly tile: Texture;
  private sent = -1;

  /** `water`: the water's own uniforms; `sky`: its material, whose sky lights the foam; `wall`: the wall it leaves with. */
  constructor(asset: PiecesAsset, water: Record<string, { value: unknown }>, board: FoamBoard, private readonly wall: SnapFoam, private readonly wind: Vector2, private readonly sky?: FoamSky) {
    const geometry = new InstancedBufferGeometry(), corners: number[] = [], joins: number[] = [];
    for (let j = 0; j < GRID; j += 1) for (let i = 0; i < GRID; i += 1) {
      corners.push((2 * i) / (GRID - 1) - 1, (2 * j) / (GRID - 1) - 1, 0);
      if (i < GRID - 1 && j < GRID - 1) { const n = j * GRID + i; joins.push(n, n + 1, n + GRID + 1, n, n + GRID + 1, n + GRID); }
    }
    this.tile = veilTile(asset);
    geometry.setAttribute('position', new Float32BufferAttribute(corners, 3));
    geometry.setIndex(new Uint16BufferAttribute(joins, 1));
    this.rows = new InstancedInterleavedBuffer(this.veil.pieces, VEIL_STRIDE, 1).setUsage(DynamicDrawUsage);
    (['veilFrom', 'veilGoes', 'veilOwn', 'veilWide', 'veilThrow', 'veilSweep'] as const).forEach((name, n) => geometry.setAttribute(name, new InterleavedBufferAttribute(this.rows, 4, 4 * n)));
    geometry.instanceCount = 0;
    const material = new MeshStandardMaterial({
      color: '#ffffff', roughness: 1, metalness: 0, transparent: true, depthWrite: false, side: DoubleSide,
      blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, water, hourFoamSun(water), this.inputs, { foamBody: { value: board.body }, veilTile: { value: this.tile } });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', () => `#include <common>\n${vertexPars()}`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <begin_vertex>', 'vec3 transformed = vec3( 0.0 );')
        .replace('#include <project_vertex>', () => project());
      if (steepLook.on && water.steepHead) shader.vertexShader = withSteepHeights(shader.vertexShader);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', () => `#include <common>\n${pieceFragmentPars.replace(/flat varying [^;]*;\n/g, '')}uniform sampler2D veilTile;\nvarying float vVeilCover;\nvarying vec2 vVeilAt;\nflat varying vec2 vVeilBeside;\nflat varying vec2 vVeil;`)
        .replace('#include <color_fragment>', () => color())
        .replace(/#include <lights_(physical_fragment|fragment_begin|fragment_maps|fragment_end)>/g, '')
        .replace('#include <opaque_fragment>', () => pieceLight(PIECES_LOOK).replace('#include <opaque_fragment>', () => whitened()));
    };
    keepCompiledUniforms(material);
    material.customProgramCacheKey = () => `breakline-splash-veil${steepProgramKey()}`;
    this.mesh = new Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    // Over the drops, which are drawn after the water.
    this.mesh.renderOrder = 0.55;
    this.mesh.name = 'splash-veil';
    this.mesh.visible = false;
  }

  /** The veil at the sea's `time`, drawn `lag` s after it, with what the ride's steps `splash`, `count` of them, have thrown; once a picture. `prepare`: also with nobody there, so that its program is compiled. */
  follow(time: number, lag: number, splash?: ArrayLike<number>, count = 0, prepare = false): void {
    const { veil, mesh, inputs, rows } = this;
    veil.take(splash, count, this.wall.sheet, time, FOAM_STEP);
    mesh.visible = prepare || veil.used > 0;
    mesh.geometry.instanceCount = mesh.visible ? Math.max(1, veil.used) : 0;
    if (!mesh.visible) return;
    if (this.sent !== veil.version) { rows.needsUpdate = true; this.sent = veil.version; }
    inputs.veilNow.value = time + Math.max(-0.1, Math.min(0.1, lag));
    inputs.veilWind.value.copy(this.wind);
    this.takeSky();
  }

  /** The water's sky, as it is now; its kind is part of the program. */
  takeSky(): void {
    const { sky, mesh: { material } } = this;
    if (!sky) return;
    material.envMap = sky.envMap;
    material.envMapIntensity = hourFoamSky(sky.envMapIntensity);
    material.envMapRotation.copy(sky.envMapRotation);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.tile.dispose();
  }
}
