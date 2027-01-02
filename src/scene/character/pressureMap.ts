import { BufferAttribute, Matrix4, Vector3, type Bone, type BufferGeometry, type Material, type Object3D, type SkinnedMesh } from 'three';
import { BONES } from '../rig/humanoidBones';
import { PLACES, WORKS } from '../rig/bodyLoad';
import { LivePressure, type FeetPress, type PressureNow } from '../rig/livePressure';

/**
 * `?pressure` (off by default, never in a room; docs/research/pressure-map/README.md): the surfer is drawn matte grey and every part takes the
 * colour of how hard it works, and two soles in the lower right corner show where the feet press. Drawing only.
 */

/** The one scale, for clips, films and the game alike (`tools/paint.py`): a share of what a grown person can hold, and its colour as the screen shows it. */
export const HEAT: readonly (readonly [number, number, number, number])[] = [[0, 196, 196, 196], [0.15, 250, 226, 196], [0.4, 250, 158, 78], [0.7, 222, 74, 26], [1, 122, 8, 10]];
export function heat(v: number): [number, number, number] {
  const k = Math.max(1, HEAT.findIndex(([at]) => at >= Math.min(1, Math.max(0, v)))), a = HEAT[k - 1], b = HEAT[k], t = (Math.min(1, Math.max(0, v)) - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map((i) => a[i] + (b[i] - a[i]) * t) as [number, number, number];
}

const SIDES = ['left', 'right'] as const;
const bell = (d: number, wide: number) => Math.exp(-0.5 * (d / wide) ** 2);
/** Which bone draws each of the places. */
const BONE_OF = PLACES.map((place) => {
  const [what, side] = place.split(' ') as [string, 'left' | 'right'];
  if (what === 'hips' || what === 'neck' || what === 'head') return BONES[what];
  return what === 'knuckle' ? BONES.hand[side].replace('Hand', 'HandMiddle1') : BONES[({ shoulder: 'arm', elbow: 'foreArm', hand: 'hand', hip: 'upLeg', knee: 'leg', ankle: 'foot', toe: 'toe' } as const)[what as 'hip']][side];
});

type Limb = 'trunk' | 'head' | `${'thigh' | 'shank' | 'foot' | 'arm' | 'rest'} ${'left' | 'right'}`;
export function limbOf(bone: string): Limb {
  for (const s of SIDES) {
    if (bone === BONES.upLeg[s]) return `thigh ${s}`;
    if (bone === BONES.leg[s]) return `shank ${s}`;
    if (bone === BONES.foot[s] || bone === BONES.toe[s]) return `foot ${s}`;
    if (bone === BONES.arm[s]) return `arm ${s}`;
    if (bone === BONES.foreArm[s] || bone.startsWith(BONES.hand[s])) return `rest ${s}`;
  }
  return bone === BONES.hips || bone === BONES.neck || (BONES.spine as readonly string[]).includes(bone) || SIDES.some((s) => bone === BONES.shoulder[s]) ? 'trunk' : 'head';
}

/**
 * How much of each joint's heat a place on the skin takes, `WORKS` in order and last whether it is painted at all (the face and the hair are
 * not): the bells of `tools/paint.py` along the limb it belongs to, in the resting pose.
 */
export function heatTaken(at: Vector3, limb: Limb, rest: (bone: string) => Vector3, out = new Float64Array(WORKS.length + 1)): Float64Array {
  out.fill(0);
  if (limb === 'head') return out;
  out[WORKS.length] = 1;
  const [what, side] = limb.split(' ') as [string, 'left' | 'right'], put = (joint: string, v: number) => { out[WORKS.indexOf(joint as never)] = v; };
  const along = (a: Vector3, b: Vector3) => { const way = b.clone().sub(a); return at.clone().sub(a).dot(way) / way.lengthSq(); };
  if (what === 'trunk') {
    put('back', bell(along(rest(BONES.hips), rest(BONES.neck)) - 0.18, 0.17));
    for (const s of SIDES) { put(`hip ${s}`, bell(at.distanceTo(rest(BONES.upLeg[s])), 0.1)); put(`shoulder ${s}`, bell(at.distanceTo(rest(BONES.arm[s])), 0.075)); }
  } else if (what === 'thigh') {
    const t = along(rest(BONES.upLeg[side]), rest(BONES.leg[side])); put(`hip ${side}`, bell(t, 0.28)); put(`knee ${side}`, bell(t - 0.85, 0.3));
  } else if (what === 'shank') {
    const t = along(rest(BONES.leg[side]), rest(BONES.foot[side])); put(`knee ${side}`, bell(t + 0.05, 0.2)); put(`ankle ${side}`, bell(t - 0.5, 0.32));
  } else if (what === 'foot') put(`ankle ${side}`, bell(along(rest(BONES.foot[side]), rest(BONES.toe[side])), 0.35));
  else if (what === 'arm') put(`shoulder ${side}`, bell(along(rest(BONES.arm[side]), rest(BONES.foreArm[side])), 0.32));
  return out;
}

/** The ten numbers of every corner of a mesh, written beside its places. Once a shape; an outfit changes the shape. */
function readied(mesh: SkinnedMesh): BufferGeometry {
  const { geometry, skeleton } = mesh;
  if (geometry.getAttribute('pressA')) return geometry;
  const names = skeleton.bones.map(({ name }) => name), limbs = names.map(limbOf), places = new Map(names.map((name, i) => [name, new Vector3().setFromMatrixPosition(new Matrix4().copy(skeleton.boneInverses[i]).invert())]));
  const rest = (name: string) => places.get(name)!, position = geometry.getAttribute('position'), index = geometry.getAttribute('skinIndex'), weight = geometry.getAttribute('skinWeight');
  const all = [0, 1, 2].map(() => new Float32Array(position.count * 4)), at = new Vector3(), one = new Float64Array(WORKS.length + 1);
  for (let i = 0; i < position.count; i += 1) {
    at.fromBufferAttribute(position, i).applyMatrix4(mesh.bindMatrix);
    for (let k = 0; k < 4; k += 1) {
      const w = weight.getComponent(i, k);
      if (!(w > 0)) continue;
      heatTaken(at, limbs[index.getComponent(i, k)] ?? 'head', rest, one);
      for (let j = 0; j < one.length; j += 1) all[j >> 2][i * 4 + (j & 3)] += w * one[j];
    }
  }
  ['pressA', 'pressB', 'pressC'].forEach((name, k) => geometry.setAttribute(name, new BufferAttribute(all[k], 4)));
  return geometry;
}

interface Uniforms { pmA: { value: number[] }; pmB: { value: number[] }; pmC: { value: number } }
const stops = HEAT.slice(1).map(([at, ...rgb], k) => `c = mix(c, vec3(${rgb.map((v) => (v / 255).toFixed(4)).join(', ')}), clamp((v - ${HEAT[k][0].toFixed(2)}) / ${(at - HEAT[k][0]).toFixed(2)}, 0.0, 1.0));`).join('\n');
/**
 * How a material says where it is cloth: a loose garment everywhere; the body's own skin where the suit painted on it lies (`surferMaterial.ts`),
 * with the suit's edge (m inside it) for the hem and the neck, and its seams.
 */
export function clothOf(fragment: string): { cover: string; edge: string; seam: string } {
  if (/uniform vec3 uCloth;/.test(fragment)) return { cover: '1.0', edge: '1.0', seam: '0.0' };
  if (/float garmentB\b/.test(fragment)) return { cover: 'clamp(garmentA + garmentB, 0.0, 1.0)', edge: 'max(vCoverage.x, vCoverage.y)', seam: 'seam' };
  return { cover: '0.0', edge: '1.0', seam: '0.0' };
}

/**
 * Draws a material in the map's colours, after everything else it does; its own look comes back where nothing is painted. Skin is light grey under
 * the heat. Clothes stay clothes: one dark grey with their own folds, hems and seams, and the heat lies over them at about half strength.
 */
function paint(material: Material, uniforms: Uniforms): void {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = function pressed(this: Material, shader, renderer) {
    before.call(this, shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    const { cover, edge, seam } = clothOf(shader.fragmentShader);
    shader.vertexShader = shader.vertexShader.replace('void main() {', 'attribute vec4 pressA, pressB, pressC;\nvarying vec4 vPressA, vPressB;\nvarying vec2 vPressC;\nvoid main() {\nvPressA = pressA; vPressB = pressB; vPressC = pressC.xy;');
    shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'uniform vec4 pmA, pmB;\nuniform float pmC;\nvarying vec4 vPressA, vPressB;\nvarying vec2 vPressC;\nvoid main() {')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
{
  vec4 a = vPressA * pmA, b = vPressB * pmB;
  float v = max(max(max(a.x, a.y), max(a.z, a.w)), max(max(max(b.x, b.y), max(b.z, b.w)), vPressC.x * pmC));
  vec3 c = vec3(${(HEAT[0][1] / 255).toFixed(4)});
  ${stops}
  float facing = max(0.0, normalize(vNormal).z) * (gl_FrontFacing ? 1.0 : 0.6);
  vec3 drawn = c * (0.62 + 0.38 * facing);
  float cloth = ${cover};
  if (cloth > 0.0) {
    // The folds are in the cloth's own normal; the light comes from above, a little beside the eye.
    vec3 smoothed = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0), folded = normalize(smoothed + 1.8 * (normal - smoothed));
    float lit = 0.42 + 0.58 * max(0.0, dot(folded, normalize(vec3(0.3, 0.6, 0.74))));
    float inside = ${edge}, wide = max(fwidth(inside), 0.0005);
    vec3 dress = vec3(0.30, 0.31, 0.33) * lit;
    dress = mix(dress, c * (0.35 + 0.65 * lit), 0.55 * smoothstep(0.04, 0.3, v));
    dress *= 1.0 - 0.45 * (1.0 - smoothstep(0.010, 0.010 + wide, inside));
    dress *= 1.0 - 0.4 * ${seam};
    drawn = mix(drawn, dress, cloth);
  }
  gl_FragColor.rgb = mix(gl_FragColor.rgb, drawn, smoothstep(0.35, 0.65, vPressC.y));
}`);
  };
  material.customProgramCacheKey = () => `${key}-pressure`;
  material.needsUpdate = true;
}

/** Everything of one surfer that the map paints. */
class HeatedBody {
  readonly uniforms: Uniforms = { pmA: { value: [0, 0, 0, 0] }, pmB: { value: [0, 0, 0, 0] }, pmC: { value: 0 } };
  readonly places = new Float64Array(PLACES.length * 3);
  private readonly bones: Bone[];
  private readonly root: Bone;
  constructor(root: Object3D, private readonly meshes: readonly SkinnedMesh[]) {
    const bones = new Map<string, Bone>();
    root.traverse((o) => { if ((o as Bone).isBone) bones.set(o.name, o as Bone); });
    this.bones = BONE_OF.map((name) => bones.get(name)!); this.root = bones.get(BONES.hips)!;
    for (const mesh of meshes) { readied(mesh); paint(mesh.material as Material, this.uniforms); }
  }
  read(): Float64Array {
    this.root.updateWorldMatrix(true, true);
    this.bones.forEach(({ matrixWorld: { elements: e } }, i) => { this.places[3 * i] = e[12]; this.places[3 * i + 1] = e[13]; this.places[3 * i + 2] = e[14]; });
    return this.places;
  }
  show(now: PressureNow | undefined): void {
    for (const mesh of this.meshes) readied(mesh);
    const { pmA, pmB, pmC } = this.uniforms, v = WORKS.map((k) => now?.share[k] ?? 0);
    for (let i = 0; i < 4; i += 1) { pmA.value[i] = v[i]; pmB.value[i] = v[i + 4]; }
    pmC.value = v[8];
  }
}

/** A bare sole: heel at 0, toes at 1, its half width outside and inside. */
const OUTSIDE = [[0, 0.02], [0.03, 0.09], [0.1, 0.125], [0.2, 0.125], [0.35, 0.115], [0.5, 0.125], [0.65, 0.16], [0.76, 0.175], [0.86, 0.165], [0.94, 0.12], [0.985, 0.05], [1, 0]];
const INSIDE = [[0, 0.02], [0.03, 0.09], [0.1, 0.12], [0.2, 0.105], [0.35, 0.06], [0.5, 0.055], [0.65, 0.12], [0.76, 0.17], [0.86, 0.185], [0.95, 0.16], [0.99, 0.08], [1, 0]];
/** A sole is deepest in colour with this many body weights on one foot. */
const SOLE_FULL = 1.2;

/** From above with the nose up: a regular surfer (left foot in front) has the toes to the right, +1, a goofy one to the left. */
export const toesTo = (goofy: boolean): 1 | -1 => (goofy ? -1 : 1);

/** The two soles in the corner, from above, nose up: where each presses, the load on it, and the scale of colours. */
export class SolesCorner {
  readonly canvas = document.createElement('canvas');
  private readonly draw: CanvasRenderingContext2D;
  private drawnAt = Number.NEGATIVE_INFINITY;
  private said = '';
  constructor() {
    const { canvas } = this;
    canvas.width = 300; canvas.height = 440; canvas.id = 'pressure-soles'; canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, { position: 'fixed', right: '16px', bottom: '16px', width: '150px', height: '220px', zIndex: '6', pointerEvents: 'none', borderRadius: '12px' });
    // Only over the ride itself: not over the pause, the menu or the settings (`#app[data-screen]`, App.ts).
    const only = document.createElement('style'); only.textContent = "#app[data-screen]:not([data-screen='ride']) ~ #pressure-soles { display: none !important; }";
    document.head.append(only);
    document.body.append(canvas);
    this.draw = canvas.getContext('2d')!;
  }
  set shown(on: boolean) { const display = on ? 'block' : 'none'; if (this.canvas.style.display !== display) this.canvas.style.display = display; }
  /** At most 20 times a second: `clock` in s. */
  update(now: PressureNow | undefined, goofy: boolean, clock: number): void {
    const said = now ? `${now.load.toFixed(2)} ${now.front.toFixed(2)} ${now.along.map((v) => v.toFixed(2)).join(' ')} ${goofy}` : `none ${goofy}`;
    if (said === this.said || (clock - this.drawnAt < 0.05 && clock >= this.drawnAt)) return;
    this.said = said; this.drawnAt = clock;
    const { draw: d } = this, W = 300, L = 150, sign = toesTo(goofy), css = (v: number) => `rgb(${heat(v).map(Math.round).join(',')})`;
    d.clearRect(0, 0, W, 440); d.fillStyle = 'rgba(246,246,244,.9)'; d.beginPath(); d.roundRect(0, 0, W, 440, 24); d.fill();
    d.fillStyle = '#dcdcd6'; d.beginPath(); d.moveTo(W / 2, -60); d.bezierCurveTo(W * 0.98, 60, W * 0.98, 330, W * 0.8, 372); d.lineTo(W * 0.2, 372); d.bezierCurveTo(W * 0.02, 330, W * 0.02, 60, W / 2, -60); d.save(); d.clip(); d.fillRect(0, 0, W, 440); d.restore();
    [[105, 22], [262, 4]].forEach(([y, turn], foot) => {
      const share = now ? (foot ? 1 - now.front : now.front) * now.load : 0, a = (turn * Math.PI) / 180;
      d.save(); d.translate(W / 2, y); d.rotate(-sign * a); d.scale(sign * L, foot ? L : -L); d.translate(-0.5, 0);
      d.beginPath(); OUTSIDE.forEach(([s, w], i) => (i ? d.lineTo(s, w) : d.moveTo(s, w))); [...INSIDE].reverse().forEach(([s, w]) => d.lineTo(s, -w)); d.closePath(); d.fillStyle = css(0); d.fill(); d.clip();
      if (share > 0) {
        const at = now!.along[foot], spot = d.createRadialGradient(at, 0, 0, at, 0, 0.33);
        for (let k = 0; k <= 6; k += 1) spot.addColorStop(k / 6, css((share / SOLE_FULL) * bell((k / 6) * 0.33, 0.11)));
        d.fillStyle = spot; d.fillRect(-0.1, -0.3, 1.2, 0.6);
      }
      d.restore();
      d.fillStyle = '#161616'; d.font = '600 30px system-ui, sans-serif'; d.textAlign = 'center'; d.fillText(now ? share.toFixed(1) : '–', W / 2, y + 62);
    });
    const bar = d.createLinearGradient(24, 0, W - 24, 0); for (const [at] of HEAT) bar.addColorStop(at, css(at)); d.fillStyle = bar; d.fillRect(24, 388, W - 48, 16);
    d.fillStyle = '#161616'; d.font = '22px system-ui, sans-serif'; d.textAlign = 'left'; d.fillText('rests', 24, 430); d.textAlign = 'right'; d.fillText('works hard', W - 24, 430);
  }
}

/** The whole map of the ride on the page: the numbers, the body's colours and the corner. */
export class PressureMap {
  readonly live = new LivePressure();
  private readonly corner = new SolesCorner();
  private body?: HeatedBody;
  private of?: object;
  update(surfer: { group: Object3D; painted: readonly SkinnedMesh[] } | undefined, press: FeetPress | undefined, state: { boardPosition: Vector3; boardQuaternion: { x: number; y: number; z: number; w: number }; phase: string; stance?: string }, time: number): void {
    this.corner.shown = true;
    if (!surfer) return;
    if (this.of !== surfer) { this.of = surfer; this.body = new HeatedBody(surfer.group, surfer.painted); this.live.reset(); }
    const q = state.boardQuaternion, goofy = state.stance === 'goofy';
    const now = this.live.update(this.body!.read(), state.phase === 'standing' ? press : undefined, state.boardPosition.toArray(), [q.x, q.y, q.z, q.w], goofy, time);
    this.body!.show(now); this.corner.update(now, goofy, time);
  }
  hide(): void { this.corner.shown = false; this.live.reset(); }
}
