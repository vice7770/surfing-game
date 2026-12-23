/**
 * The page behind `make-film.mjs`: the film of three. Left the clip's surfer as a stick figure (`pose-stick.ts`), in the middle the game's
 * surfer with `?bodyMoves=clips`, right as the game draws them today; all three at the same moment, seen from the clip's side and at one
 * size, by a lens that goes with the surfer and doesn't turn with the board. `window.film(scenes)` returns an mp4.
 */
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { AmbientLight, Color, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Vector3, WebGLRenderer } from 'three';
import { buildBoardShape } from '../../../../../src/physics/boardShape';
import { createBoardMesh } from '../../../../../src/scene/BoardMesh';
import { SkinnedSurfer } from '../../../../../src/scene/character/SkinnedSurfer';
import { RiderMotion } from '../../../../../src/scene/rig/riderMotion';
import { createRiderVisualState } from '../../../../../src/scene/rig/riderVisualState';
import { between, play, setRise, setSwitches } from './play';
import { body as poseBody, I, LAYOUT, qexp, qinv, qmul, qnorm, seen, toCamera, turn, type Q, type V } from './pose-body';
import { stickFigure } from './pose-stick';

interface SceneSpec { title: string; wait?: string; clip: { fit: string; from: number; to: number; start: number }; ride: { rides: string; script: string; wave: number; start: number } }

const FPS = 60;
const W = 1280, H = 720;
const PANEL = { width: 424, height: 536, top: 66, gap: 4 };
/** Pixels a metre at the surfer, the same in all three; the lens looks at this height over the board's centre of mass, m. */
const SCALE = 200, LOOK = 0.65;
const INK = '#12313d', GROUND = '#c9d3d8', WATER = '#5f8f9c';
/** The game's patch of sea as its lights and tone mapping show it: the stick figure's water is painted this flat. */
const WATER_SEEN = '#86bbc9';
const TITLE_TIME = 1.5;
/** The speeds each scene plays at, in turn. */
const PASSES = [1, 1, 0.25];
const UP: V = [0, 1, 0];

const data = globalThis as any;
const rideOf = (s: SceneSpec) => data.RIDES[s.ride.rides].rides.find((r: any) => r.script === s.ride.script && r.wave === s.ride.wave);

/** The clip's pose at `t`: between the two fitted pictures about it, numbers straight and turns the short way. */
function poseAt(fit: any, t: number): Float64Array {
  const times: number[] = fit.pics.map((p: any) => p.t);
  let i = 0;
  while (i < times.length - 2 && times[i + 1] <= t) i += 1;
  const s = Math.max(0, Math.min(1, (t - times[i]) / (times[i + 1] - times[i])));
  const a: number[] = fit.xs[i], b: number[] = fit.xs[i + 1];
  const x = new Float64Array(a);
  for (const e of LAYOUT) {
    const k = I[e.name];
    if (!e.quat) { x[k] = a[k] + (b[k] - a[k]) * s; continue; }
    const way = a[k] * b[k] + a[k + 1] * b[k + 1] + a[k + 2] * b[k + 2] + a[k + 3] * b[k + 3] < 0 ? -1 : 1;
    x.set(qnorm([0, 1, 2, 3].map((j) => a[k + j] + (way * b[k + j] - a[k + j]) * s) as Q), k);
  }
  return x;
}

/** The clip's lens at `t`: where the middle of the picture falls, and canvas pixels a source pixel. */
function clipView(fit: any, t: number) {
  const x = poseAt(fit, t), cam = toCamera(x), middle: V = [0, LOOK, 0];
  const persp = Math.max(0.2, 1 - x[I.close] * turn(cam, middle)[2]);
  const k = (SCALE * persp) / Math.exp(x[I.scale]);
  const [mx, my] = seen(x, cam, middle);
  return { x, cam, k, mx, my };
}

