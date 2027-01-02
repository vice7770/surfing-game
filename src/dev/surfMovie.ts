/**
 * Dev only: a surf film, one ride a page (`?inpage&record&spot=canyon&graphics=high&surfMovie=1` beside a receiver). The receiver
 * holds `ride.json` (a ride of `scripts/surf-film/scout.ts`: the sea, the hand, what it did), `sea.json` (the kept moment of the sea
 * it starts from) and `movie.json`: `{name, views: {channel: Shot[], …}, from, to, every, size, scale, encode, bitrate, stills}`.
 * The page rides the hand again in its own physics, compares every step with the scout's, and draws each step from `from` to
 * `to` through the planned cameras (`surfCamera.ts`). A view named `play` is the game's own camera. At each step of `holds` the
 * ride stands still with the game in `globalThis.movieHold`, for pictures of one moment in another light; its `go()` rides on.
 */
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { PerspectiveCamera } from 'three';
import type { PhysicalSettings } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { LocalSurfZone } from '../game/SurfZoneHost';
import { breathe } from './devStepping';
import type { RecordingHooks } from './rideRecorder';
import type { Shot } from './surfCamera';
import { SurfHand } from './surfHand';

type Any = any;
const STEP = 1 / 60;
interface Movie { name: string; views: Record<string, Shot[] | 'play'>; from: number; to: number; every?: number; size?: [number, number]; scale?: number; encode?: boolean; bitrate?: number; stills?: number; warm?: number; quality?: number; time?: 'dawn' | 'midday' | 'sunset'; bigWaveLight?: boolean; holds?: number[] }

