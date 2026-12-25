/**
 * Every try to stand up, today's surfer beside the living body (`?lying=body`): how many ride 2 and 5 s after their stand, of all that set out.
 *
 *   node tries.mjs <rides.jsonl | rides.json>...
 *
 * The files are `lying-probe.ts`'s. A try is one start of one wave to one side; it counts for a surfer whether they stand up or not. Row (a): R2 from
 * 0.2 s after the stand, the stick from 0.2 to 1.2 s (`compress12L`). Row (b): R2 and the stick right at the stand (`compress12nL`).
 */
import { readFileSync } from 'node:fs';

const tries = new Map();
for (const file of process.argv.slice(2)) {
  const text = readFileSync(file, 'utf8');
  const lines = file.endsWith('.jsonl') ? text.trim().split('\n').map((l) => JSON.parse(l)) : undefined;
  const head = lines ? lines.find((l) => l.kind === 'end') : JSON.parse(text);
  if (!head) throw new Error(`${file} is not finished`);
  for (const r of lines ? lines.filter((l) => l.kind === 'ride') : head.segments) {
    const m = /^compress(\d*)(n?)([LR])(b?)$/.exec(r.name);
    if (!m) continue;
    const key = [m[2] ? 'b' : 'a', head.swell, head.seed, r.wave, m[1] || 0, m[3]].join('|');
    const t = tries.get(key) ?? tries.set(key, {}).get(key);
    const stands = r.standAt !== null && r.standAt !== undefined;
    const rode = !stands ? 0 : r.fellAt === null || r.fellAt === undefined ? Infinity : r.fellAt - r.standAt;
    t[m[4] ? 'living' : 'today'] = { stands, rode };
  }
}
/** One-sided chance of at least `k` of `n` at even odds. */
const chance = (k, n) => { let p = 0; for (let i = k; i <= n; i += 1) { let c = 1; for (let j = 0; j < i; j += 1) c = (c * (n - j)) / (j + 1); p += c / 2 ** n; } return n ? p : 1; };
const count = (title, pick) => {
  const list = [...tries].filter(([k, t]) => t.today && t.living && pick(k.split('|')));
  if (!list.length) return;
  const n = (who, s) => list.filter(([, t]) => t[who].stands && t[who].rode > s + 1e-6).length;
  const by = (cut, s) => {
    const d = new Map();
    for (const [k, t] of list) { const at = k.split('|').slice(1, cut).join('|'); d.set(at, (d.get(at) ?? 0) + (t.living.stands && t.living.rode > s ? 1 : 0) - (t.today.stands && t.today.rode > s ? 1 : 0)); }
    const more = [...d.values()].filter((x) => x > 0).length, fewer = [...d.values()].filter((x) => x < 0).length;
    return `${more} more, ${fewer} fewer (${chance(Math.max(more, fewer), more + fewer).toFixed(3)})`;
  };
  console.log(`${title}: ${list.length} tries | stand ${n('today', -1)} > ${n('living', -1)} | up at 2 s ${n('today', 2)} > ${n('living', 2)} | up at 5 s ${n('today', 5)} > ${n('living', 5)}, by start ${by(5, 5)}, by wave ${by(4, 5)}`);
};
for (const row of ['a', 'b']) for (const [name, seas] of [['seas 2 to 5', [2, 3, 4, 5]], ['seas 6 to 8', [6, 7, 8]], ['all', [2, 3, 4, 5, 6, 7, 8]]]) for (const swell of ['medium', 'big', undefined]) {
  count(`(${row}) ${name}, ${swell ?? 'both'}`, ([r, sw, seed]) => r === row && seas.includes(Number(seed)) && (!swell || sw === swell));
}
