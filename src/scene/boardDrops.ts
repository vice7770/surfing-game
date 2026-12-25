import { BufferAttribute, type InstancedBufferGeometry } from 'three';
import { devParam } from '../devTools';
import { FAN } from '../wave/boardFan';
import { mistPars } from './water/mist';
import { moodFanLight } from './water/moodSpray';

/**
 * `?boardDrops=on` (off by default): the board's spray drawn as separate short drops (`BoardFanMesh`'s streaks).
 *
 * Today a record's bundle is one card, as wide as the bundle has spread but only as long as a drop flies in the exposure,
 * filled with hairlines from end to end: a slow bundle is wider than long and shows as a small comb. The bundle spreads
 * along its flight as well (`FAN.paceSpread`), which today only thins its opacity. With the switch on each record is
 * drawn as `DROPS` drops of its own, each at its own pace and to its own side by the same law, a streak as long as it
 * flies in the exposure with soft ends. Together they cover as much of the view as the card did.
 *
 * The thin sheet between the rail and the drops (`SpraySheetMesh`) goes the same way. Today it is a pane lit as the wave's
 * lip is, whose tear opens straight wedges between a few broad fingers: flat pale blue spikes in a hard turn. With the
 * switch on it is the threads the sheet tears into, carried out with its water and lit as the drops are (`threads…`).
 *
 * Drawing only: the records, their number, water, flight and life are the same, but slow water makes no mist (`FAN.mistPast`), nor does a board that has lost its surfer. The Wave Pool's fine streaks
 * (`setPeelingPool`), never wider than 2.5 px, stay as they are.
 */
export const boardDrops = { on: false };
const listeners = new Set<() => void>();
/** What the sea's config says, and what the player's row "Water round the board" says. */
let asked = false, wanted = true;

function refresh(): void {
  const on = asked && wanted;
  if (boardDrops.on === on) return;
  boardDrops.on = on;
  for (const listener of listeners) listener();
}

/** Called whenever the switch changes: the streaks' program compiles again. */
export function onBoardDropsChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** `?boardDrops=on` as a sea's config spreads it (`SurfZoneConfig.boardDrops`): absent when off. */
export function boardDropsConfig(search?: string): { boardDrops?: 'on' } {
  return devParam('boardDrops', search)?.trim().toLowerCase() === 'on' ? { boardDrops: 'on' } : {};
}

/** The switch as a sea's config says (absent: off). */
export function applyBoardDropsConfig(config: { boardDrops?: 'on' } | undefined): void {
  asked = config?.boardDrops === 'on';
  refresh();
}

/** The player's row, from the next picture; nothing without the switch. */
export function setBoardDropsWanted(on: boolean): void {
  wanted = on;
  refresh();
}

/** Drops drawn for one record. */
export const DROPS = 8;
/** The mean of a drop's own profile over its quad: a parabola across, soft ends and a fainter tail along. */
const PROFILE = (2 / 3) * 0.7 * 0.8;
/** The mean of a card's profile today: a parabola across, 0.45 to 1 along. */
const CARD_PROFILE = (2 / 3) * 0.725;

const PLACE = 'vec3 p = fanAt( age, velocity );';
const PLACE_DROPS = /* glsl */ `${PLACE}
  // ?boardDrops=on (boardDrops.ts): this drop's own pace and side in its bundle.
  float dropAt = float( gl_VertexID / 4 );
  vec3 dice = fract( sin( ( dropAt + 1.0 ) * vec3( 12.9898, 39.346, 73.156 ) + look.w * vec3( 78.233, 11.135, 47.853 ) ) * 43758.5453 );
  float carried = exp( -age / launch.w );
  float flown = launch.w * ( 1.0 - carried );
  float pace = ${FAN.paceSpread.toFixed(2)} * ( ( dropAt + dice.x ) / ${DROPS.toFixed(1)} - 0.5 );
  vec3 ahead = normalize( launch.xyz + vec3( 0.0, 1e-4, 0.0 ) );
  vec3 overIt = normalize( cross( ahead, abs( ahead.y ) < 0.9 ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 ) ) );
  // Evenly over the bundle's round: a golden angle a drop.
  float turned = dropAt * 2.39996 + look.w * 6.2832;
  vec3 outward = ( overIt * cos( turned ) + cross( ahead, overIt ) * sin( turned ) ) * sqrt( ( dropAt + dice.y ) / ${DROPS.toFixed(1)} );
  p += launch.xyz * pace * flown + outward * ( ${(FAN.bundle / 2).toFixed(4)} + ${FAN.disperse.toFixed(2)} * length( launch.xyz ) * flown );
  velocity += launch.xyz * pace * carried;`;

