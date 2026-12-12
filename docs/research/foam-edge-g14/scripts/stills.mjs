// G14: stills from his camera (round G13's fit of his 23:24 frame) at given sea times, on the lookStills page at his
// address (the GPU sea in the game's worker, High), the Canyon at a size, seed 1. W4's stills.mjs, his camera only.
//   node docs/research/foam-edge-g14/scripts/stills.mjs --url http://127.0.0.1:5243/ --size big --times 366.3,383.9 --out <dir> --tag after [--strip 0.0333,12] [--port 9423]
// --strip dt,n: after each time, n more frames dt s apart (the run-up's flicker).
import { mkdirSync, writeFileSync } from 'node:fs';
import { launch } from '../../../../scripts/browser/cdp.mjs';
const option = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : fallback; };
const BASE = option('url', 'http://127.0.0.1:5243/');
const SIZE = option('size', 'big');
const OUT = option('out');
const TAG = option('tag', 'x');
const TIMES = option('times').split(',').map(Number);
const STRIP = option('strip')?.split(',').map(Number);
const [W, H] = [1280, 802];
const HIS = 'canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural';
// --extra: more switches after his address, e.g. bandReach=lens.
const search = `?inpage&lookStills&diagnostics&compute=gpu&graphics=high&${HIS}${option('extra') ? `&${option('extra')}` : ''}`;
mkdirSync(OUT, { recursive: true });
const page = await launch({ url: `${BASE}${search}`, width: W, height: H, port: Number(option('port', 9423)), args: ['--mute-audio'] });
const log = { size: SIZE, search, shots: [] };
try {
  await page.waitFor('!!(window.breaklineStills && window.breaklineDiagnostics)', 60000);
  log.started = await page.eval(`breaklineStills.start({ spot: 'canyon', size: ${JSON.stringify(SIZE)} })`);
  log.sun = await page.eval('breaklineStills.sun(0.8, -15)');
  await page.eval(`(() => {
    const D = breaklineDiagnostics, m = D.mode;
    D.resize(${W}, ${H});
    const camera = m.camera.camera.clone();
    window.g14 = {
      shoot(eye, target, fov) {
        camera.fov = fov; camera.aspect = ${W} / ${H}; camera.near = 0.1; camera.far = 3000; camera.updateProjectionMatrix();
        camera.position.set(eye[0], eye[1], eye[2]); camera.lookAt(target[0], target[1], target[2]); camera.updateMatrixWorld(true);
        D.renderView(camera); D.renderView(camera);
        return D.canvas.toDataURL('image/jpeg', 0.92);
      },
      tier: () => m.host.snapshot.status.compute,
      clipped: () => m.host.snapshot.rollerCount,
    };
    return true;
  })()`);
  const [a, b] = [(158 * Math.PI) / 180, (-33.5 * Math.PI) / 180];
  const eye = [-41.9, 120, 130];
  const f = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
  const target = eye.map((v, i) => v + 100 * f[i]);
  const shoot = async (name, t) => {
    const url = await page.eval(`g14.shoot(${JSON.stringify(eye)}, ${JSON.stringify(target)}, 56)`);
    const file = `${TAG}-${name}.jpg`;
    writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64'));
    log.shots.push({ file, seaTime: +t.toFixed(3) });
  };
  let t = (await page.eval('breaklineStills.time()')).seaTime;
  log.seaStart = t;
  log.tier = await page.eval('g14.tier()');
  for (const at of TIMES) {
    while (t < at - 0.1) t = await page.eval(`breaklineStills.advance(0.2)`);
    await shoot(`${at.toFixed(1)}`, t);
    if (STRIP) for (let k = 1; k <= STRIP[1]; k += 1) { t = await page.eval(`breaklineStills.advance(${STRIP[0]})`); await shoot(`${at.toFixed(1)}-s${String(k).padStart(2, '0')}`, t); }
  }
} finally {
  writeFileSync(`${OUT}/${TAG}-log.json`, JSON.stringify(log));
  await page.close();
}
console.log(`${TAG} ${SIZE}: tier ${log.tier}; ${log.shots.map((s) => `${s.file}@${s.seaTime}`).join(' ')}`);
