// From the simulated slice (tank.c) to the head's asset: one mesh, always joined the same way, laid on the foam's outline in
// every frame, and its motion as two textures (docs/research/foam-engine/README.md, "The asset").
//
//   cc -O3 -ffast-math outline.c -o outline && ./outline <tank.bin> <out, no extension> [name=value ...]
//
// Each column of the slice holds a line of points round the section, from the back over the top, round the lip, into the
// hollow under it and down to the toe. The line starts far outside and shrinks onto the water; from then on it follows: a
// point in air moves in, a point in water moves out, its neighbours along the line and in the next columns hold it even.
// So a lip that is thrown carries its points with it, and the points under it go into the hollow. A hollow that has closed
// is let go. The loop is run twice, so its end meets its start.
//
// `once=1` (a tank with a falling sheet): one pass and no loop. The crest's frame stands still in the tank, the face taken away
// is the unbroken wave's own until the foam has run down it, and over the last `join` s the points go over to frame 0 of the
// asset named after the options (`into=<path, no extension>`), so that shape can go on from there.
// `tuck=1` (a tank that knows what is white): where the water is not white the line dips under it and nothing is drawn.
#include <dispatch/dispatch.h>
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static float LOOP = 3, OVER = 0.6f;                 // the loop and its overlap, s
static float REACH = 3.4f, REAR = 0.22f;            // the crest is REACH m behind the toe (share 0); the mesh starts REAR of it further back
static float FOOT = 0.22f;                          // water lower than this share of the rise, ahead of the toe, is not foam
static float LEVEL = 0.15f;                         // the foam's edge: this share of water, low because foam is far thicker than the water in it
static float BLUR = 3;                              // how often the water is smoothed before it is read
static float AIR = 0.45f;                           // the tank holds no bubbles: the head's front swells by this share of its height
static float STIFF = 0.1f, SIDE = 0.08f;            // how firmly the line keeps its curve, and to the next columns' lines
static float TURNS = 48;                            // moves of the line a frame
static float NU = 72, NV = 56;
static float ONCE = 0, SKIP = 0, JOIN = 0.5f, TUCK = 0; // play once, from this moment of the tank, s
static float HOLD0 = 0.4f, HOLD1 = 1.8f;            // once: the face goes from the unbroken wave's to the bore's between these, s after the landing
static float FACE = 1.5f, SPINE = 15.5f;            // once: how long the unbroken wave's face and its back are, m (the tank's `front` and `back`)
static float TUCK0 = 0.12f, TUCK1 = 0.4f;           // as white as the first: tucked under; as the second: whole
static struct { const char *name; float *v; } OPT[] = {{"loop", &LOOP}, {"over", &OVER}, {"reach", &REACH}, {"foot", &FOOT}, {"level", &LEVEL}, {"blur", &BLUR}, {"air", &AIR}, {"stiff", &STIFF}, {"side", &SIDE}, {"turns", &TURNS}, {"nu", &NU}, {"nv", &NV},
  {"once", &ONCE}, {"skip", &SKIP}, {"join", &JOIN}, {"tuck", &TUCK}, {"hold0", &HOLD0}, {"hold1", &HOLD1}, {"front", &FACE}, {"back", &SPINE}, {"tuck0", &TUCK0}, {"tuck1", &TUCK1}};

#define T 4 // threads: the machine is shared
#define EACH(i, n) dispatch_apply(n, dispatch_get_global_queue(QOS_CLASS_UTILITY, 0), ^(size_t i)
static int nx, ny, nz, nc, mz, mc, frames; static float dx, fps, pace, deep, behind, from; // the read volume: mz layers from `from` m ahead of the mean toe
static float *b;
#define AT(i, j, k) ((size_t)(k) * ny * nx + (size_t)(j) * nx + (i))
static float clampf(float v, float l, float h) { return v < l ? l : v > h ? h : v; }
static float smooth(float l, float h, float v) { v = clampf((v - l) / (h - l), 0, 1); return v * v * (3 - 2 * v); }
static void blur(float *a, int nk) {
  for (int ax = 0; ax < 3; ax++) {
    EACH(t, T) { for (int k = nk * (int)t / T; k < nk * ((int)t + 1) / T; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) {
      size_t c = AT(i, j, k), l, r;
      if (ax == 0) { l = AT(i ? i - 1 : nx - 1, j, k); r = AT(i + 1 < nx ? i + 1 : 0, j, k); }
      else if (ax == 1) { l = j ? c - nx : c; r = j + 1 < ny ? c + nx : c; }
      else { l = k ? c - nx * ny : c; r = k + 1 < nk ? c + nx * ny : c; }
      b[c] = .25f * a[l] + .5f * a[c] + .25f * a[r];
    } });
    memcpy(a, b, (size_t)nx * ny * nk * 4);
  }
}
// The share of water at a point, m; z from `z0`, `nk` layers.
static float shareIn(const float *a, int nk, float z0, float x, float y, float z) {
  float gx = x / dx - .5f, gy = clampf(y / dx - .5f, 0, ny - 1.001f), gz = clampf((z - z0) / dx - .5f, 0, nk - 1.001f);
  int i = (int)floorf(gx), j = (int)gy, k = (int)gz; float s = gx - i, t = gy - j, r = gz - k; i = ((i % nx) + nx) % nx; int i1 = i + 1 == nx ? 0 : i + 1;
  float q[4]; for (int n = 0; n < 4; n++) { int jj = j + (n & 1), kk = k + (n >> 1); q[n] = a[AT(i, jj, kk)] * (1 - s) + a[AT(i1, jj, kk)] * s; }
  return (q[0] * (1 - t) + q[1] * t) * (1 - r) + (q[2] * (1 - t) + q[3] * t) * r;
}
// Everything joined to `seed` cells (mark 2) through cells marked 1 becomes 3.
static void flood(uint8_t *mark, int *stack, int n) {
  while (n) {
    int c = stack[--n], i = c % nx, j = c / nx % ny, k = c / (nx * ny);
    const int nb[6] = {(int)AT(i ? i - 1 : nx - 1, j, k), (int)AT(i + 1 < nx ? i + 1 : 0, j, k), j ? c - nx : c, j + 1 < ny ? c + nx : c, k ? c - nx * ny : c, k + 1 < mz ? c + nx * ny : c};
    for (int q = 0; q < 6; q++) if (mark[nb[q]] == 1) { mark[nb[q]] = 3; stack[n++] = nb[q]; }
  }
}

