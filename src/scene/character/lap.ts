import { Matrix4, Vector3, type SkinnedMesh } from 'three';
import { BONES } from '../rig/humanoidBones';
import { LAP, type Lap } from '../rig/lap';

/**
 * How far the front of each thigh, skin or cloth, stands off the line from the hip to the knee, m, at `LAP.at` along it (`HumanoidRig.lap`): the
 * highest point within half a hand's width of that line, on the meshes as they are worn, in their bind pose. The bones' own turn when the surfer sits
 * moves it by about a centimetre at most (`sittingHands.test.ts` reads the drawn hand on the drawn thigh).
 */
export function lapOf(meshes: readonly SkinnedMesh[]): Lap {
  const lap: Lap = { left: LAP.at.map(() => 0), right: LAP.at.map(() => 0) };
  const point = new Vector3(), along = new Vector3(), front = new Vector3(), across = new Vector3();
  for (const { geometry, skeleton, bindMatrix } of meshes) {
    const names = skeleton.bones.map(({ name }) => name), bind = bindMatrix.clone().invert();
    const joint = (name: string) => new Vector3().setFromMatrixPosition(new Matrix4().copy(skeleton.boneInverses[names.indexOf(name)]).invert()).applyMatrix4(bind);
    const places = geometry.getAttribute('position'), bones = geometry.getAttribute('skinIndex'), weights = geometry.getAttribute('skinWeight');
    for (const side of ['left', 'right'] as const) {
      const hip = joint(BONES.upLeg[side]);
      const long = along.subVectors(joint(BONES.leg[side]), hip).length();
      along.divideScalar(long);
      front.set(0, 0, 1).addScaledVector(along, -along.z).normalize();
      across.crossVectors(along, front);
      const own = [BONES.upLeg[side], BONES.leg[side], BONES.hips].map((name) => names.indexOf(name));
      for (let i = 0; i < places.count; i += 1) {
        point.fromBufferAttribute(places, i).sub(hip);
        if (Math.abs(point.dot(across)) > LAP.half) continue;
        const at = point.dot(along) / long, off = point.dot(front);
        if (off <= 0 || at < LAP.at[0] - LAP.near || at > LAP.at[LAP.at.length - 1] + LAP.near) continue;
        let share = 0;
        for (let k = 0; k < 4; k += 1) if (own.includes(bones.getComponent(i, k))) share += weights.getComponent(i, k);
        if (share < 0.5) continue;
        LAP.at.forEach((place, n) => { if (Math.abs(at - place) <= LAP.near) lap[side][n] = Math.max(lap[side][n], off); });
      }
    }
  }
  return lap;
}