export async function filmMovie(hooks: RecordingHooks, settings: PhysicalSettings, receiver: string): Promise<void> {
  const post = async (path: string, body: BodyInit) => { await fetch(receiver + path, { method: 'POST', body }).catch(() => undefined); };
  const log = (line: unknown) => post('/log', JSON.stringify(line)), get = async (name: string) => (await fetch(`${receiver}/frame/${name}`)).json() as Any;
  for (const kind of ['warn', 'error'] as const) { const old = console[kind].bind(console); console[kind] = (...said: unknown[]) => { void log({ console: kind, text: said.map(String).join(' ').slice(0, 1200) }); old(...said); }; }
  try {
    const ride = await get('ride.json'), movie = await get('movie.json') as Movie, kept = await get('sea.json');
    const [W, H] = movie.size ?? [1920, 1080], scale = movie.scale ?? 1, every = movie.every ?? 1, mode = hooks.mode as Any;
    await hooks.start(physicalSettingsFor(ride.spot ?? 'canyon', ride.conditions ?? { swell: ride.swell, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: settings.compute }), ride.config, { rider: true });
    await (hooks as Any).setBigWaveLight(movie.bigWaveLight ?? true);
    await (hooks as Any).setTimeOfDay(movie.time ?? 'midday');
    const { host } = hooks.mode;
    if (!(host instanceof LocalSurfZone)) throw new Error('Film with inpage and the processor\'s water');
    const mine = JSON.parse(JSON.stringify(host.config)), other = Object.keys({ ...mine, ...ride.config }).filter((key) => JSON.stringify(mine[key]) !== JSON.stringify(ride.config[key]));
    // A sea without a kept moment starts as the game starts it (a film of the waves alone, whole-waves 2027-01-01).
    if (kept.sea) host.restore(Uint8Array.from(atob(kept.sea), (c) => c.charCodeAt(0)));
    const { runner } = host, { solver } = runner.simulation as Any, idle = { paddle: false, popUp: false, steer: 0 } as Any;
    hooks.resize(W * scale, H * scale);
    const views = Object.entries(movie.views).map(([key, shots]) => ({ key, shots, camera: new PerspectiveCamera(30, W / H, 0.1, 3000) }));
    const aim = (view: (typeof views)[number], n: number) => {
      if (view.shots === 'play') return undefined;
      const [x, y, z, tx, ty, tz, fov] = view.shots[Math.max(0, Math.min(view.shots.length - 1, n - movie.from))];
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
    const hand = new SurfHand(runner, { placed: ride.placed, start: ride.start, hand: ride.hand });
    hooks.mode.place(hand.placement);
    const sheet = document.createElement('canvas'); sheet.width = W; sheet.height = H;
    const ctx = sheet.getContext('2d')!; ctx.imageSmoothingQuality = 'high';
    const reels = movie.encode ? views.map((view) => {
      const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H }, fastStart: 'in-memory' });
      const encoder = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: (error) => void log({ encoder: error.message }) });
      encoder.configure({ codec: H > 1088 ? 'avc1.640033' : 'avc1.64002a', width: W, height: H, bitrate: movie.bitrate ?? 40_000_000, framerate: 60 / every });
      return { key: view.key, muxer, encoder };
    }) : [];
    let apart = 0, apartAt = 0, film = 0; const half: number[][] = [];
    for (let n = 0; n <= movie.to; n += 1) {
      // The hand says only what is held: a stance, Snap, trim or pump it has let go would stand in this input for one more step than in the ride.
      hooks.mode.advance(1, { ...hand.last, popUp: false, crouch: undefined, compress: undefined, snap: undefined, trim: undefined, frontPump: undefined } as Any);
      // The drawn body hears the hand's stick and stances of this very step; the input above leaves the stances out, because there they would last one step too long.
      Object.assign(mode, { steerSent: hand.last.steer ?? 0, crouchSent: hand.last.crouch ?? 0, compressSent: hand.last.compress ?? 0 });
      const mineNow = hand.rows[n], his = ride.rows[n];
      if (his) { const d = Math.hypot(mineNow[2] - his[2], mineNow[3] - his[3], mineNow[4] - his[4]); if (d > apart) { apart = d; apartAt = n; } if (n % 30 === 0) half.push([+(n * STEP).toFixed(1), +(d * 1000).toFixed(2)]); }
      if (n < warmFrom) { if (n % 6 === 0) await breathe(); continue; }
      const film0 = n >= movie.from && (n - movie.from) % every === 0;
      hooks.render(STEP, aim(views[0], n));
      if (movie.holds?.includes(n)) await new Promise<void>((go) => { (globalThis as Any).movieHold = { step: n, hooks, camera: aim(views[0], n) ?? mode.camera.camera, go }; }).then(() => { delete (globalThis as Any).movieHold; });
      if (!film0) { if (n % 4 === 0) await breathe(); continue; }
      for (let v = 0; v < views.length; v += 1) {
        if (v > 0) (hooks as Any).renderView(aim(views[v], n) ?? mode.camera.camera);
        ctx.drawImage(hooks.canvas, 0, 0, W, H);
        // `?pressure`: the two soles of the corner lie beside the game's picture on the page; a film takes them in.
        const soles = document.getElementById('pressure-soles') as HTMLCanvasElement | null, tall = H * 0.3;
        if (soles && soles.style.display !== 'none') ctx.drawImage(soles, W - (tall * soles.width) / soles.height - H * 0.022, H - tall - H * 0.022, (tall * soles.width) / soles.height, tall);
        if (reels[v]) {
          const frame = new VideoFrame(sheet, { timestamp: Math.round((film * 1e6 * every) / 60), duration: Math.round((1e6 * every) / 60) });
          reels[v].encoder.encode(frame, { keyFrame: film % 60 === 0 }); frame.close();
          while (reels[v].encoder.encodeQueueSize > 6) await breathe();
        }
        if (movie.stills && film % movie.stills === 0) {
          const blob = await new Promise<Blob | null>((resolve) => sheet.toBlob(resolve, 'image/jpeg', movie.quality ?? 0.9));
          if (blob) await post(`/upload?name=${movie.name}.${views[v].key}.${String(n).padStart(4, '0')}.jpg`, blob);
        }
      }
      film += 1;
      if (film % 60 === 0) await log({ step: n, of: movie.to });
      await breathe();
    }
    for (const { key, encoder, muxer } of reels) { await encoder.flush(); muxer.finalize(); await post(`/upload?name=${movie.name}.${key}.mp4`, muxer.target.buffer); }
    const r = (v?: number) => (v === undefined ? null : +v.toFixed(3));
    await log({ finished: true, name: movie.name, pictures: film, stand: [r(hand.standAt), r(ride.stand)], fell: [r(hand.fellAt), r(ride.fell)], farthestApartMm: +(apart * 1000).toFixed(3), atSecond: +(apartAt * STEP).toFixed(2), everyHalfSecondMm: half });
  } catch (error) { await log({ failed: String(error), stack: (error as Error)?.stack }); }
}
