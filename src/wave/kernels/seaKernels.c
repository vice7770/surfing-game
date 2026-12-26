/*
 * The sea step's widest loops as WebAssembly SIMD, two cells at a time (docs/research/sea-step-2026-12-24).
 *
 * Every function here is a loop of the TypeScript beside it, operation for operation and in the same order, in the same
 * 64-bit arithmetic: WebAssembly's f64x2 add, sub, mul, div, sqrt, min, max and floor give the bits JavaScript's give, and a
 * demotion to f32 is a Float32Array's store. Nothing is contracted, reordered or approximated, so both give the same bits
 * (`seaKernels.test.ts`); the TypeScript is what runs where there is no WebAssembly SIMD.
 *
 * Built by scripts/build-sea-kernels.mjs into seaKernelsWasm.ts, which is committed: change this file, run the script.
 */
#include <stdint.h>
#include <wasm_simd128.h>

#define WET 0.01
typedef v128_t V;
/* What takes or returns a struct is always inlined: a call would need the stack a module of functions alone has not. */
#define INLINE static inline __attribute__((always_inline))
#define ADD wasm_f64x2_add
#define SUB wasm_f64x2_sub
#define MUL wasm_f64x2_mul
#define DIV wasm_f64x2_div
#define MIN wasm_f64x2_min
#define MAX wasm_f64x2_max
#define AND wasm_v128_and
#define ANDNOT wasm_v128_andnot
#define SPLAT wasm_f64x2_splat
#define PICK wasm_v128_bitselect /* (a, b, mask): a where mask */
static inline V at(const double *p) { return wasm_v128_load(p); }
static inline void put(double *p, V v) { wasm_v128_store(p, v); }
static inline V two(const double *a, const double *b) { return wasm_v128_load64_lane(b, wasm_v128_load64_zero(a), 1); }

/* The cells whose value is above 0, in order; returns how many. */
int positive(const double *values, int n, uint32_t *out) {
  int count = 0;
  const V zero = SPLAT(0);
  int i = 0;
  for (; i + 8 <= n; i += 8) {
    V a = wasm_f64x2_gt(at(values + i), zero), b = wasm_f64x2_gt(at(values + i + 2), zero);
    V c = wasm_f64x2_gt(at(values + i + 4), zero), d = wasm_f64x2_gt(at(values + i + 6), zero);
    if (!wasm_v128_any_true(wasm_v128_or(wasm_v128_or(a, b), wasm_v128_or(c, d)))) continue;
    for (int k = i; k < i + 8; k += 1) if (values[k] > 0) out[count++] = (uint32_t)k;
  }
  for (; i < n; i += 1) if (values[i] > 0) out[count++] = (uint32_t)i;
  return count;
}

/* SurfZoneSimulation.writeUniformSnapshot's pass over the cells. `shoulder` 0: no spilling curl. held: 1 foamed, 2 aired. */
void snapshot_cells(int nx, int nz, const double *h, const double *qx, const double *qz, const double *dense, const double *residual,
    const double *air, const double *plume, const double *age, const float *shoulder, double air_foam,
    double *u, double *w, double *cover, double *fraction, uint8_t *held) {
  const V zero = SPLAT(0), one = SPLAT(1), wet_depth = SPLAT(WET), full = SPLAT(air_foam);
  for (int iz = 0; iz < nz; iz += 1) {
    const int start = iz * nx;
    V foamed = wasm_i64x2_splat(0), aired = foamed;
    for (int ix = 0; ix < nx; ix += 2) {
      /* An odd row's last cell is done with the one before it again. */
      if (ix + 2 > nx) ix = nx - 2;
      const int i = start + ix;
      const V water = at(h + i), wet = wasm_f64x2_gt(water, wet_depth);
      put(u + i, AND(DIV(at(qx + i), water), wet));
      put(w + i, AND(DIV(at(qz + i), water), wet));
      const V foam = ADD(at(dense + i), at(residual + i));
      put(cover + i, foam);
      const V reach = at(plume + i);
      V share = AND(MIN(one, DIV(at(air + i), reach)), wasm_f64x2_gt(reach, zero));
      if (shoulder) {
        const V old = at(age + ix), side = wasm_f64x2_promote_low_f32x4(wasm_v128_load64_zero(shoulder + i));
        const V young = MIN(side, MAX(zero, DIV(foam, full)));
        share = MUL(share, PICK(young, side, wasm_f64x2_eq(old, old)));
      }
      put(fraction + i, share);
      foamed = wasm_v128_or(foamed, wasm_f64x2_ne(foam, zero));
      aired = wasm_v128_or(aired, wasm_v128_or(wasm_f64x2_ne(share, zero), wasm_f64x2_ne(reach, zero)));
    }
    held[iz] = (wasm_v128_any_true(foamed) ? 1 : 0) | (wasm_v128_any_true(aired) ? 2 : 0);
  }
}

