// From the simulated slice (tank.c) to the head's asset: one mesh, always joined the same way, laid on the foam's outer face
// in every frame, and its motion as two textures (docs/research/foam-engine/README.md, "The asset").
//
//   cc -O3 -ffast-math fit.c -o fit && ./fit <tank.bin> <out, no extension> [name=value ...]
//
// The face is found by rays from a line that runs inside the head: straight up behind the head's middle, then fanning round
// its front and under it. A ray takes the outermost water it meets, so a sheet that has curled over is kept with the hollow
// under its edge, and the hollow behind the sheet is closed over: `lost` says how much of it.
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static float LOOP = 3, OVER = 0.6f;                 // the loop and its overlap, s
static float REACH = 3.4f, REAR = 0.22f;            // the crest is REACH m behind the toe (share 0); the mesh starts REAR of it further back
static float MIDDLE = 0.95f, LIFT = 0.42f;          // the fan's middle: m behind the toe, and up by this share of the rise
static float FOOT = 0.22f;                          // water lower than this share of the rise, ahead of the toe, is not foam yet
static float AIR = 0.45f;                           // the tank holds no bubbles: the head's front swells by this share of its height
static float NU = 72, UPRIGHT = 18, FAN = 38;
static struct { const char *name; float *v; } OPT[] = {{"loop", &LOOP}, {"over", &OVER}, {"reach", &REACH}, {"middle", &MIDDLE}, {"lift", &LIFT}, {"foot", &FOOT}, {"nu", &NU}, {"air", &AIR}};

static int nx, ny, nz, nc, frames; static float dx, fps, pace, deep, behind;
static float *a, *b;
#define AT(i, j, k) ((size_t)(k) * ny * nx + (size_t)(j) * nx + (i))
static float clampf(float v, float l, float h) { return v < l ? l : v > h ? h : v; }
static float smooth(float l, float h, float v) { v = clampf((v - l) / (h - l), 0, 1); return v * v * (3 - 2 * v); }
static void blur(void) {
  for (int ax = 0; ax < 3; ax++) {
    for (int k = 0; k < nz; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) {
      size_t c = AT(i, j, k), l, r;
      if (ax == 0) { l = AT(i ? i - 1 : nx - 1, j, k); r = AT(i + 1 < nx ? i + 1 : 0, j, k); }
      else if (ax == 1) { l = j ? c - nx : c; r = j + 1 < ny ? c + nx : c; }
      else { l = k ? c - nx * ny : c; r = k + 1 < nz ? c + nx * ny : c; }
      b[c] = .25f * a[l] + .5f * a[c] + .25f * a[r];
    }
    float *t = a; a = b; b = t;
  }
}
// The share of water at a point, m.
static float share(float x, float y, float z) {
  float gx = x / dx - .5f, gy = clampf(y / dx - .5f, 0, ny - 1.001f), gz = clampf(z / dx - .5f, 0, nz - 1.001f);
  int i = (int)floorf(gx), j = (int)gy, k = (int)gz; float s = gx - i, t = gy - j, r = gz - k; i = ((i % nx) + nx) % nx; int i1 = i + 1 == nx ? 0 : i + 1;
  float q[4]; for (int n = 0; n < 4; n++) { int jj = j + (n & 1), kk = k + (n >> 1); q[n] = a[AT(i, jj, kk)] * (1 - s) + a[AT(i1, jj, kk)] * s; }
  return (q[0] * (1 - t) + q[1] * t) * (1 - r) + (q[2] * (1 - t) + q[3] * t) * r;
}

