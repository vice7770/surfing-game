// G9 stills (scratch, not committed): the Canyon from the ride camera at a time of day, with his full ride address
// (without the sea guard, which reacts to the stills' manual stepping), `rippleKeep` off and then on in the same frame.
// Then a sweep of the water's clock over one flow-map period (2 s, 1/30 s steps), off and on, measuring the near
// water's fine contrast: the mean luminance step between neighbouring pixels in two patches beside the rider.
// Usage: node stills.mjs <out-dir> <dawn|midday|sunset> [warm s] [size]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, sleep } from '../wt/ride-look-legs/scripts/browser/cdp.mjs';

const [out, time, warmArg = '25', size = 'big'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const ADDRESS = 'canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6'
  + '&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=on&bedDetail=on&causticSun=on&thinFoam=on'
  + '&faceStreaks=on&waterGlow=on&tubeShade=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress';
const url = `http://127.0.0.1:${process.env.G9_PORT ?? 5207}/?inpage&lookStills&diagnostics&compute=gpu&${ADDRESS}`;
const page = await launch({ url, width: 1280, height: 720, port: Number(process.env.G9_CDP ?? 9377) });
await page.waitFor('!!(window.breaklineStills && window.breaklineDiagnostics)', 300000);
console.log(await page.eval(`breaklineStills.start({ spot: 'canyon', size: ${JSON.stringify(size)}, time: ${JSON.stringify(time)} })`));
await page.eval(`breaklineDiagnostics.setTimeOfDay(${JSON.stringify(time)})`);
await sleep(4000);
console.log('sea', await page.eval(`breaklineStills.advance(${Number(warmArg)})`));
await sleep(1500);
const result = await page.eval(`(async () => {
  const rk = await import('/src/scene/water/rippleKeep.ts');
  const H = breaklineDiagnostics, cam = H.mode.camera.camera, u = H.water.materialUniforms.waterTime;
  const t0 = u.value;
  const shots = [];
  for (const mode of ['off', 'on']) {
    rk.setRippleKeep(mode);
    H.renderView(cam); H.renderView(cam); H.renderView(cam);
    shots.push([mode, H.canvas.toDataURL('image/jpeg', 0.92), rk.rippleKeepMode.value, rk.rippleKeepProgramKey()]);
  }
  // The sweep: two patches of near water beside the rider, at the canvas's own pixels.
  const W = H.canvas.width, Hh = H.canvas.height;
  const c = document.createElement('canvas'); c.width = W; c.height = Hh;
  const x = c.getContext('2d', { willReadFrequently: true });
  const patches = [[0.03, 0.66, 0.28, 0.30], [0.69, 0.66, 0.28, 0.30]].map(([px, py, pw, ph]) =>
    [Math.round(px * W), Math.round(py * Hh), Math.round(pw * W), Math.round(ph * Hh)]);
  const fine = () => {
    let sum = 0, n = 0;
    for (const [px, py, pw, ph] of patches) {
      const d = x.getImageData(px, py, pw, ph).data;
      const L = new Float32Array(pw * ph);
      for (let i = 0; i < pw * ph; i += 1) L[i] = 0.2126 * d[4 * i] + 0.7152 * d[4 * i + 1] + 0.0722 * d[4 * i + 2];
      for (let yy = 0; yy < ph - 1; yy += 1) for (let xx = 0; xx < pw - 1; xx += 1) {
        const i = yy * pw + xx;
        sum += Math.abs(L[i + 1] - L[i]) + Math.abs(L[i + pw] - L[i]); n += 1;
      }
    }
    return sum / n;
  };
  const sweep = {};
  for (const mode of ['off', 'on']) {
    rk.setRippleKeep(mode);
    H.renderView(cam);
    const row = [];
    for (let k = 0; k < 60; k += 1) {
      u.value = t0 + k / 30;
      H.renderView(cam); H.renderView(cam);
      x.drawImage(H.canvas, 0, 0);
      row.push(Number(fine().toFixed(3)));
    }
    sweep[mode] = row;
  }
  u.value = t0;
  rk.setRippleKeep('off');
  H.renderView(cam);
  return { shots, sweep, patches, canvas: [W, Hh], t0, sea: breaklineStills.time() };
})()`);
for (const [mode, data] of result.shots.map((s) => [s[0], s[1]])) writeFileSync(join(out, `${time}-${mode}.jpg`), Buffer.from(data.split(',')[1], 'base64'));
const summary = (row) => {
  const min = Math.min(...row), max = Math.max(...row), mean = row.reduce((a, b) => a + b, 0) / row.length;
  return { min: +min.toFixed(3), max: +max.toFixed(3), mean: +mean.toFixed(3), swingPct: +(100 * (max - min) / mean).toFixed(1) };
};
const report = { time, size, modes: result.shots.map((s) => ({ asked: s[0], applied: s[2], programKey: s[3] })), canvas: result.canvas,
  patches: result.patches, t0: result.t0, sea: result.sea, off: summary(result.sweep.off), on: summary(result.sweep.on), sweep: result.sweep };
writeFileSync(join(out, `${time}-sweep.json`), `${JSON.stringify(report, null, 1)}\n`);
console.log(JSON.stringify({ time, modes: report.modes, off: report.off, on: report.on, sea: report.sea }));
await page.close();
process.exit(0);
