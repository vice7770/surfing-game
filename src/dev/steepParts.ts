/**
 * Dev only: where the steep face's price in a picture comes from (`steepFilm=price&filmPrice=parts`): one held picture drawn in several forms by turns, each
 * eight at a time until the graphics card is done with them, after one that is not counted. From the sea of today's game up:
 * `old`: no wall, and every program as it is without `canyonFace`. `strip`: the wall is drawn, all the other programs still know nothing of it (right only where
 * the wall is out of the picture). `foam`: also what lies on the water asks for it (the foam's pieces, the front, the curl, the spray, the layer under water).
 * `blind`: also the sea's programs have the wall's part, but leave it no place. `corner`: a triangle that no wall's place comes near is told so by its corners, and its
 * pixels ask nothing. `now`: the wall as it is built. `few`: every wave from few triangles, near ones too; `whole`: from all of them, far ones and those out of the picture too. `open`: the same, all its waves see-through. `none`: no wall, the programs of `now`; `calm`: the sea's of a picture without one.
 * `away`: `now`, but for a picture that holds no water of any wall's strip whatever is drawn is told that none stands (its foam's motion too: in a held picture it does not run; in the game it would have to go on knowing the wall).
 * `told`: the same, the sea's pixels alone. `tight`: `now`, but the layer under the water looks for the wall's higher water as if none stood near the surfer: for its price where none does.
 * `mid`: the sea's own place is handed on for the pixel's middle, not for a point inside the triangle. `gone`: no pixel of the sea asks: its corners in a wall's place are let down out of sight instead (its edges are not shut: for its price only).
 * Three that take `now` apart where the wall is out of the picture: `own`: the sea's pixels ask with the place they had before (`vWaterWorld`), without the one handed on for the wall;
 * `kept`: they end early at no place, but could; `hid`: the wall's two meshes are not handed to the graphics card at all, and the sea still leaves them their place.
 * A name with `-bare`: without the live foam's pieces. (The live foam's own passes keep the wall's part in every form.) `filmForms=old,now,...` picks them.
 */
import { Frustum, Matrix4, type Box3, type Camera, type Material, type Mesh, type Object3D, type WebGLRenderer } from 'three';
import type { SteepStripMesh } from '../scene/SteepStripMesh';
import type { WaterSurface } from '../scene/WaterSurface';
import { steepLook } from '../scene/water/steepGlsl';
import { STEEP_AHEAD, STEEP_BACK, STEEP_LANE_SPACING, STEEP_SLOTS, STEEP_SLOT_FLOATS } from '../wave/steepMap';
import { breathe } from './devStepping';
import { apart } from './steepSame';

export const PARTS = ['old', 'strip', 'foam', 'blind', 'now', 'corner', 'whole', 'open', 'calm'] as const;

export interface PartsPage {
  renderer: WebGLRenderer;
  scene: Object3D;
  /** Of the held picture. */
  camera: Camera;
  water: WaterSurface;
  strip: SteepStripMesh;
  lanes: Float32Array;
  live?: { update(...rest: unknown[]): void; pieces: { show(place: undefined): void } };
  draw(): void;
  /** Takes the picture as it lies on the canvas, by its form's name. */
  keep?(form: string, canvas: HTMLCanvasElement): Promise<void>;
}

interface Text { vertexShader: string; fragmentShader: string }
const swap = (text: string, from: string, to: string): string => {
  if (text.split(from).length !== 2) throw new Error(`steepParts: not once in the program: ${from}`);
  return text.replace(from, () => to);
};
const HOLE = 'if ( steepShown > 0.5 && true && steepHole( vSteepOwn ) ) discard;', OWN = 'vSteepOwn = waterXZ;', VARYING = 'centroid varying vec2 vSteepOwn;', MAIN = 'void main() {', DOWN = 'if ( onSteep ) transformed = steepDrawn ? steepAt : vec3( 0.0, -50.0, 0.0 );';

/** The sea's program without the wall's place in it. */
function blind(text: Text): void { text.fragmentShader = swap(text.fragmentShader, HOLE, ''); }

/** The sea's program with no place handed on for the wall alone: at a wave's outline it would leave water out (`vSteepOwn`, `steepGlsl.ts`), so for its price only. */
function own(text: Text): void {
  text.vertexShader = swap(swap(text.vertexShader, VARYING, ''), OWN, '');
  text.fragmentShader = swap(text.fragmentShader, VARYING, '').replaceAll('vSteepOwn', 'vWaterWorld.xz');
}

/** The sea's program that can still end early, and never does. */
function kept(text: Text): void { text.fragmentShader = swap(text.fragmentShader, HOLE, 'if ( steepShown > 1.5 ) discard;'); }

