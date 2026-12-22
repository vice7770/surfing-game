/**
 * Dev only: the Canyon's whitewater drawn from fixed cameras at chosen steps of the bench's own sea, for the foam engine
 * (docs/research/foam-engine): `?inpage&record&spot=canyon&foamFilm=<shot file>&receiver=...` beside the surfer film's
 * receiver. No rider is in the water. The shot file (from the receiver, `/frame/<file>`):
 * - `name`, `sea` {seed, swell}, `width`, `height`;
 * - `steps`: the sea's steps after its spin-up to draw at (60 a second), or `from`, `to`, `every`;
 * - `cams`: each {eye, to, fov} in world metres; with `follow` {z, step, speed} both run toward the beach with the crest
 *   that is at z at that step, at that speed;
 * - `layers`: the steps (or `true`) at which each held moment is drawn again with one white off at a time.
 * Every camera draws the same held step, so the views and the layers show one moment. A row a step says the sea's time.
 */
import { PerspectiveCamera } from 'three';
import { GPU_TIER_COMPONENTS } from '../game/PhysicalMode';
import { physicalSettingsFor, type SwellSize } from '../game/SurfConditions';
import { LocalSurfZone } from '../game/SurfZoneHost';
import { breathe } from './devStepping';
import type { RecordingHooks } from './rideRecorder';

interface ShotCamera { eye: [number, number, number]; to: [number, number, number]; fov: number; follow?: boolean }
interface FoamShot {
  name: string;
  sea: { seed: number; swell: SwellSize };
  width?: number;
  height?: number;
  steps?: number[];
  from?: number;
  to?: number;
  every?: number;
  cams: Record<string, ShotCamera>;
  follow?: { z: number; step: number; speed: number };
  layers?: number[] | true;
  quality?: number;
}

type Any = any;
const STEP = 1 / 60;

export async function filmFoam(hooks: RecordingHooks, receiver: string): Promise<void> {
  const post = async (path: string, body: BodyInit) => { await fetch(receiver + path, { method: 'POST', body }).catch(() => undefined); };
  const log = (line: unknown) => post('/log', JSON.stringify(line));
  for (const kind of ['warn', 'error'] as const) {
    const old = console[kind].bind(console);
    console[kind] = (...said: unknown[]) => { void log({ console: kind, text: said.map(String).join(' ').slice(0, 500) }); old(...said); };
  }
  try {
    const shot = await (await fetch(`${receiver}/frame/${new URLSearchParams(location.search).get('foamFilm')}`)).json() as FoamShot;
    const settings = physicalSettingsFor('canyon', { swell: shot.sea.swell, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    await hooks.start(settings, { componentCount: GPU_TIER_COMPONENTS, seed: shot.sea.seed } as Any);
    (hooks as Any).setTimeOfDay?.('midday');
    const width = shot.width ?? 1280;
    const height = shot.height ?? 720;
    hooks.resize(width, height);
    const host = hooks.mode.host;
    if (!(host instanceof LocalSurfZone)) throw new Error('Film with inpage and the processor\'s water');
    const sim = (host.runner as Any).simulation;
    const { solver } = sim;
    const started = solver.time as number;
    const step = () => Math.round((solver.time - started) / STEP);
    await log({ ready: solver.time, seaOffset: sim.seaTimeOffset, seed: sim.config.seed, components: sim.config.componentCount, foamEngine: sim.config.foamEngine ?? null, look: sim.config.foamBody });
    const steps = shot.steps ?? Array.from({ length: Math.floor((shot.to! - shot.from!) / shot.every!) + 1 }, (_, n) => shot.from! + n * shot.every!);
    const cameras = Object.entries(shot.cams).map(([key, cam]) => ({ key, cam, camera: new PerspectiveCamera(cam.fov, width / height, 0.1, 3000) }));
    const idle = { paddle: false, popUp: false, steer: 0 };
    const mode = hooks.mode as Any;
    const shoot = async (key: string, label: string) => {
      const blob = await new Promise<Blob | null>((resolve) => hooks.canvas.toBlob(resolve, 'image/jpeg', shot.quality ?? 0.93));
      if (blob) await post(`/upload?name=${shot.name}-${key}-${label}.jpg`, blob);
    };
    for (const at of steps) {
      while (step() < at) {
        // The last steps are drawn, so what the page itself carries from frame to frame (the wet sand, the current) is there.
        const left = at - step();
        hooks.mode.advance(left > 12 ? Math.min(12, left - 12) : 1, idle as Any);
        if (left <= 12) hooks.render(STEP, cameras[0].camera);
        await breathe();
      }
      const front = mode.rollerFrontMesh as Any;
      const lip = mode.curlMesh?.mesh as Any;
      const label = String(at).padStart(5, '0');
      const run = shot.follow ? shot.follow.speed * (at - shot.follow.step) * STEP : 0;
      const where: Any = {};
      for (const { key, cam, camera } of cameras) {
        const dz = cam.follow ? run : 0;
        camera.position.set(cam.eye[0], cam.eye[1], cam.eye[2] + dz);
        camera.lookAt(cam.to[0], cam.to[1], cam.to[2] + dz);
        camera.updateMatrixWorld();
        where[key] = { eye: camera.position.toArray().map((v) => +v.toFixed(2)), to: [cam.to[0], cam.to[1], +(cam.to[2] + dz).toFixed(2)], fov: cam.fov };
        const draw = async (what: string, set?: () => void) => {
          // Twice: a program that has just changed compiles in the first.
          for (let n = 0; n < 2; n += 1) { set?.(); (hooks as Any).renderView(camera); }
          await shoot(key, what ? `${label}-${what}` : label);
        };
        await draw('');
        // With the foam engine on: the same moment without its diagnostic, to hold against the picture with the engine off.
        const engine = mode.foamEngineMesh as Any;
        if (engine) { engine.shown = false; await draw('plain'); engine.shown = true; }
        if (shot.layers === true || shot.layers?.includes(at)) {
          const raised = (window as Any).waterRollerFront as (on: boolean) => void;
          const clumps = front?.whitewater;
          const lipSeen = lip?.visible;
          await draw('no-clumps', () => { if (clumps) clumps.visible = false; });
          if (front) { front.mesh.material.visible = false; await draw('no-raised'); front.mesh.material.visible = true; }
          raised(false);
          await draw('no-front');
          if (lip) lip.visible = false;
          await draw('water-only');
          raised(true);
          if (lip) { await draw('no-lip', () => { lip.visible = false; }); lip.visible = lipSeen; }
        }
      }
      await log({ step: at, solver: solver.time, sea: sim.seaTime, width, height, cams: where });
      await breathe();
    }
    await log({ finished: true, name: shot.name });
  } catch (error) {
    await log({ failed: String(error), stack: (error as Error)?.stack });
  }
}
