// Beach run rounds 2 and 3: stills of the game's beach walker (avatar, rig and board on plain sand, no sea) through one
// stride, a turn or a stop, from the side, from behind and from his beach camera. Served by the game's own vite server:
//   /docs/research/new-rider/beach/run/game-sheet.html?mode=run&paces=0.45,0.7,1&scene=stride
// The finished sheet is left as a PNG data URL in `window.sheet` (read over CDP), and the title reads `done`.
// scene=stride: per pace, four moments evenly through one stride (from a left foot landing).
// scene=turn: a 150 deg turn at the pace, eight moments 0.25 s apart. scene=stop: the stick let go, eight moments.
// Round 3:
//   &firm=0..1 (default 1; a list gives a row each): the sand's firmness (0 soft dry sand, drawn pale; 1 firm wet sand, drawn dark).
//   &grade=g (default 0; a list gives a row each): the sand rises g m per m along +Z; with a grade the stride scene walks along +Z (uphill
//     for g > 0), not across his camera.
//   &bodies=surfer1,surfer2,...: one stride row per body (the lean on every body).
//   scene=hand: the free hand close up from its side and from the front, four moments of a stride.
//   scene=bar: the Medão pavilion with the run's walls drawn faintly on the sand (the kiosk's box blue, the planters
//     red); the walker comes at it at `approach` deg (0 straight on) and the
//     last eight moments before and after the stop are shown, the side view square to the approach.
//   &tune=hillLean:0,hillLean:1 (a row each): round 3's scales for his choices (ROUND3_TUNING; 0 is round 2's look).
//   &views=side,his%20camera: which views a stride row shows (default side, rear, his camera).
//   &real=<video url>&realTimes=t1,t2,..&realCrop=x,y,w,h (fractions): a first row of real frames streamed from a
//     CORS-enabled video (drawn, never saved), for the side-by-side. Without it the sheet is the game only.
import { AmbientLight, BoxGeometry, Color, CylinderGeometry, DirectionalLight, GridHelper, Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer } from 'three';
import { DEFAULT_SURFER, type SurferBody } from '../../../../../src/game/SurferChoice';
import { BeachWalker } from '../../../../../src/scene/BeachWalker';
import type { BeachWalkMode } from '../../../../../src/scene/beachWalkSwitch';
import { barFootprint } from '../../../../../src/scene/CanyonBar';
import { barAsDrawn, PAVILION_PLANTERS } from '../../../../../src/scene/beachRunBar';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { BONES } from '../../../../../src/scene/rig/humanoidBones';
import { ROUND3_TUNING } from '../../../../../src/scene/beachRunGait';

const q = new URLSearchParams(location.search);
const mode = (q.get('mode') ?? 'codex') as BeachWalkMode;
const paces = (q.get('paces') ?? '1').split(',').map(Number);
const scene_ = q.get('scene') ?? 'stride';
const bodies = (q.get('bodies') ?? q.get('body') ?? DEFAULT_SURFER.body).split(',') as SurferBody[];
const firms = (q.get('firm') ?? '1').split(',').map(Number);
const grades = (q.get('grade') ?? '0').split(',').map(Number);
const tunes = (q.get('tune') ?? '').split(',').filter(Boolean).map((t) => t.split(':')) as [keyof typeof ROUND3_TUNING, string][];
const views = q.get('views')?.split(',') as ('side' | 'rear' | 'his camera')[] | undefined;
let firm = firms[0];
let grade = grades[0];
const approach = Number(q.get('approach') ?? 0) * Math.PI / 180;
const status = (text: string) => { document.title = text; document.getElementById('status')!.textContent = text; };
// His beach camera's fixed offset from the walker (main.ts beachCameraOffset), and its forward and right on the sand.
const CAMERA_OFFSET = new Vector3(-5.3, 2.45, -2.65);
const CAM_FORWARD = CAMERA_OFFSET.clone().setY(0).negate().normalize();
const CAM_RIGHT = new Vector3(-CAM_FORWARD.z, 0, CAM_FORWARD.x);

