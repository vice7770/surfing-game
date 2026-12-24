import { FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE } from '../../wave/foamEngine/foamBirths';
import { FOAM_LENS } from './foamFill';
import type { SurfaceGrid } from '../WaterSurface';
import { STEEP_LIP, type SteepWall } from './foamSteep';
import { PLUME_DENSITY } from '../water/richWaterGlsl';

/**
 * The water's own white under the live pieces of foam (part 5 of the foam engine). Between two pieces one sees the water, and
 * there it is as full of air as the foam on it: where the fronts carry loose foam, the water is fresh whitewater, by its own
 * look and light.
 *
 * It comes from the rows of `foamFront` (`FoamBirths.front`), which the page has as numbers, and goes into the foam and the air
 * the water uploads anyway (`WaterSurface.foamTone`). So nothing is read back from the card, the water's program is the same
 * with the engine on and off, and it takes no texture: on the Canyon that program holds 17 already, one over the sixteen.
 *
 * The nodes lie a metre apart, so none of them can say where the foam ends: in or out would draw steps from node to node. They
 * say how far it is to the front's own edge, half white on it, and the picture between them follows the edge.
 *
 * The lace reads the air as how fresh the foam on it is, up to 1. The sea's own is a share of bubbles, 0.2 at the most, and the glow
 * of the water under the foam is that share times how deep they go. So where the air is raised for the lace, its depth comes down
 * for the glow (`keepGlow`).
 */
export const FOAM_UNDER = {
  /** Loose foam on the water, m, from which it begins to be white under it, and is white whole (P). */
  depth: [0.01, 0.05] as const,
  /** Behind the crest the foam falls by e in so many s, and is gone after the second (LAWS, "wake"). */
  wake: [0.45, 1.1] as const,
  /**
   * What it leaves lying on the water stays closed for the first and opens until the second, s behind the crest, then only the sea's
   * own foam is left (P). Cut off with the loose foam it ended in a hard line across the water, closed on one side and gone on the other.
   */
  opens: [0.5, 2.4] as const,
  /** Loose foam, m, from which there is air under it and it is bright, and is so whole: it is dull long before it is torn (P). */
  bright: [0.02, 0.16] as const,
  /** On the Canyon's steep face the water is white only under a front this thick, m, and whole from the second (P). */
  wall: [0.07, 0.18] as const,
  /** Across the front's edge the white goes from all to nothing over so many nodes: fewer, and it steps from node to node. */
  edge: 2.5,
  /** How often the nodes beside raised air settle on their depth (`keepGlow`): a third time changes nothing more. */
  rounds: 2,
  /** The mean of the law's lens over its length, over its top. */
  lens: FOAM_LENS,
} as const;

const smooth = (from: number, to: number, v: number) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };

export class FoamUnder {
  private deep = new Float32Array(0);
  /** How closed what it left lying still is, 0 to 1, times how much front is beside a node. */
  private left = new Float32Array(0);
  /** How much front is beside a node, and how far on the front's edge is, m, times that. */
  private near = new Float32Array(0);
  private ahead = new Float32Array(0);
  /** The nodes some front reaches, so the rest is never looked at. */
  private readonly touched: number[] = [];
  /** The nodes whose air is raised, and those round them; what the sea's own air and depth were at both, and where that is kept. */
  private readonly raised: number[] = [];
  private readonly beside: number[] = [];
  private own = new Float32Array(0);
  private kept = new Uint8Array(0);
  /** Of the nine nodes round one: which, the air now, the sea's own air and depth, the foam; and nine numbers a node beside. */
  private readonly at = new Int32Array(9);
  private readonly now = new Float64Array(9);
  private readonly bubbles = new Float64Array(9);
  private readonly reach = new Float64Array(9);
  private readonly foam = new Float64Array(9);
  private shares = new Float64Array(0);

