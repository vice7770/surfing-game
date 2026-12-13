// G16 (2026-12-13): Ultra's slow sea. The frame rate and the sea's rate, live, at his full address on his ride build,
// with `?guardLab=on` against off, at the 60 fps cap, on High or Ultra (`--preset`). After G15's g15-fps.mjs
// (docs/research/water-look-g15), with these changes:
// - his whole address as the round's brief quotes it, in both arms; the arm adds `&guardLab=on`;
// - the Wave Lab first, on a fresh load, so the guard starts at the player's own level there (G15 found its level
//   carried from the ride decided the result); his pulled-back camera (G13's fit of his 23:24 frame), then a camera
//   filled by the steepest face (G15's face camera, re-aimed each second); then the ride camera (Surf, Canyon);
// - the Canyon at Big in both: Surf's Big swell, and the same swell's buoy values in the lab;
// - per sample also the sea step's whole time and its wait for the GPU's result (p50/p95), and the guard's history.
//   node docs/research/ultra-sea/g16-fps.mjs <out.json> --url=http://127.0.0.1:5251/ --cdp=9431 --preset=ultra
//     [--arms=off,lab] [--rounds=2] [--sample=15] [--settle=8] [--swell=Big] [--states=off,on] [--rideWait=20]
//     [--labWait=40] [--cams=his,face,ride,walk] [--shots=<folder>]
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';

const argv = process.argv.slice(2);
const args = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), 'true'] : [a.slice(2, i), a.slice(i + 1)]; }));
const OUT = argv.find((a) => !a.startsWith('--'));
const BASE = args.url ?? 'http://127.0.0.1:5251/';
const ARMS = (args.arms ?? 'off,lab').split(',');
const PRESET_NAME = args.preset ?? 'ultra';
const ROUNDS = Number(args.rounds ?? 2);
const SAMPLE_S = Number(args.sample ?? 15);
const SETTLE_S = Number(args.settle ?? 8);
const SWELL = args.swell ?? 'Big';
const STATES = (args.states ?? 'off,on').split(',');
const CAMS = (args.cams ?? 'his,face,ride').split(',');
// G16d: states per camera, e.g. --camStates=face:off,on;ride:off,on (others take --states); --tail=S stays S s at the
// face camera after the lab's samples on the last round (how long the guard stays below full size); --labAgain goes
// back to the lab after the ride for one sample at his camera.
const CAM_STATES = Object.fromEntries((args.camStates ?? '').split(';').filter(Boolean).map((e) => { const [c, v] = e.split(':'); return [c, v.split(',')]; }));
const TAIL_S = Number(args.tail ?? 0);
const LAB_AGAIN = args.labAgain !== undefined;
const SHOTS = args.shots;
const RIDE_WAIT_S = Number(args.rideWait ?? 20);
const LAB_WAIT_S = Number(args.labWait ?? 40);
const WIDTH = 1512, HEIGHT = 982;
// His full address, as the round's brief quotes it.
const HIS = 'canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday';
const ARM_PARAM = { off: '', lab: '&guardLab=on' };
// G16b: arms of other settings, `--armSpec='{"name": {"param": "&x=y", "graphics": {...}, "detected": "high", "noGuard": true}}'`:
// URL parameters added, graphics values over the preset's (preset 'custom' takes its surfer detail from `detected`), and
// `noGuard` takes `seaGuard=on` out of his address so the scale stays where the settings put it.
const ARM_SPEC = JSON.parse(args.armSpec ?? '{}');
// G13's fit of his 23:24 frame.
const FIT = JSON.parse(args.fit ?? '{"eye":[-41.9,120,130],"yaw":158,"pitch":-33.5}');
const FACE_BOX = JSON.parse(args.faceBox ?? '[-150,200,-260,-40]');
const SETTINGS = { preset: PRESET_NAME, beachDetail: PRESET_NAME, renderScale: PRESET_NAME === 'ultra' ? 1.25 : 1, nativePixelDensity: true, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'rich', caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'high', glow: false, glowAntialias: 2 };
// The lab at the Canyon's Big: Surf's Big swell as buoy values (SurfConditions.ts SWELLS.big; the lab squares it to the beach).
const LAB = { physical: { spot: 'canyon', source: 'buoy', significantHeight: 2.4, peakPeriod: 14, spread: 0.2, directionDegrees: 0, lab: true }, water: 'graphics', waterLook: 'rich' };
const sh = (c, a) => { try { return execFileSync(c, a, { encoding: 'utf8' }).trim(); } catch { return ''; } };
const machineNow = () => {
  const ps = sh('ps', ['-axo', 'pcpu,comm']).split('\n').slice(1).map((l) => { const m = /^\s*([\d.]+)\s+(.*)$/.exec(l); return m ? [Number(m[1]), m[2]] : null; }).filter(Boolean);
  const top = ps.sort((x, y) => y[0] - x[0]).slice(0, 6).map(([p, c]) => `${p} ${c.split('/').pop()}`);
  // The busiest processes and the power source are looked at during the run, not kept in the committed file.
  void top;
  return { at: new Date().toISOString(), load: loadavg().map((v) => +v.toFixed(2)) };
};

