// G16 (2026-12-13): the handover between the Wave Lab and a ride, live, at his full address (g16-fps.mjs's), on one load:
// lab -> ride -> lab -> ride (`--seq`), each scene held `--stay` s, his 23:24 camera in the lab, the ride camera on the
// ride, the glow as `--glow`. The sea's clock is sampled from every worker snapshot through the whole run, with the time
// each screen arrived. For each scene: the sea lost (wall time minus sea time, s) over its first 10 s and over the stay,
// counted from its first snapshot, and the seconds whose 0.5 s windows ran under 0.97 of real time; with the guards'
// histories and the canvas size every second.
//   node docs/research/ultra-sea/g16-handover.mjs <out.json> --url=http://127.0.0.1:5251/ --cdp=9431 --preset=ultra
//     [--arm=lab|off] [--seq=lab,ride,lab,ride] [--stay=50] [--glow=off|on] [--swell=Big]
import { readFileSync, writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';

const argv = process.argv.slice(2);
const args = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), 'true'] : [a.slice(2, i), a.slice(i + 1)]; }));
const OUT = argv.find((a) => !a.startsWith('--'));
const BASE = args.url ?? 'http://127.0.0.1:5251/';
const ARM = args.arm ?? 'lab';
const PRESET_NAME = args.preset ?? 'ultra';
const SEQ = (args.seq ?? 'lab,ride,lab,ride').split(',');
const STAY_S = Number(args.stay ?? 50);
const GLOW = (args.glow ?? 'off') === 'on';
const SWELL = args.swell ?? 'Big';
const WIDTH = 1512, HEIGHT = 982;
const HIS = 'canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday';
const FIT = { eye: [-41.9, 120, 130], yaw: 158, pitch: -33.5 };
const SETTINGS = { preset: PRESET_NAME, beachDetail: PRESET_NAME, renderScale: PRESET_NAME === 'ultra' ? 1.25 : 1, nativePixelDensity: true, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'rich', caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'high', glow: GLOW, glowAntialias: 2 };
const LAB = { physical: { spot: 'canyon', source: 'buoy', significantHeight: 2.4, peakPeriod: 14, spread: 0.2, directionDegrees: 0, lab: true }, water: 'graphics', waterLook: 'rich' };

const page = await launch({ url: `${BASE}?diagnostics`, width: WIDTH, height: HEIGHT, port: Number(args.cdp ?? 9431), args: ['--mute-audio'] });
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: readFileSync(new URL('./g16-instrument.js', import.meta.url), 'utf8') });
const run = { date: new Date().toISOString(), base: BASE, arm: ARM, preset: PRESET_NAME, seq: SEQ, staySeconds: STAY_S, glow: GLOW, swell: SWELL, lab: LAB, his: HIS, loadStart: loadavg().map((v) => +v.toFixed(2)), scenes: [] };
const save = () => writeFileSync(OUT, JSON.stringify(run, null, 1));
const onScreen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000);
const now = () => page.eval('performance.now()');
// The canvas and the drawn guard's level each second.
const WATCH = `(() => { window.__g16Sizes = []; clearInterval(window.__g16Watch); window.__g16Watch = setInterval(() => {
  const c = document.querySelector('canvas'), lab = document.querySelector('#app')?.dataset.screen === 'wavelab';
  const g = (lab && window.breaklineLabSeaGuard) || window.breaklineSeaGuard;
  window.__g16Sizes.push([performance.now(), c ? c.width : 0, g ? +g.level.scale.toFixed(3) : 1, lab ? 'lab' : 'ride']); }, 1000); return true; })()`;
