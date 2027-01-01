/**
 * Dev only: films the Canyon's steep face (`?canyonFace=steep`) with nobody in the water, the sea stepped in the page on
 * the processor: `?inpage&record&spot=canyon&canyonLine=reef&canyonFace=steep&steepFilm=...` beside a receiver (`&receiver=`).
 *
 * `steepFilm=stills`: at each time of `filmAt` (s of the sea, commas) every view of `filmViews`, without the steep face and
 * with it, from one and the same water. `steepFilm=film`: the views from `filmFrom` to `filmTo`, 30 pictures a second at
 * real speed, without it on the left and with it on the right, one view under the other.
 * `steepFilm=sand`: the sand painted magenta and its pixels counted, 30 pictures a second over the stretches of `filmAt` (`100-103,116-117`), from every
 * view and for every wave with the shape: those that show with the steep face and not without it are holes in the water. View `top`: straight down from 45 m.
 * `steepFilm=price`: what the steep face costs at each time of `filmAt`, from every view: pictures without it and with it by turns, eight at a time until
 * the graphics card is done with them, `filmRounds` (40) times; and the follower's own time in the 60 steps before. For a quiet machine alone.
 * `&filmPrice=parts`: where that price comes from (`steepParts.ts`). `&filmPrice=same`: the picture with the wall solid held to the see-through one;
 * `&filmPrice=line` on a page with `reefLine`: instead of without the wall, by turns with the wall as it stands without the line, from a second follower on the same steps.
 * `&filmPrice=made`: how long the sea's programs take to be made, and the wall's own (`steepSame.ts`).
 * `size=medium|big`, `filmSeed`: the sea as the game has it on a graphics card, of 64 wave parts. `filmParts=24`: that of the films until 2026-12-24, another sea of the same seed.
 * Views (the white runs along the wave; "ahead" is away from it):
 * `beach` standing on the sand; `low` near the water on the beach side, looking along the wave; `along8`, `along15` at the
 * foot of the face, 8 and 15 m ahead of the white, looking back at it; `shoulder` over the flat water ahead of the wave's
 * shoulder; `far`, `past` 50 m along the face from the white, looking back at the wall or away from it; `above`; `swimmer` in the water 5.5 m in front of the face's foot, 0.7 m over it, looking along the face to the
 * white at 25 degrees to it, as a surf photographer does.
 * `filmSurfer=4.5`: the game's surfer held on the board at the face's foot, so many m ahead of the white, as a measure.
 * `beside`, `over`: that surfer from the beach side ahead, and from high behind the crest, down through the wave's water.
 * `rider` from the head of a surfer that far ahead (4.5 m without it), looking back at the white; that surfer is not drawn.
 * `filmPrice=turns`, `filmAt=0,100`: from the first to the second time, every moment a wave's wall turns from solid to see-through, held and drawn both ways; at most `filmRounds`.
 * `filmWarm=300`: so many steps before each still are drawn one by one, from the first view: the live foam (`?foamEngine=on`) only moves in drawn steps.
 * `filmOnly=wall`: the picture with the steep face alone, without words, for sheets made of two pages (today's foam beside the live one).
 * `filmFront=26`: the wave filmed is the one whose white ends nearest to this x when the film begins, not the one with the most of the shape: for two films of one sea in which other walls stand. Stills take several, by commas: every one at every time.
 * `filmEyes=log` writes each picture's cameras to the log (`eyes`); `filmEyes=/eyes.json` (frame: cameras) films from those of another film, for a wall that is lost in this one: the same places, also where no wall stands.
 * Without `canyonFace` the page films today's wave from the very places a page with it does: the wave is followed as there, for the cameras alone.
 * `filmSize=1280x720`: one picture's size. The `swimmer` film carries no words: they are put on it afterwards, with the slopes from its log (`steepest`).
 */
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { MeshBasicMaterial, PerspectiveCamera, Vector3, type Mesh, type Object3D, type WebGLRenderer } from 'three';
import { GPU_TIER_COMPONENTS } from '../game/PhysicalMode';
import { physicalSettingsFor, type SwellSize } from '../game/SurfConditions';
import { LocalSurfZone } from '../game/SurfZoneHost';
import { PhysicalSurfWater } from '../physics/PhysicalSurfWater';
import type { SteepStripMesh } from '../scene/SteepStripMesh';
import type { WaterSurface } from '../scene/WaterSurface';
import { CANYON_TERRACE } from '../wave/Bathymetry';
import type { BoussinesqSolver } from '../wave/BoussinesqSolver';
import { SteepFaceTracker, solverSteepSea } from '../wave/SteepFaceTracker';
import { tankLayout, type SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { STEEP_FLOATS, SteepStack, emptyLane, steepFoot, steepPlace } from '../wave/steepMap';
import { breathe } from './devStepping';
import { PARTS, priceParts, type PartsPage } from './steepParts';
import { makeAnew, sameWall, wallTurns } from './steepSame';
import type { RecordingHooks } from './rideRecorder';

const FPS = 30;
const STEP = 1 / 60;

export async function filmSteep(hooks: RecordingHooks, receiver: string): Promise<void> {
  const params = new URLSearchParams(location.search);
  const post = async (path: string, body: BodyInit) => { await fetch(receiver + path, { method: 'POST', body }).catch(() => undefined); };
  const log = (line: unknown) => post('/log', typeof line === 'string' ? line : JSON.stringify(line));
  const film = params.get('steepFilm') === 'film';
  const [WIDTH, HEIGHT] = (params.get('filmSize') ?? '960x540').split('x').map(Number), surfer = Number(params.get('filmSurfer') ?? 0);
  const size = (params.get('size') ?? 'medium') as SwellSize, seed = Number(params.get('filmSeed') ?? 1);
  const name = params.get('filmName') ?? `steep-${size}-${seed}`;
  const views = (params.get('filmViews') ?? 'beach,along8,along15,shoulder').split(','), warm = Number(params.get('filmWarm') ?? 0), only = params.get('filmOnly') === 'wall' || params.get('canyonFace') !== 'steep';
  try {
    const settings = physicalSettingsFor('canyon', { swell: size, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
    const game = hooks as RecordingHooks & { water: WaterSurface; renderView(camera: PerspectiveCamera): void; setTimeOfDay(time: string): void };
    await (hooks.start as (s: typeof settings, o?: Partial<SurfZoneConfig>, scene?: { rider?: boolean }) => Promise<void>)(settings, { componentCount: Number(params.get('filmParts') ?? GPU_TIER_COMPONENTS), seed }, { rider: surfer > 0 });
    game.setTimeOfDay('midday');
    const host = hooks.mode.host;
    if (!(host instanceof LocalSurfZone)) throw new Error('The film steps its own sea: compute=cpu');
    const sim = host.runner.simulation, { solver } = sim;
    const strip = (game.water as unknown as { strip?: SteepStripMesh }).strip;
    if (sim.config.canyonLine !== 'reef' || (sim.steep !== undefined) !== (strip !== undefined)) throw new Error('The steep face stands on canyonLine=reef, and is drawn on the Rich water');
    const steep = sim.steep ?? (() => {
      const { reefFrom, reefFade, tip, end } = CANYON_TERRACE, way = end < tip ? -1 : 1, sea = solverSteepSea(solver as BoussinesqSolver, tankLayout(sim.config).offshore);
      const own = new SteepFaceTracker(way, { from: reefFrom + 15 * way, reef: reefFrom - reefFade * way, to: end + 10 * way }), step = sim.step.bind(sim);
      sim.step = (dt: number) => { step(dt); own.update(sea, solver.time, dt); };
      return own;
    })();
    await log({ ready: solver.time, seed: sim.config.seed, size, dx: solver.dx, components: sim.config.componentCount });
    hooks.resize(WIDTH, HEIGHT);
    const camera = new PerspectiveCamera(50, WIDTH / HEIGHT, 0.1, 3000), lane = emptyLane();
    const to = async (time: number) => {
      const loading = () => (hooks.mode as unknown as { liveFoamLoad: string }).liveFoamLoad === 'loading';
      while (warm && solver.time < time - 0.5 * STEP) {
        const left = Math.round((time - solver.time) / STEP);
        hooks.mode.advance(left > warm ? Math.min(6, left - warm) : 1);
        if (left <= warm + 1) {
          const w = wave();
          if (w) stand(views[0], w);
          hooks.render(STEP, camera);
          for (let n = 0; n < 200 && loading(); n += 1) await new Promise((done) => { setTimeout(done, 50); });
        }
        await breathe();
      }
      while (solver.time < time - 0.5 * STEP) { hooks.mode.advance(Math.min(6, Math.max(1, Math.round((time - solver.time) / STEP)))); await breathe(); }
    };
    let followed = Number(params.get('filmWave') ?? 0);
    const begins = Number(params.get('filmFrom') ?? 30), nears = (params.get('filmFront') ?? '').split(',').filter(Boolean).map(Number), near = film ? nears[0] ?? Number.NaN : Number.NaN;
    const own = params.get('filmEyes') ?? '', given = own && own !== 'log' ? await (await fetch(own)).json() as Record<string, number[][]> : undefined;
    const nearest = (x: number) => { followed = steep.read().filter((w) => w.slot >= 0).sort((p, q) => Math.abs(p.front - x) - Math.abs(q.front - x))[0]?.id ?? followed; };
    /** The wave filmed: the one asked for, else the one with the most of the shape; its white's leading end, x, and its crest and foot there. */
    const wave = () => {
      const waves = steep.read();
      if (!(given && followed) && !waves.some((entry) => entry.id === followed && entry.slot >= 0)) followed = Number(params.get('filmWave') ?? 0);
      const share = (slot: number, front: number) => (slot >= 0 && steep.map.laneAt(slot, front, lane) ? lane.g : 0);
      if (!followed) {
        const best = waves.filter((w) => w.slot >= 0).sort((a, b) => share(b.slot, b.front) - share(a.slot, a.front))[0];
        if (best && share(best.slot, best.front) > 0.05) followed = best.id;
      }
      if (Number.isFinite(near) && solver.time < begins + STEP) nearest(near);
      const w = waves.find((entry) => entry.id === followed);
      if (!w || w.slot < 0 || !steep.map.laneAt(w.slot, w.front, lane)) return undefined;
      return { front: w.front, lead: w.lead, way: w.way, slot: w.slot, crest: lane.zc + lane.d, share: lane.g, height: lane.top - lane.low };
    };
    /**
     * `filmTracks`: the foam engine's own metres of this wave from 2 m behind the white's end to 12 m ahead of it: number, how far ahead, z, stage,
     * when each formed and landed (null: not yet), and how high its crest stands over the water ahead, m: its lip's fall is timed by that.
     */
    const tracks = (w: NonNullable<ReturnType<typeof wave>>) => {
      const s = params.has('filmTracks') ? sim.foamEngine?.sections : undefined, list: (number | null)[][] = [];
      if (s) for (let k = 0, each = s.stage.length / solver.nx; k < s.stage.length; k += 1) {
        const ahead = (solver.xCenters[Math.floor(k / each)] - w.front) * w.way;
        if (s.stage[k] === 0 || ahead < -2 || ahead > 12 || Math.abs(s.crest[k] - w.crest) > 8) continue;
        list.push([s.id[k], ahead, s.crest[k], s.stage[k], s.formedAt[k], Number.isFinite(s.landedAt[k]) ? s.landedAt[k] : null, s.tall[k]].map((v) => (v === null ? v : Number(v.toFixed(3)))));
      }
      return s ? { tracks: list } : {};
    };
    /** Where the foot of the drawn face is on the line x. */
    const footAt = (slot: number, x: number): number => (steep.map.laneAt(slot, x, lane) ? lane.zc + lane.d + steepFoot(lane) : Number.NaN);
    const point = { z: 0, q: 0, w: 0 };
    const crestAt = (slot: number, x: number): number => {
      if (!steep.map.laneAt(slot, x, lane)) return Number.NaN;
      steepPlace(lane, 0, point);
      return point.z;
    };
    // The surfer as a measure: put on the board at the foot of the face again for every picture, on the water that picture shows, going along with the white.
    const session = host.runner.session, felt = host.runner.water, { snapshot } = host;
    const plain = PhysicalSurfWater.forSimulation(new Proxy(sim, { get: (o, key) => { const v = Reflect.get(o, key) as unknown; return key === 'steep' ? undefined : typeof v === 'function' ? v.bind(o) : v; } }), undefined, 1);
    const drawn = hooks.mode as unknown as { track: object; surfer: { group: Object3D }; board: Object3D };
    // The figure as this moment has it, not between two moments of a ride.
    if (surfer) Object.assign(drawn.track, { push: () => undefined, sample: (_dt: number, rider: Float64Array, board: Float64Array) => { rider.set(snapshot.rider); board.set(snapshot.board); return undefined; } });
    /** Puts the surfer at the wall's foot and draws the figure there; gives how it stands on today's water at the same place: the turn and the way there. */
    const hold = (w: NonNullable<ReturnType<typeof wave>>) => {
      const x = w.front + surfer * w.way, at = { x, z: footAt(w.slot, x) + 0.2, heading: w.way * 1.05, speed: 9, phase: 'standing' as const };
      if (!session || !Number.isFinite(at.z)) return undefined;
      session.place(at, plain);
      const to = session.board.position.clone(), turn = session.board.orientation.clone();
      session.place(at, felt);
      const from = session.board.position.clone();
      host.runner.fill(snapshot);
      snapshot.status = host.runner.status();
      hooks.render(1 / FPS, camera);
      return { from, to, turn: turn.multiply(session.board.orientation.clone().invert()) };
    };
    /** The steepest the drawn water is on the line x, degrees: today's, and the wall's from the points the strip draws. Ripples are not in it. */
    const steepest = (slot: number, x: number): { today: number; wall: number } => {
      const angle = (u: Vector3, v: Vector3) => { const n = u.cross(v); return (Math.acos(Math.min(1, Math.abs(n.y) / n.length())) * 180) / Math.PI; };
      const stack = new SteepStack(), spot = { z: 0, y: 0 };
      const at = (px: number, u: number, out: Vector3): Vector3 | undefined => {
        if (!steep.map.laneAt(slot, px, lane)) return undefined;
        stack.at(steep.map, px);
        stack.put(lane.zc + u, plain.surfaceAt(px, lane.zc + u), spot);
        return out.set(px, spot.y, spot.z);
      };
      const p = [new Vector3(), new Vector3(), new Vector3(), new Vector3()], most = { today: 0, wall: 0 }, crest = crestAt(slot, x), e = 0.25;
      for (let u = -1; u < 9; u += 0.05) {
        if (at(x, u - 0.02, p[0]) && at(x, u + 0.02, p[1]) && at(x - e, u, p[2]) && at(x + e, u, p[3])) most.wall = Math.max(most.wall, angle(p[1].sub(p[0]), p[3].sub(p[2])));
        const z = crest + u;
        most.today = Math.max(most.today, angle(p[0].set(0, plain.surfaceAt(x, z + e) - plain.surfaceAt(x, z - e), 2 * e), p[1].set(2 * e, plain.surfaceAt(x + e, z) - plain.surfaceAt(x - e, z), 0)));
      }
      return most;
    };
    /** The camera in the water rises and sinks with it, but slowly. */
    let afloat = Number.NaN;
    const a = new Vector3(), b = new Vector3();
    /** The camera of a view; false where its place is off the lanes. */
    const stand = (view: string, w: NonNullable<ReturnType<typeof wave>>): boolean => {
      const { front, way, slot } = w;
      const along = /^along(\d+)$/.exec(view);
      camera.fov = 50;
      camera.up.set(0, 1, 0);
      if (along) {
        const x = front + way * Number(along[1]), z = footAt(slot, x) + 1.2;
        camera.position.set(x, Math.max(0.9, host.heightAt(x, z) + 1), z);
        camera.lookAt(front - 2 * way, 0.8, crestAt(slot, front) + 0.6);
      } else if (view === 'low') {
        const x = front + way * 13, z = crestAt(slot, front) + 11;
        camera.position.set(x, Math.max(0.8, host.heightAt(x, z) + 0.9), z);
        camera.fov = 40;
        camera.lookAt(front + 1 * way, 0.9, crestAt(slot, front) + 0.5);
      } else if (view === 'shoulder') {
        const x = front + way * 24, z = crestAt(slot, front) + 9;
        camera.position.set(x, 2.6, z);
        camera.fov = 34;
        camera.lookAt(front + 4 * way, 0.8, crestAt(slot, front + 4 * way) + 0.5);
      } else if (view === 'swimmer') {
        // The foot's line from 10 m ahead of the white to the white, and its square toward the beach.
        a.set(front + 10 * way, 0, footAt(slot, front + 10 * way));
        b.set(front, 0, footAt(slot, front)).sub(a).normalize();
        const back = 5.5 / Math.tan((25 * Math.PI) / 180), x = front + 0.5 * way - b.x * back, across = Math.sign(b.x) * -1;
        const z = footAt(slot, front) - b.z * back;
        camera.position.set(x + across * b.z * 5.5, 0, z - across * b.x * 5.5);
        const level = host.heightAt(camera.position.x, camera.position.z);
        afloat = Number.isFinite(afloat) ? afloat + 0.06 * (level - afloat) : level;
        camera.position.y = Math.max(afloat + 0.7, level + 0.45);
        camera.fov = 40;
        camera.lookAt(front + 0.5 * way, camera.position.y + 0.15, footAt(slot, front));
      } else if (view === 'rider') {
        const x = front + way * (surfer || 4.5), z = footAt(slot, x) + 0.2;
        camera.position.set(x, host.heightAt(x, z) + 1.55, z);
        camera.fov = 60;
        camera.lookAt(front - 1.5 * way, 0.9, crestAt(slot, front) + 1.2);
      } else if (view === 'beside' || view === 'over') {
        // At the surfer: `beside` from the beach side ahead, `over` from high behind the crest, down through the water of the wave.
        const x = front + way * (surfer || 4.5), z = footAt(slot, x) + 0.2, y = host.heightAt(x, z);
        if (view === 'beside') camera.position.set(x + 3.6 * way, y + 1.5, z + 3.4);
        else camera.position.set(x - 1.5 * way, Math.max(y, host.heightAt(x, crestAt(slot, x))) + 3.2, crestAt(slot, x) - 3);
        camera.fov = view === 'beside' ? 42 : 46;
        camera.lookAt(x, y + 0.6, z);
      } else if (view === 'far' || view === 'past') {
        // At the wave's face 50 m along from the white: `far` looks back at the wall, `past` on along the open face with the wall behind the camera.
        const x = front + 50 * way, crest = crestAt(slot, front), z = crest + 7;
        camera.position.set(x, Math.max(1, host.heightAt(x, z) + 2.2), z);
        camera.fov = 60;
        camera.lookAt(view === 'far' ? front + 4 * way : x + 20 * way, 0.9, crest + 1);
      } else if (view === 'top') {
        camera.position.set(front + 8 * way, 45, crestAt(slot, front));
        camera.up.set(0, 0, -1);
        camera.lookAt(front + 8 * way, 0, crestAt(slot, front));
      } else if (view === 'above') {
        camera.position.set(front + 6 * way, 14, crestAt(slot, front) + 16);
        camera.lookAt(front + 5 * way, 0, crestAt(slot, front) + 1);
      } else {
        // On the sand, the wave drawn near as a long lens does.
        camera.position.set(front + 14 * way, 2.4, 12);
        camera.lookAt(front + 5 * way, 0.8, crestAt(slot, front));
        camera.fov = (2 * Math.atan(9 / Math.hypot(14, 12 - crestAt(slot, front))) * 180) / Math.PI;
      }
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      return Number.isFinite(camera.position.z);
    };
    const lanes = new Float32Array(STEEP_FLOATS);
    const sheet = document.createElement('canvas'), ctx = sheet.getContext('2d')!;
    /** One view as it is now, without the steep face and with it, side by side at (0, y) of the sheet. */
    const pair = (y: number, w?: ReturnType<typeof wave>, seen = true) => {
      const held = w && surfer && seen ? hold(w) : undefined, { group } = drawn.surfer, board = drawn.board, at = board.position.clone(), way = board.quaternion.clone();
      if (held) {
        const { from, to, turn } = held;
        group.quaternion.copy(turn);
        group.position.copy(to).sub(from.clone().applyQuaternion(turn));
        board.position.sub(from).applyQuaternion(turn).add(to);
        board.quaternion.premultiply(turn);
      }
      const shown = [group.visible, board.visible];
      if (!seen) group.visible = board.visible = false;
      if (!only) {
        strip?.clear();
        game.renderView(camera);
        ctx.drawImage(hooks.canvas, 0, y);
      }
      if (held) { group.quaternion.identity(); group.position.set(0, 0, 0); board.position.copy(at); board.quaternion.copy(way); }
      if (strip) {
        sim.writeSteep(lanes);
        strip.update((into) => into.set(lanes), true);
      }
      game.renderView(camera);
      ctx.drawImage(hooks.canvas, only ? 0 : WIDTH, y);
      [group.visible, board.visible] = shown;
    };
    const label = (x: number, y: number, text: string) => {
      ctx.font = 'bold 15px system-ui';
      ctx.fillStyle = 'rgba(5,24,34,0.7)';
      ctx.fillRect(x + 10, y + 10, ctx.measureText(text).width + 22, 28);
      ctx.fillStyle = 'white';
      ctx.fillText(text, x + 21, y + 29);
    };
    sheet.width = only ? WIDTH : 2 * WIDTH;
    const send = async (file: string) => {
      const blob = await new Promise<Blob | null>((resolve) => sheet.toBlob(resolve, 'image/jpeg', 0.94));
      if (blob) await post(`/upload?name=${file}.jpg`, blob);
      return blob;
    };
    if (params.get('steepFilm') === 'sand') {
      const sand = (hooks.mode as unknown as { seabed: { mesh: Mesh } }).seabed.mesh, counts = new OffscreenCanvas(2 * WIDTH, HEIGHT).getContext('2d', { willReadFrequently: true })!;
      sand.material = new MeshBasicMaterial({ color: 0xff00ff, toneMapped: false, fog: false });
      sheet.height = HEIGHT;
      let sent = 0, near = 0;
      const crop = document.createElement('canvas'), enlarged = crop.getContext('2d')!;
      for (const [from, until] of (params.get('filmAt') ?? '100-103').split(',').map((stretch) => stretch.split('-').map(Number))) for (let time = from; time <= until + 1e-6; time += 1 / FPS) {
        await to(time);
        hooks.render(1 / FPS, camera);
        for (const { id, slot, front } of steep.read()) {
          if (slot < 0 || !steep.map.laneAt(slot, front, lane) || lane.g < 0.05) continue;
          followed = id;
          afloat = Number.NaN;
          const w = wave();
          if (w) for (const view of views) {
            if (!stand(view, w)) continue;
            pair(0, w, false);
            counts.drawImage(sheet, 0, 0);
            const { data } = counts.getImageData(0, 0, 2 * WIDTH, HEIGHT), loud = (k: number) => Math.min(data[k], data[k + 2]) - data[k + 1], seen = [0, 0, 0, 0], box = [WIDTH, HEIGHT, 0, 0];
            for (let y = 0; y < HEIGHT; y += 1) for (let x = 0; x < WIDTH; x += 1) {
              const k = 4 * (y * 2 * WIDTH + x), off = loud(k), on = loud(k + 4 * WIDTH);
              if (off > 40) seen[0] += 1;
              if (on <= 40) continue;
              seen[1] += 1;
              // Without the steep face there is water within a pixel of it.
              if (off > 40 || (x > 0 && loud(k - 4) > 40) || (x < WIDTH - 1 && loud(k + 4) > 40) || (y > 0 && loud(k - 8 * WIDTH) > 40) || (y < HEIGHT - 1 && loud(k + 8 * WIDTH) > 40)) continue;
              seen[2] += 1;
              if (on > 150) seen[3] += 1;
              box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
            }
            await log({ sand: seen, time: Number(solver.time.toFixed(3)), wave: id, view, front: Number(front.toFixed(1)), share: Number(w.share.toFixed(2)), ...(seen[2] ? { box } : {}) });
            // A few pixels alone: what stands round them, without the steep face on the left and with it on the right, eight times as large.
            if (seen[2] > 0 && seen[2] <= 30 && near < 12) {
              near += 1;
              crop.width = 1284; crop.height = 480;
              enlarged.imageSmoothingEnabled = false;
              const cx = Math.min(WIDTH - 80, Math.max(0, box[0] - 40)), cy = Math.min(HEIGHT - 60, Math.max(0, box[1] - 30));
              enlarged.drawImage(sheet, cx, cy, 80, 60, 0, 0, 640, 480);
              enlarged.drawImage(sheet, WIDTH + cx, cy, 80, 60, 644, 0, 640, 480);
              const blob = await new Promise<Blob | null>((resolve) => crop.toBlob(resolve, 'image/png'));
              if (blob) await post(`/upload?name=${name}-near-${solver.time.toFixed(2)}-${id}-${view}.png`, blob);
            }
            if ((seen[2] > 30 && sent < 40 && (sent += 1)) || params.get('filmKeep') === solver.time.toFixed(1)) await send(`${name}-sand-${solver.time.toFixed(2)}-${id}-${view}`);
          }
        }
        await breathe();
      }
      await log({ finished: true, name });
      return;
    }
    if (params.get('steepFilm') === 'price') {
      const gl = (hooks.canvas.getContext('webgl2') ?? undefined) as WebGL2RenderingContext | undefined, pixel = new Uint8Array(4), told = steep as unknown as { update(...rest: unknown[]): void }, { update } = told;
      let follower = 0, followed60 = 0;
      // The wall without the line: another follower of the same sea, asked second in every other step.
      const { reefFrom, reefFade, tip, end } = CANYON_TERRACE, way = end < tip ? -1 : 1;
      const plain = params.get('filmPrice') === 'line' ? new SteepFaceTracker(way, { from: reefFrom + 15 * way, reef: reefFrom - reefFade * way, to: end + 10 * way }) : undefined;
      if (plain) plain.halfPace = steep.halfPace;
      let plainly = 0, apart = 0;
      told.update = function (...rest: unknown[]) {
        const theirs = (): void => { if (!plain) return; const t = performance.now(); update.apply(plain, rest); plainly += performance.now() - t; };
        if (followed60 % 2) theirs();
        const t = performance.now(); update.apply(steep, rest); follower += performance.now() - t;
        if (!(followed60 % 2)) theirs();
        followed60 += 1;
      };
      const draw = (on: boolean): number => {
        if (!on && plain) { (sim as { steep?: SteepFaceTracker }).steep = plain; sim.writeSteep(lanes); (sim as { steep?: SteepFaceTracker }).steep = steep; strip?.update((into) => into.set(lanes), true); camera.position.z += apart; camera.updateMatrixWorld(); } else if (on) { sim.writeSteep(lanes); strip?.update((into) => into.set(lanes), true); } else strip?.clear();
        const t = performance.now();
        for (let n = 0; n < 8; n += 1) game.renderView(camera);
        gl?.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        const took = (performance.now() - t) / 8;
        if (!on && plain) { camera.position.z -= apart; camera.updateMatrixWorld(); }
        return took;
      };
      const of = (list: number[], share: number) => Number(list.sort((p, q) => p - q)[Math.floor(share * (list.length - 1))].toFixed(3));
      if (params.get('filmPrice') === 'turns') {
        const { renderer } = hooks as unknown as { renderer: WebGLRenderer }, [from, until] = (params.get('filmAt') ?? '0,60').split(',').map(Number);
        game.water.setBeachShoreline('surf');
        await wallTurns({ renderer, water: game.water, draw: (eye) => game.renderView(eye), log, upload: (file, picture) => post(`/upload?name=${file}`, picture), heightAt: (x, z) => host.heightAt(x, z),
          next: async (time) => { await to(time); hooks.render(1 / FPS, camera); return solver.time; } }, WIDTH / HEIGHT, name, from, until, Number(params.get('filmRounds') ?? 4));
        await log({ finished: true, name });
        return;
      }
      for (const time of (params.get('filmAt') ?? '34').split(',').map(Number)) {
        await to(time - 1);
        follower = followed60 = plainly = 0;
        await to(time);
        const own = Number((follower / Math.max(1, followed60)).toFixed(3)), without = Number((plainly / Math.max(1, followed60)).toFixed(3));
        hooks.render(1 / FPS, camera);
        if (nears.length) nearest(nears[0]);
        const w = wave();
        if (!w) { await log({ time, none: true }); continue; }
        for (const view of views) {
          if (!stand(view, w)) continue;
          // The eye stands to either wall as the view says: the one without the line is further in.
          const there = ({ map }: SteepFaceTracker): number => { for (let slot = 0; slot < 3; slot += 1) if (map.count(slot) > 0 && map.laneAt(slot, w.front - way * 4, lane) && Math.abs(lane.zc + lane.d - w.crest) < 8) return lane.zc + lane.d; return Number.NaN; };
          apart = plain ? there(plain) - there(steep) || 0 : 0;
          draw(true); draw(false);
          if (params.get('filmPrice') === 'same') {
            const { renderer } = hooks as unknown as { renderer: WebGLRenderer };
            // The ride's own water, see-through at its edge: with nobody in the water the page has it solid.
            game.water.setBeachShoreline('surf');
            draw(true);
            await sameWall({ renderer, water: game.water, draw: (eye) => game.renderView(eye), log, upload: (file, picture) => post(`/upload?name=${file}`, picture) }, { [view]: camera }, `${name}-${solver.time.toFixed(2)}`, Number(params.get('filmKeep') ?? Infinity), { time: Number(solver.time.toFixed(2)) });
            continue;
          }
          if (params.get('filmPrice') === 'made') {
            const { renderer } = hooks as unknown as { renderer: WebGLRenderer };
            game.water.setBeachShoreline('surf');
            strip?.clear();
            await makeAnew({ renderer, water: game.water, draw: (eye) => game.renderView(eye), log }, camera, Number(params.get('filmRounds') ?? 7));
            continue;
          }
          if (params.get('filmPrice') === 'parts' && strip) {
            const { renderer } = hooks as unknown as { renderer: WebGLRenderer };
            let scene: Object3D = strip.mesh;
            while (scene.parent) scene = scene.parent;
            await priceParts({ renderer, scene, camera, water: game.water as unknown as PartsPage['water'], strip, lanes, live: hooks.mode.liveFoam as unknown as PartsPage['live'], draw: () => game.renderView(camera),
              keep: params.get('filmKeep') ? async (form, canvas) => { const blob = await new Promise<Blob | null>((resolve) => { canvas.toBlob(resolve, 'image/jpeg', 0.9); }); if (blob) await post(`/upload?name=${name}-${view}-${form}.jpg`, blob); } : undefined },
              (params.get('filmForms') ?? PARTS.join()).split(','), Number(params.get('filmRounds') ?? 40), log, { time: Number(solver.time.toFixed(2)), view, follower: own, walls: steep.read().filter((e) => e.slot >= 0).length });
            continue;
          }
          const off: number[] = [], on: number[] = [], more: number[] = [];
          for (let n = 0; n < Number(params.get('filmRounds') ?? 40); n += 1) {
            const first = n % 2 === 0, p = draw(first), q = draw(!first);
            on.push(first ? p : q); off.push(first ? q : p); more.push(first ? p - q : q - p);
            if (n % 10 === 9) await breathe();
          }
          await log({ price: { more: of(more, 0.5), from: of(more, 0.25), to: of(more, 0.75) }, off: of(off, 0.5), on: of(on, 0.5), follower: own, ...(plain ? { plain: without, apart: Number(apart.toFixed(2)), strips: [steep, plain].map(({ map }) => [0, 1, 2].filter((slot) => map.count(slot) > 0).length) } : {}), time: Number(solver.time.toFixed(2)), view, wave: followed, share: Number(w.share.toFixed(2)), walls: steep.read().filter((e) => e.slot >= 0).length });
        }
      }
      await log({ finished: true, name });
      return;
    }
    if (!film) {
      sheet.height = HEIGHT;
      for (const time of (params.get('filmAt') ?? '34').split(',').map(Number)) {
        await to(time);
        for (const place of nears.length ? nears : [Number.NaN]) {
          if (Number.isFinite(place)) nearest(place);
          const w = wave();
          await log({ time: solver.time, wave: followed, ...w, waves: steep.read() });
          camera.position.set(w?.front ?? 0, 6, (w?.crest ?? -100) + 30);
          camera.updateMatrixWorld();
          hooks.render(1 / FPS, camera);
          if (!w) continue;
          for (const view of views) {
            if (!stand(view, w)) continue;
            pair(0, w, view !== 'rider');
            if (only) { /* The sheet made of them has the words. */ } else if (view === 'swimmer') { label(0, 0, 'today'); label(WIDTH, 0, 'with the steep part'); } else {
            label(0, 0, `${view}, off, ${solver.time.toFixed(2)} s`);
            label(WIDTH, 0, `${view}, on, share ${w.share.toFixed(2)}, ${w.height.toFixed(2)} m`);
            }
            await send(`${name}-${solver.time.toFixed(1)}${nears.length > 1 ? `-x${place}` : ''}-${view}`);
            await breathe();
          }
        }
      }
      await log({ finished: true, name });
      // For a look by hand at the last moment, from the console.
      Object.assign(window, { steepFilm: { pair, stand, wave, camera, strip, sim, sheet, send, to, label, game } });
      return;
    }
    const from = Number(params.get('filmFrom') ?? 30), until = Number(params.get('filmTo') ?? 36), stills = (params.get('filmStills') ?? '').split(',').filter(Boolean).map(Number);
    sheet.height = views.length * HEIGHT;
    const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: sheet.width, height: sheet.height }, fastStart: 'in-memory' });
    const encoder = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: (error) => void log(`encoder error ${error.message}`) });
    encoder.configure({ codec: 'avc1.640033', width: sheet.width, height: sheet.height, bitrate: 14_000_000, framerate: FPS });
    await to(from - 1);
    // A second of drawing first, so what the picture grows by itself (its foam's age) has begun.
    for (let k = 0; k < Math.round((until - from + 1) * FPS); k += 1) {
      if (k > 0) hooks.mode.advance(2);
      const w = wave(), frame = k - FPS, eyes: number[][] = [];
      /** The camera of the view in that row: this film's own, or the one given for this picture. */
      const look = (row: number): boolean => {
        const eye = given?.[frame]?.[row];
        if (!eye) return !given && w ? stand(views[row], w) : false;
        camera.position.fromArray(eye);
        camera.quaternion.fromArray(eye, 3);
        camera.fov = eye[7];
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        return true;
      };
      // The live foam moves in this drawing, and finest round the eye: from the first view then.
      if (!(warm > 0 && (look(0) || (frame < 0 && w && stand(views[0], w))))) {
        camera.position.set(w?.front ?? 0, 6, (w?.crest ?? -100) + 30);
        camera.updateMatrixWorld();
      }
      if (!surfer || warm > 0 || k < FPS) hooks.render(1 / FPS, camera);
      if (frame < 0) { await breathe(); continue; }
      views.forEach((view, row) => {
        if (!look(row)) return;
        if (own === 'log') eyes.push([...camera.position.toArray(), ...camera.quaternion.toArray(), camera.fov].map((v) => Number(Number(v).toFixed(5))));
        pair(row * HEIGHT, w, view !== 'rider' && w !== undefined);
      });
      if (!only) views.forEach((view, row) => {
        if (view === 'swimmer') return;
        label(0, row * HEIGHT, `${view}: without the steep face, ${solver.time.toFixed(2)} s`);
        label(WIDTH, row * HEIGHT, `with it, share ${(w?.share ?? 0).toFixed(2)}`);
      });
      const picture = new VideoFrame(sheet, { timestamp: Math.round((frame * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      encoder.encode(picture, { keyFrame: frame % FPS === 0 });
      picture.close();
      if (stills.includes(frame)) await send(`${name}-frame-${frame}`);
      await log({ frame, time: solver.time, ...w, ...(w ? tracks(w) : {}), ...(eyes.length ? { eyes } : {}), ...(w && surfer && frame % 15 === 0 ? { steepest: steepest(w.slot, w.front + surfer * w.way) } : {}) });
      while (encoder.encodeQueueSize > 4) await breathe();
      await breathe();
    }
    await encoder.flush();
    muxer.finalize();
    await post(`/upload?name=${name}.mp4`, muxer.target.buffer);
    await log({ finished: true, name });
  } catch (error) {
    await log({ failed: String(error), stack: (error as Error)?.stack });
  }
}