typedef struct { V a, b, c, d; } Four;
/* A field at the four cells round each of two nodes: a and b on the row below, c and d on the one above. */
INLINE Four round_run(const double *f, int i, int nx) {
  return (Four){ at(f + i), at(f + i + 1), at(f + i + nx), at(f + i + nx + 1) };
}
INLINE Four round_two(const double *f, int i, int j, int nx) {
  const V p = at(f + i), q = at(f + j), r = at(f + i + nx), s = at(f + j + nx);
  return (Four){ wasm_i64x2_shuffle(p, q, 0, 2), wasm_i64x2_shuffle(p, q, 1, 3), wasm_i64x2_shuffle(r, s, 0, 2), wasm_i64x2_shuffle(r, s, 1, 3) };
}
INLINE V blend(Four f, Four w) { return ADD(ADD(ADD(MUL(f.a, w.a), MUL(f.b, w.b)), MUL(f.c, w.c)), MUL(f.d, w.d)); }
static inline void put_pairs(float *out, V a, V b) {
  wasm_v128_store(out, wasm_i32x4_shuffle(wasm_f32x4_demote_f64x2_zero(a), wasm_f32x4_demote_f64x2_zero(b), 0, 4, 1, 5));
}

/* writeUniformSnapshot's pass over the render nodes, lines `from` to `to`, written from the start of the three outputs. */
void snapshot_nodes(int from, int to, int nodes, int nx, const int32_t *columns, const double *column_weights, const int32_t *rows,
    const double *row_weights, const uint8_t *held, const double *h, const double *bed, const double *u, const double *w,
    const double *cover, const double *fraction, const double *plume, float *surface, float *flow, float *aeration) {
  const V one = SPLAT(1), wet_depth = SPLAT(WET), sunk = SPLAT(0.05), zero = SPLAT(0);
  for (int r = from; r < to; r += 1) {
    const int row = rows[r] * nx;
    const V tz = SPLAT(row_weights[r]), sz = SUB(one, tz);
    const int rows_held = held[rows[r]] | held[rows[r] + 1];
    const int foamed = rows_held & 1, aired = rows_held & 2;
    for (int c = 0; c < nodes; c += 2) {
      if (c + 2 > nodes) c = nodes - 2;
      const int i = row + columns[c], j = row + columns[c + 1];
      const int run = j == i + 1;
      const V tx = at(column_weights + c), sx = SUB(one, tx);
      const Four weights = { MUL(sx, sz), MUL(tx, sz), MUL(sx, tz), MUL(tx, tz) };
#define NODE(field) blend(run ? round_run(field, i, nx) : round_two(field, i, j, nx), weights)
      const V depth = NODE(h), bottom = NODE(bed), wet = wasm_f64x2_gt(depth, wet_depth);
      const int o = ((r - from) * nodes + c) * 2;
      put_pairs(surface + o, PICK(ADD(depth, bottom), SUB(bottom, sunk), wet), foamed ? AND(NODE(cover), wet) : zero);
      put_pairs(flow + o, AND(NODE(u), wet), AND(NODE(w), wet));
      if (aired) put_pairs(aeration + o, NODE(fraction), NODE(plume));
      else put_pairs(aeration + o, zero, zero);
#undef NODE
    }
  }
}

/*
 * Where the water of two neighbouring cells was a step ago (FoamField.update and AerationField.update's search): the cell
 * below and west of each departure, and how far on from its centre it lies, 0 to 1 each way.
 */
