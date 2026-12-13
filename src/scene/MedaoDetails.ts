import { BufferGeometry, CanvasTexture, Float32BufferAttribute, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { BEACH_BOARD_SHAPE } from './board/beachBoardShape';

/** One striped canvas gore. Fabric dips between the ribs and hangs below the rim. */
export function canopyPanel() {
  const panel = new BufferGeometry();
  const vertices: number[] = [];
  const indices: number[] = [];
  const rows = [0.01, 0.33, 0.68, 1, 1];
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const r = rows[j];
      const sag = Math.sin(t * Math.PI);
      const angle = t * Math.PI / 6;
      const h = 0.2 - 0.4 * r - 0.04 * r * sag - (j === 4 ? 0.06 + 0.055 * sag : 0);
      vertices.push(Math.sin(angle) * r, h, Math.cos(angle) * r);
      const k = vertices.length / 3 - 1;
      if (j && i) indices.push(k - 10, k - 1, k, k - 10, k, k - 9);
    }
  }
  panel.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  panel.setIndex(indices);
  panel.computeVertexNormals();
  return panel;
}

/** One shared rack shell with the carry board's round pin and pointed nose. */
export function rackBoard() {
  const shell = new BufferGeometry();
  const vertices: number[] = [];
  const indices: number[] = [];
  const { width, thickness, rocker } = BEACH_BOARD_SHAPE.curves;
  for (let row = 0; row <= 40; row++) {
    const s = row / 40;
    for (let i = 0; i < 12; i++) {
      const t = i * Math.PI / 6;
      vertices.push(width(s) * Math.cos(t) / 2, s - 0.5, (thickness(s) * Math.sin(t) / 2 - rocker(s)));
      if (row === 0) continue;
      const a = row * 12 + i, b = row * 12 + (i + 1) % 12;
      indices.push(a - 12, a, b, a - 12, b, b - 12);
    }
  }
  shell.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  shell.setIndex(indices);
  shell.computeVertexNormals();
  return shell;
}

/** Hand-painted blue-and-white tile band, in one draw across the serving hatch. */
export function azulejos() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 128;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#b7ab93';
  c.fillRect(0, 0, canvas.width, canvas.height);
  for (let tile = 0; tile < 32; tile++) {
    c.save();
    c.translate(32 + 64 * tile, 32);
    for (let row = 0; row < 2; row++) {
      c.fillStyle = (tile + row) % 3 ? '#f4efd8' : '#ebe7ce';
      c.fillRect(-31, -31, 62, 62);
      c.fillStyle = (tile + row) % 2 ? '#225075' : '#245a84';
      for (let corner = 0; corner < 4; corner++) {
        c.rotate(Math.PI / 2);
        c.beginPath();
        c.moveTo(0, -4);
        c.bezierCurveTo(14, -19, 3, -18, 0, -30);
        c.bezierCurveTo(-3, -18, -14, -19, 0, -4);
        c.fill();
        c.beginPath();
        c.moveTo(31, 31);
        c.lineTo(31, 11);
        c.quadraticCurveTo(29, 28, 12, 12);
        c.quadraticCurveTo(28, 29, 11, 31);
        c.fill();
      }
      c.fillStyle = '#c39142';
      c.beginPath();
      c.arc(0, 0, 4, 0, 2 * Math.PI);
      c.fill();
      c.translate(0, 64);
    }
    c.restore();
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const material = new MeshStandardMaterial({ map, roughness: 0.32 });
  const mesh = new Mesh(new PlaneGeometry(6.72, 0.42), material);
  mesh.position.set(0, 0.81, 1.79);
  return { mesh, dispose() { map.dispose(); material.dispose(); } };
}

/** One shared tuft. Each blade is a curved ribbon, darker where the leaves meet.
 * The first eight already cover the whole circle for the cheaper presets. */
export function marramTuft() {
  const shape = new BufferGeometry();
  const vertices: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  for (let blade = 0; blade < 32; blade++) {
    const angle = blade * 2.4;
    const dx = Math.cos(angle), dz = Math.sin(angle);
    const spread = 0.12 + 0.34 * ((blade * 13) % 31) / 31;
    const height = 0.93 - spread + 0.21 * Math.sin(blade * 1.7);
    const bend = 0.08 + 0.21 * Math.sin(blade * 2.71);
    const straw = blade % 5 === 0;
    for (let row = 0; row <= 3; row++) {
      const t = row / 3;
      const r = spread * (0.32 + t * t);
      const width = 0.018 * (1 - 0.97 * t);
      for (const sign of [-1, 1]) {
        vertices.push(dx * r + sign * dz * width + 0.24 * t * t, height * t - 0.075 - bend * t ** 4, dz * r - sign * dx * width);
        const light = 0.15 + 0.83 * t;
        colors.push(light * (straw ? 1 : 0.71), light, light * (straw ? 0.9 : 0.67));
      }
      const k = vertices.length / 3 - 1;
      if (row) indices.push(k - 3, k - 1, k, k - 3, k, k - 2);
    }
  }
  shape.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  shape.setAttribute('color', new Float32BufferAttribute(colors, 3));
  shape.setIndex(indices);
  shape.computeVertexNormals();
  return shape;
}
