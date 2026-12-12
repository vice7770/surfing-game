// G13b (2026-12-12): runs an in-page probe on the held sea, as G13 did: the `lookStills` page at his address plus the
// shifted middle and the foam fix (and `&mapEdge=natural`), the GPU sea, the Canyon's Practice swell (the Wave Lab's
// default), the midday sun, the sea stepped to `--hold` s of sea time and then held (the worker idle). The probe's
// text is evaluated as an async function body with `ARGS` and the helper `g13cam(eye, target, fov)` in scope; the
// images it returns (data URLs) and the rest of its result go to `--out`.
//
//   node docs/research/water-look-g13/g13b-held.mjs --probe g13b-options-probe.js.txt --args '{…}' --out <folder>
//     [--url http://127.0.0.1:5251/] [--cdp 9431] [--graphics high] [--extra '&farWater=band'] [--hold 274.2]
//
// Phase 1 (the colour options): `--probe g13b-options-probe.js.txt --args "$(cat g13b-options-args.json)"`.
// Phase 2 (the far water): `--probe g13b-far-probe.js.txt`, once with `--graphics high` and once with `--graphics ultra`.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';
import { launch } from '../../../scripts/browser/cdp.mjs';

const option = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : fallback; };
const BASE = option('url', 'http://127.0.0.1:5251/');
const PORT = Number(option('cdp', 9431));
const OUT = option('out');
const PROBE = option('probe');
const ARGS = JSON.parse(option('args', '{}'));
const HOLD = Number(option('hold', 274.2));
const GRAPHICS = option('graphics', 'high');
if (!OUT || !PROBE) throw new Error('--out <folder> --probe <file>');
// His address (fps-pair.mjs's, which carries `&mapEdge=natural`), plus his ride build's two new switches that draw.
const HIS = 'canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural';
const search = `?inpage&lookStills&diagnostics&compute=gpu&graphics=${GRAPHICS}&${HIS}&canyonMiddle=shifted&bandReach=lens&climbUnder=on${option('extra', '')}`;
mkdirSync(OUT, { recursive: true });
const probe = readFileSync(new URL(PROBE, import.meta.url), 'utf8');

const [W, H] = [1280, 802];
const page = await launch({ url: `${BASE}${search}`, width: W, height: H, port: PORT, args: ['--mute-audio'] });
const log = { search, graphics: GRAPHICS, hold: HOLD, probe: PROBE, args: ARGS, startedAt: new Date().toISOString(), load: loadavg().map((v) => +v.toFixed(2)) };
try {
  await page.waitFor('!!(window.breaklineStills && window.breaklineDiagnostics)', 60000);
  log.started = await page.eval(`breaklineStills.start({ spot: 'canyon', size: 'practice' })`);
  log.sun = await page.eval('breaklineStills.sun(0.8, -15)');
  let t = (await page.eval('breaklineStills.time()')).seaTime;
  log.seaStart = t;
  while (t < HOLD - 0.05) t = await page.eval(`breaklineStills.advance(${Math.min(5, Math.max(0.04, HOLD - t)).toFixed(2)})`);
  log.seaHeld = t;
  log.tier = (await page.eval('breaklineStills.time()')).tier;
  await page.eval(`(() => {
    const D = breaklineDiagnostics;
    window.g13cam = (eye, target, fov) => {
      const c = D.mode.camera.camera.clone();
      c.fov = fov; c.near = 0.1; c.far = 3000; c.position.set(eye[0], eye[1], eye[2]); c.lookAt(target[0], target[1], target[2]);
      c.updateProjectionMatrix(); c.updateMatrixWorld(true);
      return c;
    };
    return true;
  })()`);
  const result = await page.eval(`(async () => { const ARGS = ${JSON.stringify(ARGS)}; ${probe}\n})()`);
  const { images = {}, ...rest } = result ?? {};
  for (const [name, url] of Object.entries(images)) writeFileSync(`${OUT}/${name}`, Buffer.from(url.split(',')[1], 'base64'));
  log.result = rest;
  log.images = Object.keys(images);
} finally {
  log.endedAt = new Date().toISOString();
  log.loadEnd = loadavg().map((v) => +v.toFixed(2));
  writeFileSync(`${OUT}/log.json`, JSON.stringify(log, null, 1));
  await page.close();
}
console.log(`${log.started}; tier ${log.tier}; sea held at ${log.seaHeld?.toFixed(2)} s; ${log.images?.length ?? 0} images; ${JSON.stringify(log.result).slice(0, 400)}`);
