import {
  Matrix4, Quaternion, Vector3, Vector4,
  type Material, type Object3D, type SkinnedMesh, type WebGLProgramParametersWithUniforms, type WebGLRenderer,
} from 'three';
import { devParam, DEV_TOOLS } from '../../devTools';
import { BONES } from '../rig/humanoidBones';
import { riderLight } from './riderLight';
import { LUMP_CELLS, SLOPE_RANGE, waterLumps } from './waterLumps';

/**
 * The surface of the wetsuit (`?suitSurface=wet`, off by default; made for `?riderLight=sea`). A suit is a sheet of rubber foam with a knit glued on:
 *
 * - **The wet knit.** Water stands in the knit in patches of centimetres, and there its film is smooth; between them the ribs break through and scatter the
 *   light wide. So the shine is a broad, mottled band and no knife. Water runs down: chest and shoulders lie bare first, legs and lower arms last.
 * - **Streams.** The water on it is not flat: it runs along the limbs, on skin too. Mostly level, with a few steep edges, so single places glint in the sun as the sea's slopes do.
 * - **Folds** where a bent joint squeezes the sheet along the limb. A stiff sheet on a soft bed wrinkles at 2 pi h (E_sheet / 3 E_bed)^(1/3) (Cerda & Mahadevan 2003,
 *   "Geometry and Physics of Wrinkling"): 3 mm of neoprene over skin and fat give 2.8 to 3.6 cm. They take up the squeeze e with a height of at most spacing/pi sqrt(e).
 *   Their places are fixed on the suit in the rest pose; only their height follows the bend, so nothing swims.
 * - **Seams**: the panels' glued lines, 7 mm wide and a millimetre high.
 *
 * Only the shading changes: the normal, the film's roughness and how much of the suit it covers. No geometry, no light.
 */
export const suitSurface: { on: boolean; version: string } = { on: false, version: '' };
const listeners = new Set<() => void>();

/** `?suitSurface=wet`; anything else: off. */
export function suitSurfaceSwitch(search?: string): boolean {
  return devParam('suitSurface', search)?.trim().toLowerCase() === 'wet';
}

/** The switch as a sea's config spreads it: absent when off. */
export function suitSurfaceConfig(search?: string): { suitSurface?: 'wet' } {
  return suitSurfaceSwitch(search) ? { suitSurface: 'wet' } : {};
}

/** The switch as a sea's config says (absent: off; a room's is). */
export function applySuitSurfaceConfig(config: { suitSurface?: 'wet' } | undefined): void {
  setSuitSurface(config?.suitSurface === 'wet');
}

export function setSuitSurface(on: boolean, version = suitSurface.version): void {
  if (on === suitSurface.on && version === suitSurface.version) return;
  Object.assign(suitSurface, { on, version });
  for (const listener of listeners) listener();
}

/** Ridge to ridge over a joint, mm. */
export const FOLD_SPACING = 33;
/** The neoprene gives way by this much before it folds; above it a part of the squeeze goes into folds, up to the last. */
export const FOLD_FROM = 0.05, FOLD_SHARE = 0.55, FOLD_MOST = 0.32;

/** Where a suit folds: between which bones, along which, how thick the limb is there and how far along it the squeeze reaches, mm; which way the limb is bent most (`down`, else forward or back);
 * and for the trunk, which bends over three bones, how far up from the first of them its folds have their middle. */
