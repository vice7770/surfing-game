/**
 * Dev only: the live foam's motion on made-up waves of three powers, side by side, with plain round dots
 * (`foam-live-sheet.html`). A script drives it: `foamSheet.run(steps)`, `foamSheet.draw(view)`, `foamSheet.measure(...)`.
 * `?play` lets it run by itself. Other switches: `waves=weak,middle,strong`, `width` (m of crest), `view`, `paint`.
 */
import { foamRelief } from './foamRelief';
import {
  Vector4,  DataUtils,  BufferAttribute, BufferGeometry, Color, DoubleSide, GLSL3, Mesh, PerspectiveCamera, Points, RawShaderMaterial, Scene, Sphere, Vector3, WebGLRenderer, type WebGLRenderTarget,
} from 'three';
import { FOAM_PACKED, FOAM_PILE_CELLS, FOAM_PILE_LEVELS, foamPilePars, foamWaterPars, pileCorners } from '../scene/foamLive/foamFill';
import { FoamMotion, type FoamFilling, type FoamForces } from '../scene/foamLive/foamMotion';
import { FOAM_LIVE_HEIGHT, FOAM_LIVE_PLACES, FOAM_LIVE_WIDTH, FOAM_RADIUS_UNIT, FOAM_STEP, foamPasses, foamPiecePars, foamTarget } from '../scene/foamLive/foamState';
import { FOAM_LAWS } from '../wave/foamEngine/foamBirths';
import { measureFoam, type FoamMeasure } from './foamMeasure';
import { FOAM_WAVES, FoamWave, FoamWaveFront } from './foamLiveWave';

const query = new URLSearchParams(location.search);
const HEAD = 'precision highp float;\nprecision highp int;\nprecision highp sampler2D;\n';

/** `cut`: only the pieces within so many metres of the middle. */
interface View { name: string; eye: [number, number, number]; to: [number, number, number]; fov: number; cut: number }
const VIEWS: Record<string, View> = {
  side: { name: 'side', eye: [14, 1.7, 0.8], to: [0, 0.6, 0.8], fov: 26, cut: 99 },
  cut: { name: 'cut', eye: [14, 1.7, 0.8], to: [0, 0.6, 0.8], fov: 26, cut: 0.2 },
  slant: { name: 'slant', eye: [8.5, 3.4, 10.5], to: [0, 0.3, 0.8], fov: 34, cut: 99 },
  strip: { name: 'strip', eye: [14, 1.9, 0.9], to: [0, 1.0, 0.9], fov: 11.5, cut: 0.2 },
  sidestrip: { name: 'sidestrip', eye: [14, 2.2, 0.9], to: [0, 0.9, 0.9], fov: 11.5, cut: 99 },
  film: { name: 'film', eye: [9.5, 3.6, 11.5], to: [0, 0.35, 0.6], fov: 30, cut: 99 },
  near: { name: 'near', eye: [3.2, 1.9, 6.2], to: [0, 0.45, 0.9], fov: 38, cut: 99 },
  ahead: { name: 'ahead', eye: [1.2, 1.9, 11], to: [0, 0.4, 0.8], fov: 34, cut: 99 },
};

const NOTHING = new Float32Array(8);

class Lane {
  readonly wave: FoamWave;
  readonly front: FoamWaveFront;
  readonly motion: FoamMotion;
  readonly scene = new Scene();
  readonly dots: RawShaderMaterial;
  private readonly sheet: BufferGeometry;
  private readonly cloud: BufferGeometry;
  steps = 0;
  private readonly slope: number;

