/**
 * The surfers in recorded movement (`character-sheet.html?studio&surfers=new&rides`), drawn by the game's own loader, materials, rig
 * and wetness: rides recorded by `scripts/assets/people/moves/record.ts`, and the walk and the run on the beach.
 * `window.peopleRides.strip(spec)` draws moments (columns) from several sides (rows) as one PNG, `sheet(title, specs)` several of them; `tell(spec)` gives the drawn bones as text.
 */
import { DirectionalLight, Euler, Mesh, MeshPhysicalMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Vector3, Matrix4, Color, type Bone, type Group, type SkinnedMesh, type WebGLRenderer } from 'three';
import { fallBodySwitch, fallUpSwitch } from '../game/PhysicalMode';
import { DEFAULT_SURFER, SUIT_COLORS, sexOf, type SurferBody } from '../game/SurferChoice';
import { standRiseGentle, standRiseTime } from '../physics/AttachedRider';
import { buildBoardShape } from '../physics/boardShape';
import { BeachWalker } from '../scene/BeachWalker';
import { createBoardMesh } from '../scene/BoardMesh';
import type { PhotoSky } from '../scene/PhotoSky';
import { SpectatorCamera, type RideView } from '../scene/SpectatorCamera';
import { WALK_PACE } from '../scene/beachRunGait';
import { BOARD_DESIGNS } from '../scene/board/boardDesigns';
import { LOD_DISTANCE, SkinnedSurfer } from '../scene/character/SkinnedSurfer';
import { newSurfers, surferFile } from '../scene/character/surferFiles';
import { waitForFabric } from '../scene/character/surferMaterial';
import { RIG_SWITCHES } from '../scene/rig/HumanoidRig';
import { BONES } from '../scene/rig/humanoidBones';
import { duckDrawnSwitch, fallStartSwitch, turnOverSwitch } from '../scene/rig/stanceBlend';
import { RiderMotion } from '../scene/rig/riderMotion';
import { NO_STROKE, NO_WHITE, createRiderVisualState, readRiderSnapshot } from '../scene/rig/riderVisualState';

const UP = new Vector3(0, 1, 0);
const SEA = 13, SEA_STEP = 0.5;
/** Where a camera stands: degrees from the board's nose toward the surfer's chest, height over the body, distance, m, and how much fits the height. */
const SIDES: Record<string, { round: number; height: number; distance: number; tall: number }> = {
  side: { round: 80, height: 0.5, distance: 3.6, tall: 2.1 },
  behind: { round: 155, height: 0.7, distance: 3.6, tall: 2.1 },
  back: { round: 250, height: 0.7, distance: 3.6, tall: 2.1 },
  front: { round: 25, height: 0.4, distance: 3.6, tall: 2.1 },
  // Along the board, from behind it and from ahead, as low as the readers of real turns had it (turn-look).
  tail: { round: 180, height: 0.25, distance: 5, tall: 2.1 },
  nose: { round: 0, height: 0.25, distance: 5, tall: 2.1 },
  two: { round: 110, height: 0.4, distance: 2, tall: 1.2 },
  twoback: { round: 230, height: 0.5, distance: 2, tall: 1.2 },
  // From the height of the knees: whether a leg's opening is closed.
  low: { round: 60, height: -0.65, distance: 2, tall: 1.2 },
  lowback: { round: 180, height: -0.65, distance: 2, tall: 1.2 },
  // The far form as the game shows it, enlarged; only with `lod`.
  farfront: { round: 60, height: 1.5, distance: 14, tall: 1.4 },
  farback: { round: 230, height: 1.5, distance: 14, tall: 1.4 },
};

