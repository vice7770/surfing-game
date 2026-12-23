/**
 * The page behind `make-pose-sheets.mjs`: for every picture of a fitted clip the points as read, the stick figure, the game's own surfer in
 * the same pose from the same side, and (for the scratch only) the clip's picture. `window.sheet(spec)` returns an image.
 */
import { AmbientLight, Color, DirectionalLight, HemisphereLight, NeutralToneMapping, PerspectiveCamera, Quaternion, Scene, Vector3, WebGLRenderer, type Bone } from 'three';
import { buildBoardShape } from '../../../../../src/physics/boardShape';
import { createBoardMesh } from '../../../../../src/scene/BoardMesh';
import { SkinnedSurfer } from '../../../../../src/scene/character/SkinnedSurfer';
import { BONES } from '../../../../../src/scene/rig/humanoidBones';
import { I, NAMES, body, seen, toCamera } from './pose-body';
import { stickFigure, type View } from './pose-stick';

/** `parts`: rows of the sheet, of `points`, `stick`, `surfer`, `clip`. `turn`: our surfer seen from that many degrees further round. `about`: only `wide` m about that joint. */
interface Spec { fit?: number; title?: string; hands?: boolean; pictures: number[]; parts: string[]; cell: number; columns: number; turn?: number; about?: string; wide?: number; label?: string; clipPictures?: Record<string, { url: string; x: number; y: number; k: number }> }
let fit = (globalThis as any).FITS[0];
const LINES = [['crown', 'chin'], ['neck', 'shoulderF', 'elbowF', 'wristF', 'fingersF'], ['neck', 'shoulderR', 'elbowR', 'wristR', 'fingersR'], ['neck', 'hipF', 'kneeF', 'ankleF', 'toesF'], ['neck', 'hipR', 'kneeR', 'ankleR', 'toesR'], ['railL', 'railR']];

