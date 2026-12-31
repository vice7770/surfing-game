/**
 * How bright a form in the sand is against flat sand under the same sky (`?beachSand=deep`). Everything here is a share of the light flat sand gets: 1 is
 * today's beach. Two shares are kept apart, because a body's shade takes only the first: the sun's own, and the sky's with what the sand near by throws back.
 */

/** A grid of heights, m, row after row along +z. `dx` and `dz` are the grid's steps, m. */
export interface HeightGrid {
  heights: Float32Array;
  nx: number;
  nz: number;
  dx: number;
  dz: number;
}

/** The sun as the forms see it. */
export interface SandSun {
  /** Level direction toward the sun, unit. */
  x: number;
  z: number;
  /** Tangent of its height over the horizon. */
  rise: number;
  /** The sun's share of the light on flat sand, 0 to 1; the rest is the sky's. */
  share: number;
}

/**
 * The sun's direct light dims as exp(−B / sin h), the sky's on level ground is C of it: ASHRAE's clear sky (Handbook of Fundamentals, 1985, a yearly
 * middle). Near the horizon that sky would go dark with the disc, which a real one doesn't: there it keeps the brightness it had at 20 degrees (a choice).
 * The sun gives 0.86 of flat sand's light at 48 degrees, 0.24 at 6 and 0.05 at 2; the game's own cast shade takes 0.19 of it at 6 degrees.
 */
const AIR_B = 0.177;
const SKY_C = 0.1;
/** The lowest sun the forms are lit by, sine: under it the air's own glow lights the sand, not the disc. */
const LOWEST = 0.06;

export function sandSun(direction: { x: number; y: number; z: number }): SandSun {
  const flat = Math.hypot(direction.x, direction.z);
  const y = Math.max(LOWEST, direction.y / Math.max(1e-6, Math.hypot(flat, direction.y)));
  const across = Math.sqrt(Math.max(0, 1 - y * y));
  const direct = Math.exp(-AIR_B / y);
  const sun = direct * y;
  const sky = SKY_C * Math.exp(-AIR_B / Math.max(0.35, y)) + SKY_C * direct * 0.2;
  return { x: flat > 1e-6 ? direction.x / flat : 0, z: flat > 1e-6 ? direction.z / flat : -1, rise: y / Math.max(1e-3, across), share: sun / (sun + sky) };
}

/** How much more sky light a slope toward the sun gets than one away from it, for each unit of slope: a clear sky is brighter round the sun (Perez and others 1990; the figure is a choice). */
const SKY_LEAN = 0.55;
/** What sand throws back of the light it gets (dry quartz sand, about 0.4 over the visible). */
const SAND_BACK = 0.4;
/** The brightest a slope may get from the sun, times flat sand: slopes keep their forms under a low sun instead of going blank. */
const BRIGHTEST = 2.4;

/** Bends `v` over toward `BRIGHTEST` without a corner, unchanged below 1. */
export function shoulder(v: number, top = BRIGHTEST): number {
  return v <= 1 ? v : 1 + (v - 1) / (1 + (v - 1) / (top - 1));
}

/** How a grid is read outside itself: `wrap` for a tile that repeats, else its own edge goes on. */
type Edge = 'wrap' | 'hold';

/**
 * The two shares at every point of `x0..x1` by `z0..z1` (ends left out): `sun` 0 (its own shade or a neighbour's) to `BRIGHTEST`, `sky` about 0.4 to 1.2.
 * `coarse` works the sky out at every second point of an area with even sides and lays it smoothly between them (the area needs a point more past its ends).
 * `reach` is how far a form's shade is followed, m, and `soft` how gently its edge falls (a slope: the point's own size at the caster's distance).
 */
