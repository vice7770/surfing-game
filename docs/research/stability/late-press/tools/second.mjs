// R3: the second reader. It shares no code with tables.py: it finds the crossing by the rider's own count of reversals (`o.rv.n`)
// instead of the stick, keeps columns by field name in typed maps, and counts ride by ride. It prints L1's and L2's numbers and the
// readings beside them as `key = value`, then the same keys parsed out of tables.py's output, and compares the two.
// usage: node second.mjs <runs> <tables.md> <seed> [<seed> ...]
import { createReadStream, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';

const [runs, tables, ...seeds] = process.argv.slice(2);
const LABEL = { m05: '-0.05', p05: '+0.05', p10: '+0.10', p20: '+0.20' };
const rides = new Map();
for (const arm of ['off', 'on']) for (const seed of seeds) {
  for await (const line of createInterface({ input: createReadStream(`${runs}/${arm}/big_s${seed}.jsonl`) })) {
    if (!line.includes('"script":"late:')) continue;
    const row = JSON.parse(line);
    if (!['f', 'o', 'w', 'b', 'summary'].includes(row.kind)) continue;
    const id = `${arm}|${row.script}|${seed}|${row.wave}`;
    if (!rides.has(id)) rides.set(id, { f: new Map(), o: new Map(), w: new Map(), b: new Map() });
    const ride = rides.get(id);
    if (row.kind === 'summary') ride.summary = row;
    else ride[row.kind].set(Math.round(row.tS * 60), row);
  }
}
const middle = (v) => {
  const s = Float64Array.from(v).sort();
  const h = s.length >> 1;
  return s.length === 0 ? NaN : s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
};
const turn = (a, b) => { let d = b - a; while (d >= 180) d -= 360; while (d < -180) d += 360; return d; };
// The crossing: the first step on which the rider has counted a reversal.
function crossing(ride) {
  for (const [n, o] of ride.o) if (o.rv.n === 1) return n;
  return null;
}
const up = (ride, n) => ride.f.get(n)?.ph === 'standing' && ride.f.get(n)?.at === 1 && ride.o.has(n);
function read(id) {
  const ride = rides.get(id);
  const [, script] = id.split('|');
  const [, , , dr] = script.split(':');
  const first = dr === 'rev' ? 1 : -1;
  const X = crossing(ride);
  const end = ride.summary.fellAfterStand;
  let kind = 'last';
  if (end !== null) {
    if (X === null || !up(ride, X)) kind = 'before';
    else {
      const speeds = [...ride.f.values()].filter((r) => r.at === 1 && r.tS > end - 0.6001 && r.tS < end - 0.2999).map((r) => r.vW);
      kind = middle(speeds) < 6 ? 'stall' : ride.summary.cause === 'balance' ? 'balance' : 'other';
    }
  }
  const at0 = kind !== 'before' && X !== null && up(ride, X);
  const gain = (n) => (at0 && up(ride, X + n) ? -first * turn(ride.o.get(X).hdg, ride.o.get(X + n).hdg) : null);
  const soon = at0 && end !== null ? end - X / 60 : Infinity;
  const out = { kind, end, soon, h: gain(60), h30: gain(30) };
  if (out.h !== null) {
    out.bar = Infinity; out.leg = -Infinity; out.ask = -Infinity; out.feet = Infinity; out.old = -Infinity;
    for (let n = X; n <= X + 60; n += 1) {
      out.bar = Math.min(out.bar, ride.f.get(n).res);
      out.leg = Math.max(out.leg, -ride.w.get(n).le);
      out.ask = Math.max(out.ask, ride.w.get(n).hd);
      out.feet = Math.min(out.feet, ride.w.get(n).lf / (ride.b.get(n).mr * 9.81));
      out.old = Math.max(out.old, first * turn(ride.o.get(X).hdg, ride.o.get(n).hdg));
    }
  }
  out.v = at0 && up(ride, X + 120) ? ride.f.get(X + 120).vW : null;
  return out;
}
const mine = new Map();
const set = (k, v) => mine.set(k, v);
let sumOff = 0, sumOn = 0;
for (const held of ['l2', 'r2']) for (const at of ['m05', 'p05', 'p10', 'p20']) {
  const name = `${held === 'l2' ? 'L2 held' : 'R2 alone'}, ${LABEL[at]}`;
  const ids = [...rides.keys()].filter((id) => id.startsWith(`off|late:${held}:${at}:`) && rides.get(id).summary.stand !== null).map((id) => id.slice(4));
  const pairs = ids.map((id) => [read(`off|${id}`), read(`on|${id}`), id]);
  const count = (i, kind) => pairs.filter((p) => p[i].kind === kind).length;
  if (at !== 'm05') {
    sumOff += count(0, 'balance'); sumOn += count(1, 'balance');
    set(`L1 ${name}`, [pairs.length, count(0, 'before'), ...['balance', 'stall', 'other', 'last'].flatMap((k) => [count(0, k), count(1, k)]),
      pairs.filter((p) => p[0].end === null && p[1].end !== null).length, pairs.filter((p) => p[1].end === null && p[0].end !== null).length,
      pairs.filter((p) => p[0].end !== null && p[1].end !== null && p[0].end - p[1].end >= 0.2499).length,
      pairs.filter((p) => p[0].end !== null && p[1].end !== null && p[1].end - p[0].end >= 0.2499).length].join(' '));
  }
  const soon = (i, s) => pairs.filter((p) => p[i].soon < s + 0.001).length;
  const fell = (i) => pairs.filter((p) => p[i].soon < Infinity).length;
  set(`all ${name}`, [soon(0, 1), soon(1, 1), soon(0, 2), soon(1, 2), fell(0), fell(1)].join(' '));
  const both = pairs.filter((p) => p[0].h !== null && p[1].h !== null);
  const diff = both.map((p) => p[1].h - p[0].h);
  if (at !== 'm05') {
    const three = both.map((p) => {
      const e = `off|${p[2].replace(`:${at}:`, ':m05:')}`;
      return rides.has(e) && rides.get(e).summary.stand !== null ? [read(e).h, p[0].h, p[1].h] : [null];
    }).filter((t) => t[0] !== null);
    const loss = middle(three.map((t) => t[0] - t[1])), won = middle(three.map((t) => t[2] - t[1]));
    const wins = diff.filter((d) => d > 0).length;
    set(`L2 ${name}`, [both.length, middle(both.map((p) => p[0].h)).toFixed(1), middle(both.map((p) => p[1].h)).toFixed(1), middle(diff).toFixed(1), wins, middle(three.map((t) => t[0])).toFixed(1), loss.toFixed(1), won.toFixed(1), three.length].join(' '));
  }
  const speeds = pairs.filter((p) => p[0].v !== null && p[1].v !== null);
  const two = (k, n) => `${middle(both.map((p) => p[0][k])).toFixed(n)} ${middle(both.map((p) => p[1][k])).toFixed(n)}`;
  set(`beside ${name}`, [two('bar', 3), both.filter((p) => p[1].bar < p[0].bar - 0.1).length, two('leg', 3), two('ask', 3), two('feet', 2), both.filter((p) => p[0].feet < 0.2).length, both.filter((p) => p[1].feet < 0.2).length,
    middle(speeds.map((p) => p[0].v)).toFixed(2), middle(speeds.map((p) => p[1].v)).toFixed(2), middle(speeds.map((p) => p[1].v - p[0].v)).toFixed(2), speeds.length, two('old', 1), two('h30', 1)].join(' '));
}
set('L1 sum', `${sumOff} ${sumOn}`);
// tables.py's own numbers, from its printed tables.
const theirs = new Map();
let part = '';
for (const line of readFileSync(tables, 'utf8').split('\n')) {
  if (line.startsWith('## ')) part = line.startsWith('## L1') ? 'L1' : line.startsWith('## L2') ? 'L2' : line.startsWith('## Beside') ? 'beside' : line.startsWith('## Every fall') ? 'all' : '';
  const m = /^Summed: balance falls (\d+) off, (\d+) on/.exec(line);
  if (m) theirs.set('L1 sum', `${m[1]} ${m[2]}`);
  if (!part || !/^\| (L2 held|R2 alone), /.test(line)) continue;
  const c = line.split('|').slice(1, -1).map((x) => x.trim());
  if (part === 'L1') theirs.set(`L1 ${c[0]}`, c.slice(1, 15).join(' '));
  if (part === 'L2') theirs.set(`L2 ${c[0]}`, [c[1], c[2], c[3], c[4], c[6], c[8], c[9], c[10], c[12]].join(' '));
  if (part === 'all') theirs.set(`all ${c[0]}`, c.slice(1, 4).join(' '));
  if (part === 'beside') theirs.set(`beside ${c[0]}`, c.slice(1).join(' '));
}
const norm = (s) => (s ?? '').replace(/ of \d+/, '').replace(/[()/+]/g, ' ').split(/\s+/).filter(Boolean).map(Number);
let bad = 0, n = 0;
for (const [k, v] of mine) {
  const a = norm(v), b = norm(theirs.get(k));
  // Half a unit of the last printed digit apart can print one apart.
  const ok = a.length === b.length && a.every((x, i) => Object.is(x, b[i]) || Math.abs(x - b[i]) < 1e-9 || (Number.isNaN(x) && Number.isNaN(b[i])));
  n += a.length;
  if (!ok) bad += 1;
  console.log(`${ok ? 'same  ' : 'DIFFER'} ${k} = ${v}${ok ? '' : `   |  first reader: ${theirs.get(k)}`}`);
}
console.log(`${mine.size} lines, ${n} numbers, ${bad} lines differ; ${[...theirs.keys()].filter((k) => !mine.has(k)).length} of the first reader's not read here`);
