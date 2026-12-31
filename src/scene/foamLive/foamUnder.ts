import { FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE } from '../../wave/foamEngine/foamBirths';
import { FOAM_LENS } from './foamFill';
import { FoamLies, type FoamThere } from './foamLies';
import type { SurfaceGrid } from '../WaterSurface';
import { STEEP_LIP, type SteepWall } from './foamSteep';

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
  /**
   * Behind the crest there is no white from before the front carried foam: laid straight back from one that had only just begun, it ended
   * in a line across the wave. Soft over so many s (P).
   */
  begins: 0.25,
  /** Loose foam, m, from which there is air under it and it is bright, and is so whole: it is dull long before it is torn (P). */
  bright: [0.02, 0.16] as const,
  /** On the Canyon's steep face the water is white only under a front this thick, m, and whole from the second (P). */
  wall: [0.07, 0.18] as const,
  /** In the wall's water bubbles come up from its lip's landing until so many s after it (P). */
  lands: 0.4,
  /** Across the front's edge the white goes from all to nothing over so many nodes: fewer, and it steps from node to node. */
  edge: 2.5,
  /**
   * How hard a node beside raised air holds to its own depth, against the bubbles it has itself (`keepGlow`; P, tried on five moments of
   * two seas: less, and the water round the foam is darker than the sea's own; more, and it is paler).
   */
  holds: 150,
  /** The mean of the law's lens over its length, over its top. */
  lens: FOAM_LENS,
} as const;

const smooth = (from: number, to: number, v: number) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };

/** The laws of `write` for a node by itself: what its crest left there `since` s ago (`FoamLies`). */
function leaves(since: number, inside: number, carried: number, loose: number, closed: number, into: FoamThere): void {
  const U = FOAM_UNDER;
  into.inside = inside;
  into.loose = since < U.wake[1] ? loose * Math.exp(-since / U.wake[0]) * (1 - smooth(0.6 * U.wake[1], U.wake[1], since)) : 0;
  const had = since > 0 && carried < U.begins ? 1 - smooth(Math.max(0, carried + since - U.begins), carried + since, since) : 1;
  into.white = inside * had * Math.max(smooth(U.depth[0], U.depth[1], into.loose), closed * (1 - smooth(U.opens[0], U.opens[1], since)));
}

export class FoamUnder {
  private deep = new Float32Array(0);
  /** How closed what it left lying still is, 0 to 1, times how much front is beside a node. */
  private left = new Float32Array(0);
  /** Whether the front beside a node carried foam when its crest passed there, 0 to 1, times how much front is. */
  private had = new Float32Array(0);
  /** How much front is beside a node, and how far on the front's edge is, m, times that. */
  private near = new Float32Array(0);
  private ahead = new Float32Array(0);
  /** The nodes some front reaches, so the rest is never looked at. */
  private readonly touched: number[] = [];
  /** Which nodes' air is raised, the sea's own air and depth at each of them in their order, and the nodes beside them. */
  private up = new Uint8Array(0);
  private own = new Float32Array(0);
  private readonly beside: number[] = [];
  /** On the wall: how far each line of nodes across the shore is past its lip's landing, 0 to 1, and how many metres of front told so. */
  private landed = new Float32Array(0);
  private told = new Float32Array(0);
  /** `?foamWake=lies`: how long ago the crest passed a node, times how much front is there; and what the crests have left on the water. */
  private late = new Float32Array(0);
  private readonly lies?: FoamLies;

  /** `?foamGlow=own`: the water under the foam is no brighter than the sea's own where a node's foam has only begun, either (`keepGlow`). */
  glow?: 'own';
  /** With it: for each raised node its place in the list of them, where its own air and depth stand; and how much air its foam has brought it. */
  private place = new Int32Array(0);
  private brought = new Float32Array(0);

  /** `wake` 'lies' (`?foamWake=lies`): what is behind a crest stays where the crest left it. Without it, it is laid straight back from the crest anew each time. */
  constructor(wake?: 'lies') {
    if (wake === 'lies') this.lies = new FoamLies(leaves, Math.max(FOAM_UNDER.wake[1], FOAM_UNDER.opens[1]), FOAM_UNDER.begins);
  }

