/**
 * Dev only: the whitewater drawn from fixed cameras at chosen steps of the bench's own sea, for the foam engine
 * (docs/research/foam-engine): `?inpage&record&spot=canyon&foamFilm=<shot file>&receiver=...` beside the surfer film's
 * receiver. No rider is in the water, unless the shot has a `rider`. The shot file (from the receiver, `/frame/<file>`):
 * - `name`, `sea` {seed, swell, and `spot: 'pool'` for the Wave Pool's peeling tube; the Canyon without}, `width`, `height`;
 * - `steps`: the sea's steps after its spin-up to draw at (60 a second), or `from`, `to`, `every`;
 * - `cams`: each {eye, to, fov} in world metres; with `follow` {z, step, speed} both run toward the beach with the crest
 *   that is at z at that step, at that speed, and with `along` also along the beach, at so many m/s of +x;
 * - `layers`: the steps (or `true`) at which each held moment is drawn again with one white off at a time.
 * Every camera draws the same held step, so the views and the layers show one moment. A row a step says the sea's time.
 */
import { foamRelief } from './foamRelief';
import { Data3DTexture, DataTexture, FloatType, PerspectiveCamera, RGBAFormat, RGFormat } from 'three';
import { FOAM_PACKED } from '../scene/foamLive/foamFill';
import { GPU_TIER_COMPONENTS } from '../game/PhysicalMode';
import { physicalSettingsFor, type SwellSize } from '../game/SurfConditions';
import { LocalSurfZone } from '../game/SurfZoneHost';
import { breathe } from './devStepping';
import type { RecordingHooks } from './rideRecorder';
import type { SurfaceGrid } from '../scene/WaterSurface';
import type { PiecesLook } from '../scene/foamLive/FoamPieces';
import { LiveOnCanyon, whitenUnder } from './foamLiveCanyon';
import type { MeasuredCrest } from './foamMeasure';
import type { StillCloud, StillLook } from './foamStillCloud';
import type { PiecesAsset } from '../scene/foamLive/piecesAsset';
import { sampleCubicHeight } from '../scene/water/cubicSurface';
import { FOAM_SECTION_FIELD as F, FOAM_SECTION_STRIDE, FOAM_SECTIONS } from '../wave/foamEngine/foamSections';

/** `near` cuts away what is nearer than this, m: a section through the crest, seen from its side. */
interface ShotCamera { eye: [number, number, number]; to: [number, number, number]; fov: number; follow?: boolean; near?: number;
  /** `eye` and `to` are metres from the surfer's board. */
  board?: boolean }
