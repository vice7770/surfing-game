/**
 * Dev only: pictures of a ride on the steep test face, seen from the beach (`vertical-turn.html?<the game's switches>&spec=<json>&at=<seconds,seconds,…>`). The surfer, the board and the sky are the game's; the wave is
 * `SteepFace`'s or `SteepStrip`'s own surface, drawn plainly, the strip's foam as a white band. With `stiff=1` the spec is `stiffRide`'s: the surfer who can't fall. `size=360x460`, `eye=<m from the crest>,<m up>,<m along>`, `fov`; `every` steps through the ride by itself when `at` is `from:to:count`.
 */
import { BufferAttribute, BufferGeometry, CanvasTexture, DirectionalLight, DoubleSide, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, NeutralToneMapping, PerspectiveCamera, Plane, PlaneGeometry, RepeatWrapping, Scene, Vector3, WebGLRenderer } from 'three';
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
import { SteepFace } from '../wave/pool/SteepFace';
import { SteepStrip } from '../wave/pool/SteepStrip';
import { FaceRide, RIDER_KEYS, type FaceSpec } from './faceRide';
import { sessionCues } from './ridingPoses';
import { StiffRide, type StiffSpec } from './stiffRide';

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

const options = (config: Record<string, unknown>): Record<string, unknown> => Object.fromEntries(RIDER_KEYS.filter((k) => config[k] !== undefined).map((k) => [k, config[k]]));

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
  const stiff = params.has('stiff') ? new StiffRide(spec as unknown as StiffSpec, options(config)) : undefined;
  const ride = stiff ? undefined : new FaceRide(spec, config), session = ride?.session ?? stiff!.session, face = (ride ?? stiff!).face, strip = face instanceof SteepStrip ? face : undefined;
  // The wave: rows from 40 m in front of the foot to 14 m behind the crest, as many up the front for every place along the crest, so that they join.
  const at = { d: 0, eta: 0, slope: 0, bend: 0, q: 0 }, ROWS = 300, BACK = 80;
  const profile = (one: SteepFace): [number, number, number][] => {
    const line: [number, number, number][] = [];
    let run = 0;
    for (let d = one.foot, last: [number, number] = [one.foot, 0]; d > 0; d -= d > 0.6 ? 0.03 : 0.004) { one.above(d, at); run += Math.hypot(d - last[0], at.eta - last[1]); last = [d, at.eta]; line.push([d, at.eta, run]); }
    const rows: [number, number, number][] = [[one.foot + 40, 0, -40]];
    for (let i = 0, k = 0; i <= ROWS; i += 1) { const want = (run * i) / ROWS; while (k < line.length - 1 && line[k][2] < want) k += 1; rows.push([line[k][0], line[k][1], want]); }
    for (let i = 0; i <= BACK; i += 1) { const d = -14 * (i / BACK) ** 2; one.above(d, at); rows.push([d, at.eta, run - d]); }
    return rows;
  };
  const cols: [number, SteepFace][] = strip ? [[-40, strip.faces[0]], ...strip.faces.map((f, i): [number, SteepFace] => [-2 + i * 0.25, f]), [60, strip.faces[strip.faces.length - 1]]] : [[-40, face as SteepFace], [40, face as SteepFace]];
  const pos: number[] = [], uv: number[] = [], tint: number[] = [], index: number[] = [];
  cols.forEach(([s, one], i) => {
    const rows = profile(one), n = rows.length, x = s * (strip ? strip.side : 1), foam = strip ? Math.max(0, Math.min(1, 0.4 - s)) : 0;
    rows.forEach(([d, y, run], k) => { pos.push(x, y, d); uv.push(x / 3, run / 3); tint.push(1 + 95 * foam, 1 + 2.4 * foam, 1 + 1.6 * foam); if (i && k) { const q = i * n + k; index.push(q - 1, q, q - n - 1, q - n - 1, q, q - n); } });
  });
  const geometry = new BufferGeometry(); geometry.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); geometry.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3)); geometry.setIndex(index); geometry.computeVertexNormals();
  const skin = streaks();
  const water = new MeshPhysicalMaterial({ color: '#17889b', roughness: 0.22, ior: 1.333, map: skin, vertexColors: true, side: DoubleSide, transparent: true, opacity: 0.82 });
  const wave = new Mesh(geometry, water); scene.add(wave);
  const sea = new Mesh(new PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ color: '#1d5d6b', roughness: 0.12, ior: 1.333 })); sea.position.y = -0.02; scene.add(sea);
  sky.applyTo(scene, [water, sea.material]); scene.background = sky.background!;
  sun.color.copy(sky.sunColor); sun.intensity = sky.sunIntensity; sun.position.copy(sky.sunDirection).multiplyScalar(40);
  const shape = buildBoardShape(), board = createBoardMesh(shape, BOARD_DESIGNS[0]); scene.add(board);
  const surfer = await SkinnedSurfer.load(`assets/surfers/${SURFER_BODIES[Number(params.get('surfer') ?? 0)].id}.glb`); surfer.setOutfit('fullsuit'); scene.add(surfer.group);
  // `cut=<m>`: from the side, along the crest: the water between the eye and the surfer is taken away and the wave is cut through that far behind them, so that the wall and the board on it show in profile.
  const cut = params.has('cut') && strip ? Number(params.get('cut')) || 0.5 : 0, knife = new Plane(new Vector3(1, 0, 0), 0), slice = new BufferGeometry(), SLICE = 160;
  if (cut && strip) {
    renderer.localClippingEnabled = true; water.clippingPlanes = [knife];
    const faces: number[] = []; for (let i = 1; i < SLICE; i += 1) { const q = 2 * i; faces.push(q - 2, q - 1, q, q, q - 1, q + 1); }
    slice.setAttribute('position', new BufferAttribute(new Float32Array(SLICE * 6), 3)); slice.setIndex(faces);
    const flat = new Mesh(slice, new MeshBasicMaterial({ color: '#0f5f74', side: DoubleSide, transparent: true, opacity: 0.86 })); flat.frustumCulled = false; scene.add(flat);
  }
  /** The cut through the wave where the surfer is, from 5 m in front of the crest to 3 m behind it. */
  const carve = (x: number, crest: number): void => {
    if (!cut || !strip) return;
    const s = strip.along(x, now()) - cut, at2 = x - strip.side * cut, p = slice.getAttribute('position') as BufferAttribute;
    knife.normal.set(-strip.side, 0, 0); knife.constant = strip.side * at2;
    // Closer together where the wall is steep.
    for (let i = 0; i < SLICE; i += 1) { const u = (2 * i) / (SLICE - 1) - 1, d = u < 0 ? -3 * u * u : 5 * u * u; p.setXYZ(2 * i, at2, strip.above(d, s), crest + d); p.setXYZ(2 * i + 1, at2, -0.7, crest + d); }
    p.needsUpdate = true;
  };
  const camera = new PerspectiveCamera(Number(params.get('fov') ?? 20), W / H, 0.05, 500);
  const motion = new RiderMotion(), state = createRiderVisualState(), pose = new Float64Array(8), snapshot = new Float64Array(RIDER_SNAPSHOT.length), nose = new Vector3();
  const now = () => (ride ?? stiff!).time;
  const place = () => {
    const x = session.board.position.x, crest = face.crestAt(now());
    // The strip's surface goes with its foam; the plain face with the surfer. The streaks stay with the water.
    wave.position.set(strip ? -strip.side * (strip.foam - strip.peel * now()) : x, 0, crest); skin.offset.set(wave.position.x / 3, 0); sea.position.set(x, -0.02, crest + (face as SteepFace).foot + 60 + 140);
    if (cut && strip) { carve(x, crest); camera.position.set(x + strip.side * 15, 1.5, crest + 0.9); camera.lookAt(x, 1.35, crest + 0.9); camera.updateMatrixWorld(); return; }
    camera.position.set(x + along, up, crest + far); camera.lookAt(x, 1.35, crest); camera.updateMatrixWorld();
  };
  const show = () => {
    session.board.position.toArray(pose, 0); session.board.orientation.toArray(pose, 3);
    writeRiderSnapshot(session, false, snapshot, new Vector3()); readRiderSnapshot(snapshot, pose, state); sessionCues(session, state);
    state.stroking = 0; state.steer = ride?.steer ?? 0; motion.update(state, now()); state.clock = now();
    surfer.update(state, camera.position); board.position.copy(session.board.position); board.quaternion.copy(session.board.orientation);
  };
  place(); show();
  let k = 0;
  for (let n = 0; k < times.length && n < 900; n += 1) {
    while (k < times.length && now() >= times[k] - 1e-6) {
      renderer.render(scene, camera);
      sheet.drawImage(canvas, k * W, 0);
      nose.set(0, 0, 1).applyQuaternion(session.board.orientation);
      const stands = session.rider.attached, pitch = Math.asin(Math.max(-1, Math.min(1, nose.y))) * DEG;
      sheet.fillStyle = 'rgba(10,16,24,.62)'; sheet.fillRect(k * W, 0, W, 44); sheet.fillStyle = '#fff'; sheet.font = '600 15px system-ui';
      sheet.fillText(`${now().toFixed(2)} s`, k * W + 8, 18); sheet.font = '13px system-ui'; sheet.fillText(stands ? `nose ${Math.abs(pitch).toFixed(0)}° ${pitch >= 0 ? 'up' : 'down'}, ${Math.round((100 * session.board.centerOfMass.y) / face.height)} % of the height` : 'fallen', k * W + 8, 36);
      if (k) { sheet.fillStyle = '#fff'; sheet.fillRect(k * W - 1, 0, 2, H); }
      k += 1;
    }
    (ride ?? stiff!).step(); place(); show();
  }
  document.title = 'ready';
}
main().catch((e) => { document.title = `failed ${e instanceof Error ? e.stack : e}`; });
