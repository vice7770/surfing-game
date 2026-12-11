// Walk-map round 1: stills of the game's beach walker (avatar, rig and board, flat sand, no sea) at the four moments
// of the right leg's step, from the side, from behind and from his beach camera, with the switch off or on.
// Served by the game's own vite server: /docs/research/new-rider/beach/walk-map/pose-tool/game-sheet.html?mode=full&save=<url>
// Each still is POSTed as a PNG data URL to <save>?name=<file> (the pose tool's server.mjs).
import { AmbientLight, Color, DirectionalLight, Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer } from 'three';
import { DEFAULT_SURFER } from '../../../../../../src/game/SurferChoice';
import { BeachWalker } from '../../../../../../src/scene/BeachWalker';
import { GAIT_EVENTS } from '../../../../../../src/scene/beachWalkMap';

const q = new URLSearchParams(location.search);
const mode = q.get('mode') === 'full' ? 'full' : 'codex';
const saveUrl = q.get('save') ?? 'http://localhost:5226/save';
const status = (text: string) => { document.title = text; document.getElementById('status')!.textContent = text; };

// The right leg's four moments, as the swinging foot and how far through its swing (the walker swings one foot per
// step, from the other's heel strike to its own): foot down, mid-stance, push-off, mid-swing.
const share = (phase: number) => (phase - GAIT_EVENTS.leftDown + 1) % 1 / 0.5;
const MOMENTS = [
  { name: 'R down', side: 'left', t: 0.0, video: 'ross 174, odintsov 134', ross: 174, odintsov: 130 },
  { name: 'R mid-stance', side: 'left', t: 0.69, video: 'ross 200, odintsov 180', ross: 200, odintsov: 180 },
  { name: 'R push-off', side: 'right', t: share(GAIT_EVENTS.rightOff), video: 'ross 153, odintsov 70', ross: 153, odintsov: 70 },
  { name: 'R mid-swing', side: 'right', t: share((GAIT_EVENTS.rightOff + GAIT_EVENTS.rightDown) / 2), video: 'ross 162, odintsov 80', ross: 162, odintsov: 80 },
] as const;

async function main() {
  const size = 640;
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
  const sand = new Mesh(new PlaneGeometry(60, 60), new MeshStandardMaterial({ color: '#d9c49a' }));
  sand.rotation.x = -Math.PI / 2;
  scene.add(sand);

  const walker = new BeachWalker(mode);
  if (!(await walker.setSurfer({ ...DEFAULT_SURFER }))) throw new Error('avatar failed to load');
  scene.add(walker.group);
  const terrain = { heightAt: () => 0, canWalk: () => true };
  walker.reset(new Vector3(0, 0, 0));
  // Walk away from his beach camera, as the stick does in the game (its offset from the walker is fixed in the world).
  const cameraOffset = new Vector3(-2.2, 2.45, 4.4);
  const input = cameraOffset.clone().setY(0).normalize().negate();
  const w = walker as unknown as { swing?: { side: string; elapsed: number; duration: number } };
  for (let i = 0; i < 240; i += 1) walker.update(1 / 60, input, terrain);

  const camera = new PerspectiveCamera(40, 1, 0.05, 100);
  const label = document.createElement('canvas');
  label.width = size; label.height = size;
  const g = label.getContext('2d')!;
  const stills = new Map<string, string>();
  for (const moment of MOMENTS) {
    // Step on to the moment.
    for (let i = 0; i < 400; i += 1) {
      walker.update(1 / 60, input, terrain);
      const swing = w.swing;
      if (swing && swing.side === moment.side && Math.abs(swing.elapsed / swing.duration - moment.t) < 0.6 / 60 / swing.duration + 1e-3) break;
    }
    walker.group.updateMatrixWorld(true);
    const at = walker.position.clone();
    const heading = walker.heading;
    const forward = new Vector3(Math.sin(heading), 0, Math.cos(heading));
    const left = new Vector3(Math.cos(heading), 0, -Math.sin(heading));
    const hip = at.clone().add(new Vector3(0, 0.9, 0));
    const views = {
      side: { from: hip.clone().addScaledVector(left, 3.4).add(new Vector3(0, 0.1, 0)), look: hip },
      rear: { from: hip.clone().addScaledVector(forward, -3.6).add(new Vector3(0, 0.25, 0)), look: hip },
      'his camera': { from: at.clone().add(cameraOffset), look: at.clone().add(new Vector3(0, 1, 0)) },
    };
    for (const [view, { from, look }] of Object.entries(views)) {
      camera.position.copy(from);
      camera.lookAt(look);
      renderer.render(scene, camera);
      g.drawImage(renderer.domElement, 0, 0);
      g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(0, 0, size, 30);
      g.fillStyle = '#fff'; g.font = '17px sans-serif';
      g.fillText(`beachWalk=${mode === 'full' ? 'full' : 'off (Codex)'} | ${moment.name} | ${view} | video: ${moment.video}`, 8, 21);
      const name = `game-${mode}-${moment.name.replace(/ /g, '')}-${view.replace(/ /g, '')}.png`;
      const png = label.toDataURL('image/png');
      stills.set(`${moment.name}|${view}`, png);
      await fetch(`${saveUrl}?name=${encodeURIComponent(name)}`, { method: 'POST', mode: 'no-cors', body: png });
      status(`saved ${name}`);
    }
  }
  if (q.get('sheet')) await sheet(stills);
  status(`done ${mode}`);
}