  /** `name`: a wave of FOAM_WAVES, and `:0.15` behind it for another slope than the law's. */
  constructor(readonly name: string, width: number) {
    const [wave, slope] = name.split(':');
    this.wave = new FoamWave(FOAM_WAVES[wave]);
    this.front = new FoamWaveFront(this.wave, width, Number(slope ?? FOAM_LAWS.slope));
    this.motion = new FoamMotion(this.wave.uniforms, this.front.uniforms);
    this.slope = Number(slope ?? FOAM_LAWS.slope);
    this.cloud = new BufferGeometry();
    this.cloud.setDrawRange(0, 0);
    this.cloud.boundingSphere = new Sphere();
    this.dots = new RawShaderMaterial({
      glslVersion: GLSL3,
      uniforms: { ...this.motion.state.uniforms, ...this.motion.pile.uniforms, ...this.motion.pile.waterUniforms, view: { value: null }, lens: { value: null }, high: { value: 600 }, pace: { value: this.wave.pace }, crest: { value: 0 }, cut: { value: 99 }, paint: { value: 0 } },
      vertexShader: `${HEAD}${foamPiecePars}
uniform sampler2D foamPlace;
uniform sampler2D foamMove;
uniform mat4 view, lens;
uniform float high, pace, crest, cut;
out vec3 at;
out vec3 mid;
flat out vec4 move_;
flat out float part;
flat out float deep;
void main() {
  ivec2 slot = ivec2( gl_VertexID % ${FOAM_LIVE_WIDTH}, gl_VertexID / ${FOAM_LIVE_WIDTH} );
  vec4 place = texelFetch( foamPlace, slot, 0 );
  move_ = texelFetch( foamMove, slot, 0 );
  gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
  gl_PointSize = 1.0;
  mid = place.xyz;
  part = place.w / foamLife( move_ );
  if ( place.w < 0.0 || abs( place.x ) > cut ) return;
  vec4 seen = view * vec4( place.xyz - vec3( 0.0, 0.0, crest ), 1.0 );
  float r = foamRadius( move_ ) * ( part > 0.8 ? ( 1.0 - part ) * 5.0 : 1.0 ) * min( 1.0, 0.3 + place.w * 8.0 );
  deep = seen.z;
  gl_Position = lens * seen;
  gl_PointSize = max( 1.0, lens[1][1] * high * r / - seen.z );
}`,
      fragmentShader: `${HEAD}${foamPiecePars}${foamWaterPars}${foamPilePars}
in vec3 mid;
flat in vec4 move_;
flat in float part;
uniform mat4 view;
uniform float pace;
uniform int paint;
out vec4 colour;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float d = dot( p, p );
  if ( d > 1.0 ) discard;
  vec3 n = transpose( mat3( view ) ) * vec3( p.x, - p.y, sqrt( 1.0 - d ) );
  vec3 sun = normalize( vec3( 0.75, 0.6, - 0.15 ) );
  // Mostly the pile's own light (the advisor's): the slope of its top, how deep this point lies under it, and the foam toward the sun.
  vec2 slope;
  float over = mid.y + n.y * 0.05 - foamWaterAt( mid.xz, slope ).x;
#define TOP( q ) dot( foamPileAt( mid.xz + ( q ) ), vec4( 1.0 ) )
  vec4 pileHere = foamPileAt( mid.xz );
  float layer = foamLayerAt( mid.xz );
  float under = dot( pileHere, vec4( 1.0 ) ) - foamPileUnder( pileHere, layer, over );
  vec2 leans = vec2( TOP( vec2( 0.15, 0.0 ) ) - TOP( vec2( - 0.15, 0.0 ) ), TOP( vec2( 0.0, 0.15 ) ) - TOP( vec2( 0.0, - 0.15 ) ) ) / 0.3 + slope;
  vec3 pile = normalize( vec3( - leans.x, 1.0, - leans.y ) + 0.35 * n );
  float shade = 0.0;
  for ( int i = 1; i <= 3; i ++ ) {
    vec3 q = mid + sun * 0.16 * float( i * i );
    vec4 there = foamPileAt( q.xz );
    vec2 lean;
    shade += clamp( ( dot( there, vec4( 1.0 ) ) - ( q.y - foamWaterAt( q.xz, lean ).x ) ) / 0.15, 0.0, 1.0 );
  }
  float sky = exp( - under / 0.2 );
  float light = 0.05 + sky * ( 0.2 + 0.14 * pile.y ) + 0.62 * exp( - 0.9 * shade ) * max( 0.0, dot( pile, sun ) );
  vec3 c = vec3( 0.95, 0.98, 1.0 );
  if ( paint == 1 ) {
    // Against the pace: red runs ahead of the wave, blue stays behind it.
    float s = ( move_.z - pace ) / pace;
    c = s > 0.0 ? mix( vec3( 1.0 ), vec3( 1.0, 0.12, 0.05 ), min( 1.0, s * 2.0 ) ) : mix( vec3( 1.0 ), vec3( 0.05, 0.25, 1.0 ), min( 1.0, - s * 1.4 ) );
  } else if ( paint == 2 ) c = mix( vec3( 1.0, 0.95, 0.5 ), vec3( 0.35, 0.05, 0.5 ), clamp( part, 0.0, 1.0 ) );
  colour = vec4( pow( c * light, vec3( 1.0 / 2.2 ) ), 1.0 );
}`,
    });
    const dots = new Points(this.cloud, this.dots);
    dots.frustumCulled = false;
    this.scene.add(dots);
    this.sheet = new BufferGeometry();
    const { nz } = this.wave;
    this.sheet.setAttribute('position', new BufferAttribute(new Float32Array(nz * 2 * 3), 3));
    const index: number[] = [];
    for (let j = 0; j + 1 < nz; j += 1) index.push(2 * j, 2 * j + 1, 2 * j + 2, 2 * j + 2, 2 * j + 1, 2 * j + 3);
    this.sheet.setIndex(index);
    this.sheet.boundingSphere = new Sphere();
    const water = new Mesh(this.sheet, new RawShaderMaterial({
      glslVersion: GLSL3, side: DoubleSide, uniforms: { view: this.dots.uniforms.view, lens: this.dots.uniforms.lens, crest: this.dots.uniforms.crest },
      vertexShader: `${HEAD}in vec3 position; uniform mat4 view, lens; uniform float crest; out vec3 at;
void main() { at = position; gl_Position = lens * view * vec4( position - vec3( 0.0, 0.0, crest ), 1.0 ); }`,
      fragmentShader: `${HEAD}in vec3 at; out vec4 colour;
void main() { vec3 n = normalize( cross( dFdx( at ), dFdy( at ) ) ); vec2 line = abs( fract( at.xz + 0.5 ) - 0.5 ) / fwidth( at.xz );
  colour = vec4( pow( vec3( 0.03, 0.13, 0.19 ) * ( 0.7 + 0.5 * abs( n.y ) ) + 0.03 * ( 1.0 - min( 1.0, min( line.x, line.y ) ) ), vec3( 1.0 / 2.2 ) ), 1.0 ); }`,
    }));
    water.frustumCulled = false;
    this.scene.add(water);
  }

  step(): void {
    this.steps += 1;
    this.wave.at(this.steps * FOAM_STEP);
    this.front.update(this.wave.time);
    // The law has one slope for all; here each lane has its own turn with it.
    this.motion.forces.slope = this.slope;
    this.motion.step(renderer, this.wave.time, NOTHING, 0, { x: 5, y: 3, z: this.wave.crest + 8 }, { middle: { x: 0, z: this.wave.crest - 3 } });
  }

  draw(view: View, x: number, width: number, height: number, paint: number, y = 0): void {
    const camera = new PerspectiveCamera(view.fov, width / height, 0.1, 200);
    camera.position.set(...view.eye);
    camera.lookAt(new Vector3(...view.to));
    camera.updateMatrixWorld();
    const { uniforms } = this.dots;
    uniforms.view.value = camera.matrixWorldInverse;
    uniforms.lens.value = camera.projectionMatrix;
    uniforms.high.value = height;
    uniforms.crest.value = this.wave.crest;
    uniforms.cut.value = view.cut;
    uniforms.paint.value = paint;
    this.cloud.setDrawRange(0, FOAM_LIVE_PLACES);
    const { position } = this.sheet.attributes;
    for (let j = 0; j < this.wave.nz; j += 1) {
      const z = this.wave.uniforms.waterGrid.value.y + j * this.wave.uniforms.waterGrid.value.z;
      const y = this.wave.surface[2 * j * this.wave.nx];
      position.setXYZ(2 * j, -16, y, z);
      position.setXYZ(2 * j + 1, view.cut < 9 ? 0 : this.front.width / 2 + 1.5, y, z);
    }
    position.needsUpdate = true;
    renderer.setViewport(x, y, width, height);
    renderer.setScissor(x, y, width, height);
    renderer.setClearColor(SKY, 1);
    renderer.clear();
    renderer.render(this.scene, camera);
  }

  /** The pieces themselves: place, age, speed, kind and radius. */
  read(): { place: Float32Array; move: Float32Array } {
    const place = new Float32Array(FOAM_LIVE_PLACES * 4);
    const move = new Float32Array(FOAM_LIVE_PLACES * 4);
    renderer.readRenderTargetPixels(this.motion.state.present, 0, 0, FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT, place, undefined, 0);
    renderer.readRenderTargetPixels(this.motion.state.present, 0, 0, FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT, move, undefined, 1);
    return { place, move };
  }
}

