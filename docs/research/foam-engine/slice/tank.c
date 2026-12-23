// A slice of a rolling bore, simulated: the stand-in for the Blender study until Blender is allowed (foam engine, part 2).
//
// The tank moves with the bore, so the bore stands still in it: shallow water runs in at the front (+z, the beach side) at
// the bore's own pace and meets the deep water behind it, and the roller turns between them (a hydraulic jump). Across
// (x) it is periodic, so the slice joins itself. Particles carry the water (FLIP with a little PIC), a staggered grid makes
// it incompressible (conjugate gradients, air at pressure 0). Same settings, same bytes: fixed seed, fixed work split.
//
//   cc -O3 -ffast-math tank.c -o tank && ./tank <out.bin> [name=value ...]
// out.bin: a 16-int32 head (magic, nx, ny, nz, frames, ...), then a frame each 1/fps s: the water's share of every cell, bytes
// (x fastest, then y, then z). `fit.c` reads it.
#include <dispatch/dispatch.h>
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

static float DX = 0.04f, WIDE = 6, HIGH = 3, LONG = 8;     // metres
static float DEEP = 0.45f, PACE = 6.5f, TOE = 5;          // the water ahead, m; the bore's pace, m/s; its toe at the start, z m
static float SETTLE = 5, KEEP = 3.7f, FPS = 30, FLIP = 0.97f, SEED = 4;
static float CHOP = 0.2f;                                  // how much the water ahead varies in depth, a share of it
static int SUB = 4;                                        // steps a frame
static struct { const char *name; float *v; } OPT[] = {{"dx", &DX}, {"wide", &WIDE}, {"high", &HIGH}, {"long", &LONG}, {"deep", &DEEP}, {"pace", &PACE},
  {"toe", &TOE}, {"settle", &SETTLE}, {"keep", &KEEP}, {"fps", &FPS}, {"flip", &FLIP}, {"seed", &SEED}, {"chop", &CHOP}};

#define T 4 // threads: the machine is shared
#define G 9.81f
static int nx, ny, nz, nc;
static size_t n, most;
static float *px, *py, *pz, *pu, *pv, *pw, *tmp;
static float *u, *v, *w, *u0, *v0, *w0, *wu, *wv, *ww, *p, *rho;
static float *acc[T]; // per thread: 7 grids
static uint8_t *wet;
static uint64_t rs = 88172645463325252ull;
static float rnd(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return (float)(rs >> 40) / 16777216.f; }
static double now(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec + 1e-9 * t.tv_nsec; }
#define AT(i, j, k) ((size_t)(k) * ny * nx + (size_t)(j) * nx + (i))
#define EACH(t) dispatch_apply(T, dispatch_get_global_queue(QOS_CLASS_UTILITY, 0), ^(size_t t)

// The depth of the water running in: small waves across the front, so the bore is not the same along its crest. x joins.
static float ahead(float x, float t) {
  const float a = 6.2831853f / WIDE;
  return DEEP * (1 + CHOP * (.5f * sinf(2 * a * x + 5.1f * t) + .4f * sinf(-3 * a * x + 8.3f * t + 1.3f) + .35f * sinf(5 * a * x + 12.7f * t + 4) + .3f * sinf(-a * x + 3.1f * t + 2)));
}
static void add(float x, float y, float z, float vz) {
  if (n >= most) { fprintf(stderr, "too many particles\n"); exit(1); }
  px[n] = x; py[n] = y; pz[n] = z; pu[n] = 0; pv[n] = 0; pw[n] = vz; n++;
}

