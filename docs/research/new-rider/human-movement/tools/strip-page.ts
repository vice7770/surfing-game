/**
 * The page that draws strips and films: the game's own skinned surfer and board, posed from a recorded ride (`record-rides.ts`) as the
 * page poses them, on a plain ground. Bundled into one file with the ride and the model inside (`make-strips.mjs`), so it needs no server.
 * `window.strip(spec)` draws one row of moments and returns a picture; with `rows`, one row for each, each with its own `body` (`'clips'`
 * for `?bodyMoves=clips`) and name: the same ride at the same moments. `window.film(film)` the same side by side, moving, as an mp4.
 */
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { AmbientLight, Color, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Vector3, WebGLRenderer } from 'three';
import { buildBoardShape } from '../../../../../src/physics/boardShape';
import { createBoardMesh } from '../../../../../src/scene/BoardMesh';
import { SkinnedSurfer } from '../../../../../src/scene/character/SkinnedSurfer';
import { RiderMotion } from '../../../../../src/scene/rig/riderMotion';
import { createRiderVisualState } from '../../../../../src/scene/rig/riderVisualState';
import { between, play, setRise, setSwitches } from './play';

interface View { script: string; wave: number; width: number; height: number; distance: number; side: number; look?: number; fov?: number; body?: string; rows?: { name: string; body?: string }[] }
/** `from` and `step` s after the stand, or `times`; `side`: the camera's bearing off the board's nose at the first moment, degrees (90 its left). */
interface Spec extends View { times?: number[]; from: number; step: number; count: number }
/** `speed` 1 or slower; `title` under the pictures. */
interface Part extends View { from: number; to: number; speed?: number; title: string }
interface Film { width: number; height: number; parts: Part[]; bitrate?: number }
const data = (globalThis as any).RIDES;
const FPS = 30;
const INK = '#12313d';
const UP = new Vector3(0, 1, 0);