  /** Another sea: nothing lies on it yet. */
  forget(): void { this.lies?.forget(); }

  /**
   * Whiten `surface` (height, foam) and `air` (air, plume depth), two numbers a node of `grid`, under `count` rows of `front`.
   * `carried`: for how long each has carried foam, s (`FoamBirths.carried`). The rows stand where their crests were `lag` s ago: they are carried on at their own pace. It never takes white away.
   * `wall`: the Canyon's steep face. The rows stand on it as it is drawn, the nodes are the sea's own: they whiten the water that stands under the row.
   * `now`: the moment of the water, sea time, s, for the foam that lies.
   */
  write(surface: Float32Array, air: Float32Array, grid: SurfaceGrid, front: Float32Array, count: number, carried: Float32Array, lag = 0, wall?: SteepWall, now = 0): void {
    const { nx, nz, spacing, xMin, zMin } = grid;
    if (this.deep.length !== nx * nz) {
      for (const name of ['deep', 'left', 'had', 'near', 'ahead'] as const) this[name] = new Float32Array(nx * nz);
      this.up = new Uint8Array(nx * nz);
      this.landed = new Float32Array(nx);
      this.told = new Float32Array(nx);
      if (this.lies) this.late = new Float32Array(nx * nz);
    }
    if (this.glow && this.place.length !== nx * nz) {
      this.place = new Int32Array(nx * nz);
      this.brought = new Float32Array(nx * nz);
    }
    const { deep, left, had, near, ahead: on, touched, up, landed, told, lies, late } = this;
    const U = FOAM_UNDER;
    const edge = U.edge * spacing;
    // Of foam that lies only what the crests have passed since the last picture is laid, and where a short front's edge still comes in: the rest lies there.
    const gap = lies ? lies.open(grid, now) : 0;
    const fades = 0.6 * U.wake[1];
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
        z = own;
        const at = (x - xMin) / spacing, i = Math.floor(at), past = smooth(0, U.lands, front[o + R.since] + lag);
        if (i >= 0 && i < nx - 1) for (const [n, share] of [[i, i + 1 - at], [i + 1, at - i]]) { landed[n] += share * past; told[n] += share; }
        // The wall is seen square on: under a thin front one saw white glass with hardly a piece on it.
        thin = 1 - lane.g * (1 - smooth(U.wall[0], U.wall[1], thick));
        long += lane.g * (Math.max(0, wall!.down(own, long, 0.2 * high + 4.905 * broke * broke) - edge / 2) - long);
      }
      // Neighbours share the metre between them. Narrower than a node's own metre a front would slip between two nodes.
      // Where foam lies, a crest that runs aslant is longer than its metre of beach, and has no gaps from one row to the next.
      const wide = Math.max(front[o + R.width], spacing) / (lies ? Math.max(0.7, Math.abs(nZ)) : 1);
      const began = Math.max(0, carried[row]);
      const whole = Math.min(Math.max(U.wake[1], U.opens[1]), began) * pace;
      const back = lies ? Math.min(whole, gap * pace + edge / 2) : whole;
      const closed = thin * smooth(U.depth[0], U.depth[1], thick / U.lens);
      // Its strip, from behind the crest to its toe, and the nodes round that.
      const reach = long + edge / 2;
      const sx = Math.abs(nZ) * wide;
      const sz = Math.abs(nX) * wide;
      const i0 = Math.max(0, Math.ceil((Math.min(x - nX * back, x + nX * reach) - sx - xMin) / spacing));
      const i1 = Math.min(nx - 1, Math.floor((Math.max(x - nX * back, x + nX * reach) + sx - xMin) / spacing));
      const j0 = Math.max(0, Math.ceil((Math.min(z - nZ * back, z + nZ * reach) - sz - zMin) / spacing));
      const j1 = Math.min(nz - 1, Math.floor((Math.max(z - nZ * back, z + nZ * reach) + sz - zMin) / spacing));
      for (let j = j0; j <= j1; j += 1) {
        const dz = zMin + j * spacing - z;
        // Aslant the strip is a thin band in its box: of this line of nodes only those between its sides and its ends.
        let from = xMin + i0 * spacing - x;
        let to = xMin + i1 * spacing - x;
        if (Math.abs(nZ) > 1e-3) {
          const mid = (dz * nX) / nZ;
          const half = wide / Math.abs(nZ);
          from = Math.max(from, mid - half);
          to = Math.min(to, mid + half);
        }
        if (Math.abs(nX) > 1e-3) {
          const a = (-back - dz * nZ) / nX;
          const b = (reach - dz * nZ) / nX;
          from = Math.max(from, Math.min(a, b));
          to = Math.min(to, Math.max(a, b));
        }
        const last = Math.floor((to + x - xMin) / spacing + 1e-6);
        for (let i = Math.ceil((from + x - xMin) / spacing - 1e-6); i <= last; i += 1) {
          const dx = xMin + i * spacing - x;
          const beside = 1 - Math.abs(dx * nZ - dz * nX) / wide;
          const ahead = dx * nX + dz * nZ;
          if (beside <= 0 || ahead >= reach || ahead <= -back) continue;
          const since = Math.max(0, -ahead / pace);
          const n = j * nx + i;
          if (lies) {
            const there = beside * Math.min(1, 0.5 + (long - ahead) / edge);
            if (near[n] === 0) touched.push(n);
            near[n] += there;
            had[n] += there * Math.max(0, began - since);
            deep[n] += (there * thin * thick) / U.lens;
            left[n] += there * closed;
            late[n] += there * since;
            continue;
          }
          if (near[n] === 0) touched.push(n);
          near[n] += beside;
          on[n] += beside * (long - ahead);
          // Ahead of the crest and just behind it both are whole.
          had[n] += beside * (since === 0 ? 1 : 1 - smooth(Math.max(0, began - U.begins), began, since));
          if (since < U.wake[1]) deep[n] += (beside * thin * thick * (since === 0 ? 1 : Math.exp(-since / U.wake[0])) * (since <= fades ? 1 : 1 - smooth(fades, U.wake[1], since))) / U.lens;
          if (closed > 0) left[n] += beside * closed * (since <= U.opens[0] ? 1 : 1 - smooth(U.opens[0], U.opens[1], since));
        }
      }
    }
    if (lies) {
      lies.take(touched, { near, deep, left, late, had }, gap);
      for (const n of touched) deep[n] = left[n] = had[n] = near[n] = late[n] = 0;
    }
    const many = lies ? lies.count : touched.length;
    if (this.own.length < 2 * many) this.own = new Float32Array(4 * many);
    const { own } = this;
    let raised = 0;
    for (let k = 0; k < many; k += 1) {
      let n: number, inside: number, loose: number, white: number;
      if (lies) {
        n = lies.node(k);
        ({ inside, loose, white } = lies.look(k));
      } else {
        n = touched[k];
        inside = Math.min(1, Math.max(0, 0.5 + on[n] / near[n] / edge)) * Math.min(1, near[n]);
        loose = deep[n] / near[n];
        white = inside * (had[n] / near[n]) * Math.max(smooth(U.depth[0], U.depth[1], loose), left[n] / near[n]);
        deep[n] = left[n] = had[n] = near[n] = on[n] = 0;
      }
      if (white > surface[2 * n + 1]) surface[2 * n + 1] = white;
      // The air lies under closed foam only: beyond it, it would be a haze round the lace.
      if (!(inside > 0.5)) continue;
      const full = white * smooth(U.bright[0], U.bright[1], loose) * (2 * inside - 1);
      if (full > air[2 * n]) {
        const [was, depth] = [air[2 * n], air[2 * n + 1]];
        own[2 * raised] = was;
        own[2 * raised + 1] = depth;
        // The list is behind the loop here: the raised nodes stand at its front afterwards.
        touched[raised] = n;
        if (this.glow) {
          this.place[n] = raised;
          this.brought[n] = full - was;
        }
        raised += 1;
        up[n] = 1;
        air[2 * n] = full;
        air[2 * n + 1] = (depth * was) / full;
      }
    }
    touched.length = raised;
    this.keepGlow(air, nx, nz);
    touched.length = 0;
    if (wall) {
      // A front each metre: a line between two that have landed is past it whole, one at the white's end only by its half.
      for (let i = 0; i < nx; i += 1) landed[i] /= Math.max(told[i], spacing);
      wall.clearGlow(air, grid, landed);
      landed.fill(0);
      told.fill(0);
    }
  }

  /**
   * The glow is air times depth, and at a raised node that is the sea's own already. But the card lays each of the two out straight from
   * node to node: halfway from air 1 to a node without any, whose depth still stands at a metre and a half, lies half the air on
   * most of that depth, a white line along the grid. So a node beside raised ones takes the depth that brings the product halfway to
   * each of them nearest to the sea's own (least squares), and holds to its own depth as far as it has bubbles itself. Its air stays,
   * and with it the lace.
   *
   * A node whose foam has only begun is raised too, by a hair, and still as deep as before: left as it was beside air 1, the middle between the
   * two was full of light for one picture. With `glow` such a node goes on as one beside, the less, the more air its foam has brought it.
   */
  private keepGlow(air: Float32Array, nx: number, nz: number): void {
    // The working fields of `write` are empty again: here they hold the two sums of a node's best depth.
    const { touched: raised, beside, own, up, deep: over, near: under, place, brought, glow } = this;
    for (let k = 0; k < raised.length; k += 1) {
      const n = raised[k];
      const i = n % nx;
      // Past the grid's edge the node itself stands in, which is raised.
      const west = i === 0 ? n : n - 1;
      const east = i === nx - 1 ? n : n + 1;
      const north = n < nx ? n : n - nx;
      const south = n >= nx * (nz - 1) ? n : n + nx;
      const is = air[2 * n];
      if (glow ? 2 * Math.min(brought[west], brought[east], brought[north], brought[south]) >= is : (up[west] & up[east] & up[north] & up[south]) === 1) continue;
      const depth = air[2 * n + 1];
      const was = own[2 * k];
      const deep = own[2 * k + 1];
      // Its four straight neighbours, and the ones aslant that have no raised node straight beside them on this side.
      for (let side = 0; side < 8; side += 1) {
        let m = side === 0 ? west : side === 1 ? east : side === 2 ? north : south;
        let share = 1;
        if (side > 3) {
          const across = side < 6 ? north : south;
          const along = side % 2 === 0 ? west : east;
          if (glow) share = Math.max(0, 1 - (2 * brought[across]) / is) * Math.max(0, 1 - (2 * brought[along]) / is);
          else if ((up[across] | up[along]) === 1) continue;
          m = across + along - n;
        }
        if (glow) {
          // 1 for a node with its own air only, 0 from half of this one's air that its foam has brought it.
          share *= Math.max(0, 1 - (2 * brought[m]) / is);
          if (!(share > 0)) continue;
        } else if (up[m] === 1) continue;
        const has = air[2 * m];
        const both = has + is;
        if (under[m] === 0) beside.push(m);
        // The sea's own there: a node beside has it still, a raised one's is in the list.
        const o = up[m] === 1 ? 2 * place[m] : -1;
        over[m] += share * both * (((o < 0 ? has : own[o]) + was) * ((o < 0 ? air[2 * m + 1] : own[o + 1]) + deep) - both * depth);
        under[m] += share * both * both;
      }
    }
    for (const m of beside) {
      const bubbles = up[m] === 1 ? own[2 * place[m]] : air[2 * m];
      const hold = FOAM_UNDER.holds * bubbles * bubbles;
      air[2 * m + 1] = Math.max(0, (over[m] + hold * air[2 * m + 1]) / (under[m] + hold));
      over[m] = under[m] = 0;
    }
    for (const n of raised) up[n] = 0;
    if (glow) for (const n of raised) brought[n] = 0;
    beside.length = 0;
  }
}