interface FoamShot {
  name: string;
  sea: { seed: number; swell: SwellSize; spot?: 'pool' };
  width?: number;
  height?: number;
  steps?: number[];
  from?: number;
  to?: number;
  every?: number;
  cams: Record<string, ShotCamera>;
  follow?: { z: number; step: number; speed: number; along?: number };
  layers?: number[] | true;
  /** Also measures how far a particle on the baked body is from the drawn one (`foamBitsSit`). */
  sits?: boolean;
  /** And over so many steps from there, how much what shows in a strip changes from one to the next. */
  steady?: number;
  /** The baked particles as many as for this many times the power (a weaker roller's own would show so many). */
  thrown?: number;
  /** With the foam engine on: each moment again as `plain` (no heads), `no-tone` (the water's own white left), `no-spray`, `no-bits`, `no-grain` (the skin's own), or `weak`, `strong` (its energy times `WEAK_STRONG`, spray off) and the same with `-spray`. */
  also?: ('plain' | 'no-tone' | 'no-spray' | 'no-bits' | 'no-grain' | 'weak' | 'strong' | 'weak-spray' | 'strong-spray')[];
  quality?: number;
  /** The game's own live foam (`?foamEngine=on`) again by each name: with other numbers of `PIECES_LOOK`, another sheet, or `under: false`, without the white under it. `held` draws the pieces of the moment before: standing `still`, or each gone on at its `own` speed; `pan` turns the camera by so many pixels, so that only what the picture's own grid does to them changes; `lace: false` leaves the flat foam as it was before the engine's lace. */
  looks?: Record<string, { look?: Partial<PiecesLook>; sheet?: string; under?: boolean; held?: 'still' | 'own'; pan?: number; lace?: boolean }>;
  /** The game's live foam within so many m of the first camera: how its pieces stir from one of `steps` to the next (`measureStir`). */
  stir?: number;
  /** What the live foam has in the air, more than so many m over the water and within 40 m of the first camera: where from, how old, how fast. */
  aloft?: number;
  /** How the live foam's top stands along the front beside the first camera, from so many m to so many beside it (`foamCrown`). */
  crown?: [number, number];
  /** The drawn water's own white across the wave at these places along the beach: out to sea, height, foam, air, every metre. */
  across?: number[];
  /** How many steps before each moment are drawn, 12 without it: the live foam (`FoamLive`) only moves in drawn steps, and needs about 300 to be itself. */
  warm?: number;
  /** A surfer put on the wave at `step`, who then holds `input`, and from `turn` s on `then`. */
  rider?: { step: number; place: Record<string, unknown>; input?: Record<string, unknown>; turn?: number; then?: Record<string, unknown> };
  /** And with other numbers of its forces and births (`FOAM_FORCES`, `FOAM_FILLING`); `slope` in the law as well. */
  numbers?: Record<string, number | [number, number]>;
  /** The still cloud of single pieces (`foamStillCloud`): each camera's moment again as `flat` (no head, no pieces) and by each name with these numbers of `STILL_CLOUD` and `PIECES_LOOK` (the pieces alone, the raised front off, the water under them white). */
  cloud?: Record<string, { lay?: Partial<StillLook>; look?: Partial<PiecesLook>; sheet?: string }>;
  /** The same with the engine's own motion, at `power` W a metre of crest, from `since` steps before the first picture on (4 s without it). `motion`: other numbers of its forces and births. Only these pictures then, and the still cloud's. */
  live?: Record<string, { power: number; motion?: Record<string, unknown>; look?: Partial<PiecesLook>; sheet?: string }>;
  since?: number;
  /** With `live` and `cloud`: every step the masses in numbers (`foamMeasure`) over the crest from `from` to `to`, m along the beach. */
  measure?: { from: number; to: number };
  /** And in the steps' first the masses again with each other's sizes: [a motion, a cloud] by name. */
  swap?: [string, string][];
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
    const settings = physicalSettingsFor(shot.sea.spot ?? 'canyon', { swell: shot.sea.swell, tide: 'mid', wind: 'calm', time: 'midday', ...(shot.sea.spot === 'pool' ? { waves: 'peeling' as const } : {}) }, { stage: 2, compute: 'cpu' });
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
    const cameras = Object.entries(shot.cams).map(([key, cam]) => ({ key, cam, camera: new PerspectiveCamera(cam.fov, width / height, cam.near ?? 0.1, 3000) }));
    // The baked head arrives by itself: draw once to ask for it, then wait.
    let head: Any;
    if (sim.config.foamEngine) {
      hooks.render(STEP, cameras[0].camera);
      for (let n = 0; n < 100 && (hooks.mode as Any).foamHeadLoad === 'loading'; n += 1) await new Promise((done) => setTimeout(done, 100));
      head = (hooks.mode as Any).foamHeadMesh;
      if (shot.thrown && (hooks.mode as Any).foamBitsMesh) (hooks.mode as Any).foamBitsMesh.power = shot.thrown;
      const moves = (hooks.mode as Any).liveFoam?.motion;
      for (const [name, value] of Object.entries(shot.numbers ?? {})) if (moves) { if (name === 'clears' || name === 'together') moves.pile[name] = value === 1; else (name in moves.forces ? moves.forces : moves.filling)[name] = value; }
      // The slope is the law's too: there it sets how much foam lies on a front, in the motion only how that foam goes.
      if (shot.numbers?.slope) ((await import('../wave/foamEngine/foamBirths')).FOAM_LAWS as { slope: number }).slope = shot.numbers.slope as number;
      await log({ foamHead: (hooks.mode as Any).foamHeadLoad, name: head?.asset.info.name, bytes: head?.asset.bytes });
    }
    const idle = { paddle: false, popUp: false, steer: 0 };
    const mode = hooks.mode as Any;
    // One step, or several while no surfer rides: he is put in place at his step and steered from then on.
    const advance = (count: number) => {
      const { rider } = shot;
      if (!rider || step() + count <= rider.step) { hooks.mode.advance(count, idle as Any); return; }
      for (let n = 0; n < count; n += 1) {
        const since = (step() - rider.step) * STEP;
        if (step() === rider.step) mode.place(rider.place);
        hooks.mode.advance(1, { ...idle, ...(since <= 0 ? {} : rider.turn !== undefined && since >= rider.turn ? rider.then : rider.input) } as Any);
      }
    };
    // The heads are laid as the water uploads a snapshot: have it upload this one again, for this camera and these switches.
    const relay = (camera: PerspectiveCamera) => {
      if (!head) return;
      head.setEye(camera);
      mode.rollerFront.water.written = undefined;
    };
    const aim = ({ cam, camera }: (typeof cameras)[number], at: number) => {
      if (cam.board) {
        const [x, y, z] = mode.host.snapshot.board as ArrayLike<number> as number[];
        camera.position.set(x + cam.eye[0], y + cam.eye[1], z + cam.eye[2]);
        camera.lookAt(x + cam.to[0], y + cam.to[1], z + cam.to[2]);
        camera.updateMatrixWorld();
        return [x - cam.to[0], z - cam.to[2]];
      }
      const [dx, dz] = cam.follow && shot.follow ? [(shot.follow.along ?? 0) * (at - shot.follow.step) * STEP, shot.follow.speed * (at - shot.follow.step) * STEP] : [0, 0];
      camera.position.set(cam.eye[0] + dx, cam.eye[1], cam.eye[2] + dz);
      camera.lookAt(cam.to[0] + dx, cam.to[1], cam.to[2] + dz);
      camera.updateMatrixWorld();
      return [dx, dz];
    };
    const shoot = async (key: string, label: string) => {
      const blob = await new Promise<Blob | null>((resolve) => hooks.canvas.toBlob(resolve, 'image/jpeg', shot.quality ?? 0.93));
      if (blob) await post(`/upload?name=${shot.name}-${key}-${label}.jpg`, blob);
    };
    // The engine's motion runs with the sea, a step for a step, seen from the first camera.
    const living = new Map<string, LiveOnCanyon>();
    const eyeAt = (cam: ShotCamera, at: number) => ({ x: cam.eye[0], y: cam.eye[1], z: cam.eye[2] + (cam.follow && shot.follow ? shot.follow.speed * (at - shot.follow.step) * STEP : 0) });
    const liveFrom = steps[0] - (shot.since ?? 240);
    const live = () => {
      const { water } = mode.rollerFront;
      for (const [name, { power, motion }] of Object.entries(shot.live!)) if (!living.has(name)) living.set(name, new LiveOnCanyon(water.materialUniforms, power, motion));
      water.update();
      for (const run of living.values()) run.step((hooks as Any).renderer, mode.host.snapshot, mode.config?.dx ?? 1, solver.time - started, eyeAt(cameras[0].cam, step()));
    };
    let before: { at: number; place: Float32Array; move: Float32Array } | undefined;
    for (const at of steps) {
      while (shot.live && step() < at) {
        hooks.mode.advance(step() < liveFrom ? Math.min(12, liveFrom - step()) : 1, idle as Any);
        if (step() > liveFrom) live();
        await breathe();
      }
      while (step() < at) {
        // The last steps are drawn, so what the page itself carries from frame to frame (the wet sand, the current) is there.
        const left = at - step();
        const drawn = shot.warm ?? 12;
        advance(left > drawn ? Math.min(12, left - drawn) : 1);
        if (left <= drawn) { aim(cameras[0], step()); hooks.render(STEP, cameras[0].camera); }
        await breathe();
      }
      if (shot.measure && shot.live && head) {
        const { measureFoam } = await import('./foamMeasure');
        const { layStillCloud, STILL_CLOUD } = await import('./foamStillCloud');
        const { cam } = cameras[0];
        const crest = crestOf(mode, cam.to[2] + (shot.follow ? shot.follow.speed * (at - shot.follow.step) * STEP : 0), shot.measure);
        const round = (v: unknown) => JSON.parse(JSON.stringify(v, (_, x) => (typeof x === 'number' ? +x.toPrecision(3) : x)));
        for (const [name, run] of living) { const { place, move } = run.read((hooks as Any).renderer); await log({ measured: name, step: at, ...round(measureFoam(place, move, crest)) }); }
        for (const [name, { lay }] of Object.entries(shot.cloud ?? {})) {
          const { water } = mode.rollerFront;
          const cloud = layStillCloud(mode.host.snapshot, mode.config?.dx ?? 1, cameras[0].camera.position.clone().set(eyeAt(cam, at).x, eyeAt(cam, at).y, eyeAt(cam, at).z), (x, z) => sampleCubicHeight(water.surfaceData, water.grid, x, z), { ...STILL_CLOUD, ...lay });
          await log({ measured: name, step: at, ...round(measureFoam(dataOf(cloud.place), dataOf(cloud.move), crest, (cloud.each * FOAM_PACKED) / (Math.PI / 6))) });
          cloud.dispose();
        }
        if (at !== steps[0]) { await breathe(); continue; }
      }
      const front = mode.rollerFrontMesh as Any;
      const lip = mode.curlMesh?.mesh as Any;
      const label = String(at).padStart(5, '0');
      const where: Any = {};
      let pieces: number | undefined;
      let baked: Any;
      for (const { key, cam, camera } of cameras) {
        const [dx, dz] = aim({ key, cam, camera }, at);
        where[key] = { eye: camera.position.toArray().map((v) => +v.toFixed(2)), to: [+(cam.to[0] + dx).toFixed(2), cam.to[1], +(cam.to[2] + dz).toFixed(2)], fov: cam.fov };
        const draw = async (what: string, set?: () => void) => {
          // Twice: a program that has just changed compiles in the first.
          for (let n = 0; n < 2; n += 1) { set?.(); relay(camera); (hooks as Any).renderView(camera); }
          await shoot(key, what ? `${label}-${what}` : label);
        };
        if (shot.live && head) { await drawLive(hooks, head, camera, shot.live, living, draw, log); if (shot.cloud) await drawCloud(hooks, head, camera, shot.cloud, draw, log); if (shot.swap) await drawSwapped(hooks, head, camera, shot, living, draw); continue; }
        await draw('');
        if (shot.looks && mode.liveFoam) await drawLooks(hooks, shot.looks, draw, camera, before && { ...before, dt: (at - before.at) * STEP });
        pieces = head?.pieces;
        baked = mode.foamBitsMesh && { ...mode.foamBitsMesh.drawn };
        if (shot.sits && mode.foamBitsMesh && head) {
          const { foamBitsSit } = await import('./foamBitsSit');
          relay(camera);
          await log({ step: at, cam: key, ...foamBitsSit((hooks as Any).renderer, head, mode.foamBitsMesh, () => (hooks as Any).renderView(camera)) });
        }
        if (shot.cloud && head) await drawCloud(hooks, head, camera, shot.cloud, draw, log);
        for (const what of shot.also ?? []) {
          const spray = mode.spray.mesh as Any;
          const seen = spray.visible;
          const energy = WEAK_STRONG[what.split('-')[0]];
          if (what === 'no-spray') {
            const thrown = mode.foamBitsMesh?.mesh.material;
            await draw(what, () => { spray.visible = false; if (head) head.spray.visible = false; if (thrown) thrown.visible = false; });
            if (thrown) thrown.visible = true;
          }
          else if (head && what === 'no-bits') { await draw(what, () => { for (const { mesh } of head.coat) mesh.visible = false; }); for (const { mesh } of head.coat) mesh.visible = true; }
          else if (head && what === 'no-grain') {
            const flat = new Data3DTexture(new Uint8Array([128, 128]), 1, 1, 1);
            Object.assign(flat, { format: RGFormat, needsUpdate: true });
            const own = head.skinGrain.value;
            await draw(what, () => { head.skinGrain.value = flat; });
            head.skinGrain.value = own;
            flat.dispose();
          }
          else if (head && energy) await draw(what, () => { head.power = energy; if (!what.endsWith('spray')) spray.visible = head.spray.visible = false; });
          else if (head) await draw(what, () => { head.shown = what !== 'plain'; head.toning = what !== 'no-tone'; });
          spray.visible = seen;
          if (head) { head.shown = head.toning = true; head.power = 1; head.spray.visible = true; }
        }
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
      if (shot.steady && mode.foamBitsMesh) {
        const { stripsNow } = await import('./foamBitsSit');
        const changes: number[] = [];
        let fresh = 0;
        let shown = 0;
        let before = stripsNow(mode.foamBitsMesh);
        for (let n = 0; n < shot.steady; n += 1) {
          hooks.mode.advance(1, idle as Any);
          relay(cameras[0].camera);
          (hooks as Any).renderView(cameras[0].camera);
          const now = stripsNow(mode.foamBitsMesh);
          for (const strip of now) {
            const was = before.find((other) => other.key === strip.key && Math.abs(other.z - strip.z) < 1);
            // One that was not there: all it shows is new.
            if (!was) fresh = Math.max(fresh, strip.shows);
            changes.push(Math.abs(strip.shows - (was?.shows ?? 0)));
            shown += strip.shows;
          }
          before = now;
          if (n % 30 === 0) await breathe();
        }
        changes.sort((a, b) => a - b);
        await log({ step: at, steady: shot.steady, strips: changes.length, mean: +(shown / changes.length).toFixed(1), change: [0.5, 0.95, 0.99, 0.999, 1].map((q) => +changes[Math.floor(q * (changes.length - 1))].toFixed(2)), fresh: +fresh.toFixed(2) });
      }
      const snap = mode.host?.snapshot;
      const lost: number[] = [];
      for (let n = 0; n < (snap?.foamSectionCount ?? 0); n += 1) {
        const o = n * FOAM_SECTION_STRIDE;
        if (snap.foamSections[o + F.since] >= 0) lost.push(snap.foamSections[o + F.fast] / FOAM_SECTIONS.fast);
      }
      lost.sort((a, b) => a - b);
      // What the crests lose over half a second, kW a metre: tracks, median, 90 %, most.
      if (lost.length) await log({ step: at, kiloWatts: [lost.length, ...[0.5, 0.9, 1].map((q) => +(lost[Math.floor(q * (lost.length - 1))] / 1000).toFixed(2))] });
      if (mode.liveFoam && (shot.stir || Object.values(shot.looks ?? {}).some(({ held }) => held))) {
        const now = { at, ...stateOf((hooks as Any).renderer, mode.liveFoam.motion.state.present) };
        if (before && shot.stir) {
          const { measureStir } = await import('./foamMeasure');
          await log({ stir: at, since: before.at, ...measureStir(before.place, before.move, now.place, now.move, cameras[0].camera.position, shot.stir, (at - before.at) * STEP) });
        }
        before = now;
      }
      if (shot.aloft && mode.liveFoam) {
        const { place, move } = stateOf((hooks as Any).renderer, mode.liveFoam.motion.state.present);
        const { water } = mode.rollerFront;
        const eye = cameras[0].camera.position;
        const flies: number[][] = [];
        for (let n = 0; n < place.length; n += 4) {
          if (place[n + 3] < 0 || Math.hypot(place[n] - eye.x, place[n + 2] - eye.z) > 40) continue;
          const over = place[n + 1] - sampleCubicHeight(water.surfaceData, water.grid, place[n], place[n + 2]);
          if (over > shot.aloft) flies.push([n / 4, place[n], place[n + 2], over, place[n + 3], move[n], move[n + 1], move[n + 2], Math.floor(move[n + 3]), 100 * 0.5 * (move[n + 3] % 1)]);
        }
        const spread = (c: number) => { const line = flies.map((r) => r[c]).sort((a, b) => a - b); return [0, 0.1, 0.5, 0.9, 1].map((q) => +(line[Math.floor(q * (line.length - 1))] ?? 0).toFixed(2)); };
        const largest = [...flies].sort((p, q) => q[9] - p[9]).slice(0, 12).map((r) => r.map((v) => +v.toFixed(2)));
        await log({ step: at, aloft: flies.length, largest, thrown: flies.filter((r) => r[0] < 16384).length, x: spread(1), over: spread(3), age: spread(4), up: spread(6), kind: spread(8), centimetres: spread(9), some: flies.filter((_, n) => n % Math.max(1, Math.floor(flies.length / 8)) === 0).map((r) => r.map((v) => +v.toFixed(2))) });
      }
      if (shot.crown && mode.liveFoam) {
        const { crownColumns, crownCut, crownNumbers, crownUnder } = await import('./foamCrown');
        const { place, move } = stateOf((hooks as Any).renderer, mode.liveFoam.motion.state.present);
        const { water } = mode.rollerFront;
        const { position } = cameras[0].camera, { births } = mode.liveFoam;
        const seen = cameras[0].cam.to[2] + (position.z - cameras[0].cam.eye[2]);
        const columns = crownColumns(place, move, births.front, births.fronts, (x, z) => sampleCubicHeight(water.surfaceData, water.grid, x, z), position.x + shot.crown[0], position.x + shot.crown[1], seen);
        await log({ step: at, ring: ringOf(place, move), crown: crownNumbers(columns), under: crownUnder(place, move, (x, z) => sampleCubicHeight(water.surfaceData, water.grid, x, z), position, 40), tops: columns.map((c) => Math.round(100 * c.over)).join(' '), cut: crownCut(place, move, columns, (x, z) => sampleCubicHeight(water.surfaceData, water.grid, x, z)) });
      }
      for (const x of shot.across ?? []) {
        const { surfaceData, aerationData, grid } = mode.rollerFront.water;
        const i = Math.round((x - grid.xMin) / grid.spacing);
        const z0 = cameras[0].camera.position.z;
        const line: number[][] = [];
        for (let j = 0; j < grid.nz; j += 1) {
          const z = grid.zMin + j * grid.spacing;
          const n = j * grid.nx + i;
          if (Math.abs(z - z0) < 45) line.push([z, surfaceData[2 * n], surfaceData[2 * n + 1], aerationData[2 * n], aerationData[2 * n + 1]].map((v) => +v.toFixed(2)));
        }
        await log({ step: at, across: x, grid: [grid.nx, grid.nz, grid.spacing], line });
      }
      if (mode.liveFoam) {
        const { front, fronts } = mode.liveFoam.births;
        // The fronts where the camera looks: along the beach, out to sea, height, foam, pace, seconds since they landed.
        const x0 = cameras[0].camera.position.x;
        // What the laws ask for there, m2, on the average of the fronts from 3 to 9 m beside the camera.
        const asks = (x: number) => { let sum = 0; for (let n = 0; n < fronts; n += 1) if (front[16 * n] >= x + 3 && front[16 * n] < x + 9 && front[16 * n + 13] >= 0) sum += front[16 * n + 8] * front[16 * n + 4]; return +(sum / 6).toFixed(3); };
        const near = Array.from({ length: fronts }, (_, n) => front.subarray(16 * n, 16 * n + 16)).filter((r: Float32Array) => Math.abs(r[0] - x0 - 6) < 0.6 && r[8] > 0.02)
          .map((r: Float32Array) => [r[0], r[1], r[6], r[8], r[5], r[13]].map((v) => +v.toFixed(2)));
        // And along the whole line: how the foam a metre is spread over the fronts that have landed, and the ten with the most (x, z, height, foam, seconds since).
        const landed = Array.from({ length: fronts }, (_, n) => front.subarray(16 * n, 16 * n + 16)).filter((r: Float32Array) => r[13] >= 0 && r[8] > 0.005).sort((a: Float32Array, b: Float32Array) => a[8] - b[8]);
        const show = (r: Float32Array) => [r[0], r[1], r[6], r[8], r[13]].map((v) => +v.toFixed(2));
        if (near[0]) {
          const { present } = mode.liveFoam.motion.state, sheets = [0, 1].map((k) => { const into = new Float32Array(present.width * present.height * 4); (hooks as Any).renderer.readRenderTargetPixels(present, 0, 0, present.width, present.height, into, undefined, k); return into; });
          await log({ step: at, relief: foamRelief(sheets[0], sheets[1], [x0, x0 + 10], [near[0][1] - 3, near[0][1] + 6]) });
        }
        await log({ step: at, live: mode.liveFoam.count((hooks as Any).renderer, near[0] ? [x0 + 3, x0 + 9, near[0][1] + 1.5] : undefined), asks: asks(x0), beside: near[0] ? Array.from({ length: 12 }, (_, k) => { let sum = 0; for (let n = 0; n < fronts; n += 1) if (front[16 * n] >= x0 - 9 + 3 * k && front[16 * n] < x0 - 6 + 3 * k && front[16 * n + 13] >= 0 && Math.abs(front[16 * n + 1] - near[0][1]) < 9) sum += front[16 * n + 8] * front[16 * n + 4]; return (sum / 3).toFixed(2); }).join(' ') : undefined, near, foams: [landed.length, ...[0.1, 0.25, 0.5, 0.75, 0.9, 1].map((q) => +(landed[Math.floor(q * (landed.length - 1))]?.[8] ?? 0).toFixed(3))], most: landed.slice(-10).map(show) });
      }
      await log({ step: at, water: hashOf(solver.h, solver.qx, solver.qz), pieces, bits: head?.coat.map(({ mesh, set }: Any) => mesh.geometry.instanceCount * set.bits), baked, solver: solver.time, sea: sim.seaTime, width, height, cams: where });
      await breathe();
    }
    // The texture units each program really holds (three's own with ours).
    const { gl, programs } = headPrograms(hooks);
    await log({ units: { fragment: gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS), vertex: gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS), both: gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS) } });
    for (const { name, program } of programs) {
      const units: string[] = [];
      for (let n = 0; n < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); n += 1) {
        const u = gl.getActiveUniform(program, n)!;
        if ([gl.SAMPLER_2D, gl.SAMPLER_CUBE, gl.SAMPLER_2D_SHADOW, gl.SAMPLER_3D, gl.SAMPLER_2D_ARRAY].includes(u.type as never)) units.push(`${u.name}${u.size > 1 ? ` x${u.size}` : ''}`);
      }
      await log({ program: name, units });
    }
    await log({ finished: true, name: shot.name });
  } catch (error) {
    await log({ failed: String(error), stack: (error as Error)?.stack });
  }
}

