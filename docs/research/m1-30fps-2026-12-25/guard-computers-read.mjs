import { readFileSync } from 'node:fs';
// node guard-computers-read.mjs <way> <against> <file…>: how one way does against another over all computers, and the worst of them.
const [way, against, ...files] = process.argv.slice(2), rows = files.flatMap((f) => readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse));
for (const limit of [30, 60, 0]) {
  const some = rows.filter((r) => r.limit === limit); if (!some.length) continue;
  const goal = limit || 60, d = some.map((r) => ({ r, d: r[way][0] - r[against][0], slow: r[way][1] - r[against][1] })).sort((a, b) => a.d - b.d), mean = (f) => some.reduce((s, r) => s + f(r), 0) / some.length;
  console.log(`limit ${limit || 'none'}: ${some.length} computers; real FPS ${mean((r) => r[against][0]).toFixed(1)} -> ${mean((r) => r[way][0]).toFixed(1)}, slow seconds of 62 ${mean((r) => r[against][1]).toFixed(1)} -> ${mean((r) => r[way][1]).toFixed(1)}, width ${mean((r) => r[against][3]).toFixed(0)} -> ${mean((r) => r[way][3]).toFixed(0)} %; worse by over ${(goal / 60).toFixed(1)}: ${d.filter((x) => x.d < -goal / 60).length}, better by as much: ${d.filter((x) => x.d > goal / 60).length}; 5 or more slow seconds more: ${d.filter((x) => x.slow >= 5).length}, fewer: ${d.filter((x) => x.slow <= -5).length}`);
  for (const { r, d: by } of d.slice(0, 6)) console.log(`   ${by.toFixed(1)}  #${r.k} ${r.hz} Hz hold ${r.hold} picture ${r.picture} x${r.dearer} water ${r.water} page ${r.page} own ${r.own} x${r.longer} uneven ${r.uneven}: ${JSON.stringify(r[against])} -> ${JSON.stringify(r[way])}`);
}
