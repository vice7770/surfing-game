import { BoxGeometry, Color, Group, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import { FOAM_SECTION_FIELD, FOAM_SECTION_STRIDE, FOAM_STAGE } from '../wave/foamEngine/foamSections';
import { PocketMap } from '../wave/pocketMap';

/**
 * The Canyon foam engine's diagnostic (`?foamEngine=on`, part 1): not a look, a graph laid on the water. Each metre of
 * breaking crest has a tile from its crest to its foot in its stage's colour, and two bars on the crest: the wide one is
 * the power it loses now, the thin white one its throw. It reads the snapshot's sections and writes nothing.
 */
export const FOAM_STAGE_COLORS: Record<number, string> = {
  [FOAM_STAGE.formation]: '#ffd21f', [FOAM_STAGE.impact]: '#ff2a1f', [FOAM_STAGE.rolling]: '#ff7bd0',
  [FOAM_STAGE.collapse]: '#7a4dff', [FOAM_STAGE.lace]: '#1fb6ff',
};
/** Watts a metre for each metre of bar. */
export const FOAM_POWER_SCALE = 4000;

/** Sections drawn at once. */
const CAPACITY = 3200;
/** The tile's lift over the water, clear of today's raised foam, and its thickness, m. */
const LIFT = 0.5;
const THICK = 0.06;

export class FoamEngineMesh {
  readonly group = new Group();
  /** False hides it though its sections are followed (the capture tool's plain pictures). */
  shown = true;
  readonly tiles: InstancedMesh;
  readonly bars: InstancedMesh;
  readonly throws: InstancedMesh;
  private readonly matrix = new Matrix4();
  private readonly place = new Vector3();
  private readonly size = new Vector3();
  private readonly turn = new Quaternion();
  private readonly colors = new Map(Object.entries(FOAM_STAGE_COLORS).map(([stage, color]) => [Number(stage), new Color(color)]));
  private pocket?: PocketMap;

  constructor() {
    // Unit boxes standing on their base, so a scale is a size.
    const box = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const make = () => {
      const mesh = new InstancedMesh(box, new MeshBasicMaterial({ toneMapped: false, fog: false }), CAPACITY);
      mesh.frustumCulled = false;
      mesh.count = 0;
      this.group.add(mesh);
      return mesh;
    };
    this.tiles = make();
    this.bars = make();
    this.throws = make();
    this.group.name = 'foam-engine-diagnostic';
  }

  /** Lay the `count` sections out over the water's heights; `width` is a column's, m, `pocket` the steep pocket's lanes. */
  update(sections: Float32Array, count: number, width: number, pocket: Float32Array | undefined, heightAt: (x: number, z: number) => number): void {
    const F = FOAM_SECTION_FIELD;
    if (!pocket?.length) this.pocket = undefined;
    else if (this.pocket?.lanes !== pocket) this.pocket = new PocketMap(pocket);
    const shown = Math.min(count, CAPACITY);
    for (let n = 0; n < shown; n += 1) {
      const o = n * FOAM_SECTION_STRIDE;
      const x = sections[o + F.x];
      const z = sections[o + F.z];
      const base = heightAt(x, z) + LIFT;
      const at = z + (this.pocket ? this.pocket.shiftAt(x, z).s : 0);
      const color = this.colors.get(sections[o + F.stage])!;
      const length = Math.max(0.4, sections[o + F.foot]);
      // The tile lies along the face, from the crest's height to the foot's.
      const drop = heightAt(x, z + length) + LIFT - base;
      this.turn.setFromAxisAngle(ACROSS, -Math.atan2(drop, length));
      this.put(this.tiles, n, x, base + drop / 2, at + length / 2, width * 0.9, THICK, Math.hypot(length, drop), color);
      this.turn.identity();
      this.put(this.bars, n, x, base, at, width * 0.7, sections[o + F.power] / FOAM_POWER_SCALE, 0.25, color);
      this.put(this.throws, n, x, base, at - 0.3, width * 0.3, sections[o + F.burst] / FOAM_POWER_SCALE, 0.12, WHITE);
    }
    for (const mesh of [this.tiles, this.bars, this.throws]) {
      mesh.count = shown;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  private put(mesh: InstancedMesh, n: number, x: number, y: number, z: number, wide: number, high: number, long: number, color: Color): void {
    mesh.setMatrixAt(n, this.matrix.compose(this.place.set(x, y, z), this.turn, this.size.set(wide, Math.max(1e-3, high), long)));
    mesh.setColorAt(n, color);
  }
}

const WHITE = new Color('#ffffff');
const ACROSS = new Vector3(1, 0, 0);
