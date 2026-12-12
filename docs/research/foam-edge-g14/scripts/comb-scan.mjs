// G14: round W4's comb scan (docs/research/canyon-middle-2026-12-12 on claude/canyon-middle), copied as it ran, with
// `--export <sea times> --exportdir <dir>` added: the sea exported there (`exportState`, deflated) with its config, for
// the node probe (src/wave/probes/foamEdge.probe.test.ts).
// canyon-middle (round W4, 2026-12-12): where the drawn roller band (`?foamBody=band`) reaches the sand.
//
// The `lookStills` page at his address (the GPU sea, as `stills.mjs` runs it), the Canyon at a size, seed 1, one layout a
// run. The sea is stepped 0.2 s at a time over a window; at each step the drawn roller table is read from the sea's
// snapshot (4 slots a column, slot-major: the band's crest z, its length to its toe, its scale) with the water's depth at the toe.
// A band entry "on the sand" is one drawn (scale 0.2 or more) whose toe lies where the water is under 5 cm deep or past
// the still shoreline; a "finger" is one of those whose toe lies 5 m or more past the water's edge in its column (the
// first point from its crest shoreward, by half metres, where the water is under 2 cm deep): band drawn on dry sand.
// Counted per step and per stretch of shore, so two layouts can be compared over the same sea.
//
//   node docs/research/foam-edge-g14/scripts/comb-scan.mjs --url http://127.0.0.1:5243/ --arm whole --size big --from 290 --to 435 --json <file> [--dump 339.71] [--track 52.5,56.5: these columns' longest entry at every step, in the JSON]
import { writeFileSync } from 'node:fs';
import { launch } from '../../../../scripts/browser/cdp.mjs';

const option = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : fallback; };
const BASE = option('url', 'http://127.0.0.1:5243/');
const ARM = option('arm', 'b');
const SIZE = option('size', 'big');
const FROM = Number(option('from', 290));
const TO = Number(option('to', 435));
const DUMP = option('dump') ? Number(option('dump')) : null;
const EXPORT = option('export')?.split(',').map(Number) ?? [];
const exported = new Set();
const TRACK = option('track')?.split(',').map(Number) ?? [];
const HIS = 'canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural';
const search = `?inpage&lookStills&diagnostics&compute=gpu&graphics=high&${option('address', HIS)}${ARM === 'b' ? '' : `&canyonMiddle=${ARM}`}`;
// The shore's stretches, x: the upcoast bar and the bowl, the channel's floor, the middle (whole's bar), the downcoast bar.
const STRETCH = [['upcoast bar and bowl', -180, -24], ['channel', -24, 28], ['middle', 28, 76], ['downcoast bar', 76, 180]];