// One sheet: per moment, Ross's and Odintsov's frames with the model's skeleton, the game from the side, from behind
// and from his camera with the switch on, and his camera with it off. The video pictures and the switch-off stills
// are copied beside the page (same origin) by hand before the run: /walkmap-stills-tmp/.
async function sheet(stills: Map<string, string>) {
  const cell = 330, head = 26, cols = 6;
  const canvas = document.createElement('canvas');
  canvas.width = cell * cols; canvas.height = 40 + MOMENTS.length * (cell + head);
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#111'; g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif';
  g.fillText('Walk-map round 1: the videos against the game (?beachWalk=full), at the right leg\'s four moments; last column: the switch off (Codex)', 8, 27);
  const load = (src: string) => new Promise<HTMLImageElement>((resolve) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => resolve(img); img.src = src; });
  for (const [row, moment] of MOMENTS.entries()) {
    const key = moment.name.replace(/ /g, '');
    const cells: [string, string][] = [
      [`/walkmap-stills-tmp/overlay-ross-${moment.ross}.png`, `Ross frame ${moment.ross} (3/4 rear)`],
      [`/walkmap-stills-tmp/overlay-odintsov-${moment.odintsov}.png`, `Odintsov frame ${moment.odintsov} (rear)`],
      [stills.get(`${moment.name}|side`)!, `full: side`],
      [stills.get(`${moment.name}|rear`)!, `full: rear`],
      [stills.get(`${moment.name}|his camera`)!, `full: his camera`],
      [`/walkmap-stills-tmp/game-codex-${key}-hiscamera.png`, `off (Codex): his camera`],
    ];
    for (const [col, [src, caption]] of cells.entries()) {
      const img = await load(src);
      const x = col * cell, y = 40 + row * (cell + head);
      if (img.naturalWidth) {
        // The game stills carry a 30 px stamp; crop it off (the caption says the same).
        const top = col >= 2 ? 30 : 0;
        const sw = img.naturalWidth, sh = img.naturalHeight - top;
        const s = Math.min(cell / sw, cell / sh);
        g.drawImage(img, 0, top, sw, sh, x + (cell - sw * s) / 2, y + head, sw * s, sh * s);
      }
      g.fillStyle = '#fff'; g.font = '15px sans-serif';
      g.fillText(`${moment.name}: ${caption}`, x + 6, y + 18);
    }
  }
  await fetch(`${saveUrl}?name=walk-map-sheet.png`, { method: 'POST', mode: 'no-cors', body: canvas.toDataURL('image/png') });
}

main().catch((error) => status(`error ${error?.message ?? error}`));
