/**
 * Dev only: the surfer filmed on the Canyon (`?inpage&record&spot=canyon&source=practice&components=64&surferFilm=1&ride=...`
 * beside a receiver, `&receiver=`). The ride is a small JSON from the receiver (`/frame/<ride>`, the files in
 * `docs/research/canyon-pocket/surfer-film/rides/`): where and when the surfer is put in the water (lying at the line-up, who
 * then paddles in and stands by the game's own cue, or standing on the face), the stick and the stances after the stand, and
 * the cameras. Every view is drawn from the same held frame, so two cameras or two builds show one ride.
 * `&frames=1` sends every frame as a JPEG for `film-assemble.html` to join; `&noMovie=1` leaves the movie out.
 *
 * `"back": true` films a fall and the way back: after the fall the keys of `filmKeys.ts` are sent until the surfer lies on
 * the board again, and the movie is the ride from 1.5 s before the fall (to `lies` s of lying, 2 by default, or 25 s after the fall) in every
 * view, then 0.3 s before to 1.2 s after it again at a quarter of the speed. The rows file then also has the fall's times and
 * the drawn body's jumps. `"eyes": { key: up }` are the ride camera again, this many degrees over the fall
 * (`?fallView=follow`; 0, it does not rise), or `[up, raise]`: its look then raised by so many degrees, `"hide": { key: ["fan.mistMesh", ...] }` leaves out parts of the page's `PhysicalMode` (not in the first view), `"unsigned": [key, ...]` are views without the air of `?fallSigns=on`,
 * `"beside": [[key, key], ...]` joins two views beside each other. `"steps": [[from, to], ...]` sends every step's picture of those seconds of the sea, one after the other, and ends the film with the last. With it, `seed` and `swell` set the sea (the catch probe's), `along` holds the probe's line that
 * many degrees off the beach, `from` is the sea's second the pictures start at, and `size` their width and height.
 */
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { PerspectiveCamera, Vector3 } from 'three';
import type { PhysicalSettings } from '../game/PhysicalMode';
import { LocalSurfZone } from '../game/SurfZoneHost';
import { createWaterSample } from '../physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../physics/takeOffCue';
import { WaveFrameGauge } from '../physics/waveFrame';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { breathe } from './devStepping';
import { CURL_FIELD, CURL_STRIDE } from '../wave/SpillingCurl';
import type { RecordingHooks } from './rideRecorder';
import { backKeys } from './filmKeys';
import { physicalSettingsFor } from '../game/SurfConditions';
import { SpectatorCamera } from '../scene/SpectatorCamera';
import { REFERENCE_BOARD } from '../physics/boardReference';

type Any = any;
const FPS = 30, STEP = 1 / 60, DEG = 180 / Math.PI;

