/**
 * The page that draws strips and films: the game's own skinned surfer and board, posed from a recorded ride (`record-rides.ts`) as the
 * page poses them, on a plain ground. Bundled into one file with the ride and the model inside (`make-strips.mjs`), so it needs no server.
 * `window.strip(spec)` draws one row of moments and returns a picture; with `rows`, one row for each, each with its own `body` (`'clips'`
 * for `?bodyMoves=clips`) and name: the same ride at the same moments; a row with `pose` shows a traced clip (`poses/<pose>.json`) at its own
 * `times` instead. `hands` puts a row of close-ups under each, the front hand and the rear one alone, large. `window.film(film)` the same side by side, moving, as an mp4.
 */
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { AmbientLight, Color, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Vector3, WebGLRenderer, BufferAttribute, type Bone, type SkinnedMesh } from 'three';
import { buildBoardShape } from '../../../../../src/physics/boardShape';
import { createBoardMesh } from '../../../../../src/scene/BoardMesh';
import { SkinnedSurfer } from '../../../../../src/scene/character/SkinnedSurfer';
import { BONES } from '../../../../../src/scene/rig/humanoidBones';
import { RiderMotion } from '../../../../../src/scene/rig/riderMotion';
import { createRiderVisualState } from '../../../../../src/scene/rig/riderVisualState';
import { RIDER_SNAPSHOT } from '../../../../../src/wave/SurfZoneRunner';
import { between, play, setRise, setSwitches } from './play';