type Cell = { label: string; image: HTMLCanvasElement };

async function realRow(size: number): Promise<{ title: string; cells: Cell[] } | undefined> {
  const src = q.get('real');
  if (!src) return undefined;
  const times = (q.get('realTimes') ?? '0').split(',').map(Number);
  const crop = (q.get('realCrop') ?? '0,0,1,1').split(',').map(Number);
  const video = document.createElement('video');
  video.crossOrigin = 'anonymous';
  video.muted = true;
  video.src = src;
  await new Promise((resolve, reject) => { video.onloadeddata = resolve; video.onerror = () => reject(new Error('real video failed')); });
  const cells: Cell[] = [];
  const W = video.videoWidth;
  const H = video.videoHeight;
  for (const t of times) {
    await new Promise((resolve) => { video.onseeked = resolve; video.currentTime = t; });
    await new Promise((resolve) => setTimeout(resolve, 80));
    const image = document.createElement('canvas');
    image.width = size; image.height = size;
    const w = crop[2] * W;
    const h = crop[3] * H;
    const s = Math.min(size / w, size / h);
    const g = image.getContext('2d')!;
    g.fillStyle = '#111'; g.fillRect(0, 0, size, size);
    g.drawImage(video, crop[0] * W, crop[1] * H, w, h, (size - w * s) / 2, (size - h * s) / 2, w * s, h * s);
    cells.push({ label: `real | t ${video.currentTime.toFixed(2)} s`, image });
  }
  return { title: q.get('realTitle') ?? 'real footage', cells };
}