  /**
   * Whiten `surface` (height, foam) and `air` (air, plume depth), two numbers a node of `grid`, under `count` rows of `front`.
   * The rows stand where their crests were `lag` s ago: they are carried on at their own pace. It never takes white away.
   * `wall`: the Canyon's steep face. The rows stand on it as it is drawn, the nodes are the sea's own: they whiten the water that stands under the row.
   */
  write(surface: Float32Array, air: Float32Array, grid: SurfaceGrid, front: Float32Array, count: number, lag = 0, wall?: SteepWall): void {
    const { nx, nz, spacing, xMin, zMin } = grid;
    if (this.deep.length !== nx * nz) {
      for (const name of ['deep', 'left', 'near', 'ahead'] as const) this[name] = new Float32Array(nx * nz);
      this.own = new Float32Array(2 * nx * nz);
      this.kept = new Uint8Array(nx * nz);
    }
    const { deep, left, near, ahead: on, touched, raised } = this;
    const U = FOAM_UNDER;
    const edge = U.edge * spacing;
    for (let row = 0; row < count; row += 1) {
      const o = row * FOAM_FRONT_STRIDE;
      const thick = front[o + R.thick];
      let long = front[o + R.length];
      if (!(thick > 0) || !(long > 0) || front[o + R.foam] < 1e-3) continue;
      const nX = front[o + R.normalX];
      const nZ = front[o + R.normalZ];
      const pace = Math.max(1, front[o + R.pace]);
      const x = front[o + R.x] + nX * pace * lag;
      let z = front[o + R.z] + nZ * pace * lag;
      let thin = 1;
      const own = wall ? wall.own(x, z) : Number.NaN;
      if (own === own) {
        // Down the drawn face as the mass lies there (`foamFill.ts`), and white only well inside it: the edge is wider than a young front is long.
        const { lane } = wall!, high = front[o + R.height], broke = Math.max(0, front[o + R.since] + lag + STEEP_LIP.falls * Math.sqrt(high));
        z = lane.zc + own;
        // The wall is seen square on: under a thin front one saw white glass with hardly a piece on it.
        thin = 1 - lane.g * (1 - smooth(U.wall[0], U.wall[1], thick));
        long += lane.g * (Math.max(0, wall!.down(own, long, 0.2 * high + 4.905 * broke * broke) - edge / 2) - long);
      }
      // Neighbours share the metre between them. Narrower than a node's own metre a front would slip between two nodes.
      const wide = Math.max(front[o + R.width], spacing);
      const back = Math.max(U.wake[1], U.opens[1]) * pace;
      const closed = thin * smooth(U.depth[0], U.depth[1], thick / U.lens);
      // Its strip, from behind the crest to its toe, and the nodes round that.
      const reach = long + edge / 2;
      const xs = [x - nX * back, x + nX * reach];
      const zs = [z - nZ * back, z + nZ * reach];
      const [sx, sz] = [Math.abs(nZ) * wide, Math.abs(nX) * wide];
      const i0 = Math.max(0, Math.ceil((Math.min(...xs) - sx - xMin) / spacing));
      const i1 = Math.min(nx - 1, Math.floor((Math.max(...xs) + sx - xMin) / spacing));
      const j0 = Math.max(0, Math.ceil((Math.min(...zs) - sz - zMin) / spacing));
      const j1 = Math.min(nz - 1, Math.floor((Math.max(...zs) + sz - zMin) / spacing));
      for (let j = j0; j <= j1; j += 1) {
        const dz = zMin + j * spacing - z;
        // Aslant the strip is a thin band in its box: of this line of nodes only those between its sides and its ends.
        let [from, to] = [xMin + i0 * spacing - x, xMin + i1 * spacing - x];
        if (Math.abs(nZ) > 1e-3) { const [mid, half] = [(dz * nX) / nZ, wide / Math.abs(nZ)]; from = Math.max(from, mid - half); to = Math.min(to, mid + half); }
        if (Math.abs(nX) > 1e-3) { const [a, b] = [(-back - dz * nZ) / nX, (reach - dz * nZ) / nX]; from = Math.max(from, Math.min(a, b)); to = Math.min(to, Math.max(a, b)); }
        const last = Math.floor((to + x - xMin) / spacing + 1e-6);
        for (let i = Math.ceil((from + x - xMin) / spacing - 1e-6); i <= last; i += 1) {
          const dx = xMin + i * spacing - x;
          const beside = 1 - Math.abs(dx * nZ - dz * nX) / wide;
          const ahead = dx * nX + dz * nZ;
          if (beside <= 0 || ahead >= reach || ahead <= -back) continue;
          const since = Math.max(0, -ahead / pace);
          const n = j * nx + i;
          if (near[n] === 0) touched.push(n);
          near[n] += beside;
          on[n] += beside * (long - ahead);
          if (since < U.wake[1]) deep[n] += (beside * thin * thick * Math.exp(-since / U.wake[0]) * (1 - smooth(0.6 * U.wake[1], U.wake[1], since))) / U.lens;
          if (closed > 0) left[n] += beside * closed * (1 - smooth(U.opens[0], U.opens[1], since));
        }
      }
    }
    for (const n of touched) {
      const inside = Math.min(1, Math.max(0, 0.5 + on[n] / near[n] / edge)) * Math.min(1, near[n]);
      const loose = deep[n] / near[n];
      const white = inside * Math.max(smooth(U.depth[0], U.depth[1], loose), left[n] / near[n]);
      deep[n] = left[n] = near[n] = on[n] = 0;
      if (white > surface[2 * n + 1]) surface[2 * n + 1] = white;
      // The air lies under closed foam only: beyond it, it would be a haze round the lace.
      const full = white * smooth(U.bright[0], U.bright[1], loose) * Math.max(0, 2 * inside - 1);
      if (full > air[2 * n]) {
        this.keep(air, n);
        raised.push(n);
        air[2 * n + 1] *= air[2 * n] / full;
        air[2 * n] = full;
      }
    }
    touched.length = 0;
    this.keepGlow(surface, air, nx, nz);
  }