interface View { script: string; wave: number; width: number; height: number; distance: number; side: number; look?: number; fov?: number; body?: string; rows?: Row[]; pose?: string; round?: boolean; turning?: boolean; lens?: number; water?: number; fps?: number; roll?: number }
/** A row may have its own side, distance and height of the camera. */
interface Row { name: string; body?: string; pose?: string; times?: (number | null)[]; turning?: boolean; lens?: number; fps?: number; side?: number; distance?: number; look?: number; script?: string; wave?: number; roll?: number }
/** `from` and `step` s after the stand, or `times`; `side`: the camera's bearing off the board's nose at the first moment, degrees (90 its left); `round`: it goes round with the board; `roll`: the ride's board and body rolled together by so many degrees more, the left rail down. A traced clip has its nose along z, `turning` where the clip's lens saw it, or `lens` degrees further round. */
interface Spec extends View { times?: number[]; hands?: boolean; from: number; step: number; count: number }
/** `speed` 1 or slower; `title` under the pictures. A row's own `script` and `wave`: another ride beside it. */
interface Part extends View { from: number; to: number; speed?: number; title: string }
interface Film { width: number; height: number; parts: Part[]; bitrate?: number }
const data = (globalThis as any).RIDES;
const poses = (globalThis as any).POSES ?? {};
const FPS = 30;
/** What a close-up of a hand is wide, m. */
const HAND = 0.27;
/** An arm more along the camera's line than this (a cosine) is seen from further round. */
const ENDWAYS = 0.55;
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
  private readonly bones = new Map<string, Bone>();
  private at = 0;
  private bearing?: Vector3;

  private constructor(private readonly view: View, private readonly surfer: SkinnedSurfer, private readonly tick: number) {
    const { renderer, scene, sun, patch } = this;
    if (!view.pose) {
      this.ride = data.rides.find((r: any) => r.script === view.script && r.wave === view.wave);
      this.at = this.ride.frames[0].t - this.ride.stand;
    }
    surfer.group.traverse((o) => { if ((o as Bone).isBone) this.bones.set(o.name, o as Bone); });
    renderer.toneMapping = NeutralToneMapping;
    renderer.setPixelRatio(1);
    renderer.setSize(view.width, view.height, false);
    scene.background = new Color('#c9d3d8');
    surfer.lodDistance = 1e9;
    patch.visible = false;
    patch.frustumCulled = false;
    // Lying, half the surfer is under it: seen through (`water`, its opacity).
    if (view.water !== undefined) {
      patch.material.opacity = view.water;
      patch.material.depthWrite = false;
    }
    scene.add(sun, sun.target, new HemisphereLight('#eef4f8', '#8fa5ac', 3.2), new AmbientLight('#ffffff', 1.2), surfer.group, this.board, patch);
    this.camera = new PerspectiveCamera(view.fov ?? 24, view.width / view.height, 0.05, 100);
    setRise(this.state, data.search);
  }

  static async make(view: View, tick = 1 / 60): Promise<Stage> {
    return new Stage(view, await SkinnedSurfer.load((globalThis as any).MODEL), tick);
  }

  /** Plays the ride on to `t` s after the stand and draws it. */
  draw(t: number): HTMLCanvasElement {
    if (this.view.pose) return this.drawPose(t);
    const { ride, state, camera, sun, patch, board } = this;
    setSwitches(this.view.body);
    const moment = () => rolled(between(ride.frames, this.at + ride.stand), this.view.roll ?? 0);
    let f = moment();
    const last = ride.frames.at(-1).t - ride.stand;
    // Up to the picture's first moment at the ride's own steps; a strip's pictures are the steps nearest to its moments (`fps`: every so many
    // of them, as a slower display draws the ride), so that no picture comes a hair after another. A slow film's go between the steps.
    const every = Math.round(60 / (this.view.fps ?? 60));
    const steps: number[] = ride.frames.map((step: any) => step.t - ride.stand).filter((_: number, i: number) => i % every === 0);
    const to = this.tick < 1 / 60 - 1e-6 ? Math.min(t, last) : steps.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a));
    while (this.at < to - 1e-6) {
      this.at = to - this.at > 0.1 || this.tick > 1 / 60 - 1e-6 ? steps.find((step) => step > this.at + 1e-6)! : Math.min(to, this.at + this.tick);
      f = moment();
      play(state, this.motion, f, ride.frames);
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
    return this.look();
  }

  /** A traced clip's picture nearest to `t`: its bones on our surfer, the nose along z. */
  private drawPose(t: number): HTMLCanvasElement {
    const clip = poses[this.view.pose!];
    const near = clip.pictures.reduce((a: any, b: any) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a));
    this.surfer.group.traverse((o) => { if (/^LOD/.test(o.name)) o.visible = o.name === 'LOD0'; });
    clip.bones.forEach((name: string, i: number) => this.bone(name).quaternion.fromArray(near.turns[i]));
    this.bones.get(BONES.hips)!.position.fromArray(near.hips);
    this.board.position.set(0, 0, 0);
    this.board.quaternion.fromArray(near.board);
    if (this.view.turning) {
      // The board's heading in the clip, 0 at the lens: the camera stands there.
      const heading = (near.measures[clip.measures.indexOf('board heading')] * Math.PI) / 180;
      this.surfer.group.quaternion.setFromAxisAngle(UP, heading);
      this.board.quaternion.premultiply(this.surfer.group.quaternion);
      this.bearing = new Vector3(0, 0, 1).applyAxisAngle(UP, ((this.view.lens ?? 0) * Math.PI) / 180);
    }
    this.surfer.group.updateMatrixWorld(true);
    this.bearing ??= new Vector3(0, 0, 1).applyAxisAngle(UP, (this.view.side * Math.PI) / 180);
    return this.look();
  }

  /** A bone by the end of its name (the poses leave the model's prefix out). */
  private bone(name: string): Bone {
    return [...this.bones].find(([full]) => full.endsWith(name))![1];
  }

  /** The camera on the whole body. */
  private look(): HTMLCanvasElement {
    const { camera, sun, board } = this;
    const at = board.position;
    this.renderer.setSize(this.view.width, this.view.height, false);
    if (this.view.round && !this.view.pose) this.bearing = undefined;
    this.bearing ??= new Vector3(0, 0, 1).applyQuaternion(board.quaternion).setY(0).normalize().applyAxisAngle(UP, (this.view.side * Math.PI) / 180);
    const middle = at.clone().add(new Vector3(0, this.view.look ?? 0.8, 0));
    camera.fov = this.view.fov ?? 24;
    camera.aspect = this.view.width / this.view.height;
    camera.near = 0.05;
    camera.updateProjectionMatrix();
    camera.position.copy(middle).addScaledVector(this.bearing, this.view.distance).add(new Vector3(0, this.view.distance * 0.12, 0));
    camera.lookAt(middle);
    sun.position.copy(middle).addScaledVector(this.bearing, 4).add(new Vector3(2, 6, 1));
    sun.target.position.copy(middle);
    sun.target.updateMatrixWorld();
    this.renderer.render(this.scene, camera);
    return this.renderer.domElement;
  }

  /** The same moment from the same side, one hand and its forearm alone, large; an arm pointing at the camera is seen from further round. */
  hand(side: 'left' | 'right'): HTMLCanvasElement {
    const { camera, renderer, surfer, board, patch } = this;
    const size = this.view.width / 2;
    const at = (name: string) => this.bones.get(name)!.getWorldPosition(new Vector3());
    const wrist = at(BONES.hand[side]);
    const forearm = wrist.clone().sub(at(BONES.foreArm[side])).normalize();
    const middle = at(BONES.fingers[side][2][0]).lerp(wrist, 0.5);
    const from = camera.position.clone().sub(middle).normalize();
    const along = from.dot(forearm);
    if (Math.abs(along) > ENDWAYS) {
      const across = from.clone().addScaledVector(forearm, -along);
      if (across.lengthSq() < 1e-4) across.crossVectors(UP, forearm);
      from.copy(across.normalize()).multiplyScalar(Math.sqrt(1 - ENDWAYS ** 2)).addScaledVector(forearm, Math.sign(along) * ENDWAYS);
    }
    const back = camera.position.clone();
    const turned = camera.quaternion.clone();
    camera.position.copy(middle).addScaledVector(from, 3);
    camera.lookAt(middle);
    camera.fov = (2 * Math.atan(HAND / 2 / 3) * 180) / Math.PI;
    camera.aspect = 1;
    camera.updateProjectionMatrix();
    renderer.setSize(size, size, false);
    const seen = [board, patch].map((o) => o.visible);
    board.visible = patch.visible = false;
    const whole: [SkinnedMesh, BufferAttribute | null][] = [];
    surfer.group.traverse((o) => {
      const mesh = o as SkinnedMesh;
      if (!mesh.isSkinnedMesh || !mesh.visible) return;
      whole.push([mesh, mesh.geometry.index]);
      mesh.geometry.setIndex(this.armOnly(mesh, side));
    });
    renderer.render(this.scene, camera);
    for (const [mesh, index] of whole) mesh.geometry.setIndex(index);
    [board.visible, patch.visible] = seen;
    camera.position.copy(back);
    camera.quaternion.copy(turned);
    return renderer.domElement;
  }

  private readonly arms = new Map<string, BufferAttribute>();
  /** The triangles of a mesh that hang on one forearm, hand and fingers. */
  private armOnly(mesh: SkinnedMesh, side: 'left' | 'right'): BufferAttribute {
    const key = `${mesh.uuid} ${side}`;
    let own = this.arms.get(key);
    if (own) return own;
    const { index, attributes: { skinIndex, skinWeight, position } } = mesh.geometry;
    const part = mesh.skeleton.bones.map((bone) => bone.name === BONES.foreArm[side] || bone.name.startsWith(BONES.hand[side]));
    const on = (v: number) => {
      let share = 0;
      for (let k = 0; k < 4; k += 1) if (part[skinIndex.getComponent(v, k)]) share += skinWeight.getComponent(v, k);
      return share > 0.5;
    };
    const kept: number[] = [];
    const count = index ? index.count : position.count;
    for (let i = 0; i < count; i += 3) {
      const three = [0, 1, 2].map((k) => (index ? index.getX(i + k) : i + k));
      if (three.every(on)) kept.push(...three);
    }
    own = new BufferAttribute(new Uint32Array(kept), 1);
    this.arms.set(key, own);
    return own;
  }

  /** What the player holds at `t`, in words. */
  held(t: number): string {
    if (this.view.pose) return '';
    const { input } = between(this.ride.frames, t + this.ride.stand);
    const stick = input.steer ? `stick ${input.steer > 0 ? 'left' : 'right'}` : '';
    return [input.sprint ? 'sprint' : input.paddle ? 'paddle' : '', input.crouch ? 'L2' : '', input.compress ? 'R2' : '', input.snap ? 'Snap' : '', stick].filter(Boolean).join(' + ') || 'nothing held';
  }

  dispose(): void {
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

/** A step of the ride with the board and the seven points on it rolled about the board's length by `degrees` more, the left rail down. */
function rolled(f: any, degrees: number): any {
  if (!degrees) return f;
  const at = new Vector3().fromArray(f.board, 0);
  const lies = new Quaternion().fromArray(f.board, 3);
  const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1).applyQuaternion(lies), (-degrees * Math.PI) / 180);
  const rider = [...f.rider];
  for (let i = 0; i < 7; i += 1) new Vector3().fromArray(rider, RIDER_SNAPSHOT.points + 3 * i).sub(at).applyQuaternion(turn).add(at).toArray(rider, RIDER_SNAPSHOT.points + 3 * i);
  return { ...f, rider, board: [...at.toArray(), ...lies.premultiply(turn).toArray(), ...f.board.slice(7)] };
}