const sheets = new Map<string, Promise<PiecesAsset>>();
const sheetOf = async (folder = 'assets/foam-engine') => {
  if (!sheets.has(folder)) sheets.set(folder, import('../scene/foamLive/piecesAsset').then(({ loadPieces }) => loadPieces(folder)));
  return sheets.get(folder)!;
};
/** `picture` with the pieces alone: no head, no raised front, no spray, and the water under them white. */
async function alone(hooks: RecordingHooks, head: Any, pieces: { mesh: Any }, place: Float32Array, move: Float32Array, picture: (set: () => void) => Promise<void>): Promise<void> {
  const mode = hooks.mode as Any;
  const { water } = mode.rollerFront;
  const raised = (window as Any).waterRollerFront as (on: boolean) => void;
  const tone = water.foamTone;
  const spray = mode.spray.mesh as Any;
  head.shown = false;
  mode.scene.add(pieces.mesh);
  water.foamTone = (surface: Float32Array, air: Float32Array, grid: SurfaceGrid, ...rest: unknown[]) => { tone(surface, air, grid, ...rest); whitenUnder(surface, air, grid, place, move); };
  raised(false);
  await picture(() => { spray.visible = false; });
  raised(true);
  spray.visible = true;
  water.foamTone = tone;
  mode.scene.remove(pieces.mesh);
  head.shown = true;
}

