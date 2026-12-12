// Frame-gap round (2026-12-12): one long, continuous session at his address on one preset, sampled back to back,
// with every rAF callback kept raw for an offline replay of the 60 fps cap (replay.mjs). After G13b's g13b-fps.mjs
// (docs/research/water-look-g13): the same settings, address and page flow to the ride camera, but one load held for
// --minutes instead of short ABBA loads. Each sample (--sample seconds) logs the drawn frames and their gaps, the
// callbacks, the main-thread and (with --gpu) GPU ms per drawn frame, the sea's rate, the guard's level, the JS heap and
// listeners (CDP Performance.getMetrics), live WebGL objects, the machine's load, thermal and power notes and the CPU of
// this Chrome's processes. Raw callbacks go to <out>.raw.jsonl, one line per sample.
// Interventions while it runs: write one JSON command to --control=<file>; it is read after each sample, done and
// deleted: {"cmd":"reload"} (the same address again, back to the ride), {"cmd":"newchrome"} (close Chrome, open a fresh
// one, back to the ride), {"cmd":"freeze","seconds":150} (the page frozen, so the GPU and the page idle, then resumed
// without a reload), {"cmd":"scale","index":2} (the sea guard's ladder step, i.e. a lower render scale, then a resize),
// {"cmd":"stop"}.
//   node docs/research/frame-gaps-2026-12-12/frame-gaps.mjs <out.json> --url=http://127.0.0.1:5241/ --cdp=9421
//     --preset=ultra [--minutes=25] [--sample=10] [--swell=Medium] [--rideWait=20] [--gpu] [--control=<file>]
//     [--extra=&frameCap=lock] [--survey=<loads>: no ride; each load's first callbacks and two samples on the menu]
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';

const argv = process.argv.slice(2);
const args = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), 'true'] : [a.slice(2, i), a.slice(i + 1)]; }));
const OUT = argv.find((a) => !a.startsWith('--'));
const RAW = OUT.replace(/\.json$/, '') + '.raw.jsonl';
const BASE = args.url ?? 'http://127.0.0.1:5241/';
const CDP = Number(args.cdp ?? 9421);
const PRESET_NAME = args.preset ?? 'ultra';
const MINUTES = Number(args.minutes ?? 25);
const SAMPLE_S = Number(args.sample ?? 10);
const SWELL = args.swell ?? 'Medium';
const RIDE_WAIT_S = Number(args.rideWait ?? 20);
const GPU = args.gpu === 'true';
const CONTROL = args.control;
const WIDTH = 1512, HEIGHT = 982;
// His address (the round's brief), with A2 in it.
const HIS = 'canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft';
// The preset as g13b-fps.mjs sets it: written to the page's settings in localStorage before the load (his own
// settings live only on his port's origin). Glow is the preset's (off).
const SETTINGS = { preset: PRESET_NAME, beachDetail: PRESET_NAME, renderScale: PRESET_NAME === 'ultra' ? 1.25 : 1, nativePixelDensity: true, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'rich', caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'high', glow: false, glowAntialias: 2 };
const STORED = { graphics: SETTINGS, detected: { preset: PRESET_NAME, water: 'accurate', lowPerformance: false, adapter: 'x' }, gameplay: { showTelemetry: true }, seen: { rideHints: true, lowPerformanceNotice: true } };
// --extra: switches added to his address for an arm (e.g. `&frameCap=lock`).
const EXTRA = args.extra ?? '';
const URL_HIS = `${BASE}?diagnostics&${HIS}${EXTRA}`;

