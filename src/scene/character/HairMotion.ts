import { Float32BufferAttribute, MathUtils, Matrix4, Quaternion, Vector3, type Bone, type SkinnedMesh } from 'three';
import { strandStyles } from './hairStyles';
import { coastalWind } from '../coastalWind';
import { BONES } from '../rig/humanoidBones';

const BENDS = 8;

/** Share the bend targets across instances. Keep the optional Blender Soaked
 * shape after them so all three passes deform the hair before skinning. */
function bendTargets(mesh: SkinnedMesh, eyeHeight: number, length: number) {
  const geo = mesh.geometry;
  if ((geo.morphAttributes.position?.length ?? 0) < BENDS) {
    const soaked = geo.morphAttributes.position?.[0];
    const soakedNormal = geo.morphAttributes.normal?.[0];
    const style = strandStyles[(Array.isArray(mesh.material) ? mesh.material[0] : mesh.material).name];
    const flow = style?.baked && geo.getAttribute('color');
    const strandUV = soaked && !flow && geo.getAttribute('uv');
    const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const flex = strandStyles[material.name]?.flex ?? 1;
    const p = geo.getAttribute('position');
    const side = new Float32Array(p.count * 3);
    const back = new Float32Array(p.count * 3);
    const lift = new Float32Array(p.count * 3);
    const middle = [side.slice(), back.slice(), lift.slice()];
    const fan = side.slice(), twist = side.slice();
    const normal = geo.getAttribute('normal');
    const normals = normal ? Array.from({ length: BENDS }, () => new Float32Array(p.count * 3)) : [];
    for (let i = 0; i < p.count; i++) {
      const nape = MathUtils.clamp((eyeHeight - p.getY(i)) / length, 0, 1);
      const backWeight = 1 - MathUtils.smoothstep(p.getZ(i), -0.02, 0.045);
      // The GLB has V=1 at each root. Give the fringe a little movement
      // independent of its height, with the full swing reserved for the nape.
      // Baked hair says at each point how free it is: tied hair on the skull stays put.
      const strand = flow ? flow.getW(i) : strandUV ? MathUtils.clamp(1 - strandUV.getY(i), 0, 1) : 0;
      const t = flow || strandUV ? Math.max(nape * backWeight, 0.5 * strand) : nape;
      const loose = flow || strandUV ? flex * strand * (0.52 + 0.48 * backWeight) : backWeight;
      if (t === 0 || loose === 0) continue;
      const bend = t * t * loose;
      // Opposite sides of the cut have different trailing edges. Use the same
      // continuous field for the textured underlayer and the individual locks.
      const across = MathUtils.clamp(p.getX(i) / 0.085, -1, 1);
      const aft = MathUtils.clamp((-p.getZ(i) - 0.075) / 0.07, -1, 1);
      fan[3 * i] = across * bend;
      twist[3 * i] = -aft * bend;
      twist[3 * i + 2] = -across * bend;
      if (normal) {
        // For a lateral bend x(y), the normal's y component changes by
        // -normal.x * dx/dy. Bend the highlights with the silhouette.
        const nx = normal.getX(i), nz = normal.getZ(i);
        const k = 3 * i + 1;
        const tipSlope = 2 * t * loose / length;
        const midSlope = (2 - 4 * t) * loose / length;
        normals[0][k] = nx * tipSlope;
        normals[1][k] = nz * tipSlope;
        normals[3][k] = nx * midSlope;
        normals[4][k] = nz * midSlope;
        normals[6][k] = across * nx * tipSlope;
        normals[7][k] = -(aft * nx + across * nz) * tipSlope;
      }
      side[3 * i] = bend;
      back[3 * i + 2] = bend;
      lift[3 * i + 1] = bend;
      // A quadratic curve with its root pinned and a separate moving
      // control point. The middle can settle while the ends still swing.
      for (let axis = 0; axis < 3; axis++) middle[axis][3 * i + axis] = 2 * t * (1 - t) * loose;
    }
    geo.morphTargetsRelative = true;
    geo.morphAttributes.position = [side, back, lift, ...middle, fan, twist].map(a => new Float32BufferAttribute(a, 3));
    if (normal) geo.morphAttributes.normal = normals.map(a => new Float32BufferAttribute(a, 3));
    if (soaked) {
      geo.morphAttributes.position.push(soaked);
      if (normal) geo.morphAttributes.normal!.push(soakedNormal ?? new Float32BufferAttribute(new Float32Array(p.count * 3), 3));
    }
  }
  mesh.updateMorphTargets();
}

