/**
 * Dev tool (`?inpage&lookStills`, round G1; `&compute=gpu` steps the sea in the game's worker, on the GPU tier): holds a
 * sea and shoots it from fixed cameras with round G1's look switches (`lookSwitches.ts`) on and off at the same frame,
 * and times each variant's GPU frame. It runs nothing by itself: a console (or a browser tool) drives
 * `window.breaklineStills`, a step at a time, so no call runs long:
 *
 *   await breaklineStills.start({ spot: 'canyon', size: 'big' })     // the URL's switches apply (`?canyonWaves=true&barBreak=vb`)
 *   await breaklineStills.advance(10)                                 // ten more seconds of sea
 *   breaklineStills.shoot('canyon-front', [x, y, z], [ax, ay, az], { off: {}, glow: { waterGlow: true } })
 *   await breaklineStills.gpu([x, y, z], [ax, ay, az], { off: {}, glow: { waterGlow: true } }, 40)
 *
 * Stills go to a local receiver (`&receiver=`, `scripts/ride-video-receiver.mjs`) as JPGs named `<name>-<variant>.jpg`,
 * each labelled with its switches, the sea's time and the solver's tier.
 */
import { PerspectiveCamera, Vector3 } from 'three';
import type { SpotName } from '../wave/Bathymetry';
import type { PhysicalMode, PhysicalSettings } from '../game/PhysicalMode';
import { TIMES, physicalSettingsFor, type PoolWavesChoice, type SwellSize, type TimeOfDay } from '../game/SurfConditions';
import { LOOK_SWITCH_NAMES, lookSwitchState, lookTuneUniforms, seeThroughSmooth, setLookSwitch, setSeeThroughSmooth, type LookSwitchName } from '../scene/water/lookSwitches';
import type { WaterLook } from '../scene/water/waterLook';
import { SEA_COMPONENTS, type SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { THROWN_SHEET_STRIDE } from '../wave/thrownLip/ThrownLip';
import { advance, breathe } from './devStepping';

interface StillHooks {
  start(settings: PhysicalSettings, overrides?: Partial<SurfZoneConfig>): Promise<void>;
  step(input: { paddle: boolean; popUp: boolean; steer: number }): void;
  render(seconds: number, camera?: PerspectiveCamera): void;
  renderView(camera: PerspectiveCamera): void;
  resize(width: number, height: number): void;
  setWaterLook(look: WaterLook): void;
  setSun(sun: { sunHeight: number; sunDirection: number }): Promise<void>;
  water: { materialUniforms: Record<string, { value: unknown }>; causticUniforms: { causticStrength: { value: number } } };
  mode: PhysicalMode;
  canvas: HTMLCanvasElement;
}

/**
 * A still's switches: round G1's, and for the look-only stills the foam albedo's page setter (`foamAlbedo.ts`); with
 * `tune`, the shared tuning uniforms (`lookTuneUniforms`: `{ waterLookGains: [x, y, z, w] }`) for this variant alone,
 * so two settings compare at one frame (round G2).
 */
type Variant = Partial<Record<LookSwitchName, boolean>> & {
  foamAlbedo?: string; tune?: Partial<Record<keyof typeof lookTuneUniforms, number[]>>;
  /** Round G4: the caustic map's strength held at this value (0: no caustics) through the variant's draws, whatever the map sets. */
  causticsHeld?: number;
  /** Round G10: with `seeThrough`, its outline drawn smooth (`?seeThrough=smooth`). */
  seeThroughSmooth?: boolean;
};
type Triple = [number, number, number];

const params = new URLSearchParams(window.location.search);
const RECEIVER = params.get('receiver') ?? 'http://localhost:5199';
const WIDTH = 1280;
const HEIGHT = 720;
const STEP = 1 / 60;
const STEPS_PER_FRAME = 2;
const COMPUTE = params.get('compute') === 'gpu' ? 'gpu' : params.get('compute') === 'auto' ? 'auto' : 'cpu';

export function installLookStills(hooks: StillHooks): void {
  const camera = new PerspectiveCamera(50, WIDTH / HEIGHT, 0.1, 3000);
  const composite = document.createElement('canvas');
  composite.width = WIDTH;
  composite.height = HEIGHT;
  const context = composite.getContext('2d')!;
  const idle = { paddle: false, popUp: false, steer: 0 };
  let simulated = 0;
  let spotLabel = '';
  const tier = () => {
    const stepped = hooks.mode.host?.snapshot.status.compute ?? 'cpu';
    return `${stepped.toUpperCase()} ${hooks.mode.config?.componentCount ?? SEA_COMPONENTS}${COMPUTE === 'gpu' && stepped !== 'gpu' ? ' (ASKED FOR GPU)' : ''}`;
  };
  const seaTime = () => hooks.mode.host?.snapshot.status.seaTime ?? simulated;
  const place = (eye: Triple, target: Triple) => {
    camera.position.set(...eye);
    camera.lookAt(new Vector3(...target));
    camera.updateMatrixWorld();
  };
  const tuned = () => Object.fromEntries(Object.entries(lookTuneUniforms).map(([key, uniform]) => [key, uniform.value.toArray() as number[]])) as unknown as Record<keyof typeof lookTuneUniforms, number[]>;
  // The tuning a shot starts from: each variant's `tune` applies on top of it, and the shot ends on it.
  let held = tuned();
  const setVariant = (variant: Variant) => {
    for (const [key, uniform] of Object.entries(lookTuneUniforms)) uniform.value.fromArray(variant.tune?.[key as keyof typeof lookTuneUniforms] ?? held[key as keyof typeof lookTuneUniforms]);
    for (const name of LOOK_SWITCH_NAMES) setLookSwitch(name, variant[name] === true);
    setSeeThroughSmooth(variant.seeThroughSmooth === true);
    const foam = (window as unknown as { waterFoamAlbedo?: (mode: string | boolean) => void }).waterFoamAlbedo;
    foam?.(variant.foamAlbedo ?? false);
    // The map sets its strength every frame: hold the uniform's value past it, or give it back.
    const strength = hooks.water.causticUniforms.causticStrength;
    const hold = variant.causticsHeld;
    if (hold !== undefined) Object.defineProperty(strength, 'value', { get: () => hold, set: () => {}, configurable: true, enumerable: true });
    else if (Object.getOwnPropertyDescriptor(strength, 'value')?.get) Object.defineProperty(strength, 'value', { value: 1, writable: true, configurable: true, enumerable: true });
  };
  // The URL's other look switches (`?waterLight=on`) name themselves on the still too.
  const urlLooks = ['waterLight'].filter((name) => ['on', 'half'].includes(params.get(name) ?? '')).map((name) => `${name}=${params.get(name)}`);
  const label = (variant: Variant) =>
    [...urlLooks, ...LOOK_SWITCH_NAMES.filter((name) => variant[name]).map((name) => (name === 'seeThrough' && variant.seeThroughSmooth ? 'seeThrough=smooth' : `${name}=on`)), ...(variant.foamAlbedo ? [`foamAlbedo=${variant.foamAlbedo}`] : []), ...(variant.causticsHeld !== undefined ? [`caustics held at ${variant.causticsHeld}`] : []),
      ...Object.entries(variant.tune ?? {}).map(([key, values]) => `${key.replace('waterLook', '').toLowerCase()} ${values.map((v) => +v.toFixed(3)).join(',')}`)].join(' ') ||
    'all switches off';
  const post = (path: string, body: BodyInit) => fetch(`${RECEIVER}${path}`, { method: 'POST', body }).catch(() => undefined);

  const api = {
    /**
     * The spot's own swell of `size` (the pool's Waves choice with `waves`; any spot since round G3's bed stills) at `time` (midday unless named: round G2's
     * glow stills take the low sunset sun), the URL's switches applied; the Rich look.
     */
    async start(options: { spot: SpotName; size: SwellSize; waves?: PoolWavesChoice; time?: TimeOfDay }): Promise<string> {
      const compute = COMPUTE === 'cpu' ? 'cpu' : 'auto';
      const settings = physicalSettingsFor(options.spot, {
        swell: options.size, tide: 'mid', wind: 'calm', time: options.time ?? 'midday', ...(options.waves ? { waves: options.waves } : {}),
      } as never, { stage: 2, compute } as never) as PhysicalSettings;
      console.info('lookStills: starting', JSON.stringify(settings));
      await hooks.start(settings);
      // The time's own sun and sky (round G15): the game's start passes it, but this page's start did not, so its stills kept
      // the page's first sun (the menu backdrop's sunset) whatever `time` said. Then check the water reads that sun.
      const time = options.time ?? 'midday';
      const sun = TIMES[time];
      await hooks.setSun(sun);
      hooks.mode.update(0);
      const wanted = (hooks.mode.farField as unknown as { uniforms: Record<string, { value: Vector3 }> }).uniforms.waterSunDirection.value;
      const drawn = hooks.water.materialUniforms.waterSunDirection.value as Vector3;
      // Its azimuth (x = sin a, z = −cos a, `PhotoSky`) is the time's; its height snaps to the nearest photo's sun.
      const azimuth = (Math.atan2(drawn.x, -drawn.z) * 180) / Math.PI;
      const off = Math.abs(((azimuth - sun.sunDirection + 540) % 360) - 180);
      if (wanted.distanceTo(drawn) > 1e-3 || off > 2) throw new Error(`lookStills: the water's sun (${drawn.toArray()}) is not ${time}'s (azimuth ${sun.sunDirection}°)`);
      console.info('lookStills: started');
      hooks.resize(WIDTH, HEIGHT);
      hooks.setWaterLook('rich');
      simulated = 0;
      spotLabel = `${options.spot} ${options.size}${options.waves ? ` ${options.waves}` : ''}${options.time ? ` ${options.time}` : ''} ${window.location.search}`;
      return `${spotLabel} · ${tier()} · switches from the URL: ${label({ ...lookSwitchState, seeThroughSmooth: seeThroughSmooth.value })}`;
    },
    /**
     * `seconds` more of the sea (in the page or the worker), with the visuals updated for its last frame; `input` the
     * rider's (round G6's stills: paddling, the pop-up, a steer), idle unless given.
     */
    async advance(seconds: number, input: Partial<typeof idle> = {}): Promise<number> {
      const frames = Math.round(seconds / (STEPS_PER_FRAME * STEP));
      const held = { ...idle, ...input };
      for (let f = 0; f < frames; f += 1) {
        await advance(hooks, STEPS_PER_FRAME, held);
        simulated += STEPS_PER_FRAME * STEP;
        hooks.mode.update(STEPS_PER_FRAME * STEP);
        if (f % 15 === 0) await breathe();
      }
      return seaTime();
    },
    time: () => ({ simulated, seaTime: seaTime(), tier: tier() }),
    /**
     * Any sun (round G2's glow stills: the slider's height 0–1 over 0–60°, its azimuth in degrees, 0 toward −z, seaward at
     * the Canyon), its photographed sky turned to it; the sun's direction the water reads, after. The photos' suns stand
     * at 2°, 6° and 48° only: with `elevation` (degrees, round G3's crest-light stills), the water's own sun (its body,
     * crest light and glow, the tank's and the far ocean's) is raised or lowered to it at the same azimuth, while the sky,
     * its reflection and the sun's specular stay the photo's.
     */
    async sun(sunHeight: number, sunDirection: number, elevation?: number): Promise<Triple> {
      await hooks.setSun({ sunHeight, sunDirection });
      hooks.mode.update(0);
      const far = (hooks.mode.farField as unknown as { uniforms: Record<string, { value: Vector3 }> }).uniforms.waterSunDirection.value;
      if (elevation !== undefined) {
        const e = (elevation * Math.PI) / 180;
        const flat = Math.hypot(far.x, far.z) || 1;
        const direction = new Vector3((far.x / flat) * Math.cos(e), Math.sin(e), (far.z / flat) * Math.cos(e));
        for (const target of [far, hooks.water.materialUniforms.waterSunDirection.value as Vector3]) target.copy(direction);
      }
      return far.toArray().map((v) => +v.toFixed(3)) as Triple;
    },
    /** The thrown sheet's points near the focus, as a centre (the pool's Thrown lip), and the focus. */
    lip(): { focus: Triple; sheet?: Triple; points: number } {
      const { snapshot } = hooks.mode.host!;
      const focus: Triple = [hooks.mode.focus.x, 0, hooks.mode.focus.z];
      const sheet = snapshot.thrownPoints;
      const count = snapshot.thrownPointCount ?? 0;
      if (!sheet || count === 0) return { focus, points: 0 };
      const sum: Triple = [0, 0, 0];
      for (let k = 0; k < count; k += 1) for (let a = 0; a < 3; a += 1) sum[a] += sheet[k * THROWN_SHEET_STRIDE + a];
      return { focus, sheet: sum.map((v) => v / count) as Triple, points: count };
    },
    /** The water's height at (x, z). */
    heightAt: (x: number, z: number) => hooks.mode.host?.heightAt(x, z) ?? 0,
    /** One still per variant, from the same frame: posted as `<name>-<variant>.jpg`. */
    async shoot(name: string, eye: Triple, target: Triple, variants: Record<string, Variant>): Promise<string[]> {
      held = tuned();
      place(eye, target);
      const saved: string[] = [];
      let first: Uint8ClampedArray | undefined;
      for (const [key, variant] of Object.entries(variants)) {
        setVariant(variant);
        // Twice: the first draw compiles any program the variant changed.
        hooks.renderView(camera);
        hooks.renderView(camera);
        context.drawImage(hooks.canvas, 0, 0, WIDTH, HEIGHT);
        // How far this variant's pixels stand from the first's (before the label): the share over 4 and over 16 of 255.
        const pixels = context.getImageData(0, 0, WIDTH, HEIGHT).data;
        let over4 = 0;
        let over16 = 0;
        let sum = 0;
        const isFirst = !first;
        if (first) {
          for (let k = 0; k < pixels.length; k += 4) {
            const d = Math.max(Math.abs(pixels[k] - first[k]), Math.abs(pixels[k + 1] - first[k + 1]), Math.abs(pixels[k + 2] - first[k + 2]));
            sum += d;
            if (d > 4) over4 += 1;
            if (d > 16) over16 += 1;
          }
        } else first = pixels.slice();
        const n = WIDTH * HEIGHT;
        const diff = isFirst ? '' : ` Δ mean ${(sum / n).toFixed(2)}, >4: ${(100 * over4 / n).toFixed(1)} %, >16: ${(100 * over16 / n).toFixed(1)} %`;
        const text = `${name} · ${label(variant)} · sea ${seaTime().toFixed(2)} s · ${tier()}`;
        context.font = '600 18px ui-monospace, Menlo, monospace';
        context.fillStyle = 'rgba(8, 24, 32, 0.6)';
        context.fillRect(16, 16, context.measureText(text).width + 24, 34);
        context.fillStyle = '#e8f4f2';
        context.fillText(text, 28, 39);
        const file = `${name}-${key}.jpg`;
        const blob = await new Promise<Blob | null>((resolve) => composite.toBlob(resolve, 'image/jpeg', 0.92));
        if (blob) await post(`/upload?name=${file}`, blob);
        saved.push(file + diff);
      }
      setVariant({});
      return saved;
    },
    /**
     * The GPU time of one frame from this camera for each variant, ms (EXT_disjoint_timer_query_webgl2, the survey's
     * timer): `rounds` rounds, each drawing every variant once in turn, after a warm-up draw of each; the median, the
     * quartiles and the rows kept. The game's context alone.
     */
    async gpu(eye: Triple, target: Triple, variants: Record<string, Variant>, rounds = 30): Promise<Record<string, { median: number; q1: number; q3: number; n: number }>> {
      const gl = hooks.canvas.getContext('webgl2') as WebGL2RenderingContext;
      const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2') as { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null;
      if (!timer) throw new Error('no EXT_disjoint_timer_query_webgl2');
      held = tuned();
      place(eye, target);
      const keys = Object.keys(variants);
      for (const key of keys) {
        setVariant(variants[key]);
        hooks.renderView(camera);
      }
      const pending: { key: string; query: WebGLQuery }[] = [];
      const rows: Record<string, number[]> = Object.fromEntries(keys.map((key) => [key, []]));
      const collect = () => {
        while (pending.length && gl.getQueryParameter(pending[0].query, gl.QUERY_RESULT_AVAILABLE)) {
          const { key, query } = pending.shift()!;
          if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) rows[key].push(gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6);
          gl.deleteQuery(query);
        }
      };
      for (let round = 0; round < rounds; round += 1) {
        for (const key of round % 2 ? [...keys].reverse() : keys) {
          setVariant(variants[key]);
          const query = gl.createQuery()!;
          gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
          hooks.renderView(camera);
          gl.endQuery(timer.TIME_ELAPSED_EXT);
          pending.push({ key, query });
          await new Promise((resolve) => setTimeout(resolve, 20));
          collect();
        }
      }
      for (let wait = 0; pending.length && wait < 100; wait += 1) {
        await new Promise((resolve) => setTimeout(resolve, 20));
        collect();
      }
      setVariant({});
      const stats = (values: number[]) => {
        const sorted = [...values].sort((a, b) => a - b);
        const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
        return { median: at(0.5), q1: at(0.25), q3: at(0.75), n: sorted.length };
      };
      return Object.fromEntries(keys.map((key) => [key, stats(rows[key])]));
    },
  };
  Object.assign(window, { breaklineStills: api });
}