// The eight corners round a point on a grid whose nodes stand at (ox, oy, oz) cells: x wraps, y and z are held.
typedef struct { size_t c[8]; float w[8]; } Eight;
static inline void eight(float x, float y, float z, float ox, float oy, float oz, Eight *e) {
  float gx = x / DX - ox, gy = y / DX - oy, gz = z / DX - oz;
  gy = fminf(fmaxf(gy, 0), ny - 1.001f); gz = fminf(fmaxf(gz, 0), nz - 1.001f);
  int i = (int)floorf(gx), j = (int)gy, k = (int)gz; float a = gx - i, b = gy - j, c = gz - k;
  i = ((i % nx) + nx) % nx; int i1 = i + 1 == nx ? 0 : i + 1;
  for (int q = 0; q < 8; q++) {
    e->c[q] = AT(q & 1 ? i1 : i, j + (q >> 1 & 1), k + (q >> 2));
    e->w[q] = (q & 1 ? a : 1 - a) * (q >> 1 & 1 ? b : 1 - b) * (q >> 2 ? c : 1 - c);
  }
}
static inline float take(const float *g, const Eight *e) { float s = 0; for (int q = 0; q < 8; q++) s += g[e->c[q]] * e->w[q]; return s; }

// Keep neighbours in memory near each other: a counting sort by cell, now and then.
static void sort(void) {
  static uint32_t *count, *order; static size_t cap;
  if (!count) count = malloc((nc + 1) * 4);
  if (cap < most) { order = realloc(order, most * 4); cap = most; }
  memset(count, 0, (nc + 1) * 4);
#define CELL(m) AT((int)(px[m] / DX) % nx, (int)(py[m] / DX), (int)(pz[m] / DX))
  for (size_t m = 0; m < n; m++) count[CELL(m) + 1]++;
  for (int c = 0; c < nc; c++) count[c + 1] += count[c];
  for (size_t m = 0; m < n; m++) order[count[CELL(m)]++] = (uint32_t)m;
  float *all[6] = {px, py, pz, pu, pv, pw};
  for (int a = 0; a < 6; a++) { for (size_t m = 0; m < n; m++) tmp[m] = all[a][order[m]]; memcpy(all[a], tmp, n * 4); }
}

static void toGrid(void) {
  EACH(t) {
    float *g = acc[t]; memset(g, 0, (size_t)7 * nc * 4);
    for (size_t m = n * t / T; m < n * (t + 1) / T; m++) {
      Eight e;
      eight(px[m], py[m], pz[m], 0, .5f, .5f, &e); for (int q = 0; q < 8; q++) { g[e.c[q]] += e.w[q] * pu[m]; g[3 * (size_t)nc + e.c[q]] += e.w[q]; }
      eight(px[m], py[m], pz[m], .5f, 0, .5f, &e); for (int q = 0; q < 8; q++) { g[nc + e.c[q]] += e.w[q] * pv[m]; g[4 * (size_t)nc + e.c[q]] += e.w[q]; }
      eight(px[m], py[m], pz[m], .5f, .5f, 0, &e); for (int q = 0; q < 8; q++) { g[2 * (size_t)nc + e.c[q]] += e.w[q] * pw[m]; g[5 * (size_t)nc + e.c[q]] += e.w[q]; }
      eight(px[m], py[m], pz[m], .5f, .5f, .5f, &e); for (int q = 0; q < 8; q++) g[6 * (size_t)nc + e.c[q]] += e.w[q];
    }
  });
  EACH(t) {
    float *to[7] = {u, v, w, wu, wv, ww, rho};
    for (int a = 0; a < 7; a++) for (size_t c = (size_t)nc * t / T; c < (size_t)nc * (t + 1) / T; c++) {
      float s = 0; for (int q = 0; q < T; q++) s += acc[q][(size_t)a * nc + c]; to[a][c] = s;
    }
    for (size_t c = (size_t)nc * t / T; c < (size_t)nc * (t + 1) / T; c++) {
      u[c] = wu[c] > 1e-4f ? u[c] / wu[c] : 0; v[c] = wv[c] > 1e-4f ? v[c] / wv[c] : 0; w[c] = ww[c] > 1e-4f ? w[c] / ww[c] : 0;
      wet[c] = 0;
    }
  });
  for (size_t m = 0; m < n; m++) wet[CELL(m)] = 1;
}

