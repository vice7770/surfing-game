// Walk round 5 (from round 4's): stills of the beach walker (`?beachWalk=run`) at the gait's events, from the side and
// from his beach camera, `?walkGait=ref` against `?walkGait=smooth`. Served by the game's own vite server:
//   /docs/research/new-rider/beach/walk5/walk-sheet.html?bodies=surfer3&gaits=ref,smooth&pace=0.45&scene=events
// The finished sheet is left as a JPEG data URL in `window.sheet` (read over CDP), and the title reads `done`.
// scene=events: one stride from a left heel contact, at the gait's events (contact, the other toe-off, mid-stance,
//   heel off, the other contact, toe-off, the swing knee's peak, late swing), each row a body and a gait.
// scene=stride: the same stride at `&shares=0,10,45,52,58,62,68,78,92` percent of it.
// scene=startstop: from standing, four steps and a stop (the stick let go), every 0.25 s.
// scene=blend: the walk-to-jog change (pace 0.45 to 0.78 over 2 s), every 0.2 s.
// scene=arm: the free arm at its forward and back peaks for each `&arms=1,0.5` (the arm-swing range scale).
// scene=look: from a stand, then a long walk along the beach, every `&every=0.5` s for `&seconds=12` (the head's looks).
// scene=film: the first body twice side by side, `&gaits=smooth,human`, from the side and from his camera, `&seconds=8` of
//   real time from `&from=2` s at 30 pictures a second: `window.sheet` is then a WebM data URL.
// &sea=90 is the way to the sea in the pictures, deg to the walker's left (default 90).
// &views=side,his%20camera (default both). `window.compose(parts)` stacks images (data URLs) under titles, for the
// side-by-side with real frames (those are drawn by the driver from files kept outside the repo, never saved here).
import { AmbientLight, Color, DirectionalLight, GridHelper, Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer } from 'three';
import { DEFAULT_SURFER, type SurferBody } from '../../../../../src/game/SurferChoice';
import { BeachWalker } from '../../../../../src/scene/BeachWalker';
import { film } from '../walk8/webm';
import * as walkGaitModule from '../../../../../src/scene/walkGaitRef';

const q = new URLSearchParams(location.search);
const bodies = (q.get('bodies') ?? DEFAULT_SURFER.body).split(',') as SurferBody[];
const gaits = (q.get('gaits') ?? 'today').split(',');
const pace = Number(q.get('pace') ?? 0.45);
const scene_ = q.get('scene') ?? 'events';
const arms = (q.get('arms') ?? '1').split(',').map(Number);
const views = (q.get('views') ?? 'side,his camera').split(',') as ('side' | 'his camera' | 'front' | 'hand' | 'hand front' | 'head' | 'board' | 'feet' | 'foot' | 'feet his camera' | 'feet above')[];
const status = (text: string) => { document.title = text; document.getElementById('status')!.textContent = text; };
const CAMERA_OFFSET = new Vector3(-5.3, 2.45, -2.65);
/** `&cell=400` draws bigger stills; `&only=0,4` keeps those moments of `scene=events` (their place in the row). */
const cellSize = Number(q.get('cell') ?? 240);
const only = q.get('only')?.split(',').map(Number);
const KNOWN = ['ref', 'smooth', 'human'];
type Cell = { label: string; image: HTMLCanvasElement };
type Row = { title: string; cells: Cell[] };
const tuning = (walkGaitModule as unknown as { WALK_GAIT_TUNING?: { armSwing: number } }).WALK_GAIT_TUNING;

