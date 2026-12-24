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
static struct { const char *name; float *v; } OPT[] = {{"loop", &LOOP}, {"over", &OVER}, {"reach", &REACH}, {"foot", &FOOT}, {"level", &LEVEL}, {"blur", &BLUR}, {"air", &AIR}, {"stiff", &STIFF}, {"side", &SIDE}, {"turns", &TURNS}, {"nu", &NU}, {"nv", &NV}};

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
  for (int q = 3; q < argc; q++) for (size_t o = 0; o < sizeof OPT / sizeof *OPT; o++) { size_t l = strlen(OPT[o].name); if (!strncmp(argv[q], OPT[o].name, l) && argv[q][l] == '=') *OPT[o].v = (float)atof(argv[q] + l + 1); }
  FILE *f = fopen(argv[1], "rb"); if (!f) return 1; int32_t mi[16]; if (fread(mi, 4, 16, f) != 16) return 1; float *m = (float *)mi;
  nx = mi[1]; ny = mi[2]; nz = mi[3]; frames = mi[4]; dx = m[5]; fps = m[6]; pace = m[7]; deep = m[8]; behind = m[9]; nc = nx * ny * nz;
  const int nu = (int)NU, nv = (int)NV, keep = (int)lroundf(LOOP * fps), over = (int)lroundf(OVER * fps), use = keep + over;
  if (use > frames) { fprintf(stderr, "the tank holds %d frames, the loop needs %d\n", frames, use); return 1; }
  const float rise = behind - deep, wide = nx * dx, low = deep + FOOT * rise, under = deep - .12f, rear = -REACH * (1 + REAR);
  from = rear - .3f; mz = (int)((1.9f - from) / dx); mc = nx * ny * mz;
  float *A = malloc(nc * 4ul), *B = malloc(nc * 4ul), *V = malloc(mc * 4ul); b = malloc((nc > mc ? nc : mc) * 4ul);
  uint8_t *bytes = malloc(nc), *mark = malloc(mc); int *stack = malloc(mc * 4ul);
  // The mean toe of every frame: the slow wander of the whole front is the tank's own, and is taken out.
  float *when = calloc(use, 4), *line = malloc(use * nu * 4ul);
  void (^load)(int, float *) = ^(int t, float *a) { fseek(f, 64 + (long)t * nc, SEEK_SET); if (fread(bytes, 1, nc, f) != (size_t)nc) exit(1); for (int c = 0; c < nc; c++) a[c] = clampf(bytes[c] / 128.f, 0, 1); };
  for (int t = 0; t < use; t++) { load(t, A); blur(A, nz); for (int u = 0; u < nu; u++) { float x = (u + .5f) * wide / nu, z = nz * dx - .3f; while (z > 0 && shareIn(A, nz, 0, x, low, z) < .5f) z -= dx * .5f; line[t * nu + u] = z; when[t] += z / nu; } }
  { float *w = malloc(use * 4ul); for (int t = 0; t < use; t++) { double s = 0, k = 0; for (int q = -8; q <= 8; q++) if (t + q >= 0 && t + q < use) { double g = exp(-q * q / 24.); s += g * when[t + q]; k += g; } w[t] = (float)(s / k); } memcpy(when, w, use * 4ul); free(w); }

  float *P = malloc(nu * nv * 8ul), *Q = malloc(nu * nv * 8ul), *here = malloc(nu * 4ul), *S = malloc((size_t)keep * nu * nv * 7 * 4); // P: (z, y)
  for (int u = 0; u < nu; u++) for (int v = 0; v < nv; v++) { // far outside: back to front along the lid, down, and back under
    const float s = (float)v / (nv - 1) * 9.4f, *p = P + (u * nv + v) * 2; float z, y; if (s < 5.8f) { z = rear + s; y = 2.7f; } else if (s < 8.1f) { z = rear + 5.8f; y = 2.7f - (s - 5.8f); } else { z = rear + 5.8f - (s - 8.1f) * 1.4f; y = under; } ((float *)p)[0] = z; ((float *)p)[1] = y;
  }
  double hang = 0, shut = 0; long hangs = 0, let = 0, crossed = 0;
  for (int pass = 0; pass < 2; pass++) for (int t = 0; t < keep; t++) {
    // The water of this moment; at the loop's end it passes into the moments before its start.
    const int late = t - (keep - over); const float w = late >= 0 ? smooth(0, 1, (late + 1.f) / (over + 1)) : 0;
    load(t + over, A); if (w > 0) load(late, B);
    EACH(q, T) { for (int k = mz * (int)q / T; k < mz * ((int)q + 1) / T; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) {
      const float z = from + (k + .5f) * dx; float s[2] = {0, 0};
      for (int g = 0; g < (w > 0 ? 2 : 1); g++) { const float gz = (z + when[g ? late : t + over]) / dx - .5f; const int k0 = (int)floorf(gz); const float r = gz - k0; const float *a = g ? B : A;
        const int ka = k0 < 0 ? 0 : k0 >= nz ? nz - 1 : k0, kb = k0 + 1 < 0 ? 0 : k0 + 1 >= nz ? nz - 1 : k0 + 1; s[g] = a[AT(i, j, ka)] * (1 - r) + a[AT(i, j, kb)] * r; }
      V[AT(i, j, k)] = s[0] * (1 - w) + s[1] * w;
    } });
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
    const int first = pass == 0 && t == 0, turns = first ? 500 : (int)TURNS;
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
          const float ka = z < -2.1f ? .5f : 1, kc = .5f * (z + p[2 * c]) < -2.1f ? .5f : 1, mz_ = (ka * p[2 * a] + kc * p[2 * c]) / (ka + kc) - z, my = (ka * p[2 * a + 1] + kc * p[2 * c + 1]) / (ka + kc) - y;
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
      const float x = (u + .5f) * wide / nu, z = P[(u * nv + v) * 2], y = P[(u * nv + v) * 2 + 1], e = dx * 1.2f; float *o = S + ((size_t)t * nu * nv + u * nv + v) * 7;
      float gx = shareIn(V, mz, from, x - e, y, z) - shareIn(V, mz, from, x + e, y, z), gy = shareIn(V, mz, from, x, y - e, z) - shareIn(V, mz, from, x, y + e, z), gz = shareIn(V, mz, from, x, y, z - e) - shareIn(V, mz, from, x, y, z + e), gl = sqrtf(gx * gx + gy * gy + gz * gz) + 1e-5f; gx /= gl; gy /= gl; gz /= gl;
      // How open to the sky it lies: directions round it, the water met near and further.
      float met = 0, tot = 0; for (int q = 0; q < 28; q++) {
        float h = 1 - (q + .5f) / 28 * 1.15f, s = sqrtf(fmaxf(0, 1 - h * h)), g = q * 2.399963f, vx = s * cosf(g), vy = h, vz = s * sinf(g), side = vx * gx + vy * gy + vz * gz; if (side < .05f) continue; tot += side;
        float hit = 0; for (int d = 0; d < 6; d++) { const float w_ = .1f + .12f * d + .02f * d * d; if (shareIn(V, mz, from, x + gx * .05f + vx * w_, y + gy * .05f + vy * w_, z + gz * .05f + vz * w_) > LEVEL) { hit = 1 - .11f * d; break; } } met += side * hit;
      }
      float in = 0; for (; in < .5f; in += dx * .5f) if (in > dx && shareIn(V, mz, from, x - gx * in, y - gy * in, z - gz * in) < LEVEL) break;
      o[0] = z; o[1] = y; o[2] = gx; o[3] = gy; o[4] = gz; o[5] = tot > 0 ? 1 - met / tot : 0; o[6] = in / .5f;
    } });
    // What it keeps open under a lip: how far the line comes back under itself ahead of the crest.
    for (int u = 0; u < nu; u++) { const float *p = P + u * nv * 2; float tip = -9, far = 0; for (int v = 0; v < nv - 3; v++) { if (p[2 * v] < -REACH * .7f || p[2 * v + 1] < low) continue; if (p[2 * v] > tip) tip = p[2 * v]; far = fmaxf(far, tip - p[2 * v]); } if (far > .1f) { hang += far; hangs++; } }
  }
  printf("rise %.2f m; an open overhang on %.0f %% of slices, %.2f m deep; %ld closed hollows let go, %ld loops cut; closed air %.4f m2 a slice\n", rise, 100. * hangs / keep / nu, hang / fmax(1, hangs), let, crossed, shut / keep / wide);
  double step = 0, worst = 0; for (int t = 0; t < keep; t++) for (int q = 0; q < nu * nv; q++) { const float *a = S + ((size_t)t * nu * nv + q) * 7, *c = S + ((size_t)((t + 1) % keep) * nu * nv + q) * 7; const double d = hypot(a[0] - c[0], a[1] - c[1]); step += d; if (d > worst) worst = d; }
  double seam = 0; for (int q = 0; q < nu * nv; q++) { const float *a = S + ((size_t)(keep - 1) * nu * nv + q) * 7, *c = S + q * 7; seam += hypot(a[0] - c[0], a[1] - c[1]) / nu / nv; }
  printf("a point moves %.1f cm a frame, at most %.0f cm; over the loop's seam %.1f cm\n", 100 * step / keep / nu / nv, 100 * worst, 100 * seam);
  if (getenv("RAW")) { FILE *g = fopen(getenv("RAW"), "wb"); int h[4] = {keep, nu, nv, over}; fwrite(h, 4, 4, g); fwrite(when, 4, use, g); for (size_t q = 0; q < (size_t)keep * nu * nv; q++) fwrite(S + q * 7, 4, 2, g); fclose(g); }

  // Where the head comes up out of its own wake, a share of the reach: its back is torn and laid out from there.
  float *rise0 = malloc(keep * nu * 4ul), *rise1 = malloc(keep * nu * 4ul);
  for (int t = 0; t < keep; t++) for (int u = 0; u < nu; u++) {
    const float *q = S + ((size_t)t * nu * nv + u * nv) * 7; float up[256], xi[256]; int top = 0;
    for (int v = 0; v < nv; v++) { xi[v] = 1 + q[v * 7] / REACH; const float base = xi[v] < 0 ? 1 : xi[v] > 1 ? 0 : 1 - xi[v] * xi[v], in = smooth(-REAR, .22f, xi[v]); up[v] = ((q[v * 7 + 1] - deep) / rise * (1 + AIR * smooth(.05f, .6f, xi[v])) - base) * in - .06f * (1 - in); if (up[v] > up[top]) top = v; }
    int v = top; while (v > 0 && up[v - 1] > .04f) v--;
    rise0[t * nu + u] = xi[v];
  }
  for (int t = 0; t < keep; t++) for (int u = 0; u < nu; u++) { float g = 0, k = 0; for (int e = -3; e <= 3; e++) for (int d = -3; d <= 3; d++) { const float c = expf(-(e * e + d * d) / 5.f); g += c * rise0[((t + e + keep) % keep) * nu + (u + d + nu) % nu]; k += c; } rise1[t * nu + u] = g / k; }

  char name[1024]; snprintf(name, 1024, "%s.bin", argv[2]); FILE *o = fopen(name, "wb");
  uint8_t *N = malloc((size_t)keep * nu * nv * 4);
  for (int t = 0; t < keep; t++) {
    float *F = malloc((size_t)nu * nv * 7 * 4);
    for (int u = 0; u < nu; u++) for (int q = 0; q < nv * 7; q++) { // a touch of evenness in time
      F[(u * nv) * 7 + q] = .7f * S[((size_t)t * nu * nv + u * nv) * 7 + q] + .15f * (S[((size_t)((t + 1) % keep) * nu * nv + u * nv) * 7 + q] + S[((size_t)((t + keep - 1) % keep) * nu * nv + u * nv) * 7 + q]);
    }
    // In the asset's own terms: ahead in shares of the reach, up over the face in shares of the rise.
    for (int q = 0; q < nu * nv; q++) {
      float *w = F + q * 7; const float xi = 1 + w[0] / REACH, base = xi < 0 ? 1 : xi > 1 ? 0 : 1 - xi * xi, in = smooth(-REAR, .22f, xi), swell = 1 + AIR * smooth(.05f, .6f, xi);
      w[1] = ((w[1] - deep) / rise * swell - base) * in - .06f * (1 - in); w[0] = xi;
      const float gl = sqrtf(w[2] * w[2] + w[3] * w[3] + w[4] * w[4]) + 1e-5f; w[2] /= gl; w[3] /= gl * swell; w[4] /= gl;
      if (xi > 0 && xi < 1) w[4] += w[3] * -2 * xi * rise / REACH; // the face taken away: the game's own water brings its slope back
    }
    _Float16 *H = malloc((size_t)nu * nv * 8);
    for (int v = 0; v < nv; v++) for (int u = 0; u < nu; u++) {
      const float *q = F + (u * nv + v) * 7, *l = F + (((u + nu - 1) % nu) * nv + v) * 7, *r = F + (((u + 1) % nu) * nv + v) * 7, *d = F + (u * nv + (v ? v - 1 : 0)) * 7, *e = F + (u * nv + (v + 1 < nv ? v + 1 : v)) * 7;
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
  snprintf(name, 1024, "%s.json", argv[2]); o = fopen(name, "w"); const char *base = strrchr(argv[2], '/');
  fprintf(o, "{\n  \"name\": \"%s\",\n  \"source\": \"docs/research/foam-engine/slice: tank.c, outline.c\",\n  \"columns\": %d, \"around\": %d, \"frames\": %d, \"rate\": %g,\n  \"wide\": %g, \"reach\": %g, \"rise\": %.4f, \"pace\": %g, \"runPerFrame\": %.4f,\n  \"texels\": \"x: column + around * columns; y: frame. RGBA16F where the column comes up out of its wake, ahead (0 the crest, 1 the toe), above the face in rises, thin; then RGBA8 normal, open\"\n}\n", base ? base + 1 : argv[2], nu, nv, keep, fps, wide, REACH, rise, pace, pace / fps);
  fclose(o); printf("%d x %d points, %d frames, %.2f MB\n", nu, nv, keep, keep * nu * nv * 12 / 1e6); return 0;
}