const QUAD = 'base.xy += ( side * corner.x * width * 0.5 + dir * ( corner.y > 0.5 ? 0.5 : -0.5 ) * min( width, 6.0 ) ) / halfRes * base.w;';
const QUAD_DROPS = /* glsl */ `// The card this record is drawn as today: what it covers is shared among the drops.
  float dropShare = ( 0.4 + 1.2 * dice.y ) * ${(CARD_PROFILE / PROFILE / DROPS).toFixed(4)} * width * ( len + min( width, 6.0 ) );
  float dropWidth = max( 1.5, 3.0 * look.x * ( 0.6 + 0.8 * dice.z ) * pixelsPerMetre / max( 0.1, head.w ) );
  // One too thin to carry its share even as solid white is drawn wider, never wider than long.
  float solid = ( 1.0 - exp( -depthOptical ) ) * min( 1.0, px / width ) * dropShare / 0.9;
  dropWidth = max( dropWidth, min( 0.5 * ( sqrt( len * len + 4.0 * solid ) - len ), max( 2.5, 0.5 * len ) ) );
  base.xy += ( side * corner.x * dropWidth * 0.5 + dir * ( corner.y > 0.5 ? 0.5 : -0.5 ) * dropWidth ) / halfRes * base.w;`;

/** The streaks' vertex text with a record drawn as its drops; off, the text itself. Before or after the mood's light alike. */
export function dropsVertex(vertex: string, on = boardDrops.on): string {
  if (!on) return vertex;
  for (const line of [PLACE, QUAD]) if (vertex.split(line).length !== 2) throw new Error('boardDrops: the streaks have no such line to change');
  const end = vertex.lastIndexOf('}');
  return `${vertex.slice(0, end)}
  // Each drop its own weight, the mean cover the card's.
  vAlpha = min( 0.95, vAlpha * dropShare / ( dropWidth * ( len + dropWidth ) ) );
}
`.replace(PLACE, () => PLACE_DROPS).replace(QUAD, () => QUAD_DROPS);
}

/** A drop's streak: round across, soft at both ends, fainter toward its tail. */
export const dropsFragment = /* glsl */ `
uniform vec3 sprayColor;
varying float vAlpha;
varying vec2 vCorner;
varying vec3 vLight;

void main() {
  float across = 1.0 - vCorner.x * vCorner.x;
  float ends = smoothstep( 0.0, 0.3, vCorner.y ) * ( 1.0 - smoothstep( 0.7, 1.0, vCorner.y ) );
  float alpha = vAlpha * across * ends * mix( 0.6, 1.0, vCorner.y );
  if ( alpha < 0.004 ) discard;
  gl_FragColor = vec4( sprayColor * vLight, alpha );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** A record's quads: `count` of the card today, each vertex's number telling the program which drop it is. */
export function recordQuads(geometry: InstancedBufferGeometry, count: number): void {
  const corner = new Float32Array(count * 8);
  const index: number[] = [];
  for (let k = 0; k < count; k += 1) {
    corner.set([-1, 0, 1, 0, -1, 1, 1, 1], k * 8);
    index.push(...[0, 1, 2, 2, 1, 3].map((v) => k * 4 + v));
  }
  geometry.setAttribute('corner', new BufferAttribute(corner, 2));
  geometry.setIndex(index);
}

/** Threads across one finger of the sheet, coarse and fine, and how often a second they break along their flight. */
const THREADS = [2.6, 6.5] as const;
const BREAKS = [110, 190] as const;

/** The sheet's threads: the same grid as the pane, its light the drops' own (the mood's with `?waterMood=bold`). */
export function threadsVertex(): string {
  return moodFanLight(/* glsl */ `
