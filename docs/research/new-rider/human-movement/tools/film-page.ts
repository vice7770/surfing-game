/**
 * The page behind `make-film.mjs`: the film of three. Left the game's surfer in the traced poses of the owner's clip (`poses/*.json`), in the
 * middle the game's surfer riding with `?bodyMoves=clips`, right as the game draws them today. All three at the same moment through one lens
 * (the one of the hand sheets, `strip-page.ts`): off the board's nose, going with the surfer, in the turns going round with the board. In
 * the slow repeat both hands of each are shown large under it. `window.film(scenes)` returns an mp4.
 */
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { AmbientLight, BufferAttribute, Color, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Vector3, WebGLRenderer, type Bone, type SkinnedMesh } from 'three';
import { buildBoardShape } from '../../../../../src/physics/boardShape';
import { createBoardMesh } from '../../../../../src/scene/BoardMesh';
import { SkinnedSurfer } from '../../../../../src/scene/character/SkinnedSurfer';
import { BONES } from '../../../../../src/scene/rig/humanoidBones';
import { RiderMotion } from '../../../../../src/scene/rig/riderMotion';
import { createRiderVisualState } from '../../../../../src/scene/rig/riderVisualState';
import { between, play, setRise, setSwitches } from './play';

interface SceneSpec { title: string; note?: string; round?: boolean; clip: { pose: string; from: number; to: number; start: number; last?: number }; ride: { rides: string; script: string; wave: number; start: number } }

const FPS = 60;
const W = 1280, H = 720;
const PANEL = { width: 424, height: 536, top: 66, gap: 4 };
/** The lens: this far off, this many degrees off the board's nose, looking at this height over the board's centre of mass, m. */
const FAR = 4.4, SIDE = -25;
/** The surfer's picture: its height, pixels a metre and the height looked at, at full speed, and in the slow repeat with the hands under it. */
const WHOLE = { height: PANEL.height, scale: 220, look: 0.7 };
const OVER_HANDS = { height: PANEL.height - PANEL.width / 2, scale: 140, look: 0.58 };
/** What a close-up of a hand is wide, m; an arm more along the camera's line than this (a cosine) is seen from further round. */
const HAND = 0.31, ENDWAYS = 0.55;
const INK = '#12313d', GROUND = '#c9d3d8';
const TITLE_TIME = 1.5;
/** The speeds each scene plays at, in turn; the slow one shows the hands. */
const PASSES = [1, 1, 0.25];
const UP = new Vector3(0, 1, 0);

const data = globalThis as any;
const rideOf = (s: SceneSpec) => data.RIDES[s.ride.rides].rides.find((r: any) => r.script === s.ride.script && r.wave === s.ride.wave);
/** The lens' bearing off a board whose nose looks along `nose`. */
const bearingOf = (nose: Vector3) => nose.setY(0).normalize().applyAxisAngle(UP, (SIDE * Math.PI) / 180);
const noseOf = (board: Quaternion) => new Vector3(0, 0, 1).applyQuaternion(board);

/** One panel's surfer, board, sea and lens, drawn by its own renderer. */
class Column {
  readonly renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  readonly camera = new PerspectiveCamera(24, 1, 0.05, 100);
  readonly board = createBoardMesh(buildBoardShape());
  readonly patch = new Mesh(new PlaneGeometry(5, 5, 10, 10).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: '#5f8f9c', roughness: 0.75, transparent: true, opacity: 0.85 }));
  private readonly scene = new Scene();
  private readonly sun = new DirectionalLight('#fff4e4', 2.6);
  private readonly bones = new Map<string, Bone>();
  private readonly arms = new Map<string, BufferAttribute>();

  private constructor(readonly surfer: SkinnedSurfer) {
    const { renderer, scene, sun, patch } = this;
    renderer.toneMapping = NeutralToneMapping;
    renderer.setPixelRatio(1);
    scene.background = new Color(GROUND);
    surfer.lodDistance = 1e9;
    surfer.group.traverse((o) => { if ((o as Bone).isBone) this.bones.set(o.name, o as Bone); });
    patch.frustumCulled = false;
    scene.add(sun, sun.target, new HemisphereLight('#eef4f8', '#8fa5ac', 3.2), new AmbientLight('#ffffff', 1.2), surfer.group, this.board, patch);
  }

  static async make(): Promise<Column> {
    return new Column(await SkinnedSurfer.load(data.MODEL));
  }

  /** A bone by the end of its name (the poses leave the model's prefix out). */
  bone(name: string): Bone {
    return [...this.bones].find(([full]) => full.endsWith(name))![1];
  }

  /** The whole surfer, the lens on `bearing` from the board. */
  draw(bearing: Vector3, size: { height: number; scale: number; look: number }, shift: number): HTMLCanvasElement {
    const { camera, sun, board, renderer } = this;
    const middle = board.position.clone().add(new Vector3(0, size.look, 0));
    renderer.setSize(PANEL.width, size.height, false);
    camera.fov = (2 * Math.atan(size.height / 2 / (size.scale * FAR)) * 180) / Math.PI;
    camera.aspect = PANEL.width / size.height;
    camera.setViewOffset(PANEL.width, size.height, shift * size.scale, 0, PANEL.width, size.height);
    camera.position.copy(middle).addScaledVector(bearing, FAR).add(new Vector3(0, FAR * 0.12, 0));
    camera.lookAt(middle);
    sun.position.copy(middle).addScaledVector(bearing, 4).add(new Vector3(2, 6, 1));
    sun.target.position.copy(middle);
    sun.target.updateMatrixWorld();
    renderer.render(this.scene, camera);
    return renderer.domElement;
  }

  /** As `strip-page.ts`: from the same side, one hand and its forearm alone, large. After `draw`, whose lens it starts from. */
  hand(side: 'left' | 'right'): HTMLCanvasElement {
    const { camera, renderer, surfer, board, patch } = this;
    const size = PANEL.width / 2;
    this.surfer.group.updateMatrixWorld(true);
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
    const offset = { ...camera.view! };
    camera.clearViewOffset();
    renderer.setSize(size, size, false);
    const shown = [board.visible, patch.visible];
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
    [board.visible, patch.visible] = shown;
    camera.position.copy(back);
    camera.quaternion.copy(turned);
    Object.assign(camera.view!, offset);
    return renderer.domElement;
  }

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
}

