// How fast the water runs through the crest of the recorded Canyon waves, seen from the wave, and how fast the crest, the middle and the foot of the wall run.
//   node crest.mjs <steepWave.mjs> <file.wave.gz> [the least share of the wall's shape that counts, 0.9]
// The module is `src/dev/steepWave.ts` of `claude/canyon-steep`, bundled by itself; the files are in that branch's `docs/research/canyon-steep-2026-12-23/waves/`.
// At a place that stands still on the shore, 2, 4 and 6 m ahead of the white, ten times a second. A pace is the way made between a tenth of a second before and after. All the water's speeds are read 3 cm under the surface.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const [, , module, file, least = '0.9'] = process.argv, { SteepWave } = await import(module), bytes = gunzipSync(readFileSync(file));
const wave = new SteepWave(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)), G = 9.81, T = 0.1;
const at = (list, p) => { const s = [...list].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const middle = (list, d = 1) => (list?.length ? `${at(list, 0.5).toFixed(d)} (${at(list, 0.1).toFixed(d)} to ${at(list, 0.9).toFixed(d)})` : '-');

/** The places on the wall at x now: the crest, half the height, the foot; and on the sea's own wave under the shape, before the shape moves it: its highest point, and where it is half as high over the water ahead. */
function places(x) {
  const crest = wave.crestAt(x), foot = wave.footAt(x), high = wave.highAt(x);
  if (![crest, foot, high].every(Number.isFinite)) return undefined;
  const top = wave.surfaceAt(x, crest), half = down((z) => wave.surfaceAt(x, z), crest, foot + 1, top - high / 2);
  const own = (z) => { const o = { height: 0, slopeX: 0, slopeZ: 0, rate: 0 }; wave.surface(x, z, o); return o.height; };
  let z0 = crest, y0 = -9; for (let z = crest - 5; z <= crest + 5; z += 0.02) { const y = own(z); if (y > y0) { y0 = y; z0 = z; } }
  let low = 9; for (let z = z0; z <= z0 + 14; z += 0.1) low = Math.min(low, own(z));
  return { crest, foot, high, top, half, ownCrest: z0, ownHalf: down(own, z0, z0 + 14, (y0 + low) / 2), ownHigh: y0 - low };
}
function down(surface, from, to, level) { let a = from; while (a < to && surface(a) > level) a += 0.02; let b = a - 0.02; for (let n = 0; n < 20; n += 1) { const m = (a + b) / 2; if (surface(m) > level) b = m; else a = m; } return a; }

const out = {};
for (let t = wave.from + 2 * T; t < wave.to - 2 * T; t += T) for (const s of [2, 4, 6]) {
  wave.seek(t); const x = wave.front + wave.way * s, k = (out[s] ??= { all: 0 }), share = wave.shareAt(x), now = places(x);
  k.all += 1; if (!now || share < +least) continue;
  wave.seek(t - T); const before = places(x); wave.seek(t + T); const after = places(x); if (!before || !after) continue;
  wave.seek(t);
  const pace = (name) => (after[name] - before[name]) / (2 * T), c = pace('crest'), put = (name, v) => (k[name] ??= []).push(v);
  const water = (z) => { const o = {}; wave.sampleAt(x, wave.surfaceAt(x, z) - 0.03, z, o); return o; }, top = water(now.crest), ahead = water(now.foot + 1);
  put('crest', c); put('half', pace('half')); put('foot', pace('foot')); put('ownCrest', pace('ownCrest')); put('ownHalf', pace('ownHalf')); put('map', wave.pace);
  put('high', now.high); put('ownHigh', now.ownHigh); put('still', top.stillDepth); put('sea', ahead.flowZ); put('through', Math.hypot(top.flowZ - c, top.flowY)); put('part', Math.hypot(top.flowZ - c, top.flowY) / c);
  put('law', Math.sqrt(Math.max(0, (c - ahead.flowZ) ** 2 + ahead.flowY ** 2 - 2 * G * now.high)));
}
console.log(`${file.split('/').pop()}, the shape at ${least} or more\n`);
console.log('| ahead of the white | readings | crest runs | half height runs | foot runs | sea ahead of the foot | height | still water under the crest | through the crest | share of the pace | by the law | the sea\'s own crest runs | its own half height runs | its own height |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const [s, k] of Object.entries(out)) console.log(`| ${s} m | ${k.crest?.length ?? 0} of ${k.all} | ${middle(k.crest)} | ${middle(k.half)} | ${middle(k.foot)} | ${middle(k.sea)} | ${middle(k.high, 2)} | ${middle(k.still)} | ${middle(k.through)} | ${middle(k.part, 2)} | ${middle(k.law)} | ${middle(k.ownCrest)} | ${middle(k.ownHalf)} | ${middle(k.ownHigh, 2)} |`);