async function main() {
  const size = 360;
  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(size, size);
  renderer.setPixelRatio(1);
  document.body.appendChild(renderer.domElement);
  const scene = new Scene();
  scene.background = new Color('#cfdbe6');
  scene.add(new AmbientLight('#ffffff', 1.4));
  const sun = new DirectionalLight('#ffffff', 2.2);
  sun.position.set(-3, 6, 4);
  scene.add(sun);
  // Wet firm sand is darker than dry soft sand (as the game's wash memory darkens it).
  const sandMaterial = new MeshStandardMaterial();
  const sand = new Mesh(new PlaneGeometry(400, 400), sandMaterial);
  scene.add(sand);
  // A 0.5 m grid, so the step length and any foot slide can be read.
  const grid = new GridHelper(400, 800, '#7d6a4a', '#b39b6e');
  grid.position.y = 0.002;
  scene.add(grid);
  const setGround = () => {
    sandMaterial.color.set('#e3cfa3').lerp(new Color('#9c8460'), firm);
    sand.rotation.x = -Math.PI / 2 - Math.atan(grade);
    grid.rotation.x = -Math.atan(grade);
  };
  const bar = barFootprint(6, 0);
  // The run's walls: the kiosk's clearance box plus the pavilion's planters (src/scene/beachRunBar.ts).
  const walls = barAsDrawn(bar);
  if (scene_ === 'bar') {
    // The Medão pavilion as the game streams it (medium and up), at the bar's place: local +x inland (world +z), +z
    // toward the approach (world -x). Its base follows the beach's 6 cm/m grade, so on this level sand it sinks 0.24 m
    // at the seaward wall and stands 0.24 m proud at the inland one.
    const { scene: pavilion } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/assets/medao/pavilion.glb');
    pavilion.position.set(6, 0, 0);
    pavilion.rotation.y = -Math.PI / 2;
    scene.add(pavilion);
    // The walls, drawn as faint boxes 0.1 m tall on the sand: the kiosk's box (|u| < 3.95, v from -2.9 to 2.85 with
    // u = z, v = x_bar - wx), the canopy's posts, the tables in front and the planters.
    const wall = new MeshStandardMaterial({ color: '#4f8fc4', transparent: true, opacity: 0.45 });
    const box = new Mesh(new BoxGeometry(5.75, 0.1, 7.9), wall);
    box.position.set(6 + 0.025, 0.05, 0);
    scene.add(box);
    const canopy = new Mesh(new BoxGeometry(2.64, 0.1, 2.5), wall);
    canopy.position.set(6, 0.05, -4.65);
    scene.add(canopy);
    for (const [a, b] of [[-4.9, 3.9], [4.9, 4.7], [2.4, 8.8]]) {
      const table = new Mesh(new CylinderGeometry(1.7, 1.7, 0.1, 32), wall);
      table.position.set(6 - b, 0.05, a);
      scene.add(table);
    }
    const planter = new MeshStandardMaterial({ color: '#d0503c', transparent: true, opacity: 0.6 });
    for (const [u0, u1, v0, v1] of PAVILION_PLANTERS) {
      const p = new Mesh(new BoxGeometry(v1 - v0, 0.12, u1 - u0), planter);
      p.position.set(6 - (v0 + v1) / 2, 0.06, (u0 + u1) / 2);
      scene.add(p);
    }
  }
  const terrain = {
    heightAt: (_x: number, z: number) => grade * z,
    canWalk: (x: number, z: number) => scene_ !== 'bar' || !walls(x, z),
    obstacleAt: (x: number, z: number) => scene_ === 'bar' && walls(x, z),
    firmnessAt: () => firm,
  };
  const camera = new PerspectiveCamera(40, 1, 0.05, 200);
  const hisCamera = new PerspectiveCamera(55, 1, 0.1, 300);
  const rows: { title: string; cells: Cell[] }[] = [];
  const real = await realRow(size);
  if (real) rows.push(real);
  const dt = 1 / 60;

  for (const body of bodies) {
    const walker = new BeachWalker(mode);
    if (!(await walker.setSurfer({ ...DEFAULT_SURFER, body }))) throw new Error('avatar failed to load');
    scene.add(walker.group);
    (window as unknown as { walker: BeachWalker }).walker = walker;
    const bone = (name: string) => { let found: import('three').Object3D | undefined; walker.group.traverse((o) => { if (o.name === name) found = o; }); return found!; };
    const snap = (label: string, views: ('side' | 'rear' | 'his camera' | 'hand side' | 'hand front')[], sideOf?: Vector3): Cell[] => {
      walker.group.updateMatrixWorld(true);
      const at = walker.position.clone();
      const heading = walker.heading;
      const forward = new Vector3(Math.sin(heading), 0, Math.cos(heading));
      const left = sideOf ?? new Vector3(Math.cos(heading), 0, -Math.sin(heading));
      const hip = at.clone().add(new Vector3(0, 0.9, 0));
      const cells: Cell[] = [];
      for (const view of views) {
        let cam = camera;
        if (view === 'his camera') {
          cam = hisCamera;
          cam.position.copy(at).add(CAMERA_OFFSET);
          cam.lookAt(at.clone().add(new Vector3(0, 1, 0)));
        } else if (view === 'hand side' || view === 'hand front') {
          const hand = bone(BONES.hand.left).getWorldPosition(new Vector3());
          const mid = bone(BONES.fingers.left[2][1]).getWorldPosition(new Vector3());
          const look = hand.clone().lerp(mid, 0.5);
          cam.position.copy(look).addScaledVector(view === 'hand side' ? new Vector3(Math.cos(heading), 0, -Math.sin(heading)) : forward, 0.55).add(new Vector3(0, 0.05, 0));
          cam.lookAt(look);
        } else {
          cam.position.copy(view === 'side' ? hip.clone().addScaledVector(left, 3.4).add(new Vector3(0, 0.1, 0)) : hip.clone().addScaledVector(forward, -3.6).add(new Vector3(0, 0.25, 0)));
          cam.lookAt(hip);
        }
        renderer.render(scene, cam);
        const image = document.createElement('canvas');
        image.width = size; image.height = size;
        image.getContext('2d')!.drawImage(renderer.domElement, 0, 0);
        cells.push({ label: `${label} | ${view}`, image });
      }
      return cells;
    };
    const step = (input: Vector3, frames = 1) => { let landed = 0; for (let i = 0; i < frames; i += 1) landed += walker.update(dt, input, terrain).length; return landed; };
    for (const tune of tunes.length ? tunes : [undefined]) {
    if (tune) { ROUND3_TUNING.hillLean = 1; ROUND3_TUNING.softCut = 1; ROUND3_TUNING.fingerCurl = 1; ROUND3_TUNING[tune[0]] = Number(tune[1]); }
    const tuned = tune ? ` [${tune[0]} x${tune[1]}]` : '';
    for (const [gi, gf] of grades.flatMap((gr) => firms.map((fi) => [gr, fi] as const)).entries()) {
    void gi;
    [grade, firm] = gf;
    setGround();
    const ground = `${firm >= 1 ? 'firm wet sand' : firm <= 0 ? 'soft dry sand' : `sand firmness ${firm}`}${grade ? `, ${(grade * 100).toFixed(0)} % ${grade > 0 ? 'uphill' : 'downhill'}` : ''}`;
    for (const pace of paces) {
      const across = (grade ? new Vector3(0, 0, 1) : CAM_RIGHT.clone()).multiplyScalar(pace);
      walker.reset(new Vector3(0, 0, grade ? -20 : 0).setY(grade ? grade * -20 : 0));
      if (scene_ === 'stride' || scene_ === 'hand') {
        // Warm up 3 s, time the landings for 4 s (the cadence: steps between the first and last landing over the time
        // between them), then wait for a left landing and take four moments through one stride.
        step(across, 180);
        const landings: number[] = [];
        for (let i = 0; i < 240; i += 1) if (step(across) > 0) landings.push(i * dt);
        const cadence = landings.length > 1 ? (landings.length - 1) / (landings[landings.length - 1] - landings[0]) : 0;
        const stride = cadence > 0 ? 2 / cadence : 1;
        const runner = walker.runner as unknown as { state?: Record<'left' | 'right', { stance: boolean }> } | undefined;
        const w = walker as unknown as { swing?: { side: string } };
        if (runner?.state) {
          for (let i = 0; i < 120 && runner.state.left.stance; i += 1) step(across);
          for (let i = 0; i < 120 && !runner.state.left.stance; i += 1) step(across);
        } else {
          for (let i = 0; i < 120 && !(w.swing === undefined || w.swing.side === 'right'); i += 1) step(across);
          for (let i = 0; i < 120 && w.swing?.side !== 'right'; i += 1) step(across);
        }
        const cells: Cell[] = [];
        const speed = walker.runner?.speed ?? 0;
        for (let k = 0; k < 4; k += 1) {
          cells.push(...snap(`${body} pace ${pace}${tuned} | t ${(k * stride / 4).toFixed(2)} s`, (views as Parameters<typeof snap>[1] | undefined) ?? (scene_ === 'hand' ? ['hand side', 'hand front', 'side'] : ['side', 'rear', 'his camera'])));
          step(across, Math.round(stride / 4 / dt));
        }
        rows.push({ title: `${mode} ${body} pace ${pace}${tuned} on ${ground}: one stride${scene_ === 'hand' ? ', the free hand' : ''} (measured ${cadence.toFixed(2)} steps/s, ${speed.toFixed(2)} m/s; frames every ${(stride / 4).toFixed(2)} s)`, cells });
      } else if (scene_ === 'turn') {
        step(across, 180);
        const back = CAM_RIGHT.clone().applyAxisAngle(new Vector3(0, 1, 0), 2.6).multiplyScalar(pace);
        const cells: Cell[] = [];
        for (let k = 0; k < 8; k += 1) {
          cells.push(...snap(`pace ${pace} | turn +${(k * 0.25).toFixed(2)} s`, ['side', 'his camera']));
          step(back, 15);
        }
        rows.push({ title: `${mode} pace ${pace}: a 150 deg turn`, cells });
      } else if (scene_ === 'bar') {
        // At the kiosk's front face (x = 6 - 2.85) from 9 m out along the approach; frames every 0.25 s from 1.5 s
        // before the stop.
        const dir = new Vector3(Math.cos(approach), 0, Math.sin(approach));
        const start = new Vector3(6 - 2.85, 0, 0).addScaledVector(dir, -9);
        walker.reset(start);
        walker.heading = Math.atan2(dir.x, dir.z);
        walker.runner?.reset(walker.position, walker.heading);
        const input = dir.clone().multiplyScalar(pace);
        let stopped = -1;
        const history: { t: number; x: number; z: number }[] = [];
        for (let i = 0; i < 60 * 12 && stopped < 0; i += 1) {
          step(input);
          history.push({ t: i * dt, x: walker.position.x, z: walker.position.z });
          if ((walker.runner?.speed ?? 1) < 0.01 && i > 60) stopped = i;
        }
        // Replay to 1.5 s before the stop, then snap.
        walker.reset(start);
        walker.heading = Math.atan2(dir.x, dir.z);
        walker.runner?.reset(walker.position, walker.heading);
        step(input, Math.max(0, stopped - 90));
        const sideOf = new Vector3(-dir.z, 0, dir.x);
        const cells: Cell[] = [];
        for (let k = 0; k < 8; k += 1) {
          cells.push(...snap(`pace ${pace} | stop ${((k * 15 - 90) / 60).toFixed(2)} s`, ['side', 'his camera'], sideOf));
          step(input, 15);
        }
        rows.push({ title: `${mode} ${body} pace ${pace}: into the kiosk at ${(approach * 180 / Math.PI).toFixed(0)} deg (stops ${(stopped * dt).toFixed(2)} s after starting 9 m out)`, cells });
      } else {
        step(across, 180);
        const cells: Cell[] = [];
        for (let k = 0; k < 8; k += 1) {
          cells.push(...snap(`pace ${pace} | stop +${(k * 0.25).toFixed(2)} s`, ['side', 'his camera']));
          step(new Vector3(), 15);
        }
        rows.push({ title: `${mode} pace ${pace}: stick let go`, cells });
      }
      status(`row ${rows.length}`);
    }
    }
    }
    walker.group.removeFromParent();
  }
  const cols = Math.max(...rows.map((r) => r.cells.length));
  const cell = 240, head = 20, title = 26;
  const sheet = document.createElement('canvas');
  sheet.width = cell * Math.min(cols, 12);
  const lines = rows.map((r) => Math.ceil(r.cells.length / 12));
  sheet.height = rows.reduce((s, _, i) => s + title + lines[i] * (cell + head), 0);
  const g = sheet.getContext('2d')!;
  g.fillStyle = '#111'; g.fillRect(0, 0, sheet.width, sheet.height);
  let y = 0;
  for (const [i, row] of rows.entries()) {
    g.fillStyle = '#fff'; g.font = 'bold 16px sans-serif'; g.fillText(row.title, 6, y + 19);
    y += title;
    for (const [j, c] of row.cells.entries()) {
      const x = (j % 12) * cell, yy = y + Math.floor(j / 12) * (cell + head);
      g.drawImage(c.image, x, yy + head, cell, cell);
      g.fillStyle = '#ddd'; g.font = '11px sans-serif'; g.fillText(c.label, x + 3, yy + 14);
    }
    y += lines[i] * (cell + head);
  }
  (window as unknown as { sheet: string }).sheet = sheet.toDataURL('image/jpeg', 0.85);
  status('done');
}

main().catch((error) => status(`error ${error?.message ?? error}`));
