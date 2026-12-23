// A slice of a rolling bore, simulated: the stand-in for the Blender study until Blender is allowed (foam engine, part 2).
//
// The tank moves with the bore, so the bore stands still in it: shallow water runs in at the front (+z, the beach side) at
// the bore's own pace and meets the deep water behind it, and the roller turns between them (a hydraulic jump). Across
// (x) it is periodic, so the slice joins itself. Particles carry the water (FLIP with a little PIC), a staggered grid makes
// it incompressible (conjugate gradients, air at pressure 0). Same settings, same bytes: fixed seed, fixed work split.
//
//   cc -O3 -ffast-math tank.c -o tank && ./tank <out.bin> [name=value ...]
// out.bin: a 16-int32 head (magic, nx, ny, nz, frames, ...), then a frame each 1/fps s: the water's share of every cell, bytes
// (x fastest, then y, then z), and with `white=1` how white it is, bytes. `outline.c` reads it.
//
// `lip` > 0 plays once (docs/research/foam-engine/FORMS.md): the tank starts with an unbroken wave `tall` m high whose crest
// stands at `crest`, and a sheet of water falls on what lies ahead of it, thrown from that crest as the game's own lips are.
// The falling sheet is not written before it strikes: the game draws it.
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
static float SUBS = 4;                                     // steps a frame
static int SUB;
static float WHITE = 0, STIR = 1.2f, FADE = 1.5f;          // keep track of white water: near the air and turning faster than this many sqrt(g / rise) it turns white (unbroken water does not turn at all), and clears in this long, s
static float PUSH = 0, OVERRUN = 1, LAYER = 0.12f;          // a crest that crumbles: this much power, W a metre, goes into a layer of its top, thrown ahead of the crest this fast, m/s; how thick it is, m
static float LIP = 0, LIPZ = 4.7f, LIPY = 2.1f;            // the sheet as it leaves the crest: thick, m; its speed ahead of the crest and up, m/s
static float POUR = 1.02f, DRAIN = 0.24f, FLOWN = 0.6f;    // how long it is fed, over how long it thins at the end, how far into its flight it enters the tank, s
static float FIRST = 0.05f;                                // when the first of it enters the tank, s
static float TALL = 1.8f, CREST = 2, FRONT = 1.5f, BACK = 15.5f; // the wave it falls from: its height, its crest's z, how long its face and its back are, m
static float SINK0 = 0.16f, SINK1 = 1.6f;                  // the wave comes down to the bore's own height between these times, s
static struct { const char *name; float *v; } OPT[] = {{"dx", &DX}, {"wide", &WIDE}, {"high", &HIGH}, {"long", &LONG}, {"deep", &DEEP}, {"pace", &PACE},
  {"toe", &TOE}, {"settle", &SETTLE}, {"keep", &KEEP}, {"fps", &FPS}, {"flip", &FLIP}, {"seed", &SEED}, {"chop", &CHOP}, {"sub", &SUBS}, {"white", &WHITE}, {"stir", &STIR}, {"fade", &FADE},
  {"push", &PUSH}, {"overrun", &OVERRUN}, {"layer", &LAYER}, {"lip", &LIP}, {"lipz", &LIPZ}, {"lipy", &LIPY}, {"pour", &POUR}, {"drain", &DRAIN}, {"flown", &FLOWN}, {"first", &FIRST}, {"tall", &TALL}, {"crest", &CREST}, {"front", &FRONT}, {"back", &BACK}, {"sink0", &SINK0}, {"sink1", &SINK1}};

