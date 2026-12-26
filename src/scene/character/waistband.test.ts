import { Triangle, Vector3, type SkinnedMesh } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { STANCE_RECIPES, drawnRecipe, type StanceRecipe } from '../../dev/ridingPoses';
import type { RiderVisualState } from '../rig/riderVisualState';
import { RIG_SWITCHES } from '../rig/stanceBlend';
import { SkinnedSurfer } from './SkinnedSurfer';
import { surferFile } from './surferFiles';
import { readSurfer } from './surferTestSupport';

/** Every so many steps the band is read, and the poses it is read in: `drawn` says when the surfer is in it. */
const POSES: Record<string, { recipe: StanceRecipe; every: number; drawn: (state: RiderVisualState, sit: number) => boolean }> = {
  sitting: { recipe: { ...STANCE_RECIPES.sit, seconds: 6.2 }, every: 60, drawn: (_, sit) => sit === 1 },
  'the deepest crouch': { recipe: { ...STANCE_RECIPES['pump-compression'], controls: [{ at: 0.2, crouch: 1, compress: 1 }], seconds: 1.6 }, every: 15, drawn: ({ clock }) => clock > 1 },
  lying: { recipe: { ...STANCE_RECIPES.paddling, seconds: 4 }, every: 30, drawn: ({ clock }) => clock > 2 },
  'climbing on': { recipe: { ...STANCE_RECIPES['climb-grab'], seconds: 8, swim: undefined, hold: undefined }, every: 8, drawn: ({ swim }) => swim.climbing },
};
/** Half the width of the hollow along the spine, m: a waistband spans it. */
const HOLLOW = 0.045;

describe('the waistband of the three men\'s board shorts', () => {
  const switches = { ...RIG_SWITCHES };
  beforeAll(() => {
    Object.assign(RIG_SWITCHES, { twistHips: 'whole', turnLead: 'on', turnTrunk: 'into', bodyMoves: 'clips', backShape: 'human', restPose: 'tall', turnOver: 'together' });
    return () => {
      for (const key of Object.keys(RIG_SWITCHES)) delete RIG_SWITCHES[key as keyof typeof RIG_SWITCHES];
      Object.assign(RIG_SWITCHES, switches);
    };
  });

  it.each(['surfer3', 'surfer4', 'surfer5'] as const)('%s: goes with the skin of the back, sitting, crouched, lying and climbing on', async (body) => {
    const surfer = SkinnedSurfer.fromScene(await readSurfer(`public/${surferFile(body, true)}`));
    surfer.setOutfit('boardShorts');
    const meshes = new Map<string, SkinnedMesh>();
    surfer.group.traverse((object) => { if ((object as SkinnedMesh).isSkinnedMesh) meshes.set(object.name, object as SkinnedMesh); });
    const cloth = meshes.get('Shorts')!, skin = meshes.get('LOD0')!;
    // The inner side of the band's upper edge on the back, one point every 6 degrees.
    const place = cloth.geometry.getAttribute('position'), normal = cloth.geometry.getAttribute('normal'), highest = new Map<number, number>();
    for (let i = 0; i < place.count; i += 1) {
      const x = place.getX(i), back = 0.02 - place.getZ(i);
      if (back < 0 || normal.getX(i) * x - normal.getZ(i) * back > 0) continue;
      const column = Math.round((Math.atan2(x, back) * 180) / Math.PI / 6);
      if (!(place.getY(highest.get(column) ?? i) > place.getY(i))) highest.set(column, i);
    }
    const band = [...highest.values()];
    expect(band.length).toBeGreaterThan(25);
    const { index } = skin.geometry, points = skin.geometry.getAttribute('position'), low = Math.min(...band.map((i) => place.getY(i))) - 0.12, near: number[] = [];
    for (let i = 0; i < index!.count; i += 3) {
      const corners = [0, 1, 2].map((k) => index!.getX(i + k));
      if (corners.every((at) => points.getY(at) > low && points.getY(at) < low + 0.3 && Math.abs(points.getX(at)) < 0.25)) near.push(...corners);
    }
    const drawn = (mesh: SkinnedMesh, i: number) => mesh.getVertexPosition(i, new Vector3()).applyMatrix4(mesh.matrixWorld);
    const gaps = () => {
      surfer.group.updateMatrixWorld(true);
      const at = new Map([...new Set(near)].map((i) => [i, drawn(skin, i)])), triangle = new Triangle(), closest = new Vector3();
      return band.map((i) => {
        const point = drawn(cloth, i);
        let least = Infinity;
        for (let k = 0; k < near.length; k += 3) {
          triangle.set(at.get(near[k])!, at.get(near[k + 1])!, at.get(near[k + 2])!);
          least = Math.min(least, triangle.closestPointToPoint(point, closest).distanceTo(point));
        }
        return least;
      });
    };
    const sewn = gaps();
    for (const [pose, { recipe, every, drawn: inPose }] of Object.entries(POSES)) {
      surfer.resetMotion();
      let steps = 0, read = 0;
      drawnRecipe(recipe, 'regular', new Vector3(), (state) => {
        surfer.update(state);
        if (!inPose(state, (surfer as unknown as { body: { rig: { waterWeights: { sit: number } } } }).body.rig.waterWeights.sit) || steps++ % every) return;
        read += 1;
        gaps().forEach((gap, i) => {
          const where = `${pose} at ${state.clock.toFixed(1)} s, ${(100 * place.getX(band[i])).toFixed(0)} cm from the middle`;
          // As sewn it lies within 1.1 cm of the skin (at the sides; behind them 1), and up to 1.3 cm off it over the hollow along the spine.
          expect(gap, where).toBeLessThan(Math.abs(place.getX(band[i])) < HOLLOW ? 0.0145 : 0.012);
          expect(gap - sewn[i], where).toBeLessThan(0.002);
        });
      });
      expect(read, pose).toBeGreaterThan(2);
    }
  }, 60000);
});
