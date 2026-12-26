// What the menu's own test (Auto) sees and says on this machine, or on a weaker one (dev only).
//   node docs/research/m1-30fps-2026-12-25/menu.mjs <arms.json> <out.json> --only=name[,name] [--spots=canyon,reef] [--runs=1] [--as=1.4x1.25] [--then=ride,walk] [--seconds=12]
//   ... --hold [--seconds=8]   no test: the arm's own values (a preset and `graphics`) in the menu, for what a menu's picture and step cost
// An arm: { name, address, dir?, saved? } for the test (`saved`: the settings in the browser before it; none is a fresh profile), { name, address, preset, graphics }
// for `--hold`. `--then` plays on with the values the test chose: the Canyon, Medium swell, wave 7232.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { HEADLESS, WAVE, holdRides, settingsOf, takeTurn } from './lib.mjs';
import { IN_PAGE, WATER_MS, at, busy, ownPicture, serveWeaker, weaken } from './weaker.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [ARMS, OUT] = argv.filter((a) => !a.startsWith('--'));
const names = flags.only.split(','), arms = JSON.parse(readFileSync(ARMS, 'utf8')).filter((a) => names.includes(a.name));
const [processor, card] = (flags.as ?? '1x1').split('x').map(Number);
const SECONDS = Number(flags.seconds ?? (flags.hold ? 8 : 12));
/** The spots of the menu in its own order (`SURF_SPOTS`): chance picks the first one. The Canyon keeps the wave of all other samples. */
const SPOTS = ['pool', 'beach', 'point', 'reef', 'canyon', 'padang'];
const inPage = (spot) => (spot === 'canyon' ? IN_PAGE : IN_PAGE.replace(`(${WAVE} - 1 + 0.1) / 9999`, `(${SPOTS.indexOf(spot)} + 0.5) / 6`))
  + `(() => { const K = window.__weak, said = console.info.bind(console); K.auto = []; console.info = (...a) => { if (a[0] === 'Auto benchmark') K.auto.push(JSON.parse(a[1])); said(...a); };
    setInterval(() => { if (!K.per) return; try { K.loops = K.per[JSON.parse(localStorage.getItem('breakline.settings.v1')).graphics.waterLook]; } catch { /* not yet */ } K.tell(K.water); }, 200); })();`;

