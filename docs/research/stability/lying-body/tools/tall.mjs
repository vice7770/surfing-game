// The rows with nothing held, counted by the lines of DESIGN.md: node tall.mjs <lying.tall.*.jsonl ...>
// Scripts: none<start><g><n><L|R><b>: g goofy, n the stick over from the stand for 2.5 s (else from 0.2 to 1.2 s), b the living body.
import { readFileSync } from 'node:fs';

const tries = new Map();
for (const file of process.argv.slice(2)) {
  const lines = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  const sea = lines.find((l) => l.kind === 'end');
  if (!sea) throw new Error(`${file} is not finished`);
  for (const r of lines) {
    const m = r.kind === 'ride' && /^none(\d*)(g?)(n?)([LR])(b?)$/.exec(r.name);
    if (!m) continue;
    const key = [sea.swell, m[3] ? '2.5 s' : '0.2-1.2', sea.seed, r.wave, m[1] || 0, m[2] || '-', m[4]].join('|');
    const t = tries.get(key) ?? tries.set(key, {}).get(key);
    const stands = r.standAt !== null;
    const who = m[5] ? 'living' : 'today';
    if (t[who]) throw new Error(`${key} twice`);
    t[who] = { stands, rode: !stands ? 0 : r.fellAt === null ? Infinity : r.fellAt - r.standAt, nose: stands ? noses(r.trace, m[4] === 'L' ? 1 : -1) : {} };
  }
}
/** The nose 1, 2 and 5 s after the stand, degrees from where it was, + to the side of the stick. */
function noses(trace, side) {
  const out = {};
  let was = 0, turned = 0;
  trace.forEach((row, n) => {
    const [x, y, z, w] = row.slice(4, 8);
    const yaw = (Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)) * 180) / Math.PI;
    if (n) turned += ((yaw - was + 540) % 360) - 180;
    was = yaw;
    if (n === 59) out[1] = side * turned;
    if (n === 119) out[2] = side * turned;
    if (n === 298) out[5] = side * turned;
  });
  return out;
}
const chance = (k, n) => { let p = 0; for (let i = k; i <= n; i += 1) { let c = 1; for (let j = 0; j < i; j += 1) c = (c * (n - j)) / (j + 1); p += c / 2 ** n; } return n ? p : 1; };
const middle = (list) => (list.length ? list.sort((a, b) => a - b)[Math.floor(list.length / 2)] : Number.NaN);
const say = (ok, text) => console.log(`${ok ? 'HOLDS' : 'FAILS'}  ${text}`);
const rows = [...new Set([...tries.keys()].map((k) => k.split('|').slice(0, 2).join('|')))].sort();
for (const row of rows) {
  const all = [...tries].filter(([k, t]) => k.startsWith(`${row}|`) && t.today && t.living);
  const both = all.filter(([, t]) => t.today.stands && t.living.stands);
  const seas = [...new Set(all.map(([k]) => k.split('|')[2]))].join(', ');
  console.log(`\n${row.replace('|', ', the stick over ')}, seas ${seas}: ${all.length} tries, on their feet ${all.filter(([, t]) => t.today.stands).length} > ${all.filter(([, t]) => t.living.stands).length}, ${both.length} pairs`);
  const waves = (list, bad) => {
    const d = new Map();
    for (const [k, t] of list) { const at = k.split('|').slice(2, 4).join('|'); d.set(at, (d.get(at) ?? 0) + bad(t.living) - bad(t.today)); }
    const more = [...d.values()].filter((x) => x > 0).length, fewer = [...d.values()].filter((x) => x < 0).length;
    return `by wave more on ${more}, fewer on ${fewer} (${chance(Math.max(more, fewer), more + fewer).toFixed(2)})`;
  };
  for (const s of [2, 5]) {
    const down = (w) => (w.rode <= s + 1e-6 ? 1 : 0);
    const [a, b] = ['today', 'living'].map((who) => both.reduce((n, [, t]) => n + down(t[who]), 0));
    say(b - a <= 0.04 * both.length, `down by ${s} s: ${a} > ${b} of ${both.length} pairs, at most ${(0.04 * both.length).toFixed(1)} more; ${waves(both, down)}`);
  }
  const up = (who, s) => all.filter(([, t]) => t[who].stands && t[who].rode > s + 1e-6).length;
  say(up('living', 5) >= up('today', 5), `tries up at 5 s: ${up('today', 5)} > ${up('living', 5)} of ${all.length}; at 2 s ${up('today', 2)} > ${up('living', 2)}`);
  const nose = (s) => both.filter(([, t]) => t.today.nose[s] !== undefined && t.living.nose[s] !== undefined).map(([, t]) => t.living.nose[s] - t.today.nose[s]);
  const five = nose(5);
  say(!five.length || middle(five) >= -1, `nose at 5 s: ${middle(five).toFixed(1)} degrees, the middle of ${five.length} pairs both up; at 1 s ${middle(nose(1)).toFixed(1)}, at 2 s ${middle(nose(2)).toFixed(1)}`);
  for (const foot of ['-', 'g']) {
    const f = both.filter(([k]) => k.split('|')[5] === foot);
    if (f.length) console.log(`       ${foot === 'g' ? 'goofy' : 'regular'}: down by 2 s ${f.filter(([, t]) => t.today.rode <= 2).length} > ${f.filter(([, t]) => t.living.rode <= 2).length}, by 5 s ${f.filter(([, t]) => t.today.rode <= 5).length} > ${f.filter(([, t]) => t.living.rode <= 5).length} of ${f.length}`);
  }
}
