import { BoxGeometry, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { seededRandom } from '../wave/random';
import { hazeMaterial } from './water/hazeLand';

/** The pool's outline in the world, m: its side walls at x = xMin and xMax, the machine's wall at zBack, and the deck's edge at zFront. */
export interface PoolBounds {
  xMin: number;
  xMax: number;
  zBack: number;
  zFront: number;
  /** The deck's height above the still water, m. */
  deck: number;
  /** How deep the walls reach below the still water, m. */
  floor: number;
}

/** The deck's concrete ring around the pool, m wide; the ground runs on beyond it. */
const DECK_WIDTH = 30;
/** The ground beyond the deck reaches this far, m: past the far field's view. */
const GROUND_REACH = 1500;
/** The wave machine's hall behind its wall: depth across the pool's width, height, m. */
const HALL = { depth: 24, height: 9, overhang: 6 };
/** Louvres along the hall's pool side: how many, and the band they fill from its base, as shares of its height. */
const LOUVRES = { count: 7, from: 0.35, to: 0.9 };

type Block = [number, number, number, number, number, number, Color];

/**
 * The Wave Pool's surroundings (the movement-flow spec): concrete walls down to the pool floor along its sides
 * and at the machine's end, a deck around it, the ground beyond, and one plain hall for the wave machine with its
 * louvres facing the water, as in the user's clip. No crowd or props. Drawn only: the solver's side edges absorb the
 * waves, as a real pool is built to.
 */
export class PoolScenery {
  readonly group = new Group();
  private readonly concrete = new MeshStandardMaterial({ color: new Color('#cfcac0'), roughness: 0.9 });
  private readonly wall = new MeshStandardMaterial({ color: new Color('#bfc7c6'), roughness: 0.85 });
  private readonly ground = new MeshStandardMaterial({ color: new Color('#8f9a74'), roughness: 1 });
  private readonly hall = new MeshStandardMaterial({ color: new Color('#e8e1d2'), roughness: 0.8 });
  private readonly louvre = new MeshStandardMaterial({ color: new Color('#7d8586'), roughness: 0.6 });

  private blocks?: Block[];
  private readonly paints = [this.concrete, this.wall, this.ground, this.hall, this.louvre].map((material) => ({ material, own: material.color.clone() }));

  constructor() {
    this.group.visible = false;
    this.group.name = 'pool-scenery';
    // The deck, hall and ground (out to 1.5 km) grey toward the horizon in the Rich look, as the water does (`hazeLand.ts`).
    for (const material of [this.concrete, this.wall, this.ground, this.hall, this.louvre]) hazeMaterial(material);
  }

  /** Build the walls, deck, ground and hall around `bounds`, and show them. */
  show(bounds: PoolBounds, realistic = false): void {
    this.clear();
    // The detailed deck takes these colours into its own as it is built.
    if (realistic) this.tint([1, 1, 1]);
    // In the peeling pool batch the shell with the detailed deck and machine hall.
    this.blocks = realistic ? [] : undefined;
    const { xMin, xMax, zBack, zFront, deck, floor } = bounds;
    const width = xMax - xMin;
    const length = zFront - zBack;
    const midX = (xMin + xMax) / 2;
    const midZ = (zBack + zFront) / 2;
    const wallHeight = deck + floor;
    const wallY = deck - wallHeight / 2;
    // The walls: 0.4 m thick, from the pool floor to the deck, just outside the water.
    this.box(this.wall, 0.4, wallHeight, length, xMin - 0.2, wallY, midZ);
    this.box(this.wall, 0.4, wallHeight, length, xMax + 0.2, wallY, midZ);
    this.box(this.wall, width + 0.8, wallHeight, 0.4, midX, wallY, zBack - 0.2);
    // The deck's ring, and the ground past it, both a little under the deck so the coping reads as an edge.
    const outer = { xMin: xMin - DECK_WIDTH, xMax: xMax + DECK_WIDTH, zBack: zBack - HALL.depth - DECK_WIDTH, zFront: zFront + DECK_WIDTH };
    this.slab(this.concrete, outer.xMin, xMin - 0.4, outer.zBack, outer.zFront, deck);
    this.slab(this.concrete, xMax + 0.4, outer.xMax, outer.zBack, outer.zFront, deck);
    this.slab(this.concrete, xMin - 0.4, xMax + 0.4, outer.zBack, zBack - 0.4, deck);
    this.slab(this.concrete, xMin - 0.4, xMax + 0.4, zFront, outer.zFront, deck);
    this.slab(this.ground, -GROUND_REACH, outer.xMin, -GROUND_REACH, GROUND_REACH, deck - 0.05);
    this.slab(this.ground, outer.xMax, GROUND_REACH, -GROUND_REACH, GROUND_REACH, deck - 0.05);
    this.slab(this.ground, outer.xMin, outer.xMax, -GROUND_REACH, outer.zBack, deck - 0.05);
    this.slab(this.ground, outer.xMin, outer.xMax, outer.zFront, GROUND_REACH, deck - 0.05);
    // The machine's hall behind its wall, overhanging the deck a little, its louvres facing the water.
    const hallWidth = width + 2 * HALL.overhang;
    const hallZ = zBack - 0.4 - HALL.depth / 2;
    this.box(this.hall, hallWidth, HALL.height, HALL.depth, midX, deck + HALL.height / 2, hallZ);
    const face = zBack - 0.35;
    for (let k = 0; k < LOUVRES.count; k += 1) {
      const y = deck + HALL.height * (LOUVRES.from + ((LOUVRES.to - LOUVRES.from) * (k + 0.5)) / LOUVRES.count);
      this.box(this.louvre, hallWidth - 2, 0.18, 0.5, midX, y, face);
    }
    if (this.blocks) {
      this.group.add(deckDetails(bounds, this.blocks), plantedBanks(bounds));
      this.blocks = undefined;
    }
    this.group.visible = true;
  }

  /** The plain deck, hall and ground in the light of an hour (`HourLight.land`), red, green and blue over their own colours. */
  tint(light: readonly [number, number, number]): void {
    for (const { material, own } of this.paints) material.color.setRGB(own.r * light[0], own.g * light[1], own.b * light[2]);
  }

  hide(): void {
    this.clear();
    this.group.visible = false;
  }

  private box(material: MeshStandardMaterial, sx: number, sy: number, sz: number, x: number, y: number, z: number): void {
    if (this.blocks) {
      this.blocks.push([sx, sy, sz, x, y, z, material.color]);
      return;
    }
    const mesh = new Mesh(new BoxGeometry(sx, sy, sz), material);
    mesh.position.set(x, y, z);
    this.group.add(mesh);
  }

  /** A level slab at height y over x0…x1 × z0…z1. */
  private slab(material: MeshStandardMaterial, x0: number, x1: number, z0: number, z1: number, y: number): void {
    if (x1 <= x0 || z1 <= z0) return;
    if (this.blocks) {
      this.box(material, x1 - x0, 0.1, z1 - z0, (x0 + x1) / 2, y - 0.05, (z0 + z1) / 2);
      return;
    }
    const mesh = new Mesh(new PlaneGeometry(x1 - x0, z1 - z0), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    this.group.add(mesh);
  }

  private clear(): void {
    for (const child of [...this.group.children]) {
      this.group.remove(child);
      const mesh = child as Mesh<BufferGeometry, MeshStandardMaterial>;
      mesh.geometry.dispose();
      if (mesh instanceof InstancedMesh) mesh.dispose();
      if (mesh.userData.siteMaterial) mesh.material.dispose();
    }
  }
}

/** One instanced draw for the shell, joints, coping, rails, hall piers and roof. */
function deckDetails(b: PoolBounds, blocks: Block[]): InstancedMesh {
  const rand = seededRandom(841);
  const length = b.zFront - b.zBack;
  const midZ = (b.zFront + b.zBack) / 2;
  const width = b.xMax - b.xMin + 2 * HALL.overhang;
  const midX = (b.xMin + b.xMax) / 2;
  const add = (sx: number, sy: number, sz: number, x: number, y: number, z: number, finish: string, value = 1) =>
    blocks.push([sx, sy, sz, x, b.deck + y, z, new Color(finish).multiplyScalar(value)]);
  // Flush expansion joints aligned with the precast coping. A dark tile course
  // marks the wet edge. Leave the shelving beach at the other end open.
  const bays = Math.max(1, Math.round(length / 3.2));
  const span = length / bays;
  for (const [x, sign] of [[b.xMin, -1], [b.xMax, 1]]) {
    add(0.65, 0.12, length, x + sign * 0.325, 0.06, midZ, '#776e61');
    add(0.03, 0.21, length, x - sign * 0.015, -0.22, midZ, '#356a72');
    add(0.11, 0.016, length, x + sign * 0.97, 0.008, midZ, '#606358');
    for (let i = 0; i < bays; i++) {
      const z = b.zBack + span * i;
      add(0.72, 0.14, span - 0.026, x + sign * 0.325, 0.08, z + span / 2, '#e4dac3', 0.84 + rand() * 0.16);
      add(5.4, 0.012, 0.027, x + sign * 3.4, 0.006, z, '#857f73');
      add(0.085, 1.07, 0.085, x + sign * 1.55, 0.535, z + span / 2, '#45585b');
    }
    for (const height of [0.52, 1.06]) add(0.09, 0.084, length, x + sign * 1.55, height, midZ, '#829393');
  }
  // Shade behind the louvres, separated into bays by projecting concrete piers.
  const piers = Math.max(1, Math.round(width / 9));
  add(width, 5.26, 0.07, midX, 5.65, b.zBack - 0.34, '#283d43');
  add(width, 1.35, 0.10, midX, 0.68, b.zBack - 0.31, '#536363');
  for (let i = 0; i <= piers; i++) {
    const x = midX + width * (i / piers - 0.5);
    add(i % 4 === 0 ? 1.32 : 0.56, HALL.height, 0.72, x, HALL.height / 2, b.zBack - 0.38, '#e3daca');
  }
  add(width + 2.4, 0.42, HALL.depth + 1.2, midX, HALL.height + 0.21, b.zBack - HALL.depth / 2, '#cebca2');
  const batch = new InstancedMesh(new BoxGeometry(), hazeMaterial(new MeshStandardMaterial({ roughness: 0.83 })), blocks.length);
  const matrix = new Matrix4();
  blocks.forEach(([w, h, d, x, y, z, color], i) => {
    batch.setMatrixAt(i, matrix.makeScale(w, h, d).setPosition(x, y, z));
    batch.setColorAt(i, color);
  });
  batch.name = 'pool-deck';
  batch.userData.siteMaterial = true;
  return batch;
}

/**
 * A low planted embankment beyond the walk, with small groups of date palms.
 * The bank and the leaves share one coloured mesh. Index the four sides from
 * the same corners, expanding as they rise, so views from the water see a
 * continuous skyline even beyond the ends of the machine hall.
 */
function plantedBanks(b: PoolBounds): Mesh {
  const rand = seededRandom(193);
  const points: number[] = [], colors: number[] = [], indices: number[] = [];
  const vertex = (x: number, y: number, z: number, c: Color, light: number) => {
    points.push(x, y, z);
    colors.push(c.r * light, c.g * light, c.b * light);
    return points.length / 3 - 1;
  };
  const quad = (a: number, b: number, c: number, d: number) => indices.push(a, b, c, b, d, c);
  const bark = new Color('#735139');
  const palm = (x: number, y: number, z: number, height: number) => {
    const lean = (rand() - 0.5) * 0.32;
    const spread = Math.min(1, height / 7);
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      const r = (0.32 - 0.16 * t) * spread;
      for (let j = 0; j < 6; j++) {
        const a = j * Math.PI / 3;
        const p = vertex(x + height * lean * t * t + r * Math.cos(a), y + height * t, z + r * Math.sin(a), bark, 0.65 + 0.5 * rand());
        if (k) {
          const q = j === 5 ? p - 5 : p + 1;
          quad(p - 6, p, q - 6, q);
        }
      }
    }
    // Arching fronds in a spiral crown. The older leaves droop while new
    // growth reaches up. Vary their margins to break up the distant silhouettes.
    for (let j = 0; j < 19; j++) {
      const a = j * 2.40 + rand() * 0.42;
      const u = Math.cos(a), v = Math.sin(a);
      const age = j / 18;
      const length = (2.1 + 1.6 * Math.sin(Math.PI * age) + rand()) * spread;
      const leaf = new Color().setHSL(0.19 + rand() * 0.06, 0.31, 0.15 + 0.11 * rand());
      for (let k = 0; k <= 6; k++) {
        const t = k / 6;
        const rise = t * (1.85 - age * 1.55) - t * t * 1.12;
        const w = spread * (0.018 + (0.19 + rand() * 0.32) * Math.sin(Math.PI * t));
        for (const side of [-1, 1]) {
          const p = vertex(x + height * lean + u * length * t + v * w * side,
            y + height + length * rise - rand() * w, z + v * length * t - u * w * side, leaf, 0.48 + 0.67 * t);
          if (side > 0 && k) quad(p - 3, p - 2, p - 1, p);
        }
      }
    }
  };
  // Underplant the palms. The bank hides the lower ring of each shrub and
  // darkens under the canopy, so the trunks are grounded even without shadows.
  const scatter = seededRandom(8412);
  const shrub = (x: number, y: number, z: number) => {
    const leaf = new Color().setHSL(0.18 + 0.1 * scatter(), 0.32, 0.12 + 0.19 * scatter());
    const height = 0.8 + 0.98 * scatter();
    for (let k = 0; k < 4; k++) {
      for (let j = 0; j < 8; j++) {
        const a = j * Math.PI / 4;
        const r = (0.75 + 0.52 * scatter()) * [1.32, 1.22, 0.82, 0.06][k];
        const p = vertex(x + r * Math.cos(a), y + height * (k / 3 + scatter() * 0.25), z + r * Math.sin(a), leaf, 0.26 + k * 0.27);
        if (k) {
          const q = j === 7 ? p - 7 : p + 1;
          quad(p - 8, p, q - 8, q);
        }
      }
    }
  };
  const corners = [
    [b.xMin, b.zBack - HALL.depth], [b.xMax, b.zBack - HALL.depth],
    [b.xMax, b.zFront], [b.xMin, b.zFront],
  ];
  const banks = [
    [5.8, -0.1, '#bcad90'], [7.6, 0.41, '#9e985d'], [12, 1.18, '#697744'],
    [17, 0.72, '#536640'], [28, 1.25, '#7b8159'], [47, 3.25, '#64704d'],
    [66, 4.2, '#746d45'], [90, 2.8, '#b39b74'], [152, 8.5, '#ab9872'], [190, -0.2, '#b0a684'],
  ] as const;
  for (let side = 0; side < 4; side++) {
    const [x0, z0] = corners[side];
    const [x1, z1] = corners[(side + 1) % 4];
    const length = Math.hypot(x1 - x0, z1 - z0);
    const u = (x1 - x0) / length, v = (z1 - z0) / length;
    const count = Math.ceil(length / 2.5);
    const bank = points.length / 3;
    for (let row = 0; row < banks.length; row++) {
      const [d, h, color] = banks[row];
      const tint = new Color(color);
      for (let i = 0; i <= count; i++) {
        const s = (length + 2 * d) * i / count - d;
        const x = x0 + u * s + v * d, z = z0 + v * s - u * d;
        const wave = 0.28 * Math.sin(0.052 * x + 0.036 * z) + 0.21 * Math.cos(0.067 * z - 0.021 * x) + 0.10 * Math.sin(0.29 * x + 0.31 * z);
        const p = vertex(x, b.deck + h * (1 + wave), z, tint, 0.75 + 0.35 * rand());
        if (row && i) quad(p - count - 2, p - count - 1, p - 1, p);
      }
    }
    for (let s = 13 + 19 * rand(); s < length - 10; s += 41 + 32 * rand()) {
      const clump = 1 + Math.floor(3 * rand());
      for (let i = 0; i < clump; i++) {
        const d = 9 + rand() * 8;
        const along = s + 5.2 * i;
        const x = x0 + u * along + v * d, z = z0 + v * along - u * d;
        palm(x, b.deck - 0.06, z, 5 + rand() * 8.5);
        for (let j = 0; j < 14; j++) shrub(x + scatter() * 6 - 3, b.deck, z + scatter() * 5 - 2.5);
        for (let j = bank; j < bank + 5 * (count + 1); j++) {
          const distance = Math.hypot(points[3 * j] - x, points[3 * j + 2] - z);
          const shade = Math.min(1, 0.2 + 0.14 * distance);
          for (let k = 0; k < 3; k++) colors[3 * j + k] *= shade;
        }
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, hazeMaterial(new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.95 })));
  mesh.name = 'pool-bank';
  mesh.userData.siteMaterial = true;
  return mesh;
}