interface Spec {
  /** A recorded ride's address, or `walk`. */
  ride: string;
  who: SurferBody;
  file?: 'new' | 'today';
  stance?: 'regular' | 'goofy';
  /** s from the ride's zero (the stand). */
  times: number[];
  /** `side`, `behind`, …, or `game:front|behind|side`: the game's own camera, a window of `tile` pixels about the surfer. */
  views: string[];
  tile?: [number, number];
  /** Draw through the water: its opacity. */
  water?: number;
  /** The outfit's colour from the menu, teal without it. */
  colour?: keyof typeof SUIT_COLORS;
  /** The far form where the game would draw it. */
  lod?: boolean;
  /** The camera keeps the height it has at the first moment and shows 2.8 m of it, most of it below: how far a body drops. */
  still?: boolean;
  /** A line across each moment, at a height, m (null: none): where a body in free fall would be. */
  lines?: (number | null)[];
  /** The page's `?fallStart` for this strip alone (`old`: without). */
  fallStart?: 'slow' | 'old';
  title?: string;
  /** Over each picture the lines the readers of real turns measured: feet to hips and to the top of the head, hips to neck. */
  measured?: boolean;
}

/** One surfer who can be played on to a time. */
interface Actor {
  surfer: SkinnedSurfer;
  stands: Group;
  zero: number;
  end: number;
  /** One step on; false at its end. */
  step(): boolean;
  time: number;
  board?: Group;
  /** Nose, level; which side the chest is on (+1 the board's left). */
  heading: number;
  chest: number;
  level(x: number, z: number): number;
  follow: { position: Vector3; heading: number; velocity: Vector3 };
  told: string;
}

async function rider(spec: Spec): Promise<Actor> {
  const ride = await (await fetch(spec.ride)).json();
  const surfer = await SkinnedSurfer.load(surferFile(spec.who, spec.file !== 'today'));
  dress(surfer, spec);
  const state = createRiderVisualState(), motion = new RiderMotion();
  const rise = ride.rise ?? (ride.gentle ? 'gentle' : undefined);
  state.rise = standRiseTime(rise);
  state.riseGentle = standRiseGentle(rise);
  const board = createBoardMesh(buildBoardShape(), BOARD_DESIGNS[1]);
  const stands = surfer.group;
  let next = 0, sea: number[] = ride.frames.find((f: { sea?: number[] }) => f.sea).sea, seaAt: number[] = ride.frames.find((f: { sea?: number[] }) => f.sea).seaAt;
  const at = (i: number, j: number) => sea[Math.max(0, Math.min(SEA - 1, i)) + SEA * Math.max(0, Math.min(SEA - 1, j))];
  const actor: Actor = {
    surfer, stands, board, zero: ride.zero, end: ride.frames.at(-1).t - ride.zero, time: ride.frames[0].t - ride.zero, heading: 0, chest: ride.stance === 'regular' ? -1 : 1, told: '',
    follow: { position: new Vector3(), heading: 0, velocity: new Vector3() },
    level(x, z) {
      const u = (x - seaAt[0]) / SEA_STEP + (SEA - 1) / 2, v = (z - seaAt[1]) / SEA_STEP + (SEA - 1) / 2, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
      return (1 - b) * ((1 - a) * at(i, j) + a * at(i + 1, j)) + b * ((1 - a) * at(i, j + 1) + a * at(i + 1, j + 1));
    },
    step() {
      const f = ride.frames[next];
      if (!f) return false;
      next += 1;
      if (f.sea) { sea = f.sea; seaAt = f.seaAt; }
      readRiderSnapshot(f.rider.map((x: number | null) => x ?? Number.NaN), f.board, state);
      state.stance = ride.stance;
      state.separation = f.cause;
      state.look = state.steer = f.look ?? 0;
      Object.assign(state.held, { stick: f.held[0], crouch: f.held[1], compress: f.held[2] });
      state.touch[0] = f.touch[0] ?? 0;
      state.touch[1] = f.touch[1] ?? 0;
      state.pumpSwing = f.swing ?? 0;
      state.phaseBegan = f.began ?? Number.NaN;
      state.ownRise = f.own && { ...f.own, left: f.own.left ?? Number.NaN };
      Object.assign(state.stroke, NO_STROKE, f.stroke);
      Object.assign(state.white, NO_WHITE, f.white?.from ? f.white : {});
      state.swim.holding = Boolean(f.holding);
      motion.update(state, f.t);
      state.stroking = f.paddle && state.phase === 'prone' ? 1 : 0;
      state.clock = f.t;
      surfer.update(state, camera);
      surfer.updateOcean(f.t, actor.level, 2);
      board.position.copy(state.boardPosition);
      board.quaternion.copy(state.boardQuaternion);
      const was = actor.follow.position.clone(), t = f.t - ride.zero;
      const fallen = state.phase === 'fallen';
      actor.follow.position.copy(fallen ? state.points[0] : state.boardPosition);
      actor.follow.velocity.copy(actor.follow.position).sub(was).multiplyScalar(next > 1 ? 1 / Math.max(1e-3, t - actor.time) : 0);
      actor.follow.heading = state.heading;
      if (!fallen) actor.heading = state.heading;
      actor.time = t;
      const keys = [f.held[1] ? 'L2' : '', f.held[2] ? 'R2' : '', f.snap ? 'Snap' : '', f.held[0] ? `stick ${f.held[0] > 0 ? 'left' : 'right'}` : '', f.paddle === 2 ? 'sprint' : f.paddle ? 'paddle' : ''].filter(Boolean).join(' ');
      actor.told = `${t.toFixed(2)} s ${state.phase}${f.holding ? ', holds the board' : state.swim.climbing ? ', climbs on' : state.swim.under ? ', under' : ''}${keys ? ` · ${keys}` : ''}`;
      return true;
    },
  };
  return actor;
}

