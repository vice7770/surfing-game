import { Bone, BoxGeometry, BufferGeometry, Group, Matrix4, Mesh, PerspectiveCamera, Skeleton, SkinnedMesh, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { seeThroughBox, targetBox, TARGET_STEP } from './seeThroughBox';

const WIDTH = 640;
const HEIGHT = 360;
const camera = new PerspectiveCamera(55, 16 / 9, 0.1, 1000);
camera.position.set(0, 2.5, 8);
camera.lookAt(0, 0, 0);
camera.updateMatrixWorld();
const view = (surface: number) => ({ projection: camera.projectionMatrix, view: camera.matrixWorldInverse, width: WIDTH, height: HEIGHT, surface: () => surface });
const board = (x: number, y: number, turn = 0) => {
  const mesh = new Mesh(new BoxGeometry(0.5, 0.07, 1.8));
  mesh.position.set(x, y, 0);
  mesh.rotation.set(0.2 * turn, turn, 0.4 * turn);
  mesh.updateMatrixWorld();
  return mesh;
};
const texel = (x: number, y: number, z: number) => {
  const p = new Vector3(x, y, z).project(camera);
  return [(p.x * 0.5 + 0.5) * WIDTH, (p.y * 0.5 + 0.5) * HEIGHT];
};

describe('the part of the see-through layer the rider and the board take', () => {
  it('holds every point of a board under the water, where it is and where refraction can raise it', () => {
    for (let turn = 0; turn < 6; turn += 0.5) {
      const mesh = board(turn - 3, -0.4, turn);
      const box = seeThroughBox([mesh], view(0));
      const at = mesh.geometry.getAttribute('position');
      for (let i = 0; i < at.count; i += 1) {
        const p = new Vector3().fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld);
        for (const y of [p.y, p.y / 2, 0]) {
          const [u, v] = texel(p.x, y, p.z);
          expect(u).toBeGreaterThan(box.x);
          expect(u).toBeLessThan(box.x + box.width);
          expect(v).toBeGreaterThan(box.y);
          expect(v).toBeLessThan(box.y + box.height);
        }
      }
      expect(box.width * box.height).toBeLessThan(0.4 * WIDTH * HEIGHT);
    }
  });

  it('is nothing for what is wholly above the water or out of the picture, and everything for a camera inside it', () => {
    expect(seeThroughBox([board(0, 1.5)], view(0)).width).toBe(0);
    expect(seeThroughBox([board(60, -0.4)], view(0)).width).toBe(0);
    const near = board(0, 2.4);
    near.position.z = 8;
    near.updateMatrixWorld();
    expect(seeThroughBox([near], view(3))).toEqual({ x: 0, y: 0, width: WIDTH, height: HEIGHT });
  });

  it('takes a skinned rider by the bones, all of them once a foot is in', () => {
    const rider = (y: number) => {
      const bones = [0, 0.9, 1.7].map((up) => {
        const bone = new Bone();
        bone.position.set(0, y + up, 0);
        bone.updateMatrixWorld();
        return bone;
      });
      const mesh = new SkinnedMesh(new BufferGeometry());
      mesh.bind(new Skeleton(bones, bones.map(() => new Matrix4())));
      return new Group().add(mesh);
    };
    const box = seeThroughBox([rider(-0.1)], view(0));
    const [, head] = texel(0, 1.6, 0);
    expect(box.y + box.height).toBeGreaterThan(head);
    expect(seeThroughBox([rider(0.6)], view(0)).width).toBe(0);
  });

  it('keeps a target while the box still fits, and lies wholly inside the layer', () => {
    const first = targetBox({ x: 300, y: 100, width: 130, height: 90 }, { width: 1, height: 1 }, WIDTH, HEIGHT);
    expect(first.width % TARGET_STEP).toBe(0);
    const next = targetBox({ x: 310, y: 95, width: 150, height: 99 }, first, WIDTH, HEIGHT);
    expect([next.width, next.height]).toEqual([first.width, first.height]);
    const edge = targetBox({ x: 600, y: 330, width: 40, height: 30 }, first, WIDTH, HEIGHT);
    expect(edge.x + edge.width).toBeLessThanOrEqual(WIDTH);
    expect(edge.y + edge.height).toBeLessThanOrEqual(HEIGHT);
    expect(edge.x).toBeLessThanOrEqual(600);
    expect(targetBox({ x: 0, y: 0, width: WIDTH, height: HEIGHT }, first, WIDTH, HEIGHT)).toEqual({ x: 0, y: 0, width: WIDTH, height: HEIGHT });
  });
});