const sh = (c, a) => { try { return execFileSync(c, a, { encoding: 'utf8' }).trim(); } catch { return ''; } };
/** This Chrome's processes (found by the debugging port, then its profile folder): summed %CPU and RSS, by kind. */
const chromeNow = () => {
  const rows = sh('ps', ['-axo', 'pid=,pcpu=,rss=,command=']).split('\n');
  const main = rows.find((r) => r.includes(`--remote-debugging-port=${CDP}`) && !r.includes('Helper'));
  const profile = main && /--user-data-dir=(\S+)/.exec(main)?.[1];
  if (!profile) return null;
  const out = {};
  for (const r of rows) {
    if (!r.includes(profile)) continue;
    const m = /^\s*(\d+)\s+([\d.]+)\s+(\d+)\s+(.*)$/.exec(r);
    if (!m) continue;
    const type = /--type=(\S+)/.exec(m[4])?.[1] ?? 'browser';
    const kind = type === 'utility' ? (/--utility-sub-type=(\S+)/.exec(m[4])?.[1]?.split('.').pop() ?? 'utility') : type;
    out[kind] = out[kind] ?? { cpu: 0, rssMB: 0, n: 0 };
    out[kind].cpu = +(out[kind].cpu + Number(m[2])).toFixed(1);
    out[kind].rssMB = Math.round(out[kind].rssMB + Number(m[3]) / 1024);
    out[kind].n += 1;
  }
  return out;
};
const machineNow = () => {
  const ps = sh('ps', ['-axo', 'pcpu=,comm=']).split('\n').map((l) => { const m = /^\s*([\d.]+)\s+(.*)$/.exec(l); return m ? [Number(m[1]), m[2]] : null; }).filter(Boolean);
  const top = ps.sort((x, y) => y[0] - x[0]).slice(0, 6).map(([p, c]) => `${p} ${c.split('/').pop()}`);
  return {
    at: new Date().toISOString(), load: loadavg().map((v) => +v.toFixed(2)),
    power: sh('pmset', ['-g', 'batt']).split('\n').slice(0, 2).join(' | '),
    therm: sh('pmset', ['-g', 'therm']).split('\n').filter((l) => l.trim()).join(' | '),
    topCpu: top, chrome: chromeNow(),
  };
};

const run = { date: new Date().toISOString(), base: BASE, his: HIS, extra: EXTRA, preset: PRESET_NAME, settings: SETTINGS, swell: SWELL, window: `${WIDTH}x${HEIGHT}`, sampleSeconds: SAMPLE_S, gpu: GPU, minutes: MINUTES, machineStart: machineNow(), events: [], samples: [] };
const save = () => writeFileSync(OUT, JSON.stringify(run, null, 1));
writeFileSync(RAW, '');
const event = (kind, extra = {}) => { const e = { kind, at: new Date().toISOString(), wall: Date.now(), ...extra }; run.events.push(e); save(); console.log(`[${e.at}] ${kind} ${JSON.stringify(extra)}`); };

let page;
const onScreen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000);
const instrument = () => `window.__FG_OPTS = ${JSON.stringify({ gpu: GPU })};\n${readFileSync(new URL('./frame-instrument.js', import.meta.url), 'utf8')}`;

async function openChrome() {
  page = await launch({ url: `${BASE}?diagnostics`, width: WIDTH, height: HEIGHT, port: CDP, args: ['--mute-audio'] });
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: instrument() });
  await page.send('Performance.enable', { timeDomain: 'timeTicks' });
  run.browser = await page.eval(`({ dpr: devicePixelRatio, viewport: innerWidth + 'x' + innerHeight, ua: navigator.userAgent })`);
}

/** Load his address with the preset, then Surf, the Canyon, the swell, Paddle out: the ride camera. */
async function toRide() {
  await page.eval(`localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(STORED))}); location.href = ${JSON.stringify(URL_HIS)}; true`);
  await sleep(1500);
  await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending') && !!window.breaklineDiagnostics`, 120000);
  await page.eval(`(() => { const s = document.createElement('style'); s.textContent = '.ride-telemetry { visibility: hidden !important; }'; document.head.append(s); return true; })()`);
  await sleep(2000);
  await page.click('.tile', 'Surf'); await onScreen('surf'); await sleep(600);
  await page.click('.spot-card', 'Canyon'); await sleep(300);
  await page.click('.segmented button', SWELL); await sleep(300);
  await page.click('.button-primary', 'Paddle out'); await onScreen('ride');
  event('ride', { timeOrigin: await page.eval('performance.timeOrigin') });
  await sleep(RIDE_WAIT_S * 1000);
}

const PULL = `(() => {
  const P = window.__fg;
  const r4 = (v) => Math.round(v * 1e4) / 1e4;
  const f = P.frames;
  const c = document.querySelector('canvas');
  const g = window.breaklineSeaGuard;
  return {
    t: f.map((x) => r4(x.time)), at: f.map((x) => r4(x.at)), work: f.map((x) => Math.round(x.work * 100) / 100),
    draws: f.map((x) => x.draws), gpu: P.gpuOn ? f.map((x) => (x.gpu === undefined ? null : Math.round(x.gpu * 1000) / 1000)) : null,
    sea: P.sea.map(([w, s]) => [r4(w), Math.round(s * 1e4) / 1e4]),
    canvas: c ? c.width + 'x' + c.height : null, screen: document.querySelector('#app')?.dataset.screen ?? null,
    guard: g ? { level: g.level, step: g.step, events: g.history.length, last: g.history.at(-1) ?? null } : null,
    gl: { ...P.gl }, timer: P.timer, gpuDisjoint: P.gpuDisjoint, now: performance.now(),
    memory: performance.memory ? { used: performance.memory.usedJSHeapSize, total: performance.memory.totalJSHeapSize } : null,
    hidden: document.hidden,
  };
})()`;