try {
  const settings = { graphics: SETTINGS, detected: { preset: PRESET_NAME, water: 'accurate', lowPerformance: false, adapter: 'x' }, gameplay: { showTelemetry: true }, seen: { rideHints: true, lowPerformanceNotice: true } };
  const url = `${BASE}?diagnostics&${HIS}${ARM === 'lab' ? '&guardLab=on' : ''}`;
  await page.eval(`localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settings))}); localStorage.setItem('breakline.wavelab.v1', ${JSON.stringify(JSON.stringify(LAB))}); location.href = ${JSON.stringify(url)}; true`);
  await sleep(1500);
  await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending') && !!window.breaklineDiagnostics`, 120000);
  await page.eval(`(() => { const s = document.createElement('style'); s.textContent = '.ride-telemetry { visibility: hidden !important; }'; document.head.append(s); return true; })()`);
  await sleep(2000);
  await page.eval('window.__w4.start()');
  await page.eval(WATCH);
  for (const scene of SEQ) {
    if (scene === 'lab') {
      await page.click('.tile', 'Wave Lab'); await onScreen('wavelab');
      const at = await now();
      await page.eval(`(() => { const L = window.breaklineLab; L.following = false; const f = L.fly; f.position.set(${FIT.eye.join(',')}); f.yaw = ${FIT.yaw} * Math.PI / 180; f.pitch = ${FIT.pitch} * Math.PI / 180; return true; })()`);
      run.scenes.push({ scene, at });
    } else {
      await page.click('.tile', 'Surf'); await onScreen('surf'); await sleep(600);
      await page.click('.spot-card', 'Canyon'); await sleep(300);
      await page.click('.segmented button', SWELL); await sleep(300);
      await page.click('.button-primary', 'Paddle out'); await onScreen('ride');
      run.scenes.push({ scene, at: await now() });
    }
    await sleep(STAY_S * 1000);
    run.scenes.at(-1).end = await now();
    run.scenes.at(-1).load = loadavg().map((v) => +v.toFixed(2));
    await page.press('Escape'); await onScreen('pause');
    await page.click('button', 'Quit to menu'); await onScreen('menu');
    await sleep(1500);
  }
  await page.eval('window.__w4.stop()');
  const raw = await page.eval(`({ sea: window.__w4.sea, sizes: window.__g16Sizes, history: { ride: window.breaklineSeaGuard?.history ?? [], lab: window.breaklineLabSeaGuard?.history ?? [] } })`);
  run.raw = raw;
  for (const sc of run.scenes) {
    const pts = raw.sea.filter(([t]) => t >= sc.at && t <= sc.end);
    // A new sea's clock jumps (back, or on past its spin-up): keep the points from its last jump (the scene's own sea).
    let from = 0;
    for (let i = 1; i < pts.length; i += 1) if (Math.abs(pts[i][1] - pts[i - 1][1]) > 1) from = i;
    const p = pts.slice(from);
    if (p.length < 2) { sc.result = null; continue; }
    const [t0, s0] = p[0];
    const lostBy = (seconds) => { const end = p.filter(([t]) => t - t0 <= seconds * 1000).at(-1); return +(((end[0] - t0) / 1000) - (end[1] - s0)).toFixed(2); };
    let slow = 0;
    for (let w = t0; w + 500 <= p.at(-1)[0]; w += 500) {
      const a = p.find(([t]) => t >= w), b = p.filter(([t]) => t <= w + 500).at(-1);
      if (a && b && b[0] > a[0] && (b[1] - a[1]) / ((b[0] - a[0]) / 1000) < 0.97) slow += 0.5;
    }
    const sizes = raw.sizes.filter(([t]) => t >= sc.at && t <= sc.end).map(([t, w, scale]) => [+((t - t0) / 1000).toFixed(0), w, scale]);
    sc.result = { firstSnapshotAfterS: +((t0 - sc.at) / 1000).toFixed(2), lost10s: lostBy(10), lostStay: lostBy(STAY_S), slowSeconds: slow, rate: +((p.at(-1)[1] - s0) / ((p.at(-1)[0] - t0) / 1000)).toFixed(3), sizes: sizes.filter((x, i, a) => i === 0 || x[1] !== a[i - 1][1]) };
    console.log(`${sc.scene.padEnd(5)} first snapshot +${sc.result.firstSnapshotAfterS}s  lost ${sc.result.lost10s}s in 10 s, ${sc.result.lostStay}s in ${STAY_S} s  slow ${slow}s  rate ${sc.result.rate}  sizes ${JSON.stringify(sc.result.sizes)}  load ${sc.load[0]}`);
  }
} finally {
  run.loadEnd = loadavg().map((v) => +v.toFixed(2));
  save();
  await page.close();
}