int main(int argc, char **argv) {
  if (argc < 3) return 1;
  for (int q = 3; q < argc; q++) for (size_t o = 0; o < sizeof OPT / sizeof *OPT; o++) { size_t l = strlen(OPT[o].name); if (!strncmp(argv[q], OPT[o].name, l) && argv[q][l] == '=') *OPT[o].v = (float)atof(argv[q] + l + 1); }
  FILE *f = fopen(argv[1], "rb"); if (!f) return 1; int32_t mi[16]; if (fread(mi, 4, 16, f) != 16) return 1; float *m = (float *)mi;
  nx = mi[1]; ny = mi[2]; nz = mi[3]; frames = mi[4]; dx = m[5]; fps = m[6]; pace = m[7]; deep = m[8]; behind = m[9]; nc = nx * ny * nz;
  a = malloc(nc * 4ul); b = malloc(nc * 4ul); uint8_t *bytes = malloc(nc), *main_ = malloc(nc); int *stack = malloc(nc * 4ul);
  const int nu = (int)NU, up = (int)UPRIGHT, fan = (int)FAN, nv = up + fan, keep = (int)lroundf(LOOP * fps), over = (int)lroundf(OVER * fps), use = keep + over;
  if (use > frames) { fprintf(stderr, "the tank holds %d frames, the loop needs %d\n", frames, use); return 1; }
  const float rise = behind - deep, wide = nx * dx, low = deep + FOOT * rise;
  // Per frame and column: the toe; per frame, column and ray: place (z, y), normal (3), open, thin.
  float *toe = malloc(use * nu * 4ul), *raw = malloc(use * nu * 4ul), *rays = malloc(nu * nv * 4ul), *P = malloc((size_t)use * nu * nv * 7 * 4);
  double lostArea = 0, allArea = 0, hang = 0; long hangs = 0;
  for (int pass = 0; pass < 2; pass++) {
    fseek(f, 64, SEEK_SET);
    for (int t = 0; t < use; t++) {
      if (fread(bytes, 1, nc, f) != (size_t)nc) return 1;
      for (int c = 0; c < nc; c++) a[c] = clampf(bytes[c] / 128.f, 0, 1);
      blur();
      // Only the water joined to the bed: drops are the spray's.
      int n = 0; memset(main_, 0, nc);
      for (int k = 0; k < nz; k++) for (int i = 0; i < nx; i++) { size_t c = AT(i, 1, k); if (a[c] > .5f) { main_[c] = 1; stack[n++] = (int)c; } }
      while (n) {
        int c = stack[--n], i = c % nx, j = c / nx % ny, k = c / (nx * ny);
        const int nb[6] = {(int)AT(i ? i - 1 : nx - 1, j, k), (int)AT(i + 1 < nx ? i + 1 : 0, j, k), j ? c - nx : c, j + 1 < ny ? c + nx : c, k ? c - nx * ny : c, k + 1 < nz ? c + nx * ny : c};
        for (int q = 0; q < 6; q++) if (!main_[nb[q]] && a[nb[q]] > .5f) { main_[nb[q]] = 1; stack[n++] = nb[q]; }
      }
      for (int c = 0; c < nc; c++) if (!main_[c] && a[c] > .45f) a[c] = .45f;
      if (pass == 0) {
        for (int u = 0; u < nu; u++) { float x = (u + .5f) * wide / nu, z = nz * dx - .3f; while (z > 0 && share(x, low, z) < .5f) z -= dx * .5f; raw[t * nu + u] = z; }
        continue;
      }
      for (int turn = 0; turn < 2; turn++) for (int u = 0; u < nu; u++) {
        const float x = (u + .5f) * wide / nu, at = toe[t * nu + u], cz = at - MIDDLE, cy = deep + LIFT * rise, far = at - REACH * (1 + REAR), here = raw[t * nu + u];
        for (int v = 0; v < nv; v++) {
          float *o = P + ((size_t)t * nu * nv + u * nv + v) * 7, oz, oy, dz, dy, most, least = .05f;
          if (turn == 1) { // each ray by the middle of its nine neighbours: a lone spike is a drop, not the head
            float q[9]; int c = 0; for (int e = -1; e <= 1; e++) for (int g = -1; g <= 1; g++) { const int vv = v + g < 0 ? 0 : v + g >= nv ? nv - 1 : v + g; q[c++] = rays[((u + e + nu) % nu) * nv + ((v < up) == (vv < up) ? vv : v)]; }
            for (int e = 0; e < 5; e++) for (int g = e + 1; g < 9; g++) if (q[g] < q[e]) { const float w = q[e]; q[e] = q[g]; q[g] = w; } o[0] = q[4];
          }
          if (v < up) { oz = far + (cz - far) * v / up; oy = deep + .02f; dz = 0; dy = 1; most = ny * dx - oy - .05f; }
          else {
            const float th = 1.5707963f - (float)(v - up) / (fan - 1) * 2.85f; // 90 degrees to 73 under the level
            oz = cz; oy = cy; dz = cosf(th); dy = sinf(th); most = 2.4f; least = .12f;
            if (dy < 0) most = fminf(most, (cy - (deep - .12f)) / -dy); if (dy > 0) most = fminf(most, (ny * dx - oy - .05f) / dy);
          }
          float r = most;
          if (turn == 1) r = fminf(most, o[0]);
          else for (; r > least; r -= dx * .4f) { if (dy < .5f && oz + dz * r > here + .35f) continue; const float y = oy + dy * r, z = oz + dz * r; if (z > here && y < low) continue; if (share(x, y, z) >= .5f) break; }
          r = fmaxf(r, least); float z = oz + dz * r, y = oy + dy * r;
          if (turn == 0) { rays[u * nv + v] = r; continue; }
          const float e = dx * 1.2f;
          float gx = share(x - e, y, z) - share(x + e, y, z), gy = share(x, y - e, z) - share(x, y + e, z), gz = share(x, y, z - e) - share(x, y, z + e), gl = sqrtf(gx * gx + gy * gy + gz * gz) + 1e-5f;
          gx /= gl; gy /= gl; gz /= gl;
          // How open to the sky it lies: 12 directions round the ray and the sky, the water met at three distances.
          float met = 0, tot = 0;
          for (int q = 0; q < 14; q++) {
            float h = 1 - (q + .5f) / 14 * 1.15f, s = sqrtf(fmaxf(0, 1 - h * h)), g = q * 2.399963f, vx = s * cosf(g), vy = h, vz = s * sinf(g);
            float side = vx * gx + vy * gy + vz * gz; if (side < .05f) continue; tot += side;
            float hit = 0; for (int d = 0; d < 4; d++) { const float w = .1f + .14f * d * d * .55f + .06f * d; if (share(x + gx * .04f + vx * w, y + gy * .04f + vy * w, z + gz * .04f + vz * w) > .5f) { hit = 1 - .2f * d; break; } } met += side * hit;
          }
          // How thin the water is there, inward.
          float in = 0; for (; in < .5f; in += dx * .5f) if (share(x - gx * in, y - gy * in, z - gz * in) < .5f && in > dx) break;
          o[0] = z; o[1] = y; o[2] = gx; o[3] = gy; o[4] = gz; o[5] = tot > 0 ? 1 - met / tot : 0; o[6] = in / .5f;
        }
        if (turn == 0) continue;
        // What the rays close over: air that has water over it, against what the mesh keeps open under its edge.
        const float *q0 = P + ((size_t)t * nu * nv + u * nv) * 7; float tip = -1, back = 1e9f;
        for (int v = up; v < nv; v++) { if (q0[v * 7] > tip) { tip = q0[v * 7]; back = tip; } else if (q0[v * 7 + 1] > low) back = fminf(back, q0[v * 7]); }
        if (tip - back > .1f) { hang += tip - back; hangs++; }
        for (float z = cz; z < tip; z += dx) { int over_ = 0; for (float y = ny * dx - .1f; y > low; y -= dx) { const int in = share(x, y, z) > .5f; if (in) over_ = 1; else if (over_) { allArea += dx * dx; const float ez = z - cz, ey = y - cy, th = atan2f(ey, ez); int v = up + (int)lroundf((1.5707963f - th) / 2.85f * (fan - 1)); if (v >= up && v < nv) { const float *w = q0 + v * 7; if (hypotf(w[0] - cz, w[1] - cy) > hypotf(ez, ey)) lostArea += dx * dx; } } } }
      }
    }
    if (pass == 0) { // The toe, smoothed along the crest (0.6 m) and in time (0.25 s): the fan's middle rides with it.
      for (int t = 0; t < use; t++) for (int u = 0; u < nu; u++) { double s = 0, w = 0; for (int q = -12; q <= 12; q++) { int tt = t + q; if (tt < 0 || tt >= use) continue; for (int p = -10; p <= 10; p++) { double g = exp(-q * q / 50. - p * p / 30.); s += g * raw[tt * nu + ((u + p) % nu + nu) % nu]; w += g; } } toe[t * nu + u] = (float)(s / w); }
    }
  }
  double mean = 0, var = 0; for (int q = 0; q < use * nu; q++) mean += toe[q]; mean /= use * nu; for (int q = 0; q < use * nu; q++) var += (toe[q] - mean) * (toe[q] - mean); var = sqrt(var / use / nu);
  // The toe's slow wander over the whole tank is the tank's own; the surges about it are the head's.
  double *when = calloc(use, 8); for (int t = 0; t < use; t++) { for (int u = 0; u < nu; u++) when[t] += toe[t * nu + u] / nu; }
  printf("rise %.2f m, toe at %.2f m, wandering %.2f m; hollow under water %.4f m2 a slice, closed over %.0f %%; an overhang on %.0f %% of slices, %.2f m deep\n", rise, mean, var, allArea / use / nu, 100 * lostArea / fmax(1e-9, allArea), 100. * hangs / use / nu, hang / fmax(1, hangs));
  for (int t = 0; t < use; t++) for (int q = 0; q < nu * nv; q++) P[((size_t)t * nu * nv + q) * 7] -= (float)when[t];
  // A little smoothing along the crest and in time, then the loop: its last part passes into the frames before its start.
  // Two unlike shapes averaged lose their folds, so what each has over the mean is kept at full strength.
  float *S = malloc((size_t)use * nu * nv * 7 * 4), *M = calloc((size_t)nv * 7, 4);
  for (int t = 0; t < use; t++) for (int u = 0; u < nu; u++) for (int q = 0; q < nv * 7; q++) {
    float s = 0, w = 0; for (int e = -1; e <= 1; e++) for (int g = -1; g <= 1; g++) { int tt = t + e; if (tt < 0 || tt >= use) continue; float k = (e ? .18f : 1) * (g ? .3f : 1); s += k * P[((size_t)tt * nu * nv + ((u + g + nu) % nu) * nv) * 7 + q]; w += k; }
    S[((size_t)t * nu * nv + u * nv) * 7 + q] = s / w; M[q] += s / w / use / nu;
  }
  char name[1024]; snprintf(name, 1024, "%s.bin", argv[2]); FILE *o = fopen(name, "wb");
  uint8_t *N = malloc((size_t)keep * nu * nv * 4); double thick = 0;
  for (int t = 0; t < keep; t++) {
    float *F = malloc((size_t)nu * nv * 7 * 4);
    for (int u = 0; u < nu; u++) for (int q = 0; q < nv * 7; q++) {
      float s = S[((size_t)(t + over) * nu * nv + u * nv) * 7 + q];
      const int late = t - (keep - over); if (late >= 0) { const float w = smooth(0, 1, (late + 1.f) / (over + 1)), c = S[((size_t)late * nu * nv + u * nv) * 7 + q], l = sqrtf(w * w + (1 - w) * (1 - w)); s = M[q] + ((1 - w) * (s - M[q]) + w * (c - M[q])) / l; }
      F[(u * nv) * 7 + q] = s;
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
      const float mx = -(ay * bz - az * by), my = ax * bz, mz = -ax * by, ml = sqrtf(mx * mx + my * my + mz * mz) + 1e-9f, gl = sqrtf(q[2] * q[2] + q[3] * q[3] + q[4] * q[4]) + 1e-5f;
      const float X = .75f * mx / ml + .25f * q[2] / gl, Y = .75f * my / ml + .25f * q[3] / gl, Z = .75f * mz / ml + .25f * q[4] / gl, L = sqrtf(X * X + Y * Y + Z * Z) + 1e-9f;
      _Float16 *h = H + (v * nu + u) * 4; h[0] = 0; h[1] = (_Float16)q[0]; h[2] = (_Float16)q[1]; h[3] = (_Float16)clampf(q[6], 0, 1);
      uint8_t *nn = N + ((size_t)t * nu * nv + v * nu + u) * 4; nn[0] = (uint8_t)lroundf(127.5f + 127.5f * X / L); nn[1] = (uint8_t)lroundf(127.5f + 127.5f * Y / L); nn[2] = (uint8_t)lroundf(127.5f + 127.5f * Z / L); nn[3] = (uint8_t)lroundf(255 * clampf(q[5], 0, 1));
      if (v == up) thick += q[1];
    }
    fwrite(H, 8, (size_t)nu * nv, o); free(H); free(F);
  }
  fwrite(N, 4, (size_t)keep * nu * nv, o); fclose(o);
  snprintf(name, 1024, "%s.json", argv[2]); o = fopen(name, "w"); const char *base = strrchr(argv[2], '/');
  fprintf(o, "{\n  \"name\": \"%s\",\n  \"source\": \"docs/research/foam-engine/slice: tank.c, fit.c\",\n  \"columns\": %d, \"around\": %d, \"frames\": %d, \"rate\": %g,\n  \"wide\": %g, \"reach\": %g, \"rise\": %.4f, \"pace\": %g, \"runPerFrame\": %.4f,\n  \"texels\": \"x: column + around * columns; y: frame. RGBA16F along, ahead (0 the crest, 1 the toe), above the face in rises, thin; then RGBA8 normal, open\"\n}\n", base ? base + 1 : argv[2], nu, nv, keep, fps, wide, REACH, rise, pace, pace / fps);
  fclose(o); printf("%d x %d points, %d frames, %.2f MB, mean lift over the middle %.2f of the rise\n", nu, nv, keep, keep * nu * nv * 12 / 1e6, thick / keep / nu); return 0;
}