typedef struct { V tx, z, columns; } Departures; /* `columns`: two 32-bit numbers */
typedef struct { V tz; int k0, k1; } Cells;
typedef struct { int nx, nz; double dt, dx; const double *xs, *zs; } Grid;
INLINE V share_of(V z, V below, V above) { return MIN(SPLAT(1), MAX(SPLAT(0), DIV(SUB(z, below), SUB(above, below)))); }
/* The row below z, from 0 to nz - 2, looked for from row iz on. */
INLINE int row_of(const Grid *g, double z, int iz) {
  int row = iz < g->nz - 2 ? iz : g->nz - 2;
  while (row > 0 && g->zs[row] > z) row -= 1;
  while (row < g->nz - 2 && g->zs[row + 1] <= z) row += 1;
  return row;
}
/* `along`, `across`: the current, m/s, 0 in a dry cell (whose departure nobody reads). */
INLINE Departures depart(const Grid *g, int ix, int iz, V along, V across) {
  const V dt = SPLAT(g->dt);
  const V x = SUB(at(g->xs + ix), MUL(along, dt)), z = SUB(SPLAT(g->zs[iz]), MUL(across, dt));
  const V gx = MIN(SPLAT(g->nx - 1), MAX(SPLAT(0), DIV(SUB(x, SPLAT(g->xs[0])), SPLAT(g->dx))));
  const V column = MIN(SPLAT(g->nx - 2), wasm_f64x2_floor(gx));
  return (Departures){ SUB(gx, column), z, wasm_i32x4_trunc_sat_f64x2_zero(column) };
}
/* The two cells below and west of z in these columns, for cells of row iz. Nearly every departure lies between the rows next to iz: no search then. */
INLINE Cells cells_at(const Grid *g, int iz, V z, V columns) {
  if (iz > 0 && iz < g->nz - 1) {
    const V before = SPLAT(g->zs[iz - 1]), here = SPLAT(g->zs[iz]), after = SPLAT(g->zs[iz + 1]);
    if (wasm_i64x2_all_true(AND(wasm_f64x2_gt(z, before), wasm_f64x2_lt(z, after)))) {
      const V up = wasm_f64x2_ge(z, here);
      const V rows = PICK(wasm_i32x4_splat(iz * g->nx), wasm_i32x4_splat((iz - 1) * g->nx), wasm_i32x4_shuffle(up, up, 0, 2, 0, 2));
      const V cells = wasm_i32x4_add(columns, rows);
      return (Cells){ share_of(z, PICK(here, before, up), PICK(after, here, up)), wasm_i32x4_extract_lane(cells, 0), wasm_i32x4_extract_lane(cells, 1) };
    }
  }
  const int row0 = row_of(g, wasm_f64x2_extract_lane(z, 0), iz), row1 = row_of(g, wasm_f64x2_extract_lane(z, 1), iz);
  return (Cells){ share_of(z, two(g->zs + row0, g->zs + row1), two(g->zs + row0 + 1, g->zs + row1 + 1)),
    row0 * g->nx + wasm_i32x4_extract_lane(columns, 0), row1 * g->nx + wasm_i32x4_extract_lane(columns, 1) };
}
INLINE Four round_at(const double *f, int k0, int k1, int nx) { return k1 == k0 + 1 ? round_run(f, k0, nx) : round_two(f, k0, k1, nx); }
INLINE Four weights_of(V tx, V tz) {
  const V one = SPLAT(1), sx = SUB(one, tx), sz = SUB(one, tz);
  return (Four){ MUL(sx, sz), MUL(tx, sz), MUL(sx, tz), MUL(tx, tz) };
}

/*
 * The columns of each row that hold any value but 0 in a or b (or c, unless it is 0), in eights: spans[2·iz] the first and
 * spans[2·iz + 1] one past the last; nx and 0 in a row that holds none. A -0 counts as a value, as in `field_rows`.
 */