int main(int argc, char **argv) {
  if (argc < 3) return 1;
  const char *into = NULL;
  for (int q = 3; q < argc; q++) if (!strncmp(argv[q], "into=", 5)) into = argv[q] + 5; else for (size_t o = 0; o < sizeof OPT / sizeof *OPT; o++) { size_t l = strlen(OPT[o].name); if (!strncmp(argv[q], OPT[o].name, l) && argv[q][l] == '=') *OPT[o].v = (float)atof(argv[q] + l + 1); }
  FILE *f = fopen(argv[1], "rb"); if (!f) return 1; int32_t mi[16]; if (fread(mi, 4, 16, f) != 16) return 1; float *m = (float *)mi;
  nx = mi[1]; ny = mi[2]; nz = mi[3]; frames = mi[4]; dx = m[5]; fps = m[6]; pace = m[7]; deep = m[8]; behind = m[9]; nc = nx * ny * nz;
  const int once = ONCE > 0, has = m[12] > 0, tuck = TUCK > 0 && has;
  const int nu = (int)NU, nv = (int)NV, keep = (int)lroundf(LOOP * fps), over = (int)lroundf((once ? SKIP : OVER) * fps), use = keep + over;
  const float landed = m[11] - SKIP, power = m[13], crest = m[14], tall = once ? m[15] : behind - deep; // the landing, s from the first frame
  if (use > frames) { fprintf(stderr, "the tank holds %d frames, the loop needs %d\n", frames, use); return 1; }
  const float bore = behind - deep, rise = tall, wide = nx * dx, low = deep + FOOT * bore, under = deep - .12f, rear = -REACH * (1 + REAR);
  from = rear - .3f; mz = (int)((1.9f - from) / dx); mc = nx * ny * mz;
  float *A = malloc(nc * 4ul), *B = malloc(nc * 4ul), *V = malloc(mc * 4ul), *WA = tuck ? malloc(nc * 4ul) : NULL, *WB = tuck ? malloc(nc * 4ul) : NULL, *W = tuck ? malloc(mc * 4ul) : NULL; b = malloc((nc > mc ? nc : mc) * 4ul);
  uint8_t *bytes = malloc(nc), *mark = malloc(mc); int *stack = malloc(mc * 4ul);
  // The mean toe of every frame: the slow wander of the whole front is the tank's own, and is taken out.
  float *when = calloc(use, 4), *line = malloc(use * nu * 4ul);
  void (^load)(int, float *) = ^(int t, float *a) { fseek(f, 64 + (long)t * nc * (1 + has), SEEK_SET); if (fread(bytes, 1, nc, f) != (size_t)nc) exit(1); for (int c = 0; c < nc; c++) a[c] = clampf(bytes[c] / 128.f, 0, 1); };
  void (^loadWhite)(int, float *) = ^(int t, float *a) { fseek(f, 64 + (long)t * nc * 2 + nc, SEEK_SET); if (fread(bytes, 1, nc, f) != (size_t)nc) exit(1); for (int c = 0; c < nc; c++) a[c] = bytes[c] / 255.f; };
  for (int t = 0; t < use; t++) { load(t, A); blur(A, nz); for (int u = 0; u < nu; u++) { float x = (u + .5f) * wide / nu, z = nz * dx - .3f; while (z > 0 && shareIn(A, nz, 0, x, low, z) < .5f) z -= dx * .5f; line[t * nu + u] = z; when[t] += z / nu; } }
  { float *w = malloc(use * 4ul); for (int t = 0; t < use; t++) { double s = 0, k = 0; for (int q = -8; q <= 8; q++) if (t + q >= 0 && t + q < use) { double g = exp(-q * q / 24.); s += g * when[t + q]; k += g; } w[t] = (float)(s / k); } memcpy(when, w, use * 4ul); free(w); }
  if (once) for (int t = 0; t < use; t++) when[t] = crest + REACH; // the crest's frame: its toe comes to share 1 when the bore has settled

  float *P = malloc(nu * nv * 8ul), *Q = malloc(nu * nv * 8ul), *here = malloc(nu * 4ul), *S = malloc((size_t)keep * nu * nv * 8 * 4); // P: (z, y)
  for (int u = 0; u < nu; u++) for (int v = 0; v < nv; v++) { // far outside: back to front along the lid, down, and back under
    const float lid = ny * dx - .3f, long_ = REACH * (1 + REAR) + 1.652f, down = lid - deep + .05f, s = (float)v / (nv - 1) * (long_ + down + 1.3f), *p = P + (u * nv + v) * 2; float z, y; if (s < long_) { z = rear + s; y = lid; } else if (s < long_ + down) { z = rear + long_; y = lid - (s - long_); } else { z = rear + long_ - (s - long_ - down) * 1.4f; y = under; } ((float *)p)[0] = z; ((float *)p)[1] = y;
  }
  double hang = 0, shut = 0; float *said = calloc(keep * 6, 4); // a frame: the outline's mean and highest top, the highest hundredth of the water, the toe, white water over the still water, and how much of it lies outside
  long hangs = 0, let = 0, crossed = 0;
  for (int pass = once ? 1 : 0; pass < 2; pass++) for (int t = 0; t < keep; t++) {
    // The water of this moment; at the loop's end it passes into the moments before its start.
    const int late = once ? -1 : t - (keep - over); const float w = late >= 0 ? smooth(0, 1, (late + 1.f) / (over + 1)) : 0;
    load(t + over, A); if (w > 0) load(late, B); if (tuck) { loadWhite(t + over, WA); if (w > 0) loadWhite(late, WB); }
    EACH(q, T) { for (int k = mz * (int)q / T; k < mz * ((int)q + 1) / T; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) {
      const float z = from + (k + .5f) * dx; float s[2] = {0, 0};
      for (int g = 0; g < (w > 0 ? 2 : 1); g++) { const float gz = (z + when[g ? late : t + over]) / dx - .5f; const int k0 = (int)floorf(gz); const float r = gz - k0; const float *a = g ? B : A;
        const int ka = k0 < 0 ? 0 : k0 >= nz ? nz - 1 : k0, kb = k0 + 1 < 0 ? 0 : k0 + 1 >= nz ? nz - 1 : k0 + 1; s[g] = a[AT(i, j, ka)] * (1 - r) + a[AT(i, j, kb)] * r; }
      V[AT(i, j, k)] = s[0] * (1 - w) + s[1] * w;
      if (tuck) { float h[2] = {0, 0}; for (int g = 0; g < (w > 0 ? 2 : 1); g++) { int k0 = (int)lroundf((z + when[g ? late : t + over]) / dx - .5f); k0 = k0 < 0 ? 0 : k0 >= nz ? nz - 1 : k0; h[g] = (g ? WB : WA)[AT(i, j, k0)] * (g ? B : A)[AT(i, j, k0)]; } W[AT(i, j, k)] = h[0] * (1 - w) + h[1] * w; }
    } });
    if (tuck) for (int q = 0; q < (int)BLUR; q++) blur(W, mz);
    for (int q = 0; q < (int)BLUR; q++) blur(V, mz);
    // The toe of each column; ahead of it the low water is the sea it runs over.
    float raw[256]; for (int u = 0; u < nu; u++) { float x = (u + .5f) * wide / nu, z = 1.7f; while (z > rear && shareIn(V, mz, from, x, low, z) < .5f) z -= dx * .5f; raw[u] = z; }
    for (int u = 0; u < nu; u++) { float g = 0, k = 0; for (int e = -2; e <= 2; e++) { const float c = e ? .5f / abs(e) : 1; g += c * raw[(u + e + nu) % nu]; k += c; } here[u] = g / k; }
    EACH(q, T) { for (int k = mz * (int)q / T; k < mz * ((int)q + 1) / T; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) {
      const float z = from + (k + .5f) * dx, y = (j + .5f) * dx; const int u = (int)((i + .5f) / nx * nu);
      float *a = V + AT(i, j, k); if (y < under) *a = 0; else if (y < low + dx) *a *= 1 - smooth(-dx, dx, z - here[u]) * (1 - smooth(low - dx, low + dx, y));
    } });
    // Drops are not joined to the body and air that is not joined to the sky is inside it: both out of the way.
    int n = 0; for (int c = 0; c < mc; c++) mark[c] = V[c] >= LEVEL; for (int j = (int)(deep / dx); j < (int)((deep + .3f * rise) / dx); j++) for (int i = 0; i < nx; i++) if (mark[AT(i, j, 2)] == 1) { mark[AT(i, j, 2)] = 3; stack[n++] = (int)AT(i, j, 2); }
    flood(mark, stack, n); for (int c = 0; c < mc; c++) { if (mark[c] == 1 && V[c] >= LEVEL) V[c] = LEVEL * .6f; mark[c] = mark[c] != 3; }
    n = 0; for (int k = 0; k < mz; k++) for (int i = 0; i < nx; i++) { const size_t c = AT(i, ny - 1, k); if (mark[c] == 1) { mark[c] = 3; stack[n++] = (int)c; } }
    // Under the water line of the sea ahead the air is the cut made above, not a hollow.
    for (int j = 0; j < (int)(low / dx); j++) for (int i = 0; i < nx; i++) { const size_t c = AT(i, j, mz - 1); if (mark[c] == 1) { mark[c] = 3; stack[n++] = (int)c; } }
    flood(mark, stack, n); for (int c = 0; c < mc; c++) if (mark[c] == 1) { V[c] = fmaxf(V[c], LEVEL + .2f); if (pass) shut += dx * dx * dx; }
    const int first = pass == (once ? 1 : 0) && t == 0, turns = first ? 500 : (int)TURNS;
    for (int turn = 0; turn < turns; turn++) {
      EACH(th, T) { for (int u = nu * (int)th / T; u < nu * ((int)th + 1) / T; u++) {
        const float x = (u + .5f) * wide / nu, *p = P + u * nv * 2, *l = P + ((u + nu - 1) % nu) * nv * 2, *r = P + ((u + 1) % nu) * nv * 2; float *o = Q + u * nv * 2;
        for (int v = 0; v < nv; v++) {
          const float z = p[2 * v], y = p[2 * v + 1]; const int a = v ? v - 1 : 0, c = v + 1 < nv ? v + 1 : v;
          if (v == nv - 1) { o[2 * v] = z + clampf(here[u] - .8f - z, -.5f * dx, .5f * dx); o[2 * v + 1] = under; continue; }
          float tz = p[2 * c] - p[2 * a], ty = p[2 * c + 1] - p[2 * a + 1], tl = sqrtf(tz * tz + ty * ty) + 1e-6f; tz /= tl; ty /= tl;
          const float nz_ = -ty, ny_ = tz; // out of the water: the line runs from back to front over the top
          float s = (shareIn(V, mz, from, x, y, z) - LEVEL) * 1.6f; s = clampf(s, -.4f, .4f) * dx;
          // Another part of the line close ahead: the hollow between them has closed, and neither goes through the other.
          if (s > 0) for (int e = 0; e < nv - 1; e++) { if (abs(e - v) < 4) continue; const float ez = p[2 * e] - z, ey = p[2 * e + 1] - y, ahead = ez * nz_ + ey * ny_; if (ahead > -dx && ahead < 1.1f * dx && fabsf(ez * tz + ey * ty) < .09f) { const float qz = p[2 * e + 2] - p[2 * (e ? e - 1 : 0)], qy = p[2 * e + 3] - p[2 * (e ? e - 1 : 0) + 1]; if (qz * tz + qy * ty < 0) { s = ahead < .3f * dx ? -.2f * dx : 0; break; } } }
          if (v == 0) { o[0] = rear; o[1] = y + s; continue; }
          // Even along the line (looser over the back), and near its neighbours' curve.
          const float ka = z < -.6176f * REACH ? .5f : 1, kc = .5f * (z + p[2 * c]) < -.6176f * REACH ? .5f : 1, mz_ = (ka * p[2 * a] + kc * p[2 * c]) / (ka + kc) - z, my = (ka * p[2 * a + 1] + kc * p[2 * c + 1]) / (ka + kc) - y;
          const float along = mz_ * tz + my * ty, off = mz_ * nz_ + my * ny_;
          float sz = .5f * (l[2 * v] + r[2 * v]) - z, sy = .5f * (l[2 * v + 1] + r[2 * v + 1]) - y;
          o[2 * v] = z + nz_ * (s + STIFF * off) + tz * .45f * along + SIDE * sz; o[2 * v + 1] = fmaxf(under, y + ny_ * (s + STIFF * off) + ty * .45f * along + SIDE * sy);
        }
      } });
      float *g = P; P = Q; Q = g;
      // Where the line has crossed itself the loop is not an outline: its points go to the crossing.
      if (turn % 2) for (int u = 0; u < nu; u++) { float *p = P + u * nv * 2; for (int a = 0; a < nv - 3; a++) for (int e = nv - 2; e > a + 1; e--) {
        const float *A_ = p + 2 * a, *B_ = p + 2 * e, rz = A_[2] - A_[0], ry = A_[3] - A_[1], qz = B_[2] - B_[0], qy = B_[3] - B_[1], cross = rz * qy - ry * qz; if (fabsf(cross) < 1e-9f) continue;
        const float oz = B_[0] - A_[0], oy = B_[1] - A_[1], s = (oz * qy - oy * qz) / cross, r = (oz * ry - oy * rz) / cross; if (s < 0 || s > 1 || r < 0 || r > 1) continue;
        const float hz = A_[0] + s * rz, hy = A_[1] + s * ry, z0 = A_[0], y0 = A_[1], z1 = B_[2], y1 = B_[3]; const int n_ = e - a, half = (n_ + 1) / 2;
        for (int c = 1; c <= n_; c++) { const float k = c <= half ? (float)c / half : (float)(c - half) / (n_ + 1 - half); p[2 * (a + c)] = c <= half ? z0 + (hz - z0) * k : hz + (z1 - hz) * k; p[2 * (a + c) + 1] = c <= half ? y0 + (hy - y0) * k : hy + (y1 - hy) * k; }
        crossed++; break;
      } }
      // A closed hollow with nothing left in it is let go: its points gather at its mouth and spread again.
      if (turn % 6 == 5) for (int u = 0; u < nu; u++) { float *p = P + u * nv * 2; for (int a = 2; a < nv - 6; a++) for (int e = a + 4; e < nv - 2; e++) {
        const float dz = p[2 * e] - p[2 * a], dy = p[2 * e + 1] - p[2 * a + 1]; if (dz * dz + dy * dy > 1.44f * dx * dx) continue;
        const float qz = p[2 * a + 2] - p[2 * a - 2], qy = p[2 * a + 3] - p[2 * a - 1], rz = p[2 * e + 2] - p[2 * e - 2], ry = p[2 * e + 3] - p[2 * e - 1]; if (qz * rz + qy * ry > 0) continue;
        if (shareIn(V, mz, from, (u + .5f) * wide / nu, p[2 * a + 1] + .5f * dy, p[2 * a] + .5f * dz) < LEVEL) continue;
        float area = 0; for (int c = a; c <= e; c++) { const int d = c < e ? c + 1 : a; area += .5f * (p[2 * c] * p[2 * d + 1] - p[2 * d] * p[2 * c + 1]); } if (fabsf(area) > .012f + .02f * (e - a) * dx) continue;
        for (int c = a; c <= e; c++) { const float k = (float)(c - a) / (e - a); p[2 * c] = p[2 * a] + dz * k; p[2 * c + 1] = p[2 * a + 1] + dy * k; } let++; break;
      } }
    }
    if (!pass) continue;
    EACH(th, T) { for (int u = nu * (int)th / T; u < nu * ((int)th + 1) / T; u++) for (int v = 0; v < nv; v++) {
      const float x = (u + .5f) * wide / nu, z = P[(u * nv + v) * 2], y = P[(u * nv + v) * 2 + 1], e = dx * 1.2f; float *o = S + ((size_t)t * nu * nv + u * nv + v) * 8;
      float gx = shareIn(V, mz, from, x - e, y, z) - shareIn(V, mz, from, x + e, y, z), gy = shareIn(V, mz, from, x, y - e, z) - shareIn(V, mz, from, x, y + e, z), gz = shareIn(V, mz, from, x, y, z - e) - shareIn(V, mz, from, x, y, z + e), gl = sqrtf(gx * gx + gy * gy + gz * gz) + 1e-5f; gx /= gl; gy /= gl; gz /= gl;
      // How open to the sky it lies: directions round it, the water met near and further.
      float met = 0, tot = 0; for (int q = 0; q < 28; q++) {
        float h = 1 - (q + .5f) / 28 * 1.15f, s = sqrtf(fmaxf(0, 1 - h * h)), g = q * 2.399963f, vx = s * cosf(g), vy = h, vz = s * sinf(g), side = vx * gx + vy * gy + vz * gz; if (side < .05f) continue; tot += side;
        float hit = 0; for (int d = 0; d < 6; d++) { const float w_ = .1f + .12f * d + .02f * d * d; if (shareIn(V, mz, from, x + gx * .05f + vx * w_, y + gy * .05f + vy * w_, z + gz * .05f + vz * w_) > LEVEL) { hit = 1 - .11f * d; break; } } met += side * hit;
      }
      float in = 0; for (; in < .5f; in += dx * .5f) if (in > dx && shareIn(V, mz, from, x - gx * in, y - gy * in, z - gz * in) < LEVEL) break;
      o[0] = z; o[1] = y; o[2] = gx; o[3] = gy; o[4] = gz; o[5] = tot > 0 ? 1 - met / tot : 0; o[6] = in / .5f;
      // How white the water just under the line is, at its whitest over a hand.
      o[7] = 1; if (tuck) { o[7] = 0; for (int d = 0; d < 4; d++) { const float w_ = .02f + .04f * d, q = shareIn(V, mz, from, x - gx * w_, y - gy * w_, z - gz * w_); o[7] = fmaxf(o[7], shareIn(W, mz, from, x - gx * w_, y - gy * w_, z - gz * w_) / fmaxf(.1f, q)); } }
    } });
    if (tuck) { // what stands over the still water, and how much of it the line leaves out
      float *q = said + t * 6; double all = 0, outside = 0, mean = 0; float top = 0; static double column[4096]; memset(column, 0, sizeof column);
      for (int u = 0; u < nu; u++) { float y = 0; for (int v = 0; v < nv; v++) if (P[(u * nv + v) * 2] > -REACH + .3f) y = fmaxf(y, P[(u * nv + v) * 2 + 1]); mean += (y - deep) / nu; top = fmaxf(top, y - deep); }
      for (int k = 0; k < mz; k++) for (int j = (int)(deep / dx) + 1; j < ny; j++) for (int i = 0; i < nx; i++) {
        const float w = W[AT(i, j, k)]; if (w < .004f) continue; const float z = from + (k + .5f) * dx, y = (j + .5f) * dx, *p = P + (int)((i + .5f) / nx * nu) * nv * 2; int cuts = 0;
        for (int v = 0; v + 1 < nv; v++) { const float z0 = p[2 * v], z1 = p[2 * v + 2]; if ((z0 > z) != (z1 > z) && p[2 * v + 1] + (z - z0) / (z1 - z0) * (p[2 * v + 3] - p[2 * v + 1]) > y) cuts++; }
        all += w; if (!(cuts & 1)) outside += w; column[j] += w;
      }
      double sum = 0; int j = ny - 1; while (j > 0 && sum + column[j] < .01 * all) sum += column[j--]; double toe = 0; for (int u = 0; u < nu; u++) toe += (here[u] + REACH) / nu;
      q[0] = (float)mean; q[1] = top; q[2] = (j + 1) * dx - deep; q[3] = (float)toe; q[4] = (float)(all * dx * dx * dx / wide); q[5] = all > 0 ? (float)(outside / all) : 0;
      if (t == 0 || !(t % 15)) printf("%.2f s: %.2f m high, at most %.2f, its water to %.2f; toe %.2f m ahead; %.3f m2 of white water over the still, %.0f %% of it outside\n", t / fps - landed, q[0], q[1], q[2], q[3], q[4], 100 * q[5]);
    }
    // What it keeps open under a lip: how far the line comes back under itself ahead of the crest.
    for (int u = 0; u < nu; u++) { const float *p = P + u * nv * 2; float tip = -9, far = 0; for (int v = 0; v < nv - 3; v++) { if (p[2 * v] < -REACH * .7f || p[2 * v + 1] < low) continue; if (p[2 * v] > tip) tip = p[2 * v]; far = fmaxf(far, tip - p[2 * v]); } if (far > .1f) { hang += far; hangs++; } }
  }
  printf("rise %.2f m; an open overhang on %.0f %% of slices, %.2f m deep; %ld closed hollows let go, %ld loops cut; closed air %.4f m2 a slice\n", rise, 100. * hangs / keep / nu, hang / fmax(1, hangs), let, crossed, shut / keep / wide);
  double step = 0, worst = 0; for (int t = 0; t < keep; t++) for (int q = 0; q < nu * nv; q++) { const float *a = S + ((size_t)t * nu * nv + q) * 8, *c = S + ((size_t)((t + 1) % keep) * nu * nv + q) * 8; const double d = hypot(a[0] - c[0], a[1] - c[1]); step += d; if (d > worst) worst = d; }
  double seam = 0; for (int q = 0; q < nu * nv; q++) { const float *a = S + ((size_t)(keep - 1) * nu * nv + q) * 8, *c = S + q * 8; seam += hypot(a[0] - c[0], a[1] - c[1]) / nu / nv; }
  printf("a point moves %.1f cm a frame, at most %.0f cm; over the loop's seam %.1f cm\n", 100 * step / keep / nu / nv, 100 * worst, 100 * seam);
  if (getenv("RAW")) { FILE *g = fopen(getenv("RAW"), "wb"); int h[4] = {keep, nu, nv, over}; fwrite(h, 4, 4, g); fwrite(when, 4, use, g); for (size_t q = 0; q < (size_t)keep * nu * nv; q++) fwrite(S + q * 8, 4, 2, g); fclose(g); }

  // A point of the line in the asset's own terms: ahead in shares of the reach, up over the face in shares of the rise.
  void (^place)(const float *, int, float *) = ^(const float *w, int t, float *o) {
    const float xi = 1 + w[0] / REACH; float base = xi < 0 ? 1 : xi > 1 ? 0 : 1 - xi * xi, air = AIR;
    if (once) { // the game's own water: the unbroken wave until the foam has run down it
      const float settled = smooth(HOLD0, HOLD1, t / fps - landed), d = w[0] + REACH; air *= settled;
      base = (1 - smooth(0, d > 0 ? FACE : SPINE, fabsf(d))) * (1 - settled) + base * bore / rise * settled;
    }
    const float in = smooth(-REAR, .22f, xi), swell = 1 + air * smooth(.05f, .6f, xi), white = tuck ? smooth(TUCK0, TUCK1, w[7]) : 1;
    o[0] = xi; o[1] = ((w[1] - deep) / rise * swell - base) * in - .06f * (1 - in); if (tuck) o[1] = o[1] * white - .06f * (1 - white); o[2] = swell;
  };
  int (^at)(int) = ^(int t) { return once ? t < 0 ? 0 : t >= keep ? keep - 1 : t : (t + keep) % keep; };
  // Where the head comes up out of its own wake, a share of the reach: its back is torn and laid out from there.
  float *rise0 = malloc(keep * nu * 4ul), *rise1 = malloc(keep * nu * 4ul);
  for (int t = 0; t < keep; t++) for (int u = 0; u < nu; u++) {
    const float *q = S + ((size_t)t * nu * nv + u * nv) * 8; float up[256], xi[256]; int top = 0;
    for (int v = 0; v < nv; v++) { float o[3]; place(q + v * 8, t, o); xi[v] = o[0]; up[v] = o[1]; if (up[v] > up[top]) top = v; }
    int v = top; while (v > 0 && up[v - 1] > .04f) v--;
    rise0[t * nu + u] = xi[v];
  }
  for (int t = 0; t < keep; t++) for (int u = 0; u < nu; u++) { float g = 0, k = 0; for (int e = -3; e <= 3; e++) for (int d = -3; d <= 3; d++) { const float c = expf(-(e * e + d * d) / 5.f); g += c * rise0[at(t + e) * nu + (u + d + nu) % nu]; k += c; } rise1[t * nu + u] = g / k; }

  char name[1024]; snprintf(name, 1024, "%s.bin", argv[2]); FILE *o = fopen(name, "wb");
  uint8_t *N = malloc((size_t)keep * nu * nv * 4);
  for (int t = 0; t < keep; t++) {
    float *F = malloc((size_t)nu * nv * 8 * 4);
    for (int u = 0; u < nu; u++) for (int q = 0; q < nv * 8; q++) { // a touch of evenness in time
      F[(u * nv) * 8 + q] = .7f * S[((size_t)t * nu * nv + u * nv) * 8 + q] + .15f * (S[((size_t)at(t + 1) * nu * nv + u * nv) * 8 + q] + S[((size_t)at(t - 1) * nu * nv + u * nv) * 8 + q]);
    }
    for (int q = 0; q < nu * nv; q++) {
      float *w = F + q * 8, o3[3]; place(w, t, o3); const float xi = o3[0], swell = o3[2]; w[0] = o3[0]; w[1] = o3[1];
      const float gl = sqrtf(w[2] * w[2] + w[3] * w[3] + w[4] * w[4]) + 1e-5f; w[2] /= gl; w[3] /= gl * swell; w[4] /= gl;
      if (xi > 0 && xi < 1) w[4] += w[3] * -2 * xi * rise / REACH; // the face taken away: the game's own water brings its slope back
    }
    _Float16 *H = malloc((size_t)nu * nv * 8);
    for (int v = 0; v < nv; v++) for (int u = 0; u < nu; u++) {
      const float *q = F + (u * nv + v) * 8, *l = F + (((u + nu - 1) % nu) * nv + v) * 8, *r = F + (((u + 1) % nu) * nv + v) * 8, *d = F + (u * nv + (v ? v - 1 : 0)) * 8, *e = F + (u * nv + (v + 1 < nv ? v + 1 : v)) * 8;
      // The mesh's own normal with the water's: the first agrees with the outline, the second knows the finer folds.
      const float ax = 2 * wide / nu, ay = (r[1] - l[1]) * rise, az = (r[0] - l[0]) * REACH, bz = (e[0] - d[0]) * REACH, by = (e[1] - d[1]) * rise;
      const float mx = -(ay * bz - az * by), my = ax * bz, mz_ = -ax * by, ml = sqrtf(mx * mx + my * my + mz_ * mz_) + 1e-9f, gl = sqrtf(q[2] * q[2] + q[3] * q[3] + q[4] * q[4]) + 1e-5f;
      const float X = .6f * mx / ml + .4f * q[2] / gl, Y = .6f * my / ml + .4f * q[3] / gl, Z = .6f * mz_ / ml + .4f * q[4] / gl, L = sqrtf(X * X + Y * Y + Z * Z) + 1e-9f;
      _Float16 *h = H + (v * nu + u) * 4; h[0] = (_Float16)rise1[t * nu + u]; h[1] = (_Float16)q[0]; h[2] = (_Float16)q[1]; h[3] = (_Float16)clampf(q[6], 0, 1);
      uint8_t *nn = N + ((size_t)t * nu * nv + v * nu + u) * 4; nn[0] = (uint8_t)lroundf(127.5f + 127.5f * X / L); nn[1] = (uint8_t)lroundf(127.5f + 127.5f * Y / L); nn[2] = (uint8_t)lroundf(127.5f + 127.5f * Z / L); nn[3] = (uint8_t)lroundf(255 * clampf(q[5], 0, 1));
    }
    fwrite(H, 8, (size_t)nu * nv, o); free(H); free(F);
  }
  fwrite(N, 4, (size_t)keep * nu * nv, o); fclose(o);
  if (into) { // over its last moments it becomes the first frame of the shape that goes on from it
    char t_[1024], text[2048] = {0}; snprintf(t_, 1024, "%s.json", into); FILE *j = fopen(t_, "r"); if (!j) return 1; if (!fread(text, 1, 2047, j)) return 1; fclose(j);
    const float r2 = (float)atof(strstr(text, "\"reach\":") + 8) / REACH, h2 = (float)atof(strstr(text, "\"rise\":") + 7) / rise; const int n2 = atoi(strstr(text, "\"frames\":") + 9); const size_t row = (size_t)nu * nv;
    _Float16 *to = malloc(row * 8), *mine = malloc(row * 8); uint8_t *lit = malloc(row * 4);
    snprintf(t_, 1024, "%s.bin", into); j = fopen(t_, "rb"); if (!j || fread(to, 8, row, j) != row) return 1; fseek(j, (long)(n2 * row * 8), SEEK_SET); if (fread(lit, 4, row, j) != row) return 1; fclose(j);
    o = fopen(name, "r+b"); const int first = keep - 1 - (int)lroundf(JOIN * fps);
    for (int t = first + 1; t < keep; t++) {
      const float w = smooth(first, keep - 1, t); fseek(o, (long)(t * row * 8), SEEK_SET); if (fread(mine, 8, row, o) != row) return 1;
      for (size_t q = 0; q < row; q++) {
        const float by[4] = {r2, r2, h2, 1}; for (int c = 0; c < 4; c++) mine[q * 4 + c] = (_Float16)((float)mine[q * 4 + c] * (1 - w) + (float)to[q * 4 + c] * by[c] * w);
        uint8_t *nn = N + ((size_t)t * row + q) * 4; float g[3], l = 0; for (int c = 0; c < 3; c++) { g[c] = (nn[c] - 127.5f) * (1 - w) + (lit[q * 4 + c] - 127.5f) * w; l += g[c] * g[c]; } l = sqrtf(l) + 1e-6f;
        for (int c = 0; c < 3; c++) nn[c] = (uint8_t)lroundf(127.5f + 127.5f * g[c] / l); nn[3] = (uint8_t)lroundf(nn[3] * (1 - w) + lit[q * 4 + 3] * w);
      }
      fseek(o, (long)(t * row * 8), SEEK_SET); fwrite(mine, 8, row, o);
    }
    fseek(o, (long)(keep * row * 8), SEEK_SET); fwrite(N, 4, keep * row, o); fclose(o);
  }
  if (once) { snprintf(name, 1024, "%s.csv", getenv("SAID") ? getenv("SAID") : argv[2]); if (getenv("SAID")) { o = fopen(name, "w"); fprintf(o, "seconds after the landing,outline mean top m,outline highest m,highest hundredth of the white water m,toe ahead of the crest m,white water over still water m3 a metre,share outside the outline\n"); for (int t = 0; t < keep; t++) fprintf(o, "%.3f,%.2f,%.2f,%.2f,%.2f,%.3f,%.3f\n", t / fps - landed, said[t * 6], said[t * 6 + 1], said[t * 6 + 2], said[t * 6 + 3], said[t * 6 + 4], said[t * 6 + 5]); fclose(o); } }
  snprintf(name, 1024, "%s.json", argv[2]); o = fopen(name, "w"); const char *base = strrchr(argv[2], '/');
  char more[600] = ""; const double strength = power / (1025 * pow(9.81, 1.5) * pow(bore, 2.5));
  if (has) { int l = snprintf(more, 600, "  \"play\": \"%s\", \"power\": %.0f, \"strength\": %.3f, \"still\": %g, \"bore\": %.3f", once ? "once" : "loop", power, strength, deep, bore);
    if (once) { const char *then = into ? strrchr(into, '/') : NULL; l += snprintf(more + l, 600 - l, ", \"landing\": %.3f, \"then\": \"%s\", \"thenFrame\": 0", landed, then ? then + 1 : into ? into : ""); } snprintf(more + l, 600 - l, ",\n"); }
  fprintf(o, "{\n  \"name\": \"%s\",\n  \"source\": \"docs/research/foam-engine/slice: tank.c, outline.c\",\n  \"columns\": %d, \"around\": %d, \"frames\": %d, \"rate\": %g,\n  \"wide\": %g, \"reach\": %g, \"rise\": %.4f, \"pace\": %g, \"runPerFrame\": %.4f,\n%s  \"texels\": \"x: column + around * columns; y: frame. RGBA16F where the column comes up out of its wake, ahead (0 the crest, 1 the toe), above the face in rises, thin; then RGBA8 normal, open\"\n}\n", base ? base + 1 : argv[2], nu, nv, keep, fps, wide, REACH, rise, pace, pace / fps, more);
  fclose(o); printf("%d x %d points, %d frames, %.2f MB\n", nu, nv, keep, keep * nu * nv * 12 / 1e6); return 0;
}
