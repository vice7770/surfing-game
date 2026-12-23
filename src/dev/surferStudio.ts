import {
  Color, DirectionalLight, Euler, Mesh, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Quaternion,
  Scene, ShadowMaterial, Vector3, type Group, type WebGLRenderer,
} from 'three';
import { SUIT_COLORS } from '../game/SurferChoice';
import { buildBoardShape } from '../physics/boardShape';
import { createBoardMesh } from '../scene/BoardMesh';
import { BOARD_DESIGNS } from '../scene/board/boardDesigns';
import { SkinnedSurfer } from '../scene/character/SkinnedSurfer';
import { BONES } from '../scene/rig/humanoidBones';
import type { PhotoSky } from '../scene/PhotoSky';

/** A static fitting pose on a fresh instance. World directions keep the
 * hand on the rail despite different shoulder widths. No rider update. */
function carryBoard(group: Group, board: Group, first: boolean) {
  const bone = (name: string) => group.getObjectByName(name)!;
  const position = (name: string) => bone(name).getWorldPosition(new Vector3());
  function turn(name: string, rotation: Quaternion) {
    const joint = bone(name);
    const parent = joint.parent!.getWorldQuaternion(new Quaternion());
    joint.quaternion.premultiply(parent.clone().invert().multiply(rotation).multiply(parent));
    joint.updateMatrixWorld(true);
  }
  function tilt(name: string, x: number, y: number, z: number) {
    turn(name, new Quaternion().setFromEuler(new Euler(x, y, z)));
  }
  function aim(from: string, to: string, x: number, y: number, z: number) {
    const current = position(to).sub(position(from)).normalize();
    turn(from, new Quaternion().setFromUnitVectors(current, new Vector3(x, y, z).normalize()));
  }

  tilt(BONES.hips, 0.005, -0.05, -0.067);
  tilt(BONES.spine[0], 0.01, 0.04, 0.034);
  tilt(BONES.spine[1], -0.03, 0.02, 0.055);
  tilt(BONES.spine[2], 0, 0.1, 0.036);
  tilt(BONES.head, 0.04, first ? 0.30 : -0.23, first ? 0.01 : -0.13);
  aim(BONES.upLeg.left, BONES.leg.left, -0.08, -1, 0.32);
  aim(BONES.upLeg.right, BONES.leg.right, 0.04, -1, 0.015);
  aim(BONES.leg.left, BONES.foot.left, 0.075, -1, -0.065);
  aim(BONES.leg.right, BONES.foot.right, 0.05, -1, -0.1);
  aim(BONES.foot.left, BONES.toe.left, 0.21, -0.37, 1);
  aim(BONES.foot.right, BONES.toe.right, -0.21, -0.37, 1);
  aim(BONES.arm.right, BONES.foreArm.right, -0.225, -1, -0.12);
  aim(BONES.foreArm.right, BONES.hand.right, -0.095, -1, 0.28);
  aim(BONES.hand.right, BONES.fingers.right[2][0], -0.027, -1, 0.08);
  aim(BONES.arm.left, BONES.foreArm.left, 0.81, -1, -0.18);
  aim(BONES.foreArm.left, BONES.hand.left, -0.03, -1, 0.26);
  aim(BONES.hand.left, BONES.fingers.left[2][0], -0.01, -1, 0.12);
  for (const [base, middle] of BONES.fingers.left.slice(1)) {
    tilt(base, 0.04, 0, -0.41);
    tilt(middle, 0, 0, -0.615);
  }
  for (const [base, middle] of BONES.fingers.right.slice(1)) {
    tilt(base, 0.04, 0, 0.11);
    tilt(middle, 0, 0, 0.255);
  }
  group.position.y = 0.062 - Math.min(position(BONES.foot.left).y, position(BONES.foot.right).y);
  // A shorter board for the fitting pose only, leaving the ride board alone.
  board.scale.setScalar(0.875);
  board.position.set(0.214, 1.015, -0.153);
  board.rotation.set(0.083, 0.018, 1.69, 'YXZ');
  group.add(board);
}

/** Draw only when inspected. The gallery shares the game's rig, shaders,
 * clothes and contact maps. Lighting and camera are fixed for comparisons. */