async function main() {
  const size = Math.max(320, cellSize);
  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(size, size);
  renderer.setPixelRatio(1);
  document.body.appendChild(renderer.domElement);
  const scene = new Scene();
  scene.background = new Color('#dfe6ec');
  scene.add(new AmbientLight('#ffffff', 1.4));
  const sun = new DirectionalLight('#ffffff', 2.2);
  sun.position.set(-3, 6, 4);
  scene.add(sun);
  const sand = new Mesh(new PlaneGeometry(400, 400), new MeshStandardMaterial({ color: '#b9a37a' }));
  sand.rotation.x = -Math.PI / 2;
  scene.add(sand);
  const grid = new GridHelper(400, 800, '#7d6a4a', '#9c8762');
  grid.position.y = 0.002;
  scene.add(grid);
  const terrain = { heightAt: () => 0, canWalk: () => true, firmnessAt: () => 1, sea: Number(q.get('sea') ?? 90) * Math.PI / 180 };
  const camera = new PerspectiveCamera(40, 1, 0.05, 200);
  // His camera's angle and place, zoomed in (its 55 deg view narrowed) so the walker fills the still.
  const hisCamera = new PerspectiveCamera(20, 1, 0.1, 300);
  const feetCamera = new PerspectiveCamera(10.5, 1, 0.1, 300);
  const aboveCamera = new PerspectiveCamera(26, 1, 2.15, 300);
  const rows: Row[] = [];
  const dt = 1 / 240;

  if (scene_ === 'film') {
    (window as unknown as { sheet: string }).sheet = await filmed(renderer, scene, terrain);
    status('done');
    return;
  }
  for (const body of bodies) {
    for (const gait of gaits) {
      for (const arm of scene_ === 'arm' ? arms : [1]) {
        if (tuning) tuning.armSwing = arm;
        const walker = new (BeachWalker as unknown as new (mode: string, gait?: string) => BeachWalker)('run', KNOWN.includes(gait) ? gait : 'today');
        if (!(await walker.setSurfer({ ...DEFAULT_SURFER, body }))) throw new Error('avatar failed to load');
        scene.add(walker.group);
        const stepper = walker.runner as unknown as { state: Record<'left' | 'right', { stance: boolean }>; idle: boolean; speed: number };
        const start = () => { walker.reset(new Vector3()); walker.heading = 0; walker.runner?.reset(walker.position, 0); };
        const snap = (label: string): Cell[] => {
          walker.group.updateMatrixWorld(true);
          const at = walker.position.clone();
          const hip = at.clone().add(new Vector3(0, 0.9, 0));
          const cells: Cell[] = [];
          for (const view of views) {
            let cam = camera;
            if (view === 'his camera') {
              // His camera sits behind the walker as it walks toward +Z (the game's offset, turned with the heading).
              cam = hisCamera;
              const off = CAMERA_OFFSET.clone().applyAxisAngle(new Vector3(0, 1, 0), walker.heading - Math.atan2(-CAMERA_OFFSET.x, -CAMERA_OFFSET.z));
              cam.position.copy(at).add(off);
              cam.lookAt(at.clone().add(new Vector3(0, 1, 0)));
            } else if (view === 'front') {
              cam.position.copy(hip).add(new Vector3(0, 0.1, 4));
              cam.lookAt(hip);
            } else if (view === 'hand' || view === 'hand front') {
              // Close on the free hand, from the walker's left or from ahead.
              const hand = walker.group.getObjectByName('mixamorigLeftHand')!.getWorldPosition(new Vector3());
              cam.position.copy(hand).add(view === 'hand' ? new Vector3(0.95, 0.1, 0) : new Vector3(0, 0.1, 0.95));
              cam.lookAt(hand);
            } else if (view === 'head') {
              // The head and shoulders from ahead.
              const head = at.clone().add(new Vector3(0, 1.45, 0));
              cam.position.copy(head).add(new Vector3(0, 0.1, 1.9));
              cam.lookAt(head);
            } else if (view === 'feet') {
              // Both feet, low from the walker's left.
              cam.position.copy(at).add(new Vector3(1.75, 0.32, 0));
              cam.lookAt(at.x, at.y + 0.22, at.z);
            } else if (view === 'foot') {
              // The left foot, close, from the walker's left at the sand.
              const toe = walker.group.getObjectByName('mixamorigLeftToeBase')!.getWorldPosition(new Vector3());
              cam.position.copy(toe).add(new Vector3(0.75, 0.08, -0.05));
              cam.lookAt(toe.x, toe.y + 0.04, toe.z - 0.05);
            } else if (view === 'feet his camera') {
              // Both feet, close, from where his camera is.
              cam = feetCamera;
              const off = CAMERA_OFFSET.clone().applyAxisAngle(new Vector3(0, 1, 0), walker.heading - Math.atan2(-CAMERA_OFFSET.x, -CAMERA_OFFSET.z));
              cam.position.copy(at).add(off);
              cam.lookAt(at.x, at.y + 0.18, at.z);
            } else if (view === 'feet above') {
              // Both feet from straight above, the way it walks up (the body hidden above the knees).
              cam = aboveCamera;
              cam.position.set(at.x, at.y + 2.6, at.z - 0.001);
              cam.lookAt(at);
            } else if (view === 'board') {
              // From the board's side.
              cam.position.copy(hip).add(new Vector3(-2.7, 0, 0));
              cam.lookAt(hip);
            } else {
              // From the walker's left, square to the walking line.
              cam.position.copy(hip).add(new Vector3(2.7, 0.0, 0));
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
        const name = `${body} ${KNOWN.includes(gait) ? `walkGait=${gait}` : 'today'}${scene_ === 'arm' ? ` arm x${arm}` : ''}`;
        const input = new Vector3(0, 0, pace);
        if (scene_ === 'events' || scene_ === 'stride' || scene_ === 'arm') {
          // A dry run: the events of one stride after 4 s of walking, as times.
          start();
          let t = 0;
          const was = { left: true, right: true };
          const ev: { t: number; name: string }[] = [];
          let l0 = -1;
          for (let i = 0; i < 8 / dt; i += 1) {
            walker.update(dt, input, terrain);
            t += dt;
            const s = stepper.state;
            if (t > 4) {
              if (s.left.stance && !was.left) { if (l0 < 0) { l0 = t; ev.push({ t, name: 'L heel contact' }); } else { ev.push({ t, name: 'next L contact' }); break; } }
              if (l0 >= 0) {
                if (!s.right.stance && was.right) ev.push({ t, name: 'R toe-off' });
                if (s.right.stance && !was.right) ev.push({ t, name: 'R heel contact' });
                if (!s.left.stance && was.left) ev.push({ t, name: 'L toe-off' });
              }
            }
            was.left = s.left.stance; was.right = s.right.stance;
          }
          const S = ev[ev.length - 1].t - l0;
          const at = (share: number) => l0 + share * S;
          const lOff = ev.find((e) => e.name === 'L toe-off')!.t;
          const moments = scene_ === 'stride' ? (q.get('shares') ?? '0,10,45,52,58,62,68,78,92').split(',').map((share) => ({ t: at(Number(share) / 100), name: 'left foot' }))
            : scene_ === 'arm'
            ? [{ t: ev.find((e) => e.name === 'R heel contact')!.t, name: 'free arm forward (R contact)' }, { t: l0 + S, name: 'free arm back (L contact)' }]
            : [ev[0], ev.find((e) => e.name === 'R toe-off')!, { t: at(0.3), name: 'L mid-stance' }, { t: at(0.45), name: 'L heel off' },
              ev.find((e) => e.name === 'R heel contact')!, { t: lOff, name: 'L toe-off' }, { t: at(0.73), name: 'L swing knee peak' }, { t: at(0.88), name: 'L late swing' }];
          start();
          t = 0;
          const cells: Cell[] = [];
          for (const [i, m] of moments.entries()) {
            if (only && !only.includes(i)) continue;
            while (t < m.t - 1e-9) { walker.update(dt, input, terrain); t += dt; }
            cells.push(...snap(`${name} | ${m.name} ${(((m.t - l0) / S) * 100).toFixed(0)} %`));
          }
          pushByView(rows, `${name}, pace ${pace} (${stepper.speed.toFixed(2)} m/s, stride ${S.toFixed(2)} s): one stride at the gait's events`, cells);
        } else if (scene_ === 'startstop') {
          start();
          let t = 0;
          const cells: Cell[] = [];
          let steps = 0;
          let stopAt = -1;
          for (let k = 0; k < 26; k += 1) {
            const target = k * 0.25;
            while (t < target - 1e-9) {
              const go = stopAt < 0;
              steps += walker.update(dt, go ? input : new Vector3(), terrain).length;
              t += dt;
              if (go && steps >= 4) stopAt = t;
            }
            cells.push(...snap(`${name} | ${t.toFixed(2)} s${stopAt >= 0 ? ` (let go at ${stopAt.toFixed(2)})` : ''}${stepper.idle ? ' still' : ''}`));
            if (stopAt >= 0 && stepper.idle && t > stopAt + 0.5) break;
          }
          pushByView(rows, `${name}: a start from standing, four steps, the stick let go at the 4th landing (every 0.25 s)`, cells);
        } else if (scene_ === 'blend') {
          start();
          let t = 0;
          const cells: Cell[] = [];
          for (let k = 0; k < 18; k += 1) {
            const target = 2 + k * 0.2;
            while (t < target - 1e-9) {
              const p = t < 2 ? 0.45 : 0.45 + 0.33 * Math.min(1, (t - 2) / 2);
              walker.update(dt, new Vector3(0, 0, p), terrain);
              t += dt;
            }
            cells.push(...snap(`${name} | ${t.toFixed(1)} s ${stepper.speed.toFixed(2)} m/s`));
          }
          pushByView(rows, `${name}: walk to jog (pace 0.45 to 0.78 from 2 to 4 s), every 0.2 s`, cells);
        }
        if (scene_ === 'look') {
          start();
          const every = Number(q.get('every') ?? 0.5);
          const cells: Cell[] = [];
          let t = 0;
          for (let k = 1; k * every <= Number(q.get('seconds') ?? 12); k += 1) {
            while (t < k * every - 1e-9) { walker.update(dt, input, terrain); t += dt; }
            cells.push(...snap(`${name} | ${t.toFixed(1)} s`));
          }
          pushByView(rows, `${name}: walking along the beach, every ${every} s`, cells);
        }
        walker.group.removeFromParent();
        status(`row ${rows.length}`);
      }
    }
  }
  if (tuning) tuning.armSwing = 1;
  (window as unknown as { sheet: string }).sheet = draw(rows, cellSize);
  status('done');
}

/** The same walker twice, side by side: from its left side above, from his camera below. */
async function filmed(renderer: WebGLRenderer, scene: Scene, terrain: Parameters<BeachWalker['update']>[2]): Promise<string> {
  const [w, h] = [640, 400];
  renderer.setSize(w, h);
  const canvas = document.createElement('canvas');
  canvas.width = 2 * w;
  canvas.height = 2 * h;
  const g = canvas.getContext('2d')!;
  const names: Record<string, string> = { smooth: 'today', human: 'new' };
  const walkers: { gait: string; walker: BeachWalker }[] = [];
  for (const gait of gaits) {
    const walker = new (BeachWalker as unknown as new (mode: string, gait?: string) => BeachWalker)('run', gait);
    if (!(await walker.setSurfer({ ...DEFAULT_SURFER, body: bodies[0] }))) throw new Error('avatar failed to load');
    walker.reset(new Vector3());
    walker.heading = 0;
    walker.runner?.reset(walker.position, 0);
    scene.add(walker.group);
    walkers.push({ gait, walker });
  }
  const side = new PerspectiveCamera(33, w / h, 0.05, 200);
  const his = new PerspectiveCamera(24, w / h, 0.1, 300);
  const input = new Vector3(0, 0, pace);
  const fps = 30;
  const advance = (seconds: number) => { for (let i = 0; i < Math.round(seconds * 240); i += 1) for (const { walker } of walkers) walker.update(1 / 240, input, terrain); };
  advance(Number(q.get('from') ?? 2));
  return film(canvas, Math.round(Number(q.get('seconds') ?? 8) * fps), fps, Number(q.get('bitrate') ?? 3.2e6), (i) => {
    if (i > 0) advance(1 / fps);
    for (const [k, { gait, walker }] of walkers.entries()) {
      for (const other of walkers) other.walker.group.visible = other.walker === walker;
      const at = walker.position;
      side.position.set(at.x + 3.7, at.y + 1, at.z);
      side.lookAt(at.x, at.y + 0.9, at.z);
      renderer.render(scene, side);
      g.drawImage(renderer.domElement, k * w, 0);
      // His camera's place and angle against the walker, turned with its heading, its view narrowed.
      const off = CAMERA_OFFSET.clone().applyAxisAngle(new Vector3(0, 1, 0), walker.heading - Math.atan2(-CAMERA_OFFSET.x, -CAMERA_OFFSET.z));
      his.position.copy(at).add(off);
      his.lookAt(at.x, at.y + 1, at.z);
      renderer.render(scene, his);
      g.drawImage(renderer.domElement, k * w, h);
      g.font = 'bold 22px sans-serif';
      g.fillStyle = '#1b1b1b';
      g.fillText(`${names[gait] ?? gait} (walkGait=${gait})`, k * w + 14, 30);
    }
    g.fillStyle = '#fff';
    g.fillRect(w - 1, 0, 2, 2 * h);
    if (i % 30 === 0) status(`film ${i}`);
  });
}

/** One row a view (the cells come in view order for each moment). */
function pushByView(rows: Row[], title: string, cells: Cell[]): void {
  for (const [i, view] of views.entries()) rows.push({ title: `${title} | ${view}${view === 'his camera' ? ' (zoomed)' : ''}`, cells: cells.filter((_, k) => k % views.length === i) });
}

function draw(rows: Row[], cell: number): string {
  const perLine = 9;
  const cols = Math.min(perLine, Math.max(...rows.map((r) => r.cells.length)));
  const head = 18, title = 26;
  const sheet = document.createElement('canvas');
  sheet.width = cell * cols;
  const lines = rows.map((r) => Math.ceil(r.cells.length / perLine));
  sheet.height = rows.reduce((s, _, i) => s + title + lines[i] * (cell + head), 0);
  const g = sheet.getContext('2d')!;
  g.fillStyle = '#111'; g.fillRect(0, 0, sheet.width, sheet.height);
  let y = 0;
  for (const [i, row] of rows.entries()) {
    g.fillStyle = '#fff'; g.font = 'bold 16px sans-serif'; g.fillText(row.title, 6, y + 19);
    y += title;
    for (const [j, c] of row.cells.entries()) {
      const x = (j % perLine) * cell, yy = y + Math.floor(j / perLine) * (cell + head);
      g.drawImage(c.image, x, yy + head, cell, cell);
      g.fillStyle = '#ddd'; g.font = '10px sans-serif'; g.fillText(c.label, x + 3, yy + 13);
    }
    y += lines[i] * (cell + head);
  }
  return sheet.toDataURL('image/jpeg', 0.85);
}

/** Stack images (data URLs) under titles at one width, for the side-by-side with real frames (driver only). */
async function compose(parts: { title: string; url: string }[], width = 1920): Promise<string> {
  const images = await Promise.all(parts.map((p) => new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = p.url;
  })));
  const title = 30;
  const heights = images.map((img) => Math.round(img.height * Math.min(1, width / img.width)));
  const c = document.createElement('canvas');
  c.width = width;
  c.height = heights.reduce((s, h) => s + h + title, 0);
  const g = c.getContext('2d')!;
  g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height);
  let y = 0;
  for (const [i, img] of images.entries()) {
    g.fillStyle = '#ffd34d'; g.font = 'bold 18px sans-serif'; g.fillText(parts[i].title, 8, y + 22);
    y += title;
    const s = Math.min(1, width / img.width);
    g.drawImage(img, 0, y, img.width * s, img.height * s);
    y += heights[i];
  }
  return c.toDataURL('image/jpeg', 0.85);
}
(window as unknown as { compose: typeof compose }).compose = compose;

main().catch((error) => status(`error ${error?.message ?? error}`));
