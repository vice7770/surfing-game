import {
  Matrix4, Quaternion, Vector3, Vector4,
  type Material, type Object3D, type SkinnedMesh, type WebGLProgramParametersWithUniforms, type WebGLRenderer,
} from 'three';
import { devParam, DEV_TOOLS } from '../../devTools';
import { BONES } from '../rig/humanoidBones';
import { riderLight } from './riderLight';
import { GRAIN_RANGE, GRAIN_SQUARE, suitGrain } from './suitGrain';
import { LUMP_CELLS, SLOPE_RANGE, waterLumps } from './waterLumps';

/**
 * The surface of the wetsuit (`?suitSurface=wet`, off by default; made for `?riderLight=sea`). A suit is a sheet of rubber foam with a knit glued on:
 *
 * - **The cloth**, wet and dry: a grain all over, dots pressed into the body, ribs on the yoke, pads with rows on the knees, cuffs, smoother shoulders on a top. A knit drinks its water, so the
 *   film on it is thinner than the grain is high and has no shape of its own: the shine is a wide dim band of single points, black beside it.
 *   From afar the water lies over the grain as a sheet, or nothing on it would glint beside the sea.
 * - **Drops** that stand on it while it is wet.
 * - **Streams.** On skin the water is not flat, it runs along the limbs: mostly level, with a few steep edges, so single places glint in the sun as the sea's slopes do.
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
    /** The relief of running water (`waterLumps`). */
    suitKnit: { value: null as unknown },
    /** The cloth's grain (`suitGrain`). */
    suitPebble: { value: null as unknown },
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
    const { suitJoint, suitLimb, suitBend, suitRound, suitDrain } = this.uniforms;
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
  /** Of the cloth itself while it is wet: its roughness, and what a knit of fibres that look every way sends back on all sides, without a colour. */
  cloth: 0.5, fibre: 0.003,
  /** How deep the folds' shade is; how much the folds are shown; how high a seam stands, mm. */
  shade: 0.55, folds: 1, seam: 0.7,
  /** The relief of the water on skin: its slope in the mean, and the roughness of the water itself. */
  skin: 0.1, water: 0.15,
  /** The streams' picture across them, mm, and how many times longer than wide they are. */
  stream: 56, long: 2,
  /** How many pixels wide a stream is at least: at a third of it the trunk blinks twice as much. */
  pixels: 10,
  /** From which size of a pixel on the body to which, mm, it is seen from afar. There the streams on skin go, for they blink, and the water on cloth lies over the grain as a sheet that runs off it, by this much
   * (1: over all of it). Not at the outline, where the shine is a pixel wide and blinks most: from how many pixels inside it to how many. */
  farFrom: 2.5, farTo: 5, run: 0.8, rimFrom: 0.5, rimTo: 1.5,
  /** The cloth itself, wet and dry. Its grain: the side of its picture on the suit, mm; its slope in the mean; how much of it shows on the smoother cloth of lower arms and shins, and of a top's shoulders and arms, on the cuffs and on the knee pads. */
  pebble: 28, rough: 0.21, fine: 0.7, cuffed: 0.8, padded: 0.6,
  /** The film on it is thinner than the grain is high: a knit drinks its water. So it follows the grain, has no relief of its own, and the shine is a wide band of single points: its roughness on one of them; what the cloth under it keeps of its own mirror; and the slope of the streams on a top's smooth shoulders, the only place on a garment where water runs. */
  sheen: 0.18, keeps: 1, runs: 0.05,
  /** The dots pressed into the body's cloth, the yoke's ribs and the rows of the knee pads: from one to the next and how deep, mm. How far from the middle the posts stand from which the ribs spread over the shoulders, and at which distance from them they are as wide as elsewhere. The pads' half width and height, and how round their corners are. */
  dot: 2.8, dotHigh: 0.07, rib: 3.4, ribHigh: 0.12, post: 48, fan: 105, row: 3.5, rowHigh: 0.26, padWide: 52, padTall: 80, padRound: 30,
  /** How wide the cuffs at wrists and ankles are, and the hems and the collar. */
  cuff: 48, hem: 18,
  /** Drops that stand on it while it is wet: how far one is from the next, mm, how steep they are at the rim, and how many of the places have one: on a suit's chest and shoulders, on its lower arms and hips, on a top. */
  drop: 5.5, dropSteep: 0.8, dropFew: 0.1, dropMore: 0.3, dropTop: 0.6,
  /** A rash guard is a thin knit that stretches: how high its grain is and how much film is on it when it is soaked, of the neoprene's; how rough that film is, and how many places have a drop, for most soak in. */
  knit: 0.33, thinFilm: 0.25, thinSheen: 0.4, dropThin: 0.2,
  /** From which size on the film on such a top follows the relief of the top's own picture: 1.2 mm times two to the power of this; and how steep a finer thing in it is, at least and in full, to be a seam or a hem. */
  even: 3, sewnFrom: 0.12, sewnTo: 0.3,
};
const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);