interface Joint { from: string; to: string; end: string; thick: number; reach: number; most?: number; inner?: 'down'; up?: number }
const pair = (make: (side: 'left' | 'right') => Joint): Joint[] => [make('left'), make('right')];
const JOINTS: readonly Joint[] = [
  ...pair((side) => ({ from: BONES.arm[side], to: BONES.foreArm[side], end: BONES.hand[side], thick: 46, reach: 78 })),
  ...pair((side) => ({ from: BONES.upLeg[side], to: BONES.leg[side], end: BONES.foot[side], thick: 62, reach: 95 })),
  ...pair((side) => ({ from: BONES.hips, to: BONES.upLeg[side], end: BONES.leg[side], thick: 88, reach: 150 })),
  ...pair((side) => ({ from: BONES.shoulder[side], to: BONES.arm[side], end: BONES.foreArm[side], thick: 62, reach: 80, inner: 'down' as const })),
  { from: BONES.spine[0], to: BONES.spine[2], end: BONES.neck, thick: 128, reach: 150, most: 0.16, up: 0.35 },
];
/** The joints, and last the trunk's twist. */
export const FOLDS = JOINTS.length + 1;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const turn = new Quaternion(), along = new Vector3(), bent = new Vector3(), side = new Vector3();
/** How a joint turned its limb: the limb at rest, and as its own bone has it; the bones from the one before the joint to the limb's. */
interface Turned { joint: Joint; chain: Object3D[]; back: Quaternion; own: Vector3; axis: Vector3 }

/** One surfer's folds: where they are on the suit, and how much each joint squeezes it now. */
export class SuitFolds {
  readonly uniforms = {
    /** The joint, mm from the eyes' middle in the rest pose; how far along the limb the squeeze reaches, mm. */
    suitJoint: { value: Array.from({ length: FOLDS }, () => new Vector4(0, 0, 0, 1)) },
    /** Along the limb; how thick it is there, mm. */
    suitLimb: { value: Array.from({ length: FOLDS }, () => new Vector4(0, 1, 0, 1)) },
    /** Toward the side that is squeezed; how much of the suit's length there goes into folds. */
    suitBend: { value: Array.from({ length: FOLDS }, () => new Vector4(1, 0, 0, 0)) },
    /** Round the limb, a way that never changes: the folds' own places are counted from it, only their height asks for the bend. */
    suitRound: { value: Array.from({ length: FOLDS }, () => new Vector3(1, 0, 0)) },
    /** Water runs down: the shoulders' and the hips' height, the shoulder's and the elbow's distance from the middle, mm. */
    suitDrain: { value: new Vector4(-250, -700, 180, 430) },
    /** Where water stands (`waterLumps`). */
    suitKnit: { value: null as unknown },
  };
  private readonly joints: Turned[];
  private pose = NaN;
  /** The trunk's own twist: the way forward as the last bone of the spine has it. */
  private readonly forward = new Vector3();

  constructor(body: SkinnedMesh, eyes: Vector3) {
    const { bones, boneInverses } = body.skeleton, bind = body.bindMatrix.clone().invert();
    const rest = (name: string) => {
      const i = bones.findIndex((bone) => bone.name === name);
      if (i < 0) throw new Error(`the suit's folds need the bone ${name}`);
      const at = new Matrix4().copy(boneInverses[i]).invert().premultiply(bind), place = new Vector3(), faces = new Quaternion();
      at.decompose(place, faces, side);
      return { bone: bones[i] as Object3D, place, faces };
    };
    const { suitJoint, suitLimb, suitBend, suitRound, suitDrain, suitKnit } = this.uniforms;
    this.joints = JOINTS.map((joint, i) => {
      const from = rest(joint.from), to = rest(joint.to), axis = rest(joint.end).place.sub(to.place).normalize(), chain: Object3D[] = [];
      for (let bone: Object3D | null = to.bone; bone && bone !== from.bone; bone = bone.parent) chain.unshift(bone);
      const at = from.place.clone().lerp(to.place, joint.up ?? 1).sub(eyes).multiplyScalar(1000);
      suitJoint.value[i].set(at.x, at.y, at.z, joint.reach);
      suitLimb.value[i].set(axis.x, axis.y, axis.z, joint.thick);
      suitRound.value[i].crossVectors(axis, side.set(0, joint.inner === 'down' ? -1 : 0, joint.inner === 'down' ? 0 : 1)).normalize();
      return { joint, chain, axis, back: from.faces, own: axis.clone().applyQuaternion(to.faces.clone().invert()) };
    });
    const trunk = JOINTS.length - 1, from = suitJoint.value[trunk];
    this.forward.set(0, 0, 1).applyQuaternion(rest(JOINTS[trunk].to).faces.invert());
    // The twist's folds lie over the back, across the way it is squeezed: half a right angle from the spine.
    suitJoint.value[FOLDS - 1].set(from.x, from.y, from.z, TWIST.reach);
    suitBend.value[FOLDS - 1].set(0, 0, -1, 0);
    const far = (name: string) => rest(name).place.sub(eyes).multiplyScalar(1000), arm = far(BONES.arm.left);
    suitDrain.value.set(arm.y, far(BONES.hips).y, Math.abs(arm.x), Math.abs(far(BONES.foreArm.left).x));
    suitKnit.value = waterLumps();
  }