const q = (v, p) => { const s = v.filter((x) => x !== null && x !== undefined).sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : null; };
const r3 = (v) => (v === null || v === undefined ? null : +v.toFixed(3));
/** The sample's numbers from its raw callbacks (replay.mjs does the cap's replay from the same raw lines). */
function summarize(raw) {
  const n = raw.t.length;
  const intervals = raw.t.slice(1).map((t, i) => t - raw.t[i]);
  const vsync = q(intervals, 0.5) ?? 1000 / 120;
  const drawnIdx = raw.draws.map((d, i) => (d > 0 ? i : -1)).filter((i) => i >= 0);
  const dt = drawnIdx.map((i) => raw.t[i]);
  const gaps = dt.slice(1).map((t, i) => t - dt[i]);
  const hist = { 1: 0, 2: 0, 3: 0, '4+': 0 };
  for (const g of gaps) { const k = Math.round(g / vsync); hist[k >= 4 ? '4+' : Math.max(1, k)] += 1; }
  const cbHist = { 1: 0, 2: 0, '3+': 0 };
  for (const g of intervals) { const k = Math.round(g / vsync); cbHist[k >= 3 ? '3+' : Math.max(1, k)] += 1; }
  const work = drawnIdx.map((i) => raw.work[i]);
  const gpu = raw.gpu ? drawnIdx.map((i) => raw.gpu[i]).filter((x) => x !== null) : [];
  const late = raw.t.map((t, i) => raw.at[i] - t);
  const sea = raw.sea;
  return {
    callbacks: n, drawnFrames: dt.length,
    drawnFps: dt.length > 1 ? +((dt.length - 1) / ((dt.at(-1) - dt[0]) / 1000)).toFixed(2) : null,
    vsyncMs: r3(vsync), cbIntervalP05: r3(q(intervals, 0.05)), cbIntervalP95: r3(q(intervals, 0.95)), cbHist,
    gapHist: hist, gapP50: r3(q(gaps, 0.5)), gapP95: r3(q(gaps, 0.95)), gapMax: r3(q(gaps, 1)), over25: gaps.filter((g) => g > 25).length,
    cpuWorkP50: r3(q(work, 0.5)), cpuWorkP95: r3(q(work, 0.95)), gpuP50: r3(q(gpu, 0.5)), gpuP95: r3(q(gpu, 0.95)), gpuN: gpu.length,
    callbackLateP50: r3(q(late, 0.5)), callbackLateP95: r3(q(late, 0.95)),
    drawsP50: q(drawnIdx.map((i) => raw.draws[i]), 0.5),
    seaRate: sea.length > 1 ? +((sea.at(-1)[1] - sea[0][1]) / ((sea.at(-1)[0] - sea[0][0]) / 1000)).toFixed(3) : null,
  };
}

async function metrics() {
  const { metrics: m } = await page.send('Performance.getMetrics');
  const o = Object.fromEntries(m.map((x) => [x.name, x.value]));
  return { heapUsedMB: +(o.JSHeapUsedSize / 1048576).toFixed(1), heapTotalMB: +(o.JSHeapTotalSize / 1048576).toFixed(1), listeners: o.JSEventListeners, nodes: o.Nodes, documents: o.Documents, taskS: +o.TaskDuration.toFixed(2), scriptS: +o.ScriptDuration.toFixed(2), gcS: o.MajorGCDuration !== undefined ? +((o.MajorGCDuration ?? 0) + (o.MinorGCDuration ?? 0)).toFixed(3) : null };
}

async function control() {
  if (!CONTROL || !existsSync(CONTROL)) return false;
  let cmd;
  try { cmd = JSON.parse(readFileSync(CONTROL, 'utf8')); } catch { return false; }
  rmSync(CONTROL, { force: true });
  event('control', cmd);
  if (cmd.cmd === 'stop') return true;
  if (cmd.cmd === 'reload') { await toRide(); }
  if (cmd.cmd === 'newchrome') { await page.close(); await sleep(2000); await openChrome(); await toRide(); }
  if (cmd.cmd === 'freeze') {
    await page.send('Page.setWebLifecycleState', { state: 'frozen' });
    event('frozen', { machine: machineNow() });
    await sleep((cmd.seconds ?? 150) * 1000);
    await page.send('Page.setWebLifecycleState', { state: 'active' });
    event('resumed', { machine: machineNow() });
    await sleep(3000);
  }
  if (cmd.cmd === 'scale') {
    await page.eval(`(() => { const g = window.breaklineSeaGuard; g.index = ${Number(cmd.index)}; window.dispatchEvent(new Event('resize')); return g.level; })()`);
    await sleep(2000);
  }
  return false;
}