#define T 4 // threads: the machine is shared
#define G 9.81f
static int nx, ny, nz, nc;
static size_t n, most;
static float *px, *py, *pz, *pu, *pv, *pw, *pa, *tmp;     // pa: how white, 0 … 1; below 0 a part of the sheet still falling, -1 less the moment it left the crest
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
static float ease(float t) { t = fminf(1, fmaxf(0, t)); return t * t * (3 - 2 * t); }
static float even(float x, float a) { const float k = 6.2831853f / WIDE; return .5f * sinf(2 * k * x + a) + .35f * sinf(5 * k * x + 2.1f * a + 1) + .3f * sinf(-3 * k * x + 1.7f * a + 4) + .25f * sinf(9 * k * x + a + 2); }
static void add(float x, float y, float z, float vz) {
  if (n >= most) { fprintf(stderr, "too many particles\n"); exit(1); }
  px[n] = x; py[n] = y; pz[n] = z; pu[n] = 0; pv[n] = 0; pw[n] = vz; pa[n] = 0; n++;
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
  float *all[7] = {px, py, pz, pu, pv, pw, pa};
  for (int a = 0; a < 7; a++) { for (size_t m = 0; m < n; m++) tmp[m] = all[a][order[m]]; memcpy(all[a], tmp, n * 4); }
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
  nx = (int)lroundf(WIDE / DX); ny = (int)lroundf(HIGH / DX); nz = (int)lroundf(LONG / DX); nc = nx * ny * nz; rs += (uint64_t)SEED * 7919; SUB = (int)lroundf(SUBS);
  const float fr = PACE / sqrtf(G * DEEP), behind = DEEP * .5f * (sqrtf(1 + 8 * fr * fr) - 1), dt = 1 / (FPS * SUB);
  most = (size_t)(nc * 8 * .8f);
  float **all[] = {&px, &py, &pz, &pu, &pv, &pw, &pa, &tmp}; for (int a = 0; a < 8; a++) *all[a] = malloc(most * 4);
  float **grids[] = {&u, &v, &w, &u0, &v0, &w0, &wu, &wv, &ww, &p, &rho, &r_, &d_, &q_, &z_}; for (int a = 0; a < 15; a++) *grids[a] = calloc(nc, 4);
  for (int t = 0; t < T; t++) acc[t] = malloc((size_t)7 * nc * 4);
  wet = calloc(nc, 1);
  for (int k = 0; k < nz; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) for (int q = 0; q < 8; q++) {
    float x = (i + .5f * (q & 1) + .5f * rnd()) * DX, y = (j + .5f * (q >> 1 & 1) + .5f * rnd()) * DX, z = (k + .5f * (q >> 2) + .5f * rnd()) * DX;
    float top = DEEP + (behind - DEEP) * .5f * (1 - tanhf((z - TOE + .8f) / .6f)) + .06f * sinf(6.2831853f * 3 * x / WIDE + z);
    if (LIP > 0) { // an unbroken wave, its water passing through it as it would keep its shape
      const float d = z - CREST, l = d > 0 ? FRONT : BACK, q = fminf(1, fabsf(d) / l); top = DEEP + TALL * (1 - ease(q)) + .015f * even(x, z);
      if (y < top) { add(x, y, z, -PACE * DEEP / top); if (n) pv[n - 1] = pw[n - 1] * (d > 0 ? -1 : 1) * TALL * 6 * q * (1 - q) / l * y / top; }
      continue;
    }
    if (y < top) add(x, y, z, -PACE * DEEP / top);
  }
  const int frames = (int)lroundf(KEEP * FPS), before = (int)lroundf(SETTLE * FPS);
  printf("Froude %.2f, %.2f m behind, %d x %d x %d cells, %zu particles, step %.4f s\n", fr, behind, nx, ny, nz, n, dt);
  FILE *f = fopen(argv[1], "wb"); float meta[16] = {0}; int32_t *mi = (int32_t *)meta;
  mi[0] = 0x4b4e4154; mi[1] = nx; mi[2] = ny; mi[3] = nz; mi[4] = frames; meta[5] = DX; meta[6] = FPS; meta[7] = PACE; meta[8] = DEEP; meta[9] = behind; meta[10] = SEED; meta[12] = WHITE; meta[14] = LIP > 0 ? CREST : 0; meta[15] = LIP > 0 ? TALL : 0; fwrite(meta, 4, 16, f);
  uint8_t *bytes = malloc(nc); double t0 = now(); long its = 0; float out = PACE * DEEP / behind, stood = TOE, struck = -1; double depth = 0, pushed = 0, spread = 0; long depths = 0; __block float tame = 0; const float quick = STIR * sqrtf(G / (LIP > 0 ? TALL : behind - DEEP)), skin = .25f * (LIP > 0 ? TALL : behind - DEEP); float *spin = calloc(nc, 4);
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
      stood += .04f * ((float)toe - stood); float level = behind * (1 - fminf(.35f, fmaxf(-.2f, .22f * (stood - TOE))));
      const float moment = (fr_ * SUB + s) * dt;
      if (LIP > 0) { const float down = ease((moment - SINK0) / (SINK1 - SINK0)); level = (DEEP + TALL * (1 - ease(CREST / BACK))) * (1 - down) + level * down; }
      if (fr_ >= before) { depth += rear; depths++; }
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
      // The crest crumbles: patches of its top layer run faster than the wave, as many as the power asks for. Without it a jump this
      // low only makes smooth waves. The work is counted against the still water ahead.
      if (PUSH > 0) {
        const float moment_ = (fr_ * SUB + s) * dt; static float topz[512], topy[512], was[512];
        for (int i = 0; i < nx; i++) { float best = 0; int at = 0; for (int k = (int)((stood - 2.2f) / DX); k < (int)((stood + .3f) / DX) && k < nz; k++) { if (k < 0) continue; int j = (int)((DEEP + 2.2f * (behind - DEEP)) / DX); if (j > ny - 3) j = ny - 3; while (j > 1 && !(wet[AT(i, j, k)] && wet[AT(i, j - 1, k)] && wet[AT(i, j - 2, k)])) j--; if ((j + 1) * DX > best + .3f * DX) { best = (j + 1) * DX; at = k; } } topy[i] = best; topz[i] = (at + .5f) * DX; }
        for (int i = 0; i < nx; i++) { float a = 0, b = 0; for (int e = -4; e <= 4; e++) { const int q = ((i + e) % nx + nx) % nx; a += topz[q] / 9; b += topy[q] / 9; } was[i] = was[i] > 0 ? was[i] + .08f * (a - was[i]) : a; (void)b; }
        double work = 0;
        for (size_t m = 0; m < n; m++) {
          const int i = (int)(px[m] / DX) % nx; const float off = pz[m] - was[i]; if (off < -.35f || off > .15f || py[m] < topy[i] - LAYER || py[m] > topy[i] + DX) continue;
          const float patch = .5f + .5f * even(px[m], 2.3f * moment_) * .7f + .35f * even(px[m] * 2 + 1.1f, -3.7f * moment_ + 2); if (patch < tame) continue;
          const float to = OVERRUN * (1 + .3f * even(px[m], 5 * moment_)), by = fminf(1, dt / .06f), next = pw[m] + by * (to - pw[m]); if (next <= pw[m]) continue;
          work += .5 * ((next + PACE) * (next + PACE) - (pw[m] + PACE) * (pw[m] + PACE)); pw[m] = next; pv[m] += by * .25f * to * (pv[m] < .25f * to);
        }
        const double now_ = work * DX * DX * DX / 8 * 1025 / dt / WIDE; spread += .03 * (now_ - spread); tame += .9f * dt * (spread > PUSH ? 1 : -1) * fminf(1, fabs(spread / PUSH - 1)); tame = fminf(1.6f, fmaxf(-.8f, tame));
        if (fr_ >= before) pushed += now_;
      }
      // How fast the water turns in each cell that lies near the air, 1/s.
      if (WHITE > 0) EACH(t) { for (int k = nz * (int)t / T; k < nz * ((int)t + 1) / T; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) {
        size_t c = AT(i, j, k); spin[c] = 0; if (!wet[c] || !k || k + 1 >= nz || !j || j + 1 >= ny) continue;
        int open = 0; for (int q = 1; q * DX < skin && !open; q++) open = j + q >= ny || !wet[c + (size_t)q * nx]; if (!open) continue;
        const int l = AT(i ? i - 1 : nx - 1, j, k) - (long)c, h = AT(i + 1 < nx ? i + 1 : 0, j, k) - (long)c, up = nx, on = nx * ny;
        const float X = v[c + on] + v[c + on + up] - v[c - on] - v[c - on + up] - w[c + up] - w[c + up + on] + w[c - up] + w[c - up + on];
        const float Y = w[c + h] + w[c + h + on] - w[c + l] - w[c + l + on] - u[c + on] - u[c + on + h] + u[c - on] + u[c - on + h];
        const float Z = u[c + up] + u[c + up + h] - u[c - up] - u[c - up + h] - v[c + h] - v[c + h + up] + v[c + l] + v[c + l + up];
        spin[c] = .25f / DX * sqrtf(X * X + Y * Y + Z * Z);
      } });
      EACH(t) {
        for (size_t m = n * t / T; m < n * (t + 1) / T; m++) {
          Eight a, b, c; float x = px[m], y = py[m], z = pz[m];
          eight(x, y, z, 0, .5f, .5f, &a); eight(x, y, z, .5f, 0, .5f, &b); eight(x, y, z, .5f, .5f, 0, &c);
          float gu = take(u, &a), gv = take(v, &b), gw = take(w, &c);
          if (WHITE > 0) {
            if (pa[m] < 0) { // still falling freely? Not once anything has turned it aside
              const float off = hypotf(fmaxf(0, fabsf(pw[m] - .92f * LIPZ) - .15f * LIPZ), pv[m] - (LIPY - G * (moment + 1 + pa[m]))); if (off > 1.2f) pa[m] = 1;
            } else {
              const float turn = spin[AT((int)(x / DX) % nx, (int)(y / DX), (int)(z / DX))];
              pa[m] = fminf(1, pa[m] * (1 - dt / FADE) + (turn > quick ? 8 * fminf(2, turn / quick - 1) * dt : 0));
            }
          }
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
      for (size_t m = 0; m < n; m++) if (pz[m] > 0 && pz[m] < LONG) { if (kept != m) { px[kept] = px[m]; py[kept] = py[m]; pz[kept] = pz[m]; pu[kept] = pu[m]; pv[kept] = pv[m]; pw[kept] = pw[m]; pa[kept] = pa[m]; } kept++; }
      n = kept;
      const float strip = PACE * dt; static float owed; owed += 2 * strip * DEEP * WIDE / (DX * DX * DX) * 8; // two throws for each
      const float at = (fr_ * SUB + s) * dt;
      for (; owed >= 1; owed -= 1) { const float x = rnd() * WIDE * .99999f, d = ahead(x, at); if (rnd() * DEEP * 2 < d) add(x, rnd() * d, LONG - rnd() * strip - 1e-4f, -PACE); }
      // The sheet, thrown as the Wave Pool's is (src/wave/pool/PoolCurtain.ts): its first and last water leaves the crest a little slower.
      if (LIP > 0 && moment >= FIRST - .1f && moment < FIRST + POUR + .1f) {
        static float due; due += LIP * hypotf(LIPZ, LIPY) * dt * WIDE / (DX * DX * DX) * 8 * 1.25f;
        for (; due >= 1; due -= 1) {
          const float x = rnd() * WIDE * .99999f, r = rnd() * dt, left = moment - r - FIRST - .025f * even(x, 1.3f), rest = POUR - left; if (left < 0 || rest < 0) continue;
          float fed = fminf(1, rest / DRAIN); fed = (.16f + .84f * fed * fed * (3 - 2 * fed)) * (1 + .3f * even(x, 9 * left)); if (rnd() * 1.25f > fed) continue;
          const float open = fmaxf(0, 1 - left / .35f), shut = ease(1 - rest / .5f), vz = LIPZ * (1 - .1f * open * open - .17f * shut) * (1 + .012f * even(x, 3)), vy = LIPY - G * (FLOWN + r), v_ = hypotf(vz, vy);
          const float thick = LIP * hypotf(LIPZ, LIPY) / v_ * fminf(1.25f, fed), o = (rnd() - .5f) * thick, t = FLOWN + r;
          add(x, DEEP + TALL + LIPY * t - .5f * G * t * t + o * vz / v_, CREST + vz * t - o * vy / v_, vz); pv[n - 1] = vy; pa[n - 1] = -1 - (moment - FLOWN);
        }
      }
      if (LIP > 0 && struck < 0 && s == 0) { long hit = 0; for (size_t m = 0; m < n; m++) hit += pa[m] > .9f && pz[m] > CREST + FRONT; if (hit > WIDE / DX) { struck = moment; printf("it strikes at %.3f s\n", struck); } }
    }
    const int done = fr_ + 1;
    if (done % 15 == 0 || done == 5) { printf("%.2f s of water in %.0f s, %zu particles, %.0f rounds a step, out %.2f m/s, toe %.2f m\n", done / FPS, now() - t0, n, (double)its / done / SUB, out, stood); fflush(stdout); }
    if (fr_ >= before) {
      toGrid();
      if (WHITE > 0) { // what still falls is left out; then how white the rest is
        memset(r_, 0, nc * 4ul); memset(d_, 0, nc * 4ul); memset(q_, 0, nc * 4ul); Eight e;
        for (size_t m = 0; m < n; m++) { eight(px[m], py[m], pz[m], .5f, .5f, .5f, &e); for (int q = 0; q < 8; q++) { if (pa[m] < 0) r_[e.c[q]] += e.w[q]; else { d_[e.c[q]] += e.w[q] * pa[m]; q_[e.c[q]] += e.w[q]; } } }
        for (int c = 0; c < nc; c++) rho[c] = fmaxf(0, rho[c] - r_[c]);
      }
      for (int c = 0; c < nc; c++) bytes[c] = (uint8_t)fminf(255, rho[c] * 16);
      fwrite(bytes, 1, nc, f);
      if (WHITE > 0) { for (int c = 0; c < nc; c++) bytes[c] = (uint8_t)(255 * fminf(1, d_[c] / fmaxf(.05f, q_[c]))); fwrite(bytes, 1, nc, f); }
      fflush(f);
    }
  }
  // What it loses, W/m, from the still water ahead and its pace. From the depth that stood behind it comes out up to twice as much:
  // ten centimetres of that depth are 5 kW, and the outlet draws it down by as much.
  double (^loses)(double) = ^(double h) { return 1025 * G * PACE * DEEP * (PACE * PACE / 2 / G * (1 - DEEP * DEEP / h / h) + DEEP - h); };
  const double h2 = depth / fmax(1, depths); double power = loses(behind);
  printf("%.2f m behind by its pace: it loses %.2f kW a metre (%.2f m stood there, which would make %.2f)\n", behind, power / 1000, h2, loses(h2) / 1000);
  if (PUSH > 0) { power = pushed / fmax(1, depths); printf("its crest crumbles with %.2f kW a metre\n", power / 1000); }
  meta[11] = struck < 0 ? 0 : struck - SETTLE; meta[13] = (float)power; fseek(f, 0, SEEK_SET); fwrite(meta, 4, 16, f);
  fclose(f); return 0;
}
