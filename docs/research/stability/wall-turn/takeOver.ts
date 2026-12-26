/**
 * When the body's plan may end and which hands ride on: a found ride with its table, the plan ended so many seconds after its highest nose, from there on the game's own balance with the stick and R2 or L2 as a player has them.
 *   env ADDRESS=<file> [WAVEGZ=<file.wave.gz> | SEA KEEPWAVE SWELL SEED (`exactSea.ts`)] RIDE=<jsonl>[:line] TABLE=<its table> [ENDS=1.0,1.2,… (s after the highest nose)] [HANDS='[[[0, 0.3, "R2"], [0.6, 0, "L2"]], …]' (s after the plan's end, stick: + toward the wave, stance[, trim])] [FOR=4 (s after the highest nose)] [BEST=16] [SHOW=2: these told every 0.2 s] [OUT=<jsonl>] node dist/wall-turn/takeOver.mjs
 * Told: how long they stand by LINE.md's stricter "up", when the game calls a fall, where the board's nose points along the wave (deg, + the way from the white to the green), lean, deck and what the balance has left at 2, 3 and 4 s after the highest nose.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { WATCH, Z, answered, type Answers } from './answers';
import { exactSea } from './exactSea';
import { snapOf, told } from './snap';
import { r, rideOf, standsUntil, wallOf, type Any } from './wholeRide';

type Hand = [number, number, 'R2' | 'L2' | 'tall', number?];
exactSea(); const E = process.env, [file, which] = E.RIDE!.split(':'), lines = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = lines[Number(which ?? lines.length - 1)], o = rideOf(line.spec), w = wallOf(line);
const raw = E.TABLE ? (JSON.parse(readFileSync(E.TABLE, 'utf8')) as Any) : undefined, T = raw && ({ ...raw, S: Float64Array.from(raw.S), K: Float64Array.from(raw.K), n: raw.n ?? Z } as Answers), LONG = Number(E.FOR ?? 4), ends = (E.ENDS ?? '1,1.2,1.4,1.6,1.8,2').split(',').map(Number);
const s0 = snapOf(answered(o, w, T, { soft: true, stay: 1.2 }).rows)!, top = s0.t; console.log(`as found: ${told(s0)} | ${s0.row.slice(0, 11).join(' ')}`); if (E.OUT) writeFileSync(E.OUT, '');
const grid: Hand[][] = E.HANDS ? (JSON.parse(E.HANDS) as Hand[][]) : (['R2', 'L2', 'tall'] as const).flatMap((a) => [-0.3, 0, 0.3, 0.6].map((s) => [[0, s, a]] as Hand[])), all: Any[] = [];
const rideOn = (e: number, hands: Hand[]): ReturnType<typeof answered> => {
  const x = { ...o, hands: { ...o.hands, then: hands.map(([t, ...h]) => [r(top + e + t, 4), ...h]) }, plan: { ...o.plan, till: r(top + e, 4) } } as typeof o; return answered(x, w, T, { soft: true, stay: LONG });
};
for (const e of ends) for (const hands of grid) {
  const g = rideOn(e, hands), last = g.fell ?? g.rows[g.rows.length - 1].t, up = r(Math.min(last, standsUntil(g.rows, top) ?? Infinity) - top);
  const one = { ends: e, hands, up, fell: g.fell === undefined ? null : r(g.fell - top), why: g.why, at: [2, 3, 4].map((t) => { const q = g.rows.find((s) => s.t >= top + t - 0.001); return q && q.t < last ? [r(q.way, 0), r(q.lean, 0), r(q.deck, 0), r(q.left)] : null; }) }; all.push(one); if (E.OUT) appendFileSync(E.OUT, `${JSON.stringify(one)}\n`);
}
all.sort((p, q) => q.up - p.up); console.log(`${all.length} tried, ${all.filter((q) => q.up >= LONG - 0.05).length} stand to ${LONG} s, ${all.filter((q) => q.up >= 3).length} to 3 s, ${all.filter((q) => q.up >= 2).length} to 2 s`);
for (const e of ends) { const l = all.filter((q) => q.ends === e); console.log(`   ends ${e} s after the top: stand ${l.map((q) => q.up).join(' ')}`); }
for (const q of all.slice(0, Number(E.BEST ?? 16))) console.log(`   ends ${q.ends}, ${JSON.stringify(q.hands)}: stands ${q.up}${q.fell === null ? '' : `, falls ${q.fell} (${q.why})`}; nose along the wave / lean / deck / left at 2, 3, 4 s: ${JSON.stringify(q.at)}`);
for (const q of all.slice(0, Number(E.SHOW ?? 2))) {
  console.log(`ends ${q.ends}, ${JSON.stringify(q.hands)}: s after the top | in front of the crest m, along from the white's end m, height on the wall | nose up, nose along the wave, lean, deck | left | over the ground: deg off the beach / m/s | how deep the board's middle, m | weight on the feet`); const g = rideOn(q.ends, q.hands);
  g.rows.forEach((s, k) => { const t = s.t - top; if (t < 0.99 || k % 12) return; console.log(`      ${t.toFixed(2)} | ${r(s.d, 1)}, ${r(s.s, 1)}, ${r(s.high)} | ${r(s.pitch, 0)}, ${r(s.way, 0)}, ${r(s.lean, 0)}, ${r(s.deck, 0)} | ${r(s.left)} | ${r(g.seen[k * WATCH.length + WATCH.indexOf('way')], 0)} / ${r(g.seen[k * WATCH.length + WATCH.indexOf('pace')], 1)} | ${r(s.deep)} | ${r(s.load)}`); });
}