const renderer = new WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
const SKY = new Color(0.32, 0.4, 0.46);
renderer.autoClear = false;
document.body.appendChild(renderer.domElement);
const names = (query.get('waves') ?? 'weak,middle,strong').split(',');
const lanes = names.map((name) => new Lane(name, Number(query.get('width') ?? 8)));
const size = { width: Number(query.get('w') ?? 1920), height: Number(query.get('h') ?? 560) };
renderer.setSize(size.width, size.height);

/** All lanes in one picture, `rows` rows of them. */
function draw(name = 'side', paint = 0, rows = 1): void {
  const columns = Math.ceil(lanes.length / rows);
  const width = Math.floor(size.width / columns), height = Math.floor(size.height / rows);
  renderer.setRenderTarget(null);
  renderer.setScissorTest(true);
  lanes.forEach((lane, i) => lane.draw(VIEWS[name], (i % columns) * width, width, height, paint, size.height - (Math.floor(i / columns) + 1) * height));
  renderer.setScissorTest(false);
}

/** One moment under the other: `count` of them, `every` steps apart, each lane a column. */
function strip(name = 'cut', paint = 1, count = 6, every = 9): void {
  const width = Math.floor(size.width / lanes.length), height = Math.floor(size.height / count);
  for (let row = 0; row < count; row += 1) {
    for (let s = 0; s < every; s += 1) for (const lane of lanes) lane.step();
    renderer.setRenderTarget(null);
    renderer.setScissorTest(true);
    lanes.forEach((lane, i) => lane.draw(VIEWS[name], i * width, width, height, paint, size.height - (row + 1) * height));
    renderer.setScissorTest(false);
  }
}

/**
 * How uneven a mass is, by length: `thick(x, a)` is the foam's thickness at `x` m along the crest and `a` m ahead of it, over
 * 8 m of crest in cells of 10 cm. What a blur of 20 cm shows and one of 50 doesn't, then 50 to 100 and 100 to 250, as shares of the
 * mean over the front half of `length`; the same for how far its edge runs out, in shares of the length; and the share of hollows (under a third of the mean).
 */
export function bands(thick: Float64Array, nx: number, from: number, cell: number, length: number): { top: number[]; edge: number[]; hollows: number } {
  const nz = thick.length / nx;
  const blur = (data: Float64Array, width: number, wide: number, across: boolean) => {
    const r = Math.max(0, Math.round((wide / cell - 1) / 2)), out = new Float64Array(data.length), high = data.length / width;
    for (let j = 0; j < high; j += 1) for (let i = 0; i < width; i += 1) {
      let sum = 0, n = 0;
      for (let k = -r; k <= r; k += 1) { const x = across ? i + k : i, z = across ? j : j + k; if (x >= 0 && x < width && z >= 0 && z < high) { sum += data[z * width + x]; n += 1; } }
      out[j * width + i] = sum / n;
    }
    return out;
  };
  const inside: number[] = [];
  for (let j = 0; j < nz; j += 1) for (let i = 0; i < nx; i += 1) { const a = from + (j + 0.5) * cell; if (a > 0 && a < 0.55 * length) inside.push(j * nx + i); }
  const mean = inside.reduce((sum, n) => sum + thick[n], 0) / inside.length;
  const both = (wide: number) => blur(blur(thick, nx, wide, true), nx, wide, false);
  const sizes = [0.2, 0.5, 1, 2.5];
  const tops = sizes.map(both);
  // What the lens itself does from crest to toe is no unevenness: each distance from the crest against its own mean.
  const flat = tops.map((map) => { const out = Float64Array.from(map); for (let j = 0; j < nz; j += 1) { let m = 0; for (let i = 0; i < nx; i += 1) m += map[j * nx + i] / nx; for (let i = 0; i < nx; i += 1) out[j * nx + i] -= m; } return out; });
  const rms = (list: number[]) => Math.sqrt(list.reduce((sum, v) => sum + v * v, 0) / list.length);
  const line = new Float64Array(nx);
  const fine = tops[0];
  for (let i = 0; i < nx; i += 1) for (let j = nz - 1; j >= 0; j -= 1) if (fine[j * nx + i] > mean / 4) { line[i] = from + j * cell; break; }
  const lines = sizes.map((wide) => blur(line, nx, wide, true));
  const r3 = (v: number) => +v.toFixed(2);
  return {
    top: [0, 1, 2].map((k) => r3(rms(inside.map((n) => flat[k][n] - flat[k + 1][n])) / mean)),
    edge: [0, 1, 2].map((k) => r3(rms(Array.from(line, (_, i) => lines[k][i] - lines[k + 1][i])) / length)),
    hollows: r3(inside.filter((n) => fine[n] < mean / 3).length / inside.length),
  };
}

const median = (values: number[]) => values.length ? values.sort((a, b) => a - b)[values.length >> 1] : Number.NaN;

/**
 * Follow the pieces for `seconds` and say what the mass is like, in the frame that runs with the wave: how high and long,
 * how fast its top runs, how long a piece takes for one turn, how uneven it is.
 */