/** How much of the way each target moves a point: the ends' bend, and the middle's. */
const ENDS = 0, MIDDLE = 3; // each: aside, back (z), up (y)
/** A tail lies this far off the back, half its own thickness, m; and stands off at most this far at its end, m. */
const LIES = 0.012, STANDS_OFF = 0.12;

/**
 * A tail that hangs behind the back (`hangs`): how far it has to stand off so that it lies on the back and not in it,
 * as when the head is tilted up to paddle or in a low turn. It moves out as if tilted from its knot.
 */
class Back {
  /** Places down the tail's inner side at rest: where, how far `Soaked` moves it, its share of a tilt, and its room from the back there. */
  private readonly places: { at: Vector3; soaked: Vector3; share: number; room: number }[] = [];
  /** The back's own outline between the shoulder blades, metres: the hindmost point for each centimetre of height. */
  private readonly outline: number[] = [];
  private readonly from: number;
  private readonly carry = new Matrix4();
  private readonly toBack = new Matrix4();
  private readonly at = new Vector3();
  private readonly way = new Vector3();

  constructor(tail: SkinnedMesh, back: readonly SkinnedMesh[], private readonly head: number, private readonly spine: number) {
    const p = tail.geometry.getAttribute('position');
    const position = tail.geometry.morphAttributes.position!;
    const heights = back.flatMap(({ geometry }) => {
      const q = geometry.getAttribute('position');
      return Array.from({ length: q.count }, (_, i) => [q.getX(i), q.getY(i), q.getZ(i)]);
    }).filter(([x, y]) => Math.abs(x) < 0.045 && y > 1);
    this.from = 1;
    for (let k = 0; k < 60; k++) {
      const near = heights.filter(([, y]) => Math.abs(y - this.from - k / 100) < 0.012);
      this.outline.push(near.length ? Math.min(...near.map(([, , z]) => z)) : Infinity);
    }
    const rows = new Map<number, number>();
    for (let i = 0; i < p.count; i++) {
      if (Math.abs(p.getX(i)) > 0.03 || p.getZ(i) > -0.05 || this.share(position, i) < 0.12) continue;
      const row = Math.round(p.getY(i) / 0.015), before = rows.get(row);
      if (before === undefined || p.getZ(i) > p.getZ(before)) rows.set(row, i);
    }
    for (const i of rows.values()) {
      const at = new Vector3().fromBufferAttribute(p, i), soaked = new Vector3();
      if (position.length > BENDS) soaked.fromBufferAttribute(position[BENDS], i);
      this.places.push({ at, soaked, share: this.share(position, i), room: MathUtils.clamp(this.surface(at.y) - at.z, 0, LIES) });
    }
  }

  private share(targets: { getX(i: number): number }[], i: number): number {
    return targets[ENDS].getX(i) + 0.5 * targets[MIDDLE].getX(i);
  }

  private surface(y: number): number {
    const k = (y - this.from) * 100, i = Math.floor(k);
    if (i < 0 || i + 1 >= this.outline.length) return Infinity;
    return MathUtils.lerp(this.outline[i], this.outline[i + 1], k - i);
  }

  /** The way out, metres in the head's own axes at rest. */
  push({ skeleton: { bones, boneInverses } }: SkinnedMesh, weights: readonly number[]): Vector3 {
    this.carry.multiplyMatrices(bones[this.head].matrixWorld, boneInverses[this.head]);
    this.toBack.multiplyMatrices(bones[this.spine].matrixWorld, boneInverses[this.spine]).invert().multiply(this.carry);
    let most = 0;
    for (const { at, soaked, share, room } of this.places) {
      this.at.copy(at).addScaledVector(soaked, weights[BENDS] ?? 0);
      this.at.x += weights[ENDS] * share;
      this.at.z += weights[ENDS + 1] * share;
      this.at.applyMatrix4(this.toBack);
      const surface = this.surface(this.at.y);
      if (surface < 0) most = Math.max(most, (this.at.z - surface + room) / share);
    }
    this.way.set(0, 0, -Math.min(most, STANDS_OFF));
    return this.way.transformDirection(this.carry.copy(this.toBack).invert()).multiplyScalar(Math.min(most, STANDS_OFF));
  }
}