/** The traced surfer at `t` of the clip, between the two traced pictures about it, on a flat piece of water, the nose along z. */
function pose(column: Column, clip: any, t: number): void {
  const pictures: any[] = clip.pictures;
  let i = 0;
  while (i < pictures.length - 2 && pictures[i + 1].t <= t) i += 1;
  const a = pictures[i], b = pictures[i + 1];
  const s = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)));
  const turn = (from: number[], to: number[], into: Quaternion) => into.fromArray(from).slerp(new Quaternion().fromArray(to), s);
  column.surfer.group.traverse((o) => { if (/^LOD/.test(o.name)) o.visible = o.name === 'LOD0'; });
  clip.bones.forEach((name: string, n: number) => turn(a.turns[n], b.turns[n], column.bone(name).quaternion));
  column.bone(BONES.hips).position.fromArray(a.hips).lerp(new Vector3().fromArray(b.hips), s);
  column.board.position.set(0, 0, 0);
  turn(a.board, b.board, column.board.quaternion);
  column.patch.position.y = -0.1;
  column.surfer.group.updateMatrixWorld(true);
}

/**
 * Metres all three lenses move sideways for a whole scene, so that the clip's surfer is not cut off at a panel's side (measured at the
 * surfer's distance on the traced poses: head, finger tips and toes).
 */
function aside(column: Column, scene: SceneSpec, clip: any): number {
  const bearing = bearingOf(new Vector3(0, 0, 1));
  let low = 0, high = 0;
  for (let t = scene.clip.from; t <= scene.clip.to; t += 0.05) {
    pose(column, clip, Math.min(t, scene.clip.last ?? t));
    column.draw(bearing, WHOLE, 0);
    for (const name of [BONES.head, ...(['left', 'right'] as const).flatMap((side) => [BONES.fingers[side][2][2], BONES.toe[side]])]) {
      const at = column.bone(name).getWorldPosition(new Vector3()).project(column.camera).x * (PANEL.width / 2) / WHOLE.scale;
      low = Math.min(low, at);
      high = Math.max(high, at);
    }
  }
  const room = (PANEL.width / 2 - 24) / WHOLE.scale;
  return Math.max(0, high - room) - Math.max(0, -low - room);
}

/** The game's surfer on one recorded ride. The ride is played on from its start as time is asked for, so `t` only goes forward. */
class Player {
  private readonly motion = new RiderMotion();
  private readonly state = createRiderVisualState();
  private at: number;

  constructor(private readonly column: Column, private readonly ride: any, search: string, private readonly body: string | undefined) {
    this.at = ride.frames[0].t - ride.stand;
    setRise(this.state, search);
  }