#define LOT 8
static inline int some_in_lot(const double *a, const double *b, const double *c, int nx, int from) {
  V any = wasm_i64x2_splat(0);
  for (int k = from; k < from + LOT; k += 2) {
    const int i = k < 0 ? 0 : k + 2 > nx ? nx - 2 : k;
    any = wasm_v128_or(any, wasm_v128_or(at(a + i), at(b + i)));
    if (c) any = wasm_v128_or(any, at(c + i));
  }
  return wasm_v128_any_true(any);
}
static inline void find_spans(int nx, int nz, const double *a, const double *b, const double *c, int32_t *spans) {
  for (int iz = 0; iz < nz; iz += 1) {
    const int start = iz * nx;
    const double *third = c ? c + start : 0;
    int first = 0, end = nx;
    while (first < nx && !some_in_lot(a + start, b + start, third, nx, first)) first += LOT;
    if (first >= nx) { first = nx; end = 0; }
    else while (!some_in_lot(a + start, b + start, third, nx, end - LOT)) end -= LOT;
    spans[iz * 2] = first;
    spans[iz * 2 + 1] = end;
  }
}

/*
 * Whether every wet cell of row iz in columns `from` to `to` departs from fewer than LOT - 1 columns off and from nearer
 * than the row below and the row above: it then reads this row and those two alone, no farther than LOT columns off.
 * Any water that is not finite: no. The room is a tenth short, far past the rounding of a departure.
 */
INLINE int calm(const Grid *g, int iz, int from, int to, const double *h, const double *qx, const double *qz, const double *drift) {
  if (from >= to) return 1;
  if (to - from < 2) { if (from > 0) from -= 1; else to += 1; }
  double room = __builtin_inf();
  if (iz > 0) room = g->zs[iz] - g->zs[iz - 1];
  if (iz < g->nz - 1 && g->zs[iz + 1] - g->zs[iz] < room) room = g->zs[iz + 1] - g->zs[iz];
  const V dt = SPLAT(g->dt), across = SPLAT(room * 0.9), along = SPLAT(g->dx * (LOT - 1)), zero = SPLAT(0);
  V bad = wasm_i64x2_splat(0);
  const int start = iz * g->nx;
  for (int ix = from; ix < to; ix += 2) {
    if (ix + 2 > to) ix = to - 2;
    const int i = start + ix;
    const V depth = at(h + i);
    V way = MUL(wasm_f64x2_abs(at(qz + i)), dt);
    if (drift) {
      const V shift = MUL(at(drift + i), dt);
      way = ADD(way, MUL(AND(shift, wasm_f64x2_gt(shift, zero)), depth));
    }
    const V near = AND(wasm_f64x2_lt(MUL(wasm_f64x2_abs(at(qx + i)), dt), MUL(along, depth)), wasm_f64x2_lt(way, MUL(across, depth)));
    bad = wasm_v128_or(bad, wasm_v128_not(wasm_v128_or(near, wasm_f64x2_le(depth, SPLAT(WET)))));
  }
  return !wasm_v128_any_true(bad);
}

/*
 * The columns of row iz a field carried on the water may reach this step: LOT beyond what this row and its neighbours hold
 * (`held`, from `find_spans`), where the rest of the row is calm; else all. Beyond them all it would read is 0.
 */
INLINE void reach_span(const Grid *g, int iz, const int32_t *held, const double *h, const double *qx, const double *qz, const double *drift, int32_t *span) {
  int from = g->nx, to = 0;
  for (int r = iz > 0 ? iz - 1 : 0; r <= iz + 1 && r < g->nz; r += 1) {
    if (held[r * 2] < from) from = held[r * 2];
    if (held[r * 2 + 1] > to) to = held[r * 2 + 1];
  }
  if (from < to) {
    from = from > LOT ? from - LOT : 0;
    to = to + LOT < g->nx ? to + LOT : g->nx;
  } else from = to = 0;
  if (!calm(g, iz, 0, from, h, qx, qz, drift) || !calm(g, iz, to, g->nx, h, qx, qz, drift)) { from = 0; to = g->nx; }
  span[0] = from;
  span[1] = to;
}
/* The columns `spans` names of each row, from one field to another. */
static inline void copy_spans(int nx, int nz, const int32_t *spans, const double *from, double *to) {
  for (int iz = 0; iz < nz; iz += 1) {
    const int end = iz * nx + spans[iz * 2 + 1];
    for (int i = iz * nx + spans[iz * 2]; i < end; i += 2) {
      if (i + 2 > end) i = end - 2;
      put(to + i, at(from + i));
    }
  }
}