/** A damped spring at the nape, in world metres. Turns displace the nape
 * even if the head centre is fixed. Roots and short cuts stay on the rig. */
export class HairMotion {
  private readonly head: Bone;
  private readonly inverseBind = new Quaternion();
  private readonly rotation = new Quaternion();
  private readonly anchor = new Vector3();
  private readonly last = new Vector3();
  private readonly tip = new Vector3();
  private readonly velocity = new Vector3();
  private readonly middle = new Vector3();
  private readonly middleVelocity = new Vector3();
  private readonly travel = new Vector3();
  private readonly air = new Vector3();
  private readonly delta = new Vector3();
  private phase = 0;
  private twist = 0;
  private fan = 0;
  private wind = 0;
  private soaked = 0;
  private clump = 0;
  private under = 0;
  private readonly limit: number;
  private ready = false;
  private time?: number;
  private readonly back?: Back;

  /** `behind`: what a tail that hangs lies against, the body and its shirt. */
  constructor(private readonly meshes: SkinnedMesh[], eyeHeight: number, behind: readonly SkinnedMesh[] = []) {
    const { skeleton } = meshes[0];
    const index = skeleton.bones.findIndex(b => b.name === BONES.head);
    this.head = skeleton.bones[index];
    this.inverseBind.setFromRotationMatrix(skeleton.boneInverses[index]);
    let length = 0.11;
    for (const mesh of meshes) {
      // Geometry bounds can include bend targets added by an earlier clone.
      const rest = mesh.geometry.getAttribute('position');
      for (let i = 0; i < rest.count; i++) length = Math.max(length, eyeHeight - rest.getY(i));
    }
    // Both layers of a cut must have the same displacement at the same height.
    for (const mesh of meshes) bendTargets(mesh, eyeHeight, length);
    this.limit = MathUtils.clamp(length * 0.24, 0.034, 0.086);
    const spine = skeleton.bones.findIndex(b => b.name === BONES.spine[2]);
    const tail = meshes.find(m => strandStyles[(Array.isArray(m.material) ? m.material[0] : m.material).name]?.hangs && !m.name.endsWith('Far'));
    if (tail && behind.length && spine >= 0) this.back = new Back(tail, behind, index, spine);
  }

  /** The tail lifted off the back, after the springs have had their say. */
  private lieOnBack() {
    if (!this.back) return;
    const way = this.back.push(this.meshes[0], this.meshes[0].morphTargetInfluences!);
    if (way.lengthSq() === 0) return;
    for (const { morphTargetInfluences: weights } of this.meshes) for (const [k, d] of [way.x, way.z, way.y].entries()) {
      weights![ENDS + k] += d;
      weights![MIDDLE + k] += 0.5 * d;
    }
  }

  /** Wind in world +Z (onshore), retained moisture and the fraction still immersed. */
  environment(wind: number, moisture: number, submerged: number, seaTime?: number) {
    if (seaTime !== undefined) this.phase = seaTime;
    this.wind = MathUtils.clamp(wind, -12, 12);
    this.soaked = moisture;
    this.under = submerged;
  }

  reset() {
    this.ready = false;
    this.time = undefined;
    this.velocity.setScalar(0);
    this.middleVelocity.setScalar(0);
    this.phase = this.fan = this.twist = 0;
    this.clump = MathUtils.smoothstep(this.soaked, 0.03, 0.93);
    for (const mesh of this.meshes) {
      const weights = mesh.morphTargetInfluences!;
      weights.fill(0);
      if (weights.length > BENDS) weights[BENDS] = this.clump;
    }
  }

  atTime(seconds: number) {
    if (seconds === this.time) return;
    this.update(seconds - (this.time ?? seconds));
    this.time = seconds;
  }

