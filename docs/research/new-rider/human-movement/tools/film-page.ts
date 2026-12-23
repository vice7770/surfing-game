/**
 * The page behind `make-film.mjs`: the film of three (of two where no clip is traced). Left the game's surfer in the traced poses of the owner's clip (`poses/*.json`), in the
 * middle the game's surfer riding as the game draws them today, right with `?bodyMoves=clips`. All three at the same moment through one lens
 * (the one of the hand sheets, `strip-page.ts`): off the board's nose, going with the surfer, in the turns going round with the board. In
 * the slow repeat both hands of each are shown large. Each scene's size and framing are measured over all of it, so nobody is cut off. `window.film(scenes)` returns an mp4.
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

/** `map`: pairs of [the ride's s, the clip's s] that show the same moment, straight between them. `slow`: the part repeated at a third of the speed. */
interface SceneSpec { title: string; round?: boolean; slow?: [number, number]; clip?: { pose: string; map: [number, number][] }; ride: { rides: string; script: string; wave: number; from: number; to: number } }

const FPS = 60;
const W = 1280, H = 720;
const PANEL = { height: 536, top: 66, gap: 4 };
/** A close-up of a hand, pixels a side. */
const CLOSE = 212;
/** The lens: this far off, this many degrees off the board's nose, looking at this height over the board's centre of mass, m. */
const FAR = 4.4, SIDE = -25;
/** The most pixels a metre at the surfer; a scene whose surfer or board would not fit is shown smaller. */
const MOST = 240;
/** The height over the board's centre of mass the lens looks at, m, and the room kept at a picture's edge, pixels. */
const LOOK = 0.6, ROOM = 14;
/** What a close-up of a hand is wide, m; an arm more along the camera's line than this (a cosine) is seen from further round. */
const HAND = 0.31, ENDWAYS = 0.55;
const INK = '#12313d', GROUND = '#c9d3d8';
const TITLE_TIME = 1.5;
/** The speeds each scene plays at, in turn; the slow one shows the hands. */
const PASSES = [1, 1 / 3];
const UP = new Vector3(0, 1, 0);

const data = globalThis as any;
const rideOf = (s: SceneSpec) => data.RIDES[s.ride.rides].rides.find((r: any) => r.script === s.ride.script && r.wave === s.ride.wave);
/** The lens' bearing off a board whose nose looks along `nose`. */
const bearingOf = (nose: Vector3) => nose.setY(0).normalize().applyAxisAngle(UP, (SIDE * Math.PI) / 180);
const noseOf = (board: Quaternion) => new Vector3(0, 0, 1).applyQuaternion(board);

/** A picture of a surfer: its size, pixels a metre, and how far the view is moved from the lens' middle, m. */
interface Frame { width: number; height: number; scale: number; x: number; y: number }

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
  draw(bearing: Vector3, frame: Frame): HTMLCanvasElement {
    const { camera, sun, board, renderer } = this;
    const { width, height, scale } = frame;
    const middle = board.position.clone().add(new Vector3(0, LOOK, 0));
    renderer.setSize(width, height, false);
    camera.fov = (2 * Math.atan(height / 2 / (scale * FAR)) * 180) / Math.PI;
    camera.aspect = width / height;
    camera.setViewOffset(width, height, frame.x * scale, -frame.y * scale, width, height);
    camera.position.copy(middle).addScaledVector(bearing, FAR).add(new Vector3(0, FAR * 0.12, 0));
    camera.lookAt(middle);
    sun.position.copy(middle).addScaledVector(bearing, 4).add(new Vector3(2, 6, 1));
    sun.target.position.copy(middle);
    sun.target.updateMatrixWorld();
    renderer.render(this.scene, camera);
    return renderer.domElement;
  }

  /** Widens `into` by where the surfer's ends and the board's are in the lens' picture, m at the surfer, from its middle (y up). */
  measure(bearing: Vector3, into: Box): void {
    const scale = 100;
    this.draw(bearing, { width: 400, height: 400, scale, x: 0, y: 0 });
    const points = [BONES.head, ...(['left', 'right'] as const).flatMap((side) => [BONES.fingers[side][2][2], BONES.toe[side], BONES.foreArm[side]])]
      .map((name) => this.bone(name).getWorldPosition(new Vector3()));
    points[0].y += 0.22; // the hair over the head's bone
    for (const end of [-0.9, 0.9]) points.push(this.board.localToWorld(new Vector3(0, 0, end)));
    for (const point of points) {
      const at = point.project(this.camera);
      const x = (at.x * 200) / scale, y = (at.y * 200) / scale;
      into.left = Math.min(into.left, x);
      into.right = Math.max(into.right, x);
      into.low = Math.min(into.low, y);
      into.high = Math.max(into.high, y);
    }
  }

  /** As `strip-page.ts`: from the same side, one hand and its forearm alone, large. After `draw`, whose lens it starts from. */
  hand(side: 'left' | 'right'): HTMLCanvasElement {
    const { camera, renderer, surfer, board, patch } = this;
    const size = CLOSE;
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
  column.patch.scale.set(16, 1, 16);
  column.surfer.group.updateMatrixWorld(true);
}

