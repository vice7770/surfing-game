import {
  BoxGeometry, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide,
  Float32BufferAttribute, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Object3D, PlaneGeometry, SphereGeometry, SRGBColorSpace,
} from 'three';
import type { ConcretePreset } from '../game/Settings';
import { beachMaterials } from './BeachMaterials';
import type { beachGround } from '../game/BeachGround';

type Ground = ReturnType<typeof beachGround>;
const tables = [[-4.9, 3.9], [4.9, 4.7], [2.4, 8.8]];
const cream = '#fff7de', navy = '#193b50', clay = '#cd6936', oak = '#c9aa84';

// The terrace faces down the beach. Local +x points inland and +z faces the approach.
export function barLayout(ground: Ground) {
  const x = ground.spawn.x + 21;
  const z = 20;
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
  let seed = 724;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  // Batch repeated parts by shape. Each instance carries its own colour and transform.
  const box = new BoxGeometry();
  const plank = new BoxGeometry();
  const post = new CylinderGeometry(0.5, 0.5, 1, 14);
  const ball = new SphereGeometry(0.5, 12, 8);
  const bottle = new CylinderGeometry(0.5, 0.5, 1, 20);
  const fitting = new CylinderGeometry(0.5, 0.5, 1, 20);
  const boardShell = new SphereGeometry(0.5, 32, 24);
  const lamp = new SphereGeometry(0.5, 12, 8);
  const batches = new Map<BufferGeometry, { transforms: number[]; colors: Color[] }>();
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
  timber(0, 0.04, 0, 7.1, 0.57, 3.6);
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
  for (let i = -17; i <= 17; i++) timber(i * 0.22, 2.89, 2.52, 0.11, 0.13, 1.56);
  add(box, navy, 0, 2.72, 3.16, 7.78, 0.22, 0.13);
  timber(0, 2.59, 3.16, 7.78, 0.05, 0.14);
  for (let i = -6; i <= 6; i++) {
    const h = 2.48 - 0.19 * (1 - (i / 6) ** 2);
    add(post, '#292522', i * 0.54, h + 0.06, 3.16, 0.032, 0.1, 0.032);
    add(lamp, cream, i * 0.54, h, 3.16, 0.085, 0.11, 0.085);
    if (i < 6) add(box, '#322f29', (i + 0.5) * 0.54, h + 0.11 + 0.0053 * (i + 0.5),
      3.16, 0.55, 0.014, 0.014, 0, 0, 0.0195 * (i + 0.5));
  }
  // An offshore wind indicator on the seaward corner.
  add(fitting, cream, -3.48, 3.73, 1.65, 0.048, 2.45, 0.048);
  for (let i = 0; i < 7; i++) {
    const r = 0.27 - i * 0.026;
    add(post, i % 2 ? cream : clay, -3.58 - i * 0.19, 4.73 - i * 0.045, 1.65, r, 0.205, r, 0, 0, 1.8);
  }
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
  root.add(sign);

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

  // Surf rack, leaning boards and centre stringers.
  for (const a of [-5.45, -3.9]) timber(a, 0.17, -0.3, 0.09, 1.32, 0.09);
  timber(-4.68, 0.77, -0.3, 1.64, 0.09, 0.1);
  [cream, clay, '#59819a'].forEach((color, i) => {
    const a = -5.25 + 0.58 * i;
    const h = sand(a, 0.25) + 1.02;
    add(boardShell, color, a, h, 0, 0.54, 2.18, 0.11, -0.23);
    add(box, oak, a, h, 0.052, 0.012, 1.9, 0.008, -0.23);
  });

  // Soft contact shade follows the beach grade, including under the parasols.
  const shade = new PlaneGeometry(1, 1, 16, 16);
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
  // A pair of picnic benches on the lee side; leave the central aisle open.
  function picnic(a: number, b: number, h: number) {
    for (const side of [-1, 1]) {
      timber(a, h + 0.43, b + side * 0.7, 1.98, 0.08, 0.32);
      for (const end of [-1, 1]) {
        timber(a + end * 0.7, h + 0.15, b + side * 0.7, 0.09, 0.54, 0.09);
        add(plank, oak, a + end * 0.7, h + 0.3, b + side * 0.29, 0.11, 0.94, 0.11, -side * 0.39);
      }
    }
    for (let i = -2; i <= 2; i++) timber(a, h + 0.76, b + i * 0.16, 2, 0.075, 0.151);
    for (const side of [-1, 1]) add(post, cream, a + side * 0.48, h + 0.87, b, 0.085, 0.14, 0.085);
  }
  const panel = new CylinderGeometry(0.015, 1, 0.4, 3, 1, true, 0, Math.PI / 6);
  tables.forEach(([a, b], index) => {
    const h = sand(a, b);
    shadow(a, b, 3.45, 3.45);
    if (index === 2) return picnic(a, b, h);
    add(fitting, '#bcb8ac', a, h + 1.21, b, 0.065, 2.5, 0.065);
    add(fitting, '#d3c7ac', a, h + 0.77, b, 1.058, 0.024, 1.058);
    add(post, oak, a, h + 0.77, b, 1.05, 0.08, 1.05);
    for (let i = 0; i < 12; i++) {
      add(panel, i % 2 ? cream : index === 1 ? navy : '#cba467', a, h + 2.25, b, 1.47, 1, 1.47, 0, i * Math.PI / 6);
    }
    for (let i = 0; i < 3; i++) {
      const angle = i * 2.094 + index;
      const u = a + 0.88 * Math.cos(angle), v = b + 0.88 * Math.sin(angle);
      add(post, navy, u, h + 0.46, v, 0.43, 0.08, 0.43);
      for (const du of [-0.12, 0.12]) for (const dv of [-0.12, 0.12]) timber(u + du, h + 0.18, v + dv, 0.045, 0.51, 0.045);
      add(post, cream, a + 0.35 * Math.cos(angle), h + 0.88, b + 0.35 * Math.sin(angle), 0.085, 0.14, 0.085);
    }
  });

  // Wind-shaped dune ridge behind the walkable strip, tufted with marram grass.
  const ridge = (v: number) => 1.9 + 0.56 * Math.sin(v * 0.31) + 0.43 * Math.sin(v * 0.89);
  // The crossing begins just beyond the playable sand. Cut the ridge down
  // under the stairs so neither sand nor grass protrudes through the treads.
  const crossing = 8;
  const start = sand(8, crossing);
  for (let i = 0; i <= 24; i++) {
    const u = 8.2 + i * 0.32;
    const h = start + 0.11 + Math.min(i, 14) * 0.145;
    timber(u, h, crossing, 0.31, 0.16, 2.2);
    for (const side of [-1, 1]) {
      const v = crossing + side * 1.04;
      if (i % 2 === 0) timber(u, h - 1.1, v, 0.1, 4.2, 0.1);
      const rise = i < 14 ? 0.145 : 0;
      timber(u, h - 0.32, v, 0.33, 0.58, 0.12);
      add(plank, oak, u + 0.16, h + 1 + rise / 2, v, 0.36, 0.08, 0.1, 0, 0, Math.atan(rise / 0.32));
    }
  }
  for (let i = -48; i <= 48; i++) {
    const v = crossing + i * 1.7;
    if (i === 0) continue;
    const h = sand(8.35, v);
    add(post, oak, 8.35, h + 0.34, v, 0.1, 1.28, 0.1);
    if (i === -1 || i === 48) continue;
    for (let j = 0; j < 5; j++) {
      const t = (j + 0.5) / 5;
      add(box, '#ac9169', 8.35, h + 0.83 - 0.56 * t * (1 - t), v + t * 1.7,
        0.033, 0.033, 0.36, 0.33 * (1 - 2 * t));
    }
  }
  const bladeShape = new CylinderGeometry(0.02, 0.5, 1, 3);
  const vertices: number[] = [];
  const indices: number[] = [];
  const uv: number[] = [];
  // Ease the crest into the flat beach and use the same section for grass roots.
  const columns = 23;
  for (let j = 0; j <= 240; j++) {
    const v = j - 120;
    const y = sand(8, v);
    const cut = Math.abs(v - crossing) <= 2;
    const height = cut ? 1.1 : ridge(v);
    const profile = (u: number) => {
      const t = u <= 12 ? (u - 8) / 4 : (19 - u) / 7;
      return y - 0.06 + (height + 0.06) * t * t * (3 - 2 * t);
    };
    for (let column = 0; column < columns; column++) {
      const u = 8 + column * 0.5;
      vertices.push(u, profile(u), v);
      uv.push((u - 8) / 4, v / 4);
      const k = j * columns + column;
      if (j && column) indices.push(k - columns - 1, k - 1, k, k - columns - 1, k, k - columns);
    }
    if (cut) continue;
    const density = Math.max(0, 4 + 3 * Math.cos(v * 0.45) + 2 * Math.sin(v * 1.12));
    for (let i = 0; i < density; i++) {
      const u = 8.35 + rand() * 3.5;
      const base = profile(u);
      const size = 0.25 + 0.7 * rand();
      for (let blade = 0; blade < 11; blade++) {
        add(bladeShape, rand() > 0.5 ? '#89844a' : '#b2a868', u, base + 0.15 * size, v + rand() * 0.38,
          0.09, size * (0.76 + rand() * 0.6), 0.07, rand() - 0.5, 0, rand() * 1.7 - 0.6);
      }
    }
  }
  const dunes = new BufferGeometry();
  dunes.setAttribute('position', new Float32BufferAttribute(vertices, 3));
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
  const finishes = beachMaterials(root, grainMap, sunHeight);
  finishes.setDetail(detail);
  root.add(new Mesh(dunes, finishes.sand));
  const surfaces = new Map<BufferGeometry, MeshStandardMaterial>([
    [plank, finishes.wood], [lamp, finishes.bulb], [bottle, finishes.glass],
    [fitting, finishes.metal], [boardShell, finishes.resin],
  ]);
  for (const [geometry, { transforms, colors }] of batches) {
    const mesh = new InstancedMesh(geometry, surfaces.get(geometry) ?? material, colors.length);
    mesh.instanceMatrix.array.set(transforms);
    colors.forEach((color, i) => mesh.setColorAt(i, color));
    root.add(mesh);
  }
  return {
    root, blocked, sun: finishes.sun, setDetail: finishes.setDetail,
    dispose() {
      root.removeFromParent();
      letters.dispose();
      board.material.dispose();
      menuMap.dispose();
      finishes.dispose();
      contact.dispose();
      root.traverse(child => {
        if (child instanceof InstancedMesh) child.dispose();
        if (child instanceof Mesh) child.geometry.dispose();
      });
      material.dispose();
      grainMap.dispose();
      shadowMaterial.dispose();
      sign.material.dispose();
    },
  };
}