const DROPS = /* glsl */ `/** One drop to a cell of \`wide\` mm, in some of the cells: the slope of its dome where it stands (xy), and how much of it is here (z). Gone when a pixel is as wide as it is. */
vec3 suitDrops( float wide, float many, float seed ) {
  vec2 to = suitAt / wide + seed, cell = floor( to );
  vec4 dice = fract( sin( vec4( dot( cell, vec2( 127.1, 311.7 ) ), dot( cell, vec2( 269.5, 183.3 ) ), dot( cell, vec2( 419.2, 371.9 ) ), dot( cell, vec2( 74.7, 246.1 ) ) ) ) * 43758.5453 );
  float round = mix( 0.11, 0.3, dice.z * dice.z ), pixel = max( length( suitAtX ), length( suitAtY ) ) / ( wide * round );
  vec2 off = ( to - cell - mix( vec2( round ), vec2( 1.0 - round ), dice.xy ) ) / round;
  float here = step( dice.w, many ) * ( 1.0 - smoothstep( 1.0 - 0.7 * min( 1.0, pixel ), 1.0 + 0.7 * min( 1.0, pixel ), length( off ) ) ) * ( 1.0 - smoothstep( 1.0, 2.2, pixel ) );
  return vec3( - off, here );
}`;

const pars = () => /* glsl */ `
uniform vec4 suitJoint[ ${FOLDS} ], suitLimb[ ${FOLDS} ], suitBend[ ${FOLDS} ], suitDrain;
uniform vec3 suitRound[ ${FOLDS} ];
uniform highp sampler3D suitKnit, suitPebble;
float suitShade = 1.0, suitWet = 0.0, suitNear = 0.0, suitRun = 0.0;
/** What the grain adds to the square of a highlight's width, for it is finer than a pixel; how much of a drop stands here. */
float suitBlur = 0.0, suitDrop = 0.0;
/** 1 on a top's smooth shoulders and arms. */
float suitSleek = 0.0;
vec3 suitGrit = vec3( 0.0 ), suitBead = vec3( 0.0 );
/** A place on the cloth, mm: round the limb (or the trunk) and along it; and its change to the next pixel. */
vec2 suitAt = vec2( 0.0 ), suitAtX = vec2( 0.0 ), suitAtY = vec2( 0.0 );
vec3 suitLumps = vec3( 0.0 );
${DROPS}
/** The grain at \`vFace\`, for a mean slope of \`high\`: its rise to the next pixel each way, mm; what of it is finer than that goes to \`suitBlur\`. */
vec2 suitBumps( float high, vec3 stepX, vec3 stepY ) {
  vec4 pebble = textureGrad( suitPebble, vFace.zxy / ${f(SUIT.pebble)}, 0.7 * stepX.zxy / ${f(SUIT.pebble)}, 0.7 * stepY.zxy / ${f(SUIT.pebble)} );
  vec3 bumps = ${f(GRAIN_RANGE)} * ( pebble.gbr - 0.498 );
  suitBlur = high * high * max( 0.0, ${f(GRAIN_SQUARE)} * pebble.a - dot( bumps, bumps ) / 3.0 );
  return high * vec2( dot( bumps, stepX ), dot( bumps, stepY ) );
}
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
/** The place on the cloth, counted round and along the limb it is on, and how far outside the knee pad's edge that is. Taken before any branch, for the changes from pixel to pixel. */
const places = () => /* glsl */ `int suitPart = abs( vFace.x ) > 1.02 * suitDrain.z ? ( vFace.x > 0.0 ? 6 : 7 ) : vFace.y < suitDrain.y - 40.0 ? ( vFace.x > 0.0 ? 2 : 3 ) : ${JOINTS.length - 1};
vec3 partFrom = vFace - suitJoint[ suitPart ].xyz, partDown = suitLimb[ suitPart ].xyz, partSide = suitRound[ suitPart ], partFront = cross( partSide, partDown );
vec2 partRound = vec2( dot( partFrom, partSide ), dot( partFrom, partFront ) );
float partThick = suitLimb[ suitPart ].w, partTurn = partThick / max( 1.0, dot( partRound, partRound ) );
suitAt = vec2( partThick * atan( partRound.x, partRound.y ), dot( partFrom, partDown ) );
suitAtX = vec2( partTurn * ( partRound.y * dot( placeX, partSide ) - partRound.x * dot( placeX, partFront ) ), dot( placeX, partDown ) );
suitAtY = vec2( partTurn * ( partRound.y * dot( placeY, partSide ) - partRound.x * dot( placeY, partFront ) ), dot( placeY, partDown ) );
float onLeg = suitPart == 2 || suitPart == 3 ? 1.0 : 0.0, onSleeve = suitPart == 6 || suitPart == 7 ? 1.0 : 0.0;
vec2 padFrom = max( abs( suitAt - vec2( 0.0, 6.0 ) ) - ${`vec2( ${f(SUIT.padWide - SUIT.padRound)}, ${f(SUIT.padTall - SUIT.padRound)} )`}, 0.0 );
float padAt = onLeg > 0.0 ? length( padFrom ) - ${f(SUIT.padRound)} : 500.0;
vec2 padStep = padAt > 100.0 ? vec2( 0.0 ) : vec2( dot( padFrom, suitAtX * sign( suitAt - vec2( 0.0, 6.0 ) ) ), dot( padFrom, suitAtY * sign( suitAt - vec2( 0.0, 6.0 ) ) ) ) / max( 1.0, padAt + ${f(SUIT.padRound)} );
vec2 hemStep = 1000.0 * vec2( dFdx( vCoverage.x ), dFdy( vCoverage.x ) );
`;
/** As many waves round a limb as go into it whole, so that they meet behind it. */
const whole = (wide: number) => `( floor( 6.2832 * partThick / ${f(wide)} + 0.5 ) / ( 6.2832 * partThick ) )`;
/**
 * The cloth the suit is made of, panel by panel: a grain and rows of pressed dots on the body; ribs along the body on a suit's yoke, and a smoother cloth on a top's shoulders and arms behind a slanting
 * seam; pads with pressed rows on the knees; cuffs with a double edge at wrists and ankles, hems and a collar elsewhere. What of a relief is wider than a pixel leans the normal, the rest widens the highlight.
 */
const cloth = () => /* glsl */ `  {
    float hemAt = 1000.0 * vCoverage.x, ends = max( onSleeve * smoothstep( suitDrain.w - 10.0, suitDrain.w + 10.0, abs( vFace.x ) ), onLeg * step( 0.0, suitAt.y ) );
    float cuffWide = mix( ${f(SUIT.hem)}, ${f(SUIT.cuff)}, ends ), cuffed = 1.0 - smoothstep( -0.7, 0.7, ( hemAt - cuffWide ) / max( 1.0, 0.5 * length( hemStep ) ) );
    float padded = ( 1.0 - smoothstep( -0.7, 0.7, padAt / max( 1.0, 0.5 * length( padStep ) ) ) ) * ( 1.0 - cuffed ), ribbed = accent * ( 1.0 - cuffed );
    // A top has no yoke: its shoulders are cut from the side of the neck to the armpit.
    vec2 cut = normalize( vec2( 145.0, 0.58 * suitDrain.z ) );
    float plain = vCoverage.z < -0.195 ? 1.0 - onLeg : 0.0, slant = dot( vec2( abs( vFace.x ) - 0.36 * suitDrain.z, vFace.y - suitDrain.x - 62.0 ), cut );
    float sleeved = max( onSleeve, smoothstep( -1.0, 1.0, slant ) ) * plain * step( 0.0, vFace.y - suitDrain.x + 95.0 + 400.0 * onSleeve ), smoother = max( ends, sleeved ) * ( 1.0 - padded );
    suitSleek = sleeved * ( 1.0 - cuffed );
    // Bump beside bump, all over.
    float high = ${f(SUIT.rough)} * mix( mix( mix( 1.0, ${f(SUIT.fine)}, smoother ), ${f(SUIT.cuffed)}, cuffed ), ${f(SUIT.padded)}, padded );
    vec2 grit = suitBumps( high, placeX, placeY );
    // Rows round and along: ribs, the pads' rows with their fainter columns, and dots where two rows cross. A wave is whole up to an eighth of it a pixel, and gone at a third: closer to a half it would draw rows that are not there.
    vec2 per = vec2( mix( mix( ${whole(SUIT.dot)}, ${whole(SUIT.rib)}, ribbed ), ${whole(SUIT.row)}, padded ), mix( ${f(+(1 / SUIT.dot).toFixed(5))}, ${f(+(1 / SUIT.row).toFixed(5))}, padded ) );
    // The yoke's ribs run down from the neck's seam: straight down chest and back, and outward over the shoulders to meet those along the arms. As lines on the ground round two posts, one each side of the neck.
    vec2 place = suitAt, placedX = suitAtX, placedY = suitAtY;
    if ( ribbed > 0.0 && onSleeve + onLeg < 0.5 ) {
      per.x = ${f(+(1 / SUIT.rib).toFixed(5))};
      float right = vFace.x > 0.0 ? 1.0 : -1.0, out2 = abs( vFace.x ) - ${f(SUIT.post)}, ahead = vFace.z - suitJoint[ 6 ].z, faces = ahead > 0.0 ? 1.0 : -1.0;
      vec2 off = vec2( max( out2, 0.0 ), ahead ), turns = out2 > 0.0 ? ${f(SUIT.fan)} * vec2( off.y, - off.x ) / max( 1.0, dot( off, off ) ) : vec2( faces, 0.0 );
      place.x = faces * min( abs( vFace.x ), ${f(SUIT.post)} ) + ( ahead > 0.0 ? 0.0 : ${f(2 * SUIT.post)} ) + ${f(SUIT.fan)} * atan( off.x, off.y );
      placedX.x = turns.x * right * placeX.x + turns.y * placeX.z;
      placedY.x = turns.x * right * placeY.x + turns.y * placeY.z;
    }
    vec2 rows = 6.2832 * per * place, rowsX = per * placedX, rowsY = per * placedY, seen = 1.0 - smoothstep( vec2( 0.12 ), vec2( 0.34 ), sqrt( rowsX * rowsX + rowsY * rowsY ) );
    float dotted = ( 1.0 - ribbed ) * ( 1.0 - padded ) * ( 1.0 - cuffed ) * ( 1.0 - smoother );
    vec2 tall = 6.2832 * ( vec2( ${f(SUIT.ribHigh)} * ribbed + ${f(+(0.45 * SUIT.rowHigh).toFixed(4))} * padded, ${f(SUIT.rowHigh)} * padded ) + ${f(SUIT.dotHigh)} * dotted );
    vec2 waves = tall * seen * cos( rows );
    grit += vec2( dot( waves, rowsX ), dot( waves, rowsY ) );
    tall *= per;
    suitBlur += 0.25 * dot( tall * tall, 1.0 - seen * seen );
    // It is a little darker where it is pressed in.
    vec2 low2 = seen * ( 0.5 - 0.5 * sin( rows ) );
    suitShade *= 1.0 - 0.3 * ( ribbed * low2.x + padded * ( 0.6 * low2.y + 0.4 * low2.x ) ) - 0.4 * dotted * low2.x * low2.y;
    suitGrit = garmentA * turned * 0.001 * ( grit.x * acrossX + grit.y * acrossY );
    suitGrit *= min( 1.0, 1.1 / max( length( suitGrit ), 1e-4 ) );
    // Edges: narrow ridges round pads and cuffs, two beside each other at a cuff; the slanting seam of a top, and one along the inside of every sleeve.
    vec4 lip = vec4( padAt, hemAt - cuffWide, hemAt - cuffWide + 8.0, onSleeve > 0.0 ? ( abs( suitAt.x ) < 60.0 ? suitAt.x : 500.0 ) : slant );
    vec4 lipX = vec4( padStep.x, hemStep.xx, onSleeve > 0.0 ? suitAtX.x : dot( vec2( vFace.x > 0.0 ? placeX.x : - placeX.x, placeX.y ), cut ) );
    vec4 lipY = vec4( padStep.y, hemStep.yy, onSleeve > 0.0 ? suitAtY.x : dot( vec2( vFace.x > 0.0 ? placeY.x : - placeY.x, placeY.y ), cut ) );
    vec4 soft = max( vec4( 0.9 ), 1.5 * ( abs( lipX ) + abs( lipY ) ) );
    vec4 ridge = ( 1.0 - smoothstep( 0.0, 1.0, abs( abs( lip ) - 2.0 ) / soft ) ) * ${f(SUIT.seam)} / soft * - sign( lip ) * ( 1.0 - smoothstep( 2.0, 5.0, pixel ) );
    ridge *= vec4( 1.0 - cuffed, 1.0, ends, ( 1.0 - cuffed ) * ( onSleeve > 0.0 ? 1.0 : plain * step( -95.0, vFace.y - suitDrain.x ) ) );
    rise += 0.001 * vec2( dot( ridge, lipX ), dot( ridge, lipY ) );
  }
