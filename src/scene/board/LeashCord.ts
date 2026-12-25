import { BufferAttribute, BufferGeometry, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { LEASH } from '../../physics/Leash';
import { hazeMaterial } from '../water/hazeLand';

/** Samples along the cord, the vertices round it, and its radius, m (a 7 mm urethane cord). */
const SAMPLES = 13;
const SIDES = 5;
const RADIUS = 0.0035;
/** A snapped cord hangs this long from the plug, m. */
const STUB = 0.3;

/** How the cord is drawn this frame: snapped, and the hand pulling it in (reeling), if any. */
export interface LeashDraw {
  snapped: boolean;
  hand?: Vector3;
  /** `?fallSigns=on`, the surfer in the water: the water's height, for a slack cord to lie on. */
  water?: (x: number, z: number) => number;
}

/**
 * The leash drawn (the wipeout spec; G7's "drawn once the physics has it"): a
 * thin tube from the ankle (or the hand reeling it in) to the tail plug. Slack,
 * it sags as a parabola as deep as a cord of its length can hang between its
 * ends, or with `water` lies in a bow on it; taut it runs straight; snapped, a short stub hangs from the plug. The
 * shape is drawn, not simulated: the physics' leash is a straight tether.
 */
export class LeashCord {
  readonly object: Mesh<BufferGeometry, MeshStandardMaterial>;
  /** The cord's centreline this frame, ankle (or hand) to plug. */
  readonly points: Vector3[] = Array.from({ length: SAMPLES }, () => new Vector3());
  private readonly positions = new Float32Array(SAMPLES * SIDES * 3);
  private readonly tangent = new Vector3();
  private readonly side = new Vector3();
  private readonly normal = new Vector3();
  private readonly ring = new Vector3();

  constructor() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(this.positions, 3));
    const index: number[] = [];
    for (let i = 0; i < SAMPLES - 1; i += 1) {
      for (let j = 0; j < SIDES; j += 1) {
        const a = i * SIDES + j;
        const b = i * SIDES + ((j + 1) % SIDES);
        index.push(a, a + SIDES, b, b, a + SIDES, b + SIDES);
      }
    }
    geometry.setIndex(index);
    this.object = new Mesh(geometry, hazeMaterial(new MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.45, metalness: 0 })));
    this.object.name = 'leash';
    this.object.frustumCulled = false;
  }

  update(ankle: Vector3, plug: Vector3, draw: LeashDraw): void {
    const { points } = this;
    if (draw.snapped) {
      for (let i = 0; i < SAMPLES; i += 1) points[i].copy(plug).setY(plug.y - (STUB * (SAMPLES - 1 - i)) / (SAMPLES - 1));
    } else {
      const from = draw.hand ?? ankle;
      const distance = from.distanceTo(plug);
      const sag = distance < LEASH.length ? Math.sqrt(LEASH.length * LEASH.length - distance * distance) / 2 : 0;
      for (let i = 0; i < SAMPLES; i += 1) {
        const s = i / (SAMPLES - 1);
        points[i].lerpVectors(from, plug, s);
        if (!draw.water) points[i].y -= sag * 4 * s * (1 - s);
      }
      if (draw.water) this.lie(from, plug, sag, draw.water);
    }
    this.buildTube();
  }

  /**
   * On the water: the slack goes sideways in a bow, and the middle floats, from an end below the surface up to it. The
   * tighter the cord, the less of both, so it draws straight without a jump.
   */
  private lie(from: Vector3, plug: Vector3, sag: number, water: (x: number, z: number) => number): void {
    const { points } = this, across = Math.hypot(plug.x - from.x, plug.z - from.z) || 1;
    const sideX = (plug.z - from.z) / across, sideZ = -(plug.x - from.x) / across, loose = Math.min(1, sag / 0.4);
    for (let i = 1; i < SAMPLES - 1; i += 1) {
      const s = i / (SAMPLES - 1), bow = 4 * s * (1 - s), point = points[i];
      point.x += sideX * sag * bow * 0.7;
      point.z += sideZ * sag * bow * 0.7;
      // It floats up, or hangs down to the water, only as far as its slack reaches.
      const up = water(point.x, point.z) + RADIUS - point.y, reach = sag * bow;
      point.y += loose * Math.min(1, 1.5 * bow) * Math.max(-reach, Math.min(reach, up));
    }
  }

  /** A ring of SIDES vertices round each sample, across the cord's direction there. */
  private buildTube(): void {
    const { points, positions, tangent, side, normal, ring } = this;
    for (let i = 0; i < SAMPLES; i += 1) {
      tangent.subVectors(points[Math.min(SAMPLES - 1, i + 1)], points[Math.max(0, i - 1)]);
      if (tangent.lengthSq() < 1e-12) tangent.set(0, 1, 0);
      tangent.normalize();
      side.set(0, 1, 0).cross(tangent);
      if (side.lengthSq() < 1e-8) side.set(1, 0, 0).cross(tangent);
      side.normalize();
      normal.crossVectors(tangent, side);
      for (let j = 0; j < SIDES; j += 1) {
        const angle = (2 * Math.PI * j) / SIDES;
        ring.copy(points[i]).addScaledVector(side, RADIUS * Math.cos(angle)).addScaledVector(normal, RADIUS * Math.sin(angle));
        ring.toArray(positions, (i * SIDES + j) * 3);
      }
    }
    const geometry = this.object.geometry;
    geometry.getAttribute('position').needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }
}
