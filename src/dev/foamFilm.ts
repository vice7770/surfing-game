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
import { alongPilot } from './alongPilot';
import { foamRelief } from './foamRelief';
import { DataTexture, FloatType, PerspectiveCamera, RGBAFormat } from 'three';
import { GPU_TIER_COMPONENTS } from '../game/PhysicalMode';
import { physicalSettingsFor, type SwellSize } from '../game/SurfConditions';
import { LocalSurfZone } from '../game/SurfZoneHost';
import { breathe } from './devStepping';
import type { RecordingHooks } from './rideRecorder';
import type { FoamRise } from './foamRise';
import type { PiecesLook } from '../scene/foamLive/FoamPieces';
import type { PiecesAsset } from '../scene/foamLive/piecesAsset';
import { sampleCubicHeight } from '../scene/water/cubicSurface';
import { waterMood } from '../scene/water/waterMood';
import { BREAK_LINE_FIELD as L, BREAK_LINE_STRIDE } from '../wave/foamEngine/breakLine';
import { FOAM_FRONT_FIELD, FOAM_FRONT_STRIDE } from '../wave/foamEngine/foamBirths';
import { RIDER_PHASES, RIDER_SNAPSHOT } from '../wave/SurfZoneRunner';

/** `near` cuts away what is nearer than this, m: a section through the crest, seen from its side. */
interface ShotCamera { eye: [number, number, number]; to: [number, number, number]; fov: number; follow?: boolean; near?: number;
  /** `eye` and `to` are metres from the surfer's board. */
  board?: boolean;
  /** The game's own camera, as it follows the surfer; its `eye`, `to` and `fov` don't count. */
  game?: boolean;
  /** A way of its own, in place of `eye` and `to`: [step, eye x, y, z, to x, y, z], straight from one row to the next. */
  path?: number[][];
  /** Only at these of the shot's `steps`. */
  at?: number[] }