  /** As the body is drawn, whoever posed it: how much each joint is bent, and to which side. Nothing to do for a pose it has seen. */
  update(): void {
    let pose = 0;
    for (let i = 0; i < this.joints.length; i += 1) for (const { quaternion: q } of this.joints[i].chain) pose += (i + 1) * (q.x + 3 * q.y + 5 * q.z + 7 * q.w);
    if (pose === this.pose) return;
    this.pose = pose;
    const { suitBend, suitLimb } = this.uniforms;
    for (let i = 0; i < this.joints.length; i += 1) {
      const { joint, chain, back, own, axis } = this.joints[i];
      turn.copy(back);
      for (const bone of chain) turn.multiply(bone.quaternion);
      along.copy(own).applyQuaternion(turn);
      const straight = clamp(along.dot(axis), -1, 1);
      bent.copy(along).addScaledVector(axis, -straight);
      const length = bent.length();
      if (length > 1e-4) bent.divideScalar(length);
      // The inner side of a limb loses angle x thickness over the reach, most of it in the middle half.
      const goes = folded(Math.acos(straight) * joint.thick / (1.1 * joint.reach), joint.most);
      suitBend.value[i].set(bent.x, bent.y, bent.z, goes);
      if (i < this.joints.length - 1) continue;
      // The shoulders against the hips, about the spine: a sheet that is sheared by g is squeezed by half of it.
      bent.set(0, 0, 1).addScaledVector(axis, -axis.z);
      side.crossVectors(axis, bent);
      along.copy(this.forward).applyQuaternion(turn);
      const twist = Math.atan2(along.dot(side), along.dot(bent)), slant = Math.sign(twist) * Math.SQRT1_2;
      suitLimb.value[FOLDS - 1].set(slant, Math.SQRT1_2, 0, TWIST.thick);
      suitBend.value[FOLDS - 1].w = folded(Math.abs(twist) * TWIST.thick / (2 * 1.6 * TWIST.reach), TWIST.most);
    }
  }
}
/** The trunk's twist: as a joint of its own on the back, mm. */
const TWIST = { thick: 128, reach: 175, most: 0.12 };
/** How much of a squeeze goes into folds. */
export const folded = (squeeze: number, most = FOLD_MOST): number => clamp((squeeze - FOLD_FROM) * FOLD_SHARE, 0, most);

/** What the look is made of; numbers in the program's text. */
export const SUIT = {
  /** Roughness of the film where the water stands and where the ribs break through it. */
  film: 0.15, ribs: 0.32,
  /** Of the neoprene's own mirror (0.04), what the wet ribs keep, and what is left where the water stands (there are ribs in it too); its roughness; and what a knit of fibres that look every way sends back on all sides, without a colour. */
  bare: 0.9, under: 0.4, cloth: 0.5, fibre: 0.01,
  /** Share of the knit that is under a closed film: at the shoulders, and where the water runs to; how soft the patches' edges are. */
  high: 0.35, low: 0.72, soft: 0.5,
  /** Size of the patches' and the grain's picture on the suit, mm. */
  patch: 80, grain: 40,
  /** How deep the folds' shade is; how much the folds are shown; how high a seam stands, mm. */
  shade: 0.55, folds: 1, seam: 0.7,
  /** The water's own relief: its slope in the mean where it stands on the suit, on the bare ribs, and on skin; the roughness of the water itself there. */
  lumps: 0.16, thin: 0.11, skin: 0.14, water: 0.15,
  /** The streams' picture across them, mm, and how many times longer than wide they are. */
  stream: 56, long: 4,
  /** How many pixels wide a stream is at least: at a third of it the trunk blinks twice as much. */
  pixels: 10,
  /** How much rougher the film is from afar, and from which size of a pixel on the suit to which, mm: what is finer than a pixel belongs to the lobe, and a sharp one blinks. */
  far: 0.11, farFrom: 2.5, farTo: 5,
};
const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);