/* `foam_row` for its columns `first` to `end`. */
INLINE void foam_cells(const Grid *g, int iz, int first, int end, const double *h, const double *qx, const double *qz, const double *drift,
    const double *dense, const double *residual, const double *source, double keep_dense, double keep_lace, double lace_share, double trace,
    uint32_t *indices, double *values, double *next_dense, double *next_residual) {
  const V zero = SPLAT(0), one = SPLAT(1), least = SPLAT(trace);
  const int nx = g->nx, start = iz * nx;
  const double dt = g->dt;
  for (int ix = first; ix < end; ix += 2) {
    if (ix + 2 > end) ix = end - 2;
    const int i = start + ix;
    const V depth = at(h + i), dry = wasm_f64x2_le(depth, SPLAT(WET));
    if (wasm_i64x2_all_true(dry)) {
      put(next_dense + i, zero);
      put(next_residual + i, zero);
      continue;
    }
    const Departures d = depart(g, ix, iz, ANDNOT(DIV(at(qx + i), depth), dry), ANDNOT(DIV(at(qz + i), depth), dry));
    if (indices) {
      const Cells c = cells_at(g, iz, d.z, d.columns);
      indices[i] = (uint32_t)c.k0;
      indices[i + 1] = (uint32_t)c.k1;
      put(values + i * 2, wasm_i64x2_shuffle(d.tx, c.tz, 0, 2));
      put(values + i * 2 + 2, wasm_i64x2_shuffle(d.tx, c.tz, 1, 3));
    }
    V z = d.z;
    if (drift) {
      /* The foam's own departure, further seaward by its drift; with none it stays the current's. */
      const V shift = MUL(at(drift + i), SPLAT(dt));
      z = SUB(z, AND(shift, wasm_f64x2_gt(shift, zero)));
    }
    const Cells from = cells_at(g, iz, z, d.columns);
    const Four weights = weights_of(d.tx, from.tz);
    const V previous = blend(round_at(dense, from.k0, from.k1, nx), weights), carried = blend(round_at(residual, from.k0, from.k1, nx), weights);
    V next = MUL(previous, SPLAT(keep_dense));
    const V lace = ADD(MUL(carried, SPLAT(keep_lace)), MUL(SPLAT(lace_share), SUB(previous, next)));
    next = ADD(next, MUL(at(source + i), SPLAT(dt)));
    const V kept = ANDNOT(ANDNOT(MIN(one, next), wasm_f64x2_lt(next, least)), dry);
    put(next_dense + i, kept);
    put(next_residual + i, ANDNOT(ANDNOT(MIN(lace, SUB(one, kept)), wasm_f64x2_lt(lace, least)), dry));
  }
}
/*
 * FoamField.update for one row that carries foam: carry, decay, add the bores' `source`. `drift` 0: none. The current's
 * departures go to `indices` and `values` for the air.
 */
void foam_row(int iz, int nx, int nz, double dt, double dx, const double *xs, const double *zs, const double *h, const double *qx, const double *qz,
    const double *drift, const double *dense, const double *residual, const double *source, double keep_dense, double keep_lace, double lace_share,
    double trace, uint32_t *indices, double *values, double *next_dense, double *next_residual) {
  const Grid grid = { nx, nz, dt, dx, xs, zs };
  foam_cells(&grid, iz, 0, nx, h, qx, qz, drift, dense, residual, source, keep_dense, keep_lace, lace_share, trace, indices, values, next_dense, next_residual);
}
/*
 * FoamField.update for the whole sea, `dense` and `residual` in place, but only in the columns foam can reach: those of each
 * row go to `spans`, and beyond them the caller adds the bores' foam, all there can be. `held`: room for as many.
 */
void foam_sweep(int nx, int nz, double dt, double dx, const double *xs, const double *zs, const double *h, const double *qx, const double *qz,
    const double *drift, double *dense, double *residual, const double *source, double keep_dense, double keep_lace, double lace_share,
    double trace, int32_t *held, int32_t *spans, double *next_dense, double *next_residual) {
  const Grid grid = { nx, nz, dt, dx, xs, zs };
  find_spans(nx, nz, dense, residual, 0, held);
  for (int iz = 0; iz < nz; iz += 1) {
    reach_span(&grid, iz, held, h, qx, qz, drift, spans + iz * 2);
    foam_cells(&grid, iz, spans[iz * 2], spans[iz * 2 + 1], h, qx, qz, drift, dense, residual, source, keep_dense, keep_lace, lace_share, trace, 0, 0, next_dense, next_residual);
  }
  copy_spans(nx, nz, spans, next_dense, dense);
  copy_spans(nx, nz, spans, next_residual, residual);
}