interface FoamShot {
  name: string;
  /** `stance`: the player's own setting, regular without it. */
  sea: { seed: number; swell: SwellSize; spot?: 'pool'; stance?: 'regular' | 'goofy' };
  /** The view a `game` camera takes, the player's own choice: the front one without it. */
  view?: 'front' | 'behind' | 'side' | 'overview';
  width?: number;
  height?: number;
  steps?: number[];
  from?: number;
  to?: number;
  every?: number;
  cams: Record<string, ShotCamera>;
  follow?: { z: number; step: number; speed: number; along?: number };
  layers?: number[] | true;
  quality?: number;
  /** The game's own live foam (`?foamEngine=on`) again by each name: with other numbers of `PIECES_LOOK`, another sheet, or `under: false`, without the white under it. `held` draws the pieces of the moment before: standing `still`, or each gone on at its `own` speed; `pan` turns the camera by so many pixels, so that only what the picture's own grid does to them changes; `lace: false` leaves the flat foam as it was before the engine's lace. */
  looks?: Record<string, { look?: Partial<PiecesLook>; sheet?: string; under?: boolean; held?: 'still' | 'own'; pan?: number; lace?: boolean }>;
  /** The game's live foam within so many m of the first camera: how its pieces stir from one of `steps` to the next (`measureStir`). */
  stir?: number;
  /** What the live foam has in the air, more than so many m over the water and within 40 m of the first camera: where from, how old, how fast. */
  aloft?: number;
  /** How the live foam's top stands along the front beside the first camera, from so many m to so many beside it (`foamCrown`). */
  crown?: [number, number];
  /** Why its pieces go up, on the same stretch: a file of rows (`RISE_FIELDS`) a moment (`foamRise`). Every step before it has to be drawn (`warm`). */
  rise?: boolean;
  /** The ring itself, a file a moment: all places (x, y, z, age), then all speeds with kind and size. */
  ring?: boolean;
  /** The steps at which the first camera draws the held moment again with one layer less at a time, to find what draws a fault: the parts of the water's own colour (`PEELS`), then every object in the scene. */
  peel?: number[];
  /** Only these of `PEELS`, no objects, and for every camera. */
  peels?: string[];
  /** The held moment again with other numbers of the big-wave light and the pool's (`waterMoodUniforms`, `poolLightUniforms`), a picture a name. */
  tunes?: Record<string, Record<string, number | number[]>>;
  /** Points of the first camera's picture, in pixels: where on the water each lies, and what the water has there (`probeWater`). */
  probe?: Record<string, [number, number][]>;
  /** The drawn water's own white across the wave at these places along the beach: out to sea, height, foam, air, every metre. */
  across?: number[];
  /** How many steps before each moment are drawn, 12 without it: the live foam (`FoamLive`) only moves in drawn steps, and needs about 300 to be itself. */
  warm?: number;
  /** Sea steps a drawn picture: 1, a page at 60 pictures a second; 2 at 30, 3 at 20 (`together` is its older name). `long`: the live foam then takes one step for both (`?foamPace=picture`). */
  pace?: number;
  together?: 1 | 2;
  long?: boolean;
  /** A surfer put on the wave at `step`, who then holds `input`, and from `turn` s on `then`. */
  rider?: { step: number; place: Record<string, unknown>; input?: Record<string, unknown>; turn?: number; then?: Record<string, unknown>; /** He paddles, stands and rides along the wave by himself (`alongPilot`). */ along?: boolean };
  /** The game's own start played through: what the player holds, [from, to, input] in steps, a later row over an earlier one. */
  play?: [number, number, Record<string, unknown>][];
  /** No film: surfers put on the wave one after the other, and how long each stands (at most 14 s), to find a ride for `rider`. */
  tries?: NonNullable<FoamShot['rider']>[];
  /** And with other numbers of its forces and births (`FOAM_FORCES`, `FOAM_FILLING`); `slope` in the law as well. */
  numbers?: Record<string, number | [number, number]>;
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
    if (shot.sea.stance) (hooks as Any).setStance(shot.sea.stance);
    if (shot.view) hooks.mode.defaultView = shot.view;
    await hooks.start(settings, { componentCount: GPU_TIER_COMPONENTS, seed: shot.sea.seed } as Any);
    (hooks as Any).setTimeOfDay?.('midday');
    const width = shot.width ?? 1280;
    const height = shot.height ?? 720;
    hooks.resize(width, height);
    const host = hooks.mode.host;
    if (!(host instanceof LocalSurfZone)) throw new Error('Film with inpage and the processor\'s water');
    const sim = (host.runner as Any).simulation;
    if (shot.tries) { await tryRides(hooks, () => hooks.start(settings, { componentCount: GPU_TIER_COMPONENTS, seed: shot.sea.seed } as Any), shot.tries, log); await log({ finished: true, name: shot.name }); return; }
    const { solver } = sim;
    const started = solver.time as number;
    const step = () => Math.round((solver.time - started) / STEP);
    await log({ ready: solver.time, seaOffset: sim.seaTimeOffset, seed: sim.config.seed, components: sim.config.componentCount, foamEngine: sim.config.foamEngine ?? null, look: sim.config.foamBody });
    const steps = shot.steps ?? Array.from({ length: Math.floor((shot.to! - shot.from!) / shot.every!) + 1 }, (_, n) => shot.from! + n * shot.every!);
    const cameras = Object.entries(shot.cams).map(([key, cam]) => ({ key, cam, camera: new PerspectiveCamera(cam.fov, width / height, cam.near ?? 0.1, 3000) }));
    // The pieces' pictures arrive by themselves: draw once to ask for them, then wait.
    if (sim.config.foamEngine || sim.config.poolSea) {
      hooks.render(STEP, cameras[0].camera);
      for (let n = 0; n < 100 && (hooks.mode as Any).liveFoamLoad === 'loading'; n += 1) await new Promise((done) => setTimeout(done, 100));
      const moves = (hooks.mode as Any).liveFoam?.motion;
      for (const [name, value] of Object.entries(shot.numbers ?? {})) if (moves) (name in moves.forces ? moves.forces : moves.filling)[name] = value;
      // The slope is the law's too: there it sets how much foam lies on a front, in the motion only how that foam goes.
      if (shot.numbers?.slope) ((await import('../wave/foamEngine/foamBirths')).FOAM_LAWS as { slope: number }).slope = shot.numbers.slope as number;
      if (shot.long) (hooks.mode as Any).liveFoam?.takeTogether(2);
      await log({ liveFoam: (hooks.mode as Any).liveFoamLoad });
    }
    const idle = { paddle: false, popUp: false, steer: 0 };
    const mode = hooks.mode as Any;
    // One step, or several while no surfer rides: he is put in place at his step and steered from then on.
    let hands: (() => Any) | undefined;
    const advance = (count: number) => {
      const { rider, play } = shot;
      if (play) {
        for (let n = 0; n < count; n += 1) hooks.mode.advance(1, Object.assign({ ...idle }, ...play.filter(([from, to]) => step() >= from && step() < to).map(([, , held]) => held)) as Any);
        return;
      }
      if (!rider || step() + count <= rider.step) { hooks.mode.advance(count, idle as Any); return; }
      for (let n = 0; n < count; n += 1) {
        const since = (step() - rider.step) * STEP;
        if (step() === rider.step) mode.place(rider.place);
        else if (rider.along) { hands ??= alongPilot((host as Any).runner); hooks.mode.advance(1, hands()); continue; }
        hooks.mode.advance(1, { ...idle, ...(since <= 0 ? { paddle: !!rider.along } : rider.turn !== undefined && since >= rider.turn ? rider.then : rider.input) } as Any);
      }
    };
    const aim = ({ cam, camera }: (typeof cameras)[number], at: number) => {
      if (cam.game) {
        const own = mode.camera.camera as PerspectiveCamera;
        camera.position.copy(own.position);
        camera.quaternion.copy(own.quaternion);
        if (camera.fov !== own.fov) { camera.fov = own.fov; camera.updateProjectionMatrix(); }
        camera.updateMatrixWorld();
        return [0, 0];
      }
      if (cam.path) {
        const next = cam.path.findIndex(([step]) => step >= at);
        const n = next < 0 ? cam.path.length - 1 : Math.max(1, next);
        const [from, to] = [cam.path[n - 1], cam.path[n]];
        const t = Math.min(1, Math.max(0, (at - from[0]) / (to[0] - from[0])));
        const [ex, ey, ez, tx, ty, tz] = from.slice(1).map((v, k) => v + t * (to[k + 1] - v));
        camera.position.set(ex, ey, ez);
        camera.lookAt(tx, ty, tz);
        camera.updateMatrixWorld();
        return [tx - cam.to[0], tz - cam.to[2]];
      }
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
    let before: { at: number; place: Float32Array; move: Float32Array } | undefined;
    let rise: FoamRise | undefined;
    const sea = (x: number, z: number) => sampleCubicHeight(mode.rollerFront.water.surfaceData, mode.rollerFront.water.grid, x, z);
    /** The stretch of crest `crown` names, and where the first camera looks for it. */
    const stretch = (): [typeof sea, number, number, number] => {
      const { cam, camera: { position } } = cameras[0];
      return [sea, position.x + shot.crown![0], position.x + shot.crown![1], cam.to[2] + position.z - cam.eye[2]];
    };
    for (const at of steps) {
      while (step() < at) {
        // The last steps are drawn, so what the page itself carries from frame to frame (the wet sand, the current) is there.
        const left = at - step();
        // The game's own camera follows the surfer from one drawn picture to the next: three seconds of them, or it hangs where they were.
        const drawn = Math.max(shot.warm ?? 12, cameras.some(({ cam }) => cam.game) ? 180 : 0);
        const pace = Math.min(shot.pace ?? shot.together ?? 1, left);
        advance(left > drawn ? Math.min(12, left - drawn) : pace);
        if (left <= drawn) {
          aim(cameras[0], step());
          hooks.render(pace * STEP, cameras[0].camera);
          if (shot.rise && shot.crown && mode.liveFoam) {
            rise ??= new (await import('./foamRise')).FoamRise(mode.liveFoam, (hooks as Any).renderer);
            rise.follow(...stretch());
          }
        }
        await breathe();
      }
      if (at === steps[0] || at === steps[steps.length - 1]) await log({ step: at, light: lightDrawn(hooks, shot.sea.spot === 'pool') });
      const front = mode.rollerFrontMesh as Any;
      const lip = mode.curlMesh?.mesh as Any;
      const label = String(at).padStart(5, '0');
      const where: Any = {};
      for (const { key, cam, camera } of cameras) {
        if (cam.at && !cam.at.includes(at)) continue;
        const [dx, dz] = aim({ key, cam, camera }, at);
        where[key] = { ...(cam.game ? { view: mode.camera.view } : {}), eye: camera.position.toArray().map((v) => +v.toFixed(2)), to: [+(cam.to[0] + dx).toFixed(2), cam.to[1], +(cam.to[2] + dz).toFixed(2)], fov: cam.fov };
        const draw = async (what: string, set?: () => void) => {
          // Twice: a program that has just changed compiles in the first.
          for (let n = 0; n < 2; n += 1) { set?.(); (hooks as Any).renderView(camera); }
          await shoot(key, what ? `${label}-${what}` : label);
        };
        await draw('');
        const probe = async (what: string) => { if (key === cameras[0].key && shot.probe?.[at]) await log({ step: at, probe: what, at: probeWater(mode, camera, shot.probe[at], width, height) }); };
        await probe('as drawn');
        if ((key === cameras[0].key || shot.peels) && shot.peel?.includes(at)) await drawPeeled(hooks, draw, log, probe, shot.peels);
        for (const [name, numbers] of Object.entries(shot.tunes ?? {})) {
          const back = await tuneLight(numbers);
          await draw(name);
          back();
        }
        if (shot.looks && mode.liveFoam) await drawLooks(hooks, shot.looks, draw, camera, before && { ...before, dt: (at - before.at) * STEP });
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
      const line = mode.liveFoam?.line;
      const lost: number[] = [];
      for (let o = 0; o < (line?.count ?? 0) * BREAK_LINE_STRIDE; o += BREAK_LINE_STRIDE) if (line.rows[o + L.since] >= 0) lost.push(line.rows[o + L.rolling] + line.rows[o + L.landing]);
      lost.sort((a, b) => a - b);
      // What the landed crests give the foam now, kW a metre: how many, median, 90 %, most.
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
        const { births } = mode.liveFoam;
        const [, from, to, seen] = stretch();
        const columns = crownColumns(place, move, births.front, births.fronts, sea, from, to, seen);
        await log({ step: at, ring: ringOf(place, move), crown: crownNumbers(columns), under: crownUnder(place, move, sea, cameras[0].camera.position, 40), tops: columns.map((c) => Math.round(100 * c.over)).join(' '), cut: crownCut(place, move, columns, sea) });
        // The water ahead of that stretch, m deep: the toe should stray by 0.14 of it.
        const deep: number[] = [];
        for (let o = 0; o < births.fronts * FOAM_FRONT_STRIDE; o += FOAM_FRONT_STRIDE) if (births.front[o] >= from && births.front[o] <= to && Math.abs(births.front[o + 1] - seen) < 8) deep.push(births.front[o + FOAM_FRONT_FIELD.depth]);
        await log({ step: at, waterAhead: deep.sort((a, b) => a - b)[deep.length >> 1]?.toFixed(2) });
        if (rise) {
          await log({ step: at, rise: [rise.steps, rise.lost] });
          await post(`/upload?name=${shot.name}-rise-${label}.bin`, rise.look(...stretch()).buffer as ArrayBuffer);
          await post(`/upload?name=${shot.name}-sea-${label}.bin`, rise.sea(...stretch()).buffer as ArrayBuffer);
        }
      }
      if (shot.ring && mode.liveFoam) {
        const { place, move } = stateOf((hooks as Any).renderer, mode.liveFoam.motion.state.present);
        await post(`/upload?name=${shot.name}-ring-${label}.bin`, new Blob([place as Float32Array<ArrayBuffer>, move as Float32Array<ArrayBuffer>]));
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
      const surfer = mode.host.snapshot.rider;
      await log({ step: at, water: hashOf(solver.h, solver.qx, solver.qz), solver: solver.time, sea: sim.seaTime, width, height, cams: where,
        ...(shot.play ? { surfer: [RIDER_PHASES[surfer[RIDER_SNAPSHOT.phase]], ...Array.from(mode.host.snapshot.board as ArrayLike<number>).slice(0, 3).map((v) => +v.toFixed(3))],
          // The middle of the surfer's seven points: where to look for them once they have fallen.
          body: [0, 1, 2].map((k) => { let sum = 0; for (let n = 0; n < 7; n += 1) sum += surfer[RIDER_SNAPSHOT.points + 3 * n + k]; return +(sum / 7).toFixed(3); }) } : {}) });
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

/** The graphics level the address names and the light in the picture; a film that asks for the big-wave light and doesn't get it stops here. */
function lightDrawn(hooks: RecordingHooks, pool: boolean): Record<string, unknown> {
  const asked = new URLSearchParams(location.search), look = (hooks as Any).water.drawnLook as string, drawn = waterMood.on && look === 'rich';
  const light = { graphics: asked.get('graphics') ?? 'not named: the page tests its own speed', waterMood: asked.get('waterMood') ?? 'off', look, drawn };
  // The Wave Pool has it by a switch of its own (`poolSea.ts`): the Canyon's alone changes nothing there.
  const wanted = pool ? ['light', 'new'].includes(asked.get('poolSea') ?? '') : asked.get('waterMood') === 'bold';
  if (wanted ? !drawn : pool && drawn) throw new Error(`The big-wave light is ${wanted ? 'asked for and not drawn' : 'drawn and not asked for'}: ${JSON.stringify(light)}`);
  return light;
}

/** Each surfer on the sea from its beginning, nothing drawn: when he falls, and where he is every second. */
async function tryRides(hooks: RecordingHooks, again: () => Promise<void>, tries: NonNullable<FoamShot['tries']>, log: (line: unknown) => Promise<void>): Promise<void> {
  const mode = hooks.mode as Any, idle = { paddle: false, popUp: false, steer: 0 };
  let fresh = true;
  for (const [n, ride] of tries.entries()) {
    if (!fresh) await again();
    fresh = false;
    for (let at = 0; at < ride.step; at += 12) { hooks.mode.advance(Math.min(12, ride.step - at), idle as Any); await breathe(); }
    mode.place(ride.place);
    const way: number[][] = [];
    let stood = 0, stands = -1, hands: (() => Any) | undefined;
    for (let k = 0; k < (ride.along ? 26 : 14) * 60; k += 1) {
      const since = k * STEP;
      if (ride.along && k > 0) hands ??= alongPilot(mode.host.runner);
      hooks.mode.advance(1, hands ? hands() : { ...idle, ...(k === 0 ? { paddle: !!ride.along } : ride.turn !== undefined && since >= ride.turn ? ride.then : ride.input) } as Any);
      const { board, rider } = mode.host.snapshot;
      if (stands < 0 && RIDER_PHASES[rider[RIDER_SNAPSHOT.phase]] === 'standing') stands = since;
      if (k % 30 === 0 || stands === since) way.push([since, board[0], board[1], board[2], rider[RIDER_SNAPSHOT.phase]].map((v: number) => +v.toFixed(2)));
      if (k % 20 === 0) await breathe();
      if (RIDER_PHASES[rider[RIDER_SNAPSHOT.phase]] === 'fallen') break;
      stood = since;
    }
    await log({ try: n, from: ride.step, place: ride.place, stands: +stands.toFixed(2), stood: +stood.toFixed(2), way });
  }
}

/** Parts of the water's colour, each with how it goes and comes back: `water` is the tank's, `mood` and `gains` the numbers its programs share. */
const PEELS: Record<string, (water: Any, mood: Any, gains: Any) => () => void> = {
  band: ({ materialUniforms: { waterRollerColumns: u } }) => { const was = u.value; u.value = 0; return () => { u.value = was; }; },
  under: (water) => toned(water, () => undefined),
  underAir: (water) => toned(water, (tone) => tone && ((surface, air, grid) => { const was = air.slice(); tone(surface, air, grid); air.set(was); })),
  underFoam: (water) => toned(water, (tone) => tone && ((surface, air, grid) => { const was = surface.slice(); tone(surface, air, grid); surface.set(was); })),
  /** The engine's air on the sea's own depth, as it was before `FoamUnder.keepGlow`. */
  seaDepth: (water) => toned(water, (tone) => tone && ((surface, air, grid) => { const was = air.slice(); tone(surface, air, grid); for (let n = 1; n < air.length; n += 2) air[n] = was[n]; })),
  /** The engine's air held to the most the sea's own ever is, a fifth. */
  airOverFifth: (water) => toned(water, (tone) => (surface, air, grid) => { tone?.(surface, air, grid); for (let n = 0; n < air.length; n += 2) air[n] = Math.min(0.2, air[n]); }),
  air: (water) => toned(water, (tone) => (surface, air, grid) => { tone?.(surface, air, grid); air.fill(0); }),
  seaAir: (water) => toned(water, (tone) => (surface, air, grid) => { air.fill(0); tone?.(surface, air, grid); }),
  foam: (water) => toned(water, (tone) => (surface, air, grid) => { tone?.(surface, air, grid); for (let n = 1; n < surface.length; n += 2) surface[n] = 0; }),
  lace: (water) => { water.setFoamLace(false); return () => water.setFoamLace(true); },
  crestLight: (_water, mood) => { const v = mood.waterMoodLight.value, was = v.w; v.w = 0; return () => { v.w = was; }; },
  sunLobe: (_water, mood) => { const v = mood.waterMoodLight.value, was = v.y; v.y = 0; return () => { v.y = was; }; },
  glow: (_water, _mood, gains) => { const v = gains.waterLookGains.value, was = v.clone(); v.set(0, 0, 0, 0); return () => { v.copy(was); }; },
};
type Tone = (surface: Float32Array, air: Float32Array, grid: unknown) => void;
function toned(water: Any, change: (tone: Tone | undefined) => Tone | undefined): () => void {
  const was = water.foamTone;
  water.foamTone = change(was);
  water.written = undefined;
  return () => { water.foamTone = was; water.written = undefined; };
}

/** On a held picture the pieces' clock can stand a rounding ahead of the sea's, and the engine then writes no white under them (`PhysicalMode.loadFoamLive`, `lag >= 0`): set it level. */
function levelClock(mode: Any): void {
  const now = mode.host?.snapshot.status.seaTime as number;
  if (mode.liveFoam?.time > now) mode.liveFoam.time = now;
}

/** Other numbers in the light's uniforms; what comes back puts the old ones there again. */
async function tuneLight(numbers: Record<string, number | number[]>): Promise<() => void> {
  const uniforms: Any = { ...(await import('../scene/water/waterMood')).waterMoodUniforms, ...(await import('../scene/water/poolLight')).poolLightUniforms };
  const set = (uniform: Any, value: number | number[]) => { if (Array.isArray(value)) uniform.value.fromArray(value); else uniform.value = value; };
  const old = Object.keys(numbers).map((name) => [uniforms[name], uniforms[name].value.toArray?.() ?? uniforms[name].value] as const);
  for (const [name, value] of Object.entries(numbers)) set(uniforms[name], value);
  return () => { for (const [uniform, value] of old) set(uniform, value); };
}

async function drawPeeled(hooks: RecordingHooks, draw: (what: string, set?: () => void) => Promise<void>, log: (line: unknown) => Promise<void>, probe: (what: string) => Promise<void>, only?: string[]): Promise<void> {
  const mode = hooks.mode as Any, { water } = mode.rollerFront;
  levelClock(mode);
  const [{ waterMoodUniforms }, { lookTuneUniforms }] = [await import('../scene/water/waterMood'), await import('../scene/water/lookSwitches')];
  for (const [name, off] of Object.entries(PEELS)) {
    if ((name === 'lace' && !mode.liveFoam) || (only && !only.includes(name))) continue;
    const back = off(water, waterMoodUniforms, lookTuneUniforms);
    await draw(`no-${name}`);
    if (name === 'under') await probe('without the engine\'s white');
    back();
  }
  if (only) { await draw('again'); return; }
  // Moved out of the picture, not made invisible: the game shows its objects again before every picture.
  const drawn: Any[] = [];
  mode.scene.traverseVisible((o: Any) => { if ((o.isMesh || o.isPoints || o.isLine) && o.layers.mask & 1) drawn.push(o); });
  for (const [n, o] of drawn.entries()) {
    const { mask } = o.layers;
    o.layers.mask = 0;
    await draw(`object-${String(n).padStart(2, '0')}`);
    o.layers.mask = mask;
  }
  await log({ objects: drawn.map((o, n) => `${n} ${o.name || o.type} ${o.material?.name || o.material?.customProgramCacheKey?.()?.slice?.(0, 60) || o.material?.type} in ${o.parent?.name || o.parent?.type}`) });
  await draw('again');
}

/** Where the picture's points lie on the water, and the height, foam, air and plume of its nodes there (the sea's own, and as drawn), with the drawn band's entries of that column. */
function probeWater(mode: Any, camera: PerspectiveCamera, points: [number, number][], width: number, height: number): unknown[] {
  const { water } = mode.rollerFront, { surfaceData, aerationData, grid } = water;
  const uniforms = water.materialUniforms, table = uniforms.waterRoller.value.image.data as Float32Array, columns = (uniforms.waterRoller.value.image.width as number) / 2;
  const r = (v: number) => +v.toFixed(3);
  return points.map(([px, py]) => {
    const way = camera.position.clone().set((2 * px) / width - 1, 1 - (2 * py) / height, 0.5).unproject(camera).sub(camera.position).normalize();
    const at = camera.position.clone();
    for (let k = 0; k < 6000 && at.y > sampleCubicHeight(surfaceData, grid, at.x, at.z); k += 1) at.addScaledVector(way, 0.05);
    const i = Math.round((at.x - grid.xMin) / grid.spacing), j = Math.round((at.z - grid.zMin) / grid.spacing);
    const around = [-3, -2, -1, 0, 1, 2, 3].map((d) => { const n = 2 * (j * grid.nx + i + d); return [grid.xMin + (i + d) * grid.spacing, surfaceData[n], surfaceData[n + 1], aerationData[n], aerationData[n + 1]].map(r); });
    const column = Math.round((at.x - uniforms.waterRollerColumn0.value) / uniforms.waterRollerColumnWidth.value);
    const band = [-2, -1, 0, 1, 2].map((d) => Array.from({ length: Math.round(table.length / (8 * columns)) }, (_, slot) => Array.from(table.subarray(8 * (slot * columns + column + d), 8 * (slot * columns + column + d) + 8), r)).filter((e) => e[2] > 0));
    return { px, py, x: r(at.x), y: r(at.y), z: r(at.z), around, column, band };
  });
}

const sheets = new Map<string, Promise<PiecesAsset>>();
const sheetOf = async (folder = 'assets/foam-engine') => {
  if (!sheets.has(folder)) sheets.set(folder, import('../scene/foamLive/piecesAsset').then(({ loadPieces }) => loadPieces(folder)));
  return sheets.get(folder)!;
};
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
  levelClock(mode);
  const { FoamPieces, PIECES_LOOK } = await import('../scene/foamLive/FoamPieces');
  const tone = water.foamTone;
  for (const [name, { look, sheet, under = true, held, pan = 0, lace = true }] of Object.entries(looks)) {
    if (!looksDrawn.has(name)) looksDrawn.set(name, FoamPieces.of(await sheetOf(sheet), water.materialUniforms, live.motion, look && { ...PIECES_LOOK, ...look }, water.mesh.material, false));
    const pieces = looksDrawn.get(name);
    mode.scene.add(pieces.mesh);
    const old = held && before && { place: before.place.slice(), move: before.move };
    if (old && held === 'own') for (let n = 0; n < old.place.length; n += 4) for (let c = 0; c < 3; c += 1) old.place[n + c] += old.move[n + c] * before!.dt;
    const [heldPlace, heldMove] = old ? [texture(old.place), texture(old.move)] : [];
    const turn = pan * 2 * Math.tan((camera.fov * Math.PI) / 360) / (hooks as Any).renderer.domElement.height;
    camera.rotateY(turn);
    water.setFoamLace(lace);
    camera.updateMatrixWorld();
    await draw(name, () => { live.pieces.mesh.material.visible = false; if (heldPlace) { pieces.show(heldPlace, heldMove); pieces.light((hooks as Any).renderer, camera); } else pieces.follow(live.motion, (hooks as Any).renderer, camera); water.foamTone = under ? tone : undefined; water.written = undefined; });
    camera.rotateY(-turn);
    water.setFoamLace(true);
    camera.updateMatrixWorld();
    water.foamTone = tone;
    water.written = undefined;
    live.pieces.mesh.material.visible = true;
    mode.scene.remove(pieces.mesh);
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

/** The compiled programs of the foam engine's own materials, and the water's. */
function headPrograms(hooks: RecordingHooks): { gl: WebGL2RenderingContext; programs: { name: string; program: WebGLProgram }[] } {
  const renderer = (hooks as Any).renderer as Any;
  const all = (renderer?.info?.programs ?? []) as { name: string; cacheKey: string; program: WebGLProgram }[];
  const own = all.filter((p) => p.name.startsWith('foam-live')).map(({ name, program }) => ({ name, program }));
  return { gl: renderer?.getContext(), programs: own.concat(all.filter((p) => /breakline-(foam\d?|water-surface)-/.test(p.cacheKey)).map((p) => ({ name: `${/breakline-(foam\d?-[a-z]+|water-surface-[a-z]+)/.exec(p.cacheKey)![0]}${p.cacheKey.includes('-far-') ? ' far' : ''}`, program: p.program }))) };
}