const pars = () => /* glsl */ `
uniform vec4 suitJoint[ ${FOLDS} ], suitLimb[ ${FOLDS} ], suitBend[ ${FOLDS} ], suitDrain;
uniform vec3 suitRound[ ${FOLDS} ];
uniform highp sampler3D suitKnit;
float suitShade = 1.0, suitClosed = 0.0, suitWet = 0.0, suitFar = 0.0;
vec3 suitLumps = vec3( 0.0 );
float suitHash( float a, float b ) { return fract( sin( a * 127.1 + b * 311.7 ) * 4375.85453 ); }
/** How tall a ridge stands at \`x\` round the limb, of the tallest: each has its own height and its own middle, and ends softly. */
float suitRidge( float ridge, float seed, float x ) { return mix( 0.2, 1.0, suitHash( ridge, seed ) ) * ( 1.0 - smoothstep( 0.45, 1.35, abs( x - 0.9 * ( suitHash( ridge + 31.0, seed ) - 0.5 ) ) ) ); }
/** The slope of the water's streams at \`p\`, \`way\` 1 across them and less along them; \`one\`: how fine they are, of the finest. */
vec3 suitStreams( vec3 p, vec3 pX, vec3 pY, vec3 way, float one ) {
  vec3 to = way * one / ${f(SUIT.stream)};
  return way * ( textureGrad( suitKnit, ( to * p ).zxy, 0.6 * ( to * pX ).zxy, 0.6 * ( to * pY ).zxy ).gbr - 0.498 );
}
/** The slope of the folds in the rest pose at \`p\` (mm from the eyes), and how deep in a valley it is. */
vec3 suitFolds( vec3 p, out float valley ) {
  vec3 slope = vec3( 0.0 );
  valley = 0.0;
  for ( int i = 0; i < ${FOLDS}; i ++ ) {
    vec4 bend = suitBend[ i ];
    if ( bend.w < 0.003 ) continue;
    vec3 axis = suitLimb[ i ].xyz, q = p - suitJoint[ i ].xyz;
    float s = dot( q, axis ), z = s / suitJoint[ i ].w, thick = suitLimb[ i ].w;
    vec3 off = q - s * axis;
    // Most on the inner side and at the joint, nothing on the outer side, on another limb or past the reach.
    float much = bend.w * smoothstep( -0.25, 0.7, dot( off, bend.xyz ) / thick ) * max( 0.0, 1.0 - z * z ) * ( 1.0 - smoothstep( 2.2, 3.4, dot( off, off ) / ( thick * thick ) ) );
    if ( much < 0.003 ) continue;
    vec3 round = suitRound[ i ];
    float x = dot( off, round ) / thick, seed = float( i );
    // They lie close at the inner side's middle and fan out round the limb, no two alike.
    float fan = ${f(FOLD_SPACING)} * ( 0.82 + 0.38 * x * x ), u = s / fan + 0.24 * sin( 2.3 * x + 1.7 * seed ) + 0.13 * sin( 5.3 * x + 4.1 * seed ) + 0.5;
    float ridge = floor( u ), t = 3.14159265 * ( u - ridge ), up = sin( t ), over = sqrt( up * up + 0.05 );
    float tall = sqrt( much ) * suitRidge( ridge, seed, x );
    slope += tall * ${f(FOLD_SPACING)} * ( up * cos( t ) / over ) * ( axis / fan + round / thick * ( 0.552 * cos( 2.3 * x + 1.7 * seed ) + 0.689 * cos( 5.3 * x + 4.1 * seed ) - s * ${f(0.76 * FOLD_SPACING)} * x / ( fan * fan ) ) );
    // The shade of a valley is that of the lower of its two sides, the same from both.
    if ( up < 0.6 ) valley = max( valley, min( tall, sqrt( much ) * suitRidge( ridge + ( t < 1.5 ? -1.0 : 1.0 ), seed, x ) ) * ( 1.0 - smoothstep( 0.0, 0.6, up ) ) );
  }
  return slope;
}
`;