const page = await launch({ url: `${BASE}${search}`, width: 1280, height: 802, port: Number(option('port', 9423)), args: ['--mute-audio'] });
const out = { arm: ARM, size: SIZE, search, from: FROM, to: TO, stretches: STRETCH, steps: [], dump: null, track: TRACK, tracked: [], fingers: [] };
try {
  await page.waitFor('!!(window.breaklineStills && window.breaklineDiagnostics)', 60000);
  out.started = await page.eval(`breaklineStills.start({ spot: 'canyon', size: ${JSON.stringify(SIZE)} })`);
  await page.eval(`(() => {
    const m = breaklineDiagnostics.mode, host = m.host;
    window.comb = (dumpFrom, dumpTo) => {
      const { roller, rollerCount } = host.snapshot;
      const x0 = host.init.windowXMin + 0.5 * host.init.dx, dx = host.init.dx;
      const stretches = ${JSON.stringify(STRETCH)};
      const count = stretches.map(() => ({ drawn: 0, sand: 0, columns: 0, reach: 0, long: 0 }));
      const rows = [];
      const fingers = [];
      const tracked = ${JSON.stringify(TRACK)}.map(() => null);
      const columns = Math.floor(roller.length / 32);
      for (let i = 0; i < columns; i += 1) {
        const x = x0 + i * dx;
        const s = stretches.findIndex(([, a, b]) => x >= a && x < b);
        let any = false;
        for (let slot = 0; slot < 4; slot += 1) {
          const k = (slot * columns + i) * 8; // slot-major, as SpillingRoller writes its table
          const scale = roller[k + 2];
          if (!(scale >= 0.2)) continue;
          const crest = roller[k], length = roller[k + 1], toe = crest + length;
          const level = host.heightAt(x, toe), bed = host.bedAt ? host.bedAt(x, toe) : NaN;
          const depth = Number.isFinite(bed) ? level - bed : NaN;
          const onSand = toe > 0 || (Number.isFinite(depth) && depth < 0.05);
          if (s >= 0) { count[s].drawn += 1; const tk = ${JSON.stringify(TRACK)}.findIndex((v) => Math.abs(v - x) < 0.5 * dx);
          if (tk >= 0 && (!tracked[tk] || length > tracked[tk][1])) tracked[tk] = [+crest.toFixed(2), +length.toFixed(2), +scale.toFixed(2)];
          let past = 0;
          if (onSand) {
            let edge = toe;
            for (let z = crest; z < toe; z += 0.5) if (!(host.heightAt(x, z) - host.bedAt(x, z) >= 0.02)) { edge = z; break; }
            past = toe - edge;
          }
          if (past >= 5) fingers.push([+x.toFixed(1), +length.toFixed(1), +past.toFixed(1)]);
          if (onSand) { count[s].sand += 1; if (past >= 5) { count[s].long += 1; any = true; } count[s].reach = Math.max(count[s].reach, toe); } }
          if (dumpFrom !== undefined && onSand && x >= dumpFrom && x <= dumpTo) rows.push([+x.toFixed(1), slot, +crest.toFixed(1), +length.toFixed(1), +scale.toFixed(2), +toe.toFixed(1), Number.isFinite(depth) ? +depth.toFixed(2) : null]);
        }
        if (any && s >= 0) count[s].columns += 1;
      }
      return { rollerCount, columns, count, rows, fingers, tracked, hasBed: !!host.bedAt, keys: dumpFrom !== undefined ? Object.keys(host).slice(0, 40) : undefined };
    };
    return true;
  })()`);
  const time = async () => (await page.eval('breaklineStills.time()')).seaTime;
  let t = await time();
  out.seaStart = t;
  while (t < TO) {
    t = await page.eval('breaklineStills.advance(0.2)');
    if (t < FROM) continue;
    const c = await page.eval('comb()');
    out.steps.push([+t.toFixed(2), ...c.count.map((x) => [x.drawn, x.sand, x.columns, +x.reach.toFixed(1), x.long])]);
    if (c.fingers.length) out.fingers.push([+t.toFixed(2), c.fingers]);
    if (TRACK.length) out.tracked.push([+t.toFixed(2), c.tracked]);
    for (const e of EXPORT) if (!exported.has(e) && t >= e - 0.1) { exported.add(e); const r = await page.eval(`(async () => { const h = breaklineDiagnostics.mode.host; const { bytes, deflated } = await h.exportState(); let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return { b64: btoa(s), deflated, config: h.config, t: breaklineStills.time().seaTime }; })()`); writeFileSync(`${option('exportdir', '.')}/sea-${e}.bin`, Buffer.from(r.b64, 'base64')); writeFileSync(`${option('exportdir', '.')}/sea-${e}.config.json`, JSON.stringify(r.config)); console.log('exported', e, r.t, r.deflated); }
    if (DUMP !== null && !out.dump && t >= DUMP - 0.1) out.dump = { t: +t.toFixed(2), ...(await page.eval('comb(-190, 190)')) };
  }
} finally {
  if (option('json')) writeFileSync(option('json'), JSON.stringify(out));
  await page.close();
}
const steps = out.steps;
console.log(`${ARM} ${SIZE}: ${out.started?.slice(0, 40)}; sea ${FROM}–${TO} s, ${steps.length} steps of 0.2 s`);
for (const [k, [name]] of STRETCH.entries()) {
  const sand = steps.map((s) => s[k + 1][1]); const cols = steps.map((s) => s[k + 1][2]); const drawn = steps.map((s) => s[k + 1][0]); const long = steps.map((s) => s[k + 1][4]);
  const withAny = cols.filter((v) => v > 0).length; const wide = cols.filter((v) => v >= 5).length;
  const worst = steps.reduce((best, s) => (s[k + 1][2] > best[k + 1][2] ? s : best), steps[0]);
  console.log(`  ${name}: band entries drawn ${drawn.reduce((a, b) => a + b, 0)}; on the sand ${sand.reduce((a, b) => a + b, 0)}; fingers (5 m or more past the water's edge) ${long.reduce((a, b) => a + b, 0)}; steps with a finger ${withAny} (${(100 * withAny / steps.length).toFixed(0)} %), with fingers in 5 columns or more ${wide} (${(100 * wide / steps.length).toFixed(0)} %); most columns at once ${worst[k + 1][2]} at ${worst[0]} s; furthest toe z ${Math.max(...steps.map((s) => s[k + 1][3])).toFixed(1)}`);
}
if (out.dump) { console.log(`band entries on the sand at ${out.dump.t} s (x, slot, crest z, length, scale, toe z, depth at toe); host has bedAt: ${out.dump.hasBed}; host keys ${out.dump.keys?.join(',')}`); for (const r of out.dump.rows) console.log('  ' + r.join('\t')); }