const page = await launch({ url: `${BASE}?diagnostics`, width: WIDTH, height: HEIGHT, port: Number(args.cdp ?? 9431), args: ['--mute-audio'] });
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: readFileSync(new URL('./g16-instrument.js', import.meta.url), 'utf8') });
const browser = await page.eval(`({ dpr: devicePixelRatio, viewport: innerWidth + 'x' + innerHeight, ua: navigator.userAgent })`);
const run = { date: new Date().toISOString(), base: BASE, his: HIS, preset: PRESET_NAME, fit: FIT, faceBox: FACE_BOX, swell: SWELL, lab: LAB, window: `${WIDTH}x${HEIGHT}`, browser, sampleSeconds: SAMPLE_S, settleSeconds: SETTLE_S, rideWaitSeconds: RIDE_WAIT_S, labWaitSeconds: LAB_WAIT_S, states: STATES, machineStart: machineNow(), samples: [] };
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
  // G16: in the Wave Lab with ?guardLab=on, the lab's own guard is the one drawn.
  const g = (document.querySelector('#app')?.dataset.screen === 'wavelab' && window.breaklineLabSeaGuard) || window.breaklineSeaGuard;
  return {
    callbacks: P.frames.length, drawnFrames: drawn.length,
    drawnFps: times.length > 1 ? +((times.length - 1) / ((times.at(-1) - times[0]) / 1000)).toFixed(1) : null,
    drawnGapP50: r(q(gaps, 0.5)), drawnGapP95: r(q(gaps, 0.95)), drawnGapMax: r(q(gaps, 1)), longGaps: gaps.filter((g) => g > 25).length, gapsOver50: gaps.filter((g) => g > 50).length,
    displayIntervalP50: r(q(P.intervals, 0.5)),
    cpuWorkP50: r(q(drawn.map((f) => f.work), 0.5)), cpuWorkP95: r(q(drawn.map((f) => f.work), 0.95)), drawsP50: q(drawn.map((f) => f.draws), 0.5),
    seaRate: sea.length > 1 ? +((sea.at(-1)[1] - sea[0][1]) / ((sea.at(-1)[0] - sea[0][0]) / 1000)).toFixed(3) : null, seaSamples: sea.length, seaTime: sea.length ? r(sea.at(-1)[1]) : null,
    seaStepsPerS: sea.length > 1 ? +((sea.length - 1) / ((sea.at(-1)[0] - sea[0][0]) / 1000)).toFixed(1) : null,
    stepMsP50: r(q(P.step.map((s) => s[0]), 0.5)), stepMsP95: r(q(P.step.map((s) => s[0]), 0.95)),
    waitMsP50: r(q(P.step.map((s) => s[1]), 0.5)), waitMsP95: r(q(P.step.map((s) => s[1]), 0.95)),
    waitOver10: P.step.length ? r(P.step.filter((s) => s[1] >= 10).length / P.step.length) : null,
    canvas: c ? c.width + 'x' + c.height : null,
    glow: !!window.breaklineDiagnostics.glow(),
    guard: g ? { level: g.level, step: g.step, speed: g.speed === undefined ? null : r(g.speed) } : null,
    guardLab: new URLSearchParams(location.search).get('guardLab') ?? 'off',
  };
})()`;

const HISTORY = `(() => { const h = (g) => (g?.history ?? []).map((e) => ({ ...e, t: +(e.wallMs / 1000).toFixed(2) })); return { ride: h(window.breaklineSeaGuard), lab: h(window.breaklineLabSeaGuard) }; })()`;

const AIM = {
  his: `(() => { clearInterval(window.__g16Face); const L = window.breaklineLab; L.following = false; const f = L.fly; f.position.set(${FIT.eye.join(',')}); f.yaw = ${FIT.yaw} * Math.PI / 180; f.pitch = ${FIT.pitch} * Math.PI / 180; return { cam: 'his' }; })()`,
  // G15's face camera (g15-face-probe.js.txt): 5 m along the crest, 9.5 m shoreward and 3.5 m above the steepest
  // seaward-facing slope over water at least 2.5 m deep, looking at it. Re-aimed every second (a local search ahead of
  // the last face, else the whole box), so the camera stays on a face as it runs in.
  face: `(() => {
    clearInterval(window.__g16Face);
    const L = window.breaklineLab, m = window.breaklineDiagnostics.mode, height = (x, z) => m.host.heightAt(x, z), bed = (x, z) => m.host.bedAt(x, z);
    const BOX = ${JSON.stringify(FACE_BOX)};
    const find = (x0, x1, z0, z1) => {
      let face = null;
      for (let x = x0; x <= x1; x += 2) for (let z = z0; z <= z1; z += 1) {
        if (height(x, z) - bed(x, z) < 2.5) continue;
        const s = height(x, z - 0.5) - height(x, z + 0.5);
        if (!face || s > face.s) face = { x, z, s };
      }
      return face;
    };
    const aim = (face) => {
      const fy = height(face.x, face.z);
      const eye = L.fly.position.clone().set(face.x - 5, Math.max(height(face.x - 5, face.z + 9.5) + 1.5, fy + 3.5), face.z + 9.5);
      L.fly.lookAt(eye, eye.clone().set(face.x, fy + 0.4, face.z - 6));
    };
    L.following = false;
    let face = find(...BOX);
    aim(face);
    const first = { x: face.x, z: face.z, deg: +(Math.atan(face.s) * 180 / Math.PI).toFixed(1) };
    const log = window.__g16FaceLog = [first.deg];
    window.__g16Face = setInterval(() => {
      let next = find(face.x - 20, face.x + 20, face.z - 8, face.z + 20);
      if (!next || next.s < 0.15) next = find(...BOX);
      if (!next) return;
      face = next;
      log.push(+(Math.atan(face.s) * 180 / Math.PI).toFixed(1));
      aim(face);
    }, 1000);
    return { cam: 'face', ...first };
  })()`,
};

async function shot(name) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  // The lab's and the ride's panels hidden for the still only.
  await page.eval(`(() => { const s = document.createElement('style'); s.id = 'g16-shot'; s.textContent = '.lab-toolbar, .lab-info, .lab-hint, .lab-panel { visibility: hidden !important; }'; document.head.append(s); return true; })()`);
  await sleep(200);
  const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
  writeFileSync(`${SHOTS}/${name}.jpg`, Buffer.from(data, 'base64'));
  await page.eval(`(() => { document.getElementById('g16-shot')?.remove(); return true; })()`);
}

async function sampleStates(arm, camera, round, label = camera) {
  const states = CAM_STATES[label] ?? CAM_STATES[camera] ?? STATES;
  for (const state of round % 2 ? [...states].reverse() : states) {
    await page.eval(`(() => { window.breaklineDiagnostics.setGlow(${state === 'on'}); return true; })()`);
    const aim = AIM[camera] ? await page.eval(AIM[camera]) : { cam: camera };
    await sleep(SETTLE_S * 1000);
    // G16c: the sample's span on the page's clock (the guard's history `t`), to tell a dip from the guard's own move.
    const span = { fromT: await page.eval('(() => { window.__w4.start(); return +(performance.now() / 1000).toFixed(2); })()') };
    await sleep(SAMPLE_S * 1000);
    span.toT = await page.eval('(() => { window.__w4.stop(); return +(performance.now() / 1000).toFixed(2); })()');
    await sleep(300);
    const s = await page.eval(SUMMARY);
    if (camera === 'face') aim.faceDegDuringSample = await page.eval('(window.__g16FaceLog ?? []).slice(-' + SAMPLE_S + ')');
    run.samples.push({ arm, camera: label, glow: state, round, aim, ...s, span, machine: { load: loadavg().map((v) => +v.toFixed(2)) } });
    save();
    if (round === 0) await shot(`${PRESET_NAME}-${arm}-${label}-glow${state}`);
    console.log(`${arm.padEnd(4)} ${label.padEnd(5)} glow ${state.padEnd(3)} r${round}  fps ${s.drawnFps}  gap p95 ${s.drawnGapP95} max ${s.drawnGapMax} (${s.longGaps} >25, ${s.gapsOver50} >50)  sea ${s.seaRate} (${s.seaStepsPerS}/s, step ${s.stepMsP50}/${s.stepMsP95}, wait ${s.waitMsP50}/${s.waitMsP95})  ${s.canvas}  guard ${s.guard ? `${s.guard.step} x${s.guard.level.scale.toFixed(2)}${s.guard.level.cap60 ? ' cap' : ''}` : '-'}  load ${loadavg()[0].toFixed(1)}`);
  }
}

const onScreen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000);
try {
  for (let round = 0; round < ROUNDS; round += 1) {
    for (const arm of round % 2 ? [...ARMS].reverse() : ARMS) {
      const spec = ARM_SPEC[arm] ?? {};
      const settings = { graphics: { ...SETTINGS, ...(spec.graphics ?? {}) }, detected: { preset: spec.detected ?? PRESET_NAME, water: 'accurate', lowPerformance: false, adapter: 'x' }, gameplay: { showTelemetry: true }, seen: { rideHints: true, lowPerformanceNotice: true } };
      const his = spec.noGuard ? HIS.replace('&seaGuard=on', '') : HIS;
      const url = `${BASE}?diagnostics&${his}${spec.param ?? ARM_PARAM[arm] ?? ''}`;
      run.armSpec = ARM_SPEC;
      run.samples.push({ arm, round, marker: 'load', machine: machineNow() });
      await page.eval(`localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settings))}); localStorage.setItem('breakline.wavelab.v1', ${JSON.stringify(JSON.stringify(LAB))}); location.href = ${JSON.stringify(url)}; true`);
      await sleep(1500);
      await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending') && !!window.breaklineDiagnostics`, 120000);
      await page.eval(`(() => { const s = document.createElement('style'); s.textContent = '.ride-telemetry { visibility: hidden !important; }'; document.head.append(s); return true; })()`);
      await sleep(2000);
      const labCams = CAMS.filter((c) => c !== 'ride' && c !== 'walk');
      if (labCams.length) {
        await page.click('.tile', 'Wave Lab'); await onScreen('wavelab');
        await sleep(LAB_WAIT_S * 1000);
        for (const cam of labCams) await sampleStates(arm, cam, round);
        if (TAIL_S > 0 && round === ROUNDS - 1) {
          if (AIM.face) await page.eval(AIM.face);
          const tail = [];
          for (let t = 0; t < TAIL_S; t += 5) {
            await sleep(5000);
            tail.push(await page.eval(`(() => { const g = window.breaklineLabSeaGuard; return g ? { t: +(performance.now() / 1000).toFixed(2), step: g.step, scale: g.level.scale } : null; })()`));
          }
          run.samples.push({ arm, round, marker: 'tail', tail });
        }
        run.samples.push({ arm, round, marker: 'lab', lab: await page.eval(`(() => { const s = JSON.parse(localStorage.getItem('breakline.wavelab.v1') ?? 'null'); return s ? s.physical : null; })()`), history: await page.eval(HISTORY) });
        save();
        await page.press('Escape'); await onScreen('pause');
        await page.click('button', 'Quit to menu'); await onScreen('menu');
      }
      await page.eval('(() => { clearInterval(window.__g16Face); return true; })()');
      if (CAMS.includes('ride')) {
        await page.click('.tile', 'Surf'); await onScreen('surf'); await sleep(600);
        await page.click('.spot-card', 'Canyon'); await sleep(300);
        await page.click('.segmented button', SWELL); await sleep(300);
        await page.click('.button-primary', 'Paddle out'); await onScreen('ride');
        await sleep(RIDE_WAIT_S * 1000);
        await sampleStates(arm, 'ride', round);
        run.samples.push({ arm, round, marker: 'ride', history: await page.eval(HISTORY) });
        save();
        await page.press('Escape'); await onScreen('pause');
        await page.click('button', 'Quit to menu'); await onScreen('menu');
        if (LAB_AGAIN) {
          await page.click('.tile', 'Wave Lab'); await onScreen('wavelab');
          await sleep(20000);
          await sampleStates(arm, 'his', round, 'his-again');
          run.samples.push({ arm, round, marker: 'lab-again', history: await page.eval(HISTORY) });
          save();
          await page.press('Escape'); await onScreen('pause');
          await page.click('button', 'Quit to menu'); await onScreen('menu');
        }
      }
      if (CAMS.includes('walk')) {
        // The beach walk (`?beachWalk=run`), as walk round 4's walk-fps.mjs drives it: an arrow held, turning every 2.5 s;
        // running adds Shift. The glow as the run's first state.
        await page.click('.tile', 'Surf'); await onScreen('surf'); await sleep(600);
        await page.click('.spot-card', 'Canyon'); await sleep(300);
        await page.click('.segmented button', SWELL); await sleep(300);
        await page.click('button', 'Walk the beach'); await onScreen('beach');
        await page.eval(`(() => { window.breaklineDiagnostics.setGlow(${STATES[0] === 'on'}); return true; })()`);
        await sleep(RIDE_WAIT_S * 1000);
        const key = (type, code, keyName, keyCode) => page.send('Input.dispatchKeyEvent', { type, code, key: keyName, windowsVirtualKeyCode: keyCode });
        const arrows = [['ArrowUp', 38], ['ArrowLeft', 37], ['ArrowDown', 40], ['ArrowRight', 39]];
        for (const state of ['walking', 'running']) {
          if (state === 'running') await key('keyDown', 'ShiftLeft', 'Shift', 16);
          let dir = 0;
          await key('keyDown', arrows[dir][0], arrows[dir][0], arrows[dir][1]); await sleep(2000);
          await page.eval('window.__w4.start()');
          for (let t = 0; t < SAMPLE_S; t += 2.5) {
            await sleep(2500);
            await key('keyUp', arrows[dir][0], arrows[dir][0], arrows[dir][1]); dir = (dir + 1) % 4;
            await key('keyDown', arrows[dir][0], arrows[dir][0], arrows[dir][1]);
          }
          await page.eval('window.__w4.stop()');
          await key('keyUp', arrows[dir][0], arrows[dir][0], arrows[dir][1]);
          if (state === 'running') await key('keyUp', 'ShiftLeft', 'Shift', 16);
          await sleep(300);
          const w = await page.eval(SUMMARY);
          run.samples.push({ arm, camera: 'walk', state, glow: STATES[0], round, ...w, machine: { load: loadavg().map((v) => +v.toFixed(2)) } });
          save();
          console.log(`${arm.padEnd(4)} walk  ${state.padEnd(8)} fps ${w.drawnFps}  gap p95 ${w.drawnGapP95} (${w.longGaps} >25)  sea ${w.seaRate} (${w.seaStepsPerS}/s, step ${w.stepMsP50}/${w.stepMsP95}, wait ${w.waitMsP50}/${w.waitMsP95})  cpu ${w.cpuWorkP50}  ${w.canvas}  guard ${w.guard ? `${w.guard.step} x${w.guard.level.scale.toFixed(2)}` : '-'}  load ${loadavg()[0].toFixed(1)}`);
        }
        run.samples.push({ arm, round, marker: 'walk', history: await page.eval(HISTORY) });
        save();
        await shot(`${PRESET_NAME}-${arm}-walk`);
      }
    }
  }
} finally {
  run.machineEnd = machineNow();
  save();
  await page.close();
}
