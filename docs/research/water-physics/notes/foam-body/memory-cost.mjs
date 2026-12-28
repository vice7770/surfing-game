// A stand-in for the proposed main-thread foam memory: two floats per render node, semi-Lagrangian back-trace with
// bilinear reads, source and sink, packed to two bytes. Synthetic fields; the advisor's own loop, not the game's code.
const nx = 301, nz = 361, n = nx * nz;
const cover = new Float32Array(n), air = new Float32Array(n), flow = new Float32Array(2 * n);
for (let r = 0; r < nz; r += 1) for (let c = 0; c < nx; c += 1) {
  const i = r * nx + c; const band = r > 150 && r < 300;           // foam inside the break line: ~41 % of the rows
  cover[i] = band ? 0.5 + 0.5 * Math.sin(c * 0.13 + r * 0.07) : 0;
  air[i] = band && (r % 60) < 8 ? 0.2 : 0;
  flow[2 * i] = 0.3 * Math.sin(r * 0.05); flow[2 * i + 1] = 1.5 + Math.cos(c * 0.03);
}
let thick = new Float32Array(n), age = new Float32Array(n), thick2 = new Float32Array(n), age2 = new Float32Array(n);
const bytes = new Uint8Array(2 * n);
function step(dt) {
  const keepBurst = Math.exp(-dt / 3);
  for (let r = 1; r < nz - 1; r += 1) for (let c = 1; c < nx - 1; c += 1) {
    const i = r * nx + c;
    if (cover[i] <= 0 && air[i] <= 0) { thick2[i] = 0; age2[i] = 0; bytes[2 * i] = 0; bytes[2 * i + 1] = 0; continue; }
    let x = c - flow[2 * i] * dt, z = r - flow[2 * i + 1] * dt;
    x = x < 0 ? 0 : x > nx - 1.001 ? nx - 1.001 : x; z = z < 0 ? 0 : z > nz - 1.001 ? nz - 1.001 : z;
    const c0 = x | 0, r0 = z | 0, tx = x - c0, tz = z - r0, j = r0 * nx + c0;
    const w00 = (1 - tx) * (1 - tz), w10 = tx * (1 - tz), w01 = (1 - tx) * tz, w11 = tx * tz;
    const d = w00 * thick[j] + w10 * thick[j + 1] + w01 * thick[j + nx] + w11 * thick[j + nx + 1];
    const a = w00 * age[j] + w10 * age[j + 1] + w01 * age[j + nx] + w11 * age[j + nx + 1];
    const feed = 0.5 * air[i] * 0.25 / 0.85 * dt;
    const next = d * keepBurst + feed;
    thick2[i] = next; age2[i] = next > 1e-6 ? (a + dt) * (d * keepBurst) / next : 0;
    bytes[2 * i] = Math.min(255, 255 * (1 - Math.exp(-next / 0.02))) | 0;
    bytes[2 * i + 1] = Math.min(255, 255 * age2[i] / (age2[i] + 6)) | 0;
  }
  [thick, thick2] = [thick2, thick]; [age, age2] = [age2, age];
}
for (let k = 0; k < 30; k += 1) step(0.1);                           // warm the JIT
const times = [];
for (let k = 0; k < 60; k += 1) { const t0 = performance.now(); step(0.1); times.push(performance.now() - t0); }
times.sort((a, b) => a - b);
console.log(`nodes ${n}; per update: p50 ${times[30].toFixed(3)} ms, p95 ${times[57].toFixed(3)} ms; at 10 updates a second of sea time: ${(times[30] * 10 / 60).toFixed(3)} ms a frame on average at 60 fps`);
