// Today's body only, all six seas: the two script lists read apart.
import { table } from './smooth.mjs'; import { q, max } from './lib.mjs'; import { pathToFileURL } from 'node:url';
const old = (await import('./lib.mjs')).load; const only = /^(none|none12|none24|compress|compress12|idle|turn|out|inlie)$/;
const names = { today: 'none,compress,idle,turn,out,inlie'.split(','), tries: process.env.SCRIPTS.split(',') };
const runs = process.argv.slice(2).map((p) => { const r = old(p), list = p.includes('/today/') ? names.today : names.tries; for (const s of r.segs) { s.name = list[s.seg % list.length]; } r.segs = r.segs.filter((s) => only.test(s.name)); return r; });
const pool = table(runs), f = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '-');
console.log('| what | rides, s | board | pelvis | chest | head: 99th pct (largest) | acc change 95th, m/s2: board pelvis chest head | board turn rates step 95th deg/s: pitch roll yaw |');
for (const [k, p] of pool) if (p.n) console.log(`| ${k} | ${p.segs.size}, ${f(p.n / 60, 0)} | ${['board', 'pelvis', 'chest', 'head'].map((b) => `${f(q(p.v[`${b}.dv`], 0.99))} (${f(max(p.v[`${b}.dv`]))})`).join(' | ')} | ${['board', 'pelvis', 'chest', 'head'].map((b) => f(q(p.v[`${b}.da`], 0.95), 1)).join(' ')} | ${['pitch', 'roll', 'yaw'].map((w) => f(q(p.v[`boardTurn.${w}`], 0.95), 1)).join(' ')} |`);
