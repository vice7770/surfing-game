/**
 * The page that draws the strips: the game's own skinned surfer and board, posed from a recorded ride (`record-rides.ts`) as the page
 * poses them, on a plain ground. Bundled into one file with the ride and the model inside (`make-strips.mjs`), so it needs no server.
 * `window.strip(spec)` draws one row and returns a PNG.
 */
import { AmbientLight, Color, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Vector3, WebGLRenderer } from 'three';
import { SETTLE_TIME, standRiseTime } from '../../../../../src/physics/AttachedRider';
import { buildBoardShape } from '../../../../../src/physics/boardShape';
import { createBoardMesh } from '../../../../../src/scene/BoardMesh';
import { SkinnedSurfer } from '../../../../../src/scene/character/SkinnedSurfer';
import { RiderMotion } from '../../../../../src/scene/rig/riderMotion';
import { createRiderVisualState, readRiderSnapshot } from '../../../../../src/scene/rig/riderVisualState';
import { RIG_SWITCHES } from '../../../../../src/scene/rig/stanceBlend';

/** `from` and `step` s after the stand, or `times`; `side`: the camera's bearing off the board's nose at `from`, degrees (90 its left). */
interface Spec { times?: number[]; look?: number; script: string; wave: number; from: number; step: number; count: number; side: number; width: number; height: number; distance: number; fov?: number }
const data = (globalThis as any).RIDES;
Object.assign(RIG_SWITCHES, { twistHips: 'whole', turnLead: 'on', turnTrunk: 'into' });

(globalThis as any).strip = async (spec: Spec): Promise<string> => {
  const ride = data.rides.find((r: any) => r.script === spec.script && r.wave === spec.wave);
  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.toneMapping = NeutralToneMapping;
  renderer.setPixelRatio(1);
  renderer.setSize(spec.width, spec.height, false);
  const scene = new Scene();
  scene.background = new Color('#c9d3d8');
  const sun = new DirectionalLight('#fff4e4', 2.6);
  scene.add(sun, sun.target, new HemisphereLight('#eef4f8', '#8fa5ac', 3.2), new AmbientLight('#ffffff', 1.2));
  const surfer = await SkinnedSurfer.load((globalThis as any).MODEL);
  surfer.lodDistance = 1e9;
  scene.add(surfer.group);
  const board = createBoardMesh(buildBoardShape());
  scene.add(board);
  const camera = new PerspectiveCamera(spec.fov ?? 24, spec.width / spec.height, 0.05, 100);
  const sheet = document.createElement('canvas');
  sheet.width = spec.width * spec.count;
  sheet.height = spec.height;
  const ink = sheet.getContext('2d')!;
  const motion = new RiderMotion();
  const state = createRiderVisualState();
  const gentle = /standRise=gentle/.test(data.search);
  state.rise = gentle ? standRiseTime('gentle') : SETTLE_TIME;
  state.riseGentle = gentle;
  // The sea about the board as the ride had it (5 m across), a plain matt surface.
  const patch = new Mesh(new PlaneGeometry(5, 5, 10, 10).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: '#5f8f9c', roughness: 0.75, transparent: true, opacity: 0.85 }));
  patch.visible = false;
  scene.add(patch);
  let shot = 0;
  let bearing: Vector3 | undefined;
  for (const f of ride.frames) {
    readRiderSnapshot(f.rider.map((x: number | null) => x ?? Number.NaN), f.board, state);
    state.stance = 'regular';
    state.look = state.steer = f.look;
    motion.update(state, f.t);
    state.clock = f.t;
    surfer.update(state, camera.position);
    if (f.sea) {
      const place = patch.geometry.getAttribute('position');
      for (let i = 0; i < 121; i += 1) place.setXYZ(i, f.board[0] + ((i % 11) - 5) * 0.5, f.sea[i], f.board[2] + (Math.floor(i / 11) - 5) * 0.5);
      place.needsUpdate = true;
      patch.geometry.computeVertexNormals();
      patch.frustumCulled = false;
      patch.visible = true;
    }
    const t = f.t - ride.stand;
    if (shot >= spec.count || t < (spec.times?.[shot] ?? spec.from + shot * spec.step) - 1e-6) continue;
    const at = new Vector3().fromArray(f.board, 0);
    const turn = new Quaternion().fromArray(f.board, 3);
    board.position.copy(at);
    board.quaternion.copy(turn);
    if (!bearing) {
      const nose = new Vector3(0, 0, 1).applyQuaternion(turn).setY(0).normalize();
      bearing = nose.applyAxisAngle(new Vector3(0, 1, 0), (spec.side * Math.PI) / 180);
    }
    const middle = at.clone().add(new Vector3(0, spec.look ?? 0.8, 0));
    camera.position.copy(middle).addScaledVector(bearing, spec.distance).add(new Vector3(0, spec.distance * 0.12, 0));
    camera.lookAt(middle);
    sun.position.copy(middle).addScaledVector(bearing, 4).add(new Vector3(2, 6, 1));
    sun.target.position.copy(middle);
    sun.target.updateMatrixWorld();
    renderer.render(scene, camera);
    ink.drawImage(renderer.domElement, shot * spec.width, 0);
    shot += 1;
  }
  renderer.dispose();
  return sheet.toDataURL('image/jpeg', 0.9);
};
(globalThis as any).ready = true;