/** Stands, walks, runs, turns and stops, as the stick asks. */
async function walker(spec: Spec): Promise<Actor> {
  const walk = new BeachWalker('run', 'smooth');
  await walk.setSurfer({ ...DEFAULT_SURFER, body: spec.who, outfit: spec.file === 'today' || sexOf(spec.who) === 'female' ? 'vest' : 'boardShorts', color: spec.colour ?? 'teal', board: BOARD_DESIGNS[1].id });
  walk.reset(new Vector3());
  const ground = { heightAt: () => 0, canWalk: () => true, firmnessAt: () => 0.6 };
  const input = new Vector3();
  const actor: Actor = {
    surfer: walk.skinned!, stands: walk.group, zero: 0, end: 14, time: 0, heading: Math.PI, chest: 1, told: '', follow: { position: new Vector3(), heading: Math.PI, velocity: new Vector3() }, level: () => -5,
    step() {
      const t = actor.time + 1 / 60;
      const pace = t < 1 ? 0 : t < 5 ? WALK_PACE : t < 10 ? 1 : t < 12 ? WALK_PACE : 0, way = Math.PI + (t > 3.5 && t < 5 ? 0.9 : t > 8 && t < 10 ? -0.9 : 0);
      input.set(Math.sin(way) * pace, 0, Math.cos(way) * pace);
      walk.update(1 / 60, input, ground);
      actor.time = t;
      actor.surfer.updateOcean(t, actor.level, 2);
      actor.heading = actor.follow.heading = walk.heading;
      actor.follow.position.copy(walk.position);
      actor.told = `${t.toFixed(2)} s ${pace === 0 ? 'stands' : pace === 1 ? 'runs' : 'walks'}`;
      return t < actor.end;
    },
  };
  return actor;
}

function dress(surfer: SkinnedSurfer, spec: Spec): void {
  const man = sexOf(spec.who) === 'male';
  surfer.setOutfit(man ? (spec.file === 'today' ? 'vestShorts' : 'boardShorts') : 'rashGuard', { accent: new Color(SUIT_COLORS[spec.colour ?? 'teal']) });
  surfer.lodDistance = spec.lod ? LOD_DISTANCE : Infinity;
}
const load = async (spec: Spec): Promise<Actor> => {
  // The game's own walker loads the surfer by the page's switch.
  if (spec.ride === 'walk' && spec.file && (spec.file === 'new') !== newSurfers()) throw new Error(`the walk draws the page's surfers: open the page ${spec.file === 'new' ? 'with' : 'without'} ?surfers=new`);
  const actor = await (spec.ride === 'walk' ? walker(spec) : rider(spec));
  actor.surfer.lodDistance = spec.lod ? LOD_DISTANCE : Infinity;
  return actor;
};
/** The eye, for the level of detail. */
const camera = new Vector3();

