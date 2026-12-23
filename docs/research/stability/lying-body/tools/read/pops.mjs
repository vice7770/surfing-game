// pops.mjs <today's run> <new body's run> <out.json>: moments of standing up for the probe's `t1` to `t4`, by wave and start, s after being placed.
// A start whose two bodies pop 0.03 s or more apart is moved by that time, the others by 0.13 s (the middle of the late ones), so that each start is tried both ways.
//   t1 today's moment (for the new body) | t2 the new one's moment, or 0.13 s later (for today's body) | t3 as far the other way (for today's body) | t4 the new one's moment moved on once more (for the new body)
import { readFileSync, writeFileSync } from 'node:fs';
const [today, own, out] = process.argv.slice(2);
const pops = (run, ending) => new Map(JSON.parse(readFileSync(`${run}.json`, 'utf8')).segments.filter((s) => s.popAt != null && ending.test(s.name)).map((s) => [`${s.wave}|${s.name.replace(/b$/, '')}`, s.popAt]));
const a = pops(today, /^none(12|24)?$/), b = pops(own, /^none(12|24)?b$/), t = { t1: {}, t2: {}, t3: {}, t4: {}, apart: {} };
for (const [k, then] of a) {
  const now = b.get(k); if (now === undefined) continue;
  const apart = Math.abs(now - then) >= 0.03, by = apart ? now - then : 0.13;
  t.apart[k] = apart ? now - then : 0; t.t1[k] = then; t.t2[k] = then + by; t.t3[k] = then - by; t.t4[k] = now + by;
}
writeFileSync(out, JSON.stringify(t, null, 1));
