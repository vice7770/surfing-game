/**
 * Dev only: where the steep face's price in a picture comes from (`steepFilm=price&filmPrice=parts`): one held picture drawn in several forms by turns, each
 * eight at a time until the graphics card is done with them, after one that is not counted. `none`: no wall. `all`: the wall. `hole`: its place left out of the
 * sea's grids and nothing drawn there. `corners`: its corners worked out and none of its pixels drawn. `asks`: every program asks for a wall, and the walls lie
 * 100 km off. `old`: no wall, and the programs as they are without `canyonFace`. `board`: the wall asks for the fine patch round the board too. A name with
 * `-bare`: the same without the live foam's pieces. And trials of a cheaper wall, each with what the one before it has: `solid`: solid water, before the rest and
 * from its foot back to its crest (`after`: after the deep rows); `live`: only the places that have a wave; `own`: a program for the wall alone; `split`: the sea's programs without what is the
 * wall's; `slim`: a corner's slope from one look at the sea, not five; `thin`: a station a metre; `calm`: no wall, and the sea's
 * programs of `split`. `filmForms=none,all,...` picks them.
 */
import type { BufferGeometry, Material, Mesh, Object3D, WebGLRenderer } from 'three';
import type { SteepStripMesh } from '../scene/SteepStripMesh';
import { createDeepMaterial } from '../scene/water/deepWater';
import { ON_STRIP, STRIP, STRIP_ROWS, steepLook } from '../scene/water/steepGlsl';
import { STEEP_SLOTS, STEEP_SLOT_FLOATS } from '../wave/steepMap';
import { breathe } from './devStepping';

export const PARTS = ['none', 'all', 'hole', 'corners', 'asks', 'old', 'none-bare', 'all-bare', 'hole-bare', 'corners-bare', 'board', 'solid', 'after', 'live', 'own', 'split', 'slim', 'thin', 'calm'] as const;

export interface PartsPage {
  renderer: WebGLRenderer;
  scene: Object3D;
  water: { mesh: Mesh; strip?: SteepStripMesh; withoutWash: <T>(make: () => T) => T; setBeachShoreline(mode: 'surf'): void; refreshSteep(): void };
  strip: SteepStripMesh;
  lanes: Float32Array;
  live?: { update(...rest: unknown[]): void; pieces: { show(place: undefined): void } };
  draw(): void;
  /** Takes the picture as it lies on the canvas, by its form's name. */
  keep?(form: string, canvas: HTMLCanvasElement): Promise<void>;
}

/** The strip's triangles from its foot back to its crest: from in front of the wall the nearest first. `every`: stations from one to the next. */
function footFirst(every = 1): number[] {
  const { stations } = STRIP, out: number[] = [];
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) for (let r = STRIP_ROWS - 2; r >= 0; r -= 1) for (let s = 0; s < stations - 1; s += every) {
    const a = (slot * STRIP_ROWS + r) * stations + s, b = a + every, c = a + stations, d = c + every;
    out.push(a, c, b, b, c, d);
  }
  return out;
}

interface Text { vertexShader: string; fragmentShader: string }
const swap = (text: string, from: string | RegExp, to: string): string => {
  const out = text.replace(from, () => to);
  if (out === text) throw new Error(`steepParts: not in the program: ${from}`);
  return out;
};
const ON = 'bool onSteep = onPatch > ' + ON_STRIP + ';';
const DECLARED = 'varying float vPatch;', SKIRT = 'varying float vWaterSkirt;';

/** The water's program for the wall alone: what asks whether this is the wall is answered. */
export function forWall(text: Text): void {
  text.vertexShader = swap(text.vertexShader, ON, 'const bool onSteep = true;');
  let f = swap(text.fragmentShader, `int( vPatch - ${ON_STRIP} )`, `int( steepWhose - ${ON_STRIP} )`);
  f = f.replace(/\bvPatch\b/g, '4.0').replace(/\bvWaterSkirt\b/g, '0.0');
  text.fragmentShader = swap(swap(f, DECLARED.replace('vPatch', '4.0'), `${DECLARED}\n#define steepWhose vPatch`), SKIRT.replace('vWaterSkirt', '0.0'), SKIRT);
}

/** The water's program for the sea alone: it leaves the wall its place, and knows no more of it. */
export function forSea(text: Text): void {
  text.vertexShader = swap(text.vertexShader, ON, 'const bool onSteep = false;');
  text.fragmentShader = text.fragmentShader.split(`vPatch > ${ON_STRIP}`).join('false').split(`vPatch < ${ON_STRIP}`).join('true');
}

