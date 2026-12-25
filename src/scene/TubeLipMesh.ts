import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, type Material } from 'three';
import { STEEP_SLOTS, type SteepMap } from '../wave/steepMap';
import { LIP_STATIONS, NOTE_FLOATS, SHEET_ROWS, TubeLip } from '../wave/tube/tubeLip';
import { LIP_FLAG } from './water/lipGlsl';

const POINTS = LIP_STATIONS * SHEET_ROWS;

/**
 * The plunging lips of the Canyon's steep wall as drawn (`?canyonTube=near`, `tubeLip.ts`): a sheet for each wave that throws one, in the water's own
 * material (`withTubeLip`). The page works its points out from the lanes and their notes, new for each state of the sea; two waves' sheets lie one after the
 * other in the buffers, and what no wave throws is not drawn.
 */
export class TubeLipMesh {
  readonly mesh: Mesh;
  readonly notes = new Float32Array(NOTE_FLOATS);
  readonly lips = Array.from({ length: STEEP_SLOTS }, () => new TubeLip());
  /** Which waves throw one now, by slot. */
  readonly thrown = new Uint8Array(STEEP_SLOTS);
  private readonly place = new BufferAttribute(new Float32Array(3 * STEEP_SLOTS * POINTS), 3).setUsage(DynamicDrawUsage);
  private readonly way = new BufferAttribute(new Float32Array(4 * STEEP_SLOTS * POINTS), 4).setUsage(DynamicDrawUsage);

  constructor(material: Material) {
    const geometry = new BufferGeometry(), count = STEEP_SLOTS * POINTS, indices: number[] = [];
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) for (let n = 0; n < LIP_STATIONS - 1; n += 1) for (let row = 0; row < SHEET_ROWS - 1; row += 1) {
      // The stations run toward greater x, the rows from the crest toward the beach: from above it goes round to the left.
      const a = slot * POINTS + n * SHEET_ROWS + row, b = a + SHEET_ROWS;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
    geometry.setAttribute('position', this.place);
    geometry.setAttribute('lipWay', this.way);
    geometry.setAttribute('skirt', new BufferAttribute(new Float32Array(count), 1));
    geometry.setAttribute('onPatch', new BufferAttribute(new Float32Array(count).fill(LIP_FLAG), 1));
    geometry.setIndex(indices);
    this.mesh = new Mesh(geometry, material);
    this.mesh.name = 'tube lip';
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }

  /** A new state's lips; `rich`: whether the water's program is the one that knows them. `sea`: the sea's own surface, m. */
  update(map: SteepMap, write: (into: Float32Array) => void, sea: (x: number, z: number) => number, rich: boolean): void {
    this.thrown.fill(0);
    let sheets = 0;
    if (rich && map.live) {
      write(this.notes);
      this.lips.forEach((lip, slot) => {
        if (!lip.set(map, this.notes, slot, sea)) return;
        this.thrown[slot] = 1;
        this.place.array.set(lip.place, 3 * sheets * POINTS);
        for (let n = 0, o = 4 * sheets * POINTS; n < POINTS; n += 1, o += 4) {
          this.way.array[o] = lip.faces[3 * n];
          this.way.array[o + 1] = lip.faces[3 * n + 1];
          this.way.array[o + 2] = lip.faces[3 * n + 2];
          this.way.array[o + 3] = lip.own[n];
        }
        sheets += 1;
      });
    }
    this.mesh.visible = sheets > 0;
    if (sheets === 0) return;
    this.mesh.geometry.setDrawRange(0, sheets * 6 * (LIP_STATIONS - 1) * (SHEET_ROWS - 1));
    for (const part of [this.place, this.way]) {
      part.clearUpdateRanges();
      part.addUpdateRange(0, sheets * POINTS * part.itemSize);
      part.needsUpdate = true;
    }
  }

  clear(): void {
    this.thrown.fill(0);
    this.mesh.visible = false;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
  }
}
