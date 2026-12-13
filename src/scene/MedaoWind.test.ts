import { Matrix4, type Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { coastalWind } from './coastalWind';
import { duneRoots, marramTuft, plantMarram } from './MedaoDetails';
import { shoreGulls } from './ShoreGulls';
import { medaoWind } from './MedaoWind';

it('keeps gusts going downwind and still in calm air', () => {
  const flow = new Vector3();
  for (const speed of [-6, 0, 6]) {
    for (let t = 0; t < 14; t += 0.1) {
      coastalWind(flow, speed, t, 75, 4);
      expect(Math.sign(flow.z)).toBe(Math.sign(speed));
      expect(Math.abs(flow.x)).toBeLessThanOrEqual(0.26 * Math.abs(speed));
    }
  }
});

it('hangs limp in calm air, turns at the mast and holds its shape on pause', () => {
  const { sleeve, updateWind } = medaoWind(96, 41, new MeshStandardMaterial());
  const attr = sleeve.geometry.getAttribute('position');
  const end = () => new Vector3().fromBufferAttribute(attr, attr.count - 1).applyQuaternion(sleeve.quaternion);
  expect(end().y).toBeLessThan(-1);
  updateWind(1, 6);
  expect(end().x).toBeGreaterThan(1);
  const once = attr.array.slice();
  updateWind(1, 6);
  expect(attr.array).toEqual(once);
  updateWind(1.3, 6);
  expect(attr.array).not.toEqual(once);
  updateWind(1.3, -6);
  expect(end().x).toBeLessThan(-1);
  expect(sleeve.geometry.getAttribute('normal').array.every(Number.isFinite)).toBe(true);
});

it('pins every dune blade at the root and bends the tips', () => {
  const tips = marramTuft().getAttribute('bladeTip');
  for (let i = 0; i < tips.count; i += 8) {
    expect(tips.getX(i)).toBe(0);
    expect(tips.getX(i + 7)).toBe(1);
  }
});

it('shades the grass roots without covering the rest of the dune', () => {
  const centre = new Matrix4().makeTranslation(10, 0, 0);
  const texture = duneRoots(centre.elements, 8);
  const { data, width, height } = texture.image;
  const middle = (height / 2) * width + Math.floor(width / 3);
  expect(data![middle]).toBeGreaterThan(210);
  expect(data![middle + 8]).toBe(0);
  expect(data![0]).toBe(0);
  texture.dispose();
});

it('keeps the gulls over the shore and clear of the bar, with a smaller flock on medium', () => {
  const flock = shoreGulls();
  const bird = flock.group.children[0] as Mesh;
  flock.setDetail('low');
  expect(flock.group.visible).toBe(false);
  flock.setDetail('medium');
  expect(flock.group.children.filter(child => child.visible)).toHaveLength(2);
  flock.setDetail('ultra');
  expect(flock.group.children.filter(child => child.visible)).toHaveLength(3);
  let largestBeat = 0;
  for (let i = 0; i < 160; i++) {
    flock.update(i / 5, 6);
    expect(bird.position.y).toBeGreaterThan(2);
    expect(bird.position.x).toBeLessThan(-10);
    largestBeat = Math.max(largestBeat, ...bird.morphTargetInfluences!);
  }
  expect(largestBeat).toBeGreaterThan(0.8);
  const position = bird.position.clone();
  const pose = bird.morphTargetInfluences!.slice();
  flock.update(159 / 5, 6);
  expect(bird.position).toEqual(position);
  expect(bird.morphTargetInfluences).toEqual(pose);
  flock.dispose();
});

it('seats the roots on both faces of the triangulated ridge, including the last row', () => {
  const grid = [0, 0, 0, 0.5, 2, 0, 0, 1, 1, 0.5, 1, 1];
  function height(x: number, z: number) {
    const tuft = new Matrix4().makeTranslation(x, 0, z - 120);
    plantMarram(tuft.elements, grid, 2, 0);
    return tuft.elements[13] + 0.045;
  }
  expect(height(0.375, 0.25)).toBeCloseTo(1.25);
  expect(height(0.125, 0.75)).toBeCloseTo(0.75);
  expect(height(0.25, 1.2)).toBeCloseTo(1);
});