// Matrix-free 7 points: a neighbour in the air is at pressure 0, a wall takes no part.
static void apply(const float *x, float *y) {
  EACH(t) {
    for (int k = nz * (int)t / T; k < nz * ((int)t + 1) / T; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) {
      size_t c = AT(i, j, k); if (!wet[c]) { y[c] = 0; continue; }
      float d = 2, s = x[AT(i ? i - 1 : nx - 1, j, k)] + x[AT(i + 1 < nx ? i + 1 : 0, j, k)];
      if (j) { d++; s += x[c - nx]; } if (j + 1 < ny) { d++; s += x[c + nx]; }
      if (k) { d++; s += x[c - nx * ny]; } if (k + 1 < nz) { d++; s += x[c + nx * ny]; }
      y[c] = d * x[c] - s;
    }
  });
}
static double dot(const float *a, const float *b) {
  static double s[T]; EACH(t) { double q = 0; for (size_t c = (size_t)nc * t / T; c < (size_t)nc * (t + 1) / T; c++) q += (double)a[c] * b[c]; s[t] = q; });
  double q = 0; for (int t = 0; t < T; t++) q += s[t]; return q;
}
static float *r_, *d_, *q_, *z_;
static int rounds;
static void project(float dt, float out) {
  // Walls: the floor, the lid, the inflow (front) and the outflow (rear).
  for (int k = 0; k < nz; k++) for (int i = 0; i < nx; i++) v[AT(i, 0, k)] = 0;
  for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) w[AT(i, j, 0)] = -out;
  const float scale = DX / dt; // pressures over density × dx
  EACH(t) {
    for (int k = nz * (int)t / T; k < nz * ((int)t + 1) / T; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) {
      size_t c = AT(i, j, k); r_[c] = 0; if (!wet[c]) { p[c] = 0; continue; }
      float div = u[AT(i + 1 < nx ? i + 1 : 0, j, k)] - u[c] + (j + 1 < ny ? v[c + nx] : 0) - v[c] + (k + 1 < nz ? w[c + nx * ny] : -PACE) - w[c];
      // Too many particles in a cell: let it swell, slowly, or the water would sink into itself over the seconds.
      float over = rho[c] / 8 - 1; if (over > 0) div -= 0.15f * fminf(over, 1) * scale;
      r_[c] = -div * scale;
    }
  });
  apply(p, q_);
  EACH(t) { for (size_t c = (size_t)nc * t / T; c < (size_t)nc * (t + 1) / T; c++) { r_[c] -= q_[c]; d_[c] = r_[c]; } });
  double rr = dot(r_, r_), goal; rounds = 0;
  double cells = 0; for (int c = 0; c < nc; c++) cells += wet[c];
  goal = cells * 0.05f * scale * 0.05f * scale; // divergence left: 5 cm/s across a cell, RMS
  while (rr > goal && rounds < 400) {
    apply(d_, q_); double a = rr / (dot(d_, q_) + 1e-30);
    EACH(t) { for (size_t c = (size_t)nc * t / T; c < (size_t)nc * (t + 1) / T; c++) { p[c] += (float)a * d_[c]; r_[c] -= (float)a * q_[c]; } });
    double next = dot(r_, r_); float b = (float)(next / rr); rr = next; rounds++;
    EACH(t) { for (size_t c = (size_t)nc * t / T; c < (size_t)nc * (t + 1) / T; c++) d_[c] = r_[c] + b * d_[c]; });
  }
  const float by = dt / DX;
  EACH(t) {
    for (int k = nz * (int)t / T; k < nz * ((int)t + 1) / T; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) {
      size_t c = AT(i, j, k), l = AT(i ? i - 1 : nx - 1, j, k);
      if (wet[c] | wet[l]) u[c] -= by * (p[c] - p[l]);
      if (j && (wet[c] | wet[c - nx])) v[c] -= by * (p[c] - p[c - nx]);
      if (k && (wet[c] | wet[c - nx * ny])) w[c] -= by * (p[c] - p[c - nx * ny]);
    }
  });
}