export async function setUpRides(renderer: WebGLRenderer, sky: PhotoSky, canvas: HTMLCanvasElement, status: HTMLElement): Promise<void> {
  // The owner's address: the new surfer, three flows, the clips' movements and the human back (`PhysicalMode`); the new fall and the duck-dive's trailing leg by the page's switches.
  Object.assign(RIG_SWITCHES, { twistHips: 'whole', turnLead: 'on', turnTrunk: 'into', bodyMoves: 'clips', backShape: 'human' }, turnOverSwitch(window.location.search), duckDrawnSwitch(window.location.search), fallStartSwitch(window.location.search), fallUpSwitch(), fallBodySwitch());
  await waitForFabric();
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const water = new Mesh(new PlaneGeometry(1, 1, 48, 48).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ color: '#1d5d6b', roughness: 0.12, ior: 1.333, transparent: true }));
  const sand = new Mesh(new PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ color: '#c9b48c', roughness: 1 }));
  water.receiveShadow = sand.receiveShadow = true;
  water.frustumCulled = false;
  sky.applyTo(scene, [water.material]);
  scene.background = sky.background!;
  const sun = new DirectionalLight(sky.sunColor, sky.sunIntensity);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.004;
  Object.assign(sun.shadow.camera, { left: -1.8, right: 1.8, top: 1.8, bottom: -1.8, near: 1, far: 40 });
  scene.add(water, sand, sun, sun.target);
  const eye = new PerspectiveCamera(20, 1, 0.05, 800);

  const layWater = (actor: Actor, at: Vector3) => {
    const place = water.geometry.getAttribute('position');
    for (let i = 0; i < place.count; i += 1) {
      const u = (i % 49) / 24 - 1, v = Math.floor(i / 49) / 24 - 1;
      // Fine about the body, far out at the edge.
      const x = at.x + 6 * u + 60 * u ** 9, z = at.z + 6 * v + 60 * v ** 9;
      place.setXYZ(i, x, actor.level(x, z), z);
    }
    place.needsUpdate = true;
    water.geometry.computeVertexNormals();
  };

  const strip = async (spec: Spec): Promise<HTMLCanvasElement> => {
    const [width, height] = spec.tile ?? [420, 520];
    const sheet = document.createElement('canvas');
    sheet.width = width * spec.times.length;
    sheet.height = height * spec.views.length;
    const pen = sheet.getContext('2d')!;
    const actor = await load(spec);
    const falls = RIG_SWITCHES.fallStart;
    if (spec.fallStart) RIG_SWITCHES.fallStart = spec.fallStart === 'slow' ? 'slow' : undefined;
    let kept: number | undefined;
    scene.add(actor.stands);
    if (actor.board) scene.add(actor.board);
    const beach = spec.ride === 'walk';
    sand.visible = beach;
    water.visible = !beach;
    water.material.opacity = spec.water ?? 1;
    water.material.depthWrite = (spec.water ?? 1) === 1;
    const game = spec.views.filter((view) => view.startsWith('game')).map((view) => {
      const own = new SpectatorCamera();
      own.setView((view.split(':')[1] ?? 'front') as RideView);
      return { view, own };
    });
    const joint = (name: string) => actor.surfer.group.getObjectByName(name)!.getWorldPosition(new Vector3());
    for (const [column, t] of spec.times.entries()) {
      while (actor.time < t - 1e-4) {
        const before = actor.time;
        if (game[0]) camera.copy(game[0].own.camera.position);
        if (!actor.step()) break;
        for (const { own } of game) own.update({ heightAt: actor.level, bedAt: () => -5 }, { x: 0, z: 0 }, actor.time - before, actor.follow);
      }
      actor.stands.updateMatrixWorld(true);
      const middle = joint(BONES.hips).lerp(joint(BONES.head), 0.3).add(joint(BONES.foot.left).lerp(joint(BONES.foot.right), 0.5).sub(joint(BONES.hips)).multiplyScalar(0.25));
      layWater(actor, middle);
      if (spec.still) middle.y = kept ??= middle.y - 0.5;
      sun.position.copy(middle).addScaledVector(sky.sunDirection, 20);
      sun.target.position.copy(middle);
      for (const [row, view] of spec.views.entries()) {
        const own = game.find((each) => each.view === view)?.own.camera;
        let shot = eye;
        eye.clearViewOffset();
        if (own) {
          // A picture of 1512 by 850, as the owner's window, and of it the part about the surfer.
          shot = own;
          own.aspect = 1512 / 850;
          own.clearViewOffset();
          own.updateProjectionMatrix();
          own.updateMatrixWorld();
          const seen = middle.clone().project(own);
          own.setViewOffset(1512, 850, ((seen.x + 1) / 2) * 1512 - width / 2, ((1 - seen.y) / 2) * 850 - height / 2, width, height);
        } else {
          const { round, height: up, distance } = SIDES[view], tall = spec.still ? 2.8 : SIDES[view].tall;
          const bearing = actor.heading + (actor.chest * round * Math.PI) / 180;
          eye.fov = (2 * Math.atan(tall / 2 / distance) * 180) / Math.PI;
          eye.aspect = width / height;
          eye.position.copy(middle).add(new Vector3(0, 0, distance).applyAxisAngle(UP, bearing)).add(new Vector3(0, up, 0));
          if (!beach && (spec.water ?? 1) === 1) eye.position.y = Math.max(eye.position.y, actor.level(eye.position.x, eye.position.z) + 0.25);
          eye.lookAt(middle);
          eye.updateProjectionMatrix();
        }
        renderer.setSize(width, height, false);
        renderer.info.reset();
        renderer.render(scene, shot);
        pen.drawImage(canvas, column * width, row * height);
        const line = spec.lines?.[column] ?? Number.NaN;
        if (Number.isFinite(line)) {
          pen.fillStyle = '#ff5a36';
          pen.fillRect(column * width, (row + (1 - middle.clone().setY(line).project(shot).y) / 2) * height, width, 2);
        }
        if (spec.measured) {
          const place = (at: Vector3): [number, number] => { const p = at.clone().project(shot); return [(column + (p.x + 1) / 2) * width, (row + (1 - p.y) / 2) * height]; };
          const feet = [BONES.foot.left, BONES.foot.right, BONES.toe.left, BONES.toe.right].reduce((sum, name) => sum.add(joint(name)), new Vector3()).multiplyScalar(0.25);
          const hips = joint(BONES.upLeg.left).lerp(joint(BONES.upLeg.right), 0.5), top = new Vector3(0, 0.21, 0).applyQuaternion(actor.surfer.group.getObjectByName(BONES.head)!.getWorldQuaternion(new Quaternion())).add(joint(BONES.head));
          for (const [from, to, colour] of [[feet, hips, '#ffd23f'], [feet, top, '#ff5a36'], [hips, joint(BONES.neck), '#7df9ff']] as const) {
            pen.strokeStyle = colour;
            pen.lineWidth = 2.5;
            pen.beginPath();
            pen.moveTo(...place(from));
            pen.lineTo(...place(to));
            pen.stroke();
          }
        }
        own?.clearViewOffset();
        pen.fillStyle = 'rgba(13,17,23,0.6)';
        pen.fillRect(column * width, row * height, width, 22);
        pen.fillStyle = '#ffffff';
        pen.font = '13px Helvetica, sans-serif';
        pen.fillText(row === 0 ? actor.told : view, column * width + 6, row * height + 15);
      }
    }
    scene.remove(actor.stands);
    if (actor.board) scene.remove(actor.board);
    actor.surfer.resetOcean();
    RIG_SWITCHES.fallStart = falls;
    return sheet;
  };
  /** Several strips under one another, each under its `title`. */
  const sheet = async (title: string, specs: Spec[]): Promise<string> => {
    const strips: HTMLCanvasElement[] = [];
    for (const spec of specs) strips.push(await strip(spec));
    const all = document.createElement('canvas');
    all.width = Math.max(...strips.map((each) => each.width));
    all.height = 44 + strips.reduce((sum, each) => sum + each.height + 26, 0);
    const pen = all.getContext('2d')!;
    pen.fillStyle = '#0d1117';
    pen.fillRect(0, 0, all.width, all.height);
    pen.fillStyle = '#ffffff';
    pen.font = '600 24px Helvetica, sans-serif';
    pen.fillText(title, 10, 31);
    let y = 44;
    for (const [i, each] of strips.entries()) {
      pen.font = '600 16px Helvetica, sans-serif';
      pen.fillText(specs[i].title ?? '', 10, y + 19);
      pen.drawImage(each, 0, y + 26);
      y += 26 + each.height;
    }
    return all.toDataURL('image/png');
  };

  // Blender's axes: x, −z, y.
  const turned = new Matrix4().makeRotationFromEuler(new Euler(Math.PI / 2, 0, 0)), back = turned.clone().invert();
  /** Every bone's move from rest, one line of JSON each 0.1 s, about the surfer's own place. */
  const tell = async (spec: Spec & { from?: number; every?: number }): Promise<string> => {
    const actor = await load(spec);
    const lines: string[] = [];
    const bones: Bone[] = [];
    actor.stands.traverse((part) => { if ((part as Bone).isBone) bones.push(part as Bone); });
    let mesh: SkinnedMesh | undefined, cloth: SkinnedMesh | undefined, hair: SkinnedMesh | undefined;
    actor.stands.traverse((part) => {
      const skin = part as SkinnedMesh;
      if (!skin.isSkinnedMesh) return;
      if (skin.name === 'LOD0') mesh = skin;
      if (skin.morphTargetDictionary?.Soaked !== undefined && !skin.name.endsWith('Far')) cloth ??= skin;
      if (skin.morphTargetInfluences && skin.morphTargetInfluences.length >= 8 && !skin.name.endsWith('Far')) hair ??= skin;
    });
    const { skeleton, bindMatrix } = mesh!;
    const rest = new Map(skeleton.bones.map((bone, i) => [bone, skeleton.boneInverses[i].clone().multiply(bindMatrix)]));
    const every = spec.every ?? 0.1;
    let due = spec.from ?? -Infinity;
    const place = new Matrix4(), move = new Matrix4();
    do {
      if (!actor.told || actor.time < due - 1e-4) continue;
      due = Math.max(due, actor.time) + every;
      actor.stands.updateMatrixWorld(true);
      const { x, y, z } = bones.find((bone) => bone.name === BONES.hips)!.getWorldPosition(new Vector3());
      place.makeTranslation(-x, 1 - y, -z);
      const moves: Record<string, number[][]> = {};
      for (const [bone, inverse] of rest) {
        const e = move.copy(turned).multiply(place).multiply(bone.matrixWorld).multiply(inverse).multiply(back).transpose().elements;
        moves[bone.name.replace('mixamorig', '')] = [0, 1, 2, 3].map((r) => e.slice(r * 4, r * 4 + 4).map((value) => Number(value.toFixed(5))));
      }
      const short = (values?: number[]) => values?.map((value) => Number(value.toFixed(4)));
      lines.push(JSON.stringify({ t: Number(actor.time.toFixed(3)), told: actor.told, wet: short(cloth?.morphTargetInfluences)?.[cloth!.morphTargetDictionary!.Soaked] ?? 0, ...(hair ? { hair: short(hair.morphTargetInfluences) } : {}), moves }));
    } while (actor.step());
    actor.surfer.resetOcean();
    return `${lines.join('\n')}\n`;
  };
  status.textContent = 'recorded movements: window.peopleRides';
  Object.assign(window, { sheetReady: true, peopleRides: { strip: async (spec: Spec) => (await strip(spec)).toDataURL('image/png'), sheet, tell } });
}