const NORMAL = '#include <normal_fragment_begin>';
/** The relief of the folds and of the seams, before anything else leans the normal. Its slope along the screen is the height's change to the next pixel, by the chain rule: no steps of two pixels. */
const relief = () => /* glsl */ `${NORMAL}
// Taken before any branch: a derivative has none of its own inside one.
vec3 placeX = dFdx( vFace ), placeY = dFdy( vFace ), suitX = - dFdx( vViewPosition ), suitY = - dFdy( vViewPosition );
vec4 seamX = dFdx( vCoverage ), seamY = dFdy( vCoverage );
vec3 acrossX = cross( suitY, normal ), acrossY = cross( normal, suitX );
float turned = dot( suitX, acrossX );
turned = sign( turned ) / max( abs( turned ), 1e-10 );
if ( garmentA > 0.0 ) {
  float valley, near = 1.0 - smoothstep( 7.0, 13.0, max( length( placeX ), length( placeY ) ) );
  vec3 slope = ${f(SUIT.folds)} * near * suitFolds( vFace, valley );
  vec2 rise = 0.001 * vec2( dot( slope, placeX ), dot( slope, placeY ) );
  suitShade = 1.0 - ${f(SUIT.shade)} * near * min( 1.0, 1.6 * valley );
  // The panels' glued lines (computeOutfitCoverage): the edge of the yoke over chest and back and round the outside of the upper arm, that of the side panel, and one down the outside of the leg.
  bool left = vFace.x > 0.0;
  int leg = left ? 2 : 3, arm = left ? 6 : 7;
  vec3 lineX = vec3( seamX.zw, 0.0 ), lineY = vec3( seamY.zw, 0.0 ), line = vec3( vCoverage.zw, 1.0 ), axis = suitLimb[ arm ].xyz, from = vFace - suitJoint[ arm ].xyz;
  float side = left ? 1.0 : -1.0, pixel = 0.7 * length( vec2( length( placeX ), length( placeY ) ) );
  from -= dot( from, axis ) * axis;
  // The yoke's cut jumps where the trunk's rule ends and the arm's begins, behind the shoulder: no seam there. The panel has none in the yoke, and none is finer than a pixel.
  vec3 sewn = vec3( max( 1.0 - smoothstep( 0.5, 0.75, abs( vFace.x ) / suitDrain.z ), smoothstep( 0.1, 0.6, dot( from, vec3( side, 0.0, 0.0 ) - side * axis.x * axis ) / ( suitLimb[ arm ].w * length( axis.yz ) ) ) ), 1.0 - accent, 0.0 );
  from = vFace - suitJoint[ leg + 2 ].xyz;
  axis = suitLimb[ leg + 2 ].xyz;
  sewn.z = smoothstep( 40.0, 110.0, dot( from, axis ) );
  if ( sewn.z > 0.0 ) {
    if ( dot( vFace - suitJoint[ leg ].xyz, axis + suitLimb[ leg ].xyz ) > 0.0 ) { from = vFace - suitJoint[ leg ].xyz; axis = suitLimb[ leg ].xyz; }
    vec3 front = normalize( vec3( 0.0, - axis.z, axis.y ) );
    if ( from.x * side > 0.0 ) { line.z = 0.001 * dot( from, front ); lineX.z = 0.001 * dot( placeX, front ); lineY.z = 0.001 * dot( placeY, front ); }
  }
  sewn *= 1.0 - smoothstep( 2.5, 6.0, pixel );
  vec3 wide = max( vec3( 0.0012 ), 1.5 * ( abs( lineX ) + abs( lineY ) ) );
  from = abs( line ) - 0.0035;
  vec3 edge = ( 1.0 - smoothstep( 0.0, 1.0, abs( from ) / wide ) ) * ${f(+(0.001 * SUIT.seam).toFixed(5))} / wide * - sign( line ) * sewn;
  rise += vec2( dot( edge, lineX ), dot( edge, lineY ) );
  vec3 lean = garmentA * turned * ( rise.x * acrossX + rise.y * acrossY );
  // Where the skin's triangles are pushed together no fold is steeper than a sheet can stand.
  lean *= min( 1.0, 0.9 / max( length( lean ), 1e-4 ) );
  nonPerturbedNormal = normalize( nonPerturbedNormal - lean );
  normal = normalize( normal - lean );
  diffuseColor.rgb *= mix( 1.0, suitShade, garmentA );
}
#ifdef OCEAN_CONTACT
if ( wet > 0.0 ) {
  suitWet = garmentA * wet;
  suitFar = ${f(SUIT.far)} * smoothstep( ${f(SUIT.farFrom)}, ${f(SUIT.farTo)}, 1000.0 * length( suitX.xy ) );
  // How far down the water has run: over the trunk by its height, over an arm by the way along it; the legs are the lowest.
  float low = max( smoothstep( 0.0, 0.9, ( suitDrain.x - vFace.y ) / ( suitDrain.x - suitDrain.y ) ), smoothstep( mix( suitDrain.z, suitDrain.w, 0.25 ), suitDrain.w, abs( vFace.x ) ) );
  // Seen from afar the picture is its own mean, and so is this.
  float stood = textureGrad( suitKnit, vFace.zxy / ${f(SUIT.patch)}, placeX.zxy / ${f(SUIT.patch)}, placeY.zxy / ${f(SUIT.patch)} ).a;
  if ( garmentA > 0.0 ) {
    const mat3 aside = mat3( 0.8, -0.6, 0.0, 0.6, 0.8, 0.0, 0.0, 0.0, 1.0 ) * ${f(+(1 / SUIT.grain).toFixed(5))};
    float stands = 0.6 * stood + 0.4 * textureGrad( suitKnit, aside * vFace, aside * placeX, aside * placeY ).a;
    suitClosed = clamp( mix( ${f(SUIT.high)}, ${f(SUIT.low)}, low ) + ( stands - 0.5 ) * mix( 0.6, 1.0, low ) / ${f(SUIT.soft)}, 0.0, 1.0 ) * smoothstep( 0.35, 0.9, wet );
    diffuseColor.rgb += suitWet * suitShade * ${f(SUIT.fibre)} * mix( 0.6, 1.0, low ) * ( 1.0 - 0.3 * suitClosed );
  }
  // The water's own surface is not flat: it runs along a limb in streams. What of their slopes is wider than a pixel leans the film, and glints one by one as the sea does; the rest is in the lobe.
  // Drawn no finer than the pixels can show: from afar the same slopes stand in wider streams, so that some places shine whole and most not at all, instead of all a little
  // (as grids of glints follow the pixel, Deliot & Belcour 2023, "Real-Time Rendering of Glinty Appearances"). Their places stay on the suit; between two sizes one fades into the other.
  float leans = wet * mix( ${f(SUIT.skin)}, mix( ${f(SUIT.thin)}, ${f(SUIT.lumps)}, suitClosed ), garmentA ), onArm = smoothstep( 0.9, 1.15, abs( vFace.x ) / suitDrain.z );
  float size = max( 0.0, log2( ${f(SUIT.pixels)} * 1000.0 * length( suitX.xy ) / ${f(+(SUIT.stream / LUMP_CELLS * 5).toFixed(2))} ) ), next = fract( size ), one = exp2( - floor( size ) );
  vec3 slopes = vec3( 0.0 );
  for ( int k = 0; k < 2; k ++ ) {
    float share = k == 0 ? 1.0 - next : next;
    if ( share <= 0.0 ) continue;
    if ( onArm < 1.0 ) slopes += share * ( 1.0 - onArm ) * suitStreams( vFace, placeX, placeY, vec3( 1.0, ${f(1 / SUIT.long)}, 1.0 ), one );
    if ( onArm > 0.0 ) slopes += share * onArm * suitStreams( vFace, placeX, placeY, vec3( ${f(1 / SUIT.long)}, 1.0, 1.0 ), one );
    one *= 0.5;
  }
  slopes *= inversesqrt( next * next + ( 1.0 - next ) * ( 1.0 - next ) );
  slopes *= ${f(SLOPE_RANGE)};
  // Most of it lies nearly flat, and a stream's edge is steep: few places, far over.
  slopes *= leans * ( 0.25 + 0.36 * dot( slopes, slopes ) );
  suitLumps = turned * 0.001 * ( dot( slopes, placeX ) * acrossX + dot( slopes, placeY ) * acrossY );
  suitLumps *= min( 1.0, 0.7 / max( length( suitLumps ), 1e-4 ) );
}
#endif
`;