/** The live foam's two textures, read back. */
function stateOf(renderer: Any, present: Any): { place: Float32Array; move: Float32Array } {
  const [place, move] = [0, 1].map((n) => { const data = new Float32Array(present.width * present.height * 4); renderer.readRenderTargetPixels(present, 0, 0, present.width, present.height, data, undefined, n); return data; });
  return { place, move };
}

const looksDrawn = new Map<string, Any>();
/** The game's live foam with other looks. */
async function drawLooks(hooks: RecordingHooks, looks: NonNullable<FoamShot['looks']>, draw: (what: string, set?: () => void) => Promise<void>, camera: PerspectiveCamera, before?: { place: Float32Array; move: Float32Array; dt: number }): Promise<void> {
  const mode = hooks.mode as Any;
  const live = mode.liveFoam;
  const texture = (data: Float32Array) => Object.assign(new DataTexture(data, 512, 256, RGBAFormat, FloatType), { needsUpdate: true });
  const { water } = mode.rollerFront;
  const { FoamPieces, PIECES_LOOK } = await import('../scene/foamLive/FoamPieces');
  const tone = water.foamTone;
  for (const [name, { look, sheet, under = true, held, pan = 0, lace = true }] of Object.entries(looks)) {
    if (!looksDrawn.has(name)) looksDrawn.set(name, FoamPieces.of(await sheetOf(sheet), water.materialUniforms, live.motion, look && { ...PIECES_LOOK, ...look }));
    const pieces = looksDrawn.get(name);
    mode.scene.add(pieces.mesh);
    const old = held && before && { place: before.place.slice(), move: before.move };
    if (old && held === 'own') for (let n = 0; n < old.place.length; n += 4) for (let c = 0; c < 3; c += 1) old.place[n + c] += old.move[n + c] * before!.dt;
    const [heldPlace, heldMove] = old ? [texture(old.place), texture(old.move)] : [];
    const turn = pan * 2 * Math.tan((camera.fov * Math.PI) / 360) / (hooks as Any).renderer.domElement.height;
    camera.rotateY(turn);
    water.setFoamLace(lace);
    camera.updateMatrixWorld();
    await draw(name, () => { live.pieces.mesh.material.visible = false; if (heldPlace) pieces.show(heldPlace, heldMove); else pieces.follow(live.motion); water.foamTone = under ? tone : undefined; water.written = undefined; });
    camera.rotateY(-turn);
    water.setFoamLace(true);
    camera.updateMatrixWorld();
    water.foamTone = tone;
    water.written = undefined;
    live.pieces.mesh.material.visible = true;
    mode.scene.remove(pieces.mesh);
  }
}

