/**
 * Round W1b: 3.8h's level budget (3.9a's `tools/budget.py`), computed in the probe step by step, read only.
 *
 * Between consecutive steps (1/60 s) of a standing rider, the speed through the water u = |v_board − w|, level, along its
 * own level direction e (the mean of the two steps' directions), split into:
 * - `slope`: gravity along the face, −σ Σ F_y / M dt, σ the surface's slope along e (the water sample's `slopeX/Z`);
 * - each force's push along the surface's track, (F·e + σ F_y) / M dt, for the board's water parts (`BoardBody.forces`, the
 *   step's mean, N): `Fb` buoyancy, `Fp` pressure, `Fam` added mass, `Frad` radiation, `Ffr` friction, `Fbed` bed, `Ffin`
 *   fins, `Frl` rails, `Ffro` froth, `Fsuc` suction; and `Fr`, the water on the rider's body (its last substep, as 3.8h);
 * - `rel`: the rider's motion on the board, −(m_r / M) e·Δ(v_r − v_b);
 * - `wch`: the water's own change along the path, −e·Δw;
 * - `res`: Δu less the rest.
 * M is board plus rider. The 3.9a old rider's three pushes are zero on the new rider and left out.
 * Also per step the hull's drag over its load, −(Fp + Fb + Ffr along the track) / (M g), with u after the step: 3.9a's
 * "hull total ÷ load".
 */
import type { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const G = 9.81;
export const PARTS = ['Fb', 'Fp', 'Fam', 'Frad', 'Ffr', 'Fbed', 'Ffin', 'Frl', 'Ffro', 'Fsuc', 'Fr'] as const;
export const TERMS = ['slope', ...PARTS, 'rel', 'wch', 'res', 'du'] as const;
type V = [number, number, number];
interface Prev { vb: V; vr: V; w: V }
export interface BudgetStep { terms: Record<string, number>; u: number; dragOverLoad: number }

const sample = createWaterSample();
const KEY: Record<string, string> = { Fb: 'buoyancy', Fp: 'pressure', Fam: 'addedMass', Frad: 'radiation', Ffr: 'friction', Fbed: 'bed', Ffin: 'fins', Frl: 'rails', Ffro: 'froth', Fsuc: 'suction' };

export class Budget {
  private prev = new WeakMap<RideSession, Prev>();

  /** Read after the session's step. Returns the step's budget when this and the previous step were both read. */
  read(session: RideSession, water: SurfWater, standing: boolean): BudgetStep | null {
    const board = session.board as Any;
    const rd = session.rider as Any;
    const p = board.position;
    const under = water.sampleAt(p.x, p.y, p.z, sample);
    const out = under.outsideDomain;
    const now: Prev = {
      vb: [board.velocity.x, board.velocity.y, board.velocity.z], vr: [rd.velocity.x, rd.velocity.y, rd.velocity.z],
      w: out ? [0, 0, 0] : [under.flowX, under.flowY, under.flowZ],
    };
    const before = this.prev.get(session);
    this.prev.set(session, now);
    if (!before || !standing) return null;
    const dt = 1 / 60;
    const mb = board.mass, mr = rd.mass, M = mb + mr;
    const u0x = before.vb[0] - before.w[0], u0z = before.vb[2] - before.w[2];
    const u1x = now.vb[0] - now.w[0], u1z = now.vb[2] - now.w[2];
    let ex = u0x + u1x, ez = u0z + u1z;
    const n = Math.hypot(ex, ez);
    if (n < 1e-9) return null;
    ex /= n; ez /= n;
    const sig = (out ? 0 : under.slopeX) * ex + (out ? 0 : under.slopeZ) * ez;
    const forces: Record<string, { x: number; y: number; z: number }> = {};
    for (const part of PARTS) forces[part] = part === 'Fr' ? rd.waterForce : board.forces[KEY[part]];
    let fy = 0;
    for (const part of PARTS) fy += forces[part].y;
    const terms: Record<string, number> = { slope: (-sig * fy) / M * dt };
    const along: Record<string, number> = {};
    for (const part of PARTS) {
      const f = forces[part];
      along[part] = f.x * ex + f.z * ez + sig * f.y;
      terms[part] = (along[part] / M) * dt;
    }
    terms.rel = -(mr / M) * (ex * (now.vr[0] - now.vb[0] - (before.vr[0] - before.vb[0])) + ez * (now.vr[2] - now.vb[2] - (before.vr[2] - before.vb[2])));
    terms.wch = -(ex * (now.w[0] - before.w[0]) + ez * (now.w[2] - before.w[2]));
    terms.du = Math.hypot(u1x, u1z) - Math.hypot(u0x, u0z);
    let rest = 0;
    for (const k of TERMS) if (k !== 'res' && k !== 'du') rest += terms[k];
    terms.res = terms.du - rest;
    return { terms, u: Math.hypot(u1x, u1z), dragOverLoad: -(along.Fp + along.Fb + along.Ffr) / (M * G) };
  }
}

/** Sums of steps' terms, and the steps' (u, drag over load) pairs, rounded. */
export class BudgetBin {
  sums: Record<string, number> = {};
  pairs: [number, number][] = [];
  steps = 0;
  add(s: BudgetStep): void {
    for (const [k, v] of Object.entries(s.terms)) this.sums[k] = (this.sums[k] ?? 0) + v;
    this.pairs.push([Number(s.u.toFixed(3)), Number(s.dragOverLoad.toFixed(4))]);
    this.steps += 1;
  }
  take(): Record<string, unknown> {
    const out = { n: this.steps, b: Object.fromEntries(Object.entries(this.sums).map(([k, v]) => [k, Number(v.toFixed(5))])), dw: this.pairs };
    this.sums = {}; this.pairs = []; this.steps = 0;
    return out;
  }
}
