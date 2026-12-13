// Walk round 5 (round 4's script): frame rate on the beach at his full address (2026-12-13), High then Ultra, the walker
// walking (an arrow) and running (Shift + an arrow), turning every 2.5 s; `ref` adds &walkGait=ref, `smooth`
// &walkGait=smooth.
//   node docs/research/new-rider/beach/walk5/walk-fps.mjs <out.json> [high,ultra] [off|ref|smooth]   (served on 127.0.0.1:5261)
import { writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';
import { launch, sleep } from '../../../../../scripts/browser/cdp.mjs';
const OUT = process.argv[2];
const ORIGIN = 'http://127.0.0.1:5261/';
const HIS = 'canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday' + (process.argv[4] === 'ref' || process.argv[4] === 'smooth' ? `&walkGait=${process.argv[4]}` : '');
const PRESETS_ = (process.argv[3] ?? 'high,ultra').split(',');
const SAMPLE_S = 10;
const page = await launch({ url: `${ORIGIN}?diagnostics`, width: 1512, height: 982, port: 9441, args: ['--mute-audio'] });
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: (await import('node:fs')).readFileSync(new URL('../run/fps-instrument.js', import.meta.url), 'utf8') });
const run = { date: new Date().toISOString(), his: HIS, window: '1512x982', browser: await page.eval(`({ dpr: devicePixelRatio, viewport: innerWidth + 'x' + innerHeight })`), samples: [] };
const SUMMARY = `(() => {
  const P = window.__w4;
  const q = (v, p) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : null; };
  const r = (v) => (v === null || v === undefined ? null : +v.toFixed(3));
  const drawn = P.frames.filter((f) => f.draws > 0);
  const times = drawn.map((f) => f.time).sort((a, b) => a - b);
  const gaps = times.slice(1).map((t, i) => t - times[i]);
  const sea = P.sea;
  const c = document.querySelector('canvas');
  return { drawnFps: times.length > 1 ? +((times.length - 1) / ((times.at(-1) - times[0]) / 1000)).toFixed(1) : null,
    gapP50: r(q(gaps, 0.5)), gapP95: r(q(gaps, 0.95)), gapMax: r(q(gaps, 1)), longGaps: gaps.filter((g) => g > 25).length,
    cpuP50: r(q(drawn.map((f) => f.work), 0.5)), cpuP95: r(q(drawn.map((f) => f.work), 0.95)),
    seaRate: sea.length > 1 ? +((sea.at(-1)[1] - sea[0][1]) / ((sea.at(-1)[0] - sea[0][0]) / 1000)).toFixed(3) : null, seaSamples: sea.length,
    canvas: c ? c.width + 'x' + c.height : null, screen: document.querySelector('#app')?.dataset.screen };
})()`;
const key = (type, code, key, keyCode) => page.send('Input.dispatchKeyEvent', { type, code, key, windowsVirtualKeyCode: keyCode });
const onScreen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000);
try {
  for (const preset of PRESETS_) {
    await page.eval(`location.href = ${JSON.stringify(`${ORIGIN}?diagnostics`)}; true`);
    await sleep(1500);
    await page.waitFor('document.readyState === "complete"', 120000);
    // The preset's own values (Graphics.PRESETS), as choosing it in Settings writes them; the 60 fps cap.
    const graphics = await page.eval(`(async () => { const { PRESETS } = await import('/src/game/Graphics.ts'); return { preset: ${JSON.stringify(preset)}, ...PRESETS[${JSON.stringify(preset)}], frameLimit: 60, glow: false, glowAntialias: 2 }; })()`);
    const settings = { graphics, detected: { preset, water: 'accurate', lowPerformance: false, adapter: 'x' }, seen: { rideHints: true, lowPerformanceNotice: true } };
    await page.eval(`localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settings))}); location.href = ${JSON.stringify(`${ORIGIN}?diagnostics&${HIS}`)}; true`);
    await sleep(1500);
    await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 120000);
    await sleep(2000);
    await page.click('.tile', 'Surf'); await onScreen('surf'); await sleep(600);
    await page.click('.spot-card', 'Canyon'); await sleep(300);
    await page.click('.segmented button', 'Medium'); await sleep(300);
    await page.click('button', 'Walk the beach'); await onScreen('beach');
    await sleep(8000);
    const stored = await page.eval(`JSON.parse(localStorage.getItem('breakline.settings.v1')).graphics`);
    for (const state of ['walking', 'running']) {
      if (state === 'running') await key('keyDown', 'ShiftLeft', 'Shift', 16);
      let dir = 0;
      const arrows = [['ArrowUp', 38], ['ArrowLeft', 37], ['ArrowDown', 40], ['ArrowRight', 39]];
      const press = async (i) => { await key('keyDown', arrows[i][0], arrows[i][0], arrows[i][1]); };
      const release = async (i) => { await key('keyUp', arrows[i][0], arrows[i][0], arrows[i][1]); };
      await press(dir); await sleep(2000);
      await page.eval('window.__w4.start()');
      for (let t = 0; t < SAMPLE_S; t += 2.5) { await sleep(2500); await release(dir); dir = (dir + 1) % 4; await press(dir); }
      await page.eval('window.__w4.stop()');
      await release(dir);
      if (state === 'running') await key('keyUp', 'ShiftLeft', 'Shift', 16);
      await sleep(300);
      const s = await page.eval(SUMMARY);
      run.samples.push({ preset, state, walkGait: process.argv[4] === 'ref' || process.argv[4] === 'smooth' ? process.argv[4] : 'off', ...s, stored: { preset: stored.preset, renderScale: stored.renderScale, beachDetail: stored.beachDetail }, load: loadavg().map((v) => +v.toFixed(2)) });
      writeFileSync(OUT, JSON.stringify(run, null, 1));
      console.log(`${preset} ${state} walkGait=${process.argv[4] === 'ref' || process.argv[4] === 'smooth' ? process.argv[4] : 'off'}: fps ${s.drawnFps} gap ${s.gapP50}/${s.gapP95} ms (max ${s.gapMax}, ${s.longGaps} over 25) cpu ${s.cpuP50}/${s.cpuP95} ms sea ${s.seaRate} ${s.canvas} ${s.screen} load ${loadavg()[0].toFixed(1)}`);
    }
    const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 70 });
    writeFileSync(OUT.replace(/\.json$/, `-${preset}.jpg`), Buffer.from(data, 'base64'));
    await page.press('Escape'); await sleep(800);
  }
} finally { writeFileSync(OUT, JSON.stringify(run, null, 1)); await page.close(); }