const liveDrawn = new Map<string, Any>();
/** One camera's picture of each motion. */
async function drawLive(hooks: RecordingHooks, head: Any, camera: PerspectiveCamera, shots: NonNullable<FoamShot['live']>, living: Map<string, LiveOnCanyon>, draw: (what: string, set?: () => void) => Promise<void>, log: (line: unknown) => Promise<void>): Promise<void> {
  const mode = hooks.mode as Any;
  const { FoamPieces, PIECES_LOOK } = await import('../scene/foamLive/FoamPieces');
  for (const [name, { look, sheet }] of Object.entries(shots)) {
    const run = living.get(name)!;
    if (!liveDrawn.has(name)) liveDrawn.set(name, FoamPieces.of(await sheetOf(sheet), mode.rollerFront.water.materialUniforms, run.motion, look && { ...PIECES_LOOK, ...look }));
    const pieces = liveDrawn.get(name);
    const { place, move } = run.read((hooks as Any).renderer);
    pieces.follow(run.motion);
    await alone(hooks, head, pieces, place, move, (set) => draw(name, set));
    await log({ live: name, power: run.power, ...run.count(camera.position, mode.config?.dx ?? 1) });
  }
}

/** One camera's still cloud, by each name, and today's foam of the same moment first. */
async function drawCloud(hooks: RecordingHooks, head: Any, camera: PerspectiveCamera, clouds: NonNullable<FoamShot['cloud']>, draw: (what: string, set?: () => void) => Promise<void>, log: (line: unknown) => Promise<void>): Promise<void> {
  const mode = hooks.mode as Any;
  const { water } = mode.rollerFront;
  const [{ FoamPieces, PIECES_LOOK }, { layStillCloud, STILL_CLOUD }] = await Promise.all([import('../scene/foamLive/FoamPieces'), import('./foamStillCloud')]);
  head.shown = false;
  await draw('flat');
  for (const [name, { lay, look, sheet }] of Object.entries(clouds)) {
    const cloud = layStillCloud(mode.host.snapshot, mode.config?.dx ?? 1, camera.position, (x, z) => sampleCubicHeight(water.surfaceData, water.grid, x, z), { ...STILL_CLOUD, ...lay });
    const drawn = new FoamPieces(await sheetOf(sheet), water.materialUniforms, cloud.pile, look && { ...PIECES_LOOK, ...look });
    drawn.show(cloud.place, cloud.move);
    await alone(hooks, head, drawn, cloud.place.image.data as unknown as Float32Array, cloud.move.image.data as unknown as Float32Array, (set) => draw(name, set));
    await log({ cloud: name, pieces: cloud.count, foam: cloud.foam, perMetre: +cloud.perMetre.toFixed(0), perSquare: +cloud.perSquare.toFixed(0), crest: cloud.crest, across: cloud.across });
    drawn.mesh.geometry.dispose();
    drawn.mesh.material.dispose();
    cloud.dispose();
  }
  head.shown = true;
}