/* JavaScript's own Math.exp, so its bits are the browser's. */
extern double js_exp(double) __attribute__((import_module("js"), import_name("exp")));

/* The last exp asked for: a plume's cells reach equally deep, so nine in ten ask for the same as the one before. */
typedef struct { double of, is; } Known;
INLINE double known_exp(Known *last, double of) {
  if (of != last->of) { last->is = js_exp(of); last->of = of; }
  return last->is;
}
/* `air_row` for its columns `first` to `end`; `stirred` is left as it is. */
INLINE void air_cells(const Grid *g, int iz, int first, int end, const double *h, const double *qx, const double *qz,
    const uint32_t *indices, const double *values, const double *air, const double *plume, const double *turbulence, const uint8_t *stirred,
    double fade, double sink, double min_depth, double peak, double trace, Known *last, double *next_air, double *next_plume, double *next_turbulence) {
  const V zero = SPLAT(0), one = SPLAT(1), least = SPLAT(trace);
  const int nx = g->nx, start = iz * nx;
  for (int ix = first; ix < end; ix += 2) {
    if (ix + 2 > end) ix = end - 2;
    const int i = start + ix;
    const V water = at(h + i), dry = wasm_f64x2_le(water, SPLAT(WET));
    if (wasm_i64x2_all_true(dry)) {
      put(next_air + i, zero);
      put(next_plume + i, zero);
      put(next_turbulence + i, zero);
      continue;
    }
    int k0, k1;
    V tx, tz;
    if (indices) {
      /* A dry cell's entry was never meant to be read: its neighbour's stands in. */
      k0 = (int)indices[wasm_i64x2_extract_lane(dry, 0) ? i + 1 : i];
      k1 = (int)indices[wasm_i64x2_extract_lane(dry, 1) ? i : i + 1];
      const V p = at(values + i * 2), q = at(values + i * 2 + 2);
      tx = wasm_i64x2_shuffle(p, q, 0, 2);
      tz = wasm_i64x2_shuffle(p, q, 1, 3);
    } else {
      const Departures d = depart(g, ix, iz, ANDNOT(DIV(at(qx + i), water), dry), ANDNOT(DIV(at(qz + i), water), dry));
      const Cells from = cells_at(g, iz, d.z, d.columns);
      k0 = from.k0;
      k1 = from.k1;
      tx = d.tx;
      tz = from.tz;
    }
    const Four w = weights_of(tx, tz);
    const V carried_air = blend(round_at(air, k0, k1, nx), w), carried_turbulence = blend(round_at(turbulence, k0, k1, nx), w);
    const V stir = wasm_i64x2_make(stirred[i] ? -1 : 0, stirred[i + 1] ? -1 : 0);
    put(next_turbulence + i, ANDNOT(ANDNOT(MUL(carried_turbulence, PICK(one, SPLAT(fade), stir)), wasm_f64x2_lt(carried_turbulence, least)), dry));
    const V holds = ANDNOT(wasm_f64x2_ne(carried_air, zero), dry);
    if (!wasm_v128_any_true(holds)) {
      put(next_air + i, zero);
      put(next_plume + i, zero);
      continue;
    }
    const Four p = round_at(plume, k0, k1, nx);
#define REACHED(field, weight) MUL(field, AND(one, wasm_f64x2_gt(weight, zero)))
    const V deepest = MAX(MAX(MAX(REACHED(p.a, w.a), REACHED(p.b, w.b)), REACHED(p.c, w.c)), REACHED(p.d, w.d));
#undef REACHED
    const V reach = MIN(deepest, water), rate = DIV(SPLAT(sink), MAX(SPLAT(min_depth), reach));
    const V left = MUL(carried_air, wasm_f64x2_make(
      wasm_i64x2_extract_lane(holds, 0) ? known_exp(last, wasm_f64x2_extract_lane(rate, 0)) : 0,
      wasm_i64x2_extract_lane(holds, 1) ? known_exp(last, wasm_f64x2_extract_lane(rate, 1)) : 0));
    const V kept = AND(ANDNOT(MIN(left, MUL(SPLAT(peak), reach)), wasm_f64x2_lt(left, least)), holds);
    put(next_air + i, kept);
    put(next_plume + i, AND(reach, wasm_f64x2_gt(kept, zero)));
  }
}
/* AerationField.update for one row that carries air, plume or turbulence; `indices` 0: the row's departures were not recorded. */
void air_row(int iz, int nx, int nz, double dt, double dx, const double *xs, const double *zs, const double *h, const double *qx, const double *qz,
    const uint32_t *indices, const double *values, const double *air, const double *plume, const double *turbulence, uint8_t *stirred,
    double fade, double sink, double min_depth, double peak, double trace, double *next_air, double *next_plume, double *next_turbulence) {
  const Grid grid = { nx, nz, dt, dx, xs, zs };
  Known last = { 0, 1 };
  air_cells(&grid, iz, 0, nx, h, qx, qz, indices, values, air, plume, turbulence, stirred, fade, sink, min_depth, peak, trace, &last, next_air, next_plume, next_turbulence);
  /* Cleared once the row is done: an odd row's last pair reads one of its cells twice. */
  __builtin_memset(stirred + iz * nx, 0, (unsigned)nx);
}
/*
 * AerationField.update for the whole sea, the three fields in place, but only in the columns they can reach (`foam_sweep`):
 * beyond those they are 0 and stay so. The caller clears `stirred`. `held` and `spans`: room for two numbers a row each.
 */