const rowsOf = (view: View): Row[] => view.rows ?? [{ name: '', body: view.body }];
function write(ink: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, weight = 500): void {
  ink.font = `${weight} ${size}px system-ui, sans-serif`;
  // On a light ground of its own: a black sleeve or fin may lie under it.
  ink.fillStyle = 'rgba(203, 211, 216, 0.85)';
  ink.fillRect(x - 3, y - size, ink.measureText(text).width + 6, size + 5);
  ink.fillStyle = INK;
  ink.fillText(text, x, y);
}

(globalThis as any).strip = async (spec: Spec): Promise<string> => {
  const rows = rowsOf(spec);
  const close = spec.hands ? spec.width / 2 : 0;
  const tall = spec.height + close;
  const sheet = document.createElement('canvas');
  sheet.width = spec.width * spec.count;
  sheet.height = tall * rows.length;
  const ink = sheet.getContext('2d')!;
  for (const [i, row] of rows.entries()) {
    const { name, pose, times } = row;
    const stage = await Stage.make({ ...spec, ...row });
    for (let shot = 0; shot < spec.count; shot += 1) {
      const t = (times ?? spec.times)?.[shot] ?? spec.from + shot * spec.step;
      const left = shot * spec.width;
      if (times?.[shot] === null) {
        // Before the trace starts, or after its end.
        ink.fillStyle = '#eef2f3';
        ink.fillRect(left, i * tall, spec.width, tall);
        if (shot === 0) write(ink, name, 8, i * tall + 22, 17, 600);
        write(ink, 'not traced', left + 8, i * tall + spec.height - 8, 13);
        continue;
      }
      ink.drawImage(stage.draw(t), left, i * tall);
      if (close) {
        // Regular: the left foot in front (every ride here, and the clips turned over to it).
        ink.drawImage(stage.hand('left'), left, i * tall + spec.height);
        ink.drawImage(stage.hand('right'), left + close, i * tall + spec.height);
        ink.fillStyle = '#ffffff';
        ink.fillRect(left, i * tall + spec.height, spec.width, 1);
        ink.fillRect(left + spec.width - 1, i * tall, 1, tall);
        write(ink, 'front hand', left + 6, i * tall + spec.height + 16, 13);
        write(ink, 'rear hand', left + close + 6, i * tall + spec.height + 16, 13);
      }
      if (shot === 0) write(ink, name, 8, i * tall + 22, 17, 600);
      if (rows.length > 1) write(ink, `${t.toFixed(2)} s${pose ? ' of the clip' : `, ${stage.held(t)}`}`, left + 8, i * tall + spec.height - 8, 13);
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
    for (const { body, script, wave } of rows) stages.push(await Stage.make({ ...part, body, script: script ?? part.script, wave: wave ?? part.wave }, Math.min(1 / 60, step)));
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