/** One surfer on one recorded ride in one picture. The ride is played at 60 steps a second whatever is drawn, finer for slow motion. */
class Stage {
  private readonly renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  private readonly scene = new Scene();
  private readonly sun = new DirectionalLight('#fff4e4', 2.6);
  private readonly board = createBoardMesh(buildBoardShape());
  private readonly camera: PerspectiveCamera;
  private readonly motion = new RiderMotion();
  private readonly state = createRiderVisualState();
  // The sea about the board as the ride had it (5 m across), a plain matt surface.
  private readonly patch = new Mesh(new PlaneGeometry(5, 5, 10, 10).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: '#5f8f9c', roughness: 0.75, transparent: true, opacity: 0.85 }));
  private readonly ride: any;
  private at: number;
  private bearing?: Vector3;

  private constructor(private readonly view: View, private readonly surfer: SkinnedSurfer, private readonly tick: number) {
    const { renderer, scene, sun, patch } = this;
    this.ride = data.rides.find((r: any) => r.script === view.script && r.wave === view.wave);
    this.at = this.ride.frames[0].t - this.ride.stand;
    renderer.toneMapping = NeutralToneMapping;
    renderer.setPixelRatio(1);
    renderer.setSize(view.width, view.height, false);
    scene.background = new Color('#c9d3d8');
    surfer.lodDistance = 1e9;
    patch.visible = false;
    patch.frustumCulled = false;
    scene.add(sun, sun.target, new HemisphereLight('#eef4f8', '#8fa5ac', 3.2), new AmbientLight('#ffffff', 1.2), surfer.group, this.board, patch);
    this.camera = new PerspectiveCamera(view.fov ?? 24, view.width / view.height, 0.05, 100);
    setRise(this.state, data.search);
  }

  static async make(view: View, tick = 1 / 60): Promise<Stage> {
    return new Stage(view, await SkinnedSurfer.load((globalThis as any).MODEL), tick);
  }

  /** Plays the ride on to `t` s after the stand and draws it. */
  draw(t: number): HTMLCanvasElement {
    const { ride, state, camera, sun, patch, board } = this;
    setSwitches(this.view.body);
    let f = between(ride.frames, this.at + ride.stand);
    const last = ride.frames.at(-1).t - ride.stand;
    // Up to the picture's first moment at the ride's own steps.
    while (this.at < Math.min(t, last) - 1e-6) {
      this.at = Math.min(t, last, this.at + (t - this.at > 0.1 ? 1 / 60 : this.tick));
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
    const at = board.position.fromArray(f.board, 0);
    board.quaternion.fromArray(f.board, 3);
    this.bearing ??= new Vector3(0, 0, 1).applyQuaternion(board.quaternion).setY(0).normalize().applyAxisAngle(UP, (this.view.side * Math.PI) / 180);
    const middle = at.clone().add(new Vector3(0, this.view.look ?? 0.8, 0));
    camera.position.copy(middle).addScaledVector(this.bearing, this.view.distance).add(new Vector3(0, this.view.distance * 0.12, 0));
    camera.lookAt(middle);
    sun.position.copy(middle).addScaledVector(this.bearing, 4).add(new Vector3(2, 6, 1));
    sun.target.position.copy(middle);
    sun.target.updateMatrixWorld();
    this.renderer.render(this.scene, camera);
    return this.renderer.domElement;
  }

  /** What the player holds at `t`, in words. */
  held(t: number): string {
    const { input } = between(this.ride.frames, t + this.ride.stand);
    const stick = input.steer ? `stick ${input.steer > 0 ? 'left' : 'right'}` : '';
    return [input.crouch ? 'L2' : '', input.compress ? 'R2' : '', input.snap ? 'Snap' : '', stick].filter(Boolean).join(' + ') || 'nothing held';
  }

  dispose(): void {
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

const rowsOf = (view: View) => view.rows ?? [{ name: '', body: view.body }];
function write(ink: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, weight = 500): void {
  ink.font = `${weight} ${size}px system-ui, sans-serif`;
  ink.fillStyle = INK;
  ink.fillText(text, x, y);
}

(globalThis as any).strip = async (spec: Spec): Promise<string> => {
  const rows = rowsOf(spec);
  const sheet = document.createElement('canvas');
  sheet.width = spec.width * spec.count;
  sheet.height = spec.height * rows.length;
  const ink = sheet.getContext('2d')!;
  for (const [i, { name, body }] of rows.entries()) {
    const stage = await Stage.make({ ...spec, body });
    for (let shot = 0; shot < spec.count; shot += 1) {
      const t = spec.times?.[shot] ?? spec.from + shot * spec.step;
      ink.drawImage(stage.draw(t), shot * spec.width, i * spec.height);
      if (shot === 0) write(ink, name, 8, i * spec.height + 22, 17, 600);
      if (rows.length > 1 && i === rows.length - 1) write(ink, `${t.toFixed(2)} s, ${stage.held(t)}`, shot * spec.width + 8, sheet.height - 8, 13);
    }
    stage.dispose();
  }
  return sheet.toDataURL('image/jpeg', 0.9);
};

(globalThis as any).film = async (film: Film): Promise<string> => {
  const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: film.width, height: film.height }, fastStart: 'in-memory' });
  let failed = '';
  const encoder = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => { failed = e.message; } });
  encoder.configure({ codec: 'avc1.640028', width: film.width, height: film.height, bitrate: film.bitrate ?? 6_000_000, framerate: FPS });
  const sheet = document.createElement('canvas');
  sheet.width = film.width;
  sheet.height = film.height;
  const ink = sheet.getContext('2d')!;
  let written = 0;
  for (const part of film.parts) {
    const speed = part.speed ?? 1;
    const step = speed / FPS;
    const rows = rowsOf(part);
    const stages = [];
    for (const { body } of rows) stages.push(await Stage.make({ ...part, body }, Math.min(1 / 60, step)));
    for (let n = 0; part.from + n * step <= part.to + 1e-6; n += 1) {
      const t = part.from + n * step;
      ink.fillStyle = '#eef2f3';
      ink.fillRect(0, 0, film.width, film.height);
      stages.forEach((stage, i) => {
        ink.drawImage(stage.draw(t), i * (part.width + 4), 0);
        write(ink, rows[i].name, i * (part.width + 4) + 16, 38, 28, 650);
      });
      write(ink, `${part.title}${speed === 1 ? '' : speed === 0.25 ? ', quarter speed' : `, ${speed} speed`}`, 16, part.height + 40, 28, 650);
      write(ink, `Buttons: ${stages[0].held(t)}`, 16, part.height + 78, 26);
      write(ink, `${t.toFixed(2)} s`, film.width - 120, part.height + 40, 26);
      const frame = new VideoFrame(sheet, { timestamp: Math.round((written * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      encoder.encode(frame, { keyFrame: written % (2 * FPS) === 0 });
      frame.close();
      written += 1;
      while (encoder.encodeQueueSize > 8) await new Promise((r) => setTimeout(r, 0));
      if (failed) throw new Error(failed);
    }
    for (const stage of stages) stage.dispose();
  }
  await encoder.flush();
  muxer.finalize();
  const bytes = new Uint8Array(muxer.target.buffer);
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `data:video/mp4;base64,${btoa(text)}`;
};
(globalThis as any).ready = true;