  update(dt: number) {
    this.head.getWorldQuaternion(this.rotation).multiply(this.inverseBind);
    this.anchor.set(0, 0, -0.11).applyQuaternion(this.rotation);
    this.anchor.add(this.delta.setFromMatrixPosition(this.head.matrixWorld));
    // Do not drag a previous pose across a restart, teleport or pause.
    if (!this.ready || !(dt > 0 && dt <= 0.15) || this.anchor.distanceToSquared(this.last) > 1) {
      this.reset();
      this.tip.copy(this.anchor);
      this.middle.copy(this.anchor);
      this.last.copy(this.anchor);
      this.ready = true;
      this.lieOnBack();
      return;
    }
    const steps = Math.ceil(dt * 120);
    const h = dt / steps;
    const wet = this.soaked, under = this.under;
    // Smooth discontinuous spray/immersion samples without changing ocean contact.
    this.clump = MathUtils.damp(this.clump, MathUtils.smoothstep(wet, 0.03, 0.93), 8, dt);
    const omega = (this.limit > 0.05 ? 17 : 24) * (1 + 0.22 * wet);
    this.travel.subVectors(this.anchor, this.last).divideScalar(dt);
    // Air drag is relative to the head. Damping toward the moving anchor
    // avoids a perpetual maximum bend when the board is travelling fast.
    for (let step = 1; step <= steps; step++) {
      this.phase += h;
      coastalWind(this.air, this.wind, this.phase, this.anchor.x, this.anchor.z);
      this.air.sub(this.travel).clampLength(0, 9);
      const loose = (1 - under) * (1 - 0.76 * wet);
      const flutter = loose * this.air.length() / 9;
      // Free ends spread and twist in gusts. Saturated locks gather, then
      // open back out as they dry. Both changes lag the current air speed.
      const fan = 0.011 * flutter + 0.008 * under - 0.012 * wet;
      const twist = 0.014 * flutter * (Math.sin(this.phase * 7.1) + 0.35 * Math.sin(this.phase * 12.7));
      this.fan += (fan - this.fan) * (1 - Math.exp(-7 * h));
      this.twist += (twist - this.twist) * (1 - Math.exp(-13 * h));
      this.air.multiplyScalar(this.limit * 0.081 * (1 - under) * (1 - 0.68 * wet));
      // Loose ends hang lower once soaked, and float up during immersion.
      this.air.y = this.limit * (0.62 * under - 0.21 * wet);
      // Evaluate both springs at the start of the substep. Targeting a
      // future anchor would push the tips forward by two steps at speed.
      this.delta.lerpVectors(this.last, this.anchor, (step - 1) / steps);
      this.middleVelocity.sub(this.travel);
      this.middleVelocity.addScaledVector(this.delta.addScaledVector(this.air, 0.22).sub(this.middle), h * (1.65 * omega) ** 2);
      this.middleVelocity.multiplyScalar(Math.exp(-(2.5 + wet) * omega * h)).add(this.travel);

      this.delta.copy(this.middle).addScaledVector(this.air, 0.78).sub(this.tip);
      this.velocity.sub(this.travel).addScaledVector(this.delta, h * omega * omega);
      this.velocity.multiplyScalar(Math.exp(-(1.38 + 0.60 * wet + 0.46 * under) * omega * h)).add(this.travel);
      this.middle.addScaledVector(this.middleVelocity, h);
      this.tip.addScaledVector(this.velocity, h);
    }
    this.last.copy(this.anchor);
    this.rotation.invert();
    this.bend(this.tip, 0, this.limit * (1 - 0.36 * wet));
    this.bend(this.middle, 3, 0.38 * this.limit * (1 - 0.44 * wet));
    this.lieOnBack();
  }

  private bend(point: Vector3, index: number, limit: number) {
    const offset = this.delta.subVectors(point, this.anchor).applyQuaternion(this.rotation);
    offset.clampLength(0, limit);
    const lift = Math.min(0.022, (offset.x ** 2 + offset.z ** 2) * 0.31 / limit);
    for (const mesh of this.meshes) {
      const weights = mesh.morphTargetInfluences!;
      if (index === 0) {
        weights[6] = this.fan;
        weights[7] = this.twist;
        if (weights.length > BENDS) weights[BENDS] = this.clump;
      }
      weights[index] = offset.x;
      weights[index + 1] = Math.min(index === 0 ? 0.012 : 0.005, offset.z);
      weights[index + 2] = lift + offset.y * (0.34 + 0.42 * this.under);
    }
  }
}