export async function filmSurfer(hooks: RecordingHooks, settings: PhysicalSettings, overrides: Partial<SurfZoneConfig> | undefined, receiver: string): Promise<void> {
  const params = new URLSearchParams(location.search);
  const post = async (path: string, body: BodyInit) => { await fetch(receiver + path, { method: 'POST', body }).catch(() => undefined); };
  const log = (line: unknown) => post('/log', typeof line === 'string' ? line : JSON.stringify(line));
  try {
    const ride = await (await fetch(`${receiver}/frame/${params.get('ride') ?? 'ride.json'}`)).json() as Any;
    const name = ride.name ?? 'surfer';
    const [W, H] = (ride.size as [number, number] | undefined) ?? [1280, 720];
    const back = Boolean(ride.back);
    for (const kind of ['warn', 'error'] as const) { const old = console[kind].bind(console); console[kind] = (...said: unknown[]) => { void log({ console: kind, text: said.map(String).join(' ').slice(0, 1800) }); old(...said); }; }
    const sea = ride.swell ? physicalSettingsFor('canyon', { swell: ride.swell, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: settings.compute }) : settings;
    await hooks.start(sea, ride.seed === undefined ? overrides : { ...overrides, seed: ride.seed });
    (hooks as Any).setTimeOfDay?.('midday');
    hooks.resize(W, H);
    const host = hooks.mode.host;
    if (!(host instanceof LocalSurfZone)) throw new Error('Film with inpage and the processor\'s water');
    const runner = host.runner as Any, sim = runner.simulation as Any, solver = sim.solver as Any, water = runner.water as Any, session = runner.session as Any;
    const config = sim.config as Any;
    const direction = (config.directionDegrees * Math.PI) / 180;
    const gauge = new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) });
    const cueSample = createWaterSample(), trimSample = createWaterSample(), CUE = config.cueLater === 'on';
    await log({ ready: solver.time, pocket: Boolean(sim.pocket), seed: config.seed, components: config.componentCount, opts: Object.keys(config).length, ride: name });
    const felt = (x: number, z: number) => water.surfaceAt(x, z) as number;
    const lead = (z: number): { x: number; z: number; way: number } | undefined => {
      let best: { x: number; z: number; way: number } | undefined;
      const waves = sim.spilling.waves as Any[];
      for (const w of waves) {
        if (w.group !== 1 || !Number.isFinite(w.frontX)) continue;
        const col = solver.cellIndex(w.frontX, solver.zCenters[0]) % solver.nx; let cz = Number.NaN;
        for (let k = 0; k < 12 && !Number.isFinite(cz); k += 1) cz = sim.spilling.crestAt(waves.indexOf(w), col - w.direction * k);
        if (!(Math.abs(cz - z) < 12) || (best && (w.frontX - best.x) * w.direction <= 0)) continue;
        best = { x: w.frontX, z: cz, way: w.direction };
      }
      return best;
    };
    const tick = () => Math.round(solver.time / STEP);
    const placeTick = Math.round(ride.placed / STEP);
    const idle = { paddle: false, popUp: false, steer: 0 };
    while (tick() < placeTick - 1) { hooks.mode.advance(Math.min(12, placeTick - 1 - tick()), idle as Any); await breathe(); }
    // No `placement`: the rider stays where the game starts him. `"idle": true`: he lies there and does nothing (the wave alone, from the game's own camera).
    if (ride.placement) hooks.mode.place(ride.placement);
    const standing0 = ride.placement?.phase === 'standing';
    let standAt: number | undefined = standing0 ? ride.placed : undefined, popAt: number | undefined, seen = false, sprint = false, trimmed = false, fell: number | undefined, ff = 0.5;
    const rows: Any[] = [];
    const way = ride.way ?? -1;
    const lineState: { old?: number; rate: number } = { rate: 0 };
    /** The stick (the rider's way round, + along the wave's open side) and the stance at `t` s after standing. */
    const drive = (t: number): Any => {
      const at = (list: [number, number][]) => { let v = 0; for (const [from, value] of list) if (t >= from) v = value; return v; };
      const out: Any = { steer: 0 };
      if (ride.line) {
        // The search's line drive: hold a heading along the wave, more along it when low on the face, less when high.
        const nose = new Vector3(0, 0, 1).applyQuaternion(session.board.orientation), A = way * Math.atan2(nose.x, nose.z) * DEG;
        const raw = (A - (lineState.old ?? A)) / STEP; lineState.old = A; lineState.rate += 0.2 * (raw - lineState.rate);
        const target = ride.line.angle + 70 * (ride.line.at - ff);
        out.steer = t < (ride.line.from ?? 0) ? 0 : Math.max(-1, Math.min(1, (target - A) / 22 - lineState.rate / 90));
      } else if (ride.along !== undefined) {
        // The catch probe's line: toward the wave's open side from 1 s until the board points `along` degrees off the beach.
        const nose = new Vector3(0, 0, 1).applyQuaternion(session.board.orientation), off = way * Math.atan2(nose.x, nose.z) * DEG;
        out.steer = t < 1 ? 0 : off < ride.along - 8 ? 1 : off > ride.along + 12 ? -1 : 0;
      } else if (ride.hold) out.steer = Math.max(-1, Math.min(1, ride.hold.gain * (ride.hold.at - ff)));
      else if (ride.steer) out.steer = at(ride.steer);
      if (ride.compress) { const c = at(ride.compress); if (c > 0) out.compress = c; }
      if (ride.crouch) { const c = at(ride.crouch); if (c > 0) out.crouch = c; }
      if (ride.trim) { if (!trimmed && speedThroughWater(session.board, water, trimSample) >= 4.4) trimmed = true; if (!trimmed) out.trim = 1; }
      return out;
    };
    let last = { frame: undefined as Any }, placedIn = false;
    const keys = backKeys();
    let lyingAt: number | undefined;
    const times: Record<string, number> = {};
    const stepOnce = () => {
      const t = solver.time + STEP;
      const { board } = session;
      let input: Any = { paddle: false, sprint: false, popUp: false, steer: 0 };
      const frame = gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
      last.frame = frame;
      if (frame.valid) ff = frame.faceFraction;
      if (back && fell !== undefined) {
        const holding = session.recovery.state !== 'free';
        input = { ...input, ...keys({ since: solver.time - fell, attached: session.rider.attached, holding }) };
      } else if (standing0 && !placedIn) { placedIn = true; input = { ...input, ...(ride.first ?? {}) }; }
      else if (session.phase === 'standing') { const d = drive(Math.max(0, t - (standAt ?? t))); input = { ...input, ...d, steer: way * d.steer }; }
      else if (session.phase === 'prone' && !standing0 && !ride.idle) {
        if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) seen = true;
        const closing = frame.crestSpeed - frame.speedShoreward, to = seen && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Infinity;
        const today = session.rider.popUpCue || inTakeOffWindow(frame), cue = playerCue(today, today && CUE ? speedThroughWater(board, water, cueSample) : 0, CUE);
        if (popAt === undefined && seen && !sprint && to <= 2) sprint = true;
        const pop = popAt === undefined && seen && cue; if (pop) popAt = t;
        input = { paddle: !pop && popAt === undefined, sprint: sprint && !pop, popUp: pop, steer: 0 };
      }
      hooks.mode.advance(1, input);
      if (session.phase === 'standing' && standAt === undefined) standAt = solver.time;
      // With `back`, a fall on the way up counts too.
      if ((standAt !== undefined || (back && popAt !== undefined)) && fell === undefined && !session.rider.attached) fell = solver.time;
      if (back && fell !== undefined) {
        const since = +(solver.time - fell).toFixed(2), first = (key: string, now: boolean) => { if (now && times[key] === undefined) times[key] = since; };
        first('leashTight', !session.rider.attached && session.leash.distance >= 0.98 * (session.leash.length ?? Infinity));
        first('leashPulls', !session.rider.attached && session.leash.tension > 0);
        first('headUnder', session.surfer.active && session.surfer.underwater);
        first('headUp', times.headUnder !== undefined && !session.surfer.underwater);
        first('boardInHands', session.recovery.state !== 'free');
        first('climbing', session.rider.attached);
        first('lying', session.rider.attached && session.rider.phase === 'prone' && !session.rider.climbingOn);
        if (times.lying !== undefined) lyingAt ??= fell + times.lying;
        first('snapped', session.leash.snapped);
      }
      return input;
    };
    const sheet = document.createElement('canvas'); sheet.width = W; sheet.height = H;
    const ctx = sheet.getContext('2d')!;
    const cameras: { key: string; camera: PerspectiveCamera; frames: Blob[] }[] = (ride.views as string[]).map((key) => ({ key, camera: new PerspectiveCamera(ride.fov?.[key] ?? 40, W / H, 0.1, 3000), frames: [] }));
    const eyes = new Map(Object.keys(ride.eyes ?? {}).map((key) => { const eye = new SpectatorCamera(); eye.setView('front'); eye.resize(W / H); return [key, eye] as const; }));
    const follow = new Vector3(), want = new Vector3(), p = new Vector3();
    let started = false, frames = 0, filming = false, reserve = 1;
    const steps = ride.steps as [number, number][] | undefined;
    const endAt = () => (steps ? steps[steps.length - 1][1] + STEP : fell !== undefined ? (back ? (lyingAt !== undefined ? lyingAt + (ride.lies ?? 2) : fell + 25) : fell + (ride.after ?? 1.6)) : standAt !== undefined ? standAt + (ride.seconds ?? 9) : Infinity);
    const leadIn = ride.lead ?? 2.5;
    // Lying: the film starts `lead` seconds before the stand. The stand's time comes from the search (`ride.stand`).
    const startFilm = ride.from ?? (standing0 ? ride.placed : (ride.stand ?? ride.placed) - leadIn);
    const giveUp = ride.placed + 22;
    // With `back`: every kept picture and its second; every step's about the fall (before it, the last 0.3 s), for the slow part.
    const at: number[] = [];
    const fine: { t: number; blobs: Blob[] }[] = [];
    const drawn: Any[] = [];
    const jumps: Any[] = [];
    let before: Vector3[] | undefined, hipsBefore: Vector3[] = [];
    const PARTS = ['Head', 'LeftHand', 'RightHand', 'LeftFoot', 'RightFoot', 'Hips'];
    /** The drawn body's parts, in the world. */
    const bodyNow = (): Vector3[] | undefined => {
      let bones: Any[] | undefined;
      (hooks.mode as Any).surfer.group.traverseVisible((o: Any) => { if (!bones && o.isSkinnedMesh) bones = o.skeleton.bones; });
      return bones && PARTS.map((part) => bones!.find((b) => b.name.endsWith(part))!.getWorldPosition(new Vector3()));
    };
    let under: number | undefined; // since when the drawn head has been below the water, after the fall
    /** How deep: the water at the drawn head and hips, then the board's nose and tail (height, the water there). */
    const depths = (body: Vector3[]): number[] => {
      const end = (side: number) => new Vector3(0, 0, side * REFERENCE_BOARD.length / 2).applyQuaternion(session.board.orientation).add(session.board.centerOfMass);
      const nose = end(1), tail = end(-1);
      return [felt(body[0].x, body[0].z), felt(body[5].x, body[5].z), nose.y, felt(nose.x, nose.z), tail.y, felt(tail.x, tail.z)].map((v) => +v.toFixed(3));
    };
    while (solver.time < endAt() && (back && fell !== undefined ? true : solver.time < (ride.until ?? giveUp))) {
      const input = stepOnce();
      const { board } = session;
      p.copy(session.rider.attached ? board.centerOfMass : session.surfer.active ? session.surfer.nodes[0].position : board.centerOfMass);
      if (session.rider.attached) reserve = session.rider.balanceReserve ?? reserve;
      const L = lead(board.centerOfMass.z);
      const speed = Math.hypot(board.velocity.x, board.velocity.z);
      rows.push([+solver.time.toFixed(4), +p.x.toFixed(3), +p.y.toFixed(3), +p.z.toFixed(3), session.phase, +speed.toFixed(2), +ff.toFixed(3), L ? +((board.centerOfMass.x - L.x) * L.way).toFixed(2) : null, +reserve.toFixed(3), +input.steer.toFixed(2), input.compress ?? 0]);
      if (!filming) {
        if (solver.time < startFilm) { if (rows.length % 12 === 0) await breathe(); if (startFilm - solver.time < 0.6 && rows.length % 2 === 0) hooks.render(1 / FPS, cameras[0].camera); continue; }
        filming = true;
      }
      const between = rows.length % 2 === 1;
      // With `back` every step is drawn, for the slow part; the movie and the rows keep every other one.
      const each = back && (Boolean(steps) || fell === undefined || solver.time <= fell + 1.2);
      if (between && !each) continue;
      const dt = each ? STEP : 1 / FPS;
      if (!started) { follow.copy(p); started = true; } else { want.copy(p); follow.lerp(want, 1 - Math.exp(-6 * dt)); follow.x = p.x + Math.max(-1.2, Math.min(1.2, follow.x - p.x)); follow.z = p.z + Math.max(-1.2, Math.min(1.2, follow.z - p.z)); }
      let first = true;
      const shots: Blob[] = [];
      for (const view of cameras) {
        // `"stillViews"`: views sent only at the `stills` frames, also with `&frames=1` (a still of each map edge beside a film).
        const asStill = (ride.stills as number[] | undefined)?.includes(frames), every = params.has('frames') && !(ride.stillViews as string[] | undefined)?.includes(view.key);
        // A frame nobody keeps is neither drawn (but for the first view, which moves the picture on) nor encoded.
        const keep = back || !params.has('noMovie') || every || asStill;
        if (!keep && !first) continue;
        // A view named `play` is the game's own camera (it must come first). `fixed`: a camera that stands still, [x, y, z, to x, to y, to z].
        const play = view.key === 'play' || eyes.has(view.key), still = ride.fixed?.[view.key] as number[] | undefined;
        const held = (still ?? ride.wave?.[view.key]) as number[] | undefined, crestZ = still ? 0 : -106.75 + 5.6 * (solver.time - 27.5);
        const [ox, oy, oz, tx, ty, tz] = (play ? [0, 0, 0, 0, 0, 0] : held ?? ride.cams[view.key]) as number[];
        const cx = held ? ox : follow.x + way * ox, cz = held ? crestZ + oz : follow.z + oz;
        view.camera.position.set(cx, Math.max(felt(cx, cz) + 0.5, oy), cz);
        if (held) view.camera.lookAt(tx, ty, crestZ + tz); else view.camera.lookAt(follow.x + way * tx, Math.max(0.2, ty + 0.5 * follow.y), follow.z + tz);
        view.camera.updateMatrixWorld();
        const signs = (hooks.mode as Any).fallSigns?.mesh;
        if (signs) signs.visible = !(ride.unsigned as string[] | undefined)?.includes(view.key);
        const hidden = ((ride.hide?.[view.key] ?? []) as string[]).map((path) => path.split('.').reduce((at, name) => at?.[name], hooks.mode as Any)).filter((mesh) => mesh?.visible);
        for (const mesh of hidden) mesh.visible = false;
        if (first) hooks.render(dt, play ? undefined : view.camera);
        const eye = eyes.get(view.key);
        if (eye) {
          // The game's own ride camera once more, on the same followed point, its own degrees over the fall (0: it does not rise).
          const { follow: seen, focus } = hooks.mode as Any, [degrees, raise = 0] = [ride.eyes[view.key]].flat() as number[], up = degrees * Math.PI / 180;
          eye.update(host, focus, dt, { ...seen, position: { ...seen.position }, fall: up && seen.fall ? { ...seen.fall, up } : undefined });
          if (raise && seen.fall) { eye.camera.rotateX(raise * seen.fall.share * Math.PI / 180); eye.camera.updateMatrixWorld(); }
        }
        if (!first) (hooks as Any).renderView(eye?.camera ?? view.camera);
        for (const mesh of hidden) mesh.visible = true;
        if (back && first && fell !== undefined) { const head = bodyNow()?.[0]; if (head && head.y < felt(head.x, head.z)) under ??= solver.time; else under = undefined; }
        first = false;
        ctx.drawImage(hooks.canvas, 0, 0, W, H);
        if (ride.box === false) { /* the wave alone: no speed box */ } else {
        ctx.font = '600 17px system-ui'; ctx.textAlign = 'left';
        const since = fell === undefined ? 0 : solver.time - fell;
        const what = back && fell !== undefined ? `${since.toFixed(1)} s after the fall  ·  ${session.rider.attached ? (times.lying !== undefined ? 'lying on the board' : 'climbing on') : input.reel || input.popUp ? 'get-up key held' : session.recovery.state !== 'free' ? 'holding the board' : 'in the water'}` : session.phase === 'standing' ? `${(speed * 3.6).toFixed(0)} km/h  ·  standing ${(solver.time - (standAt ?? solver.time)).toFixed(1)} s` : fell !== undefined ? 'fallen' : 'paddling';
        const line = under === undefined ? what : `${what}  ·  under water, ${(solver.time - under).toFixed(1)} s`;
        ctx.fillStyle = 'rgba(5,24,34,0.6)'; ctx.fillRect(16, 16, Math.max(330, ctx.measureText(line).width + 24), 34);
        ctx.fillStyle = 'white'; ctx.fillText(line, 28, 39);
        if (ride.title) { ctx.fillStyle = 'rgba(5,24,34,0.6)'; ctx.fillRect(16, 56, 330, 34); ctx.fillStyle = 'white'; ctx.fillText(String(ride.title), 28, 79); }
        }
        if (!keep) continue;
        const blob = await new Promise<Blob | null>((resolve) => sheet.toBlob(resolve, 'image/jpeg', 0.95));
        if (!blob) throw new Error('No frame');
        if (back) shots.push(blob);
        if (steps?.some(([a, b]) => solver.time >= a && solver.time <= b)) await post(`/upload?name=${name}-${view.key}-step${Math.round(solver.time / STEP)}.jpg`, blob);
        if (between) continue;
        if (!params.has('noMovie')) view.frames.push(blob);
        if (every || asStill) await post(`/upload?name=${name}-${view.key}-${String(frames).padStart(3, '0')}.jpg`, blob);
      }
      if (back) {
        if (fell === undefined || solver.time <= fell + 1.2) {
          fine.push({ t: solver.time, blobs: shots });
          if (fell === undefined) while (fine.length && fine[0].t < solver.time - 0.3 - STEP) fine.shift();
        }
        if (between) { await breathe(); continue; }
        at.push(solver.time);
        const body = bodyNow();
        if (body) {
          const hips = body[5];
          drawn.push([+solver.time.toFixed(4), ...body.flatMap((v) => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]), ...depths(body)]);
          // A part against the hips, and the hips against their own last movement: what moved more than 0.25 m in one picture.
          if (before) for (let n = 0; n < 5; n += 1) { const moved = body[n].clone().sub(hips).distanceTo(before[n].clone().sub(before[5])); if (moved > 0.25) jumps.push([+solver.time.toFixed(3), PARTS[n], +moved.toFixed(2)]); }
          if (hipsBefore.length === 2) { const moved = hips.distanceTo(hipsBefore[1].clone().multiplyScalar(2).sub(hipsBefore[0])); if (moved > 0.25) jumps.push([+solver.time.toFixed(3), 'Hips', +moved.toFixed(2)]); }
          before = body; hipsBefore = [...hipsBefore.slice(-1), hips];
        }
      }
      if ((ride.probe as number[] | undefined)?.includes(frames)) {
        // One held moment drawn again with each piece off in turn: which piece draws what (scratch, the coordinator's review).
        const mode = hooks.mode as Any, surface = (hooks as Any).water as Any, frontMesh = mode.rollerFrontMesh, curlMesh = mode.curlMesh;
        const shoot = async (label: string, twice = false) => {
          for (const view of cameras) {
            if (twice) (hooks as Any).renderView(view.camera);
            (hooks as Any).renderView(view.camera); ctx.drawImage(hooks.canvas, 0, 0, W, H);
            const blob = await new Promise<Blob | null>((resolve) => sheet.toBlob(resolve, 'image/jpeg', 0.95));
            if (blob) await post(`/upload?name=${name}-${view.key}-${String(frames).padStart(3, '0')}-${label}.jpg`, blob);
          }
        };
        let gl: Any; const kept = surface.mesh.onBeforeRender;
        surface.mesh.onBeforeRender = (renderer: Any, ...rest: Any[]) => { gl = renderer; kept.call(surface.mesh, renderer, ...rest); };
        await shoot('all'); surface.mesh.onBeforeRender = kept;
        const programs = (gl?.info.programs ?? []) as Any[], context = gl?.getContext() as WebGL2RenderingContext | undefined;
        await log({ probe: frames, t: solver.time, front: frontMesh ? { visible: frontMesh.mesh.visible, count: frontMesh.mesh.geometry.instanceCount } : null, curl: curlMesh ? { visible: curlMesh.mesh.visible, range: curlMesh.mesh.geometry.drawRange } : null,
          programs: programs.filter((q) => /breakline/.test(q.cacheKey)).map((q) => ({ key: (/breakline[^,]*/.exec(q.cacheKey) ?? [''])[0].slice(0, 160), linked: context?.getProgramParameter(q.program, context.LINK_STATUS), bad: q.diagnostics ? { run: q.diagnostics.runnable, log: String(q.diagnostics.programLog).slice(0, 400), v: String(q.diagnostics.vertexShader?.log).slice(0, 700), f: String(q.diagnostics.fragmentShader?.log).slice(0, 700) } : null })) });
        // The raised foam is hidden by its own switch: `drawRollerFront` shows the mesh again in every draw, so hiding the mesh alone hid nothing.
        if (frontMesh) {
          const clumps = frontMesh.whitewater, had = clumps?.visible;
          if (clumps) { clumps.visible = false; await shoot('noclumps'); clumps.visible = had; }
          const front = (window as Any).waterRollerFront as ((on: boolean) => void) | undefined;
          if (front) { front(false); await shoot('nofront', true); front(true); }
        }
        if (curlMesh) { const was = curlMesh.mesh.visible; curlMesh.mesh.visible = false; await shoot('nolip'); curlMesh.mesh.visible = was; }
        if (surface.pocketEnabled) {
          surface.pocketEnabled = false; surface.mesh.material.needsUpdate = true; await shoot('plainwater', true);
          surface.pocketEnabled = true; surface.mesh.material.needsUpdate = true; await shoot('again', true);
        }
        const snapshot = (hooks.mode.host as Any).snapshot, slices: Any[] = [];
        for (let n = 0; n < snapshot.curlCount; n += 1) slices.push(Array.from(snapshot.curl.subarray(n * CURL_STRIDE, (n + 1) * CURL_STRIDE) as Float32Array).map((v) => +v.toFixed(2)));
        await log({ curls: slices, fields: CURL_FIELD });
        await log({ waves: (sim.spilling.waves as Any[]).map((w) => ({ id: w.id, group: w.group, front: +w.frontX.toFixed(2), tip: +Number(w.tipX).toFixed(2), start: +Number(w.startX).toFixed(2), on: +Number(w.onset).toFixed(2) })) });
        await log({ lanes: Array.from((snapshot.pocket ?? []) as Float32Array).map((v) => +v.toFixed(2)) });
      }
      frames += 1;
      if (frames % 30 === 0) await log({ frame: frames, t: solver.time, phase: session.phase, p: [p.x, p.y, p.z], reserve, ff });
      await breathe();
    }
    await post(`/upload?name=${name}-rows.json`, JSON.stringify({ stand: standAt, fell, pop: popAt, cause: session.separation ?? null, filmed: frames, rows, ...(back ? { times, jumps, parts: PARTS, drawn } : {}) }));
    await log({ ride: name, ...(back ? { times, jumps: jumps.length } : {}), stand: standAt, fell, lasted: standAt === undefined ? null : (fell ?? solver.time) - standAt, cause: session.separation ?? null, frames });
    if (params.has('noMovie')) { await log({ finished: true, name, stills: true }); return; }
    if (ride.beside && fell !== undefined) {
      // Two views beside each other, a movie a pair, from 1.5 s before the fall.
      const pair = document.createElement('canvas'); pair.width = 1920; pair.height = 540;
      const pen = pair.getContext('2d')!, from = Math.max(0, at.findIndex((t) => t >= fell! - 1.5));
      for (const [i, keys] of (ride.beside as [string, string][]).entries()) {
        const both = keys.map((key) => cameras.find((v) => v.key === key)!), out = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: 1920, height: 540 }, fastStart: 'in-memory' });
        const encoder = new VideoEncoder({ output: (chunk, meta) => out.addVideoChunk(chunk, meta), error: (error) => void log(`encoder error ${error.message}`) });
        encoder.configure({ codec: 'avc1.640028', width: 1920, height: 540, bitrate: 9_000_000, framerate: FPS });
        for (let n = from; n < both[0].frames.length; n += 1) {
          for (const [side, view] of both.entries()) {
            const bitmap = await createImageBitmap(view.frames[n]); pen.drawImage(bitmap, side * 960, 0, 960, 540); bitmap.close();
            const line = String(ride.labels?.[view.key] ?? view.key); pen.font = '600 22px system-ui';
            pen.fillStyle = 'rgba(5,24,34,0.72)'; pen.fillRect(side * 960 + 12, 494, pen.measureText(line).width + 24, 34); pen.fillStyle = 'white'; pen.fillText(line, side * 960 + 24, 518);
          }
          pen.fillStyle = 'white'; pen.fillRect(958, 0, 4, 540);
          const frame = new VideoFrame(pair, { timestamp: Math.round(((n - from) * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
          encoder.encode(frame, { keyFrame: (n - from) % (2 * FPS) === 0 }); frame.close();
          while (encoder.encodeQueueSize > 8) await breathe();
        }
        await encoder.flush(); out.finalize(); await post(`/upload?name=${name}-${i}.mp4`, out.target.buffer);
      }
      await log({ finished: true, name, beside: true }); return;
    }
    const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H }, fastStart: 'in-memory' });
    const encoder = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: (error) => void log(`encoder error ${error.message}`) });
    encoder.configure({ codec: 'avc1.640028', width: W, height: H, bitrate: Number(params.get('bitrate') ?? 7_000_000), framerate: FPS });
    let written = 0;
    const add = async (blob: Blob, repeat: number, under?: string) => {
      let bitmap = await createImageBitmap(blob);
      if (under) {
        // A line at the foot of the picture, drawn over it.
        ctx.drawImage(bitmap, 0, 0); bitmap.close();
        ctx.font = '600 28px system-ui'; ctx.textAlign = 'center';
        const wide = ctx.measureText(under).width + 32;
        ctx.fillStyle = 'rgba(5,24,34,0.72)'; ctx.fillRect((W - wide) / 2, H - 68, wide, 48);
        ctx.fillStyle = 'white'; ctx.fillText(under, W / 2, H - 35);
        bitmap = await createImageBitmap(sheet);
      }
      for (let n = 0; n < repeat; n += 1) {
        const frame = new VideoFrame(bitmap, { timestamp: Math.round((written * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
        encoder.encode(frame, { keyFrame: written % (2 * FPS) === 0 });
        frame.close(); written += 1;
        while (encoder.encodeQueueSize > 8) await breathe();
      }
      bitmap.close();
    };
    if (back && fell !== undefined) {
      // Where each part of the movie begins, for reading a fault's second in it: its camera, its first picture and the ride's second there.
      const parts: Any[] = [];
      for (const view of cameras) {
        const from = at.findIndex((t) => t >= fell! - 1.5);
        parts.push({ view: view.key, slow: false, film: +(written / FPS).toFixed(2), sinceFall: +(at[from] - fell).toFixed(2), picture: from });
        for (let n = from; n < view.frames.length; n += 1) await add(view.frames[n], 1);
      }
      // Each step is 1/60 s of the ride: shown for two pictures of 1/30 s, a quarter of the speed.
      for (let v = 0; v < cameras.length; v += 1) {
        const steps = fine.filter((step) => step.t >= fell! - 0.3 && step.t <= fell! + 1.2);
        parts.push({ view: cameras[v].key, slow: true, film: +(written / FPS).toFixed(2), sinceFall: +(steps[0].t - fell).toFixed(2) });
        for (const step of steps) await add(step.blobs[v], 2, 'slow motion, a quarter of the speed');
      }
      await log({ parts, seconds: +(written / FPS).toFixed(2) });
    } else for (const [key, repeat] of ride.cut as [string, number][]) for (const blob of cameras.find((v) => v.key === key)!.frames) await add(blob, repeat);
    await encoder.flush(); muxer.finalize();
    await post(`/upload?name=${name}.mp4`, muxer.target.buffer);
    await log({ finished: true, name, frames: written, way, deg: DEG });
  } catch (error) {
    await log({ failed: String(error), stack: (error as Error)?.stack });
  }
}
