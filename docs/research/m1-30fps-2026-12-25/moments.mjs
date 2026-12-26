// One ride held at several moments of the sea (dev only): what the picture costs at each, and what an arm's own tests save there.
//   node docs/research/m1-30fps-2026-12-25/moments.mjs <arms.json> <out.json> --only=<arm> --at=189,201 [--place=ride|walk] [--rounds=3] [--pictures=6] [--script=<file.js>] [--shots=<folder>] [--parts]
// `--stand`: a surfer is put standing on a wave 0.8 s before each moment (stand.mjs); by then the camera rides behind, as in play.
// `--passes`: each helper picture that is drawn inside a picture, left out by itself. `--timed`: the night rides sleep while `--script` runs, for a script that measures.
// `--at`: seconds of the sea. `--script`: run in the page at each moment first, off the clock (as look.mjs's); what it returns is printed. `--rounds=0`: only that. `--parts`: the scene's own parts as well.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { sleep } from '../../../scripts/browser/cdp.mjs';
import { openHeld } from './held.mjs';
import { BUSY_SUM, FIXED_SUM, holdRides, serve, takeTurn } from './lib.mjs';
import { STAND } from './stand.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [ARMS, OUT] = argv.filter((a) => !a.startsWith('--'));
const arm = JSON.parse(readFileSync(ARMS, 'utf8')).find((entry) => entry.name === flags.only);
const middle = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
const give = takeTurn('moments');
let rides = { release: give };
const server = await serve(flags.dir ?? arm.dir ?? 'dist');
const page = await openHeld(server, arm, flags.place ?? 'ride', { ...flags, warm: 1 });
const SEA = 'window.breaklineDiagnostics.mode.host.snapshot.status.seaTime';
const inPage = (body) => page.eval(`(async () => { const H = window.__hold, D = window.breaklineDiagnostics, R = D.renderer; const options = ${JSON.stringify(flags)}; ${body} })()`);
const told = [];
try {
  for (const at of flags.at.split(',').map(Number)) {
    await inPage('H.on = false; for (const f of H.waiting.splice(0)) requestAnimationFrame(f);');
    if (!flags.stand) while (await page.eval(SEA) < at) await sleep(200);
    else {
      // Twice, so that the camera has come near before the second time.
      await page.eval(STAND);
      for (const before of [1.8, 0.8]) { while (await page.eval(SEA) < at - before) await sleep(20); await page.eval(`(() => { const S = window.__stand, f = S.face(); if (f) S.put_(${SEA}, f); return true; })()`); }
      while (await page.eval(SEA) < at) await sleep(20);
    }
    await inPage('H.find();'); await sleep(flags.stand ? 120 : 500); await inPage('H.on = true;'); await sleep(150); await inPage('H.main();');
    const sea = await page.eval(SEA);
    if (flags.shots) { mkdirSync(resolve(flags.shots), { recursive: true }); writeFileSync(join(resolve(flags.shots), `${arm.name}-${sea.toFixed(0)}.png`), Buffer.from((await page.eval('window.__hold.shot()')).split(',')[1], 'base64')); }
    console.log(`\nsea second ${sea.toFixed(1)}${flags.stand ? `, ${await page.eval("(() => { const r = window.breaklineDiagnostics.mode.host.snapshot.status.ride; return r.phase + ', ' + r.speed.toFixed(1) + ' m/s'; })()")}` : ''}`);
    const still = flags.script && flags.timed ? holdRides(3, () => {}) : undefined; if (still) rides = { release: () => { still.release(); give(); } };
    const found = flags.script ? (await inPage(readFileSync(flags.script, 'utf8'))) ?? {} : {};
    if (still) { const sum = await page.eval(FIXED_SUM), awake = still.awake(); still.release(); console.log(`fixed sum ${sum} ms${sum < BUSY_SUM && !awake ? '' : ` NOT QUIET, throw away (${awake} rides awake)`}`); }
    for (const [name, value] of Object.entries(found)) {
      if (typeof value === 'string' && value.startsWith('data:image/')) writeFileSync(join(resolve(flags.shots), `${sea.toFixed(0)}-${name}`), Buffer.from(value.split(',')[1], 'base64')); else console.log(' ', name, JSON.stringify(value));
    }
    const rounds = Number(flags.rounds ?? 3); if (!rounds) continue;
    const tests = [{ id: 'all', js: 'null' }, { id: 'all again', js: 'null' }, ...(flags.passes ? (await page.eval("(() => { const H = window.__hold; H.log = []; window.breaklineDiagnostics.renderView(H.camera); const all = H.log; H.log = null; const by = new Map(); for (const p of all) if (p.scene !== H.scene) by.set(p.name, [...(by.get(p.name) ?? []), p.target + (p.samples ? ' x' + p.samples : '')]); return [...by]; })()")).map(([name, sizes]) => ({ id: `without the helper picture ${name.replace(/:[^:]*$/, '')} ${sizes.join(' ')}`, js: `(() => { H.skip.add(${JSON.stringify(name)}); return () => H.skip.delete(${JSON.stringify(name)}); })()` })) : []), ...(flags.parts ? (await page.eval('window.__hold.parts()')).filter((p) => p.tris > 1500).map((p) => ({ id: `without ${p.name} [${p.i}] ${p.names[0]?.split(':')[0]} (${Math.round(p.tris / 1000)}k)`, js: `H.hide(H.scene.children[${p.i}])` })) : []), ...(arm.tests ?? [])];
    const run = (test, n) => inPage(`const undo = ${test.js}; try { return H.time(${n}); } finally { undo?.(); }`);
    for (const test of tests) await run(test, 1);
    const broken = await inPage("return R.info.programs.filter((p) => p.diagnostics && !p.diagnostics.runnable).map((p) => String(p.cacheKey).match(/#[^-]*/)?.[0] ?? p.name);");
    if (broken.length) console.log('PROGRAMS THAT DO NOT RUN:', broken.join(' '));
    await sleep(300);
    const reads = Object.fromEntries(tests.map((t) => [t.id, []]));
    const held = holdRides(3, () => {}); rides = { release: () => { held.release(); give(); } };
    for (let round = 0; round < rounds; round += 1) for (const test of tests.map((t) => [Math.random(), t]).sort((x, y) => x[0] - y[0]).map(([, t]) => t)) reads[test.id].push((await run(test, Number(flags.pictures ?? 6)))[0]);
    const sum = await page.eval(FIXED_SUM), awake = held.awake(); held.release();
    console.log(`fixed sum ${sum} ms${sum < BUSY_SUM && !awake ? '' : ` NOT QUIET, throw away (${awake} rides awake)`}`);
    const all = middle([...reads.all, ...reads['all again']]);
    const rows = tests.map((t) => ({ id: t.id, ms: +middle(reads[t.id]).toFixed(2), saves: +(all - middle(reads[t.id])).toFixed(2), reads: reads[t.id].map((r) => +r.toFixed(1)) }));
    for (const row of [...rows].sort((a, b) => b.saves - a.saves)) console.log(`${row.ms.toFixed(2).padStart(6)} ms  saves ${row.saves.toFixed(2).padStart(6)}  ${row.id}`);
    told.push({ sea, all, rows });
  }
  writeFileSync(OUT, `${JSON.stringify(told, null, 1)}\n`);
} catch (error) { console.log(`STOPPED: ${error.message}`); } finally { await page.close(); server.close(); rides.release(); }
process.exit(0);