const dataOf = (texture: DataTexture) => texture.image.data as unknown as Float32Array;
/** The crest nearest to `near` (z), column for column. */
function crestOf(mode: Any, near: number, { from, to }: { from: number; to: number }): MeasuredCrest {
  const { water } = mode.rollerFront;
  const { foamSections, foamSectionCount } = mode.host.snapshot;
  const at = new Map<number, number>();
  for (let n = 0; n < foamSectionCount; n += 1) {
    const o = n * FOAM_SECTION_STRIDE;
    const [x, z] = [foamSections[o + F.x], foamSections[o + F.z]];
    if (!(foamSections[o + F.since] >= 0) || x < from - 2 || x > to + 2) continue;
    if (!at.has(x) || Math.abs(z - near) < Math.abs(at.get(x)! - near)) at.set(x, z);
  }
  const line = [...at].sort((a, b) => a[0] - b[0]);
  return {
    from, to, water: (x, z) => sampleCubicHeight(water.surfaceData, water.grid, x, z),
    z: (x) => { const i = Math.min(line.length - 2, Math.max(0, line.findIndex(([q]) => q > x) - 1)); const [[a, p], [b, q]] = [line[i], line[i + 1]]; return p + ((q - p) * (x - a)) / (b - a); },
  };
}

/** Each mass with the other's sizes: `their-sizes` on the cloud's places, `my-sizes` on the motion's. */
async function drawSwapped(hooks: RecordingHooks, head: Any, camera: PerspectiveCamera, shot: FoamShot, living: Map<string, LiveOnCanyon>, draw: (what: string, set?: () => void) => Promise<void>): Promise<void> {
  const mode = hooks.mode as Any;
  const { water } = mode.rollerFront;
  const [{ FoamPieces, PIECES_LOOK }, { layStillCloud, STILL_CLOUD }, { withSizesOf }] = await Promise.all([import('../scene/foamLive/FoamPieces'), import('./foamStillCloud'), import('./foamMeasure')]);
  const texture = (data: Float32Array) => Object.assign(new DataTexture(data, 512, 256, RGBAFormat, FloatType), { needsUpdate: true });
  for (const [liveName, cloudName] of shot.swap!) {
    const motion = living.get(liveName)!.read((hooks as Any).renderer);
    const cloud: StillCloud = layStillCloud(mode.host.snapshot, mode.config?.dx ?? 1, camera.position, (x, z) => sampleCubicHeight(water.surfaceData, water.grid, x, z), { ...STILL_CLOUD, ...shot.cloud![cloudName].lay });
    const still = { place: dataOf(cloud.place), move: dataOf(cloud.move) };
    const { look, sheet } = shot.cloud![cloudName];
    const theirs = withSizesOf(still.place, still.move, motion);
    const mine = withSizesOf(motion.place, motion.move, still);
    const drawn = new FoamPieces(await sheetOf(sheet), water.materialUniforms, cloud.pile, look && { ...PIECES_LOOK, ...look });
    drawn.show(cloud.place, texture(theirs));
    await alone(hooks, head, drawn, still.place, theirs, (set) => draw(`${cloudName}-their-sizes`, set));
    const live = liveDrawn.get(liveName);
    live.show(texture(motion.place.slice()), texture(mine));
    await alone(hooks, head, live, motion.place, mine, (set) => draw(`${liveName}-my-sizes`, set));
  }
}