interface Box { left: number; right: number; low: number; high: number }
const nothing = (): Box => ({ left: Infinity, right: -Infinity, low: Infinity, high: -Infinity });

/** One size for every panel of a scene and each panel's own framing, so that all of each surfer and board stays inside. */
function framed(boxes: Box[], width: number, height: number): Frame[] {
  const low = Math.min(...boxes.map((b) => b.low)), high = Math.max(...boxes.map((b) => b.high));
  const scale = Math.min(MOST, (height - 2 * ROOM) / (high - low), ...boxes.map((b) => (width - 2 * ROOM) / (b.right - b.left)));
  return boxes.map((b) => ({ width, height, scale, x: (b.left + b.right) / 2, y: (low + high) / 2 }));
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
    board.position.fromArray(f.board, 0);
    board.quaternion.fromArray(f.board, 3);
    // The sea as the ride had it; a ride that stores none gets flat water just under the board, as the traced surfer has.
    const place = patch.geometry.getAttribute('position');
    for (let i = 0; i < 121; i += 1) {
      const x = ((i % 11) - 5) * 0.5, z = (Math.floor(i / 11) - 5) * 0.5;
      if (f.sea) place.setXYZ(i, f.seaAt[0] + x, f.sea[i], f.seaAt[2] + z);
      else place.setXYZ(i, board.position.x + 16 * x, board.position.y - 0.1, board.position.z + 16 * z);
    }
    place.needsUpdate = true;
    patch.geometry.computeVertexNormals();
  }
}