void air_sweep(int nx, int nz, double dt, double dx, const double *xs, const double *zs, const double *h, const double *qx, const double *qz,
    double *air, double *plume, double *turbulence, const uint8_t *stirred, double fade, double sink, double min_depth, double peak, double trace,
    int32_t *held, int32_t *spans, double *next_air, double *next_plume, double *next_turbulence) {
  const Grid grid = { nx, nz, dt, dx, xs, zs };
  Known last = { 0, 1 };
  find_spans(nx, nz, air, plume, turbulence, held);
  for (int iz = 0; iz < nz; iz += 1) {
    reach_span(&grid, iz, held, h, qx, qz, 0, spans + iz * 2);
    air_cells(&grid, iz, spans[iz * 2], spans[iz * 2 + 1], h, qx, qz, 0, 0, air, plume, turbulence, stirred, fade, sink, min_depth, peak, trace, &last, next_air, next_plume, next_turbulence);
  }
  copy_spans(nx, nz, spans, next_air, air);
  copy_spans(nx, nz, spans, next_plume, plume);
  copy_spans(nx, nz, spans, next_turbulence, turbulence);
}

/*
 * DepartureRows.find's scan of the row whose fields start at these three: out[0] its shallowest wet depth (Infinity: none
 * wet) and out[1] its fastest current across shore. Returns 0 when some wet cell's water is not finite.
 */
int row_reach(int nx, const double *h, const double *qx, const double *qz, double *out) {
  const V zero = SPLAT(0);
  V shallowest = SPLAT(__builtin_inf()), fastest = zero, bad = zero;
  const V none = shallowest;
  for (int ix = 0; ix < nx; ix += 2) {
    if (ix + 2 > nx) ix = nx - 2;
    const V depth = at(h + ix), along = at(qx + ix), across = at(qz + ix), dry = wasm_f64x2_le(depth, SPLAT(WET));
    bad = wasm_v128_or(bad, ANDNOT(wasm_f64x2_ne(ADD(ADD(SUB(depth, depth), SUB(along, along)), SUB(across, across)), zero), dry));
    shallowest = MIN(shallowest, PICK(none, depth, dry));
    fastest = MAX(fastest, ANDNOT(wasm_f64x2_abs(across), dry));
  }
  if (wasm_v128_any_true(bad)) return 0;
  const double a = wasm_f64x2_extract_lane(shallowest, 0), b = wasm_f64x2_extract_lane(shallowest, 1);
  const double c = wasm_f64x2_extract_lane(fastest, 0), d = wasm_f64x2_extract_lane(fastest, 1);
  out[0] = a < b ? a : b;
  out[1] = c > d ? c : d;
  return 1;
}