const give = takeTurn('menu'), rides = holdRides(25, give), all = [];
const line = (what, r) => console.log(`${what}: ${r.pictures} pictures, ${r.rate.toFixed(1)} a second (slowest 1 %: ${r.slowest.toFixed(1)}), later than 40 ms ${(100 * r.late).toFixed(1)} %, picture ${r.picture} (${r.picture90}) ms, sea ${r.sea.toFixed(3)}, step ${r.step} of it waiting ${r.wait}, own ${r.own} (${r.own90}), fixed sum ${r.sum}${r.busy ? `, busy: ${r.busy}` : ''}`);
async function sample(page, seconds) {
  await page.eval('(() => { const K = window.__weak; K.pictures = []; K.marks = []; K.on = true; return true; })()'); await sleep(seconds * 1000);
  const rows = await page.eval('(() => { const K = window.__weak; K.on = false; return K.pictures; })()'), sum = (await page.eval('window.__weak.fixed()'))[1];
  const col = (f, q = 0.5) => +at(rows.map(f), q).toFixed(1), gaps = rows.slice(1).map((p, i) => p[0] - rows[i][0]).sort((a, b) => b - a), worst = gaps.slice(0, Math.max(1, Math.round(gaps.length / 100))), wall = (rows.at(-1)[0] - rows[0][0]) / 1000;
  return { pictures: rows.length, rate: gaps.length / wall, slowest: (1000 * worst.length) / worst.reduce((a, b) => a + b, 0), late: gaps.filter((g) => g > 40).length / gaps.length, picture: col((p) => p[1]), picture90: col((p) => p[1], 0.9), sea: (rows.at(-1)[5] - rows[0][5]) / wall, step: col((p) => p[6]), wait: col((p) => p[7]), own: col((p) => p[6] - p[7]), own90: col((p) => p[6] - p[7], 0.9), sum, busy: busy() };
}
let server, page;
try {
  for (const arm of arms) for (const spot of (flags.spots ?? 'canyon').split(',')) for (let run = 0; run < Number(flags.runs ?? 1); run += 1) {
    server = await serveWeaker(resolve(flags.dir ?? arm.dir ?? 'dist'));
    page = await launch({ url: `${server.origin}build.json`, width: 1440, height: 810, port: 9477, args: ['--mute-audio', ...HEADLESS] });
    const onScreen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000);
    const open = async (saved) => {
      await page.eval(`${saved ? `localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(saved))})` : 'localStorage.clear()'}; location.href = ${JSON.stringify(`${server.origin}?diagnostics&${arm.address.replace(/^\?/, '')}&n=`)} + Math.random(); true`).catch(() => {});
      await sleep(1500);
      await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 120000);
    };
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: inPage(spot) });
    const what = `${arm.name} ${spot} ${processor}x${card} run ${run + 1}`, told = { arm: arm.name, spot, as: `${processor}x${card}`, run };
    if (flags.hold) {
      await open(settingsOf(arm)); await sleep(2000);
      if (processor > 1 || card > 1) { await weaken(page, processor, card, await ownPicture(page, sleep)); await sleep(1500); }
      Object.assign(told, await sample(page, SECONDS)); line(what, told);
    } else {
      // The weaker card's part is worked out for Medium's picture and for Low's: the test goes from one to the other.
      let slow;
      if (processor > 1 || card > 1) {
        const per = {};
        for (const preset of ['medium', 'low']) { await open(settingsOf({ preset, graphics: { glow: false } })); await sleep(1500); const { perLoop, own } = await ownPicture(page, sleep); per[preset === 'medium' ? 'rich' : 'classic'] = Math.round(((card - 1) * own) / perLoop); per.water = Math.round(((card - 1) * WATER_MS) / perLoop); }
        slow = per;
      }
      await open(arm.saved);
      if (slow) { await page.send('Emulation.setCPUThrottlingRate', { rate: processor }); await page.eval(`(() => { const K = window.__weak; K.water = { slow: ${processor}, loops: ${slow.water} }; K.per = ${JSON.stringify(slow)}; return true; })()`); }
      await page.waitFor(`window.__weak.auto.some((a) => a.verdict)`, 90000);
      const auto = await page.eval('window.__weak.auto'), last = auto.at(-1);
      Object.assign(told, last, { notice: await page.eval(`document.querySelector('.notice h2')?.textContent ?? null`), sum: (await page.eval('window.__weak.fixed()'))[1] });
      console.log(`${what}: ${last.verdict.preset}, limit ${last.verdict.frameLimit ?? 60}, water ${last.verdict.water}${told.notice ? `, notice "${told.notice}"` : ''}, fixed sum ${told.sum}\n  ${last.seen.map((s) => `${s.values}: late ${(100 * s.late).toFixed(1)} %, sea ${s.seaRate?.toFixed(3)}, step ${s.workerMs?.toFixed(1)}${s.pictureMs ? `, picture ${s.pictureMs.toFixed(1)}, own work ${s.ownMs.toFixed(1)}, water ${s.waterMs.toFixed(1)}, a ride would need ${s.needs.toFixed(1)}` : ''}`).join('\n  ')}`);
      for (const place of (flags.then ?? '').split(',').filter(Boolean)) {
        if (place !== flags.then.split(',')[0]) { await open(await page.eval(`JSON.parse(localStorage.getItem('breakline.settings.v1'))`)); if (slow) await page.eval(`(() => { const K = window.__weak; K.water = { slow: ${processor}, loops: ${slow.water} }; K.per = ${JSON.stringify(slow)}; return true; })()`); }
        await page.click('.tile', 'Surf'); await onScreen('surf'); await sleep(400);
        await page.click('.spot-card', 'Canyon'); await sleep(200); await page.click('.segmented button', 'Medium'); await sleep(200);
        if (place === 'walk') { await page.click('button', 'Walk the beach'); await onScreen('beach'); } else { await page.click('.button-primary', 'Paddle out'); await onScreen('ride'); }
        await page.waitFor(`!document.querySelector('.is-scene-pending')`, 120000); await sleep(8000);
        told[place] = await sample(page, SECONDS); line(`  ${place}`, told[place]);
      }
    }
    all.push(told); writeFileSync(OUT, `${JSON.stringify(all)}\n`);
    await page.close(); server.close(); page = undefined;
  }
} catch (error) { console.log('STOPPED', error.message); } finally { await page?.close(); server?.close(); rides.release(); }
process.exit(0);
