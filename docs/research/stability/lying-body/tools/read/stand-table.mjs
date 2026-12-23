// stand-table.mjs <run ...>: how the surfer arrives at the stand, wave by wave, each start with today's body beside the same start with the new one (`none12` and `none12b`, or END=p ...).
// Heading = the body's middle against the feet's middle plus its speed over sqrt(g / height), against the push it feels; cm. Height over the deck, m; up = its speed up from the deck, m/s; board, m/s; nose, deg.
// WAVES=1 prints every pair. ONLY=<regex> picks the starts.
import { load, q } from './lib.mjs';
const END = process.env.END ?? 'b'; const ONLY = new RegExp(process.env.ONLY ?? '.'); const G = 9.81;
const all = new Map();
for (const p of process.argv.slice(2)) { const run = p.split('/').at(-1); for (const s of load(p).segs) { if (!/^(none|crouch|compress)/.test(s.name) || !s.n) continue; const key = `${run}|${s.wave}|${s.name}`; if (!all.has(key)) all.set(key, read(s, run)); } }
function read(s, run) {
  const c = (n) => s.c(n), t = c('t'); const r = { run, wave: s.wave, name: s.name, pop: s.popAt != null, stand: s.standAt != null, fell: s.fellAt, lasted: null };
  if (!r.stand) return r;
  const i = t.findIndex((x) => x >= s.standAt - 1e-6);
  if (i < 4) return r;
  r.lasted = (s.fellAt ?? t[s.n - 1]) - s.standAt; r.down = s.fellAt != null; r.took = s.standAt - s.popAt;
  const turn = (k, v) => { const [x, y, z, w] = ['x', 'y', 'z', 'w'].map((a) => c(`bq.${a}`)[k]); const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
  const base = (k) => { const a = turn(k, [0, 0.04, -0.3]); const w = ['x', 'y', 'z'].map((n) => c(`bw.${n}`)[k]); const b = ['x', 'y', 'z'].map((n) => c(`bv.${n}`)[k]); return { at: a.map((v, m) => v + c(`bp.${'xyz'[m]}`)[k]), go: [b[0] + w[1] * a[2] - w[2] * a[1], b[1] + w[2] * a[0] - w[0] * a[2], b[2] + w[0] * a[1] - w[1] * a[0]] }; };
  // The push the body feels: gravity and the feet's own acceleration, over the 0.2 s around the stand (at the very tick today's board is jolted).
  const now = base(i), from = Math.max(0, i - 6), to = Math.min(s.n - 1, i + 6), old = base(from).go, next = base(to).go; const felt = now.go.map((_, m) => (next[m] - old[m]) / ((to - from) / 60) + (m === 1 ? G : 0));
  const f = turn(i, [0, 0, 1]), n = Math.hypot(f[0], f[2]); const ahead = [f[0] / n, 0, f[2] / n], left = [f[2] / n, 0, -f[0] / n];
  const arm = now.at.map((v, m) => c(`rp.${'xyz'[m]}`)[i] - v), speed = now.go.map((v, m) => c(`rv.${'xyz'[m]}`)[i] - v); const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const w = Math.sqrt(Math.max(0.1, arm[1]) / G), lean = arm[1] / Math.max(3, felt[1]);
  r.side = 100 * (dot(arm, left) + w * dot(speed, left) - lean * dot(felt, left)); r.along = 100 * (dot(arm, ahead) + w * dot(speed, ahead) - lean * dot(felt, ahead));
  r.high = arm[1]; r.up = speed[1]; r.board = Math.hypot(now.go[0], now.go[2]); r.nose = Math.asin(f[1]) * 57.3; r.spin = Math.abs(dot(['x', 'y', 'z'].map((a) => c(`bw.${a}`)[i]), f)); r.left = Math.abs(Math.asin(turn(i, [1, 0, 0])[1])) * 57.3;
  return r;
}
const f = (x, d = 1) => (x == null || !Number.isFinite(x) ? '-' : x.toFixed(d));
const line = (r) => (r.stand ? `side ${f(r.side)} along ${f(r.along)} high ${f(r.high, 2)} up ${f(r.up, 2)} board ${f(r.board)} nose ${f(r.nose, 0)} roll ${f(r.left, 0)} at ${f(r.took, 2)} s, ${f(r.lasted)} s${r.down ? ' fell' : ''}` : r.pop ? (r.fell != null ? 'fell getting up' : 'lay again') : 'no pop');
const groups = {};
for (const r of all.values()) { if (!r.name.endsWith(END) || !ONLY.test(r.name)) continue; const start = r.name.slice(0, -END.length); const today = all.get(`${r.run}|${r.wave}|${start}`); if (!today) continue; if (process.env.WAVES && (today.pop || r.pop)) console.log(`${r.run} wave ${r.wave} ${start}\n   today ${line(today)}\n   new   ${line(r)}`); (groups[process.env.EACH ? start : /[LR]$/.test(start) ? 'stick over' : 'stick in the middle'] ??= []).push([today, r]); }
for (const [name, e] of Object.entries(groups)) {
  console.log(`== ${name}: ${e.length} starts`);
  for (const k of [0, 1]) { const r = e.map((x) => x[k]), up = r.filter((x) => x.stand), m = (g, p = 0.5) => q(up.map(g), p); console.log(`  ${k ? 'new  ' : 'today'} pops ${r.filter((x) => x.pop).length} stands ${up.length} fell getting up ${r.filter((x) => x.pop && !x.stand && x.fell != null).length}, down before 1 s ${up.filter((x) => x.down && x.lasted < 1).length}, before 2 s ${up.filter((x) => x.down && x.lasted < 2).length}, up to the end ${up.filter((x) => !x.down).length} | middle, 9 in 10: side ${f(m((x) => Math.abs(x.side)))} ${f(m((x) => Math.abs(x.side), 0.9))} cm, along ${f(m((x) => x.along))} (${f(m((x) => x.along, 0.1))} to ${f(m((x) => x.along, 0.9))}), high ${f(m((x) => x.high), 2)} m, up ${f(m((x) => x.up), 2)} (${f(m((x) => Math.abs(x.up), 0.9), 2)}), board ${f(m((x) => x.board))} m/s, nose ${f(m((x) => x.nose), 0)}, at ${f(m((x) => x.took), 2)} s`); }
  const both = e.filter(([a, b]) => a.stand && b.stand); console.log(`  both stood ${both.length}: only today ${e.filter(([a, b]) => a.stand && !b.stand).length}, only new ${e.filter(([a, b]) => !a.stand && b.stand).length}; down before 2 s only today ${both.filter(([a, b]) => a.down && a.lasted < 2 && !(b.down && b.lasted < 2)).length}, only new ${both.filter(([a, b]) => b.down && b.lasted < 2 && !(a.down && a.lasted < 2)).length}; board at the stand new less today ${f(q(both.map(([a, b]) => b.board - a.board), 0.5), 2)} m/s`);
}
