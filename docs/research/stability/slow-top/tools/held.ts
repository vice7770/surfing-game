/**
 * A surfer who cannot fall, for one question: what do the board, the water and the weight do alone? The body is a mass on the deck at the place the feet press, on the game's own knees (spring and damper), its shins in the water;
 * it has no height over the feet, so nothing can tip, and the feet never let go. It stands for a surfer whose balance is perfect: such a one keeps the push of the feet through the body, and the board then feels just this mass.
 * - `weight`: the feet press at one place, whatever the board does.
 * - `soles`: the feet move their pressure within the soles (the support of the game's surfer) to keep the board at `roll` degrees and `trim` degrees nose up against the water under it: a real surfer's feet, without a balance to look after.
 */
import { Quaternion, Vector3 } from 'three';
import { createWaterSample, type SurfWater } from '../../../../../src/physics/SurfWater';
import { KNEE_STIFFNESS } from '../../../../../src/physics/standingBody';
import { RIDER_LEG } from '../../../../../src/physics/legSpring';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const G = 9.81, RHO = 1025, sample = createWaterSample();
/** The surfer's own turning inertia about the upright, kg·m² (a standing body, arms in). */
const YAW = 1.2;
/** Two shins and thighs: pieces of the leg above the deck, m, each as long as `PIECE`, and their width, m. */
const PIECES = [0.08, 0.22, 0.36, 0.5], PIECE = 0.14, WIDE = 0.11;
export interface Hold { how: 'weight' | 'soles'; /** The board's roll against the water, + with its +x rail down, deg. */ roll?: number; /** Nose up against the water, deg. */ trim?: number; /** Where the weight rests along the board from the middle of the feet, share of the way to the support's end. */ along?: number }