/** A corner's height and slopes from one look at the sea's cubic water, and the four points beside it by its slopes. */
export function slim(text: Text): void {
  let v = swap(text.vertexShader, 'vec2 at = steepPoint( x, waterXZ.y, put );', 'vec3 steepSea = waterCarvedCubic( waterXZ );\n  vec2 at = vec2( put.x, put.y * steepSea.x + put.z );');
  v = swap(v, 'vec2 up = steepPoint( x, zUp, steepPut( lanesA, lanesB, order, zUp ) ), down = steepPoint( x, zDown, steepPut( lanesA, lanesB, order, zDown ) );',
    `vec3 putUp = steepPut( lanesA, lanesB, order, zUp ), putDown = steepPut( lanesA, lanesB, order, zDown );
  vec2 up = vec2( putUp.x, putUp.y * ( steepSea.x - steepSea.z * slopeBy.x ) + putUp.z ), down = vec2( putDown.x, putDown.y * ( steepSea.x + steepSea.z * slopeBy.x ) + putDown.z );`);
  for (const [name, n] of [['west', 0], ['east', 1]] as const) {
    v = swap(v, `vec2 ${name} = steepPoint( x${n}, z${n}, steepPut( lanesA, lanesB, order, z${n} ) );`,
      `vec3 put${n} = steepPut( lanesA, lanesB, order, z${n} );\n  vec2 ${name} = vec2( put${n}.x, put${n}.y * ( steepSea.x + dot( steepSea.yz, vec2( x${n}, z${n} ) - waterXZ ) ) + put${n}.z );`);
  }
  text.vertexShader = v;
}