int main(int argc, char **argv) {
  if (argc < 2) return 1;
  for (int a = 2; a < argc; a++) for (size_t o = 0; o < sizeof OPT / sizeof *OPT; o++) {
    size_t l = strlen(OPT[o].name); if (!strncmp(argv[a], OPT[o].name, l) && argv[a][l] == '=') *OPT[o].v = (float)atof(argv[a] + l + 1);
  }
  nx = (int)lroundf(WIDE / DX); ny = (int)lroundf(HIGH / DX); nz = (int)lroundf(LONG / DX); nc = nx * ny * nz; rs += (uint64_t)SEED * 7919;
  const float fr = PACE / sqrtf(G * DEEP), behind = DEEP * .5f * (sqrtf(1 + 8 * fr * fr) - 1), dt = 1 / (FPS * SUB);
  most = (size_t)(nc * 8 * .8f);
  float **all[] = {&px, &py, &pz, &pu, &pv, &pw, &tmp}; for (int a = 0; a < 7; a++) *all[a] = malloc(most * 4);
  float **grids[] = {&u, &v, &w, &u0, &v0, &w0, &wu, &wv, &ww, &p, &rho, &r_, &d_, &q_, &z_}; for (int a = 0; a < 15; a++) *grids[a] = calloc(nc, 4);
  for (int t = 0; t < T; t++) acc[t] = malloc((size_t)7 * nc * 4);
  wet = calloc(nc, 1);
  for (int k = 0; k < nz; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) for (int q = 0; q < 8; q++) {
    float x = (i + .5f * (q & 1) + .5f * rnd()) * DX, y = (j + .5f * (q >> 1 & 1) + .5f * rnd()) * DX, z = (k + .5f * (q >> 2) + .5f * rnd()) * DX;
    float top = DEEP + (behind - DEEP) * .5f * (1 - tanhf((z - TOE + .8f) / .6f)) + .06f * sinf(6.2831853f * 3 * x / WIDE + z);
    if (y < top) add(x, y, z, -PACE * DEEP / top);
  }
  const int frames = (int)lroundf(KEEP * FPS), before = (int)lroundf(SETTLE * FPS);
  printf("Froude %.2f, %.2f m behind, %d x %d x %d cells, %zu particles, step %.4f s\n", fr, behind, nx, ny, nz, n, dt);
  FILE *f = fopen(argv[1], "wb"); float meta[16] = {0}; int32_t *mi = (int32_t *)meta;
  mi[0] = 0x4b4e4154; mi[1] = nx; mi[2] = ny; mi[3] = nz; mi[4] = frames; meta[5] = DX; meta[6] = FPS; meta[7] = PACE; meta[8] = DEEP; meta[9] = behind; meta[10] = SEED; fwrite(meta, 4, 16, f);
  uint8_t *bytes = malloc(nc); double t0 = now(); long its = 0; float out = PACE * DEEP / behind, stood = TOE;
  for (int fr_ = 0; fr_ < before + frames; fr_++) {
    for (int s = 0; s < SUB; s++) {
      if (s == 0) sort();
      toGrid();
      memcpy(u0, u, nc * 4ul); memcpy(v0, v, nc * 4ul); memcpy(w0, w, nc * 4ul);
      EACH(t) { for (size_t c = (size_t)nc * t / T; c < (size_t)nc * (t + 1) / T; c++) if (wv[c] > 0) v[c] -= G * dt; });
      // The outflow is a weir as high as the bore should be behind; it sinks a little while the toe stands too far forward.
      double wide = 0; for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) wide += wet[AT(i, j, 1)];
      const float rear = fmaxf(.5f, (float)(wide / nx) * DX); double toe = 0; const int half = (int)((DEEP + .4f * (behind - DEEP)) / DX);
      for (int i = 0; i < nx; i++) { int k = nz - 1; while (k > 0 && !(wet[AT(i, half, k)] && wet[AT(i, half - 2, k)] && wet[AT(i, half, k - 1)] && wet[AT(i, half, k - 2)])) k--; toe += (k + 1) * DX / nx; }
      stood += .04f * ((float)toe - stood); const float level = behind * (1 - fminf(.35f, fmaxf(-.2f, .22f * (stood - TOE))));
      out = PACE * DEEP / behind * powf(rear / level, 2);
      project(dt, fmaxf(0, out)); its += rounds;
      // Velocities a cell or two into the air, for the particles at the surface.
      for (int pass = 0; pass < 2; pass++) {
        float *gs[3] = {u, v, w}, *ws[3] = {wu, wv, ww};
        for (int a = 0; a < 3; a++) {
          float *g = gs[a], *m = ws[a]; float *now_ = r_, *mark = d_;
          EACH(t) { for (int k = nz * (int)t / T; k < nz * ((int)t + 1) / T; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) {
            size_t c = AT(i, j, k); now_[c] = g[c]; mark[c] = m[c]; if (m[c] > 1e-4f) continue;
            float q = 0, cnt = 0;
            const size_t nb[6] = {AT(i ? i - 1 : nx - 1, j, k), AT(i + 1 < nx ? i + 1 : 0, j, k), j ? c - nx : c, j + 1 < ny ? c + nx : c, k ? c - nx * ny : c, k + 1 < nz ? c + nx * ny : c};
            for (int b = 0; b < 6; b++) if (m[nb[b]] > 1e-4f) { q += g[nb[b]]; cnt++; }
            if (cnt > 0) { now_[c] = q / cnt; mark[c] = 1; }
          } });
          memcpy(g, now_, nc * 4ul); memcpy(m, mark, nc * 4ul);
        }
      }
      EACH(t) {
        for (size_t m = n * t / T; m < n * (t + 1) / T; m++) {
          Eight a, b, c; float x = px[m], y = py[m], z = pz[m];
          eight(x, y, z, 0, .5f, .5f, &a); eight(x, y, z, .5f, 0, .5f, &b); eight(x, y, z, .5f, .5f, 0, &c);
          float gu = take(u, &a), gv = take(v, &b), gw = take(w, &c);
          pu[m] = FLIP * (pu[m] + gu - take(u0, &a)) + (1 - FLIP) * gu; pv[m] = FLIP * (pv[m] + gv - take(v0, &b)) + (1 - FLIP) * gv;
          pw[m] = FLIP * (pw[m] + gw - take(w0, &c)) + (1 - FLIP) * gw;
          float hx = x + .5f * dt * gu, hy = y + .5f * dt * gv, hz = z + .5f * dt * gw;
          eight(hx, hy, hz, 0, .5f, .5f, &a); eight(hx, hy, hz, .5f, 0, .5f, &b); eight(hx, hy, hz, .5f, .5f, 0, &c);
          x += dt * take(u, &a); y += dt * take(v, &b); z += dt * take(w, &c);
          x = fmodf(x + WIDE, WIDE); if (x >= WIDE) x = 0; px[m] = x < 0 ? 0 : x;
          py[m] = fminf(fmaxf(y, 1e-4f), HIGH - 1e-3f); pz[m] = z;
        }
      });
      // Out at the rear, in at the front.
      size_t kept = 0;
      for (size_t m = 0; m < n; m++) if (pz[m] > 0 && pz[m] < LONG) { if (kept != m) { px[kept] = px[m]; py[kept] = py[m]; pz[kept] = pz[m]; pu[kept] = pu[m]; pv[kept] = pv[m]; pw[kept] = pw[m]; } kept++; }
      n = kept;
      const float strip = PACE * dt; static float owed; owed += 2 * strip * DEEP * WIDE / (DX * DX * DX) * 8; // two throws for each
      const float at = (fr_ * SUB + s) * dt;
      for (; owed >= 1; owed -= 1) { const float x = rnd() * WIDE * .99999f, d = ahead(x, at); if (rnd() * DEEP * 2 < d) add(x, rnd() * d, LONG - rnd() * strip - 1e-4f, -PACE); }
    }
    const int done = fr_ + 1;
    if (done % 15 == 0 || done == 5) { printf("%.2f s of water in %.0f s, %zu particles, %.0f rounds a step, out %.2f m/s, toe %.2f m\n", done / FPS, now() - t0, n, (double)its / done / SUB, out, stood); fflush(stdout); }
    if (fr_ >= before) {
      toGrid();
      for (int c = 0; c < nc; c++) bytes[c] = (uint8_t)fminf(255, rho[c] * 16);
      fwrite(bytes, 1, nc, f); fflush(f);
    }
  }
  fclose(f); return 0;
}
