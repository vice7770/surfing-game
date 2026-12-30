/**
 * Dev only: how often a riding picture shows the top of a steep face against a low sun. Env: JOB (a file: {out, address, waves: [{name, sea, rides: [file, …], films: {ride file: movie.json}}]}).
 * Steps each kept sea once, without a surfer (nobody pushes the water), and stands the game's own riding cameras where the stored rides had them. Every 0.2 s it takes the drawn water
 * (the snapshot's nodes, the page's cubic between them, the steep wall's map) and counts what of the top 0.6 m of each face is in view, not behind other water and not foam, by its
 * steepness and by its angle from the sun: in the air (the eye's ray against the sun's), and in the water (the light's turn at a particle, both rays bent at the water's own surfaces).
 */
import '../stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { PerspectiveCamera } from 'three';
import { SpectatorCamera } from '../../src/scene/SpectatorCamera';
import { sampleCubicSurface } from '../../src/scene/water/cubicSurface';
import { MOOD_HOURS } from '../../src/scene/water/moodHours';
import { SurfZoneRunner } from '../../src/wave/SurfZoneRunner';
import { SteepMap, SteepStack } from '../../src/wave/steepMap';
import { decodeSurfZoneState } from '../../src/wave/surfZoneState';

const STEP = 1 / 60, RAD = Math.PI / 180, IOR = 1.34, W = 1920, H = 1080;
const job = JSON.parse(readFileSync(process.env.JOB!, 'utf8'));
(globalThis as any).location = { search: readFileSync(job.address, 'utf8').trim() };
type V = [number, number, number];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a: V): V => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const refract = (i: V, n: V, eta: number): V | undefined => { const c = dot(n, i), k = 1 - eta * eta * (1 - c * c); if (k < 0) return undefined; const m = eta * c + Math.sqrt(k); return [eta * i[0] - m * n[0], eta * i[1] - m * n[1], eta * i[2] - m * n[2]]; };
export const sunOf = (elevation: number, azimuth: number): V => [Math.sin(azimuth * RAD) * Math.cos(elevation * RAD), Math.sin(elevation * RAD), -Math.cos(azimuth * RAD) * Math.cos(elevation * RAD)];
const SUNS = { dawn: sunOf(MOOD_HOURS.dawn.sunElevation, MOOD_HOURS.dawn.sunAzimuth), sunset: sunOf(MOOD_HOURS.sunset.sunElevation, MOOD_HOURS.sunset.sunAzimuth) };
const SLOPES = [20, 30, 40, 50, 60], ANGLES = [10, 15, 20, 25, 30, 35, 40, 50, 60, 180];
const DZ = 0.1, TOP = 0.6, HALF = 45, LANE = 0.5;
const began = Date.now(), say = (s: string) => console.log(`${((Date.now() - began) / 1000).toFixed(0)} s: ${s}`);