`;
/** The relief of the folds and of the seams, before anything else leans the normal. Its slope along the screen is the height's change to the next pixel, by the chain rule: no steps of two pixels. */
const relief = () => /* glsl */ `${NORMAL}
// Taken before any branch: a derivative has none of its own inside one.
vec3 placeX = dFdx( vFace ), placeY = dFdy( vFace ), suitX = - dFdx( vViewPosition ), suitY = - dFdy( vViewPosition );
vec4 seamX = dFdx( vCoverage ), seamY = dFdy( vCoverage );
vec3 acrossX = cross( suitY, normal ), acrossY = cross( normal, suitX );
float turned = dot( suitX, acrossX );
turned = sign( turned ) / max( abs( turned ), 1e-10 );
${places()}if ( garmentA > 0.0 ) {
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
${cloth()}  vec3 lean = garmentA * turned * ( rise.x * acrossX + rise.y * acrossY );
  // Where the skin's triangles are pushed together no fold is steeper than a sheet can stand.
  lean *= min( 1.0, 0.9 / max( length( lean ), 1e-4 ) );
  nonPerturbedNormal = normalize( nonPerturbedNormal - lean );
  normal = normalize( normal - lean - suitGrit );
  diffuseColor.rgb *= mix( 1.0, suitShade, garmentA );
}
// Painted shorts are of the rash guard's thin knit.
if ( garmentB > 0.5 ) {
  vec2 grit = suitBumps( ${f(+(SUIT.rough * SUIT.knit).toFixed(4))}, placeX, placeY );
  suitGrit = turned * 0.001 * ( grit.x * acrossX + grit.y * acrossY );
  normal = normalize( normal - suitGrit );
}
#ifdef OCEAN_CONTACT
${INSIDE()}
if ( wet > 0.0 ) {
  suitWet = garmentA * wet;
  suitNear = 1.0 - smoothstep( ${f(SUIT.farFrom)}, ${f(SUIT.farTo)}, 1000.0 * length( suitX.xy ) );
  suitRun = ${f(SUIT.run)} * wet * fabric * inside * ( 1.0 - suitNear );
  // How far down the water has run: over the trunk by its height, over an arm by the way along it; the legs are the lowest.
  float low = max( smoothstep( 0.0, 0.9, ( suitDrain.x - vFace.y ) / ( suitDrain.x - suitDrain.y ) ), smoothstep( mix( suitDrain.z, suitDrain.w, 0.25 ), suitDrain.w, abs( vFace.x ) ) );
  if ( garmentA > 0.0 ) diffuseColor.rgb += suitWet * suitShade * ${f(SUIT.fibre)} * mix( 0.6, 1.0, low );
  if ( fabric > 0.0 ) {
    // Drops stand on it, few on a suit, more on a top, few on shorts. A drop is a dome: somewhere on it the sun is mirrored, whichever way the suit looks.
    float many = ( garmentB > 0.5 ? ${f(SUIT.dropThin)} : mix( mix( ${f(SUIT.dropFew)}, ${f(SUIT.dropMore)}, low ), ${f(SUIT.dropTop)}, vCoverage.z < -0.195 ? 1.0 : 0.0 ) ) * smoothstep( 0.08, 0.35, wet );
    vec3 one = suitDrops( ${f(SUIT.drop)}, many, 0.0 ), two = suitDrops( ${f(+(0.56 * SUIT.drop).toFixed(3))}, many, 17.3 );
    if ( one.z < two.z ) one = two;
    vec2 dome = ${f(SUIT.dropSteep)} * one.xy / sqrt( max( 0.3, 1.25 - dot( one.xy, one.xy ) ) );
    suitDrop = one.z * fabric;
    suitBead = suitDrop * turned * 0.001 * ( dot( dome, vec2( suitAtX.x, suitAtX.y ) ) * acrossX + dot( dome, vec2( suitAtY.x, suitAtY.y ) ) * acrossY );
    suitBead *= min( 1.0, 1.4 / max( length( suitBead ), 1e-4 ) );
  }
  // The water's own surface is not flat: it runs along a limb in streams. What of their slopes is wider than a pixel leans the film, and glints one by one as the sea does; the rest is in the lobe.
  // Drawn no finer than the pixels can show: from afar the same slopes stand in wider streams, so that some places shine whole and most not at all, instead of all a little
  // (as grids of glints follow the pixel, Deliot & Belcour 2023, "Real-Time Rendering of Glinty Appearances"). Their places stay on the suit; between two sizes one fades into the other.
  float leans = wet * ( ${f(SUIT.skin)} * suitNear * ( 1.0 - fabric ) + ${f(SUIT.runs)} * suitSleek * garmentA ), onArm = smoothstep( 0.9, 1.15, abs( vFace.x ) / suitDrain.z );
  float size = max( 0.0, log2( ${f(SUIT.pixels)} * 1000.0 * length( suitX.xy ) / ${f(+(SUIT.stream / LUMP_CELLS * 5).toFixed(2))} ) ), next = fract( size ), one = exp2( - floor( size ) );
  vec3 slopes = vec3( 0.0 );
  if ( leans > 0.0 ) for ( int k = 0; k < 2; k ++ ) {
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

/** After the film of water has its numbers, whichever they are; the rebuilt surfers' lines, which the light rewrites before this. A vest has less film, and a duller one, but for the sheet that runs over it. */
const AFTER = `if (uRashGuard) {
            material.clearcoat *= 1.0 - 0.59 * fabric;
            material.clearcoatRoughness = max(material.clearcoatRoughness, 0.46 * fabric);`;
const LIGHTS = '#include <lights_physical_fragment>';
const wetKnit = () => /* glsl */ `#ifdef OCEAN_CONTACT
            if ( suitWet > 0.0 ) {
              material.clearcoatRoughness = mix( material.clearcoatRoughness, ${f(SUIT.sheen)}, suitWet );
              material.clearcoat *= mix( 1.0, suitShade, garmentA );
              material.roughness = mix( material.roughness, ${f(SUIT.cloth)}, suitWet );
              material.clearcoatRoughness = mix( material.clearcoatRoughness, 0.1, suitDrop );
              material.clearcoat = mix( material.clearcoat, 1.0, suitDrop );
              float keeps = ${f(SUIT.keeps)} * suitShade;
              material.specularColor = mix( material.specularColor, suitMirror[ 0 ] * keeps, suitWet );
              material.specularColorBlended = mix( material.specularColorBlended, suitMirror[ 1 ] * keeps, suitWet );
              material.specularF90 = mix( material.specularF90, keeps, suitWet );${riderLight.on ? '\n              rlFilm = 1.0;' : ''}
            }
            if ( wet > 0.0 ) {
              material.clearcoatRoughness = mix( material.clearcoatRoughness, min( material.clearcoatRoughness, ${f(SUIT.water)} ), wet * suitNear * ( 1.0 - fabric ) );
              clearcoatNormal = normalize( clearcoatNormal - suitLumps * ( 1.0 - suitDrop ) - suitBead );
              material.clearcoat = mix( material.clearcoat, mix( 1.0, suitShade, garmentA ), suitRun );
              material.clearcoatRoughness = mix( material.clearcoatRoughness, ${f(SUIT.water)}, suitRun );
            }
            if ( garmentB > 0.5 ) {
              material.clearcoat = mix( material.clearcoat, mix( ${f(SUIT.thinFilm)}, 1.0, suitDrop ), wet );
              material.clearcoatRoughness = mix( material.clearcoatRoughness, mix( mix( ${f(SUIT.thinSheen)}, ${f(SUIT.water)}, suitRun ), 0.1, suitDrop ), wet );
            }
          #endif
          if ( fabric > 0.0 ) {
            // The film follows the grain. What of it is finer than a pixel is in the width of the shine (three's roughness is the root of GGX's alpha).
            float grained = ( 1.0 - suitDrop ) * ( 1.0 - suitRun );
            clearcoatNormal = normalize( clearcoatNormal - grained * suitGrit );
            material.clearcoatRoughness = sqrt( sqrt( pow4( material.clearcoatRoughness ) + 2.0 * grained * grained * fabric * suitBlur ) );
            material.roughness = sqrt( sqrt( pow4( material.roughness ) + 2.0 * fabric * suitBlur ) );${riderLight.on ? '\n            rlGrit = suitGrit;\n            rlGritFilm = grained * suitGrit;' : ''}
          }
          ${AFTER.replaceAll(' * fabric', ' * fabric * ( 1.0 - suitRun )')}`;

function dressed(shader: WebGLProgramParametersWithUniforms, folds: SuitFolds): void {
  let { fragmentShader } = shader;
  if (![NORMAL, AFTER, LIGHTS].every((line) => fragmentShader.includes(line))) return;
  fragmentShader = fragmentShader.replace('#include <map_pars_fragment>', () => `#include <map_pars_fragment>\n${pars()}`).replace(NORMAL, relief).replace(AFTER, wetKnit)
    .replace(LIGHTS, () => `${LIGHTS}\nvec3 suitMirror[ 2 ];\nsuitMirror[ 0 ] = material.specularColor;\nsuitMirror[ 1 ] = material.specularColorBlended;`);
  shader.fragmentShader = fragmentShader;
  // Made when they are first asked for: a game without the switch has none of it.
  folds.uniforms.suitKnit.value ??= waterLumps();
  folds.uniforms.suitPebble.value ??= suitGrain();
  Object.assign(shader.uniforms, folds.uniforms);
}

/** A material whose program `change`s while the switch is on; off, its program and key are what they were, to the letter. */
function switched(material: Material, change: (shader: WebGLProgramParametersWithUniforms) => void): void {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey;
  material.onBeforeCompile = function suitedCompile(this: Material, shader: WebGLProgramParametersWithUniforms, renderer: WebGLRenderer) {
    before.call(this, shader, renderer);
    if (suitSurface.on) change(shader);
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

/** A dressed body with the suit's own surface while the switch is on. Before `riderLit`. */
export function suited(body: SkinnedMesh, folds: SuitFolds): void {
  body.onBeforeRender = () => { if (suitSurface.on) folds.update(); };
  switched(body.material as Material, (shader) => dressed(shader, folds));
}

/** How far a place is seen from inside the outline. A limb is round: the slope towards the eye is the root of twice the way in from the outline over the radius, so that slope over its change for each pixel is
 * twice the way, in pixels. */
const INSIDE = () => `float level = abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ), inside = smoothstep( ${f(2 * SUIT.rimFrom)}, ${f(2 * SUIT.rimTo)}, level / max( length( vec2( dFdx( level ), dFdy( level ) ) ), 1e-5 ) );`;

/** Lines of the clothes' program (`clothMaterial`). */
const WEAVE = 'normal = normalize(normal + tbn * vec3(weave.xy * 0.8, 0.0));', CLOTH_FILM = 'material.clearcoatRoughness = mix(0.5, 0.42, film);';
/** The same cloth on a piece that is worn over the body: its texture lies on it at true scale, so a place on the cloth is a place in the texture. */
const clothPars = () => /* glsl */ `
uniform highp sampler3D suitPebble;
uniform float suitThick;
uniform vec4 suitDrain;
varying vec3 vSuitRest;
float suitBlur = 0.0, suitDrop = 0.0;
vec2 suitAt = vec2( 0.0 ), suitAtX = vec2( 0.0 ), suitAtY = vec2( 0.0 );
vec3 suitGrit = vec3( 0.0 ), suitBead = vec3( 0.0 ), suitPlain = vec3( 0.0 );
${DROPS}`;
/** A top's shoulders and arms are of a smoother cloth, cut from the side of the neck to the armpit; at `at`, mm from the eyes in the rest pose. */
const CUT = 'normalize( vec2( 145.0, 0.58 * suitDrain.z ) )', slanted = (at: string) => `dot( vec2( abs( ${at}.x ) - 0.36 * suitDrain.z, ${at}.y - suitDrain.x - 62.0 ), ${CUT} )`;
const clothRelief = () => /* glsl */ `// In place of the weave's own relief, which is coarser. The film lies on the folds of the top's own relief, and on its seams and hem, which are steep; not on what else is fine in it: that is noise, and a clear film shows it.
          vec2 texels = vec2( textureSize( normalMap, 0 ) );
          vec3 soft = textureLod( normalMap, vNormalMapUv, max( ${f(SUIT.even)}, log2( max( length( texels * dFdx( vNormalMapUv ) ), length( texels * dFdy( vNormalMapUv ) ) ) ) ) ).xyz * 2.0 - 1.0;
          vec2 finer = mapN.xy - soft.xy * normalScale;
          float sewn = smoothstep( ${f(SUIT.sewnFrom)}, ${f(SUIT.sewnTo)}, length( finer ) ), uneven = ( 1.0 - sewn ) * max( 0.0, 1.0 / max( length( soft ), 0.5 ) - 1.006 );
          suitPlain = normalize( tbn * vec3( soft.xy * normalScale + sewn * finer, soft.z ) );
          suitAt = 110.0 * uWeaves * vMapUv;
          suitAtX = dFdx( suitAt );
          suitAtY = dFdy( suitAt );
          {
            vec4 pebble = textureGrad( suitPebble, vec3( 0.37, suitAt / ${f(SUIT.pebble)} ), vec3( 0.0, 0.7 * suitAtX / ${f(SUIT.pebble)} ), vec3( 0.0, 0.7 * suitAtY / ${f(SUIT.pebble)} ) );
            vec2 bumps = ${f(GRAIN_RANGE)} * ( pebble.gb - 0.498 );
            float sleek = max( step( 1.02 * suitDrain.z, abs( vSuitRest.x ) ), smoothstep( -2.0, 2.0, ${slanted('vSuitRest')} ) ) * suitThick;
            float high = ${f(SUIT.rough)} * mix( ${f(SUIT.knit)}, mix( 1.0, ${f(SUIT.fine)}, sleek ), suitThick ), dotted = suitThick * ( 1.0 - sleek );
            suitBlur = high * high * max( 0.0, ${f(GRAIN_SQUARE)} * pebble.a - 0.5 * dot( bumps, bumps ) );
            // Pressed dots in the neoprene, as on the suits.
            vec2 rows = suitAt * ${f(+(2 * Math.PI / SUIT.dot).toFixed(5))}, seen = vec2( 1.0 - smoothstep( 0.12, 0.34, max( length( suitAtX ), length( suitAtY ) ) / ${f(SUIT.dot)} ) );
            vec2 waves = dotted * ${f(+(2 * Math.PI * SUIT.dotHigh / SUIT.dot).toFixed(5))} * seen * cos( rows ), low = seen * ( 0.5 - 0.5 * sin( rows ) );
            diffuseColor.rgb *= 1.0 - 0.4 * dotted * low.x * low.y;
            suitGrit = tbn * vec3( high * bumps + waves, 0.0 );
            normal = normalize( normal - suitGrit );
          }
          #ifdef OCEAN_CONTACT
          {
            float many = mix( ${f(SUIT.dropThin)}, ${f(SUIT.dropTop)}, suitThick ) * smoothstep( 0.1, 0.5, vMoisture );
            vec3 one = suitDrops( ${f(SUIT.drop)}, many, 0.0 ), two = suitDrops( ${f(+(0.56 * SUIT.drop).toFixed(3))}, many, 17.3 );
            if ( one.z < two.z ) one = two;
            suitDrop = one.z;
            suitBead = tbn * vec3( suitDrop * ${f(SUIT.dropSteep)} * one.xy / sqrt( max( 0.3, 1.25 - dot( one.xy, one.xy ) ) ), 0.0 );
          }
          #endif`;
const clothFilm = () => /* glsl */ `${CLOTH_FILM}
          // The film of the suits, on the cloth's folds and on its grain; a rash guard has less of it. From afar the water runs over the grain, and the outline keeps the film it has without all this.
          ${INSIDE()}
          float away = smoothstep( ${f(SUIT.farFrom)}, ${f(SUIT.farTo)}, 1000.0 * length( dFdx( vViewPosition ).xy ) ), lies = film * mix( 1.0, inside, away ), run = ${f(SUIT.run)} * lies * away;
          material.clearcoat = mix( mix( material.clearcoat, mix( ${f(SUIT.thinFilm)}, 1.0, suitThick ), lies ), 1.0, suitDrop );
          material.clearcoatF0 = vec3( mix( 0.04, 0.02, max( film, suitDrop ) ) );
          material.clearcoatRoughness = mix( mix( material.clearcoatRoughness, mix( mix( ${f(SUIT.thinSheen)}, ${f(SUIT.sheen)}, suitThick ), ${f(SUIT.water)}, run ), lies ), 0.1, suitDrop );
          material.roughness = mix( material.roughness, ${f(SUIT.cloth)}, lies * suitThick );
          float grained = ( 1.0 - suitDrop ) * ( 1.0 - run );
          clearcoatNormal = normalize( suitPlain - grained * suitGrit - suitBead );
          material.clearcoatRoughness = sqrt( sqrt( pow4( material.clearcoatRoughness ) + 2.0 * grained * ( grained * suitBlur + ( 1.0 - run ) * uneven ) ) );
          material.roughness = sqrt( sqrt( pow4( material.roughness ) + 2.0 * suitBlur ) );${riderLight.on ? '\n          rlGrit = suitGrit;\n          rlGritFilm = grained * suitGrit;' : ''}`;

/** A top that is worn over the body, with the suits' cloth while the switch is on; `thick`: 1 for neoprene, 0 for a rash guard. */
export function knitted(material: Material, thick: { value: number }, eyes: Vector3, folds: () => SuitFolds | undefined): void {
  const pebble = { value: null as unknown };
  switched(material, (shader) => {
    const { fragmentShader, vertexShader } = shader, drain = folds()?.uniforms.suitDrain;
    if (!drain || ![WEAVE, CLOTH_FILM].every((line) => fragmentShader.includes(line))) return;
    shader.fragmentShader = fragmentShader.replace('#include <map_pars_fragment>', () => `#include <map_pars_fragment>\n${clothPars()}`).replace(WEAVE, clothRelief).replace(CLOTH_FILM, clothFilm);
    shader.vertexShader = vertexShader.replace('#include <common>', () => '#include <common>\nuniform vec3 suitEyes;\nvarying vec3 vSuitRest;')
      .replace('#include <begin_vertex>', () => '#include <begin_vertex>\nvSuitRest = 1000.0 * ( position - suitEyes );');
    pebble.value ??= suitGrain();
    Object.assign(shader.uniforms, { suitPebble: pebble, suitThick: thick, suitDrain: drain, suitEyes: { value: eyes } });
  });
}

if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { setSuitSurface, suitLook: SUIT });