/**
 * --survey=N: N loads of his address, each held on the menu for two --sample samples (the sea is drawn behind the
 * menu), with the game loop's first callbacks: where each load's cap clock starts between the display's frames.
 */
async function survey(n) {
  for (let load = 0; load < n; load += 1) {
    await page.eval(`localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(STORED))}); location.href = ${JSON.stringify(URL_HIS)}; true`);
    await sleep(1500);
    await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending') && !!window.breaklineDiagnostics`, 120000);
    const first = await page.eval('window.__fg.first.map((f) => [Math.round(f.time * 1e4) / 1e4, Math.round(f.at * 1e4) / 1e4, f.draws])');
    event('load', { load, first: first.slice(0, 12) });
    for (let k = 0; k < 2; k += 1) {
      const wallStart = Date.now();
      await page.eval('window.__fg.start()');
      await sleep(SAMPLE_S * 1000);
      await page.eval('window.__fg.stop()');
      const raw = await page.eval(PULL);
      const s = summarize(raw);
      const row = { i: run.samples.length, load, wallStart, at: new Date(wallStart).toISOString(), ...s, screen: raw.screen, canvas: raw.canvas, guard: raw.guard, machine: { load: loadavg().map((v) => +v.toFixed(2)) } };
      run.samples.push(row);
      appendFileSync(RAW, JSON.stringify({ i: row.i, load, wallStart, first, t: raw.t, at: raw.at, work: raw.work, draws: raw.draws, gpu: raw.gpu, sea: raw.sea }) + '\n');
      save();
      console.log(`load ${load} #${row.i} ${row.at.slice(11, 19)} fps ${s.drawnFps} gaps ${JSON.stringify(s.gapHist)} p95 ${s.gapP95} ${raw.screen} ${raw.canvas}`);
    }
  }
}

try {
  await openChrome();
  event('chrome', { browser: run.browser });
  if (args.survey) { await survey(Number(args.survey)); throw Object.assign(new Error('survey done'), { done: true }); }
  await toRide();
  const end = Date.now() + MINUTES * 60000;
  let index = 0;
  while (Date.now() < end) {
    const wallStart = Date.now();
    await page.eval('window.__fg.start()');
    await sleep(SAMPLE_S * 1000);
    await page.eval('window.__fg.stop()');
    if (GPU) { await sleep(150); await page.eval('window.__fg.flushGpu()'); }
    const raw = await page.eval(PULL);
    const s = summarize(raw);
    const m = await metrics();
    const machine = machineNow();
    const row = { i: index, wallStart, at: new Date(wallStart).toISOString(), ...s, canvas: raw.canvas, screen: raw.screen, guard: raw.guard, gl: raw.gl, timer: raw.timer, gpuDisjoint: raw.gpuDisjoint, page: m, memory: raw.memory, hidden: raw.hidden, machine };
    run.samples.push(row);
    appendFileSync(RAW, JSON.stringify({ i: index, wallStart, t: raw.t, at: raw.at, work: raw.work, draws: raw.draws, gpu: raw.gpu, sea: raw.sea }) + '\n');
    save();
    const ch = machine.chrome ? Object.entries(machine.chrome).map(([k, v]) => `${k} ${v.cpu}`).join(', ') : '';
    console.log(`#${index} ${row.at.slice(11, 19)} fps ${s.drawnFps} gaps ${JSON.stringify(s.gapHist)} p95 ${s.gapP95} >25 ${s.over25} cb ${s.callbacks} ${JSON.stringify(s.cbHist)} vsync ${s.vsyncMs} cpu ${s.cpuWorkP50}/${s.cpuWorkP95} gpu ${s.gpuP50}/${s.gpuP95} sea ${s.seaRate} guard ${raw.guard?.level?.scale}/${raw.guard?.step} heap ${m.heapUsedMB} lis ${m.listeners} gl ${raw.gl.Buffer}/${raw.gl.Texture}/${raw.gl.Program} ${raw.screen} load ${machine.load[0]} [${ch}]`);
    index += 1;
    if (await control()) break;
  }
} catch (error) {
  if (!error.done) throw error;
} finally {
  run.machineEnd = machineNow();
  save();
  await page?.close();
}
