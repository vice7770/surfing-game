/**
 * Dev only: films the Canyon's steep pocket with no rider in the water, the sea stepped in the page on the processor
 * (`?inpage&record&spot=canyon&source=practice&components=64&pocketFilm=...` beside a receiver, `&receiver=`).
 *
 * `pocketFilm=compare`: the first pass's film on top (its frames, fetched from the receiver as `/frame/NNN.jpg`, one per
 * two 1/60 s steps from `filmFrom`) and this build's water below at the same steps, each half with the sea's time on it;
 * first at real speed, then the same frames at a quarter speed. `pocketFilm=water`: this build's water alone, full height.
 * `filmView`: `front` (from the beach side, moving in with the crest), `shoulder` (a surfer's eye height on the face
 * ahead of the foam, looking back at it) or `beach` (standing on the sand). Stills of chosen frames go up as JPEGs.
 */
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { PerspectiveCamera } from 'three';
import type { PhysicalSettings } from '../game/PhysicalMode';
import { LocalSurfZone } from '../game/SurfZoneHost';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from '../wave/SpillingRoller';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { POCKET_HEAD, POCKET_LANE_SPACING, POCKET_LANE_STRIDE, POCKET_SLOTS, POCKET_SLOT_FLOATS } from '../wave/pocketMap';
import { advance, breathe } from './devStepping';
import type { RecordingHooks } from './rideRecorder';

const FPS = 30;
const STEP = 1 / 60;
/** The first pass's film: 1280 x 784, two halves of a 50 px head over a 1280 x 342 picture. */
const HEAD = 50;
const HALF = 342;

interface Piece { id: number; group: number; direction: number; frontX: number; crest: Float64Array }

