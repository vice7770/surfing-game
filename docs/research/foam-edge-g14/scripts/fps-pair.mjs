// canyon-middle W4 (2026-12-12): the frame rate of version B against an arm of `?canyonMiddle`, live, at the owner's
// address on High at the 60 fps cap. After round G13's B1 driver (docs/research/water-look-g13 on claude/look-g13):
// the same page flow, settings and cameras, with the arms as page loads in an ABBA order and no GPU timers.
// Each load: the ride camera (Surf, Canyon, the swell, an idle rider in the line-up), then his pulled-back camera (Wave
// Lab, the fly camera at G13's fit of his 23:24 frame). At each camera the glow states in turn (off: the round's line;
// on: his address as he rides it), each settled, then sampled. Per sample: the drawn frames per second, the frame
// intervals, the main thread's ms per drawn frame, the sea's rate (sea seconds per wall second, from the worker's
// status), the canvas and the sea guard's level.
//   G14: node docs/research/foam-edge-g14/scripts/fps-pair.mjs <out.json> --arms=before,after,lens --states=on [--before=<origin>] [--after=<origin>]
//   (W4's driver:) [--rounds=2]
//     [--sample=10] [--settle=3] [--swell=Medium] [--states=off,on] [--cdp=9421] [--rideWait=20] [--labWait=40: seconds of sea
//     before the first sample at each camera, so waves are breaking in view] [--shots=<folder>: a picture of each arm's
//     two cameras after its first samples, to check what was timed]
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';
import { launch, sleep } from '../../../../scripts/browser/cdp.mjs';

const argv = process.argv.slice(2);
const args = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), 'true'] : [a.slice(2, i), a.slice(i + 1)]; }));
const OUT = argv.find((a) => !a.startsWith('--'));
const BASE = args.url ?? 'http://127.0.0.1:5241/';
// G14: the arms are two builds on two dev servers: before (the branch's start) and after (the fix).
const ARMS = (args.arms ?? 'before,after').split(',');
const ORIGIN = { before: args.before ?? 'http://127.0.0.1:5244/', after: args.after ?? 'http://127.0.0.1:5243/' };
// G14's (c): the after build with `?bandReach=lens` added to his address.
ORIGIN.lens = ORIGIN.after;
const EXTRA = { lens: '&bandReach=lens' };
const ROUNDS = Number(args.rounds ?? 2);
const SAMPLE_S = Number(args.sample ?? 10);
const SETTLE_S = Number(args.settle ?? 3);
const SWELL = args.swell ?? 'Medium';
const STATES = (args.states ?? 'off,on').split(',');
const SHOTS = args.shots;
const RIDE_WAIT_S = Number(args.rideWait ?? 20);
const LAB_WAIT_S = Number(args.labWait ?? 40);
const WIDTH = 1512, HEIGHT = 982;
// The owner's address, as the round's brief quotes it.
const HIS = 'canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural';
// G13's fit of his 23:24 frame.
const FIT = JSON.parse(args.fit ?? '{"eye":[-41.9,120,130],"yaw":158,"pitch":-33.5}');
const HIGH = { preset: 'high', renderScale: 1, nativePixelDensity: true, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'rich', caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'high', glow: false, glowAntialias: 2 };
const sh = (c, a) => { try { return execFileSync(c, a, { encoding: 'utf8' }).trim(); } catch { return ''; } };
const machineNow = () => {
  const ps = sh('ps', ['-axo', 'pcpu,comm']).split('\n').slice(1).map((l) => { const m = /^\s*([\d.]+)\s+(.*)$/.exec(l); return m ? [Number(m[1]), m[2]] : null; }).filter(Boolean);
  const top = ps.sort((x, y) => y[0] - x[0]).slice(0, 6).map(([p, c]) => `${p} ${c.split('/').pop()}`);
  return { at: new Date().toISOString(), load: loadavg().map((v) => +v.toFixed(2)), power: sh('pmset', ['-g', 'batt']).split('\n').slice(0, 2).join(' | '), topCpu: top };
};

const page = await launch({ url: `${ORIGIN[ARMS[0]]}?diagnostics`, width: WIDTH, height: HEIGHT, port: Number(args.cdp ?? 9423), args: ['--mute-audio'] });
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: readFileSync(new URL('./fps-instrument.js', import.meta.url), 'utf8') });
const browser = await page.eval(`({ dpr: devicePixelRatio, viewport: innerWidth + 'x' + innerHeight, ua: navigator.userAgent })`);
const run = { date: new Date().toISOString(), base: BASE, his: HIS, fit: FIT, swell: SWELL, window: `${WIDTH}x${HEIGHT}`, browser, sampleSeconds: SAMPLE_S, settleSeconds: SETTLE_S, rideWaitSeconds: RIDE_WAIT_S, labWaitSeconds: LAB_WAIT_S, states: STATES, machineStart: machineNow(), samples: [] };
const save = () => writeFileSync(OUT, JSON.stringify(run, null, 1));