export async function priceParts(page: PartsPage, forms: readonly string[], rounds: number, log: (line: unknown) => Promise<void>, more: object): Promise<void> {
  // The ride's own water, see-through at its edge and its deep rows drawn first (`deepWater.ts`): with nobody in the water the page has neither.
  page.water.setBeachShoreline('surf');
  // Else the water makes itself another strip while `old` has taken this one out, and both are drawn from there on.
  page.water.refreshSteep = () => {};
  page.draw();
  const { renderer, scene, water, strip, lanes } = page, { mesh } = strip, gl = renderer.getContext() as WebGL2RenderingContext;
  const material = mesh.material as Material, { geometry, renderOrder } = mesh, before = mesh.onBeforeRender, after = mesh.onAfterRender;
  const far = lanes.slice(), pixel = new Uint8Array(4), { width, height } = renderer.domElement;
  // The water's own material, and the deep rows' with it, takes `sea`'s word at a compile; the trial walls' materials, made of the same one, take their own.
  let sea: 'today' | 'split' | 'board' = 'today', wallAsks = false;
  const compile = material.onBeforeCompile.bind(material), key = material.customProgramCacheKey.bind(material);
  material.onBeforeCompile = (shader, by) => {
    compile(shader, by);
    if (wallAsks || !steepLook.on) return;
    if (sea === 'split') forSea(shader);
    // (The fine patch's own material has no such line.)
    if (sea === 'board') shader.fragmentShader = shader.fragmentShader.replace(`if ( vPatch < ${ON_STRIP} && groovePatchActive`, 'if ( groovePatchActive');
  };
  material.customProgramCacheKey = () => `${key()}${wallAsks || !steepLook.on ? '' : `-${sea}`}`;
  const wall = (name: string, ...changes: ((text: Text) => void)[]): Material => {
    const one = createDeepMaterial(material as never, (make) => { wallAsks = true; try { return water.withoutWash(make); } finally { wallAsks = false; } }), first = one.onBeforeCompile, own = one.customProgramCacheKey;
    one.onBeforeCompile = (shader, by) => { first.call(one, shader, by); for (const change of changes) change(shader); };
    one.customProgramCacheKey = () => `${own.call(one)}-${name}`;
    return one;
  };
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) far[slot * STEEP_SLOT_FLOATS] += 1e5;
  const front = geometry.clone() as BufferGeometry, thin = geometry.clone() as BufferGeometry, whole = wall('solid'), alone = wall('own', forWall), lean = wall('slim', forWall, slim);
  front.setIndex(footFirst());
  thin.setIndex(footFirst(2));
  const trials: Record<string, [Material, BufferGeometry]> = { solid: [whole, front], after: [whole, front], live: [whole, front], own: [alone, front], split: [alone, front], slim: [lean, front], thin: [lean, thin] };
  let last = 0;
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) if (lanes[slot * STEEP_SLOT_FLOATS + 1] > 0.5) last = slot + 1;
  const programs = new Set<Material>();
  scene.traverse((object) => { for (const one of [(object as Mesh).material].flat()) if (one?.customProgramCacheKey?.().includes('steep')) programs.add(one); });
  let cut = false, bare = false, draws = 0, old = false;
  mesh.onBeforeRender = (...rest) => { before.apply(mesh, rest); draws += 1; if (cut) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); } };
  mesh.onAfterRender = (...rest) => { after.apply(mesh, rest); if (cut) gl.disable(gl.SCISSOR_TEST); };
  const { live } = page, move = live?.update;
  if (live && move) live.update = (...rest) => { if (bare) live.pieces.show(undefined); else move.apply(live, rest); };
  const put = (form: string): void => {
    const [name, foam] = form.split('-');
    bare = foam === 'bare';
    cut = name === 'corners';
    const told = name === 'board' ? 'board' : ['split', 'slim', 'thin', 'calm'].includes(name) ? 'split' : 'today';
    if ((name === 'old') !== old || told !== sea) {
      old = name === 'old';
      sea = told;
      steepLook.on = !old;
      water.strip = old ? undefined : strip;
      for (const one of programs) one.needsUpdate = true;
    }
    const [dress, shape] = trials[name] ?? [material, geometry];
    mesh.material = dress as never;
    mesh.geometry = shape;
    mesh.renderOrder = name === 'after' ? -0.5 : trials[name] ? -2 : renderOrder;
    mesh.geometry.setDrawRange(0, name === 'hole' || name === 'asks' ? 0 : trials[name] && name !== 'solid' && name !== 'after' ? (last * shape.index!.count) / STEEP_SLOTS : Infinity);
    if (name === 'none' || name === 'old' || name === 'calm') strip.clear(); else strip.update((into) => into.set(name === 'asks' ? far : lanes), true);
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
  // How many pixels are not the same, and by how much at most; and kept as a picture, eight times as strong, where that is asked for.
  const apart = (a: Uint8Array, b: Uint8Array, form = '') => {
    let pixels = 0, most = 0, strong = 0;
    const seen = page.keep ? new ImageData(width, height) : undefined;
    for (let i = 0; i < a.length; i += 4) {
      const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
      if (d > 0) pixels += 1;
      if (d > 4) strong += 1;
      most = Math.max(most, d);
      if (seen) { const x = (i / 4) % width, y = height - 1 - Math.floor(i / 4 / width), o = 4 * (y * width + x); seen.data[o] = Math.min(255, 8 * d); seen.data[o + 1] = b[i + 1] >> 1; seen.data[o + 2] = b[i + 2] >> 1; seen.data[o + 3] = 255; }
    }
    if (seen && pixels) { const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height; canvas.getContext('2d')!.putImageData(seen, 0, 0); void page.keep?.(`differ-${form}`, canvas); }
    return { pixels, strong, most };
  };
  const all = picture('all'), none = picture('none'), against1: Record<string, unknown> = {};
  draws = 0;
  put('all');
  page.draw();
  const drawn = draws;
  for (const form of ['all', ...forms]) if (!form.endsWith('-bare') && form !== 'none' && !(form in against1)) { against1[form] = apart(['old', 'asks', 'calm'].includes(form) ? none : all, picture(form), form); await breathe(); }
  await log({ ...more, stripDraws: drawn, transparent: material.transparent, pixels: width * height, last, differ: against1, programs: [...programs].length, strips: water.mesh.children.filter((child) => child.name === 'steep face').length });
  const took: Record<string, number[]> = Object.fromEntries(forms.map((form) => [form, []]));
  for (let n = 0; n < rounds; n += 1) {
    const order = n % 2 === 0 ? forms : [...forms].reverse();
    for (let k = 0; k < forms.length; k += 1) { const form = order[(k + n) % forms.length]; took[form].push(time(form)); }
    await breathe();
  }
  put('all');
  if (live && move) live.update = move;
  const middle = (list: number[]) => Number([...list].sort((a, b) => a - b)[list.length >> 1].toFixed(3));
  const against = (form: string, base: string) => { const list = took[form].map((v, n) => v - took[base][n]).sort((a, b) => a - b); return [0.25, 0.5, 0.75].map((q) => Number(list[Math.floor(q * (list.length - 1))].toFixed(3))); };
  await log({ ...more, parts: Object.fromEntries(forms.map((form) => [form, middle(took[form])])), against: Object.fromEntries(forms.filter((form) => form !== 'none').map((form) => [form, against(form, form.endsWith('-bare') && took['none-bare'] ? 'none-bare' : 'none')])), rounds });
}