let kept: { own: string; runner: SurfZoneRunner } | undefined;
for (const wave of job.waves) {
  const rides = wave.rides.map((file: string) => { const r = JSON.parse(readFileSync(file, 'utf8')); const at = new Map<number, number>(); r.rows.forEach((row: number[], i: number) => at.set(Math.round(row[0] / STEP), i)); const g = r.grids?.[60]; delete r.grids; delete r.walls; r.check = g; return { file, r, at, rigs: undefined as any, film: wave.films?.[file] && JSON.parse(readFileSync(wave.films[file], 'utf8')) }; });
  // One sea's waves share its runner: building one costs a minute.
  const config = { ...rides[0].r.config, compute: 'cpu' }, own = JSON.stringify([config.significantHeight, config.seed]);
  if (kept?.own !== own) kept = { own, runner: new SurfZoneRunner(config, { rider: true, stance: 'regular' } as any) };
  const { runner } = kept, sim = runner.simulation as any;
  sim.importState(decodeSurfZoneState(new Uint8Array(Buffer.from(JSON.parse(readFileSync(wave.sea, 'utf8')).sea, 'base64'))));
  const buffers = runner.createBuffers(), grid = runner.grid as any, water = (runner as any).water, tick = () => Math.round(sim.solver.time / STEP);
  const last = Math.max(...rides.map((x: any) => [...x.at.keys()].at(-1)));
  say(`${wave.name}: ${rides.length} rides, from tick ${tick()} to ${last}`);
  while (tick() < last) {
    runner.advance(1, { paddle: false, popUp: false, steer: 0, retry: false } as any);
    const now = tick(), scene = { heightAt: (x: number, z: number) => water.surfaceAt(x, z), bedAt: () => -5 };
    for (const ride of rides) { const g = ride.r.check; if (g && Math.round(g.at[0] / STEP) === now) { let off = 0; for (let k = 0; k < 60; k += 6) for (let i = 0; i < 66; i += 6) off = Math.max(off, Math.abs(water.surfaceAt(g.at[1] + i, g.at[2] + k) - g.h[k * 66 + i] / 100)); say(`${wave.name} ${ride.r.name}: at most ${(100 * off).toFixed(1)} cm from the ride's own water`); } }
    const looks: { ride: any; row: number[]; i: number; views: [string, PerspectiveCamera][] }[] = [];
    for (const ride of rides) {
      const i = ride.at.get(now); if (i === undefined) continue;
      const row = ride.r.rows[i], was = ride.r.rows[Math.max(0, i - 1)], [, phase, x, y, z, qx, qy, qz, qw] = row, ahead = row[21];
      const crest = Number.isFinite(ahead) ? { x, y: scene.heightAt(x, z - ahead), z: z - ahead } : undefined;
      const follow = { position: { x, y, z }, heading: Math.atan2(2 * (qx * qz + qw * qy), 1 - 2 * (qx ** 2 + qy ** 2)), velocity: { x: (x - was[2]) / STEP, y: (y - was[3]) / STEP, z: (z - was[4]) / STEP }, crest };
      ride.rigs ??= Object.fromEntries((['front', 'behind', 'side'] as const).map((view) => { const rig = new SpectatorCamera(); rig.setView(view); rig.resize(W / H); return [view, rig]; }));
      for (const rig of Object.values(ride.rigs) as SpectatorCamera[]) rig.update(scene, runner.focus, STEP, follow as any);
      if (wave.dump ? !wave.dump[ride.r.name]?.includes(i) : i % 12 !== 0 || (phase !== 3 && i % 60 !== 0)) continue;
      const views = Object.entries(ride.rigs).map(([name, rig]) => [name, (rig as SpectatorCamera).camera]) as [string, PerspectiveCamera][];
      const film = ride.film; if (film && i >= film.from && i <= film.to) { const shot = film.views.channel[Math.min(film.views.channel.length - 1, i - film.from)], c = new PerspectiveCamera(shot[6], W / H, 0.1, 3000); c.position.set(shot[0], shot[1], shot[2]); c.lookAt(shot[3], shot[4], shot[5]); views.push(['film', c]); }
      looks.push({ ride, row, i, views });
    }
    if (process.cpuUsage().user / 1e6 > Number(process.env.LIMIT ?? 1500)) { console.log('out of time'); process.exit(3); }
    if (looks.length === 0) continue;
    runner.fill(buffers);
    const surface = buffers.surface, stack = new SteepStack(), map = new SteepMap(sim.steep?.lanes ?? new Float32Array(0)), spot = { z: 0, y: 0 };
    const x0 = Math.min(...looks.map((l) => l.row[2])) - HALF, x1 = Math.max(...looks.map((l) => l.row[2])) + HALF, z0 = Math.min(...looks.map((l) => l.row[4])) - 32, z1 = Math.max(...looks.map((l) => l.row[4])) + 12;
    const nx = Math.round((x1 - x0) / LANE) + 1, nz = Math.round((z1 - z0) / DZ) + 1;
    // The drawn water by lanes: where each point stands, its height, its foam.
    const Z = new Float32Array(nx * nz), Y = new Float32Array(nx * nz), F = new Float32Array(nx * nz), wall = new Uint8Array(nx);
    const foamAt = (x: number, z: number) => { const gx = Math.min(grid.nx - 1.001, Math.max(0, (x - grid.xMin) / grid.spacing)), gz = Math.min(grid.nz - 1.001, Math.max(0, (z - grid.zMin) / grid.spacing)), i = Math.floor(gx), k = Math.floor(gz), a = gx - i, b = gz - k, o = k * grid.nx + i; const f = (n: number) => surface[2 * n + 1]; return (f(o) * (1 - a) + f(o + 1) * a) * (1 - b) + (f(o + grid.nx) * (1 - a) + f(o + grid.nx + 1) * a) * b; };
    for (let i = 0; i < nx; i += 1) {
      const x = x0 + i * LANE; wall[i] = sim.steep && stack.at(map, x) > 0 ? 1 : 0;
      for (let k = 0; k < nz; k += 1) { const z = z0 + k * DZ, o = i * nz + k, h = sampleCubicSurface(surface, grid, x, z).height; F[o] = foamAt(x, z); if (wall[i]) { stack.put(z, h, spot); Z[o] = spot.z; Y[o] = spot.y; } else { Z[o] = z; Y[o] = h; } }
    }
    // `dump` {ride: [steps]}: the drawn lanes of those steps as they are, every metre along shore: x, then z, height and foam by 0.1 m.
    for (const { ride, i: n } of looks) if (wave.dump?.[ride.r.name]?.includes(n)) {
      const lanes = []; for (let i = 0; i < nx; i += Math.round(1 / LANE)) lanes.push({ x: +(x0 + i * LANE).toFixed(2), wall: wall[i], z: Array.from(Z.subarray(i * nz, (i + 1) * nz), (v) => +v.toFixed(3)), y: Array.from(Y.subarray(i * nz, (i + 1) * nz), (v) => +v.toFixed(4)), f: Array.from(F.subarray(i * nz, (i + 1) * nz), (v) => +v.toFixed(2)) });
      writeFileSync(`${job.out}.${ride.r.name}.${n}.lanes.json`, JSON.stringify({ n, rider: ride.r.rows[n].slice(2, 5), front: { p: ride.rigs.front.camera.position.toArray(), q: ride.rigs.front.camera.quaternion.toArray() }, lanes }));
    }
    // A plain height map of the drawn water, for what hides what (0.2 m across shore).
    const HZ = 0.2, hz = Math.round((z1 - z0) / HZ) + 1, high = new Float32Array(nx * hz).fill(-9);
    for (let i = 0; i < nx; i += 1) for (let k = 0; k + 1 < nz; k += 1) { const a = i * nz + k, from = Math.max(0, Math.ceil((Math.min(Z[a], Z[a + 1]) - z0) / HZ)), to = Math.min(hz - 1, Math.floor((Math.max(Z[a], Z[a + 1]) - z0) / HZ)); for (let m = from; m <= to; m += 1) { const d = Z[a + 1] - Z[a], f = Math.abs(d) < 1e-6 ? 0 : (z0 + m * HZ - Z[a]) / d; high[i * hz + m] = Math.max(high[i * hz + m], Y[a] + f * (Y[a + 1] - Y[a])); } }
    const heightAt = (x: number, z: number) => { const u = (x - x0) / LANE, v = (z - z0) / HZ; if (!(u >= 0 && v >= 0 && u < nx - 1 && v < hz - 1)) return -9; const i = Math.floor(u), k = Math.floor(v), a = u - i, b = v - k, o = i * hz + k; return (high[o] * (1 - a) + high[o + hz] * a) * (1 - b) + (high[o + 1] * (1 - a) + high[o + hz + 1] * a) * b; };
    // The tops: from each crest that stands 0.8 m over the water ahead of it, the first 0.6 m down its face.
    const tops: { i: number; crest: number; to: number; drop: number }[] = [];
    for (let i = 1; i + 1 < nx; i += 1) {
      const base = i * nz; let k = 1;
      while (k + 1 < nz) {
        if (!(Y[base + k] >= Y[base + k - 1] && Y[base + k] > Y[base + k + 1])) { k += 1; continue; }
        let low = k; for (let m = k + 1; m < nz && Y[base + m] < Y[base + low] + 0.15; m += 1) if (Y[base + m] < Y[base + low]) low = m;
        const drop = Y[base + k] - Y[base + low]; if (drop > 0.8) { let to = k; while (to < low && Y[base + to] > Y[base + k] - TOP) to += 1; tops.push({ i, crest: k, to, drop }); }
        k = Math.max(k + 1, low);
      }
    }
    for (const { ride, row, i: n, views } of looks) for (const [view, camera] of views) {
      camera.updateMatrixWorld(); camera.updateProjectionMatrix();
      const e = camera.matrixWorldInverse.elements, eye: V = [camera.position.x, camera.position.y, camera.position.z], fy = 1 / Math.tan((camera.fov * RAD) / 2), fx = fy / (W / H), px = (H / 2) * fy;
      const area = Object.fromEntries(Object.keys(SUNS).map((h) => [h, { air: SLOPES.map(() => ANGLES.map(() => 0)), water: SLOPES.map(() => ANGLES.map(() => 0)) }])) as any;
      let steepest = 0; const best: any = {};
      for (const { i, crest, to, drop } of tops) {
        const base = i * nz, x = x0 + i * LANE; if (Math.abs(x - row[2]) > HALF) continue;
        for (let k = crest; k < to; k += 1) {
          const a = base + k, dz = Z[a + 1] - Z[a], dy = Y[a + 1] - Y[a], long = Math.hypot(dz, dy); if (long < 1e-4) continue;
          const p: V = [x, (Y[a] + Y[a + 1]) / 2, (Z[a] + Z[a + 1]) / 2], cx = e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], cy = e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], cz = -(e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]);
          if (!(cz > 0.5) || Math.abs(cx * fx) > cz || Math.abs(cy * fy) > cz) continue;
          if (F[a] > 0.4) continue;
          // Along shore the surface runs as the same water of the next lane does.
          const across: V = [2 * LANE, Y[a + nz] - Y[a - nz], Z[a + nz] - Z[a - nz]], down: V = [0, dy, dz], normal = unit([across[1] * down[2] - across[2] * down[1], across[2] * down[0] - across[0] * down[2], across[0] * down[1] - across[1] * down[0]]); if (normal[1] < 0) { normal[0] *= -1; normal[1] *= -1; normal[2] *= -1; }
          const look = unit([p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]]), facing = -dot(normal, look); if (facing < 0.03) continue;
          const slope = Math.acos(Math.min(1, normal[1])) / RAD; if (slope < SLOPES[0]) continue;
          const far = Math.hypot(p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]); let hidden = false;
          for (let s = 0.5; s < far - 0.6 && !hidden; s += 0.4) if (eye[1] + look[1] * s < heightAt(eye[0] + look[0] * s, eye[2] + look[2] * s) - 0.06) hidden = true;
          if (hidden) continue;
          steepest = Math.max(steepest, slope);
          const size = (long * Math.hypot(1, across[1] / across[0], across[2] / across[0]) * LANE * facing * px * px) / (cz * cz);
          const inside = refract(look, normal, 1 / IOR)!;
          for (const [hour, sun] of Object.entries(SUNS)) {
            const air = Math.acos(Math.max(-1, Math.min(1, dot(look, sun)))) / RAD;
            // Where the way to the sun leaves the wave: the lane's own profile, run along the crest.
            const flat = Math.hypot(sun[0], sun[2]), run = -sun[2]; let back: V | undefined;
            for (let m = k; m > 0; m -= 1) { const o = base + m, dzz = p[2] - Z[o]; if (dzz <= 0.02) continue; if (p[1] + (dzz / run) * sun[1] > Y[o]) { const q = Math.max(1, m - 1), s = Math.max(1e-3, Z[base + q + 2] - Z[base + q - 1]); back = unit([0, 1, -(Y[base + q + 2] - Y[base + q - 1]) / s]); break; } }
            const beam = back && dot(back, sun) > 0 ? refract([-sun[0], -sun[1], -sun[2]], back, 1 / IOR) : undefined;
            const turn = beam ? Math.acos(Math.max(-1, Math.min(1, -dot(beam, inside)))) / RAD : 180;
            void flat;
            for (let s = 0; s < SLOPES.length && slope >= SLOPES[s]; s += 1) for (let g = 0; g < ANGLES.length; g += 1) { if (air < ANGLES[g]) area[hour].air[s][g] += size; if (turn < ANGLES[g]) area[hour].water[s][g] += size; }
            const b = best[hour]; if (slope >= 40 && size > 0.5 && (!b || air < b.air)) best[hour] = { air: +air.toFixed(1), turn: +turn.toFixed(1), slope: +slope.toFixed(1), i, crest, drop: +drop.toFixed(2), under: +(Y[base + crest] - p[1]).toFixed(2), wall: wall[i], at: p.map((v) => +v.toFixed(2)), px: [Math.round((W / 2) * (1 + (cx * fx) / cz)), Math.round((H / 2) * (1 - (cy * fy) / cz))] };
          }
        }
      }
      const r0 = (m: number[][]) => m.map((l) => l.map((v) => Math.round(v)));
      const line: any = { wave: wave.name, ride: ride.r.name ?? ride.file, view, n, phase: row[1], since: +(n * STEP - (ride.r.stand ?? 0)).toFixed(2), steepest: +steepest.toFixed(1), eye: eye.map((v) => +v.toFixed(2)), dawn: { air: r0(area.dawn.air), water: r0(area.dawn.water) }, sunset: { air: r0(area.sunset.air), water: r0(area.sunset.water) }, best: {} };
      for (const hour of Object.keys(best)) { const b = best[hour], base = b.i * nz, prof: number[][] = []; for (let k = Math.max(0, b.crest - 120); k < Math.min(nz, b.crest + 90); k += 1) prof.push([+(Z[base + k] - Z[base + b.crest]).toFixed(3), +(Y[base + k] - Y[base + b.crest]).toFixed(3)]); line.best[hour] = { ...b, i: undefined, crest: undefined, ...(view === 'front' || view === 'film' ? { prof } : {}) }; }
      appendFileSync(job.out, `${JSON.stringify(line)}\n`);
    }
  }
  say(`${wave.name} done`);
}
writeFileSync(`${job.out}.done`, 'done');