const SUMMARY = `(() => {
  const P = window.__w4;
  const q = (v, p) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : null; };
  const r = (v) => (v === null || v === undefined ? null : +v.toFixed(3));
  const drawn = P.frames.filter((f) => f.draws > 0);
  const times = drawn.map((f) => f.time).sort((a, b) => a - b);
  const gaps = times.slice(1).map((t, i) => t - times[i]);
  const sea = P.sea;
  const c = document.querySelector('canvas');
  return {
    callbacks: P.frames.length, drawnFrames: drawn.length,
    drawnFps: times.length > 1 ? +((times.length - 1) / ((times.at(-1) - times[0]) / 1000)).toFixed(1) : null,
    drawnGapP50: r(q(gaps, 0.5)), drawnGapP95: r(q(gaps, 0.95)), drawnGapMax: r(q(gaps, 1)), longGaps: gaps.filter((g) => g > 25).length,
    displayIntervalP50: r(q(P.intervals, 0.5)),
    cpuWorkP50: r(q(drawn.map((f) => f.work), 0.5)), cpuWorkP95: r(q(drawn.map((f) => f.work), 0.95)), drawsP50: q(drawn.map((f) => f.draws), 0.5),
    seaRate: sea.length > 1 ? +((sea.at(-1)[1] - sea[0][1]) / ((sea.at(-1)[0] - sea[0][0]) / 1000)).toFixed(3) : null, seaSamples: sea.length, seaTime: sea.length ? r(sea.at(-1)[1]) : null,
    canvas: c ? c.width + 'x' + c.height : null,
    glow: !!window.breaklineDiagnostics.glow(),
    guard: window.breaklineSeaGuard ? { level: window.breaklineSeaGuard.level, step: window.breaklineSeaGuard.step } : null,
    search: location.search.includes('canyonMiddle') ? new URLSearchParams(location.search).get('canyonMiddle') : 'none',
  };
})()`;

async function shot(arm, camera, round) {
  if (!SHOTS || round > 0) return;
  mkdirSync(SHOTS, { recursive: true });
  const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 });
  writeFileSync(`${SHOTS}/${arm}-${camera}.jpg`, Buffer.from(data, 'base64'));
}

async function sampleStates(arm, camera, round) {
  for (const state of round % 2 ? [...STATES].reverse() : STATES) {
    await page.eval(`(() => { window.breaklineDiagnostics.setGlow(${state === 'on'}); return true; })()`);
    if (camera === 'his') await page.eval(`(() => { const f = window.breaklineLab.fly; f.position.set(${FIT.eye.join(',')}); f.yaw = ${FIT.yaw} * Math.PI / 180; f.pitch = ${FIT.pitch} * Math.PI / 180; return true; })()`);
    await sleep(SETTLE_S * 1000);
    await page.eval('window.__w4.start()');
    await sleep(SAMPLE_S * 1000);
    await page.eval('window.__w4.stop()');
    await sleep(300);
    const s = await page.eval(SUMMARY);
    run.samples.push({ arm, camera, glow: state, round, ...s, machine: { load: loadavg().map((v) => +v.toFixed(2)) } });
    save();
    console.log(`${arm.padEnd(7)} ${camera.padEnd(5)} glow ${state.padEnd(3)} r${round}  fps ${s.drawnFps}  gap ${s.drawnGapP50}/${s.drawnGapP95} ms (max ${s.drawnGapMax}, ${s.longGaps} over 25)  cpu ${s.cpuWorkP50}/${s.cpuWorkP95} ms  sea ${s.seaRate}  ${s.canvas}  guard ${JSON.stringify(s.guard)}  build ${arm}  load ${loadavg()[0].toFixed(1)}`);
  }
}

const onScreen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000);
try {
  for (let round = 0; round < ROUNDS; round += 1) {
    for (const arm of round % 2 ? [...ARMS].reverse() : ARMS) {
      const settings = { graphics: HIGH, detected: { preset: 'high', water: 'accurate', lowPerformance: false, adapter: 'x' }, gameplay: { showTelemetry: true }, seen: { rideHints: true, lowPerformanceNotice: true } };
      const url = `${ORIGIN[arm]}?diagnostics&${HIS}${EXTRA[arm] ?? ''}`;
      // Settings are kept per origin: open the arm's origin first, then write them there.
      await page.eval(`location.href = ${JSON.stringify(`${ORIGIN[arm]}?diagnostics`)}; true`);
      await sleep(1500);
      await page.waitFor('document.readyState === "complete"', 120000);
      run.samples.push({ arm, round, marker: 'load', machine: machineNow() });
      await page.eval(`localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settings))}); location.href = ${JSON.stringify(url)}; true`);
      await sleep(1500);
      await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending') && !!window.breaklineDiagnostics`, 120000);
      await page.eval(`(() => { const s = document.createElement('style'); s.textContent = '.ride-telemetry { visibility: hidden !important; }'; document.head.append(s); return true; })()`);
      await sleep(2000);
      // The ride camera.
      await page.click('.tile', 'Surf'); await onScreen('surf'); await sleep(600);
      await page.click('.spot-card', 'Canyon'); await sleep(300);
      await page.click('.segmented button', SWELL); await sleep(300);
      await page.click('.button-primary', 'Paddle out'); await onScreen('ride');
      await sleep(RIDE_WAIT_S * 1000);
      await sampleStates(arm, 'ride', round);
      await shot(arm, 'ride', round);
      await page.press('Escape'); await onScreen('pause');
      await page.click('button', 'Quit to menu'); await onScreen('menu');
      // His pulled-back camera.
      await page.click('.tile', 'Wave Lab'); await onScreen('wavelab');
      await sleep(LAB_WAIT_S * 1000);
      await sampleStates(arm, 'his', round);
      await shot(arm, 'his', round);
      run.samples.push({ arm, round, marker: 'lab', lab: await page.eval(`(() => { const s = JSON.parse(localStorage.getItem('breakline.wavelab.v1') ?? 'null'); return s ? s.physical : 'the default: the Canyon, practice'; })()`) });
      await page.press('Escape'); await onScreen('pause');
      await page.click('button', 'Quit to menu'); await onScreen('menu');
    }
  }
} finally {
  run.machineEnd = machineNow();
  save();
  await page.close();
}