export class HeldMass {
  readonly attached = true; readonly upright = true; readonly freeBody = false; readonly ownBody = false; readonly frontPumping = false; readonly powerCapped = false;
  readonly standingSubsteps = 16;
  readonly velocity = new Vector3(); readonly push = new Vector3(); extension = 0; rate = 0; load = 0; readonly at = new Vector3(); slip = 0; steps = 0; draw = 0;
  private readonly r = new Vector3(); private readonly n = new Vector3(); private readonly f = new Vector3(); private readonly ext = new Vector3(); private rest = 0; private k = KNEE_STIFFNESS; private c = 0; private vb = new Vector3(); private wb = new Vector3(); private dt = 0;
  constructor(private readonly mass: number, private readonly support: { xMin: number; xMax: number; zMin: number; zMax: number }, private readonly deckY: (z: number) => number, private readonly hold: Hold) {
    this.c = 2 * RIDER_LEG.axialDamping * Math.sqrt(this.k * mass); this.rest = (mass * G) / this.k;
    this.at.set((support.xMin + support.xMax) / 2, 0, this.zOf(hold.along ?? 0));
  }
  private zOf(share: number): number { const mid = (this.support.zMin + this.support.zMax) / 2; return mid + share * (share > 0 ? this.support.zMax - mid : mid - this.support.zMin); }
  mount(board: Any): void { this.velocity.copy(board.velocity); this.extension = 0; }
  beginStep(): void { this.push.set(0, 0, 0); this.steps = 0; this.draw = 0; }
  endStep(): void { if (this.steps) this.push.multiplyScalar(1 / this.steps); this.load = this.push.length() / (this.mass * G); }
  coupleYaw(system: Float64Array): void { const n = this.n.toArray(); for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) system[(3 + i) * 6 + 3 + j] += YAW * n[i] * n[j]; }
  prepare(h: number, board: Any, water: SurfWater): void {
    const q = board.orientation as Quaternion; this.dt = h;
    this.n.set(0, 1, 0).applyQuaternion(q);
    const w = water.sampleAt(board.position.x, board.position.y, board.position.z, sample), up = new Vector3(w.normalX, w.normalY, w.normalZ).applyQuaternion(q.clone().invert()), spin = (board.angularVelocity as Vector3).clone().applyQuaternion(q.clone().invert());
    if (this.hold.how === 'soles') {
      // The water's upright seen from the board: x to its left, z ahead. + roll: the +x rail lies lower, + trim: the nose is up.
      const roll = Math.atan2(-up.x, up.y), trim = Math.atan2(up.z, up.y), want = ((this.hold.roll ?? 0) * Math.PI) / 180, nose = ((this.hold.trim ?? 6) * Math.PI) / 180, mid = (this.support.xMin + this.support.xMax) / 2, half = (this.support.xMax - this.support.xMin) / 2;
      // Feet out by the whole sole at 10 degrees off and at 1 rad/s; along the board by the whole stance at 12 degrees off.
      const x = mid + Math.max(-half, Math.min(half, half * ((want - roll) / 0.175 + spin.z / 1.2)));
      const s = (this.hold.along ?? 0) + Math.max(-2, Math.min(2, (trim - nose) / 0.21 - spin.x / 1.5));
      const z = this.zOf(Math.max(-1, Math.min(1, s))), ease = 1 - Math.exp(-h / 0.06);
      this.at.x += (x - this.at.x) * ease; this.at.z += (z - this.at.z) * ease;
    }
    this.at.y = this.deckY(this.at.z);
    const p = board.toWorld(this.at, new Vector3()) as Vector3; this.r.copy(p).sub(board.centerOfMass);
    // The shins in the water.
    this.ext.set(0, -this.mass * G, 0); this.draw = 0;
    for (const a of PIECES) {
      const at = p.clone().addScaledVector(this.n, a), s = water.sampleAt(at.x, at.y, at.z, sample), wet = Math.max(0, Math.min(1, (s.surfaceY - at.y) / PIECE + 0.5));
      if (!(wet > 0) || !s.wet) continue;
      const u = new Vector3(s.flowX, s.flowY, s.flowZ).sub(this.velocity); u.addScaledVector(this.n, -u.dot(this.n));
      this.ext.addScaledVector(u, 0.5 * RHO * (1 - (s.voidFraction ?? 0)) * 2 * PIECE * WIDE * wet * u.length());
    }
    this.vb.copy(board.velocity); this.wb.copy(board.angularVelocity);
  }
  coupleStanding(S: Float64Array, b: Float64Array, h: number): void {
    const N = 8, m = this.mass, r = this.r.toArray(), n = this.n.toArray(), K = this.k, C = this.c;
    // v' = v + w x r + n s: what the mass must become.
    const X = [[0, r[2], -r[1]], [-r[2], 0, r[0]], [r[1], -r[0], 0]]; // dw x r = X dw
    const carried = new Vector3().crossVectors(this.wb, this.r).add(this.vb).addScaledVector(this.n, this.rate);
    this.f.copy(this.ext).multiplyScalar(h).addScaledVector(carried.sub(this.velocity), -m);
    const f = this.f.toArray(), rn = [r[1] * n[2] - r[2] * n[1], r[2] * n[0] - r[0] * n[2], r[0] * n[1] - r[1] * n[0]];
    for (let i = 0; i < 3; i += 1) {
      S[i * N + i] += m; S[i * N + 6] += m * n[i]; S[6 * N + i] += m * n[i]; S[(3 + i) * N + 6] += m * rn[i]; S[6 * N + 3 + i] += m * rn[i]; b[i] += f[i];
      for (let j = 0; j < 3; j += 1) { S[i * N + 3 + j] += m * X[i][j]; S[(3 + i) * N + j] += m * X[j][i]; for (let k = 0; k < 3; k += 1) S[(3 + i) * N + 3 + j] += m * X[k][i] * X[k][j]; }
    }
    b[3] += r[1] * f[2] - r[2] * f[1]; b[4] += r[2] * f[0] - r[0] * f[2]; b[5] += r[0] * f[1] - r[1] * f[0];
    S[6 * N + 6] += m + h * (C + h * K);
    b[6] += n[0] * f[0] + n[1] * f[1] + n[2] * f[2] + h * (K * (this.rest - this.extension) - (C + h * K) * this.rate);
    S[7 * N + 7] = 1; b[7] = 0;
  }
  settleStanding(x: Float64Array): boolean { this.rate += x[6]; return true; }
  finish(h: number, board: Any): void {
    const was = this.velocity.clone(); this.velocity.crossVectors(board.angularVelocity, this.r).add(board.velocity).addScaledVector(this.n, this.rate); this.extension += h * this.rate;
    const j = this.velocity.clone().sub(was).multiplyScalar(this.mass / h).sub(this.ext); this.push.add(j); this.steps += 1; if (j.dot(this.n) < 0) this.draw += 1;
  }
}