/** The sea's own place for the pixel's middle. */
function mid(text: Text): void {
  text.vertexShader = swap(text.vertexShader, VARYING, VARYING.replace('centroid ', ''));
  text.fragmentShader = swap(text.fragmentShader, VARYING, VARYING.replace('centroid ', ''));
}

/** The sea's corners in a wall's place fifty metres down, and no question left for its pixels. */
function gone(text: Text): void {
  blind(text);
  text.vertexShader = swap(swap(text.vertexShader, MAIN, `bool goneAt( vec2 xz ) {
  for ( int slot = 0; slot < ${STEEP_SLOTS}; slot ++ ) {
    vec4 head = steepHead[ 2 * slot ], a, b;
    if ( head.y < 0.5 || xz.y < head.z || xz.y > head.w || xz.x < head.x + ${STEEP_LANE_SPACING}.5 || xz.x > head.x + ${STEEP_LANE_SPACING}.0 * ( head.y - 2.0 ) - 0.5 || ! steepLaneAt( slot, xz.x, a, b ) ) continue;
    float u = xz.y - a.x;
    if ( u > -${STEEP_BACK}.0 && u < a.y + ${STEEP_AHEAD}.0 ) return true;
  }
  return false;
}
${MAIN}`), DOWN, `${DOWN}\nelse if ( steepShown > 0.5 && goneAt( waterXZ ) ) transformed.y = -50.0;`);
}

/** What the sea's own programs are told of the wall: a word of their own, or `away` would take it from the foam too. One object for all views: a program once made keeps it. */
const told = { off: false, from: { value: 0 }, get value() { return this.off ? 0 : this.from.value; } };

/** What a form does to the sea's program. */
const SEAS: Record<string, (text: Text) => void> = { blind, corner, own, kept, mid, gone };

/** The sea's program in which a triangle's last corner says whether any wall's place is within `ROOM` of it: further than a triangle reaches. */
const ROOM = 2;
function corner(text: Text): void {
  text.vertexShader = swap(swap(text.vertexShader, MAIN, `flat out float vSteepNear;\n${MAIN}`), OWN, `${OWN}
vSteepNear = 0.0;
if ( steepShown > 0.5 ) for ( int slot = 0; slot < ${STEEP_SLOTS}; slot ++ ) {
  vec4 head = steepHead[ 2 * slot ];
  if ( head.y > 0.5 && waterXZ.y > head.z - ${ROOM}.0 && waterXZ.y < head.w + ${ROOM}.0 && waterXZ.x > head.x - ${ROOM}.0 && waterXZ.x < head.x + ${ROOM}.0 + ${STEEP_LANE_SPACING}.0 * head.y ) vSteepNear = 1.0;
}`);
  text.fragmentShader = swap(swap(text.fragmentShader, MAIN, `flat in float vSteepNear;\n${MAIN}`), HOLE, HOLE.replace('steepShown', 'vSteepNear'));
}

