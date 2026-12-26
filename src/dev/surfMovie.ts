/**
 * Dev only: a surf film, one ride a page (`?inpage&record&spot=canyon&graphics=high&surfMovie=1` beside a receiver). The receiver
 * holds `ride.json` (a ride of `scripts/surf-film/scout.ts`: the sea, the hand, what it did), `sea.json` (the kept moment of the sea
 * it starts from) and `movie.json`: `{name, views: {channel: Shot[], …}, from, to, every, size, scale, encode, bitrate, stills}`.
 * The page rides the hand again in its own physics, compares every step with the scout's, and draws each step from `from` to
 * `to` through the planned cameras (`surfCamera.ts`). A view named `play` is the game's own camera.
 * `parts` (1 unless given): so many pictures a step, the ones between two steps blended (`betweenSteps.ts`): 4 is a quarter of the speed. The ride goes on by its whole steps.
 * `burst`: [first, last] steps of the ride of which every picture is kept as a still too, beside every `stills`-th.
 * `body`: true: what the drawn body does beside the ride's own, for every step that is filmed (`drawnBody.ts`).
 * `gauge`: every so many steps it tells how high the water is drawn over the board (`drawnWater.ts`). `shore: false`: without the water's thin, see-through edge, as these films were until 26 December.
 * `&foundRide=<file>`: in `ride.json`'s place a stored ride of the turn at the top (`foundRide.ts`, written by `scripts/turn-film/ride.ts`). Its sea runs from its own beginning; there is no `sea.json`.
 */
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { PerspectiveCamera } from 'three';
import type { PhysicalSettings } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { LocalSurfZone } from '../game/SurfZoneHost';
import { WaterSurface } from '../scene/WaterSurface';
import { BetweenSteps } from './betweenSteps';
import { breathe } from './devStepping';
import type { RecordingHooks } from './rideRecorder';
import type { Shot } from './surfCamera';
import { SurfHand } from './surfHand';

type Any = any;
const STEP = 1 / 60;
interface Movie { name: string; views: Record<string, Shot[] | 'play'>; from: number; to: number; every?: number; size?: [number, number]; scale?: number; encode?: boolean; bitrate?: number; stills?: number; warm?: number; quality?: number; parts?: number; gauge?: number; shore?: false; body?: boolean; burst?: [number, number] }