/** After the film of water has its numbers, whichever they are; the rebuilt surfers' line, which the light rewrites before this one. */
const AFTER = `if (uRashGuard) {
            material.clearcoat *= 1.0 - 0.59 * fabric;`;
const LIGHTS = '#include <lights_physical_fragment>';
const wetKnit = () => /* glsl */ `#ifdef OCEAN_CONTACT
            if ( suitWet > 0.0 ) {
              material.clearcoatRoughness = mix( material.clearcoatRoughness, mix( ${f(SUIT.ribs)}, ${f(SUIT.film)}, suitClosed ) + suitFar, suitWet );
              material.clearcoat *= mix( 1.0, suitShade, garmentA );
              material.roughness = mix( material.roughness, ${f(SUIT.cloth)}, suitWet );
              float keeps = mix( ${f(SUIT.bare)}, ${f(SUIT.under)}, suitClosed ) * suitShade;
              material.specularColor = mix( material.specularColor, suitMirror[ 0 ] * keeps, suitWet );
              material.specularColorBlended = mix( material.specularColorBlended, suitMirror[ 1 ] * keeps, suitWet );
              material.specularF90 = mix( material.specularF90, keeps, suitWet );${riderLight.on ? '\n              rlFilm = 1.0;' : ''}
            }
            if ( wet > 0.0 ) {
              material.clearcoatRoughness = mix( material.clearcoatRoughness, min( material.clearcoatRoughness, ${f(SUIT.water)} + suitFar ), wet * ( 1.0 - fabric ) );
              clearcoatNormal = normalize( clearcoatNormal - suitLumps );
            }
          #endif
          ${AFTER}`;