  private keep(air: Float32Array, n: number): void {
    this.kept[n] = 1;
    this.own[2 * n] = air[2 * n];
    this.own[2 * n + 1] = air[2 * n + 1];
  }

  /**
   * The glow is air times depth, and at a raised node that is the sea's own already. But the card lays each of the two out straight from
   * node to node: halfway from air 1 to a node without any, whose depth still stands at a metre and a half, lies half the air on
   * most of that depth, a white line along the grid. So the nodes beside take the depth that brings the product nearest to the sea's
   * own at themselves, halfway to each neighbour and in the middle of each cell: least squares, counted by how much of it is seen,
   * less where it is white anyway and less under foam. Their air stays, and with it the lace.
   */
  private keepGlow(surface: Float32Array, air: Float32Array, nx: number, nz: number): void {
    const { raised, beside, own, kept } = this;
    for (const n of raised) {
      const [i, j] = [n % nx, Math.floor(n / nx)];
      for (let b = Math.max(0, j - 1); b <= Math.min(nz - 1, j + 1); b += 1) {
        for (let a = Math.max(0, i - 1); a <= Math.min(nx - 1, i + 1); a += 1) {
          const m = b * nx + a;
          if (kept[m] === 0) { this.keep(air, m); beside.push(m); }
        }
      }
    }
    if (this.shares.length < 9 * beside.length) this.shares = new Float64Array(18 * beside.length);
    const { shares, at, now, bubbles, reach, foam } = this;
    shares.fill(0, 0, 9 * beside.length);
    // What a node's best depth takes of its eight neighbours', and what it is without them (the fifth of the nine, its own place).
    beside.forEach((n, row) => {
      const i = n % nx;
      const j = (n - i) / nx;
      let any = 0;
      for (let q = -1, k = 0; q <= 1; q += 1) {
        for (let p = -1; p <= 1; p += 1, k += 1) {
          // Past the grid's edge the node itself stands in.
          const m = n + (i + p < 0 || i + p >= nx ? 0 : p) + (j + q < 0 || j + q >= nz ? 0 : q * nx);
          const was = kept[m] === 1 ? own : air;
          at[k] = m;
          now[k] = air[2 * m];
          bubbles[k] = was[2 * m];
          reach[k] = was[2 * m + 1];
          foam[k] = surface[2 * m + 1];
          any += bubbles[k];
        }
      }
      // No bubbles all round: no glow either, so no depth.
      if (any === 0) return;
      const o = 9 * row;
      let bottom = 0;
      for (let k = 0; k < 9; k += 1) {
        // The mean of four: a cell's corners, a side's two ends twice, or the node itself.
        const a = k < 3 ? 1 : k < 6 ? 4 : 7;
        const b = 3 + (k % 3);
        const glow = ((bubbles[4] + bubbles[a] + bubbles[b] + bubbles[k]) * (reach[4] + reach[a] + reach[b] + reach[k])) / 16;
        const fill = PLUME_DENSITY * glow;
        const seen = Math.max(0.05, 1 - (foam[4] + foam[a] + foam[b] + foam[k]) / 4) / (1 + fill * (1 + 0.5 * fill));
        const each = (seen * (now[4] + now[a] + now[b] + now[k])) / 16;
        const pull = each * (1 + (at[a] === n ? 1 : 0) + (at[b] === n ? 1 : 0) + (at[k] === n ? 1 : 0));
        if (at[a] !== n) shares[o + a] -= pull * each;
        if (at[b] !== n) shares[o + b] -= pull * each;
        if (at[k] !== n) shares[o + k] -= pull * each;
        shares[o + 4] += pull * seen * glow;
        bottom += pull * pull;
      }
      for (let k = 0; k < 9; k += 1) shares[o + k] /= bottom;
    });
    for (let round = 0; round < FOAM_UNDER.rounds; round += 1) {
      for (let row = 0; row < beside.length; row += 1) {
        const n = beside[row];
        const o = 9 * row;
        let depth = shares[o + 4];
        for (let k = 0; k < 9; k += 1) {
          const share = shares[o + k];
          if (k !== 4 && share !== 0) depth += share * air[2 * (n + (k % 3) - 1 + (k < 3 ? -nx : k < 6 ? 0 : nx)) + 1];
        }
        air[2 * n + 1] = Math.max(0, depth);
      }
    }
    for (const n of raised) kept[n] = 0;
    for (const n of beside) kept[n] = 0;
    raised.length = beside.length = 0;
  }
}