export async function filmMovie(hooks: RecordingHooks, settings: PhysicalSettings, receiver: string): Promise<void> {
  const post = async (path: string, body: BodyInit) => { await fetch(receiver + path, { method: 'POST', body }).catch(() => undefined); };
  const log = (line: unknown) => post('/log', JSON.stringify(line)), get = async (name: string) => (await fetch(`${receiver}/frame/${name}`)).json() as Any;
  for (const kind of ['warn', 'error'] as const) { const old = console[kind].bind(console); console[kind] = (...said: unknown[]) => { void log({ console: kind, text: said.map(String).join(' ').slice(0, 1200) }); old(...said); }; }
  try {
    const found = new URLSearchParams(window.location.search).get('foundRide'), ride = await get(found ?? 'ride.json'), movie = await get('movie.json') as Movie, kept = found ? undefined : await get('sea.json');
    const [W, H] = movie.size ?? [1920, 1080], scale = movie.scale ?? 1, every = movie.every ?? 1, parts = movie.parts ?? 1, mode = hooks.mode as Any;
    await hooks.start(physicalSettingsFor('canyon', { swell: ride.swell, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: settings.compute }), ride.config);
    (hooks as Any).setTimeOfDay?.('midday');
    // The game sets it when a surfer starts on the Canyon (`main.ts`): the water is thin and see-through at its edge. Without it the whole sea is drawn solid.
    if (movie.shore !== false) (hooks as Any).water.setBeachShoreline('surf');
    const { host } = hooks.mode;
    if (!(host instanceof LocalSurfZone)) throw new Error('Film with inpage and the processor\'s water');
    const mine = JSON.parse(JSON.stringify(host.config)), other = Object.keys({ ...mine, ...ride.config }).filter((key) => JSON.stringify(mine[key]) !== JSON.stringify(ride.config[key]));
    if (kept) host.restore(Uint8Array.from(atob(kept.sea), (c) => c.charCodeAt(0)));
    const { runner } = host, { solver } = runner.simulation as Any, idle = { paddle: false, popUp: false, steer: 0 } as Any;
    hooks.resize(W * scale, H * scale);
    const views = Object.entries(movie.views).map(([key, shots]) => ({ key, shots, camera: new PerspectiveCamera(30, W / H, 0.1, 3000) }));
    const aim = (view: (typeof views)[number], n: number) => {
      if (view.shots === 'play') return undefined;
      const { shots } = view, last = shots.length - 1, own = Math.min(last, n - movie.from), k = Math.max(0, Math.min(last - 1, Math.floor(own))), on = own < -1 ? 0 : own - k, was = shots[k], next = shots[Math.min(last, k + 1)];
      // The pictures before the first planned step carry its way on backward.
      const [x, y, z, tx, ty, tz, fov] = was.map((v, i) => v + (next[i] - v) * on);
      if (view.camera.fov !== fov) { view.camera.fov = fov; view.camera.updateProjectionMatrix(); }
      view.camera.position.set(x, y, z); view.camera.lookAt(tx, ty, tz); view.camera.updateMatrixWorld();
      return view.camera;
    };
    // The foam's pieces and the surfer's body arrive by themselves: draw once to ask for them, then wait.
    hooks.render(STEP, aim(views[0], movie.from));
    for (let n = 0; n < 200 && (mode.liveFoamLoad === 'loading' || !mode.surfer.skinned); n += 1) await new Promise((done) => setTimeout(done, 100));
    await new Promise((done) => setTimeout(done, 1500));
    await log({ ready: solver.time, foam: mode.liveFoamLoad, surfer: Boolean(mode.surfer.skinned), otherConfig: other, was: other.map((key) => [mine[key], ride.config[key]]) });
    const placeTick = Math.round(ride.placed / STEP), tick = () => Math.round(solver.time / STEP);
    // `warm` s before the first picture every step is drawn: the live foam moves only in drawn steps.
    const warmFrom = movie.from - Math.round((movie.warm ?? 6) / STEP), step = () => tick() - placeTick;
    while (step() < -1) { hooks.mode.advance(1, idle); if (step() >= warmFrom) hooks.render(STEP, aim(views[0], movie.from)); await breathe(); }
    let hand: SurfHand;
    if (found) {
      // One step with the game's own placing, for the camera and the drawn surfer; then the ride's surfer is put there at the ride's own moment.
      const { FoundHand, placementOf } = await import('./foundRide'), [, x, , z] = ride.bench.plan.rows[0];
      hooks.mode.place(placementOf(ride.found, x, z, ride.way));
      hooks.mode.advance(1, idle); hooks.render(STEP, aim(views[0], movie.from));
      hand = new FoundHand(runner, ride.found, ride.mode !== 'plan');
    } else { hand = new SurfHand(runner, { placed: ride.placed, start: ride.start, hand: ride.hand }); hooks.mode.place(hand.placement); }
    const sheet = document.createElement('canvas'); sheet.width = W; sheet.height = H;
    const ctx = sheet.getContext('2d')!; ctx.imageSmoothingQuality = 'high';
    const reels = movie.encode ? views.map((view) => {
      const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H }, fastStart: 'in-memory' });
      const encoder = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: (error) => void log({ encoder: error.message }) });
      encoder.configure({ codec: H > 1088 ? 'avc1.640033' : 'avc1.64002a', width: W, height: H, bitrate: movie.bitrate ?? 40_000_000, framerate: 60 / every });
      return { key: view.key, muxer, encoder };
    }) : [];
    if (parts > 1 && every > 1) throw new Error('Either steps left out or pictures between them');
    // In play the water's current is written for every other picture only; at a quarter of the speed the ripples near the camera then go by fits and starts. Here every picture has its own.
    if (parts > 1) { const water = WaterSurface.prototype as Any, { update } = water; water.update = function (this: Any) { this.flowFrames = 1; update.call(this); }; }
    const steps = parts > 1 ? new BetweenSteps(host.snapshot, mode.liveFoam) : undefined;
    const gauge = movie.gauge ? new (await import('./drawnWater')).DrawnWater((hooks as Any).renderer, (hooks as Any).water) : undefined;
    const body = movie.body ? new (await import('./drawnBody')).DrawnBody(mode.surfer.skinned.group, mode.board, found ? (hand as Any).ride.side : 1) : undefined;
    let apart = 0, apartAt = 0, film = 0; const half: number[][] = [];
    for (let n = 0; n <= movie.to; n += 1) {
      const film0 = n >= movie.from && (n - movie.from) % every === 0, drawn = film0 ? parts : 1;
      if (drawn > 1) steps!.before();
      hooks.mode.advance(1, { ...hand.last, popUp: false } as Any);
      if (drawn > 1) steps!.after();
      const mineNow = hand.rows[n], his = ride.rows[n];
      if (his) { const d = Math.hypot(mineNow[2] - his[2], mineNow[3] - his[3], mineNow[4] - his[4]); if (d > apart) { apart = d; apartAt = n; } if (n % 30 === 0) half.push([+(n * STEP).toFixed(1), +(d * 1000).toFixed(2)]); }
      if (n < warmFrom) { if (n % 6 === 0) await breathe(); continue; }
      for (let part = 1; part <= drawn; part += 1) {
        const at = n - 1 + part / drawn;
        if (drawn > 1) steps!.at(part / drawn);
        hooks.render(STEP / drawn, aim(views[0], at));
        if (!film0) { if (n % 4 === 0) await breathe(); continue; }
        for (let v = 0; v < views.length; v += 1) {
          if (v > 0) (hooks as Any).renderView(aim(views[v], at) ?? mode.camera.camera);
          ctx.drawImage(hooks.canvas, 0, 0, W, H);
          if (reels[v]) {
            const frame = new VideoFrame(sheet, { timestamp: Math.round((film * 1e6 * every) / 60), duration: Math.round((1e6 * every) / 60) });
            reels[v].encoder.encode(frame, { keyFrame: film % 60 === 0 }); frame.close();
            while (reels[v].encoder.encodeQueueSize > 6) await breathe();
          }
          if ((movie.stills && film % movie.stills === 0) || (movie.burst && n >= movie.burst[0] && n <= movie.burst[1])) {
            const blob = await new Promise<Blob | null>((resolve) => sheet.toBlob(resolve, 'image/jpeg', movie.quality ?? 0.9));
            if (blob) await post(`/upload?name=${movie.name}.${views[v].key}.${String(n).padStart(4, '0')}${drawn > 1 ? `.${part}` : ''}.jpg`, blob);
          }
        }
        if (gauge && part === drawn && (n - movie.from) % movie.gauge! === 0) await log(gauge.tell(n * STEP, mode.drawnBoard, host.snapshot.board, (runner as Any).water, (runner as Any).session.board));
        if (body && part === drawn) body.tell(n * STEP, (runner as Any).session);
        film += 1;
        if (film % 60 === 0) await log({ step: n, of: movie.to });
        await breathe();
      }
    }
    steps?.dispose();
    if (body) await log({ told: (await import('./drawnBody')).TOLD, body: body.rows });
    for (const { key, encoder, muxer } of reels) { await encoder.flush(); muxer.finalize(); await post(`/upload?name=${movie.name}.${key}.mp4`, muxer.target.buffer); }
    const r = (v?: number) => (v === undefined ? null : +v.toFixed(3));
    await log({ finished: true, name: movie.name, pictures: film, stand: [r(hand.standAt), r(ride.stand)], fell: [r(hand.fellAt), r(ride.fell)], farthestApartMm: +(apart * 1000).toFixed(3), atSecond: +(apartAt * STEP).toFixed(2), everyHalfSecondMm: half });
  } catch (error) { await log({ failed: String(error), stack: (error as Error)?.stack }); }
}