/** Pixels all three lenses move sideways for a whole scene, so that the clip's surfer is never cut off at a panel's side. */
function aside(scene: SceneSpec, fit: any): number {
  let low = 0, high = 0;
  for (let t = scene.clip.from; t <= scene.clip.to; t += 0.05) {
    const { x, cam, k, mx } = clipView(fit, t);
    const { p } = poseBody(x);
    for (const name of ['head', 'fingersF', 'fingersR', 'toesF', 'toesR', 'elbowF', 'elbowR', 'kneeF', 'kneeR']) {
      const at = (seen(x, cam, p[name])[0] - mx) * k;
      low = Math.min(low, at);
      high = Math.max(high, at);
    }
  }
  const room = PANEL.width / 2 - 20;
  return Math.max(0, high - room) - Math.max(0, -low - room);
}

/** The clip's surfer at `t`, on a round piece of water, at the game panels' scale. */
function drawStick(ink: CanvasRenderingContext2D, fit: any, t: number, shift: number): void {
  const { x, cam, k, mx, my } = clipView(fit, t);
  const view = { k, ox: mx - (PANEL.width / 2 - shift) / k, oy: my - PANEL.height / 2 / k };
  ink.fillStyle = GROUND;
  ink.fillRect(0, 0, PANEL.width, PANEL.height);
  ink.beginPath();
  for (let i = 0; i <= 60; i += 1) {
    const a = (i / 60) * 2 * Math.PI;
    const p = seen(x, cam, [2.4 * Math.cos(a), -0.08, 2.4 * Math.sin(a)]);
    const at: [number, number] = [(p[0] - view.ox) * k, (p[1] - view.oy) * k];
    if (i) ink.lineTo(...at); else ink.moveTo(...at);
  }
  ink.fillStyle = WATER_SEEN;
  ink.fill();
  stickFigure(ink, x, view, 1.15);
}

/** The game's surfer on one recorded ride. The ride is played on from its start as time is asked for, so `t` only goes forward. */
class Stage {
  private readonly scene = new Scene();
  private readonly sun = new DirectionalLight('#fff4e4', 2.6);
  private readonly board = createBoardMesh(buildBoardShape());
  private readonly patch = new Mesh(new PlaneGeometry(5, 5, 10, 10).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: WATER, roughness: 0.75, transparent: true, opacity: 0.8 }));
  private readonly motion = new RiderMotion();
  private readonly state = createRiderVisualState();
  private at: number;

  constructor(private readonly renderer: WebGLRenderer, private readonly camera: PerspectiveCamera, private readonly surfer: SkinnedSurfer,
    private readonly ride: any, search: string, private readonly body: string | undefined, private readonly lens: Quaternion, private readonly far: number) {
    const { scene, sun, patch } = this;
    this.at = ride.frames[0].t - ride.stand;
    scene.background = new Color(GROUND);
    patch.visible = false;
    patch.frustumCulled = false;
    scene.add(sun, sun.target, new HemisphereLight('#eef4f8', '#8fa5ac', 3.2), new AmbientLight('#ffffff', 1.2), surfer.group, this.board, patch);
    setRise(this.state, search);
  }

  draw(t: number, tick: number): HTMLCanvasElement {
    const { ride, state, camera, sun, patch, board } = this;
    setSwitches(this.body);
    let f = between(ride.frames, this.at + ride.stand);
    const last = ride.frames.at(-1).t - ride.stand;
    while (this.at < Math.min(t, last) - 1e-6) {
      this.at = Math.min(t, last, this.at + (t - this.at > 0.1 ? 1 / 60 : tick));
      f = between(ride.frames, this.at + ride.stand);
      play(state, this.motion, f);
      this.surfer.update(state, camera.position);
    }
    if (f.sea) {
      const place = patch.geometry.getAttribute('position');
      for (let i = 0; i < 121; i += 1) place.setXYZ(i, f.seaAt[0] + ((i % 11) - 5) * 0.5, f.sea[i], f.seaAt[2] + (Math.floor(i / 11) - 5) * 0.5);
      place.needsUpdate = true;
      patch.geometry.computeVertexNormals();
      patch.visible = true;
    }
    board.position.fromArray(f.board, 0);
    board.quaternion.fromArray(f.board, 3);
    const middle = board.position.clone().add(new Vector3(0, LOOK, 0));
    camera.quaternion.copy(this.lens);
    camera.position.copy(middle).add(new Vector3(0, 0, this.far).applyQuaternion(this.lens));
    sun.position.copy(middle).add(new Vector3(0, 0, 4).applyQuaternion(this.lens)).add(new Vector3(2, 6, 1));
    sun.target.position.copy(middle);
    sun.target.updateMatrixWorld();
    this.renderer.render(this.scene, camera);
    return this.renderer.domElement;
  }
}

