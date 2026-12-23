/**
 * Dev only: pictures of a ride on the steep test face, seen from the beach (`vertical-turn.html?<the game's switches>&spec=<json>&at=<seconds,seconds,…>`). The surfer, the board and the sky are the game's; the wave is
 * `SteepFace`'s own surface, drawn plainly. `size=360x460`, `eye=<m from the crest>,<m up>,<m along>`, `fov`; `every` steps through the ride by itself when `at` is `from:to:count`.
 */
import { BufferAttribute, BufferGeometry, CanvasTexture, DirectionalLight, DoubleSide, Mesh, MeshPhysicalMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, RepeatWrapping, Scene, Vector3, WebGLRenderer } from 'three';
import { surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { SURFER_BODIES } from '../game/SurferChoice';
import { buildBoardShape } from '../physics/boardShape';
import { createBoardMesh } from '../scene/BoardMesh';
import { BOARD_DESIGNS } from '../scene/board/boardDesigns';
import { SkinnedSurfer } from '../scene/character/SkinnedSurfer';
import { PhotoSky } from '../scene/PhotoSky';
import { RiderMotion } from '../scene/rig/riderMotion';
import { createRiderVisualState, readRiderSnapshot } from '../scene/rig/riderVisualState';
import { RIDER_SNAPSHOT, writeRiderSnapshot } from '../wave/SurfZoneRunner';
import { FaceRide, noseOf, type FaceSpec } from './faceRide';
import { sessionCues } from './ridingPoses';

const params = new URLSearchParams(location.search), DEG = 180 / Math.PI;
const spec = JSON.parse(params.get('spec')!) as FaceSpec;
const [W, H] = (params.get('size') ?? '360x460').split('x').map(Number);
const [far, up, along] = (params.get('eye') ?? '15,2.2,0').split(',').map(Number);
const given = params.get('at') ?? '0:2:6';
const times = given.includes(':') ? (([a, b, n]) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1)))(given.split(':').map(Number)) : given.split(',').map(Number);

/** Streaks along the water's own way up the face, faint. */
function streaks(): CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512);
  let s = 5; const next = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 260; i += 1) {
    const x = next() * 512, y = next() * 512, l = 40 + 160 * next(), dark = next() < 0.6;
    g.strokeStyle = dark ? `rgba(0,60,80,${0.05 + 0.1 * next()})` : `rgba(255,255,255,${0.5 * next()})`; g.lineWidth = 1 + 4 * next();
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 14 * next(), y + l / 3, x - 14 * next(), y + (2 * l) / 3, x + 20 * (next() - 0.5), y + l); g.stroke();
  }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8;
  return t;
}