/** The water's own bits in one number, to hold a run with the switch on against one with it off. */
/** One number for all the pieces that live, by their places in the ring. */
function ringOf(place: Float32Array, move: Float32Array): string {
  const lives: number[] = [];
  for (let n = 0; n < place.length; n += 4) if (place[n + 3] >= 0) lives.push(n, ...place.subarray(n, n + 4), ...move.subarray(n, n + 4));
  return `${hashOf(new Float32Array(lives))} of ${lives.length / 9}`;
}

function hashOf(...arrays: (Float64Array | Float32Array)[]): string {
  let h = 0x811c9dc5 | 0;
  for (const a of arrays) for (const word of new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2)) h = Math.imul(h ^ word, 0x01000193) ^ (h >>> 13);
  return (h >>> 0).toString(16).padStart(8, '0');
}

/** What the `weak` and `strong` pictures make of the measured energy. */
const WEAK_STRONG: Record<string, number> = { weak: 0.25, strong: 3 };

/** The compiled programs of the foam engine's own materials, and the water's. */
function headPrograms(hooks: RecordingHooks): { gl: WebGL2RenderingContext; programs: { name: string; program: WebGLProgram }[] } {
  const renderer = (hooks as Any).renderer as Any;
  const all = (renderer?.info?.programs ?? []) as { name: string; cacheKey: string; program: WebGLProgram }[];
  const own = all.filter((p) => p.name.startsWith('foam-live')).map(({ name, program }) => ({ name, program }));
  return { gl: renderer?.getContext(), programs: own.concat(all.filter((p) => /breakline-(foam\d?|water-surface)-/.test(p.cacheKey)).map((p) => ({ name: `${/breakline-(foam\d?-[a-z]+|water-surface-[a-z]+)/.exec(p.cacheKey)![0]}${p.cacheKey.includes('-far-') ? ' far' : ''}`, program: p.program }))) };
}