export async function drawStudio(renderer: WebGLRenderer, sky: PhotoSky, canvas: HTMLCanvasElement, status: HTMLElement) {
  const scene = new Scene();
  sky.applyTo(scene, []);
  scene.background = new Color('#dedbd6');
  scene.environmentIntensity = 0.79;
  const camera = new PerspectiveCamera(24, 1, 0.04, 30);
  const floor = new Mesh(new PlaneGeometry(4, 4).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.26 }));
  // Fade the floor shadow before it hits the next model's viewport.
  floor.material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec2 vFloor;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvFloor = position.xz;');
    shader.fragmentShader = 'varying vec2 vFloor;\n' + shader.fragmentShader.replace(
      '#include <tonemapping_fragment>', 'gl_FragColor.a *= 1.0 - smoothstep(0.20, 0.78, length(vFloor));\n#include <tonemapping_fragment>');
  };
  floor.receiveShadow = true;
  const key = new DirectionalLight('#fff2de', 2.3);
  key.position.set(-1.7, 4.3, 4.1);
  key.target.position.y = 0.92;
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.00015;
  key.shadow.normalBias = 0.002;
  key.shadow.radius = 6;
  Object.assign(key.shadow.camera, { left: -1.25, right: 1.25, top: 1.25, bottom: -1.25, near: 0.2, far: 12 });
  key.shadow.camera.updateProjectionMatrix();
  const rim = new DirectionalLight('#ffe9cc', 1.25);
  rim.position.set(2, 3, -2);
  scene.add(key, key.target, rim, floor);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const surfers = await Promise.all(['surfer1', 'surfer2'].map(id => SkinnedSurfer.load('assets/surfers/' + id + '.glb')));
  const boards = surfers.map(({ group }, i) => {
    const board = createBoardMesh(buildBoardShape(), BOARD_DESIGNS[i + 1]);
    carryBoard(group, board, i === 0);
    group.getObjectByName('LOD1')!.visible = false;
    scene.add(group);
    return board;
  });
  const params = new URLSearchParams(location.search);
  let portrait = params.has('portrait');
  let wet = params.has('wet');
  let suit = params.has('suit');
  let angle = 0;
  let lastX = 0;
  function dress() {
    surfers.forEach((s, i) => {
      s.setOutfit(suit ? 'fullsuit' : 'rashGuard', { accent: new Color(i ? SUIT_COLORS.teal : SUIT_COLORS.coral) });
      s.resetOcean();
      s.updateOcean(0, () => wet ? 3 : -1, 0);
      s.resetMotion();
    });
  }
  function draw() {
    const width = portrait ? 800 : 1100, height = portrait ? 860 : 1360;
    if (canvas.width !== 2 * width || canvas.height !== height) renderer.setSize(2 * width, height, false);
    renderer.setScissorTest(true);
    camera.aspect = width / height;
    camera.fov = portrait ? 22 : 24.6;
    camera.updateProjectionMatrix();
    surfers.forEach(({ group }, i) => {
      surfers.forEach(s => s.group.visible = s.group === group);
      boards[i].visible = !portrait;
      group.rotation.y = angle + (portrait ? (i ? 0.30 : -0.33) : (i ? 0.46 : -0.70));
      group.updateMatrixWorld(true);
      const target = new Vector3(0.20 * Math.cos(group.rotation.y) - 0.09 * Math.sin(group.rotation.y), 0.85, 0);
      if (portrait) {
        group.getObjectByName(BONES.head)!.getWorldPosition(target);
        target.y += 0.018;
      }
      camera.position.copy(target).add(portrait ? new Vector3(0, 0.025, 1.48) : new Vector3(0, 0.49, 4.41));
      camera.lookAt(target);
      renderer.setViewport(i * width, 0, width, height);
      renderer.setScissor(i * width, 0, width, height);
      renderer.render(scene, camera);
    });
  }
  const nav = status.parentElement!;
  const back = document.createElement('a');
  back.href = '?sky=midday';
  back.textContent = 'Surfer sheet';
  nav.replaceChildren(back);
  function toggle(label: string, value: () => boolean, action: () => void) {
    const button = document.createElement('button');
    button.textContent = label;
    button.setAttribute('aria-pressed', String(value()));
    button.onclick = () => {
      action();
      button.setAttribute('aria-pressed', String(value()));
      draw();
    };
    nav.append(button);
  }
  toggle('Close-up', () => portrait, () => { portrait = !portrait; });
  toggle('Soaked', () => wet, () => { wet = !wet; dress(); });
  toggle('Wetsuit', () => suit, () => { suit = !suit; dress(); });
  nav.append(' Drag or use the arrow keys to rotate');
  canvas.style.cssText = 'touch-action:none;cursor:grab;max-height:calc(100vh - 60px);object-fit:contain;';
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'Two female surfers. Use left and right arrows to rotate.');
  canvas.onpointerdown = e => {
    lastX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = e => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    angle += 2 * Math.PI * (e.clientX - lastX) / canvas.clientWidth;
    lastX = e.clientX;
    draw();
  };
  canvas.onkeydown = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    angle += (e.key === 'ArrowLeft' ? -1 : 1) * Math.PI / 8;
    draw();
  };
  dress();
  draw();
  Object.assign(window, { sheetReady: true });
}