async function main(): Promise<void> {
  const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, false) as unknown as Record<string, unknown>;
  const view = document.getElementById('view') as HTMLCanvasElement; view.width = W * times.length; view.height = H;
  const sheet = view.getContext('2d')!;
  const canvas = document.createElement('canvas');
  const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = 'srgb'; renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1.05; renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  const scene = new Scene(), sky = new PhotoSky(renderer), sun = new DirectionalLight();
  scene.add(sun, sun.target);
  await sky.loadManifest(); await sky.select(50, -25);
  const ride = new FaceRide(spec, config), { session, face } = ride;
  // The wave: its own rows, thinned, from 14 m behind the crest to 40 m in front of the foot, 80 m of it.
  const profile: [number, number, number][] = [[face.foot + 40, 0, 40]];
  const at = { d: 0, eta: 0, slope: 0, bend: 0, q: 0 };
  let run = 40;
  for (let d = face.foot, last: [number, number] = [face.foot + 1e-3, 0]; d > -14; d -= d > 0.6 ? 0.03 : d > -0.4 ? 0.004 : 0.1) { face.above(d, at); run += Math.hypot(d - last[0], at.eta - last[1]); last = [d, at.eta]; profile.push([d, at.eta, run]); }
  const cols = [-40, 40], pos: number[] = [], uv: number[] = [], index: number[] = [];
  profile.forEach(([d, y, s], i) => { for (const x of cols) { pos.push(x, y, d); uv.push(x / 3, s / 3); } if (i) { const k = 2 * i; index.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
  const geometry = new BufferGeometry(); geometry.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); geometry.setIndex(index); geometry.computeVertexNormals();
  const skin = streaks();
  const water = new MeshPhysicalMaterial({ color: '#17889b', roughness: 0.22, ior: 1.333, map: skin, side: DoubleSide, transparent: true, opacity: 0.82 });
  const wave = new Mesh(geometry, water); scene.add(wave);
  const sea = new Mesh(new PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ color: '#1d5d6b', roughness: 0.12, ior: 1.333 })); sea.position.y = -0.02; scene.add(sea);
  sky.applyTo(scene, [water, sea.material]); scene.background = sky.background!;
  sun.color.copy(sky.sunColor); sun.intensity = sky.sunIntensity; sun.position.copy(sky.sunDirection).multiplyScalar(40);
  const shape = buildBoardShape(), board = createBoardMesh(shape, BOARD_DESIGNS[0]); scene.add(board);
  const surfer = await SkinnedSurfer.load(`assets/surfers/${SURFER_BODIES[Number(params.get('surfer') ?? 0)].id}.glb`); surfer.setOutfit('fullsuit'); scene.add(surfer.group);
  const camera = new PerspectiveCamera(Number(params.get('fov') ?? 20), W / H, 0.05, 500);
  const motion = new RiderMotion(), state = createRiderVisualState(), pose = new Float64Array(8), snapshot = new Float64Array(RIDER_SNAPSHOT.length), nose = new Vector3();
  const place = () => { const x = session.board.position.x, crest = face.crestAt(ride.time); wave.position.set(x, 0, crest); skin.offset.set(x / 3, 0); sea.position.set(x, -0.02, crest + face.foot + 60 + 140); camera.position.set(x + along, up, crest + far); camera.lookAt(x, 1.35, crest); camera.updateMatrixWorld(); };
  const show = () => {
    session.board.position.toArray(pose, 0); session.board.orientation.toArray(pose, 3);
    writeRiderSnapshot(session, false, snapshot, new Vector3()); readRiderSnapshot(snapshot, pose, state); sessionCues(session, state);
    state.stroking = 0; state.steer = ride.steer; motion.update(state, ride.time); state.clock = ride.time;
    surfer.update(state, camera.position); board.position.copy(session.board.position); board.quaternion.copy(session.board.orientation);
  };
  place(); show();
  let k = 0;
  for (let n = 0; k < times.length && n < 900; n += 1) {
    while (k < times.length && ride.time >= times[k] - 1e-6) {
      renderer.render(scene, camera);
      sheet.drawImage(canvas, k * W, 0);
      noseOf(ride, nose);
      const stands = session.rider.attached, pitch = Math.asin(Math.max(-1, Math.min(1, nose.y))) * DEG;
      sheet.fillStyle = 'rgba(10,16,24,.62)'; sheet.fillRect(k * W, 0, W, 44); sheet.fillStyle = '#fff'; sheet.font = '600 15px system-ui';
      sheet.fillText(`${ride.time.toFixed(2)} s`, k * W + 8, 18); sheet.font = '13px system-ui'; sheet.fillText(stands ? `nose ${Math.abs(pitch).toFixed(0)}° ${pitch >= 0 ? 'up' : 'down'}, ${Math.round((100 * session.board.centerOfMass.y) / face.height)} % of the height` : 'fallen', k * W + 8, 36);
      if (k) { sheet.fillStyle = '#fff'; sheet.fillRect(k * W - 1, 0, 2, H); }
      k += 1;
    }
    ride.step(); place(); show();
  }
  document.title = 'ready';
}
main().catch((e) => { document.title = `failed ${e instanceof Error ? e.stack : e}`; });
