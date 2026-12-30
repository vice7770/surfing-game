// Stills of the surfer laying the board down, sitting and getting up (`?beachSit=on`), on a plain flat ground, without the game round it.
//   surfers=new&body=surfer1 · pre=0 (s of walking before the press) · pace=0.45 · press=0 (s after `pre`; several with commas) ·
//   stick=3.0:0.4 (the stick pushed from 3.0 s for 0.4 s) · at=0,0.5,1 or from=0&to=2&every=0.1 (s after `pre`) · views=side,front,board,above,game,back · cell=300 · cols=8 · heading=0 · firm=1
// The finished sheet is left as a JPEG data URL in `window.sheet`, and the title reads `done`.
import { AmbientLight, Color, DirectionalLight, GridHelper, Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer } from 'three';
import { DEFAULT_SURFER, type SurferBody } from '../../../src/game/SurferChoice';
import { BeachWalker } from '../../../src/scene/BeachWalker';

const q = new URLSearchParams(location.search);
const numbers = (name: string, or: string) => (q.get(name) ?? or).split(',').filter(Boolean).map(Number);
const status = (text: string) => { document.title = text; document.getElementById('status')!.textContent = text; };
const GAME = new Vector3(-5.3, 2.45, -2.65);
const cell = Number(q.get('cell') ?? 300);
const DT = 1 / 120;

async function main() {
  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(cell, cell);
  renderer.shadowMap.enabled = true;
  const scene = new Scene();
  scene.background = new Color('#dfe6ec');
  scene.add(new AmbientLight('#ffffff', 1.3));
  const sun = new DirectionalLight('#ffffff', 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5 });
  scene.add(sun, sun.target);
  const sand = new Mesh(new PlaneGeometry(400, 400), new MeshStandardMaterial({ color: '#cdb88f' }));
  sand.rotation.x = -Math.PI / 2;
  sand.receiveShadow = true;
  scene.add(sand);
  const grid = new GridHelper(100, 1000, '#8d7a5a', '#b7a37c');
  grid.position.y = 0.001;
  scene.add(grid);
  const heading = Number(q.get('heading') ?? 0) * Math.PI / 180;
  const firm = Number(q.get('firm') ?? 1);
  const terrain = { heightAt: () => 0, canWalk: () => true, firmnessAt: () => firm, sea: heading };
  const walker = new BeachWalker('run', 'human', true);
  if (!(await walker.setSurfer({ ...DEFAULT_SURFER, body: (q.get('body') ?? 'surfer1') as SurferBody, ...(q.get('board') ? { board: q.get('board')! } : {}) }))) throw new Error('the surfer did not load');
  walker.group.traverse((object) => { if (object instanceof Mesh) { object.castShadow = true; object.frustumCulled = false; } });
  scene.add(walker.group);
  walker.reset(new Vector3());
  walker.heading = heading;
  walker.runner!.reset(walker.position, heading);
  const pre = Number(q.get('pre') ?? 0);
  const walk = new Vector3(Math.sin(heading), 0, Math.cos(heading)).multiplyScalar(Number(q.get('pace') ?? 0.45));
  for (let t = 0; t < pre; t += DT) walker.update(DT, walk, terrain);
  for (let t = 0; t < (pre > 0 ? 0 : 0.5); t += DT) walker.update(DT, new Vector3(), terrain);
  const press = numbers('press', '0');
  const stick = (q.get('stick') ?? '').split(',').filter(Boolean).map((part) => part.split(':').map(Number));
  const at = numbers('at', '');
  if (at.length === 0) for (let t = Number(q.get('from') ?? 0); t <= Number(q.get('to') ?? 4) + 1e-6; t += Number(q.get('every') ?? 0.25)) at.push(t);
  const views = (q.get('views') ?? 'side').split(',');
  const camera = new PerspectiveCamera(Number(q.get('fov') ?? 32), 1, 0.05, 100);
  const cells: { label: string; image: HTMLCanvasElement }[][] = views.map(() => []);
  const none = new Vector3();
  const place = walker.position.clone();
  let t = 0;
  let next = 0;
  for (const moment of at) {
    while (t < moment - 1e-6) {
      if (next < press.length && t >= press[next] - 1e-6) { walker.sitting!.press(); next += 1; }
      walker.update(DT, stick.some(([from, long]) => t >= from && t < from + long) ? walk : none, terrain);
      t += DT;
    }
    walker.group.updateMatrixWorld(true);
    if (walker.sitting!.state === 'walk') place.copy(walker.position);
    const eye = place.clone();
    sun.position.copy(eye).add(new Vector3(2, 6, 2.5));
    sun.target.position.copy(eye);
    views.forEach((view, i) => {
      const middle = eye.clone().add(new Vector3(Number(q.get('across') ?? 0), Number(q.get('up') ?? 0.75), Number(q.get('ahead') ?? -0.1)).applyAxisAngle(new Vector3(0, 1, 0), heading));
      const far = Number(q.get('far') ?? 3.6);
      const from: Record<string, Vector3> = {
        side: new Vector3(1, 0.12, 0), board: new Vector3(-1, 0.25, 0), front: new Vector3(0, 0.15, 1), back: new Vector3(0, 0.25, -1), above: new Vector3(0, 1, -0.001),
        quarter: new Vector3(0.8, 0.35, 0.7), 'far quarter': new Vector3(-0.8, 0.45, 0.7),
      };
      if (view === 'game') camera.position.copy(eye).add(GAME.clone().applyAxisAngle(new Vector3(0, 1, 0), heading - Math.PI).multiplyScalar(0.72));
      else camera.position.copy(middle).add(from[view].clone().normalize().multiplyScalar(far).applyAxisAngle(new Vector3(0, 1, 0), heading));
      camera.lookAt(middle);
      renderer.render(scene, camera);
      const image = document.createElement('canvas');
      image.width = image.height = cell;
      image.getContext('2d')!.drawImage(renderer.domElement, 0, 0);
      cells[i].push({ label: `${moment.toFixed(2)} ${walker.sitting!.state} ${walker.sitting!.t.toFixed(2)}${views.length > 1 ? ` ${view}` : ''}`, image });
    });
  }
  const cols = Math.min(at.length, Number(q.get('cols') ?? 8));
  const rows = Math.ceil(at.length / cols);
  const out = document.createElement('canvas');
  out.width = cols * cell;
  out.height = rows * views.length * cell;
  const g = out.getContext('2d')!;
  g.font = '13px sans-serif';
  for (let r = 0; r < rows; r += 1) views.forEach((_, v) => {
    for (let c = 0; c < cols; c += 1) {
      const one = cells[v][r * cols + c];
      if (!one) continue;
      const [x, y] = [c * cell, (r * views.length + v) * cell];
      g.drawImage(one.image, x, y);
      g.fillStyle = 'rgba(0,0,0,0.6)';
      g.fillRect(x, y, g.measureText(one.label).width + 8, 18);
      g.fillStyle = '#fff';
      g.fillText(one.label, x + 4, y + 13);
    }
  });
  (window as unknown as { sheet: string }).sheet = out.toDataURL('image/jpeg', 0.88);
  status('done');
}

main().catch((error) => status(`error ${error?.stack ?? error}`));