attribute vec2 curtain;
attribute float curtainFingers;
attribute float curtainSeed;
attribute float curtainFade;
attribute float curtainBorn;
uniform vec3 spraySunDirection;
uniform vec3 spraySunRadiance;
uniform float fanRich;
varying vec2 vCurtain;
varying float vFingers;
varying float vSeed;
varying float vBorn;
varying float vAlpha;
varying vec3 vLight;
${mistPars}
void main() {
  vCurtain = curtain;
  vFingers = curtainFingers;
  vSeed = curtainSeed;
  vBorn = curtainBorn;
  vAlpha = curtainFade;
  vec3 p = ( modelMatrix * vec4( position, 1.0 ) ).xyz;
  // Thick at the rail, thin where it tears: the sun gets through more and more of it.
  float depthOptical = 1.6 * ( 1.0 - 0.7 * curtain.y );
  if ( fanRich > 0.5 ) {
    float phase = 12.566370614 * henyeyGreenstein( dot( normalize( p - cameraPosition ), spraySunDirection ), 0.5 ) * 0.25;
    vLight = 0.45 + spraySunRadiance * ( 0.3 + 0.45 * phase );
  } else {
    vLight = vec3( 0.95 );
  }
  // The mood thins each drop because many lie over each other; the sheet is one layer, so it keeps more.
  vAlpha = sqrt( curtainFade * vAlpha );
  gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 );
}
`, 'streaks');
}

export const threadsFragment = /* glsl */ `
uniform vec3 sprayColor;
varying vec2 vCurtain;
varying float vFingers;
varying float vSeed;
varying float vBorn;
varying float vAlpha;
varying vec3 vLight;
float threadHash( float n ) { return fract( sin( n ) * 43758.5453 ); }
float threadNoise( float at, float which ) {
  float f = fract( at );
  float knot = floor( at );
  return mix( threadHash( knot * 7.31 + which * 3.17 ), threadHash( ( knot + 1.0 ) * 7.31 + which * 3.17 ), f * f * ( 3.0 - 2.0 * f ) );
}
// One layer of threads: the cover here, where the share "left" of the sheet should be left. Each thread wavers, thins
// and breaks at its own places, which fly out with the water that left the rail at vBorn.
float threads( float across, float breaks, float slant, float left ) {
  float lane = vCurtain.x * vFingers * across + vSeed * 7.0 + slant * vCurtain.y;
  float fine = fwidth( lane );
  // The threads lean on each other: they waver together, by up to a thread and a half.
  lane += 1.5 * threadNoise( vBorn * breaks * 0.22 + vCurtain.x * 3.0, across );
  float which = floor( lane );
  float own = threadHash( which * 12.9898 + across );
  float n = threadNoise( vBorn * breaks * ( 0.7 + 0.6 * own ) + own * 91.0, which );
  float body = smoothstep( 1.0 - left - 0.16, 1.0 - left + 0.16, 0.8 * n + 0.2 * own );
  float round = 1.0 - pow( abs( fract( lane ) * 2.0 - 1.0 ), 2.0 + 4.0 * left );
  round = mix( round, 1.0, smoothstep( 0.55, 1.0, left ) );
  // Threads finer than a pixel are their mean.
  return mix( body * round, left, smoothstep( 0.4, 0.9, fine ) );
}
void main() {
  float t = vCurtain.y;
  float side = min( vCurtain.x, 1.0 - vCurtain.x );
  // Whole at the rail, then torn, more at its two free ends.
  float left = 1.1 - 0.5 * smoothstep( 0.0, 0.4, t ) - 0.2 * smoothstep( 0.3, 1.0, t ) - 0.8 * ( 1.0 - smoothstep( 0.0, 0.24 + 0.06 * t, side ) );
  left = clamp( left, 0.0, 1.0 );
  float cover = 1.0 - ( 1.0 - threads( ${THREADS[0].toFixed(1)}, ${BREAKS[0].toFixed(1)}, 1.1, left ) ) * ( 1.0 - 0.8 * threads( ${THREADS[1].toFixed(1)}, ${BREAKS[1].toFixed(1)}, -1.7, left ) );
  float alpha = vAlpha * cover * 0.95 * ( 1.0 - smoothstep( 0.85, 1.0, t ) * 0.25 );
  if ( alpha < 0.01 ) discard;
  gl_FragColor = vec4( sprayColor * vLight, alpha );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
