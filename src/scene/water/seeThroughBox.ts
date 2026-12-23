import type { Matrix4, Mesh, Object3D, SkinnedMesh } from 'three';

/**
 * Where on the picture the rider's and the board's parts under the water can lie, so that their layer
 * (`seeThrough.ts`) is drawn and read there only. Every mesh is held by points: a skinned one by its bones, a hard one by
 * the corners of its box. A point stands for a ball around it, wider by its depth under the water, since the layer
 * raises what lies deep to where refraction shows it.
 */

/** Skin and cloth around a bone, m. */
export const BONE_ROOM = 0.35;
/** Room around a hard mesh's box, m. */
export const HARD_ROOM = 0.1;

/** Texels of a layer, the lower left corner and the size; none under the water: a width of 0. */
export interface LayerBox { x: number; y: number; width: number; height: number }

export interface BoxView {
  projection: Matrix4;
  view: Matrix4;
  /** The whole layer's size, texels. */
  width: number;
  height: number;
  /** The highest water within a metre or two of (x, z), m. */
  surface: (x: number, z: number) => number;
}

export function seeThroughBox(roots: readonly Object3D[], { projection, view, width, height, surface }: BoxView): LayerBox {
  const p = projection.elements;
  const v = view.elements;
  let left = Infinity;
  let right = -Infinity;
  let low = Infinity;
  let high = -Infinity;
  let whole = false;
  // One mesh's points: x, y, z, its ball's radius. Any of them touching the water brings in all: what joins them does too.
  let points: number[] = [];
  let wet = false;
  const add = (x: number, y: number, z: number, room: number) => {
    const depth = surface(x, z) - y;
    if (depth > -room) wet = true;
    points.push(x, y, z, room + Math.max(0, depth));
  };
  const close = () => {
    for (let k = 0; wet && k < points.length; k += 4) {
      const [x, y, z, r] = [points[k], points[k + 1], points[k + 2], points[k + 3]];
      const ex = v[0] * x + v[4] * y + v[8] * z + v[12];
      const ey = v[1] * x + v[5] * y + v[9] * z + v[13];
      const away = -(v[2] * x + v[6] * y + v[10] * z + v[14]);
      if (away - r < 0.2) whole = true;
      else {
        for (const d of [away - r, away + r]) {
          left = Math.min(left, (p[0] * (ex - r)) / d - p[8]);
          right = Math.max(right, (p[0] * (ex + r)) / d - p[8]);
          low = Math.min(low, (p[5] * (ey - r)) / d - p[9]);
          high = Math.max(high, (p[5] * (ey + r)) / d - p[9]);
        }
      }
    }
    points = [];
    wet = false;
  };
  const skeletons = new Set<object>();
  for (const root of roots) {
    root.traverseVisible((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh) return;
      const { skeleton } = mesh as SkinnedMesh;
      if (skeleton) {
        if (skeletons.has(skeleton)) return;
        skeletons.add(skeleton);
        for (const bone of skeleton.bones) {
          const e = bone.matrixWorld.elements;
          add(e[12], e[13], e[14], BONE_ROOM);
        }
      } else {
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        const { min, max } = mesh.geometry.boundingBox!;
        const e = mesh.matrixWorld.elements;
        for (let k = 0; k < 8; k += 1) {
          const x = k & 1 ? max.x : min.x;
          const y = k & 2 ? max.y : min.y;
          const z = k & 4 ? max.z : min.z;
          add(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14], HARD_ROOM);
        }
      }
      close();
    });
  }
  if (whole) return { x: 0, y: 0, width, height };
  const texel = (ndc: number, size: number, room: number) => Math.min(size, Math.max(0, Math.round((ndc * 0.5 + 0.5) * size) + room));
  const x = texel(left, width, -3);
  const y = texel(low, height, -3);
  const w = texel(right, width, 3) - x;
  const h = texel(high, height, 3) - y;
  return left > right || w <= 0 || h <= 0 ? { x: 0, y: 0, width: 0, height: 0 } : { x, y, width: w, height: h };
}

/** Targets come in steps of this many texels, so that a moving rider does not make a new one each picture. */
export const TARGET_STEP = 64;

/** `box` grown to a target's size: the one held (`was`) while it is large enough and not two steps too large. */
export function targetBox(box: LayerBox, was: { width: number; height: number }, width: number, height: number): LayerBox {
  const side = (need: number, held: number, full: number) =>
    (held >= need && held <= full && held <= need + 3 * TARGET_STEP ? held : Math.min(full, (Math.ceil(need / TARGET_STEP) + 1) * TARGET_STEP));
  const w = side(box.width, was.width, width);
  const h = side(box.height, was.height, height);
  return { x: Math.min(box.x, width - w), y: Math.min(box.y, height - h), width: w, height: h };
}