function measure(seconds = 3, every = 3): Record<string, number | string>[] {
  return lanes.map((lane) => {
    const { wave } = lane;
    const law = lane.front.asked, least = law.depth / 3;
    // A turn: from its birth, forward over the front and back past the place against the crest where it began.
    const began = new Float32Array(FOAM_LIVE_PLACES).fill(Number.NaN), clock = new Float32Array(FOAM_LIVE_PLACES), most = new Float32Array(FOAM_LIVE_PLACES);
    const turns: number[] = [];
    let seen = 0, once = 0;
    const ages = new Float32Array(FOAM_LIVE_PLACES).fill(-1);
    const sums = { alive: 0, height: [] as number[], tall: [] as number[], length: [] as number[], top: [] as number[], bottom: [] as number[], area: [] as number[], full: [] as number[], holes: 0, columns: 0, rough: [] as number[], middleZ: 0, middleY: 0, eddy: [] as number[], edge: [] as number[], relief: [] as number[], crown: [] as number[] };
    const samples = Math.round((seconds * 60) / every);
    const byLength: ReturnType<typeof bands>[] = [];
    for (let s = 0; s < samples; s += 1) {
      for (let k = 0; k < every; k += 1) lane.step();
      const { place, move } = lane.read();
      // Columns 25 cm wide along the way it runs and half a metre along the crest, over the middle 4 m: volume, top and speeds.
      const NZ = 80, NX = 8, W = 0.25;
      const volume = new Float64Array(NX * NZ), tops: number[][] = Array.from({ length: NX * NZ }, () => []);
      let alive = 0;
      const thin = new Float64Array(80 * 200);
      // The same in columns of 25 cm both ways over 8 m, for how ragged the edge and the top are.
      const FX = 32, fine = new Float64Array(FX * NZ);
      const rows: [number, number, number, number, number, number, number, number][] = [];
      for (let i = 0; i < FOAM_LIVE_PLACES; i += 1) {
        if (place[4 * i + 3] < 0) continue;
        alive += 1;
        const x = place[4 * i], ahead = place[4 * i + 2] - wave.crest;
        const over = place[4 * i + 1] - bilinear(wave, place[4 * i + 2]);
        const radius = (move[4 * i + 3] % 1) * 0.5;
        const own = (4.18879 * radius ** 3) / FOAM_PACKED;
        const fz = Math.floor((ahead + 12) / W), fx = Math.floor((x + 4) / W);
        if (fz >= 0 && fz < NZ && fx >= 0 && fx < FX) fine[fz * FX + fx] += own / (W * W);
        const tx = Math.floor((x + 4) / 0.1), tz = Math.floor((ahead + 8) / 0.1);
        if (tx >= 0 && tx < 80 && tz >= 0 && tz < 200) thin[tz * 80 + tx] += own / 0.01;
        if (Math.abs(x) >= 2) continue;
        rows.push([i, ahead, over, place[4 * i + 1], move[4 * i + 2], own, move[4 * i], move[4 * i + 1]]);
        const cz = Math.floor((ahead + 12) / W), cx = Math.floor((x + 2) / 0.5);
        if (cz < 0 || cz >= NZ || cx < 0 || cx >= NX) continue;
        volume[cz * NX + cx] += own;
        tops[cz * NX + cx].push(over);
      }
      sums.alive += alive / samples;
      byLength.push(bands(thin, 80, -8, 0.1, law.length));
      const spread = (list: number[]) => { const mean = list.reduce((a, b) => a + b, 0) / list.length; return [Math.sqrt(list.reduce((a, b) => a + (b - mean) ** 2, 0) / list.length), mean]; };
      const edges: number[] = [], mids: number[] = [];
      // The top of the foam over the flat water ahead, against the wave's height: in each half metre of crest the height a hundredth of its foam lies above.
      const slices: [number, number][][] = Array.from({ length: NX }, () => []);
      for (const [i, , , y, , own] of rows) slices[Math.floor((place[4 * i] + 2) / 0.5)].push([y, own]);
      sums.crown.push(slices.reduce((sum, slice) => {
        slice.sort((a, b) => b[0] - a[0]);
        let above = 0;
        const part = slice.reduce((a, [, own]) => a + own, 0) / 100;
        return sum + (slice.find(([, own]) => (above += own) > part)?.[0] ?? 0) / NX;
      }, 0) / wave.shape.height);
      for (let fx = 0; fx < FX; fx += 1) {
        for (let fz = NZ - 1; fz >= 0; fz -= 1) if (fine[fz * FX + fx] > least) { edges.push(fz * W); break; }
        // The foam over the first half of the law's length, crest to face.
        let sum = 0, count = 0;
        for (let fz = Math.floor(12 / W); fz < (12 + 0.5 * law.length) / W; fz += 1) { sum += fine[fz * FX + fx]; count += 1; }
        mids.push(sum / count);
      }
      sums.edge.push(spread(edges)[0] / law.length);
      const [uneven, usual] = spread(mids);
      sums.relief.push(uneven / usual);
      // Loose foam's thickness in each column, m ; the mass is where it is a third of the mean thickness by the law and more.
      const thick = Array.from(volume, (v) => v / (W * 0.5));
      const top = tops.map((list) => list.length > 3 ? list.sort((a, b) => a - b)[Math.floor(list.length * 0.95)] : 0);
      let area = 0, longest = 0, high: number[] = [];
      const inMass = new Uint8Array(NX * NZ);
      for (let cx = 0; cx < NX; cx += 1) {
        // The mass: from its leading edge back to where it first thins out over half a metre.
        let from = -1, to = -1, thin = 0;
        for (let cz = NZ - 1; cz >= 0; cz -= 1) {
          const t = thick[cz * NX + cx];
          if (from < 0) { if (t > least) from = to = cz; continue; }
          if (t > least) { to = cz; thin = 0; } else if ((thin += 1) >= 2) break;
        }
        if (from < 0) continue;
        longest += (from - to + 1) * W / NX;
        for (let cz = to; cz <= from; cz += 1) {
          const n = cz * NX + cx;
          area += thick[n] * W / NX;
          inMass[n] = 1;
          high.push(top[n]);
          sums.columns += 1;
          if (thick[n] < least) sums.holes += 1;
        }
      }
      if (high.length) {
        high = high.sort((a, b) => a - b);
        sums.height.push(high[Math.floor(high.length * 0.5)]);
        sums.tall.push(high[Math.floor(high.length * 0.95)]);
        const mean = high.reduce((a, b) => a + b, 0) / high.length;
        sums.rough.push(Math.sqrt(high.reduce((a, b) => a + (b - mean) ** 2, 0) / high.length) / mean);
      }
      sums.length.push(longest);
      sums.area.push(area);
      let mz = 0, my = 0, m = 0, up = 0, upM = 0, low = 0, lowM = 0, vx2 = 0, vy1 = 0, vy2 = 0;
      for (const [i, ahead, over, y, vz, own, vx, vy] of rows) {
        const x = place[4 * i];
        const cz = Math.floor((ahead + 12) / W);
        if (cz < 0 || cz >= NZ) continue;
        let mine = false;
        for (let cx = 0; cx < NX && !mine; cx += 1) mine = inMass[cz * NX + cx] === 1;
        if (!mine) continue;
        mz += own * ahead; my += own * y; m += own; vx2 += own * vx * vx; vy1 += own * vy; vy2 += own * vy * vy;
        // The advisor's own measure: ahead of the crest, over the first 0.8 of the length, by the height in the foam of its own column.
        const h = fine[cz * FX + Math.floor((x + 4) / W)];
        if (ahead < 0 || ahead > 0.8 * law.length || h < 0.05) continue;
        if (over > 0.75 * h && over < 1.3 * h) { up += vz; upM += 1; }
        if (over < 0.2 * h) { low += vz; lowM += 1; }
      }
      if (upM) sums.top.push(up / upM / wave.pace);
      if (lowM) sums.bottom.push(low / lowM / wave.pace);
      if (m) { sums.middleZ += mz / m / samples; sums.middleY += my / m / samples; sums.eddy.push(Math.sqrt((vx2 + vy2 - (vy1 * vy1) / m) / m / 2)); }
      for (const [i, ahead, , , , own] of rows) {
        const age = place[4 * i + 3];
        if (age < ages[i]) { began[i] = most[i] = ahead; clock[i] = 0; if (s > 0) seen += own; }
        ages[i] = age;
        if (Number.isNaN(began[i])) continue;
        clock[i] += every / 60;
        most[i] = Math.max(most[i], ahead);
        if (most[i] > began[i] + 0.15 && ahead < began[i]) { turns.push(clock[i]); once += own; began[i] = Number.NaN; }
      }
      for (let i = 0; i < FOAM_LIVE_PLACES; i += 1) if (place[4 * i + 3] < 0) ages[i] = 99;
    }
    const r = (v: number, d = 2) => Number(v.toFixed(d));
    return {
      wave: lane.name, kW: r(wave.power / 1000), pace: r(wave.pace), waveHeight: wave.shape.height, alive: Math.round(sums.alive),
      lawMass: r(law.mass), lawLength: r(law.length),
      height: r(median(sums.height)), tall: r(median(sums.tall)), length: r(median(sums.length)), area: r(median(sums.area)), top: r(median(sums.top)), bottom: r(median(sums.bottom)),
turn: r(median(turns)), turned: r(once / Math.max(1e-9, seen)), eddy: r(median(sums.eddy)), lawEddy: r(law.eddy), made: r(seen / (((samples - 1) * every) / 60) / 4), lawMade: r(law.made), rough: r(median(sums.rough)), crown: r(median(sums.crown)), edge: r(median(sums.edge)), relief: r(median(sums.relief)), lumps: [0, 1, 2].map((k) => r(median(byLength.map(({ top }) => top[k])))).join('/'), fingers: [0, 1, 2].map((k) => r(median(byLength.map(({ edge }) => edge[k])))).join('/'), hollows: r(median(byLength.map(({ hollows }) => hollows))), holes: r(sums.holes / Math.max(1, sums.columns)), middle: `${r(sums.middleZ)}, ${r(sums.middleY)}`,
    };
  });
}