export function lightForms(grid: HeightGrid, sun: SandSun, edge: Edge, out: { sun: Float32Array; sky: Float32Array }, area = { x0: 0, x1: grid.nx, z0: 0, z1: grid.nz },
  reach = 0.2, soft = 0.1, rings: readonly number[] = [0.02, 0.05], coarse = false): void {
  const { heights, nx, nz, dx, dz } = grid;
  // Toward the sun in steps that grow with the distance, then the sky round a point, eight ways by rings: the points as steps along x and z, and one over
  // their distance.
  const ways: { i: number; j: number; per: number }[][] = [[]];
  const least = Math.min(dx / Math.max(1e-6, Math.abs(sun.x)), dz / Math.max(1e-6, Math.abs(sun.z)));
  for (let d = least; d <= reach; d = Math.max(d + least, d * 1.22)) {
    const i = Math.round(sun.x * d / dx), j = Math.round(sun.z * d / dz);
    if ((i || j) && !ways[0].some((s) => i === s.i && j === s.j)) ways[0].push({ i, j, per: 1 / Math.hypot(i * dx, j * dz) });
  }
  for (let a = 0; a < 8; a += 1) {
    const x = Math.cos(a * Math.PI / 4), z = Math.sin(a * Math.PI / 4);
    ways.push(rings.map((d) => ({ i: Math.round(x * d / dx), j: Math.round(z * d / dz) })).filter(({ i, j }) => i || j)
      .map(({ i, j }) => ({ i, j, per: 1 / Math.hypot(i * dx, j * dz) })));
  }
  const flat = ways.flat(), count = flat.length, first = ways[0].length;
  const stepI = Int32Array.from(flat, ({ i }) => i), stepJ = Int32Array.from(flat, ({ j }) => j), per = Float64Array.from(flat, (s) => s.per);
  const steps = Int32Array.from(flat, ({ i, j }) => j * nx + i), ends = Int32Array.from(ways.slice(1), (_, k) => first + ways.slice(1, k + 2).reduce((n, w) => n + w.length, 0));
  // A point this far inside reads its neighbours straight; nearer the edge every one is brought back in.
  const inI = Math.max(1, ...stepI.map(Math.abs)), inJ = Math.max(1, ...stepJ.map(Math.abs));
  const wrap = edge === 'wrap';
  const ix = (i: number) => wrap ? ((i % nx) + nx) % nx : i < 0 ? 0 : i >= nx ? nx - 1 : i;
  const iz = (j: number) => wrap ? ((j % nz) + nz) % nz : j < 0 ? 0 : j >= nz ? nz - 1 : j;
  const around = new Float32Array(count);
  // Light from a clear sky over a flat point, by the cosine: a horizon at angle a hides sin² a of its slice.
  const skyHidden = (h: number) => {
    let hidden = 0;
    for (let way = 0, k = first; way < 8; way += 1) {
      let horizon = 0;
      for (const end = ends[way]; k < end; k += 1) {
        const slope = (around[k] - h) * per[k];
        if (slope > horizon) horizon = slope;
      }
      hidden += horizon * horizon / (1 + horizon * horizon);
    }
    return hidden / 8;
  };
  const wide = ((area.x1 - area.x0) >> 1) + 1, half = coarse ? new Float32Array(wide * (((area.z1 - area.z0) >> 1) + 1)) : new Float32Array(0);
  if (coarse) for (let j = area.z0, to = 0; j <= area.z1; j += 2) for (let i = area.x0; i <= area.x1; i += 2, to += 1) {
    const at = j * nx + i, inside = j >= inJ && j < nz - inJ && i >= inI && i < nx - inI;
    for (let k = first; k < count; k += 1) around[k] = inside ? heights[at + steps[k]] : heights[iz(j + stepJ[k]) * nx + ix(i + stepI[k])];
    half[to] = skyHidden(heights[at]);
  }
  const read = coarse ? first : count;
  const { rise } = sun, blur = 1 / (soft * Math.max(0.3, rise)), px = 1 / (2 * dx), pz = 1 / (2 * dz);
  for (let j = area.z0; j < area.z1; j += 1) {
    const row = j * nx, rowIn = j >= inJ && j < nz - inJ;
    for (let i = area.x0; i < area.x1; i += 1) {
      const at = row + i, h = heights[at];
      let sx: number, sz: number;
      if (rowIn && i >= inI && i < nx - inI) {
        for (let k = 0; k < read; k += 1) around[k] = heights[at + steps[k]];
        sx = (heights[at + 1] - heights[at - 1]) * px;
        sz = (heights[at + nx] - heights[at - nx]) * pz;
      } else {
        for (let k = 0; k < read; k += 1) around[k] = heights[iz(j + stepJ[k]) * nx + ix(i + stepI[k])];
        sx = (heights[row + ix(i + 1)] - heights[row + ix(i - 1)]) * px;
        sz = (heights[iz(j + 1) * nx + i] - heights[iz(j - 1) * nx + i]) * pz;
      }
      const size = 1 / Math.sqrt(1 + sx * sx + sz * sz);
      // Lambert against flat sand: n·l / l.y.
      const toward = -(sx * sun.x + sz * sun.z);
      let lit = (1 + toward / rise) * size;
      if (lit > 0) {
        let horizon = -1;
        for (let k = 0; k < first; k += 1) {
          const slope = (around[k] - h) * per[k];
          if (slope > horizon) horizon = slope;
        }
        const seen = (rise - horizon) * blur + 0.5;
        lit = seen <= 0 ? 0 : shoulder(lit) * Math.min(1, seen);
      } else lit = 0;
      let hidden = 0;
      if (coarse) {
        const a = i - area.x0, b = j - area.z0, k = (b >> 1) * wide + (a >> 1), l = k + (b & 1) * wide;
        hidden = 0.25 * (half[k] + half[k + (a & 1)] + half[l] + half[l + (a & 1)]);
      } else hidden = skyHidden(h);
      out.sun[at] = lit;
      out.sky[at] = (1 - hidden + hidden * SAND_BACK) * Math.max(0.35, Math.min(1.6, 1 + SKY_LEAN * toward)) * size;
    }
  }
}
