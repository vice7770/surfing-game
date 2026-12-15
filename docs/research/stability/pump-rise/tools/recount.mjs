// A second reading of R1 to R3 from the raw rows, sharing no code with read.py or the movement score.
// Written from the words of ../move-score/REGISTRATION.md §3 and its amendment 2. usage: node tools/recount.mjs <folder of run.py>
import { readFileSync, readdirSync } from 'node:fs';

const dir = process.argv[2];
const middle = (list) => {
  const a = list.filter((x) => x !== undefined && !Number.isNaN(x)).sort((x, y) => x - y);
  const k = a.length >> 1;
  return a.length === 0 ? NaN : a.length % 2 === 1 ? a[k] : a[k - 1] === Infinity ? Infinity : (a[k - 1] + a[k]) / 2;
};
const step = (t) => Math.round(t * 60);

function load(side) {
  const rides = new Map();
  for (const file of readdirSync(`${dir}/${side}`)) {
    if (!file.endsWith('.jsonl')) continue;
    for (const text of readFileSync(`${dir}/${side}/${file}`, 'utf8').split('\n')) {
      if (!text) continue;
      const row = JSON.parse(text);
      if (row.k !== 'm' && row.k !== 'ride') continue;
      const key = `${row.m}|${file}|${row.w}`;
      if (!rides.has(key)) rides.set(key, { move: row.m, by: new Map(), end: null });
      const ride = rides.get(key);
      if (row.k === 'ride') ride.end = row;
      else if (row.ph === 'standing') ride.by.set(step(row.t), row);
    }
  }
  return [...rides.values()].filter((q) => q.end && q.end.stand !== null && q.by.size > 0);
}

/** The heading from the wave's travel at 1.0 s, + toward the open side, unwrapped, a centred mean of 19 steps. */
function headings(ride) {
  const keys = [...ride.by.keys()].sort((a, b) => a - b);
  const start = ride.by.get(60) ?? ride.by.get(keys[keys.length - 1]);
  const raw = [];
  for (const k of keys) {
    const row = ride.by.get(k);
    let h = start.th + ride.end.dir * (row.hd - start.hd);
    const before = raw.length > 0 ? raw[raw.length - 1] : 0;
    while (h - before > 180) h -= 360;
    while (h - before < -180) h += 360;
    raw.push(h);
  }
  const out = new Map();
  keys.forEach((k, i) => {
    const part = raw.slice(Math.max(0, i - 9), i + 10);
    out.set(k, part.reduce((a, b) => a + b, 0) / part.length);
  });
  return out;
}

function measure(ride, half) {
  const fold = (k) => ride.by.get(k)?.dp;
  const out = { rise: [], top: [], both: [], turn: [] };
  const heading = headings(ride);
  // R2 let go at 1.0 and 2.05 s, pressed at 1.6 and 2.65 s, the second pump's end 3.1 s.
  for (const [go, press, end] of [[60, 96, 123], [123, 159, 186]]) {
    // To 90 % of the way to the least fold before the press; a ride that ended before the press never rose.
    let least = Infinity;
    for (let k = go; k <= press; k += 1) if (fold(k) !== undefined) least = Math.min(least, fold(k));
    let rise = Infinity;
    const last = Math.max(...ride.by.keys());
    if (last >= press - 3 && fold(go) - least >= 0.02) {
      for (let k = go; k <= press; k += 1) if (fold(k) <= fold(go) - 0.9 * (fold(go) - least)) { rise = ride.by.get(k).t - ride.by.get(go).t; break; }
    }
    out.rise.push(rise);
    out.top.push(last >= press - 3 && least < Infinity ? least : undefined);
    out.both.push(fold(press) !== undefined && fold(end) !== undefined && fold(press) <= half && fold(end) >= 0.2475 ? 1 : 0);
    // The board's first turn back: 2 degrees from its furthest point toward the wave, within one pump of the stick.
    let far = -Infinity, turn = Infinity;
    for (let k = press; k <= press + 63; k += 1) {
      const h = heading.get(k);
      if (h === undefined) continue;
      far = Math.max(far, h);
      if (far - h >= 2) { turn = (k - press) / 60; break; }
    }
    out.turn.push(turn);
  }
  // To 2 s after the pumps' end at 3.1 s.
  out.fell = ride.end.fell !== null && ride.end.fell <= 5.1 + 1e-6;
  out.low = Infinity;
  for (const [k, row] of ride.by) if (k >= 60 && k <= 306 && row.res !== null && row.res !== undefined) out.low = Math.min(out.low, row.res);
  return out;
}

const sides = { today: load('C'), release: load('R') };
for (const [move, half] of [['pumpcrouch', 0.2475], ['pump', 0.0975], ['pumpcrouch50', 0.2475], ['pump50', 0.0975]]) {
  for (const [name, rides] of Object.entries(sides)) {
    const got = rides.filter((q) => q.move === move && !(q.end.fell !== null && q.end.fell <= 1.0) && (q.by.has(60) || q.by.has(61))).map((q) => measure(q, half));
    const pair = (key, n = 3) => [0, 1].map((i) => middle(got.map((g) => g[key][i])).toFixed(n)).join(' / ');
    const total = (i) => got.reduce((a, g) => a + g.both[i], 0);
    console.log(`${move.padEnd(13)} ${name.padEnd(8)} rides ${got.length}  risen ${pair('rise')} s  least fold ${pair('top')} m  both ${total(0)} / ${total(1)}  turn back ${pair('turn')} s  falls ${got.filter((g) => g.fell).length}  lowest bar ${middle(got.map((g) => g.low)).toFixed(4)}`);
  }
}
