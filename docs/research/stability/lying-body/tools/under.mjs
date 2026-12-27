// under.mjs: how deep the head's and the board's middle go under the surface while a surfer lies there, on rides recorded by `scripts/assets/people/moves/record.ts` (their sea is a patch of 6 m about the chest, every third step).
//   node under.mjs <folder of one body> <sea, e.g. medium4> [LIST=1]
// Left out: dives asked for and 2 s after them, climbing on, getting up, and everything after a fall. Regular only: goofy lies the same way.
// The board's middle always lies a little under (the surfer's weight): for it a dip is over 30 cm, for the head over 2 cm. `after a crest`: the deepest within 3 s after the surface at the board was highest;
// how far on the crest has gone by the deepest moment, by the surface's own speed in the patch.
import { readFileSync, readdirSync } from 'node:fs';
const [dir, sea] = process.argv.slice(2), PRONE = 0, dips = { head: [], board: [] }, crests = [], over = { head: 0.02, board: 0.3 }, lain = { s: 0 }, list = process.env.LIST;
const mid = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; }, f = (x, n = 2) => (Number.isFinite(x) ? x.toFixed(n) : '-');
for (const file of readdirSync(dir).filter((n) => n.startsWith(`${sea}-`) && n.endsWith('-regular.json'))) {
  const ride = JSON.parse(readFileSync(`${dir}/${file}`, 'utf8')), rows = []; let fell = false, dived = -Infinity;
  for (const fr of ride.frames) {
    if (fr.cause) fell = true;
    if (fr.rider[25] > 0.02 || fr.rider[30] & 24) dived = fr.t;
    if (!fr.sea) continue;
    const at = (x, z) => { const u = (x - fr.seaAt[0]) / 0.5 + 6, v = (z - fr.seaAt[1]) / 0.5 + 6; if (u < 0 || v < 0 || u >= 12 || v >= 12) return NaN; const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, g = (p, q) => fr.sea[p + 13 * q]; return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; };
    const r = fr.rider, [bx, by, bz] = fr.board, h = at(bx, bz), slope = at(bx, bz + 0.5) - at(bx, bz - 0.5);
    rows.push({ t: fr.t, ok: r[21] === PRONE && !fell && fr.t > dived + 2, head: at(r[6], r[8]) - r[7], board: h - by, h, slope, paddle: fr.paddle ?? 0, air: fr.air });
  }
  const dt = 0.05; lain.s += rows.filter((x) => x.ok).length * dt;
  // The crests that pass while they lie there: the surface at the board highest within 2 s either way, and 0.6 m over the lowest there.
  const tops = rows.map((x, i) => i).filter((i) => { const near = rows.slice(Math.max(0, i - 40), i + 41); return rows[i].ok && rows[i].h >= Math.max(...near.map((y) => y.h)) - 1e-9 && rows[i].h - Math.min(...near.map((y) => y.h)) > 0.6; });
  for (const i of tops) {
    const s = rows.slice(Math.max(1, i - 12), i).map((x, q, all) => (q ? -((x.h - all[q - 1].h) / dt) / (x.slope || NaN) : NaN)).filter((x) => x > 0 && x < 20), next = rows.slice(i, i + 61).filter((x) => x.ok), pace = mid(s);
    const deep = (part) => next.reduce((a, x) => (x[part] > a[part] ? x : a), next[0]);
    crests.push({ file, t: rows[i].t - ride.zero, pace, ...Object.fromEntries(['head', 'board'].map((part) => { const x = deep(part); return [part, { deep: x[part], under: next.filter((y) => y[part] > over[part]).length * dt, after: x.t - rows[i].t, ahead: pace * (x.t - rows[i].t) }]; })) });
  }
  for (const part of ['head', 'board']) for (let i = 0; i < rows.length; i += 1) {
    if (!rows[i].ok || !(rows[i][part] > over[part])) continue;
    let j = i; while (j + 1 < rows.length && rows[j + 1].ok && rows[j + 1][part] > over[part]) j += 1;
    let k = i; for (let m = i; m <= j; m += 1) if (rows[m][part] > rows[k][part]) k = m;
    dips[part].push({ file, from: rows[i].t - ride.zero, lasts: (j - i + 1) * dt, deep: rows[k][part], paddle: rows[k].paddle });
    i = j;
  }
}
console.log(`${dir.split('/').at(-1)} ${sea}: lay ${f(lain.s, 0)} s, ${crests.length} crests passed`);
for (const part of ['head', 'board']) {
  const d = dips[part].filter((x) => x.lasts >= 0.1), of = (list, k) => list.map((x) => x[k]).filter(Number.isFinite), c = crests.map((x) => x[part]), under = c.filter((x) => x.under > 0);
  console.log(`  ${part}: after a crest deepest ${f(100 * mid(of(c, 'deep')), 0)} cm middle, ${f(100 * Math.max(...of(c, 'deep')), 0)} worst; under after ${under.length} of ${c.length}, for ${f(mid(of(under, 'under')))} s middle, ${f(Math.max(0, ...of(under, 'under')))} longest; at the deepest the crest is ${f(mid(of(under, 'after')))} s past and ${f(mid(of(under, 'ahead')), 1)} m on`);
  console.log(`        every dip, also between crests: ${d.length}, ${f(d.reduce((n, x) => n + x.lasts, 0), 1)} s in all, deepest ${f(100 * Math.max(0, ...of(d, 'deep')), 0)} cm, longest ${f(Math.max(0, ...of(d, 'lasts')))} s`);
}
if (list) for (const x of crests) console.log(`     ${x.file} crest at ${f(x.t)}, ${f(x.pace, 1)} m/s: head ${f(100 * x.head.deep, 0)} cm, under ${f(x.head.under)} s, deepest ${f(x.head.after)} s after; board ${f(100 * x.board.deep, 0)} cm, ${f(x.board.under)} s, ${f(x.board.after)} s`);