  move(t: number, tick: number): void {
    const { ride, state, column } = this;
    const { patch, board } = column;
    setSwitches(this.body);
    let f = between(ride.frames, this.at + ride.stand);
    const last = ride.frames.at(-1).t - ride.stand;
    while (this.at < Math.min(t, last) - 1e-6) {
      this.at = Math.min(t, last, this.at + (t - this.at > 0.1 ? 1 / 60 : tick));
      f = between(ride.frames, this.at + ride.stand);
      play(state, this.motion, f);
      column.surfer.update(state, column.camera.position);
    }
    if (f.sea) {
      const place = patch.geometry.getAttribute('position');
      for (let i = 0; i < 121; i += 1) place.setXYZ(i, f.seaAt[0] + ((i % 11) - 5) * 0.5, f.sea[i], f.seaAt[2] + (Math.floor(i / 11) - 5) * 0.5);
      place.needsUpdate = true;
      patch.geometry.computeVertexNormals();
    }
    patch.visible = !!f.sea;
    board.position.fromArray(f.board, 0);
    board.quaternion.fromArray(f.board, 3);
  }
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
  if (scene.note) write(ink, scene.note, W / 2 + 40, top + 42, 28, 'center', 650, '#b03a20');
  const left = 110, wide = W - left - 20;
  const xOf = (c: number) => left + ((c - scene.clip.from) / (scene.clip.to - scene.clip.from)) * wide;
  const lanes: [string, (i: any) => boolean, string][] = [['R2', (i) => !!i.compress, '#d2452d'], ['stick', (i) => !!i.steer, '#2f66c4']];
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

data.film = async (scenes: SceneSpec[], bitrate = 8_000_000): Promise<string> => {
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
  // The clip's, the new and today's, each kept for the whole film.
  const columns = [await Column.make(), await Column.make(), await Column.make()];

  const times: { title: string; from: number; passes: number[]; to: number }[] = [];
  for (const scene of scenes) {
    const clip = data.POSES[scene.clip.pose], ride = rideOf(scene), offset = scene.ride.start - scene.clip.start;
    const shift = aside(columns[0], scene, clip);
    const passes: number[] = [];
    const from = written / FPS;
    ink.fillStyle = INK;
    ink.fillRect(0, 0, W, H);
    write(ink, scene.title, W / 2, H / 2 + (scene.note ? -14 : 20), 60, 'center', 650, '#ffffff');
    if (scene.note) write(ink, scene.note, W / 2, H / 2 + 56, 40, 'center', 500, '#ffffff');
    for (let n = 0; n < TITLE_TIME * FPS; n += 1) await push();
    for (const speed of PASSES) {
      passes.push(written / FPS);
      const slow = speed < 1;
      const size = slow ? OVER_HANDS : WHOLE;
      const players = [columns[1], columns[2]].map((column, i) => new Player(column, ride, data.RIDES[scene.ride.rides].search, i === 0 ? 'clips' : undefined));
      // The lens that stays: as the board lies at the window's first moment.
      const first = new Quaternion().fromArray(between(ride.frames, scene.clip.from + offset + ride.stand).board, 3);
      const still = bearingOf(noseOf(first));
      const count = Math.round(((scene.clip.to - scene.clip.from) / speed) * FPS);
      for (let n = 0; n <= count; n += 1) {
        const t = Math.min(scene.clip.to, scene.clip.from + (n * speed) / FPS);
        const held = scene.clip.last !== undefined && t > scene.clip.last;
        ink.fillStyle = '#eef2f3';
        ink.fillRect(0, 0, W, H);
        for (const [i, column] of columns.entries()) {
          if (i === 0) pose(column, clip, held ? scene.clip.last! : t);
          else players[i - 1].move(t + offset, Math.min(1 / 60, speed / FPS));
          const bearing = i === 0 ? bearingOf(new Vector3(0, 0, 1)) : scene.round ? bearingOf(noseOf(column.board.quaternion)) : still;
          const left = i * (PANEL.width + PANEL.gap);
          ink.drawImage(column.draw(bearing, size, shift), left, PANEL.top);
          if (slow) {
            // Regular: the left foot in front.
            const half = PANEL.width / 2, y = PANEL.top + size.height;
            ink.drawImage(column.hand('left'), left, y);
            ink.drawImage(column.hand('right'), left + half, y);
            ink.fillStyle = '#ffffff';
            ink.fillRect(left, y, PANEL.width, 3);
            ink.fillRect(left + half - 1, y, 2, half);
            write(ink, 'front hand', left + 8, y + half - 10, 22);
            write(ink, 'rear hand', left + half + 8, y + half - 10, 22);
          }
        }
        ['Your video, on our surfer', 'New', 'Today'].forEach((name, i) => write(ink, name, i * (PANEL.width + PANEL.gap) + PANEL.width / 2, 46, i ? 40 : 32, 'center'));
        if (/mirrored/.test(clip.stance)) write(ink, 'your video, mirrored', 12, PANEL.top + 30, 24, 'left', 500);
        if (held) write(ink, 'the video stops here: last pose held', 12, PANEL.top + 30, 22, 'left', 500);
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