export async function filmPocket(hooks: RecordingHooks, settings: PhysicalSettings, overrides: Partial<SurfZoneConfig> | undefined, receiver: string): Promise<void> {
  const params = new URLSearchParams(location.search);
  const kind = params.get('pocketFilm') === 'compare' ? 'compare' : 'water';
  const view = params.get('filmView') ?? 'front';
  // `filmLag`: this build's water filmed that many steps later than the first pass's frames beside it (each half says its own time).
  const lag = Number(params.get('filmLag') ?? 0);
  const first = Number(params.get('filmFrom') ?? 1470);
  const from = first + lag, to = Number(params.get('filmTo') ?? 1720) + lag;
  const name = params.get('filmName') ?? `pocket-${kind}-${view}`;
  const stills = (params.get('filmStills') ?? '6,36,54,72,96,120').split(',').map(Number);
  const post = async (path: string, body: BodyInit) => { await fetch(receiver + path, { method: 'POST', body }).catch(() => undefined); };
  const log = (line: unknown) => post('/log', typeof line === 'string' ? line : JSON.stringify(line));
  try {
    await (hooks.start as (s: PhysicalSettings, o?: Partial<SurfZoneConfig>, scene?: { rider?: boolean }) => Promise<void>)(settings, overrides, { rider: false });
    (hooks as unknown as { setTimeOfDay?: (time: string) => void }).setTimeOfDay?.('midday');
    const host = hooks.mode.host;
    if (!host) throw new Error('No sea');
    // `&compute=gpu` (the sea in the game's worker, on the graphics card when it has one): no film, a check that the pocket
    // is alive there, with one still.
    if (!(host instanceof LocalSurfZone)) {
      // `&filmSpan=<ticks>`: that many steps from where the worker's sea stands (its clock is not the page's own sea's).
      const until = params.has('filmSpan') ? Math.round(host.snapshot.status.seaTime / STEP) + Number(params.get('filmSpan')) : Number(params.get('filmTo') ?? 1900);
      hooks.resize(1280, 720);
      // `&filmReach=<x>`: every 0.2 s from `filmFrom`, how far the drawn foam of the newest crest has run toward −x from that x
      // (a peak's tip), column by column along its crest line through gaps of up to 6 m, and that crest's place at the tip:
      // the held break's pace, on whichever machine the sea runs. Crests further out than z −40.
      const reachFrom = params.has('filmReach') ? Number(params.get('filmReach')) : undefined, reaches: number[][] = [];
      const logFrom = params.has('filmSpan') ? 0 : Number(params.get('filmFrom') ?? until);
      const reach = (): number[] => {
        const { roller, rollerCount: columns } = host.snapshot;
        const x0 = -columns / 2 + 0.5;
        /** The white crest in the column at x nearest `near` (the most seaward one without it), or NaN. */
        const crestAt = (x: number, near?: number) => {
          const column = Math.round(x - x0);
          let best = Number.NaN;
          for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
            const o = (slot * columns + column) * ROLLER_STRIDE, z = roller[o + ROLLER_FIELD.crest];
            if (!(roller[o + ROLLER_FIELD.scale] > 0) || !(z < -40)) continue;
            if (near === undefined ? !(z >= best) : Math.abs(z - near) <= 4 && !(Math.abs(z - near) >= Math.abs(best - near))) best = z;
          }
          return best;
        };
        let start = Number.NaN, crest = Number.NaN;
        for (let x = Math.floor(reachFrom!) + 6; x >= reachFrom! - 12 && !(crest === crest); x -= 1) { crest = crestAt(x); start = x; }
        if (!(crest === crest)) return [0, Number.NaN];
        const tip = crest;
        let at = start;
        for (let x = start - 1; x >= x0; x -= 1) {
          const z = crestAt(x, crest);
          if (z === z) { at = x; crest = z; } else if (at - x > 6) break;
        }
        return [Math.max(0, reachFrom! - at), Math.round(tip * 10) / 10];
      };
      while (Math.round(host.snapshot.status.seaTime / STEP) < until) {
        await advance(hooks, 12, { paddle: false, popUp: false, steer: 0 });
        if (reachFrom !== undefined && host.snapshot.status.seaTime >= logFrom * STEP && host.snapshot.rollerCount > 0) reaches.push([Math.round(host.snapshot.status.seaTime * 100) / 100, ...reach()]);
      }
      if (reachFrom !== undefined) await log({ reach: reaches, compute: host.snapshot.status.compute });
      const { status, pocket: lanes } = host.snapshot;
      const slots: unknown[] = [];
      for (let slot = 0; slot < POCKET_SLOTS; slot += 1) {
        const head = slot * POCKET_SLOT_FLOATS, lanesIn = lanes[head + 1];
        let most = 0, at = Number.NaN, pivot = Number.NaN;
        for (let i = 0; i < lanesIn; i += 1) {
          const o = head + POCKET_HEAD + i * POCKET_LANE_STRIDE;
          if (lanes[o + 1] > most) { most = lanes[o + 1]; at = lanes[head] + i * POCKET_LANE_SPACING; pivot = lanes[o]; }
        }
        slots.push({ slot, lanes: lanesIn, most, at, pivot });
      }
      // The view: from the beach side onto the strongest lane of the right arm's run (or of any run).
      const time = status.seaTime;
      const strongest = (slots as { most: number; at: number; pivot: number }[]).filter((entry) => entry.most > 0).sort((a, b) => (a.at < 0 ? 0 : 1) - (b.at < 0 ? 0 : 1) || b.most - a.most)[0];
      const aimX = strongest ? strongest.at + (strongest.at < 0 ? 8 : -8) : -146, aimZ = strongest ? strongest.pivot : -90;
      const camera = new PerspectiveCamera(52, 16 / 9, 0.1, 3000);
      camera.position.set(aimX, 8, aimZ + 34);
      camera.lookAt(aimX, 0, aimZ);
      camera.updateMatrixWorld();
      hooks.render(1 / FPS, camera);
      const blob = await new Promise<Blob | null>((resolve) => hooks.canvas.toBlob(resolve, 'image/jpeg', 0.95));
      if (blob) await post(`/upload?name=${name}-device-tick-${Math.round(time / STEP)}.jpg`, blob);
      await log({ finished: true, device: true, compute: status.compute, note: status.deviceNote ?? null, time, lanesLength: lanes.length, slots });
      return;
    }
    const sim = host.runner.simulation;
    const solver = sim.solver;
    const tick = () => Math.round(solver.time / STEP);
    await log({ ready: solver.time, pocket: Boolean(sim.pocket), seed: sim.config.seed, components: sim.config.componentCount, kind, view, from, to });
    const width = 1280, pictureHeight = kind === 'compare' ? HALF : 720;
    const height = kind === 'compare' ? 2 * (HEAD + pictureHeight) : pictureHeight;
    hooks.resize(width, pictureHeight);
    // `filmCam=x,y,dz,tx,ty,tdz,fov`: the front view's eye (dz from the crest), its target and its field of view at 16:9.
    const cam = (params.get('filmCam') ?? '-146,9,34,-146,0,-6,52').split(',').map(Number);
    const fov = view === 'front' ? cam[6] : 38;
    const camera = new PerspectiveCamera(kind === 'compare' ? (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (HALF / 720)) * 180) / Math.PI : fov, width / pictureHeight, 0.1, 3000);
    const sheet = document.createElement('canvas');
    sheet.width = width;
    sheet.height = height;
    const ctx = sheet.getContext('2d')!;
    while (tick() < from) { hooks.mode.advance(Math.min(12, from - tick())); await breathe(); }
    // The crest this film follows: the start peak's right arm's, furthest out to sea among its moving foam; until it breaks,
    // where the film's wave runs on Practice seed 1.
    const spilling = (sim as unknown as { spilling: { waves: Piece[] } }).spilling;
    const lead = (crestZ: number): { x: number; z: number } | undefined => {
      let best: { x: number; z: number } | undefined;
      for (const wave of spilling.waves) {
        if (wave.group !== 1 || !Number.isFinite(wave.frontX)) continue;
        const column = solver.cellIndex(wave.frontX, solver.zCenters[0]) % solver.nx;
        let z = Number.NaN;
        for (let j = 0; j < 10 && !Number.isFinite(z); j += 1) z = wave.crest[column + j];
        if (!(Math.abs(z - crestZ) < 12) || (best && wave.frontX >= best.x)) continue;
        best = { x: wave.frontX, z };
      }
      return best;
    };
    const frames: Blob[] = [];
    const count = Math.floor((to - from) / 2);
    let frontX = -128;
    for (let k = 0; k < count; k += 1) {
      if (k > 0) hooks.mode.advance(2);
      const time = solver.time;
      const crestZ = -106.75 + 5.6 * (time - 27.5);
      const now = lead(crestZ);
      if (now) frontX += Math.max(-0.4, Math.min(0.4, now.x - frontX));
      if (view === 'shoulder') {
        // A surfer's eye on the face ahead of the foam, looking back along the wave at the pocket and the foam.
        const [ahead, up, across, lookAhead] = (params.get('filmEye') ?? '12,1.3,1.5,-3').split(',').map(Number);
        const eyeX = frontX - ahead;
        const faceAt = (x: number) => sim.pocket?.read(x, crestZ)?.pivotZ ?? crestZ + 3;
        const eyeZ = faceAt(eyeX) + across;
        camera.position.set(eyeX, host.heightAt(eyeX, eyeZ) + up, eyeZ);
        camera.lookAt(frontX - lookAhead, 0.7, faceAt(frontX - lookAhead));
      } else if (view === 'beach') {
        camera.position.set(-150, 2.2, 14);
        camera.lookAt(frontX - 4, 0.6, crestZ);
      } else {
        camera.position.set(cam[0], cam[1], crestZ + cam[2]);
        camera.lookAt(cam[3], cam[4], crestZ + cam[5]);
      }
      camera.updateMatrixWorld();
      hooks.render(1 / FPS, camera);
      // The picture first: the drawing buffer is gone once this task yields.
      ctx.fillStyle = '#16303a';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(hooks.canvas, 0, kind === 'compare' ? 2 * HEAD + pictureHeight : 0);
      const label = (y: number, left: string, right: string) => {
        ctx.fillStyle = '#16303a';
        ctx.fillRect(0, y, width, HEAD);
        ctx.fillStyle = '#b6f9e9';
        ctx.font = 'bold 15px system-ui';
        ctx.textAlign = 'left';
        ctx.fillText(left, 14, y + 31);
        ctx.fillStyle = 'white';
        ctx.textAlign = 'right';
        ctx.fillText(right, width - 14, y + 31);
      };
      const sea = `SEA TIME ${time.toFixed(2)} s`;
      if (kind === 'compare') {
        const response = await fetch(`${receiver}/frame/${String(k).padStart(3, '0')}.jpg`);
        if (response.ok) {
          const first = await createImageBitmap(await response.blob());
          ctx.drawImage(first, 0, 0);
          first.close();
        }
        label(0, 'FIRST PASS   /   the film of 15 December, main\'s look', `SEA TIME ${((first + 2 * k) * STEP).toFixed(2)} s`);
        label(HEAD + pictureHeight, lag ? `SECOND PASS   /   the same wave ${(lag * STEP).toFixed(1)} s later, the owner's build` : 'SECOND PASS   /   the same sea, the owner\'s build', sea);
      } else {
        ctx.fillStyle = 'rgba(5,24,34,0.7)';
        ctx.fillRect(12, 12, 190, 30);
        ctx.fillStyle = 'white';
        ctx.font = 'bold 15px system-ui';
        ctx.textAlign = 'left';
        ctx.fillText(sea, 24, 33);
      }
      const blob = await new Promise<Blob | null>((resolve) => sheet.toBlob(resolve, 'image/jpeg', 0.96));
      if (!blob) throw new Error('No frame');
      frames.push(blob);
      if (stills.includes(k)) await post(`/upload?name=${name}-tick-${from + 2 * k}.jpg`, blob);
      if (k % 25 === 0) await log({ frame: k, tick: tick(), time, frontX, crestZ, lead: now });
      await breathe();
    }
    // Real speed, then the same frames at a quarter speed.
    const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width, height }, fastStart: 'in-memory' });
    const encoder = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: (error) => void log(`encoder error ${error.message}`) });
    encoder.configure({ codec: 'avc1.640028', width, height, bitrate: Number(params.get('bitrate') ?? 6_000_000), framerate: FPS });
    let written = 0;
    const add = async (blob: Blob, repeat: number) => {
      const bitmap = await createImageBitmap(blob);
      for (let n = 0; n < repeat; n += 1) {
        const frame = new VideoFrame(bitmap, { timestamp: Math.round((written * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
        encoder.encode(frame, { keyFrame: written % (2 * FPS) === 0 });
        frame.close();
        written += 1;
        while (encoder.encodeQueueSize > 8) await breathe();
      }
      bitmap.close();
    };
    if (params.has('filmStillsOnly')) { await log({ finished: true, name, stills: true }); return; }
    for (const blob of frames) await add(blob, 1);
    for (const blob of frames) await add(blob, 4);
    await encoder.flush();
    muxer.finalize();
    await post(`/upload?name=${name}.mp4`, muxer.target.buffer);
    await log({ finished: true, name, frames: written });
  } catch (error) {
    await log({ failed: String(error), stack: (error as Error)?.stack });
  }
}
