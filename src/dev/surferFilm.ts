/**
 * Dev only: the surfer filmed on the Canyon (`?inpage&record&spot=canyon&source=practice&components=64&surferFilm=1&ride=...`
 * beside a receiver, `&receiver=`). The ride is a small JSON from the receiver (`/frame/<ride>`, the files in
 * `docs/research/canyon-pocket/surfer-film/rides/`): where and when the surfer is put in the water (lying at the line-up, who
 * then paddles in and stands by the game's own cue, or standing on the face), the stick and the stances after the stand, and
 * the cameras. Every view is drawn from the same held frame, so two cameras or two builds show one ride.
 * `&frames=1` sends every frame as a JPEG for `film-assemble.html` to join; `&noMovie=1` leaves the movie out.
 */
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { PerspectiveCamera, Vector3 } from 'three';
import { GPU_TIER_COMPONENTS, type PhysicalSettings } from '../game/PhysicalMode';
import { physicalSettingsFor, type SwellSize } from '../game/SurfConditions';
import { LocalSurfZone } from '../game/SurfZoneHost';
import { createWaterSample } from '../physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../physics/takeOffCue';
import { WaveFrameGauge } from '../physics/waveFrame';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { breathe } from './devStepping';
import { CURL_FIELD, CURL_STRIDE } from '../wave/SpillingCurl';
import type { RecordingHooks } from './rideRecorder';
import { attachPolicy } from '../../docs/research/stability/recorded-sea/policy';
import { SnapDrive } from './snapDrive';
import { GpuBoussinesq } from '../wave/gpu/GpuBoussinesq';

type Any = any;
const STEP = 1 / 60, DEG = 180 / Math.PI;