function dressed(shader: WebGLProgramParametersWithUniforms, folds: SuitFolds): void {
  let { fragmentShader } = shader;
  if (![NORMAL, AFTER, LIGHTS].every((line) => fragmentShader.includes(line))) return;
  fragmentShader = fragmentShader.replace('#include <map_pars_fragment>', () => `#include <map_pars_fragment>\n${pars()}`).replace(NORMAL, relief).replace(AFTER, wetKnit)
    .replace(LIGHTS, () => `${LIGHTS}\nvec3 suitMirror[ 2 ];\nsuitMirror[ 0 ] = material.specularColor;\nsuitMirror[ 1 ] = material.specularColorBlended;`);
  shader.fragmentShader = fragmentShader;
  Object.assign(shader.uniforms, folds.uniforms);
}

/** A dressed body with the suit's own surface while the switch is on; off, its program and key are what they were, to the letter. Before `riderLit`. */
export function suited(body: SkinnedMesh, folds: SuitFolds): void {
  const material = body.material as Material;
  body.onBeforeRender = () => { if (suitSurface.on) folds.update(); };
  const before = material.onBeforeCompile, key = material.customProgramCacheKey;
  material.onBeforeCompile = function suitedCompile(this: Material, shader: WebGLProgramParametersWithUniforms, renderer: WebGLRenderer) {
    before.call(this, shader, renderer);
    if (suitSurface.on) dressed(shader, folds);
  };
  material.customProgramCacheKey = function suitedKey(this: Material) {
    return `${key.call(this)}${suitSurface.on ? `-suitSurface${suitSurface.version}` : ''}`;
  };
  // Held weakly: a body swapped for another is let go without being disposed.
  const held = new WeakRef(material);
  const listener = () => {
    const live = held.deref();
    if (live) live.needsUpdate = true;
    else listeners.delete(listener);
  };
  listeners.add(listener);
}

if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { setSuitSurface, suitLook: SUIT });
