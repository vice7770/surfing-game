// canyon-middle (round W4, 2026-12-12): stills of version B's middle from his camera and from a rider's height, on a set.
//
// One arm a run (one Chrome at a time): the `lookStills` page at his address (the sea in the game's worker on the GPU
// tier, as he rides it), the Canyon at a size, seed 1. The sea is stepped 0.2 s at a time; the white at the middle
// peak's tip (the sea's foam channel, x 31 ± 8 m) is followed, and at each first white there (a set wave starting to
// break at the tip, seaward of z −75) the frame is shot from every camera, then again 3 s and 6 s later. `--times` shoots
// at given sea times instead (the arm's events, for B and the other arm beside it at the same moments).
//
//   node docs/research/canyon-middle-2026-12-12/stills.mjs --url http://127.0.0.1:5241/ --arm joined --out <folder> [--size medium] [--until 150] [--times 268.66,271.66,… --names e4-plus0,e4-plus3,…] [--port 9421]
//
// Cameras: `his` is round G13's fit of his 23:24 frame (eye (−41.9, 120, 130), yaw 158°, pitch −33.5°, fov 56°);
// `lineup` stands at his line-up (the upcoast take-off, x −112, z −128), eyes 1.7 m above the water there, looking across
// the bowl at the middle through a long lens (fov 18°: the middle is 143 m away); `channel` stands in the channel beside
// the bowl (x −12, z −104), eyes 1.7 m above the water, looking along the shore across the middle (fov 30°).
// The sun is the game's midday.
import { mkdirSync, writeFileSync } from 'node:fs';
import { launch } from '../../../scripts/browser/cdp.mjs';

const option = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : fallback; };
const BASE = option('url', 'http://127.0.0.1:5241/');
const ARM = option('arm', 'b');
// The middle peak's tip, where its first white is watched: x 31, 41 with 'shifted', 51 with 'whole'.
const TIP = Number(option('tip', ARM === 'shifted' ? 41 : ARM === 'whole' ? 51 : 31));
const OUT = option('out');
const SIZE = option('size', 'medium');
// Seconds of sea after the page's spin-up: the scan's length, and the first second an event may start.
const UNTIL = Number(option('until', 150));
const FROM = Number(option('from', 5));
const TIMES = option('times')?.split(',').map(Number);
const PORT = Number(option('port', 9421));
const [W, H] = [1280, 802];
const HIS = 'canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural';
const search = `?inpage&lookStills&diagnostics&compute=gpu&graphics=high&${option('address', HIS)}${ARM === 'b' ? '' : `&canyonMiddle=${ARM}`}`;
if (!OUT) throw new Error('--out <folder>');
mkdirSync(OUT, { recursive: true });

