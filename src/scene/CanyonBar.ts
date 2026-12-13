import {
  BoxGeometry, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide,
  Float32BufferAttribute, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Object3D, PlaneGeometry, SphereGeometry, SRGBColorSpace, type Vector3,
} from 'three';
import type { ConcretePreset } from '../game/Settings';
import { BEACH_DETAIL, beachMaterials } from './BeachMaterials';
import { beachShade } from './BeachShade';
import { shoreGulls } from './ShoreGulls';
import { medaoWind } from './MedaoWind';
import { medaoPavilion } from './MedaoPavilion';
import { azulejos, canopyPanel, duneRoots, marramTuft, plantMarram, rackBoard } from './MedaoDetails';
import { BAR_SETBACK, DUNE_OFFSET, type beachGround } from '../game/BeachGround';

type Ground = ReturnType<typeof beachGround>;
const tables = [[-4.9, 3.9], [4.9, 4.7], [2.4, 8.8]];
const cream = '#fff7de', navy = '#193b50', clay = '#cd6936', oak = '#c9aa84';

// The terrace faces down the beach. Local +x points inland and +z faces the approach.
export function barLayout(ground: Ground) {
  // Keep the entire front parasol and surf rack above the highest possible wash.
  return barFootprint(ground.spawn.x + 21, ground.waterEnd + BAR_SETBACK);
}

export function barFootprint(x: number, z: number) {
  const blocked = (wx: number, wz: number) => {
    const u = wz - z, v = x - wx;
    return (Math.abs(u) < 3.95 && v > -2.9 && v < 2.85)
      || (u > -5.9 && u < -3.4 && Math.abs(v) < 1.32)
      || tables.some(([a, b]) => Math.hypot(u - a, v - b) < 1.7);
  };
  return { x, z, blocked };
}