function bilinear(wave: FoamWave, z: number): number {
  const g = Math.min(wave.nz - 1.001, Math.max(0, (z - wave.uniforms.waterGrid.value.y) / wave.uniforms.waterGrid.value.z));
  const j = Math.floor(g), t = g - j;
  return wave.surface[2 * j * wave.nx] * (1 - t) + wave.surface[2 * (j + 1) * wave.nx] * t;
}

/** Wait until the card has done all it was given. */
/** Wait until the card has done all that `target` waits for: reading one of its pixels back needs the drawing before it. */
function settle(target: WebGLRenderTarget): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  renderer.setRenderTarget(target);
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, new Float32Array(4));
  renderer.setRenderTarget(null);
}

/**
 * The time of each pass on the card, ms: `many` of the same in a row, against the clock. `least` of five tries, because the
 * machine is shared. Between two of the same a one-pixel target is cleared: without that the card sees many full pictures in
 * one go, each hiding the last, and works out only the last. `whole` is a full step, all passes in their order.
 */
function time(lane = lanes[0], many = 100, only?: string[], points_: Record<string, number> = {}): Record<string, number> {
  const { motion } = lane;
  const { passes, targets } = motion.parts;
  const between = foamTarget(1, 1, 1);
  const clock = (target: () => WebGLRenderTarget, run: () => void) => {
    let best = Infinity, asked = Infinity;
    for (let go = 0; go < 5; go += 1) {
      settle(target());
      const from = performance.now();
      run();
      asked = Math.min(asked, performance.now() - from);
      settle(target());
      best = Math.min(best, performance.now() - from);
    }
    return [best / many, asked / many];
  };
  const out: Record<string, number> = {};
  const points: Record<string, number> = { count: 2 * FOAM_LIVE_PLACES, map: 24 * lane.front.rows, ...points_ };
  for (const [name, pass] of Object.entries(passes)) {
    if (only && !only.includes(name)) continue;
    const how = { points: points[name], clear: name in points };
    out[name] = clock(() => targets[name] as WebGLRenderTarget, () => foamPasses(renderer, () => { for (let i = 0; i < many; i += 1) { renderer.setRenderTarget(between); renderer.clear(); pass.draw(renderer, targets[name] as WebGLRenderTarget, how); } }))[0];
  }
  if (only && !only.includes('whole')) return out;
  const eye = { x: 5, y: 3, z: lane.wave.crest + 8 };
  [out.whole, out.askedOnProcessor] = clock(() => motion.state.present, () => { for (let i = 0; i < many; i += 1) motion.step(renderer, lane.wave.time, NOTHING, 0, eye, { middle: { x: 0, z: lane.wave.crest - 3 } }); });
  between.dispose();
  for (const name of Object.keys(out)) out[name] = Number(out[name].toFixed(3));
  return out;
}