export async function filmSurfer(hooks: RecordingHooks, settings: PhysicalSettings, overrides: Partial<SurfZoneConfig> | undefined, receiver: string): Promise<void> {
  const params = new URLSearchParams(location.search);
  const post = async (path: string, body: BodyInit) => { await fetch(receiver + path, { method: 'POST', body }).catch(() => undefined); };
  const log = (line: unknown) => post('/log', typeof line === 'string' ? line : JSON.stringify(line));
  try {
    const file = await (await fetch(`${receiver}/frame/${params.get('ride') ?? 'ride.json'}`)).json() as Any;
    // `"rides": [...]`: several rides on the one sea, one after the other, each with the file's own settings and its own over them (`name`, `placed`, `stand`, ...).
    const list = (file.rides as Any[] | undefined)?.map((one) => ({ ...file, ...one })) ?? [file];
    const ride0 = list[0];
    // `"size": [640, 1080]`: the picture; `"rate": 60`: a frame every step, for slow motion.
    const [W, H] = (file.size ?? [1280, 720]) as [number, number], FPS = (file.rate ?? 30) as number, EVERY = Math.round(60 / FPS);
    // `&arm=<name>`: a balance of the recorded-sea bench on this surfer (`arms.json` from the receiver).
    const arm = params.get('arm'), policy = arm && arm !== 'today' ? (await (await fetch(`${receiver}/frame/arms.json`)).json() as Any)[arm] : undefined;
    if (arm && arm !== 'today' && !policy) throw new Error(`no arm ${arm}`);
    for (const kind of ['warn', 'error'] as const) { const old = console[kind].bind(console); console[kind] = (...said: unknown[]) => { void log({ console: kind, text: said.map(String).join(' ').slice(0, 1800) }); old(...said); }; }
    // `"sea": {"seed": 4, "swell": "big"}`: the recorded-sea bench's own sea (`sea-probe.ts`), so a ride found there is the ride filmed here.
    const sea = ride0.sea as { seed: number; swell: SwellSize } | undefined;
    // `&gpuSea=1`: the sea on the graphics card, spun up and stepped as the game's own worker does it.
    const onDevice = params.has('gpuSea');
    if (onDevice) (globalThis as Any).seaStart = 'warm';
    if (sea) await hooks.start(physicalSettingsFor('canyon', { swell: sea.swell, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), { componentCount: GPU_TIER_COMPONENTS, seed: sea.seed });
    else await hooks.start(settings, overrides);
    (hooks as Any).setTimeOfDay?.('midday');
    hooks.resize(W, H);
    const host = hooks.mode.host;
    if (!(host instanceof LocalSurfZone)) throw new Error('Film with inpage and the processor\'s water');
    const runner = host.runner as Any, sim = runner.simulation as Any, solver = sim.solver as Any, water = runner.water as Any, session = runner.session as Any;
    if (policy) attachPolicy(session.rider, policy);
    // `"wetter": true`, `"low": {...}`: two trials of the bench on this surfer (`snapBench.ts`: `railWet` and `low`), before they have a switch.
    if (ride0.wetter) (session.board as Any).railWet = true;
    if (ride0.low) (session.rider as Any).stayLow = ride0.low;
    if (ride0.square) (session.rider as Any).squareTo = ride0.square;
    const config = sim.config as Any;
    if (onDevice) { if (!(await runner.useDevice((s: Any) => GpuBoussinesq.create(s)))) throw new Error('no device'); await runner.spinUp(); host.refresh(); }
    let queued: [number, Any] | undefined;
    if (onDevice) (host as Any).advance = (steps: number, input: Any) => { if (steps > 0) queued = [steps, input ?? { paddle: false, popUp: false, steer: 0, retry: false }]; };
    /** The game stepped, on whichever sea it has. */
    const go = async (steps: number, input: Any) => { hooks.mode.advance(steps, input); if (!queued) return; const [n, q] = queued; queued = undefined; for (let i = 0; i < n; i += 1) await runner.advanceAsync(1, q); host.refresh(); };
    if (ride0.push === false) water.addReaction = () => {};
    const direction = (config.directionDegrees * Math.PI) / 180;
    const gauge = new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) });
    const cueSample = createWaterSample(), trimSample = createWaterSample(), faceSample = createWaterSample(), CUE = config.cueLater === 'on';
    await log({ ready: solver.time, pocket: Boolean(sim.pocket), seed: config.seed, components: config.componentCount, opts: Object.keys(config).length, ride: ride0.name ?? 'surfer', device: Boolean(sim.device), contact: Boolean(runner.contactQueries), snapFace: config.snapFace ?? null, spreading: config.spreading, lineup: [runner.rideLineup.x, runner.rideLineup.z] });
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
    const sheet = document.createElement('canvas'); sheet.width = W; sheet.height = H;
    const ctx = sheet.getContext('2d')!;
    for (const ride of list) {
    const name = ride.name ?? 'surfer';
    // The bench puts the rider in after the step that ends at `placed`; the film's own searches did it a step sooner.
    const placeTick = Math.round(ride.placed / STEP) + (sea && !ride.snapTurn ? 1 : 0);
    const idle = { paddle: false, popUp: false, steer: 0 };
    while (tick() < placeTick - 1) { await go(Math.min(12, placeTick - 1 - tick()), idle as Any); await breathe(); }
    // No `placement`: the rider stays where the game starts him. `"idle": true`: he lies there and does nothing (the wave alone, from the game's own camera).
    if (ride.placement && !ride.snapTurn) hooks.mode.place(ride.placement);
    const standing0 = ride.placement?.phase === 'standing';
    let standAt: number | undefined = standing0 ? ride.placed : undefined, popAt: number | undefined, seen = false, sprint = false, trimmed = false, fell: number | undefined, ff = 0.5;
    const rows: Any[] = [];
    const way = ride.way ?? -1;
    const surf: { mode: number; downAt: number; h?: number; rate: number } = { mode: 0, downAt: 0, rate: 0 };
    const lineState: { old?: number; rate: number } = { rate: 0 }, keep: { slow: number; c: number; v?: number; acc: number } = { slow: 0, c: 7, acc: 0 };
    /** The stick (the rider's way round, + along the wave's open side) and the stance at `t` s after standing. */
    const drive = (t: number): Any => {
      const at = (list: [number, number][]) => { let v = 0; for (const [from, value] of list) if (t >= from) v = value; return v; };
      const out: Any = { steer: 0 };
      if (ride.keep) {
        // The bench's line drive (`hisway:line<gain>-<most>-<per>`): the board's path steered to the angle along the wave that keeps pace with the crest.
        const { gain, most, per, early = 0, at = 4 } = ride.keep as { gain: number; most: number; per: number; early?: number; at?: number }, v = session.board.velocity, frame = last.frame;
        if (frame.valid && frame.crestSpeed > 2) keep.c = frame.crestSpeed;
        const turn = Math.atan2(v.x, v.z) - Math.atan2(frame.directionX, frame.directionZ), course = way * Math.atan2(Math.sin(turn), Math.cos(turn));
        // `early` s: he aims for where he and his speed will be that much later (the bench's `e<early>a<at>`), `at` m ahead of the crest.
        const speed = Math.hypot(v.x, v.z);
        keep.acc += ((speed - (keep.v ?? speed)) / STEP - keep.acc) * (1 - Math.exp(-STEP / 0.15)); keep.v = speed;
        const then = Math.max(0.1, speed + Math.max(-3, Math.min(5, keep.acc)) * early), place = frame.valid ? frame.aheadOfCrest + (frame.speedShoreward - keep.c) * early : at;
        const pace = Math.acos(Math.max(-1, Math.min(1, keep.c / then))), far = frame.valid ? (per / DEG) * (place - at) : 0;
        const aim = Math.max(0, Math.min(most / DEG, pace + Math.max(-40 / DEG, Math.min(40 / DEG, far))));
        keep.slow = Math.max(-0.5, Math.min(0.5, keep.slow + 0.4 * (aim - course) * STEP));
        out.steer = Math.max(-1, Math.min(1, gain * (aim - course) + keep.slow));
      } else if (ride.surf) {
        // The bench's surf drive (`hisway:surf<t0>-<deg>-<near>c<at>n<high>-<back>-<ret>`): up to `deg` along the wave, down again when the crest is `near`, and the cutback from `at` s once the crest is `high` m behind.
        const P = ride.surf as { t0: number; deg: number; near: number; cut?: { at: number; high: number; back: number; ret: number } }, frame = last.frame, rad = (d: number) => d / DEG, wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
        const nose = new Vector3(0, 0, 1).applyQuaternion(session.board.orientation), h = way * wrap(Math.atan2(nose.x, nose.z) - Math.atan2(frame.directionX, frame.directionZ));
        if (surf.h !== undefined) surf.rate += (wrap(h - surf.h) / STEP - surf.rate) * (1 - Math.exp(-STEP / 0.1));
        surf.h = h;
        const soon = h + 0.4 * surf.rate, aoc = frame.valid ? frame.aheadOfCrest : Number.NaN, closing = frame.valid ? frame.crestSpeed - frame.speedShoreward : Number.NaN;
        const caught = aoc <= P.near || (closing > 0.5 && (aoc - P.near) / closing <= 0.5);
        if (P.cut && t >= P.cut.at - 1e-9 && (surf.mode >= 4 || P.cut.high === 0 || aoc <= P.cut.high)) {
          if (surf.mode < 4) surf.mode = 4;
          if (surf.mode === 4 && soon <= -rad(P.cut.back)) surf.mode = 5;
          if (surf.mode === 5 && soon >= rad(P.cut.ret)) surf.mode = 6;
          out.steer = surf.mode === 4 ? -1 : surf.mode === 5 ? 1 : Math.max(-0.6, Math.min(0.6, 1.2 * (rad(P.cut.ret) - soon)));
        } else {
          if (surf.mode === 0 && t >= P.t0 - 1e-9) surf.mode = 1;
          else if (surf.mode === 2 && aoc > 7 && t - surf.downAt >= 1 - 1e-9) surf.mode = 1;
          else if (surf.mode === 1 && soon >= rad(P.deg)) surf.mode = 3;
          else if (surf.mode === 3 && caught) { surf.mode = 2; surf.downAt = t; }
          const cap = surf.mode === 2 ? 1 : 0.6;
          out.steer = surf.mode === 0 ? 0 : surf.mode === 1 ? 1 : Math.max(-cap, Math.min(cap, 1.2 * (rad(surf.mode === 2 ? 15 : P.deg) - soon)));
        }
      } else if (ride.line) {
        // The search's line drive: hold a heading along the wave, more along it when low on the face, less when high.
        const nose = new Vector3(0, 0, 1).applyQuaternion(session.board.orientation), A = way * Math.atan2(nose.x, nose.z) * DEG;
        const raw = (A - (lineState.old ?? A)) / STEP; lineState.old = A; lineState.rate += 0.2 * (raw - lineState.rate);
        const target = ride.line.angle + 70 * (ride.line.at - ff);
        out.steer = t < (ride.line.from ?? 0) ? 0 : Math.max(-1, Math.min(1, (target - A) / 22 - lineState.rate / 90));
      } else if (ride.hold) out.steer = Math.max(-1, Math.min(1, ride.hold.gain * (ride.hold.at - ff)));
      else if (ride.steer) out.steer = at(ride.steer);
      if (ride.compress) { const c = at(ride.compress); if (c > 0) out.compress = c; }
      if (ride.crouch) { const c = at(ride.crouch); if (c > 0) out.crouch = c; }
      if (ride.trim) { if (!trimmed && speedThroughWater(session.board, water, trimSample) >= 4.4) trimmed = true; if (!trimmed) out.trim = 1; }
      return out;
    };
    let last = { frame: undefined as Any }, placedIn = false;
    const snapRide = ride.snapTurn as { plan: Any; tap: Any } | undefined, snapDrive = snapRide ? new SnapDrive(snapRide.plan, snapRide.tap) : undefined;
    const faceAt = () => { const at = session.board.centerOfMass; water.setSampleTime(0); const w = water.sampleAt(at.x, at.y, at.z, faceSample) as Any; return { valid: w.wet && !w.outsideDomain, zdeg: Math.atan(-w.slopeZ) * DEG, slope: Math.atan(Math.hypot(w.slopeX, w.slopeZ)) * DEG, white: w.breaking ?? 0, foam: w.voidFraction ?? 0 }; };
    let told: Any = idle, site: Any;
    if (snapDrive) {
      const after = Object.getPrototypeOf(runner).afterWater.bind(runner), placedTick = Math.round(ride.placed / STEP);
      runner.afterWater = (n: number, request: Any) => {
        const now = tick(), t = solver.time as number;
        if (now < placedTick) { after(n, request); return; }
        if (now === placedTick) { void log({ placedAt: t }); session.place({ x: runner.rideLineup.x + (ride.x ?? 0), z: runner.rideLineup.z, heading: 0, speed: 0, phase: 'prone' }, water); runner.gauge?.reset(); }
        const { board } = session, frame = gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
        last.frame = frame; if (frame.valid) ff = frame.faceFraction;
        let input: Any = { paddle: false, sprint: false, popUp: false, steer: 0 };
        if (session.phase === 'standing' && standAt !== undefined) {
          const was = snapDrive.mode, d = snapDrive.next(t - standAt, board, frame, faceAt);
          if (was < 4 && snapDrive.mode >= 4) site = { t: +t.toFixed(4), tick: now - placedTick, since: +(t - standAt).toFixed(3), x: +board.centerOfMass.x.toFixed(3), z: +board.centerOfMass.z.toFixed(3), slope: +faceAt().slope.toFixed(2) };
          input.steer = d.steer; if (d.compress > 0) input.compress = d.compress; if (d.crouch > 0) input.crouch = d.crouch; if (d.snap > 0) input.snap = d.snap;
          if (!trimmed && speedThroughWater(board, water, trimSample) >= 4.4) trimmed = true;
          if (!trimmed) input.trim = 1;
        } else if (session.phase === 'prone') {
          if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) seen = true;
          const closing = frame.crestSpeed - frame.speedShoreward, to = seen && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Infinity;
          const today = session.rider.popUpCue || inTakeOffWindow(frame), cue = playerCue(today, today && CUE ? speedThroughWater(board, water, cueSample) : 0, CUE);
          if (popAt === undefined && seen && to <= 2) sprint = true;
          const pop = popAt === undefined && seen && cue; if (pop) popAt = t;
          input = { paddle: !pop && popAt === undefined, sprint: sprint && !pop, popUp: pop, steer: 0 };
        }
        told = input;
        after(n, { ...request, ...input });
        if (session.phase === 'standing' && standAt === undefined) standAt = t;
      };
    }
    const stepOnce = async () => {
      if (snapDrive) {
        await go(1, idle as Any);
        if (standAt !== undefined && fell === undefined && !session.rider.attached) fell = solver.time;
        return told;
      }
      const t = solver.time + STEP;
      const { board } = session;
      let input: Any = { paddle: false, sprint: false, popUp: false, steer: 0 };
      const frame = gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
      last.frame = frame;
      if (frame.valid) ff = frame.faceFraction;
      if (standing0 && !placedIn) { placedIn = true; input = { ...input, ...(ride.first ?? {}) }; }
      else if (session.phase === 'standing') { const d = drive(Math.max(0, t - (standAt ?? t))); input = { ...input, ...d, steer: way * d.steer }; }
      else if (session.phase === 'prone' && !standing0 && !ride.idle) {
        if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) seen = true;
        const closing = frame.crestSpeed - frame.speedShoreward, to = seen && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Infinity;
        const today = session.rider.popUpCue || inTakeOffWindow(frame), cue = playerCue(today, today && CUE ? speedThroughWater(board, water, cueSample) : 0, CUE);
        if (popAt === undefined && seen && !sprint && to <= 2) sprint = true;
        const pop = popAt === undefined && seen && cue; if (pop) popAt = t;
        input = { paddle: !pop && popAt === undefined, sprint: sprint && !pop, popUp: pop, steer: 0 };
      }
      const learner = policy?.curved?.plan?.feet ? (session.rider as Any).learner : undefined;
      if (learner) {
        const c = (session.rider as Any).contact, f = c.force, up = session.phase === 'standing';
        learner.press = up ? c.centreOfPressure.x : 0; learner.push = up ? Math.hypot(f.x, f.y, f.z) / ((session.rider as Any).mass * 9.81) : 1;
      }
      await go(1, input);
      if (session.phase === 'standing' && standAt === undefined) standAt = solver.time;
      if (standAt !== undefined && fell === undefined && !session.rider.attached) fell = solver.time;
      return input;
    };
    const cameras: { key: string; camera: PerspectiveCamera; frames: Blob[] }[] = (ride.views as string[]).map((key) => ({ key, camera: new PerspectiveCamera(ride.fov?.[key] ?? 40, W / H, 0.1, 3000), frames: [] }));
    const follow = new Vector3(), want = new Vector3(), p = new Vector3();
    let started = false, frames = 0, filming = false, reserve = 1;
    const endAt = () => (fell !== undefined ? fell + (ride.after ?? 1.6) : standAt !== undefined ? standAt + (ride.seconds ?? 9) : Infinity);
    const leadIn = ride.lead ?? 2.5;
    // Lying: the film starts `lead` seconds before the stand. The stand's time comes from the search (`ride.stand`).
    const startFilm = standing0 ? ride.placed : (ride.stand ?? ride.placed) - leadIn;
    const giveUp = ride.placed + 22;
    while (solver.time < endAt() && solver.time < (ride.until ?? giveUp)) {
      const input = await stepOnce();
      const { board } = session;
      p.copy(session.rider.attached ? board.centerOfMass : session.surfer.active ? session.surfer.nodes[0].position : board.centerOfMass);
      if (session.rider.attached) reserve = session.rider.balanceReserve ?? reserve;
      const L = lead(board.centerOfMass.z);
      const speed = Math.hypot(board.velocity.x, board.velocity.z);
      rows.push([+solver.time.toFixed(4), +p.x.toFixed(3), +p.y.toFixed(3), +p.z.toFixed(3), session.phase, +speed.toFixed(2), +ff.toFixed(3), L ? +((board.centerOfMass.x - L.x) * L.way).toFixed(2) : null, +reserve.toFixed(3), +input.steer.toFixed(2), input.compress ?? 0, +(session.heading * DEG).toFixed(2), +(-(session.rider.bank?.angle ?? 0) * DEG).toFixed(1), filming ? frames : -1, input.snap ?? 0, snapDrive ? snapDrive.k : -1, snapDrive ? +faceAt().slope.toFixed(1) : 0]);
      if (!filming) {
        if (solver.time < startFilm) { if (rows.length % 12 === 0) await breathe(); if (startFilm - solver.time < 0.6 && rows.length % EVERY === 0) hooks.render(1 / FPS, cameras[0].camera); continue; }
        filming = true;
      }
      if (rows.length % EVERY) continue;
      if (!started) { follow.copy(p); started = true; } else { want.copy(p); follow.lerp(want, 1 - Math.exp(-6 / FPS)); follow.x = p.x + Math.max(-1.2, Math.min(1.2, follow.x - p.x)); follow.z = p.z + Math.max(-1.2, Math.min(1.2, follow.z - p.z)); }
      let first = true;
      for (const view of cameras) {
        // `"stillViews"`: views sent only at the `stills` frames, also with `&frames=1` (a still of each map edge beside a film).
        const asStill = (ride.stills as number[] | undefined)?.includes(frames), every = params.has('frames') && !(ride.stillViews as string[] | undefined)?.includes(view.key);
        // A frame nobody keeps is neither drawn (but for the first view, which moves the picture on) nor encoded.
        const keep = !params.has('noMovie') || every || asStill;
        if (!keep && !first) continue;
        // A view named `play` is the game's own camera (it must come first). `fixed`: a camera that stands still, [x, y, z, to x, to y, to z].
        const play = view.key === 'play', still = ride.fixed?.[view.key] as number[] | undefined;
        const held = (still ?? ride.wave?.[view.key]) as number[] | undefined, crestZ = still ? 0 : -106.75 + 5.6 * (solver.time - 27.5);
        const [ox, oy, oz, tx, ty, tz] = (play ? [0, 0, 0, 0, 0, 0] : held ?? ride.cams[view.key]) as number[];
        const cx = held ? ox : follow.x + way * ox, cz = held ? crestZ + oz : follow.z + oz;
        view.camera.position.set(cx, Math.max(felt(cx, cz) + 0.5, oy), cz);
        if (held) view.camera.lookAt(tx, ty, crestZ + tz); else view.camera.lookAt(follow.x + way * tx, Math.max(0.2, ty + 0.5 * follow.y), follow.z + tz);
        view.camera.updateMatrixWorld();
        if (first) hooks.render(1 / FPS, play ? undefined : view.camera); else (hooks as Any).renderView(view.camera);
        first = false;
        ctx.drawImage(hooks.canvas, 0, 0, W, H);
        if (ride.box === false) { /* the wave alone: no speed box */ } else {
        ctx.fillStyle = 'rgba(5,24,34,0.6)'; ctx.fillRect(16, 16, 330, 34);
        ctx.fillStyle = 'white'; ctx.font = '600 17px system-ui'; ctx.textAlign = 'left';
        const what = session.phase === 'standing' ? `${(speed * 3.6).toFixed(0)} km/h  ·  standing ${(solver.time - (standAt ?? solver.time)).toFixed(1)} s` : fell !== undefined ? 'fallen' : 'paddling';
        ctx.fillText(what, 28, 39);
        }
        if (!keep) continue;
        const blob = await new Promise<Blob | null>((resolve) => sheet.toBlob(resolve, 'image/jpeg', 0.95));
        if (!blob) throw new Error('No frame');
        if (!params.has('noMovie')) view.frames.push(blob);
        if (every || asStill) await post(`/upload?name=${name}-${view.key}-${String(frames).padStart(3, '0')}.jpg`, blob);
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
      if (frames % 60 === 0) await log({ frame: frames, t: solver.time, phase: session.phase, p: [p.x, p.y, p.z], reserve, ff });
      await breathe();
    }
    await post(`/upload?name=${name}-rows.json`, JSON.stringify({ stand: standAt, fell, rate: FPS, site: site ?? null, pop: popAt, cause: session.separation ?? null, filmed: frames, rows }));
    await log({ ride: name, site: site ?? null, stand: standAt, fell, lasted: standAt === undefined ? null : (fell ?? solver.time) - standAt, cause: session.separation ?? null, frames });
    if (params.has('noMovie')) continue;
    const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H }, fastStart: 'in-memory' });
    const encoder = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: (error) => void log(`encoder error ${error.message}`) });
    encoder.configure({ codec: 'avc1.640028', width: W, height: H, bitrate: Number(params.get('bitrate') ?? 7_000_000), framerate: FPS });
    let written = 0;
    const add = async (blob: Blob, repeat: number) => {
      const bitmap = await createImageBitmap(blob);
      for (let n = 0; n < repeat; n += 1) {
        const frame = new VideoFrame(bitmap, { timestamp: Math.round((written * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
        encoder.encode(frame, { keyFrame: written % (2 * FPS) === 0 });
        frame.close(); written += 1;
        while (encoder.encodeQueueSize > 8) await breathe();
      }
      bitmap.close();
    };
    for (const [key, repeat] of ride.cut as [string, number][]) for (const blob of cameras.find((v) => v.key === key)!.frames) await add(blob, repeat);
    await encoder.flush(); muxer.finalize();
    await post(`/upload?name=${name}.mp4`, muxer.target.buffer);
    await log({ movie: name, frames: written, way, deg: DEG });
    }
    await log({ finished: true, rides: list.length });
  } catch (error) {
    await log({ failed: String(error), stack: (error as Error)?.stack });
  }
}