export function canyonBar(ground: Ground, detail: ConcretePreset, sunHeight: number) {
  const { x, z, blocked } = barLayout(ground);
  const root = new Group();
  root.name = 'Medão • Supertubos';
  root.position.set(x, ground.heightAt(x, z), z);
  root.rotation.y = -Math.PI / 2;
  const sand = (u: number, v: number) => ground.heightAt(x - v, z + u) - root.position.y;
  const shadeMap = beachShade(sand);
  root.add(shadeMap.mesh);
  const tiles = azulejos();
  root.add(tiles.mesh);
  let seed = 724;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  // Batch repeated parts by shape. Each instance carries its own colour and transform.
  const box = new BoxGeometry();
  const plank = new BoxGeometry();
  const post = new CylinderGeometry(0.5, 0.5, 1, 14);
  const ball = new SphereGeometry(0.5, 12, 8);
  const bottle = new CylinderGeometry(0.5, 0.5, 1, 20);
  const fitting = new CylinderGeometry(0.5, 0.5, 1, 20);
  const boardShell = rackBoard();
  const pot = new CylinderGeometry(0.5, 0.34, 1, 18);
  const lamp = new SphereGeometry(0.5, 12, 8);
  const basic = new Group();
  root.add(basic);
  type Batches = Map<BufferGeometry, { transforms: number[]; colors: Color[] }>;
  const fallback: Batches = new Map(), landscape: Batches = new Map();
  let batches = fallback;
  const part = new Object3D();
  function add(shape: BufferGeometry, color: string, a: number, h: number, b: number,
    w: number, height: number, depth: number, pitch = 0, yaw = 0, roll = 0) {
    if (!batches.has(shape)) batches.set(shape, { transforms: [], colors: [] });
    const batch = batches.get(shape)!;
    part.position.set(a, h, b);
    part.scale.set(w, height, depth);
    part.rotation.set(pitch, yaw, roll, 'YXZ');
    part.updateMatrix();
    batch.transforms.push(...part.matrix.elements);
    batch.colors.push(new Color(color).multiplyScalar(0.84 + rand() * 0.21));
  }
  const timber = (a: number, h: number, b: number, w: number, height: number, depth: number) =>
    add(plank, oak, a, h, b, w, height, depth);

  // A level raised kiosk on posts, with a slatted counter and an open serving hatch.
  shadeMap.upright(0, -0.24, 0, 7.1, 3.2, 3.6);
  shadeMap.rectangle(0, 3.12, 0, 7.87, 4.55);
  shadeMap.upright(0, 2.98, 2.15, 5.3, 0.88, 0.13);
  timber(0, 0.04, 0, 7.1, 0.57, 3.6);
  timber(0, 0.565, 1.8, 6.8, 0.06, 0.09);
  timber(0, 1.05, 1.8, 6.8, 0.06, 0.09);
  for (let i = -18; i <= 18; i++) {
    const a = i * 0.19;
    add(box, navy, a, 1.57, -1.68, 0.185, 2.55, 0.11);
    add(plank, i % 4 ? '#b29373' : oak, a, 0.49, 1.72, 0.18, 1.32, 0.12);
    timber(a, 2.96, 0, 0.185, 0.12, 4.3);
  }
  for (const a of [-3.45, 3.45]) {
    for (const b of [-1.65, 1.65, 2.35]) timber(a, 1.23, b, 0.16, 3.5, 0.16);
    for (let i = 0; i < 17; i++) add(box, navy, a, 1.6, -1.55 + i * 0.19, 0.1, 2.55, 0.18);
  }
  timber(0, 1.15, 1.79, 7.4, 0.12, 0.72);
  for (const h of [1.25, 1.85]) {
    timber(0, h, -1.42, 6.6, 0.07, 0.36);
    for (let i = 0; i < 37; i++) {
      if (i % 9 === 6 || i % 9 === 7) continue;
      const a = -3 + i * 0.165;
      const size = 0.17 + rand() * 0.1;
      const tint = ['#493428', '#32766c', '#d2a35a'][Math.floor(rand() * 3)];
      add(bottle, tint, a, h + 0.04 + size / 2, -1.38, 0.085, size, 0.085);
      add(bottle, tint, a, h + size + 0.08, -1.38, 0.04, 0.1, 0.04);
      add(fitting, '#ecd099', a, h + size + 0.14, -1.38, 0.047, 0.022, 0.047);
      add(post, cream, a, h + 0.13, -1.38, 0.087, 0.074, 0.087);
    }
  }
  // Deep timber eaves and a louvred shade over the serving hatch.
  add(box, navy, 0, 3.06, 0, 7.87, 0.12, 4.55);
  for (const a of [-3.45, 3.45]) {
    timber(a, 2.77, 2.27, 0.17, 0.17, 1.8);
    add(plank, oak, a, 2.43, 2.63, 0.09, 0.9, 0.1, 0.79);
  }
  for (let i = -17; i <= 17; i++) {
    timber(i * 0.22, 2.89, 2.52, 0.11, 0.13, 1.56);
    shadeMap.rectangle(i * 0.22, 2.89, 2.52, 0.11, 1.56);
  }
  add(box, navy, 0, 2.72, 3.16, 7.78, 0.22, 0.13);
  timber(0, 2.59, 3.16, 7.78, 0.05, 0.14);
  for (let i = -6; i <= 6; i++) {
    const h = 2.48 - 0.19 * (1 - (i / 6) ** 2);
    add(post, '#292522', i * 0.54, h + 0.06, 3.16, 0.032, 0.1, 0.032);
    add(lamp, cream, i * 0.54, h, 3.16, 0.085, 0.11, 0.085);
    if (i < 6) add(box, '#322f29', (i + 0.5) * 0.54, h + 0.11 + 0.0053 * (i + 0.5),
      3.16, 0.55, 0.014, 0.014, 0, 0, 0.0195 * (i + 0.5));
  }
  batches = landscape;
  // The sleeve turns around this mast in the selected wind.
  add(fitting, cream, -3.48, 3.73, 1.65, 0.048, 2.45, 0.048);
  batches = fallback;
  add(box, navy, 0, 3.41, 2.15, 5.3, 0.88, 0.13);
  timber(0, 3.88, 2.15, 5.4, 0.065, 0.19);
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = cream;
  ctx.textAlign = 'center';
  ctx.font = 'bold 112px sans-serif';
  ctx.fillText('M E D Ã O', 512, 110);
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('SUPERTUBOS   •   PENICHE', 512, 156);
  ctx.fillRect(56, 75, 156, 4);
  ctx.fillRect(812, 75, 156, 4);
  const letters = new CanvasTexture(canvas);
  letters.colorSpace = SRGBColorSpace;
  const sign = new Mesh(new PlaneGeometry(5.15, 0.86), new MeshBasicMaterial({ map: letters, alphaTest: 0.4 }));
  sign.position.set(0, 3.41, 2.22);
  basic.add(sign);

  // Chalkboard specials and three low pendants beneath the awning.
  const menu = document.createElement('canvas');
  menu.width = 384;
  menu.height = 512;
  const chalk = menu.getContext('2d')!;
  chalk.fillStyle = '#203435';
  chalk.fillRect(0, 0, 384, 512);
  chalk.strokeStyle = chalk.fillStyle = cream;
  chalk.strokeRect(14, 14, 356, 484);
  chalk.textAlign = 'center';
  chalk.font = 'italic 62px Georgia';
  chalk.fillText('Hoje', 192, 100);
  chalk.font = '36px Georgia';
  ['Café', 'Limonada', 'Sumo de laranja', 'Tosta de atum', 'Bola de Berlim'].forEach((item, i) =>
    chalk.fillText(item, 192, 182 + i * 64));
  const menuMap = new CanvasTexture(menu);
  menuMap.colorSpace = SRGBColorSpace;
  const board = new Mesh(new PlaneGeometry(0.78, 1.04), new MeshBasicMaterial({ map: menuMap }));
  board.position.set(2.84, 1.83, 1.66);
  root.add(board);
  for (const a of [-2.5, -0.5, 1.5]) {
    add(post, '#3c3028', a, 2.64, 1, 0.017, 0.58, 0.017);
    add(ball, oak, a, 2.36, 1, 0.47, 0.31, 0.47);
    add(lamp, cream, a, 2.23, 1, 0.15, 0.14, 0.15);
  }

  // The coffee station, stacks of saucers and a slatted crate of oranges.
  add(box, navy, -2.05, 1.41, 1.59, 0.85, 0.4, 0.42);
  add(box, '#cec6ae', -2.05, 1.53, 1.81, 0.87, 0.14, 0.08);
  for (const a of [-2.27, -1.86]) {
    add(fitting, cream, a, 1.44, 1.88, 0.08, 0.08, 0.08);
    add(post, cream, a, 1.28, 1.88, 0.12, 0.12, 0.12);
  }
  for (let i = 0; i < 4; i++) {
    add(post, cream, -2.34 + 0.19 * i, 1.66, 1.65, 0.13, 0.11, 0.13);
    add(post, cream, -1.36, 1.225 + 0.024 * i, 1.87, 0.19, 0.019, 0.19);
  }
  for (const side of [-1, 1]) {
    timber(1.63 + side * 0.37, 1.29, 1.81, 0.035, 0.16, 0.4);
    for (const h of [1.24, 1.33]) timber(1.63, h, 1.81 + side * 0.19, 0.74, 0.065, 0.03);
  }
  for (let i = 0; i < 18; i++) {
    const a = 1.34 + 0.115 * (i % 6);
    const b = 1.69 + 0.114 * Math.floor(i / 6);
    add(ball, i % 3 ? '#f39b25' : '#ffbd37', a, 1.36 + rand() * 0.05, b, 0.118, 0.115, 0.118);
  }
  // Agaves at the posts, just inside the kiosk's collision bounds.
  for (const a of [-3.35, 3.35]) {
    const b = 2.52, h = sand(a, b);
    add(pot, '#b25a38', a, h + 0.2, b, 0.47, 0.46, 0.47);
    add(post, clay, a, h + 0.42, b, 0.51, 0.07, 0.51);
    add(post, '#594533', a, h + 0.46, b, 0.44, 0.015, 0.44);
    shadeMap.upright(a, h, b, 0.38, 0.76, 0.38);
    for (let i = 0; i < 20; i++) {
      const angle = i * 2.4, lean = i * 0.056;
      const r = 0.28 * Math.sin(lean);
      add(ball, i % 2 ? '#597d66' : '#84a074', a + r * Math.sin(angle), h + 0.4 + 0.29 * Math.cos(lean),
        b + r * Math.cos(angle), 0.115, 0.5 + 0.25 * rand(), 0.036, lean, angle);
    }
  }

  batches = landscape;
  // Surf rack with the carried shortboard's outline and rocker.
  for (const a of [-5.45, -3.9]) timber(a, 0.17, -0.3, 0.09, 1.32, 0.09);
  timber(-4.68, 0.77, -0.3, 1.64, 0.09, 0.1);
  [cream, clay, '#59819a'].forEach((color, i) => {
    const a = -5.25 + 0.58 * i;
    const length = [1.91, 2.04, 1.82][i];
    const h = sand(a, 0.25);
    add(boardShell, color, a, h + length * 0.47, 0, 1, length, 1, -0.23);
    shadeMap.upright(a, h, 0, 0.39, length * 0.91, 0.08, true);
  });

  // Soft contact shade follows the beach grade, including under the parasols.
  const shade = new PlaneGeometry(1, 1);
  const mask = document.createElement('canvas');
  mask.width = mask.height = 128;
  const brush = mask.getContext('2d')!;
  const fade = brush.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, '#fff');
  fade.addColorStop(0.7, '#ffffffcc');
  fade.addColorStop(1, '#ffffff00');
  brush.fillStyle = fade;
  brush.fillRect(0, 0, 128, 128);
  const contact = new CanvasTexture(mask);
  const shadowMaterial = new MeshBasicMaterial({ color: '#392f28', map: contact, transparent: true, opacity: 0.5, depthWrite: false });
  function shadow(a: number, b: number, w: number, d: number) {
    const geo = shade.clone().rotateX(-Math.PI / 2).scale(w, 1, d);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, sand(a + p.getX(i), b + p.getZ(i)) + 0.009);
    const mesh = new Mesh(geo, shadowMaterial);
    mesh.position.set(a, 0, b);
    root.add(mesh);
  }
  shadow(0, 0.8, 10.3, 6.7);
  shadow(-4.65, 0, 2.7, 1.65);
  batches = fallback;
  // A picnic bench on the lee side; leave the central aisle open.
  function picnic(a: number, b: number, h: number) {
    shadeMap.rectangle(a, h + 0.8, b, 2, 0.8);
    shadow(a, b, 3.1, 2.4);
    for (const side of [-1, 1]) {
      timber(a, h + 0.43, b + side * 0.7, 1.98, 0.08, 0.32);
      shadeMap.rectangle(a, h + 0.47, b + side * 0.7, 1.98, 0.32);
      for (const end of [-1, 1]) {
        timber(a + end * 0.7, h + 0.15, b + side * 0.7, 0.09, 0.54, 0.09);
        shadeMap.upright(a + end * 0.7, h - 0.12, b + side * 0.7, 0.09, 0.54, 0.09);
        add(plank, oak, a + end * 0.7, h + 0.3, b + side * 0.29, 0.11, 0.94, 0.11, -side * 0.39);
      }
    }
    for (let i = -2; i <= 2; i++) timber(a, h + 0.76, b + i * 0.16, 2, 0.075, 0.151);
    for (const side of [-1, 1]) add(post, cream, a + side * 0.48, h + 0.87, b, 0.085, 0.14, 0.085);
  }
  const panel = canopyPanel();
  tables.forEach(([a, b], index) => {
    const h = sand(a, b);
    if (index === 2) return picnic(a, b, h);
    shadow(a, b, 3.45, 3.45);
    shadeMap.disc(a, h + 2.05, b, 1.47);
    shadeMap.disc(a, h + 0.81, b, 0.53);
    shadeMap.upright(a, h, b, 0.064, 2.45, 0.064);
    add(ball, '#b39156', a, h + 2.49, b, 0.12, 0.13, 0.12);
    add(fitting, '#bcb8ac', a, h + 1.21, b, 0.065, 2.5, 0.065);
    add(fitting, '#d3c7ac', a, h + 0.77, b, 1.058, 0.024, 1.058);
    add(post, oak, a, h + 0.77, b, 1.05, 0.08, 1.05);
    for (let i = 0; i < 12; i++) {
      const theta = i * Math.PI / 6;
      add(panel, i % 2 ? cream : index === 1 ? navy : '#c77a46', a, h + 2.25, b, 1.47, 1, 1.47, 0, theta);
      add(box, '#d6c3a2', a + 0.72 * Math.sin(theta), h + 2.23, b + 0.72 * Math.cos(theta), 0.018, 0.022, 1.5, 0.267, theta);
    }
    for (let i = 0; i < 3; i++) {
      const angle = i * 2.094 + index;
      const u = a + 0.88 * Math.cos(angle), v = b + 0.88 * Math.sin(angle);
      const base = sand(u, v);
      shadeMap.disc(u, base + 0.5, v, 0.215);
      add(post, navy, u, base + 0.46, v, 0.43, 0.08, 0.43);
      for (const du of [-0.12, 0.12]) for (const dv of [-0.12, 0.12]) {
        timber(u + du, base + 0.18, v + dv, 0.045, 0.51, 0.045);
        shadeMap.upright(u + du, base - 0.075, v + dv, 0.045, 0.51, 0.045);
      }
      add(post, cream, a + 0.35 * Math.cos(angle), h + 0.88, b + 0.35 * Math.sin(angle), 0.085, 0.14, 0.085);
    }
  });

  batches = landscape;
  // Wind-shaped dune ridge behind the walkable strip, tufted with marram grass.
  const ridge = (v: number) => 1.9 + 0.56 * Math.sin(v * 0.31) + 0.43 * Math.sin(v * 0.89);
  // The crossing begins just beyond the playable sand. Cut the ridge down
  // under the stairs so neither sand nor grass protrudes through the treads.
  const crossing = 8;
  const start = sand(DUNE_OFFSET, crossing);
  // Return the far end of the crossing to the higher backshore.
  const tread = (i: number) => DUNE_OFFSET + 0.2 + i * 0.32;
  const landing = sand(tread(32), crossing);
  const step = (i: number) => i <= 18 ? start + 0.11 + Math.min(i, 14) * 0.145
    : start + 2.14 + (landing - start - 2.14) * (i - 18) / 14;
  for (let i = 0; i <= 32; i++) {
    const u = tread(i), h = step(i);
    timber(u, h, crossing, 0.31, 0.16, 2.2);
    for (const side of [-1, 1]) {
      const v = crossing + side * 1.04;
      if (i % 2 === 0) timber(u, h - 1.1, v, 0.1, 4.2, 0.1);
      const rise = step(i + 1) - h;
      timber(u, h - 0.32, v, 0.33, 0.58, 0.12);
      if (i < 32) add(plank, oak, u + 0.16, h + 1 + rise / 2, v, 0.36, 0.08, 0.1, 0, 0, Math.atan(rise / 0.32));
    }
  }
  for (let i = -48; i <= 48; i++) {
    const v = crossing + i * 1.7;
    if (i === 0) continue;
    const h = sand(DUNE_OFFSET + 0.35, v);
    add(post, oak, DUNE_OFFSET + 0.35, h + 0.34, v, 0.1, 1.28, 0.1);
    if (i === -1 || i === 48) continue;
    for (let j = 0; j < 5; j++) {
      const t = (j + 0.5) / 5;
      add(box, '#ac9169', DUNE_OFFSET + 0.35, h + 0.83 - 0.56 * t * (1 - t), v + t * 1.7,
        0.033, 0.033, 0.36, 0.33 * (1 - 2 * t));
    }
  }
  const bladeShape = marramTuft();
  const grass = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.93 });
  const { sleeve, updateWind } = medaoWind(x, z, grass);
  const gulls = shoreGulls();
  root.add(sleeve, gulls.group);
  const vertices: number[] = [];
  const indices: number[] = [];
  const uv: number[] = [];
  // Ease the crest into the flat beach and use the same section for grass roots.
  const columns = 23;
  const grassDensity = (v: number) => Math.max(0, 5 + 4 * Math.cos(v * 0.45) + 2 * Math.sin(v * 1.12));
  const duneColors: number[] = [];
  for (let j = 0; j <= 240; j++) {
    const v = j - 120;
    const y = sand(DUNE_OFFSET, v);
    const cut = Math.abs(v - crossing) <= 2;
    const height = cut ? 1.29 : ridge(v);
    const profile = (u: number) => {
      const distance = u - DUNE_OFFSET;
      const t = distance <= 4 ? distance / 4 : (11 - distance) / 7;
      const base = sand(u, v) - 0.06;
      return base + (y + height - base) * t * t * (3 - 2 * t);
    };
    for (let column = 0; column < columns; column++) {
      const u = DUNE_OFFSET + column * 0.5;
      const shadow = cut ? (Math.abs(v - crossing) < 1.2 ? 0.42 : 0.06)
        : Math.min(0.26, grassDensity(v) * 0.028) * Math.sin(Math.PI * Math.min(1, column / 10));
      duneColors.push(1 - shadow, 1 - shadow, 1 - shadow);
      vertices.push(u, profile(u), v);
      uv.push((u - DUNE_OFFSET) / 4, v / 4);
      const k = j * columns + column;
      if (j && column) indices.push(k - columns - 1, k - 1, k, k - columns - 1, k, k - columns);
    }
    if (cut) continue;
    const density = grassDensity(v);
    for (let i = 0; i < density; i++) {
      const u = DUNE_OFFSET + 0.4 + rand() * 3.95;
      const size = 0.48 + 0.78 * rand();
      const centre = v + 0.72 * (rand() - 0.5);
      const green = rand() > 0.45;
      add(bladeShape, green ? '#999544' : '#d5b467', u, 0, centre,
        size, size * (0.73 + 0.44 * rand()), size, 0, rand() - 0.5);
      // Low, spreading clumps around the larger tufts near the crossing.
      // Keep the taller windward blades out of the steps and walking path.
      if (Math.abs(v) > 36 || rand() < 0.32) continue;
      for (let j = 0; j < 4; j++) {
        const a = u + (rand() - 0.5) * 0.71;
        const b = centre + (rand() - 0.5) * 0.82;
        const spread = size * (0.63 + 0.42 * rand());
        add(bladeShape, green ? '#818039' : '#cbb16e', a, 0, b,
          spread, 0.25 + 0.38 * rand(), spread, 0, rand() * 2 - 1);
      }
    }
  }
  const dunes = new BufferGeometry();
  dunes.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  dunes.setAttribute('color', new Float32BufferAttribute(duneColors, 3));
  dunes.setIndex(indices);
  dunes.computeVertexNormals();
  dunes.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  const material = new MeshStandardMaterial({ side: DoubleSide, roughness: 0.86 });
  const grain = document.createElement('canvas');
  grain.width = 128;
  grain.height = 512;
  const wood = grain.getContext('2d')!;
  wood.fillStyle = '#eddcca';
  wood.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 1500; i++) {
    wood.fillStyle = rand() > 0.5 ? '#fff8e937' : '#603d241c';
    const u = rand() * 128, v = rand() * 600 - 90;
    wood.beginPath();
    wood.moveTo(u, v);
    wood.quadraticCurveTo(u + rand() * 5, v + 60, u, v + 150 * rand());
    wood.fill();
  }
  const grainMap = new CanvasTexture(grain);
  grainMap.colorSpace = SRGBColorSpace;
  const tufts = landscape.get(bladeShape)!.transforms;
  plantMarram(tufts, vertices, columns, DUNE_OFFSET);
  const roots = duneRoots(tufts, DUNE_OFFSET);
  const finishes = beachMaterials(root, grainMap, sunHeight, roots);
  const pavilion = medaoPavilion(root, basic, board, finishes.timber, sunHeight < 0.25, model => {
    shadeMap.setPavilion(model);
    shadeMap.update(finishes.sun, detail);
  });
  finishes.sand.vertexColors = true;
  function setDetail(next: ConcretePreset) {
    const { blades } = BEACH_DETAIL[next];
    bladeShape.setDrawRange(0, blades * 18);
    detail = next;
    gulls.setDetail(next);
    finishes.setDetail(next);
    pavilion.setDetail(next);
    shadeMap.update(finishes.sun, next);
    shadowMaterial.opacity = shadeMap.mesh.visible ? 0.28 : 0.5;
  }
  setDetail(detail);
  root.add(new Mesh(dunes, finishes.sand));
  const surfaces = new Map<BufferGeometry, MeshStandardMaterial>([
    [bladeShape, grass], [plank, finishes.wood], [lamp, finishes.bulb], [bottle, finishes.glass],
    [fitting, finishes.metal], [boardShell, finishes.resin],
  ]);
  for (const [parent, parts] of [[basic, fallback], [root, landscape]] as const) {
    for (const [geometry, { transforms, colors }] of parts) {
      const mesh = new InstancedMesh(geometry, surfaces.get(geometry) ?? material, colors.length);
      mesh.instanceMatrix.array.set(transforms);
      colors.forEach((color, i) => mesh.setColorAt(i, color));
      parent.add(mesh);
    }
  }
  return {
    root, blocked, setDetail,
    update(time: number, wind: number) {
      updateWind(time, wind);
      gulls.update(time, wind);
    },
    setSun(direction: Vector3) {
      finishes.sun.copy(direction);
      shadeMap.update(direction, detail);
    },
    dispose() {
      root.removeFromParent();
      shadeMap.dispose();
      tiles.dispose();
      letters.dispose();
      board.material.dispose();
      menuMap.dispose();
      pavilion.dispose();
      finishes.dispose();
      contact.dispose();
      root.traverse(child => {
        if (child instanceof InstancedMesh) child.dispose();
        if (child instanceof Mesh && !(child instanceof InstancedMesh)) child.geometry.dispose();
      });
      for (const geometry of new Set([...fallback.keys(), ...landscape.keys()])) geometry.dispose();
      sleeve.material.dispose();
      gulls.dispose();
      roots.dispose();
      grass.dispose();
      material.dispose();
      grainMap.dispose();
      shadowMaterial.dispose();
      sign.material.dispose();
    },
  };
}
