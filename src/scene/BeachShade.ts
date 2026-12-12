import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3, type Group } from 'three';
import type { ConcretePreset } from '../game/Settings';
import { BEACH_DETAIL } from './BeachMaterials';

type Point = [number, number, number];

/**
 * The kiosk and sky are stationary. Project their silhouettes once onto the
 * Canyon's graded backshore, independent of the small moving rider shadow map.
 * Local x points inland and local z points down the beach toward the camera.
 */
export function beachShade(sand: (x: number, z: number) => number) {
  const width = 19, length = 28, left = -11, top = -11;
  const canvas = document.createElement('canvas');
  const map = new CanvasTexture(canvas);
  const material = new MeshBasicMaterial({ color: '#362d32', map, transparent: true, depthWrite: false });
  const geometry = new PlaneGeometry(width, length).rotateX(-Math.PI / 2)
    .translate(left + width / 2, 0, top + length / 2);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) position.setY(i, sand(position.getX(i), position.getZ(i)) + 0.006);
  const mesh = new Mesh(geometry, material);
  mesh.name = 'Medão sun shade';
  mesh.visible = false;
  let pavilion: Group | undefined;
  const faces: Point[][] = [];
  const shared: Point[][] = [];
  function rectangle(x: number, y: number, z: number, w: number, d: number) {
    const a = w / 2, b = d / 2;
    faces.push([[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b]]);
  }
  function disc(x: number, y: number, z: number, radius: number) {
    faces.push(Array.from({ length: 24 }, (_, i) => {
      const t = Math.PI * i / 12;
      return [x + radius * Math.cos(t), y, z + radius * Math.sin(t)];
    }));
  }
  function upright(x: number, base: number, z: number, w: number, h: number, d: number, permanent = false) {
    const target = permanent ? shared : faces;
    for (const side of [-1, 1]) {
      const a = x + side * w / 2, b = z + side * d / 2;
      const oppositeX = x - side * w / 2, oppositeZ = z - side * d / 2;
      target.push([[a, base, b], [a, base + h, b], [a, base + h, oppositeZ], [a, base, oppositeZ]]);
      target.push([[a, base, b], [a, base + h, b], [oppositeX, base + h, b], [oppositeX, base, b]]);
    }
  }

  const last = new Vector3();
  const slope = sand(1, 0) - sand(0, 0);
  function update(sun: Vector3, detail: ConcretePreset) {
    const size = BEACH_DETAIL[detail].shade;
    mesh.visible = size > 0;
    if (!size || (canvas.width === size && last.distanceToSquared(sun) < 1e-8)) return;
    if (canvas.width !== size) map.dispose();
    last.copy(sun);
    // Limit low-sun reach and fade the direct shadow into the ambient shade.
    const rise = Math.max(0.32, sun.y - slope * sun.z);
    const mask = document.createElement('canvas');
    mask.width = mask.height = canvas.width = canvas.height = size;
    const brush = mask.getContext('2d')!;
    brush.fillStyle = '#fff';
    for (const face of pavilion ? shared : shared.concat(faces)) {
      brush.beginPath();
      for (const [x, y, z] of face) {
        const drop = Math.max(0, y - x * slope) / rise;
        brush.lineTo((x - drop * sun.z - left) * size / width, (z + drop * sun.x - top) * size / length);
      }
      brush.fill();
    }
    // The baked Blender meshes are indexed in local beach coordinates.
    // Rasterise just the silhouette once per sun or resolution change.
    pavilion?.traverse(child => {
      if (!(child instanceof Mesh) || !['Timber', 'Canvas', 'Clay', 'Leaves'].includes(child.name)) return;
      const { index, attributes: { position: p } } = child.geometry;
      const u = new Float32Array(p.count), v = new Float32Array(p.count);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), h = p.getY(i) - x * slope;
        const drop = Math.max(0, h) / rise;
        u[i] = (x - drop * sun.z - left) * size / width;
        v[i] = (z + drop * sun.x - top) * size / length;
        // A little extra occlusion where chair legs and pots meet the sand.
        if (h < 0.02) {
          const r = 0.065 * size / width;
          brush.fillRect(u[i] - r, v[i] - r, 2 * r, 2 * r);
        }
      }
      brush.beginPath();
      for (let i = 0; i < index.count; i += 3) {
        const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2);
        // Keep winding consistent so overlapping triangles add, even on thin leaves.
        const flip = (u[b] - u[a]) * (v[c] - v[a]) < (v[b] - v[a]) * (u[c] - u[a]);
        brush.moveTo(u[a], v[a]);
        brush.lineTo(u[flip ? c : b], v[flip ? c : b]);
        brush.lineTo(u[flip ? b : c], v[flip ? b : c]);
        brush.closePath();
        if (i % 768 === 765) { brush.fill(); brush.beginPath(); }
      }
      brush.fill();
    });
    const ctx = canvas.getContext('2d')!;
    ctx.filter = 'blur(' + (0.035 * size / width) + 'px)';
    ctx.drawImage(mask, 0, 0);
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'destination-in';
    for (const axis of [[size, 0], [0, size]]) {
      const fade = ctx.createLinearGradient(0, 0, axis[0], axis[1]);
      fade.addColorStop(0, 'transparent');
      fade.addColorStop(0.045, '#fff');
      fade.addColorStop(0.955, '#fff');
      fade.addColorStop(1, 'transparent');
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, size, size);
    }
    material.opacity = 0.24 + 0.28 * Math.max(0, sun.y);
    map.needsUpdate = true;
  }
  function setPavilion(model: Group) {
    pavilion = model;
    last.setScalar(Infinity);
  }
  return { mesh, rectangle, disc, upright, update, setPavilion, dispose() { map.dispose(); material.dispose(); } };
}