const page = await launch({ url: `${BASE}${search}`, width: W, height: H, port: PORT, args: ['--mute-audio'] });
const log = { arm: ARM, size: SIZE, search, started: null, series: [], events: [], shots: [] };
try {
  await page.waitFor('!!(window.breaklineStills && window.breaklineDiagnostics)', 60000);
  log.started = await page.eval(`breaklineStills.start({ spot: 'canyon', size: ${JSON.stringify(SIZE)} })`);
  // The midday sun (the page starts under the menu's sunset).
  log.sun = await page.eval('breaklineStills.sun(0.8, -15)');
  await page.eval(`(() => {
    const D = breaklineDiagnostics, m = D.mode;
    D.resize(${W}, ${H});
    const camera = m.camera.camera.clone();
    window.w4 = {
      // The most seaward white (foam ≥ 0.5) in a box, and the tallest water in it.
      white(x0, x1, z0, z1) {
        const g = m.host.init.grid, d = m.host.snapshot.surface;
        let seaward = null, top = -9;
        for (let iz = 0; iz < g.nz; iz += 1) {
          const z = g.zMin + iz * g.spacing;
          if (z < z0 || z > z1) continue;
          for (let ix = 0; ix < g.nx; ix += 1) {
            const x = g.xMin + ix * g.spacing;
            if (x < x0 || x > x1) continue;
            const k = (iz * g.nx + ix) * 2;
            if (d[k] > top) top = d[k];
            if (d[k + 1] >= 0.5 && seaward === null) seaward = z;
          }
        }
        return { seaward, top: +top.toFixed(2) };
      },
      shoot(eye, target, fov) {
        camera.fov = fov; camera.aspect = ${W} / ${H}; camera.near = 0.1; camera.far = 3000; camera.updateProjectionMatrix();
        camera.position.set(eye[0], eye[1], eye[2]); camera.lookAt(target[0], target[1], target[2]); camera.updateMatrixWorld(true);
        D.renderView(camera); D.renderView(camera);
        return D.canvas.toDataURL('image/jpeg', 0.9);
      },
      height: (x, z) => m.host.heightAt(x, z),
      tier: () => m.host.snapshot.status.compute,
    };
    return true;
  })()`);
  const yawCam = (eye, yaw, pitch, fov) => {
    const [a, b] = [(yaw * Math.PI) / 180, (pitch * Math.PI) / 180];
    const f = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
    return { eye, target: eye.map((v, i) => v + 100 * f[i]), fov };
  };
  const his = yawCam([-41.9, 120, 130], 158, -33.5, 56);
  const shootAll = async (name, t) => {
    const eyeAt = async (x, z) => [x, (await page.eval(`w4.height(${x}, ${z})`)) + 1.7, z];
    const cameras = {
      his,
      lineup: { eye: await eyeAt(-112, -128), target: [31, 0.6, -100], fov: 18 },
      channel: { eye: await eyeAt(-12, -104), target: [60, 0.6, -98], fov: 30 },
    };
    for (const [key, cam] of Object.entries(cameras)) {
      const url = await page.eval(`w4.shoot(${JSON.stringify(cam.eye)}, ${JSON.stringify(cam.target)}, ${cam.fov})`);
      const file = `${ARM}-${name}-${key}.jpg`;
      writeFileSync(`${OUT}/${file}`, Buffer.from(url.split(',')[1], 'base64'));
      log.shots.push({ file, seaTime: t, camera: key, eye: cam.eye.map((v) => +v.toFixed(2)) });
    }
  };
  const time = async () => (await page.eval('breaklineStills.time()')).seaTime;
  let t = await time();
  const t0 = t;
  log.seaStart = t0;
  log.tier = await page.eval('w4.tier()');
  let lastSeaward = null;
  const NAMES = option('names')?.split(',');
  const pending = TIMES ? TIMES.map((at, k) => ({ at, name: NAMES?.[k] ?? `t${at.toFixed(2)}`, k })) : [];
  while (t < (TIMES ? Math.max(...TIMES) + 0.3 : t0 + UNTIL)) {
    t = await page.eval('breaklineStills.advance(0.2)');
    const mid = await page.eval(`w4.white(${TIP - 8}, ${TIP + 8}, -170, -45)`);
    const up = await page.eval('w4.white(-120, -104, -200, -45)');
    const down = await page.eval('w4.white(113, 129, -200, -45)');
    log.series.push([+t.toFixed(2), mid.seaward, mid.top, up.seaward, down.seaward]);
    if (!TIMES) {
      // A first white: white at the tip seaward of z −75 where there was none, or 12 m or more seaward of the last.
      const first = mid.seaward !== null && mid.seaward <= -75 && (lastSeaward === null || mid.seaward < lastSeaward - 12) && t >= t0 + FROM;
      if (first && !pending.length) {
        const k = log.events.length;
        log.events.push({ t: +t.toFixed(2), seaward: mid.seaward, top: mid.top, up: up.seaward, down: down.seaward });
        for (const dt of [0, 3, 6]) pending.push({ at: t + dt - 0.01, name: `e${k}-plus${dt}`, k });
      }
      lastSeaward = mid.seaward;
    }
    while (pending.length && t >= pending[0].at - 0.1) {
      const shot = pending.shift();
      await shootAll(shot.name, +t.toFixed(2));
    }
  }
} finally {
  writeFileSync(`${OUT}/${ARM}-log.json`, JSON.stringify(log));
  await page.close();
}
console.log(`${ARM} ${SIZE}: ${log.started}; tier ${log.tier}; sea from ${log.seaStart?.toFixed(2)} s; ${log.events.length} events ${JSON.stringify(log.events)}; ${log.shots.length} stills`);