/** The clip's second at the ride's `t`, between the two pairs of `map` about it, held at the ends. */
function onClip(map: [number, number][], t: number): number {
  let i = 0;
  while (i < map.length - 2 && map[i + 1][0] <= t) i += 1;
  const [a, b] = [map[i], map[i + 1]];
  return a[1] + Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))) * (b[1] - a[1]);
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
  const { from: start, to } = scene.ride;
  const top = PANEL.top + PANEL.height;
  const inputAt = (at: number) => between(ride.frames, at + ride.stand).input;
  write(ink, words(inputAt(t)), 20, top + 44, 34);
  write(ink, speed === 1 ? 'real speed' : 'a third of the speed', W - 20, top + 44, 34, 'right', 650, speed === 1 ? INK : '#b03a20');
  const left = 110, wide = W - left - 20;
  const xOf = (at: number) => left + ((at - start) / (to - start)) * wide;
  const all: [string, (i: any) => boolean, string][] = [['L2', (i) => !!i.crouch, '#8a5ac2'], ['R2', (i) => !!i.compress, '#d2452d'], ['Snap', (i) => !!i.snap, '#d08a1e'], ['stick', (i) => !!i.steer, '#2f66c4']];
  // Only what this scene holds at all.
  const lanes = all.filter(([, held]) => ride.frames.some((f: any) => f.t - ride.stand >= start && f.t - ride.stand <= to && held(f.input)));
  lanes.forEach(([name, held, colour], n) => {
    const y = top + 62 + n * 24;
    write(ink, name, left - 12, y + 14, 22, 'right');
    ink.fillStyle = '#dbe2e5';
    ink.fillRect(left, y, wide, 14);
    ink.fillStyle = colour;
    const bits = 240;
    for (let i = 0; i < bits; i += 1) if (held(inputAt(start + ((i + 0.5) / bits) * (to - start)))) ink.fillRect(left + (i / bits) * wide, y, wide / bits + 0.5, 14);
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

  const times: { title: string; from: number; passes: number[]; to: number; most: number[]; when: number[] }[] = [];
  for (const scene of scenes) {
    const ride = rideOf(scene), search = data.RIDES[scene.ride.rides].search;
    const clip = scene.clip && data.POSES[scene.clip.pose];
    const { from: start, to: end } = scene.ride;
    const used = clip ? columns : columns.slice(1);
    const panel = (W - (used.length - 1) * PANEL.gap) / used.length;
    const map = scene.clip?.map;
    const clipAt = (t: number) => onClip(map!, t);
    const traced = (t: number) => t >= map![0][0] - 1e-6;
    // Today in the middle, the new one on the right.
    const players = () => [columns[1], columns[2]].map((column, i) => new Player(column, ride, search, i === 0 ? undefined : 'clips'));
    // The lens that stays: as the board lies at the window's first moment.
    const still = bearingOf(noseOf(new Quaternion().fromArray(between(ride.frames, start + ride.stand).board, 3)));
    const aim = (column: Column) => (column === columns[0] ? bearingOf(new Vector3(0, 0, 1)) : scene.round ? bearingOf(noseOf(column.board.quaternion)) : still.clone());
    const show = (column: Column, game: Player[], t: number, tick: number) => {
      if (column === columns[0]) pose(column, clip, clipAt(t));
      else game[columns.indexOf(column) - 1].move(t, tick);
      column.surfer.group.updateMatrixWorld(true);
      column.board.updateMatrixWorld(true);
    };
    // First through all of it once, to size and frame the pictures.
    const boxes = used.map(nothing);
    const first = players();
    for (let t = start; t <= end + 1e-6; t += 1 / 30) {
      used.forEach((column, i) => {
        show(column, first, t, 1 / 60);
        if (column !== columns[0] || traced(t)) column.measure(aim(column), boxes[i]);
      });
    }
    const passes: number[] = [];
    const most = [0, 0], when = [0, 0];
    const from = written / FPS;
    ink.fillStyle = INK;
    ink.fillRect(0, 0, W, H);
    write(ink, scene.title, W / 2, H / 2 + 20, 60, 'center', 650, '#ffffff');
    for (let n = 0; n < TITLE_TIME * FPS; n += 1) await push();
    for (const speed of PASSES) {
      passes.push(written / FPS);
      const slow = speed < 1;
      // The hands: under the surfer where three stand side by side, beside it where two do.
      const under = slow && used.length === 3, beside = slow && used.length === 2;
      const frames = framed(boxes, beside ? panel - CLOSE : panel, under ? PANEL.height - CLOSE : PANEL.height);
      const [open, shut] = slow && scene.slow ? scene.slow : [start, end];
      const game = players();
      const before: (Vector3[] | undefined)[] = [];
      const count = Math.round(((shut - open) / speed) * FPS);
      for (let n = 0; n <= count; n += 1) {
        const t = Math.min(shut, open + (n * speed) / FPS);
        ink.fillStyle = '#eef2f3';
        ink.fillRect(0, 0, W, H);
        for (const [i, column] of used.entries()) {
          const left = i * (panel + PANEL.gap);
          if (column === columns[0] && !traced(t)) {
            ink.fillStyle = GROUND;
            ink.fillRect(left, PANEL.top, panel, PANEL.height);
            ['The video joins', 'further on'].forEach((line, k) => write(ink, line, left + panel / 2, PANEL.top + PANEL.height / 2 - 10 + k * 40, 32, 'center'));
            continue;
          }
          show(column, game, t, Math.min(1 / 60, speed / FPS));
          ink.drawImage(column.draw(aim(column), frames[i]), left, PANEL.top);
          // The furthest a wrist goes against the board between two pictures at full speed, to find jumps.
          if (speed === 1 && column !== columns[0]) {
            const g = column === columns[1] ? 0 : 1;
            const wrists = (['left', 'right'] as const).map((side) => column.board.worldToLocal(column.bone(BONES.hand[side]).getWorldPosition(new Vector3())));
            before[g]?.forEach((was, k) => { if (was.distanceTo(wrists[k]) > most[g]) [most[g], when[g]] = [was.distanceTo(wrists[k]), t]; });
            before[g] = wrists;
          }
          if (slow) {
            const hands = (['left', 'right'] as const).map((side, k) => {
              // Regular: the left foot in front.
              const x = under ? left + k * CLOSE : left + panel - CLOSE;
              const y = under ? PANEL.top + PANEL.height - CLOSE : PANEL.top + (PANEL.height - 2 * CLOSE) / 2 + k * CLOSE;
              ink.drawImage(column.hand(side), x, y);
              return { x, y };
            });
            ink.fillStyle = '#ffffff';
            hands.forEach(({ x, y }, k) => {
              ink.fillRect(x, y, CLOSE, 3);
              ink.fillRect(x, y, 3, CLOSE);
              write(ink, k ? 'rear hand' : 'front hand', x + 10, y + CLOSE - 10, 22);
              ink.fillStyle = '#ffffff';
            });
          }
        }
        const names = clip ? ['Your video, traced', 'Today', 'New'] : ['Today', 'New'];
        names.forEach((name, i) => write(ink, name, i * (panel + PANEL.gap) + panel / 2, 46, name.length > 8 ? 32 : 40, 'center'));
        if (clip && /mirrored/.test(clip.stance)) write(ink, 'your video, mirrored', 12, PANEL.top + 30, 24, 'left', 500);
        if (map && t > map.at(-1)![0] + 1e-6) write(ink, 'video ended: last pose held', 12, PANEL.top + 58, 22, 'left', 500);
        timeBar(ink, scene, ride, t, speed);
        await push();
      }
    }
    times.push({ title: scene.title, from, passes, to: written / FPS, most, when });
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