/* DepartureRows.findDrifted's scan: the row's farthest drift in `dt`, m, over its wet cells; 0 with none above it. */
double row_drift(int nx, const double *h, const double *drift, double dt) {
  V farthest = SPLAT(0);
  for (int ix = 0; ix < nx; ix += 2) {
    if (ix + 2 > nx) ix = nx - 2;
    const V shift = MUL(at(drift + ix), SPLAT(dt));
    farthest = PICK(shift, farthest, ANDNOT(wasm_f64x2_gt(shift, farthest), wasm_f64x2_le(at(h + ix), SPLAT(WET))));
  }
  const double a = wasm_f64x2_extract_lane(farthest, 0), b = wasm_f64x2_extract_lane(farthest, 1);
  return a > b ? a : b;
}

/*
 * rowsWithField: per row, how many rows below it hold any value but 0 in a or b (or c, unless it is 0). A row whose only
 * value is a -0 counts as one here: its carrier then writes the +0 the TypeScript clears it to.
 */
void field_rows(int nx, int nz, const double *a, const double *b, const double *c, int32_t *prefix) {
  prefix[0] = 0;
  for (int iz = 0; iz < nz; iz += 1) {
    int some = 0;
    for (int ix = 0; ix < nx && !some; ix += 8) {
      V any = wasm_i64x2_splat(0);
      for (int k = ix; k < ix + 8; k += 2) {
        const int i = iz * nx + (k + 2 > nx ? nx - 2 : k);
        any = wasm_v128_or(any, wasm_v128_or(at(a + i), at(b + i)));
        if (c) any = wasm_v128_or(any, at(c + i));
      }
      some = wasm_v128_any_true(any);
    }
    prefix[iz + 1] = prefix[iz] + some;
  }
}

/* ShallowWaterSolver.maxStableStep's greatest rate, 1/s. */
double max_rate(int nx, int nz, const double *h, const double *qx, const double *qz, const double *dz, double dx, double gravity, double dry_depth) {
  V rate = SPLAT(0);
  for (int iz = 0; iz < nz; iz += 1) {
    const V inverse = SPLAT(1 / dz[iz]);
    for (int ix = 0; ix < nx; ix += 2) {
      if (ix + 2 > nx) ix = nx - 2;
      const int i = iz * nx + ix;
      const V depth = at(h + i), dry = wasm_f64x2_le(depth, SPLAT(dry_depth));
      const V c = wasm_f64x2_sqrt(MUL(SPLAT(gravity), depth));
      const V along = DIV(ADD(wasm_f64x2_abs(DIV(at(qx + i), depth)), c), SPLAT(dx));
      const V across = MUL(ADD(wasm_f64x2_abs(DIV(at(qz + i), depth)), c), inverse);
      rate = MAX(rate, ANDNOT(MAX(along, across), dry));
    }
  }
  rate = MAX(rate, wasm_i64x2_shuffle(rate, rate, 1, 0));
  return wasm_f64x2_extract_lane(rate, 0);
}

/* SurfZoneSimulation.breakingFraction's counts over n cells: the wet ones, and those of them breaking harder than `least`. */
void count_breaking(int n, const double *h, const double *strength, double least, int32_t *out) {
  V wet = wasm_i64x2_splat(0), breaking = wet;
  int i = 0;
  for (; i + 2 <= n; i += 2) {
    const V dry = wasm_f64x2_le(at(h + i), SPLAT(WET));
    wet = wasm_i64x2_sub(wet, wasm_v128_not(dry));
    breaking = wasm_i64x2_sub(breaking, ANDNOT(wasm_f64x2_gt(at(strength + i), SPLAT(least)), dry));
  }
  out[0] = (int32_t)(wasm_i64x2_extract_lane(wet, 0) + wasm_i64x2_extract_lane(wet, 1));
  out[1] = (int32_t)(wasm_i64x2_extract_lane(breaking, 0) + wasm_i64x2_extract_lane(breaking, 1));
  for (; i < n; i += 1) {
    if (h[i] <= WET) continue;
    out[0] += 1;
    if (strength[i] > least) out[1] += 1;
  }
}