/** The clip's lens at its start, carried into the ride: the same side and height against the board as it then lies. */
function lensFor(scene: SceneSpec, fit: any, ride: any): { lens: Quaternion; far: number } {
  const x = poseAt(fit, scene.clip.start);
  const board = between(ride.frames, scene.ride.start + ride.stand).board;
  const nose = new Vector3(0, 0, 1).applyQuaternion(new Quaternion().fromArray(board, 3));
  const lens = new Quaternion(...qmul(qexp([UP[0], Math.atan2(nose.x, nose.z), UP[2]]), qinv(toCamera(x))));
  return { lens, far: Math.max(6, x[I.close] > 0.02 ? 1 / x[I.close] : 40) };
}

/** What the player holds, in words. */
function words(input: any): string {
  const held = [input.crouch ? 'L2 held' : '', input.compress ? 'R2 held' : '', input.snap ? 'Snap held' : '', input.steer ? `stick ${input.steer > 0 ? 'left' : 'right'}` : ''].filter(Boolean);
  return held.join(', ') || 'nothing held';
}

function write(ink: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, align: CanvasTextAlign = 'left', weight = 650, colour = INK): void {
  ink.font = `${weight} ${size}px system-ui, sans-serif`;
  ink.fillStyle = colour;
  ink.textAlign = align;
  ink.fillText(text, x, y);
}

/** Under the panels: what is held now, in words, and two thin lanes over the scene's time with the playhead. */
function timeBar(ink: CanvasRenderingContext2D, scene: SceneSpec, ride: any, t: number, speed: number): void {
  const offset = scene.ride.start - scene.clip.start;
  const top = PANEL.top + PANEL.height;
  const inputAt = (c: number) => between(ride.frames, c + offset + ride.stand).input;
  write(ink, words(inputAt(t)), 20, top + 44, 34);
  write(ink, speed === 1 ? 'full speed' : 'quarter speed', W - 20, top + 44, 34, 'right', 650, speed === 1 ? INK : '#b03a20');
  const left = 110, wide = W - left - 20;
  const xOf = (c: number) => left + ((c - scene.clip.from) / (scene.clip.to - scene.clip.from)) * wide;
  const lanes: [string, (i: any) => boolean, string][] = [['R2', (i) => !!i.compress, '#d2452d'], ['stick', (i) => !!i.steer, '#2f66c4']];
  if (ride.frames.some((f: any) => f.input.crouch)) lanes.unshift(['L2', (i) => !!i.crouch, '#7a5ab5']);
  lanes.forEach(([name, held, colour], n) => {
    const y = top + 62 + n * 24;
    write(ink, name, left - 12, y + 14, 22, 'right');
    ink.fillStyle = '#dbe2e5';
    ink.fillRect(left, y, wide, 14);
    ink.fillStyle = colour;
    const bits = 240;
    for (let i = 0; i < bits; i += 1) {
      const c = scene.clip.from + ((i + 0.5) / bits) * (scene.clip.to - scene.clip.from);
      if (held(inputAt(c))) ink.fillRect(left + (i / bits) * wide, y, wide / bits + 0.5, 14);
    }
  });
  ink.fillStyle = INK;
  ink.fillRect(xOf(t) - 2, top + 56, 4, lanes.length * 24 + 8);
}