export async function priceParts(page: PartsPage, forms: readonly string[], rounds: number, log: (line: unknown) => Promise<void>, more: object): Promise<void> {
  const { renderer, scene, strip, lanes, live } = page, gl = renderer.getContext() as WebGL2RenderingContext, pixel = new Uint8Array(4), { width, height } = renderer.domElement;
  const water = page.water as unknown as { mesh: WaterSurface['mesh']; strip?: SteepStripMesh; wall: { own: boolean }; refreshSteep(): void; causticSource: Record<string, { value: number }>; setBeachShoreline(mode: 'surf'): void; steepUniforms: { steepShown: { value: number } } };
  // The ride's own water, see-through at its edge and its deep rows drawn first (`deepWater.ts`): with nobody in the water the page has neither.
  water.setBeachShoreline('surf');
  // Else the water makes itself another strip while `old` has taken this one out, and both are drawn from there on.
  water.refreshSteep = () => {};
  page.draw();
  const { material } = water.mesh, compile = material.onBeforeCompile, key = material.customProgramCacheKey.bind(material);
  // The sea's materials take `sea`'s word at a compile; the strip's own two, made of the same one, always have the wall's.
  let sea = 'now';
  const plain = <T>(make: () => T): T => { if (sea === 'plain' && !water.wall.own) water.strip = undefined; try { return make(); } finally { water.strip = strip; } };
  told.from = water.steepUniforms.steepShown;
  material.onBeforeCompile = function (shader, by) {
    plain(() => { compile.call(this, shader, by); });
    if (!water.wall.own && shader.uniforms.steepShown) shader.uniforms.steepShown = told;
    if (!water.wall.own) SEAS[sea]?.(shader);
  };
  material.customProgramCacheKey = () => `${plain(key)}${water.wall.own ? '' : `-told${SEAS[sea] ? `-${sea}` : ''}`}`;
  material.needsUpdate = true;
  const others = new Set<Material>();
  scene.traverse((object) => { for (const one of [(object as Mesh).material].flat()) if (one !== material && one?.customProgramCacheKey?.().includes('steep')) others.add(one); });
  let bare = false, asks = true;
  const share = strip.draw.bind(strip);
  const move = live?.update;
  if (live && move) live.update = (...rest) => { if (bare) live.pieces.show(undefined); else move.apply(live, rest); };
  /** Whether the picture holds any water of a wall's strip. */
  const holds = (): boolean => {
    const view = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(page.camera.projectionMatrix, page.camera.matrixWorldInverse)), { box } = strip as unknown as { box(slot: number): Box3 };
    return Array.from({ length: STEEP_SLOTS }, (_, slot) => strip.map.count(slot) > 0 && view.intersectsBox(box.call(strip, slot))).some(Boolean);
  };
  const put = (form: string): void => {
    const [name, foam] = form.split('-'), kind = ['old', 'strip', 'foam', 'calm'].includes(name) ? 'plain' : SEAS[name] ? name : 'now', ask = name !== 'old' && name !== 'strip';
    bare = foam === 'bare';
    if (kind !== sea) { sea = kind; material.needsUpdate = true; }
    if (ask !== asks) { asks = ask; steepLook.on = ask; for (const one of others) one.needsUpdate = true; }
    if (['old', 'none', 'calm'].includes(name)) strip.clear(); else strip.update((into) => into.set(lanes), true);
    if (!strip.live) water.steepUniforms.steepShown.value = 0;
    strip.sendAll = name === 'whole';
    // The water shares the waves out anew before every picture (`syncDeepWater`), so the form has its word there.
    strip.draw = (open) => {
      share(open || name === 'open');
      if (name === 'hid') for (const mesh of [strip.mesh, ...strip.mesh.children]) (mesh as Mesh).geometry.groups = [];
    };
    strip.draw();
    told.off = name === 'told' && !holds();
    if (name === 'away' && !holds()) strip.mesh.visible = false;
    water.causticSource.steepShown = name === 'tight' ? { value: 0 } : told.from;
  };
  const time = (form: string): number => {
    put(form);
    page.draw();
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    const t = performance.now();
    for (let n = 0; n < 8; n += 1) page.draw();
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    return (performance.now() - t) / 8;
  };
  const picture = (form: string): Uint8Array => { put(form); page.draw(); page.draw(); const into = new Uint8Array(4 * width * height); gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, into); void page.keep?.(form, renderer.domElement); return into; };
  // How many pixels are not the same as with the wall as it is built, and by how much at most; and kept as a picture, eight times as strong, where that is asked for.
  // The first pictures of a view are still settling far off, with or without a wall: let them pass.
  time('now');
  const now = picture('now'), differ: Record<string, unknown> = {}, shown: Record<string, number> = {};
  for (const form of forms) if (!form.endsWith('-bare')) {
    const seen = page.keep ? new ImageData(width, height) : undefined;
    differ[form] = apart(now, picture(form), width, seen);
    shown[form] = told.value;
    if (seen) { const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height; canvas.getContext('2d')!.putImageData(seen, 0, 0); void page.keep?.(`differ-${form}`, canvas); }
    await breathe();
  }
  put('now');
  const walls: object[] = [], held = holds();
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) if (strip.map.count(slot) > 0) walls.push({ x: [strip.map.from(slot), strip.map.to(slot)].map(Math.round), z: [2, 3].map((n) => Math.round(lanes[slot * STEEP_SLOT_FLOATS + n])), solid: strip.isSolid(slot) });
  await log({ ...more, walls, held, shown, pixels: width * height, others: others.size, differ });
  const took: Record<string, number[]> = Object.fromEntries(forms.map((form) => [form, []]));
  for (let n = 0; n < rounds; n += 1) {
    const order = n % 2 === 0 ? forms : [...forms].reverse();
    for (let k = 0; k < forms.length; k += 1) { const form = order[(k + n) % forms.length]; took[form].push(time(form)); }
    await breathe();
  }
  put('now');
  strip.draw = share;
  told.off = false;
  if (live && move) live.update = move;
  Object.assign(material, { onBeforeCompile: compile, customProgramCacheKey: key, needsUpdate: true });
  const middle = (list: number[]) => Number([...list].sort((a, b) => a - b)[list.length >> 1].toFixed(3)), first = forms[0];
  const against = (form: string) => { const base = form.endsWith('-bare') && took[`${first}-bare`] ? `${first}-bare` : first, list = took[form].map((v, n) => v - took[base][n]).sort((a, b) => a - b); return [0.25, 0.5, 0.75].map((q) => Number(list[Math.floor(q * (list.length - 1))].toFixed(3))); };
  await log({ ...more, parts: Object.fromEntries(forms.map((form) => [form, middle(took[form])])), over: first, against: Object.fromEntries(forms.filter((form) => form !== first).map((form) => [form, against(form)])) });
}