const sheet = {
  lanes, renderer, draw, strip, measure, time,
  bands,
  /** The look builder's own measure (`foamMeasure`), the middle of a look every half second, over 8 m of crest. */
  look(seconds = 4): Record<string, string>[] {
    return lanes.map((lane) => {
      const { wave } = lane, all: FoamMeasure[] = [];
      for (let n = 0; n < 2 * seconds; n += 1) {
        for (let k = 0; k < 30; k += 1) lane.step();
        const { place, move } = lane.read();
        all.push(measureFoam(place, move, { from: -4, to: 4, z: () => wave.crest, water: (_, z) => bilinear(wave, z) }));
      }
      const mid = (of: (m: FoamMeasure) => number, digits = 1) => median(all.map(of)).toFixed(digits);
      return {
        pieces: mid((m) => m.pieces, 0), across: [0, 1, 2].map((k) => mid((m) => 100 * m.across[k])).join('/'), foam: mid((m) => m.foam, 2), stands: [0, 1].map((k) => mid((m) => m.stands[k], 0)).join('/'),
        fills: mid((m) => (10000 * m.deep) / m.stands[0], 0), top: [0, 1, 2, 3].map((k) => mid((m) => m.top[k])).join('/'), toe: [0, 1, 2, 3].map((k) => mid((m) => m.toe[k], 0)).join('/'), hollows: mid((m) => 100 * m.hollows),
      };
    });
  },
  /**
   * How long a lump holds together, over 6 m of crest: `stir`, how fast a piece goes past the ones within 15 cm of it, m/s (the
   * middle, nine tenths); `apart`, how far those are from it 0.1, 0.2 ... 0.6 s later, over how far they were (the middle of
   * 400 pieces; a lump that turns as one stays at 1); `left`, the share of them still alive then.
   */
  holds(): Record<string, string>[] {
    return lanes.map((lane) => {
      const at = lane.read();
      const start = at.place.slice(), go = at.move.slice();
      const alive: number[] = [];
      for (let n = 0; n < start.length; n += 4) if (start[n + 3] >= 0 && Math.abs(start[n]) < 3) alive.push(n);
      const far = (p: Float32Array, n: number, m: number) => Math.hypot(p[n] - p[m], p[n + 1] - p[m + 1], p[n + 2] - p[m + 2]);
      const seeds = Array.from({ length: 400 }, (_, k) => alive[Math.floor(((k + 0.5) / 400) * alive.length)]).map((n) => ({ n, near: alive.filter((m) => m !== n && far(start, n, m) < 0.15).slice(0, 40) })).filter(({ near }) => near.length > 3);
      const stir = seeds.map(({ n, near }) => Math.hypot(...[0, 1, 2].map((c) => go[n + c] - near.reduce((sum, m) => sum + go[m + c], 0) / near.length))).sort((a, b) => a - b);
      // The same along the crest, up and ahead, for the lower half of the pieces and the upper.
      const over = (n: number) => start[n + 1] - bilinear(lane.wave, start[n + 2]);
      const tall = seeds.map(({ n }) => over(n)).sort((a, b) => a - b)[seeds.length >> 1];
      const ways = [false, true].map((high) => [0, 1, 2].map((c) => median(seeds.filter(({ n }) => over(n) > tall === high).map(({ n, near }) => Math.abs(go[n + c] - near.reduce((sum, m) => sum + go[m + c], 0) / near.length))).toFixed(2)).join('/')).join(' ');
      const apart: string[] = [], left: string[] = [];
      for (let turn = 1; turn <= 6; turn += 1) {
        for (let k = 0; k < 6; k += 1) lane.step();
        const { place } = lane.read();
        const same = (n: number) => place[n + 3] > start[n + 3];
        const kept = seeds.filter(({ n }) => same(n)).map(({ n, near }) => { const now = near.filter(same); return { share: now.length / near.length, grown: now.length < 3 ? NaN : now.reduce((sum, m) => sum + far(place, n, m), 0) / now.reduce((sum, m) => sum + far(start, n, m), 0) }; });
        apart.push(median(kept.map((k) => k.grown).filter((v) => !Number.isNaN(v))).toFixed(1));
        left.push((kept.reduce((sum, k) => sum + k.share, 0) / seeds.length).toFixed(1));
      }
      return { ways, stir: [0.5, 0.9].map((q) => stir[Math.floor(q * (stir.length - 1))].toFixed(2)).join('/'), apart: apart.join(' '), left: left.join(' ') };
    });
  },
  /**
   * How the top stands and stays, over 9 m of crest and 3 s: how far it strays, m; the metres between humps that stand 10 cm over
   * the dips beside them; how long till it is only half alike; and the share of the 3 m stretches that are even, within 20 cm.
   */
  humps(): Record<string, string>[] {
    const wide = 0.2, bins = 45, times = 30;
    const seen = lanes.map(() => [] as number[][]);
    for (let t = 0; t < times; t += 1) {
      for (let k = 0; k < 6; k += 1) lanes.forEach((lane) => lane.step());
      lanes.forEach((lane, i) => {
        const { place } = lane.read(), all: number[][] = Array.from({ length: bins }, () => []);
        for (let n = 0; n < place.length; n += 4) { const b = Math.floor((place[n] + 4.5) / wide); if (place[n + 3] >= 0 && b >= 0 && b < bins) all[b].push(place[n + 1]); }
        seen[i].push(all.map((h) => { h.sort((a, b) => b - a); return h[Math.min(h.length - 1, 12)] ?? 0; }));
      });
    }
    return seen.map((rows) => {
      const mean = Array.from({ length: bins }, (_, b) => rows.reduce((sum, row) => sum + row[b], 0) / times), all = mean.reduce((sum, v) => sum + v, 0) / bins;
      const off = rows.map((row) => row.map((v) => v - all)), power = off.flat().reduce((sum, v) => sum + v * v, 0) / (times * bins);
      const alike = (lag: number) => { let sum = 0, n = 0; for (let t = 0; t + lag < times; t += 1) for (let b = 0; b < bins; b += 1) { sum += off[t][b] * off[t + lag][b]; n += 1; } return sum / n / power; };
      let half = 1; while (half < times - 5 && alike(half) > 0.5) half += 1;
      let peaks = 0, even = 0, stretches = 0;
      for (const row of off) {
        let low = row[0], high = -Infinity;
        for (const v of row) { if (high === -Infinity) { low = Math.min(low, v); if (v > low + 0.1) high = v; } else { high = Math.max(high, v); if (v < high - 0.1) { peaks += 1; high = -Infinity; low = v; } } }
        for (let b = 0; b + 15 <= bins; b += 5) { const part = row.slice(b, b + 15); stretches += 1; if (Math.max(...part) - Math.min(...part) < 0.2) even += 1; }
      }
      return { strays: Math.sqrt(power).toFixed(3), apart: ((times * bins * wide) / Math.max(1, peaks)).toFixed(1), half: (half * 0.1).toFixed(1), even: `${Math.round((100 * even) / stretches)}%` };
    });
  },
  /**
   * What the counting grid reads across the front where the grid's middle is `away` m along the crest from there, over what really
   * lies there: `pile` as births and look read it, `push` as the push does. 1 is right, also where two sizes of cell meet.
   */
  borders(away: number[]): Record<string, string>[] {
    return lanes.map((lane) => {
      const { pile } = lane.motion, z0 = lane.wave.crest - 3, { place, move } = lane.read(), out: Record<string, string> = {};
      const sheet = (target: any) => { const raw = new Uint16Array(target.width * target.height * 4); renderer.readRenderTargetPixels(target, 0, 0, target.width, target.height, raw); return (x: number, y: number) => { const o = 4 * (y * target.width + x); return DataUtils.fromHalfFloat(raw[o]) + DataUtils.fromHalfFloat(raw[o + 1]) + DataUtils.fromHalfFloat(raw[o + 2]) + DataUtils.fromHalfFloat(raw[o + 3]); }; };
      for (const d of away) {
        const read = [0, 0]; let truth = 0;
        for (let x = -3.5; x <= 3.5; x += 0.5) {
          foamPasses(renderer, () => pile.count(renderer, x - d, z0));
          const from = pileCorners(x - d, z0, Array.from({ length: FOAM_PILE_LEVELS }, () => new Vector4()));
          const level = from.findIndex((c) => { const u = (x - c.x) / c.z, v = (z0 - c.y) / c.z; return u > 2 && u < FOAM_PILE_CELLS - 2 && v > 2 && v < FOAM_PILE_CELLS - 2; });
          const c = from[level], u = (x - c.x) / c.z - 0.5, i = Math.floor(u), t = u - i;
          [pile.parts.targets.smooth, pile.parts.targets.pile].forEach((target, k) => {
            const at = sheet(target), tx = (level & 1) * FOAM_PILE_CELLS, ty = (level >> 1) * FOAM_PILE_CELLS;
            for (let j = 0; j < FOAM_PILE_CELLS; j += 1) if (Math.abs(c.y + (j + 0.5) * c.z - z0) < 12) read[k] += c.z * ((1 - t) * at(tx + i, ty + j) + t * at(tx + i + 1, ty + j));
          });
          // The same smear along the crest as the smoothed pile's, from the pieces themselves.
          for (let n = 0; n < place.length; n += 4) { if (place[n + 3] < 0 || Math.abs(place[n + 2] - z0) > 12) continue; const off = Math.abs(place[n] - x) / (0.91 * c.z); if (off < 4) truth += (4.18879 / FOAM_PACKED) * ((move[n + 3] % 1) * FOAM_RADIUS_UNIT) ** 3 * Math.exp(-0.5 * off * off) / (2.5066 * 0.91 * c.z); }
        }
        out[d] = `${(read[0] / truth).toFixed(2)}/${(read[1] / truth).toFixed(2)} (${(read[0] / 15).toFixed(2)} of ${(truth / 15).toFixed(2)})`;
      }
      return out;
    });
  },
  /** What flies over the foam: pieces a metre of front, all and those more than 0.1, 0.3, 0.6 and 1 m above the mass under them, and how high half and nine in ten of the drops and the mist up there are. */
  above(): Record<string, string>[] {
    return lanes.map((lane) => {
      const { place, move } = lane.read(), wide = Math.min(8, lane.front.width - 2), mass = new Map<string, [number, number][]>(), all: [number, number, number, number][] = [];
      const cell = (x: number, z: number) => `${Math.floor(x / 0.4)} ${Math.floor(z / 0.4)}`;
      for (let n = 0; n < place.length; n += 4) {
        const [x, y, z] = [place[n], place[n + 1], place[n + 2]];
        if (place[n + 3] < 0 || Math.abs(x) > wide / 2) continue;
        const over = y - bilinear(lane.wave, z), kind = Math.floor(move[n + 3]), size = move[n + 3] % 1;
        all.push([x, z, over, kind]);
        if (kind < 2.5) { const at = cell(x, z), list = mass.get(at); if (list) list.push([over + size / 2, size ** 3]); else mass.set(at, [[over + size / 2, size ** 3]]); }
      }
      // The mass ends where a tenth of its foam in that cell lies higher.
      const tops = new Map([...mass].map(([at, list]) => {
        list.sort((a, b) => b[0] - a[0]);
        const whole = list.reduce((sum, [, v]) => sum + v, 0);
        let sum = 0;
        for (const [over, v] of list) { sum += v; if (sum >= 0.1 * whole) return [at, over] as const; }
        return [at, 0] as const;
      }));
      const highs = all.map(([x, z, over, kind]) => [over - (tops.get(cell(x, z)) ?? 0), kind]), a = (from: number, kinds: number[]) => (highs.filter(([h, kind]) => h > from && kinds.includes(kind)).length / wide).toFixed(1), marks = [-9, 0.1, 0.3, 0.6, 1];
      const up = highs.filter(([h, kind]) => h > 0.1 && kind > 2.5).map(([h]) => h).sort((p, q) => p - q);
      return { drops: marks.map((h) => a(h, [3])).join(' / '), mist: marks.map((h) => a(h, [4])).join(' / '), loose: marks.slice(1).map((h) => a(h, [0, 1, 2])).join(' / '), middle: (up[up.length >> 1] ?? 0).toFixed(2), high: (up[Math.floor(0.9 * up.length)] ?? 0).toFixed(2) };
    });
  },
  /** How far below the crest the foam's lower edge is, m: nine tenths of it, and all but a hundredth, lie above. */
  lowest(): Record<string, string>[] {
    return lanes.map((lane) => {
      const { place, move } = lane.read(), all: [number, number][] = [], top = bilinear(lane.wave, lane.wave.crest);
      for (let n = 0; n < place.length; n += 4) if (place[n + 3] >= 0 && place[n + 2] > lane.wave.crest && Math.abs(place[n]) < 4) all.push([top - bilinear(lane.wave, place[n + 2]), (move[n + 3] % 1) ** 3]);
      all.sort((a, b) => a[0] - b[0]);
      const whole = all.reduce((sum, [, v]) => sum + v, 0), at = (share: number) => { let sum = 0; for (const [down, v] of all) { sum += v; if (sum >= share * whole) return down.toFixed(2); } return '-'; };
      return { most: at(0.9), all: at(0.99) };
    });
  },
  /** How thick the foam lies square to the face, cm, a tenth of the length after the other down the face, beside the law's (START.md, 4); the share of it that lies beyond the length and behind the crest, and the steepest face, degrees. */
  face(ticks = 6): Record<string, string>[] {
    const all = lanes.map(() => new Array(14).fill(0)), D = 0.02;
    for (let t = 0; t < ticks; t += 1) {
      sheet.run(0.25 / FOAM_STEP);
      lanes.forEach((lane, l) => {
        const { place, move } = lane.read(), { length } = lane.front.asked, way = [0];
        for (let k = 1; k < 1000; k += 1) way.push(way[k - 1] + Math.hypot(D, lane.wave.heightAhead(k * D) - lane.wave.heightAhead((k - 1) * D)));
        for (let n = 0; n < place.length; n += 4) {
          if (place[n + 3] < 0 || Math.abs(place[n]) >= 4) continue;
          const ahead = place[n + 2] - lane.wave.crest, bin = ahead < 0 ? 13 : Math.min(12, Math.floor((10 * way[Math.min(999, Math.floor(ahead / D))]) / length));
          all[l][bin] += ((4.18879 / FOAM_PACKED) * ((move[n + 3] % 1) * FOAM_RADIUS_UNIT) ** 3) / 8 / ticks;
        }
      });
    }
    return lanes.map((lane, l) => {
      const { length, mass } = lane.front.asked, { wave } = lane, law = new Array(10).fill(0), fine = 0.005;
      let s = 0, whole = 0, steepest = 0;
      for (let x = 0; s < length; x += fine) {
        const g = (wave.heightAhead(x) - wave.heightAhead(x + fine)) / fine, ds = fine * Math.hypot(1, g), t = Math.max(0, 1 - s / length) ** 0.75 / Math.max(0.3, g / Math.hypot(1, g));
        steepest = Math.max(steepest, g);
        law[Math.min(9, Math.floor((10 * s) / length))] += t * ds;
        whole += t * ds;
        s += ds;
      }
      const cm = (v: number) => ((1000 * v) / length).toFixed(0), sum = all[l].reduce((a, b) => a + b, 0);
      return { lies: all[l].slice(0, 10).map(cm).join(' '), law: law.map((v) => cm((v * mass) / whole)).join(' '), beyond: ((all[l][10] + all[l][11] + all[l][12]) / sum).toFixed(2), behind: (all[l][13] / sum).toFixed(2), foam: sum.toFixed(2), asked: mass.toFixed(2), length: length.toFixed(1), steepest: ((Math.atan(steepest) * 180) / Math.PI).toFixed(0) };
    });
  },
  /** How fast the foam goes over the wave's pace, by how far ahead of the crest it is (m) and how high in its own column (cells of 30 cm): lowest third / middle / highest third, over `ticks` quarter seconds. */
  speeds(ticks = 8): Record<string, string>[] {
    const FROM = -1.5, sums = lanes.map(() => new Map<string, number[]>());
    for (let t = 0; t < ticks; t += 1) {
      sheet.run(0.25 / FOAM_STEP);
      lanes.forEach((lane, l) => {
        const { place, move } = lane.read(), columns = new Map<string, number>(), key = (n: number) => `${Math.floor(place[n] / 0.3)}|${Math.floor((place[n + 2] - lane.wave.crest) / 0.3)}`;
        for (let n = 0; n < place.length; n += 4) if (place[n + 3] >= 0 && Math.abs(place[n]) < 4) columns.set(key(n), Math.max(columns.get(key(n)) ?? 0, place[n + 1] - bilinear(lane.wave, place[n + 2])));
        for (let n = 0; n < place.length; n += 4) {
          const ahead = place[n + 2] - lane.wave.crest, up = place[n + 1] - bilinear(lane.wave, place[n + 2]), tall = columns.get(key(n)) ?? 0;
          if (place[n + 3] < 0 || Math.abs(place[n]) >= 4 || ahead < FROM || ahead > 5 || move[n + 3] >= 2 || tall < 0.15) continue;
          const name = `${(Math.floor(ahead / 0.75) * 0.75).toFixed(2)}${tall > 0.8 ? ' tall' : ''}`, bin = sums[l].get(name) ?? [0, 0, 0, 0, 0, 0], third = Math.min(2, Math.max(0, Math.floor((3 * up) / tall)));
          bin[third] += move[n + 2] / lane.wave.pace; bin[third + 3] += 1; sums[l].set(name, bin);
        }
      });
    }
    return sums.map((m) => Object.fromEntries([...m].sort((a, b) => parseFloat(a[0]) - parseFloat(b[0])).map(([k, v]) => [k, [0, 1, 2].map((i) => (v[i] / Math.max(1, v[i + 3])).toFixed(2)).join('/')])));
  },
  relief(): Record<string, string>[] { return lanes.map((lane) => { const { place, move } = lane.read(); return foamRelief(place, move, [-4.5, 4.5], [lane.wave.crest - 3, lane.wave.crest + 6]); }); },
  run(steps: number): void { for (let s = 0; s < steps; s += 1) for (const lane of lanes) lane.step(); },
  /** Change numbers of the forces and the births, of one lane or of all. */
  set(change: Partial<FoamForces> & Partial<FoamFilling> & { push?: number; hold?: number; cell?: number }, only?: number): void {
    lanes.forEach((lane, i) => {
      if (only !== undefined && only !== i) return;
      for (const [name, value] of Object.entries(change)) {
        if (name === 'twice' || name === 'stopsAt' || name === 'stops' || name === 'lands') lane.front[name] = value as number;
        else if (name === 'push') lane.motion.pile.stiff.x = value as number;
        else if (name === 'hold') lane.motion.pile.stiff.y = value as number;
        else if (name === 'full') lane.motion.pile.stiff.w = value as number;
        else if (name === 'cell') lane.motion.pile.cell = value as number;
        else Object.assign(name in lane.motion.forces ? lane.motion.forces : lane.motion.filling, { [name]: value });
      }
    });
  },
  /** The picture as a JPEG, with a line of text in the corner of each lane when there are `labels` (`rows` rows of lanes, as drawn). */
  picture(labels: string[] = [], rows = 1, quality = 0.92): string {
    if (labels.length === 0) return renderer.domElement.toDataURL('image/jpeg', quality);
    const page = document.createElement('canvas');
    page.width = size.width;
    page.height = size.height;
    const pen = page.getContext('2d')!;
    pen.drawImage(renderer.domElement, 0, 0, size.width, size.height);
    const columns = Math.ceil(lanes.length / rows), width = Math.floor(size.width / columns), height = Math.floor(size.height / rows);
    pen.font = '22px sans-serif';
    labels.forEach((label, i) => {
      const x = (i % columns) * width, y = Math.floor(i / columns) * height;
      pen.fillStyle = '#101820';
      pen.fillRect(x, y + height - 34, pen.measureText(label).width + 24, 34);
      pen.fillStyle = '#fff';
      pen.fillText(label, x + 12, y + height - 10);
    });
    return page.toDataURL('image/jpeg', quality);
  },
};
declare global { interface Window { foamSheet: typeof sheet } }
window.foamSheet = sheet;
if (query.has('play')) {
  const paint = Number(query.get('paint') ?? 0);
  const frame = () => {
    sheet.run(1);
    draw(query.get('view') ?? 'slant', paint);
    if (lanes[0].wave.time < 20) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