data.film = async (scenes: SceneSpec[], bitrate = 7_000_000): Promise<string> => {
  const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H }, fastStart: 'in-memory' });
  let failed = '';
  const encoder = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => { failed = e.message; } });
  encoder.configure({ codec: 'avc1.640028', width: W, height: H, bitrate, framerate: FPS });
  const sheet = document.createElement('canvas');
  sheet.width = W;
  sheet.height = H;
  const ink = sheet.getContext('2d')!;
  let written = 0;
  const push = async () => {
    const frame = new VideoFrame(sheet, { timestamp: Math.round((written * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
    encoder.encode(frame, { keyFrame: written % FPS === 0 });
    frame.close();
    written += 1;
    while (encoder.encodeQueueSize > 8) await new Promise((r) => setTimeout(r, 0));
    if (failed) throw new Error(failed);
  };

  // Two drawings of the game's surfer, new and today, each with its own renderer and model, kept for the whole film.
  const rows = await Promise.all(['clips', undefined].map(async (body) => {
    const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.toneMapping = NeutralToneMapping;
    renderer.setPixelRatio(1);
    renderer.setSize(PANEL.width, PANEL.height, false);
    const surfer = await SkinnedSurfer.load(data.MODEL);
    surfer.lodDistance = 1e9;
    return { body, renderer, surfer, camera: new PerspectiveCamera(20, PANEL.width / PANEL.height, 0.5, 200) };
  }));

  const times: { title: string; from: number; passes: number[]; to: number }[] = [];
  for (const scene of scenes) {
    const fit = data.FITS[scene.clip.fit], ride = rideOf(scene), offset = scene.ride.start - scene.clip.start;
    const { lens, far } = lensFor(scene, fit, ride);
    const shift = aside(scene, fit);
    const passes: number[] = [];
    const from = written / FPS;
    ink.fillStyle = INK;
    ink.fillRect(0, 0, W, H);
    write(ink, scene.title, W / 2, H / 2 + 20, 60, 'center', 650, '#ffffff');
    for (let n = 0; n < TITLE_TIME * FPS; n += 1) await push();
    for (const speed of PASSES) {
      passes.push(written / FPS);
      const stages = rows.map(({ body, renderer, surfer, camera }) => {
        camera.fov = (2 * Math.atan(PANEL.height / 2 / (SCALE * far)) * 180) / Math.PI;
        camera.setViewOffset(PANEL.width, PANEL.height, shift, 0, PANEL.width, PANEL.height);
        return new Stage(renderer, camera, surfer, ride, data.RIDES[scene.ride.rides].search, body, lens, far);
      });
      const count = Math.round(((scene.clip.to - scene.clip.from) / speed) * FPS);
      for (let n = 0; n <= count; n += 1) {
        const t = Math.min(scene.clip.to, scene.clip.from + (n * speed) / FPS);
        ink.fillStyle = '#eef2f3';
        ink.fillRect(0, 0, W, H);
        const place = (i: number) => i * (PANEL.width + PANEL.gap);
        ink.save();
        ink.translate(0, PANEL.top);
        ink.beginPath();
        ink.rect(0, 0, PANEL.width, PANEL.height);
        ink.clip();
        drawStick(ink, fit, t, shift);
        ink.restore();
        stages.forEach((stage, i) => ink.drawImage(stage.draw(t + offset, Math.min(1 / 60, speed / FPS)), place(i + 1), PANEL.top));
        ['From your video', 'New', 'Today'].forEach((name, i) => write(ink, name, place(i) + PANEL.width / 2, 46, 40, 'center'));
        if (fit.mirrored) write(ink, 'mirrored to match your surfer', 12, PANEL.top + PANEL.height - 14, 25, 'left', 500);
        timeBar(ink, scene, ride, t, speed);
        await push();
      }
    }
    times.push({ title: scene.title, from, passes, to: written / FPS });
  }
  data.TIMES = times;
  await encoder.flush();
  muxer.finalize();
  const bytes = new Uint8Array(muxer.target.buffer);
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `data:video/mp4;base64,${btoa(text)}`;
};
data.ready = true;
