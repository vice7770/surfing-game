// G14: at one sea time on the lookStills page (GPU sea, his address), every drawn band entry: x, slot, crest, length,
// scale, the water's depth at its toe, where the water first runs under 2, 5 and 10 cm from its crest, and where its
// crest and toe fall in his camera's frame (1280 x 802).
//   node docs/research/foam-edge-g14/scripts/edge-dump.mjs --url http://127.0.0.1:5243/ --port 9423 --size big --at 366.3 --out <json>
import { writeFileSync } from 'node:fs';
import { launch } from '../../../../scripts/browser/cdp.mjs';
const option = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : fallback; };
const HIS = 'canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural';
const page = await launch({ url: `${option('url')}?inpage&lookStills&diagnostics&compute=gpu&graphics=high&${HIS}${option('extra') ? `&${option('extra')}` : ''}`, width: 1280, height: 802, port: Number(option('port')), args: ['--mute-audio'] });
try {
  await page.waitFor('!!(window.breaklineStills && window.breaklineDiagnostics)', 60000);
  await page.eval(`breaklineStills.start({ spot: 'canyon', size: ${JSON.stringify(option('size', 'big'))} })`);
  const at = Number(option('at'));
  let t = (await page.eval('breaklineStills.time()')).seaTime;
  while (t < at - 0.1) t = await page.eval('breaklineStills.advance(0.2)');
  const rows = await page.eval(`(() => {
    const m = breaklineDiagnostics.mode, host = m.host;
    const cam = m.camera.camera.clone();
    const [a, b] = [158 * Math.PI / 180, -33.5 * Math.PI / 180];
    const eye = [-41.9, 120, 130], f = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
    cam.fov = 56; cam.aspect = 1280 / 802; cam.near = 0.1; cam.far = 3000; cam.updateProjectionMatrix();
    cam.position.set(...eye); cam.lookAt(eye[0] + 100 * f[0], eye[1] + 100 * f[1], eye[2] + 100 * f[2]); cam.updateMatrixWorld(true);
    const V = cam.position.constructor;
    const screen = (x, z) => { const v = new V(x, host.heightAt(x, z), z).project(cam); return [Math.round((v.x + 1) * 640), Math.round((1 - v.y) * 401)]; };
    const { roller } = host.snapshot;
    const x0 = host.init.windowXMin + 0.5 * host.init.dx, dx = host.init.dx;
    const columns = Math.floor(roller.length / 32);
    const depth = (x, z) => host.heightAt(x, z) - host.bedAt(x, z);
    const out = [];
    for (let i = 0; i < columns; i += 1) {
      const x = x0 + i * dx;
      for (let slot = 0; slot < 4; slot += 1) {
        const k = (slot * columns + i) * 8;
        const scale = roller[k + 2];
        if (!(scale > 0.05)) continue;
        const crest = roller[k], length = roller[k + 1], toe = crest + length;
        if (toe < ${option('all') ? -1e9 : -40}) continue;
        const under = (d) => { for (let z = crest; z <= toe + 20; z += 0.5) if (!(depth(x, z) >= d)) return +z.toFixed(1); return null; };
        out.push({ x, slot, crest: +crest.toFixed(2), length: +length.toFixed(2), scale: +scale.toFixed(2), toeDepth: +depth(x, toe).toFixed(3), under2: under(0.02), under5: under(0.05), under10: under(0.1), crestPx: screen(x, crest), toePx: screen(x, toe) });
      }
    }
    return out;
  })()`);
  writeFileSync(option('out'), JSON.stringify({ t, rows }));
  console.log('t', t, 'rows', rows.length);
} finally { await page.close(); }