const draw = async (spec: Spec): Promise<HTMLCanvasElement> => {
  fit = (globalThis as any).FITS[spec.fit ?? 0];
  const { cell } = spec;
  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.toneMapping = NeutralToneMapping; renderer.setPixelRatio(1); renderer.setSize(cell, cell, false);
  const scene = new Scene();
  scene.background = new Color('#c9d3d8');
  const sun = new DirectionalLight('#fff4e4', 2.6);
  scene.add(sun, sun.target, new HemisphereLight('#eef4f8', '#8fa5ac', 3.2), new AmbientLight('#ffffff', 1.2));
  const surfer = await SkinnedSurfer.load((globalThis as any).MODEL);
  surfer.lodDistance = 1e9;
  scene.add(surfer.group);
  const board = createBoardMesh(buildBoardShape());
  scene.add(board);
  const bones = new Map<string, Bone>();
  surfer.group.traverse((o) => { if ((o as Bone).isBone) bones.set(o.name, o as Bone); });
  surfer.group.traverse((o) => { if (o.name === 'LOD1') o.visible = false; if (o.name === 'LOD0') o.visible = true; });
  const camera = new PerspectiveCamera(20, 1, 1, 2000);
  const columns = Math.min(spec.columns, spec.pictures.length), bands = Math.ceil(spec.pictures.length / columns), head = 18;
  const canvas = document.createElement('canvas');
  canvas.width = columns * cell; canvas.height = bands * (spec.parts.length * cell + head);
  const ink = canvas.getContext('2d')!;
  ink.fillStyle = '#ffffff'; ink.fillRect(0, 0, canvas.width, canvas.height);
  for (const [n, t] of spec.pictures.entries()) {
    const x = new Float64Array(fit.xs[t]), pic = fit.pics[t], frame = fit.frames[t];
    const px = Math.exp(x[I.scale]);
    // A square of 2.3 m about the body, in the clip's own pixels (mirrored back).
    const wide = (spec.wide ?? 2.3) * px, W = fit.source[0];
    const mirror = fit.mirrored ? W : undefined;
    const points = Object.entries(pic.p).filter(([k, v]) => v && !/^board|^rail/.test(k)).map(([, v]) => v as number[]);
    const middle0 = spec.about ? seen(x, toCamera(x), body(x).p[spec.about]) : undefined;
    const cx = middle0 ? middle0[0] : (Math.min(...points.map((v) => v[0])) + Math.max(...points.map((v) => v[0]))) / 2, cy = middle0 ? middle0[1] : (Math.min(...points.map((v) => v[1])) + Math.max(...points.map((v) => v[1]))) / 2 + 0.15 * px;
    const view: View = { k: cell / wide, ox: (mirror === undefined ? cx : W - cx) - wide / 2, oy: cy - wide / 2, mirror };
    const left = (n % columns) * cell, top = Math.floor(n / columns) * (spec.parts.length * cell + head);
    ink.fillStyle = '#222'; ink.font = '13px sans-serif'; ink.fillText(`${pic.t.toFixed(2)} s`, left + 4, top + 13);
    for (const [row, part] of spec.parts.entries()) {
      ink.save(); ink.translate(left, top + head + row * cell); ink.beginPath(); ink.rect(0, 0, cell - 2, cell - 2); ink.clip();
      if (part === 'clip') {
        const c = spec.clipPictures?.[t];
        if (c) { const image = new Image(); image.src = c.url; await image.decode(); ink.drawImage(image, (c.x - view.ox) * view.k, (c.y - view.oy) * view.k, (image.width / c.k) * view.k, (image.height / c.k) * view.k); }
      } else if (part === 'stick') { ink.fillStyle = '#f4f6f7'; ink.fillRect(0, 0, cell, cell); stickFigure(ink, x, view, 1, spec.hands ? fit.hands[t] : undefined); }
      if (part === 'surfer') {
        NAMES.forEach((name, i) => bones.get(name)!.quaternion.fromArray(frame.local[i]));
        bones.get(BONES.hips)!.position.fromArray(frame.hips);
        // Collar bones and arms hang from bones the fit doesn't pose otherwise; the rest stays as at rest.
        board.position.set(0, 0, 0); board.quaternion.fromArray(frame.quaternion);
        surfer.group.updateMatrixWorld(true);
        const cam = new Quaternion(...toCamera(x)).invert();
        if (spec.turn) cam.premultiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), (spec.turn * Math.PI) / 180));
        const far = x[I.close] > 0.02 ? 1 / x[I.close] : 150;
        camera.quaternion.copy(cam); camera.position.copy(new Vector3(0, 0, far).applyQuaternion(cam));
        camera.near = Math.max(0.1, far - 4); camera.far = far + 4;
        // The board's middle sits at (tx, ty) of the clip's picture: the lens' axis goes there, the cell is a part of that view.
        const full = 4 * wide;
        camera.fov = (2 * Math.atan(full / 2 / (px * far)) * 180) / Math.PI; camera.aspect = 1;
        const ox = cx - wide / 2, oy = cy - wide / 2;
        const middle: [number, number] = spec.turn ? [ox + wide / 2 - x[I.tx], 0.62 * -px + 0.05 * wide] : [ox + wide / 2 - x[I.tx], oy + wide / 2 - x[I.ty]];
        const s = cell / wide;
        camera.setViewOffset(full * s, full * s, (full / 2 + (spec.turn ? 0 : middle[0]) - wide / 2) * s, (full / 2 + middle[1] - wide / 2) * s, cell, cell);
        camera.updateProjectionMatrix();
        sun.position.copy(camera.position).add(new Vector3(20, 90, 0)); sun.target.position.set(0, 0.6, 0); sun.target.updateMatrixWorld();
        renderer.render(scene, camera);
        if (mirror !== undefined) { ink.translate(cell, 0); ink.scale(-1, 1); }
        ink.drawImage(renderer.domElement, 0, 0);
        if (mirror !== undefined) { ink.translate(cell, 0); ink.scale(-1, 1); }
      }
      if (part === 'points' || part === 'clip') {
        const at = (v: number[]): [number, number] => [((mirror === undefined ? v[0] : mirror - v[0]) - view.ox) * view.k, (v[1] - view.oy) * view.k];
        if (part === 'points') { ink.fillStyle = '#f4f6f7'; ink.fillRect(0, 0, cell, cell); ink.globalAlpha = 0.35; stickFigure(ink, x, view, 0.6); ink.globalAlpha = 1;
          for (const [i, line] of LINES.entries()) { ink.beginPath(); let on = false; for (const k of line) { const v = pic.p[k]; if (!v) continue; if (on) ink.lineTo(...at(v)); else ink.moveTo(...at(v)); on = true; } ink.strokeStyle = ['#30363d', '#a3240f', '#123f8c', '#a3240f', '#123f8c', '#3c8c40'][i]; ink.lineWidth = 1.5; ink.stroke(); }
          for (const [k, v] of Object.entries(pic.p) as [string, number[] | null][]) if (v) { ink.beginPath(); ink.arc(...at(v), v[2] >= 2 ? 3 : 2, 0, 7); ink.fillStyle = k.startsWith('board') ? '#3c8c40' : '#111'; ink.fill(); } }
      }
      ink.restore();
    }
  }
  renderer.dispose();
  return canvas;
};
/** One sheet, or several (of several clips) under each other, each with its title. */
(globalThis as any).sheet = async (spec: Spec | { stack: Spec[] }): Promise<string> => {
  if (!('stack' in spec)) return (await draw(spec)).toDataURL('image/jpeg', 0.92);
  const all: HTMLCanvasElement[] = [];
  for (const s of spec.stack) all.push(await draw(s));
  const canvas = document.createElement('canvas'), ink = canvas.getContext('2d')!, line = 24;
  canvas.width = Math.max(...all.map((c) => c.width)); canvas.height = all.reduce((h, c) => h + c.height + line, 0);
  ink.fillStyle = '#ffffff'; ink.fillRect(0, 0, canvas.width, canvas.height); ink.font = 'bold 15px sans-serif'; ink.fillStyle = '#111';
  let y = 0;
  all.forEach((c, n) => { ink.fillText(spec.stack[n].title ?? '', 4, y + 17); ink.drawImage(c, 0, y + line); y += c.height + line; });
  return canvas.toDataURL('image/jpeg', 0.9);
};
(globalThis as any).ready = true;
