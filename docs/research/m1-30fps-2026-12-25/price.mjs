// What one picture is made of on this machine (dev only): the game is brought to a place, its clock is held, and the same
// picture is drawn again and again, each time without one part; the difference is that part's price. `--tests=arm`: the arm's own tests only.
//   node docs/research/m1-30fps-2026-12-25/price.mjs <arms.json> <out.json> --only=<arm> [--place=walk|ride] [--rounds=5] [--list]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { sleep } from '../../../scripts/browser/cdp.mjs';
import { openHeld } from './held.mjs';
import { BUSY_SUM, FIXED_SUM, holdRides, serve, settingsOf, takeTurn } from './lib.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [ARMS, OUT] = argv.filter((a) => !a.startsWith('--'));
const arm = JSON.parse(readFileSync(ARMS, 'utf8')).find((entry) => !flags.only || entry.name === flags.only);
const place = flags.place ?? 'ride';
// The turn first, the night rides only while the clock runs.
const give = takeTurn('price');
let rides = { release: give, awake: () => 0 };
const server = await serve(flags.dir ?? arm.dir ?? 'dist');
const page = await openHeld(server, arm, place, flags);
try {
  if (flags.sea) { const alone = await page.eval(`(async () => { const host = window.breaklineDiagnostics.mode.host; const from = host.snapshot.status.seaTime, t = performance.now(); const maps = [], totals = [], waters = []; let last = from;
      while (performance.now() - t < 4000) { host.advance(1); await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); const s = host.snapshot.status; if (s.seaTime !== last) { last = s.seaTime; maps.push(s.pipelineMs.deviceMap); totals.push(s.pipelineMs.total); waters.push(s.pipelineMs.water); } }
      const q = (v) => [...v].sort((a, b) => a - b)[v.length >> 1]; return { steps: maps.length, perStep: 4000 / maps.length, total: q(totals), water: q(waters), map: q(maps) }; })()`); console.log('the sea alone, no pictures:', JSON.stringify(alone)); }
  // The guard may have shrunk the picture: the player's own size again.
  const ratio = settingsOf(arm).graphics.renderScale * (settingsOf(arm).graphics.nativePixelDensity ? 1.75 : 1);
  const canvas = await page.eval(`(() => { const R = window.breaklineDiagnostics.renderer; R.setPixelRatio(${ratio}); return R.domElement.width + 'x' + R.domElement.height; })()`);
  const parts = await page.eval('window.__hold.parts()'); const passes = await page.eval('window.__hold.passes');
  const unique = [...new Map(passes.map((p) => [p.name + p.target, p])).values()];
  console.log(`${arm.name} ${place} at ${canvas}`);
  console.log('passes of a picture:', unique.map((p) => `${p.name} -> ${p.target}${p.samples ? ` x${p.samples}` : ''}`).join(' | '));
  if (flags.list) for (const p of parts) console.log(`  [${p.i}] ${p.name} ${p.objects} objects ${p.tris} tris  ${p.names.join(', ')}`);
  const tests = flags.tests === 'arm' ? [{ id: 'all', js: 'null' }, { id: 'all again', js: 'null' }, ...arm.tests] : [{ id: 'all', js: 'null' }, { id: 'all again', js: 'null' }, ...parts.map((p) => ({ id: `without ${p.name} [${p.i}] ${p.names[0]?.split(':')[0]} (${Math.round(p.tris / 1000)}k)`, js: `H.hide(H.scene.children[${p.i}])` })),
    ...unique.filter((p) => p.target !== 'screen').map((p) => ({ id: `without pass ${p.name} ${p.target}`, js: `(H.skip.add(${JSON.stringify(p.name)}), () => H.skip.clear())` })),
    { id: 'half the width and height', js: `(R.setPixelRatio(${ratio / 2}), () => R.setPixelRatio(${ratio}))` },
    { id: 'water: every 2nd line', js: 'H.thin([2, 1])' }, { id: 'water: every 2nd line, patch too', js: 'H.thin([2, 2])' }, { id: 'water: every 4th line, patch 2nd', js: 'H.thin([4, 2])' },
    { id: 'no shadow maps', js: `(() => { const was = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; return () => { R.shadowMap.autoUpdate = was; }; })()` },
    ...(arm.tests ?? [])];
  const reads = Object.fromEntries(tests.map((t) => [t.id, []]));
  const N = Number(flags.pictures ?? 8);
  // Every program made once before the clock runs.
  for (const test of tests) await page.eval(`(() => { const H = window.__hold, D = window.breaklineDiagnostics, R = D.renderer; const undo = ${test.js}; try { return H.time(1); } finally { undo?.(); } })()`);
  const broken = await page.eval('window.breaklineDiagnostics.renderer.info.programs.filter((p) => p.diagnostics && !p.diagnostics.runnable).map((p) => String(p.cacheKey).match(/#[^-]*/)?.[0] ?? p.name)');
  if (broken.length) console.log('PROGRAMS THAT DO NOT RUN:', broken.join(' '));
  await sleep(500);
  rides = holdRides(Number(flags.holdMinutes ?? 4), give);
  const began = Date.now();
  for (let round = 0; round < Number(flags.rounds ?? 5); round += 1) {
    const order = tests.map((t) => [Math.random(), t]).sort((x, y) => x[0] - y[0]).map(([, t]) => t);
    for (const test of order) reads[test.id].push(await page.eval(`(() => { const H = window.__hold, D = window.breaklineDiagnostics, R = D.renderer; const undo = ${test.js}; try { return H.time(${N}); } finally { undo?.(); } })()`));
  }
  if (!flags.noLook) { reads['Classic look'] = []; reads['Rich look, same turns'] = []; const was = await page.eval('window.breaklineDiagnostics.water.look');
    for (let i = 0; i < 7; i += 1) for (const look of ['classic', 'rich']) { await page.eval(`window.breaklineDiagnostics.setWaterLook('${look}')`); const r = await page.eval(`window.__hold.time(${N})`); if (i) reads[look === 'classic' ? 'Classic look' : 'Rich look, same turns'].push(r); }
    await page.eval(`window.breaklineDiagnostics.setWaterLook(${JSON.stringify(was)})`); tests.push({ id: 'Classic look' }, { id: 'Rich look, same turns' }); }
  const sum = await page.eval(FIXED_SUM), awake = rides.awake(); console.log(`fixed sum ${sum} ms${sum < BUSY_SUM && !awake ? '' : ` NOT QUIET, throw away (${awake} rides awake)`}`);
  rides.release(); console.log(`the rides stood still for ${((Date.now() - began) / 1000).toFixed(0)} s`);
  console.log('thinned draws', await page.eval('window.__hold.thinDraws ?? 0'));
  const median = (v) => [...v].sort((x, y) => x - y)[Math.floor(v.length / 2)];
  const base = median([...reads.all, ...reads['all again']].map((r) => r[0]));
  const rows = tests.map((t) => ({ id: t.id, ms: +median(reads[t.id].map((r) => r[0])).toFixed(2), cpu: +median(reads[t.id].map((r) => r[1])).toFixed(2), saves: +(base - median(reads[t.id].map((r) => r[0]))).toFixed(2), reads: reads[t.id].map((r) => +r[0].toFixed(1)) }));
  rows.sort((x, y) => y.saves - x.saves);
  for (const row of rows) if (Math.abs(row.saves) >= 0.15 || row.id.startsWith('all')) console.log(`${row.ms.toFixed(2).padStart(6)} ms  saves ${row.saves.toFixed(2).padStart(6)}  (page ${row.cpu.toFixed(1)})  ${row.id}`);
  mkdirSync(join(resolve(OUT), '..'), { recursive: true });
  writeFileSync(OUT, `${JSON.stringify({ arm: arm.name, place, canvas, passes: unique, parts, rows }, null, 1)}\n`);
} catch (error) { console.log(`STOPPED: ${error.message}`); } finally { await page.close(); server.close(); rides.release(); }
process.exit(0);
