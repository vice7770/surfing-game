// Beach run round 2: stills of the game's beach walker (avatar, rig and board on flat sand, no sea) through one stride,
// a turn or a stop, from the side, from behind and from his beach camera. Served by the game's own vite server:
//   /docs/research/new-rider/beach/run/game-sheet.html?mode=run&paces=0.45,0.7,1&scene=stride
// The finished sheet is left as a PNG data URL in `window.sheet` (read over CDP), and the title reads `done`.
// scene=stride: per pace, four moments evenly through one stride (from a left foot landing).
// scene=turn: a 150 deg turn at the pace, eight moments 0.25 s apart. scene=stop: the stick let go, eight moments.
import { AmbientLight, Color, DirectionalLight, GridHelper, Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer } from 'three';
import { DEFAULT_SURFER } from '../../../../../src/game/SurferChoice';
import { BeachWalker } from '../../../../../src/scene/BeachWalker';
import type { BeachWalkMode } from '../../../../../src/scene/beachWalkSwitch';

const q = new URLSearchParams(location.search);
const mode = (q.get('mode') ?? 'codex') as BeachWalkMode;
const paces = (q.get('paces') ?? '1').split(',').map(Number);
const scene_ = q.get('scene') ?? 'stride';
const body = (q.get('body') ?? DEFAULT_SURFER.body) as typeof DEFAULT_SURFER.body;
const status = (text: string) => { document.title = text; document.getElementById('status')!.textContent = text; };
// His beach camera's fixed offset from the walker (main.ts beachCameraOffset), and its forward and right on the sand.
const CAMERA_OFFSET = new Vector3(-5.3, 2.45, -2.65);
const CAM_FORWARD = CAMERA_OFFSET.clone().setY(0).negate().normalize();
const CAM_RIGHT = new Vector3(-CAM_FORWARD.z, 0, CAM_FORWARD.x);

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
  const sand = new Mesh(new PlaneGeometry(400, 400), new MeshStandardMaterial({ color: '#d9c49a' }));
  sand.rotation.x = -Math.PI / 2;
  scene.add(sand);
  // A 0.5 m grid, so the step length and any foot slide can be read.
  const grid = new GridHelper(400, 800, '#b39b6e', '#c4ad80');
  grid.position.y = 0.002;
  scene.add(grid);

  const walker = new BeachWalker(mode);
  if (!(await walker.setSurfer({ ...DEFAULT_SURFER, body }))) throw new Error('avatar failed to load');
  scene.add(walker.group);
  (window as unknown as { walker: BeachWalker }).walker = walker;
  const terrain = { heightAt: () => 0, canWalk: () => true };
  const camera = new PerspectiveCamera(40, 1, 0.05, 200);
  const hisCamera = new PerspectiveCamera(55, 1, 0.1, 300);
  type Cell = { label: string; image: HTMLCanvasElement };
  const rows: { title: string; cells: Cell[] }[] = [];
  const snap = (label: string, views: ('side' | 'rear' | 'his camera')[]): Cell[] => {
    walker.group.updateMatrixWorld(true);
    const at = walker.position.clone();
    const heading = walker.heading;
    const forward = new Vector3(Math.sin(heading), 0, Math.cos(heading));
    const left = new Vector3(Math.cos(heading), 0, -Math.sin(heading));
    const hip = at.clone().add(new Vector3(0, 0.9, 0));
    const cells: Cell[] = [];
    for (const view of views) {
      let cam = camera;
      if (view === 'his camera') {
        cam = hisCamera;
        cam.position.copy(at).add(CAMERA_OFFSET);
        cam.lookAt(at.clone().add(new Vector3(0, 1, 0)));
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
  const dt = 1 / 60;
  const step = (input: Vector3, frames = 1) => { let landed = 0; for (let i = 0; i < frames; i += 1) landed += walker.update(dt, input, terrain).length; return landed; };
  for (const pace of paces) {
    const across = CAM_RIGHT.clone().multiplyScalar(pace);
    walker.reset(new Vector3(0, 0, 0));
    if (scene_ === 'stride') {
      // Warm up 3 s, count the steps for 2 s, then wait for a left landing and take four moments through one stride.
      step(across, 180);
      let steps = 0;
      for (let i = 0; i < 120; i += 1) steps += step(across);
      const stride = steps > 0 ? 2 * 2 / steps : 1;
      const w = walker as unknown as { swing?: { side: string } };
      for (let i = 0; i < 120 && !(w.swing === undefined || w.swing.side === 'right'); i += 1) step(across);
      for (let i = 0; i < 120 && w.swing?.side !== 'right'; i += 1) step(across);
      const cells: Cell[] = [];
      for (let k = 0; k < 4; k += 1) {
        const speed = (walker as unknown as { mappedGait: { speed: number } }).mappedGait.speed;
        cells.push(...snap(`pace ${pace} | t ${(k * stride / 4).toFixed(2)} s of a ${stride.toFixed(2)} s stride${speed ? '' : ''}`, ['side', 'rear', 'his camera']));
        step(across, Math.round(stride / 4 / dt));
      }
      rows.push({ title: `${mode} pace ${pace}: one stride across his camera (${(steps / 2).toFixed(2)} steps/s)`, cells });
    } else if (scene_ === 'turn') {
      step(across, 180);
      const back = CAM_RIGHT.clone().applyAxisAngle(new Vector3(0, 1, 0), 2.6).multiplyScalar(pace);
      const cells: Cell[] = [];
      for (let k = 0; k < 8; k += 1) {
        cells.push(...snap(`pace ${pace} | turn +${(k * 0.25).toFixed(2)} s`, ['side', 'his camera']));
        step(back, 15);
      }
      rows.push({ title: `${mode} pace ${pace}: a 150 deg turn`, cells });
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
  (window as unknown as { sheet: string }).sheet = sheet.toDataURL('image/png');
  (window as unknown as { cells: { label: string; png: string }[] }).cells = rows.flatMap((r) => r.cells.map((c) => ({ label: c.label, png: c.image.toDataURL('image/png') })));
  status('done');
}

main().catch((error) => status(`error ${error?.message ?? error}`));
