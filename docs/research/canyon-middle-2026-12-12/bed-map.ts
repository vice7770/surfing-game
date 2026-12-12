/**
 * canyon-middle (round W4, 2026-12-12): version B's bed as numbers and as a plan-view picture, without the middle peak
 * (B, as he rides it), joined ('joined', the ruling's design (d)), with two rips ('rips', its fallback (a)) and joined
 * further from the bowl ('shifted' and 'whole', the round's probes 2 and 3).
 *
 *   npx rolldown docs/research/canyon-middle-2026-12-12/bed-map.ts -o <scratch>/bed-map.mjs --format esm --platform node
 *   node <scratch>/bed-map.mjs [--svg <file>] [--panels b,joined,shifted,whole] [--sweep reach=11,…] [--probe "<title>:<sweep>" …]
 *
 * Numbers: the largest bed change against B outside the middle peak's footprint (it must be 0); the channel's floor
 * (≥ 4.9 m deep) along shore at z rows; the dip where the joined arm overlaps the downcoast bar; the 2, 2.5, 3 and 4.5 m
 * contours' z by x; depth by x at z rows.
 * Picture (`--svg`): the three beds from above, one colour scale (still depth in 0.5 m bands, one hue, light to dark),
 * the shore at the bottom, +x to the right as from his camera; the bowl's rock hatched. An SVG file; a browser draws it.
 * With `--probe` (repeatable), the picture's panels are B and joined (or `--panels`' layouts), then joined with each probe's values.
 */
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { CANYON_B, CANYON_B_JOINED, CANYON_B_RIPS, CANYON_B_SHIFTED, CANYON_B_WHOLE, CANYON_MIDDLE, canyonBars, canyonReefSpan, canyonSandDepth, canyonSeaDepth, type CanyonShape } from '../../../src/wave/Bathymetry';

const option = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : undefined; };
// `--sweep x=41,reach=11,joinedReach=23`: the middle bar's values for a probe (the frame probe's `--sweep`).
for (const pair of option('sweep')?.split(',') ?? []) {
  const [key, value] = pair.split('=');
  if (!(key in CANYON_MIDDLE)) throw new Error(`--sweep: no such parameter ${key}`);
  (CANYON_MIDDLE as Record<string, number>)[key] = Number(value);
}
const layouts: [string, CanyonShape][] = [['B (today)', CANYON_B], ['joined', CANYON_B_JOINED], ['rips', CANYON_B_RIPS], ['shifted', CANYON_B_SHIFTED], ['whole', CANYON_B_WHOLE]];
const depth = (c: CanyonShape) => (x: number, z: number) => (z < 0 ? canyonSeaDepth(x, z, c) : -z * 0.06);
const f = (v: number, d = 2) => v.toFixed(d);

console.log(`middle bar ${JSON.stringify(CANYON_MIDDLE)}`);
for (const [name, c] of layouts) console.log(`${name}: bars ${canyonBars(c).map((bar) => `x ${bar.x} −${bar.reach}/+${bar.plusReach} (tapers ${c.barTaper}/${bar.plusTaper})`).join('; ')}; bowl span ${JSON.stringify(canyonReefSpan(c))}`);
const b = depth(CANYON_B);
for (const [name, c] of layouts.slice(1)) {
  const d = depth(c);
  const bar = canyonBars(c)[2];
  const [from, to] = [bar.x - bar.reach - c.barTaper, bar.x + bar.plusReach + bar.plusTaper];
  let outside = 0; let inside = 0; let at = '';
  for (let x = -200; x <= 200; x += 0.5) for (let z = -440; z < 0; z += 0.5) {
    const change = Math.abs(d(x, z) - b(x, z));
    if (x <= from || x >= to) outside = Math.max(outside, change);
    else if (change > inside) { inside = change; at = `(${x}, ${z})`; }
  }
  console.log(`${name}: its bar from x ${from} to ${to}; largest bed change against B outside it ${outside} m; inside it ${f(inside)} m at ${at}`);
}
console.log('\nthe floor (≥ 4.9 m deep) along shore, between the bowl and the downcoast bar, by z row: from x … to x (width)');
for (const z of [-80, -100, -120, -150, -180, -200]) {
  console.log(String(z).padStart(5), layouts.map(([name, c]) => {
    const d = depth(c);
    const runs: string[] = [];
    let start = Number.NaN;
    for (let x = -60; x <= 110.01; x += 0.5) {
      const deep = d(x, z) >= 4.9;
      if (deep && start !== start) start = x;
      if (!deep && start === start) { runs.push(`${start} to ${x - 0.5} (${x - 0.5 - start} m)`); start = Number.NaN; }
    }
    return `${name}: ${runs.join(', ') || 'none'}`;
  }).join(' | '));
}
console.log('\nthe channel beside the bowl between the full bars (the bowl\'s crest backed off at x −24, the middle bar full from x 10, from 30 on shifted, from 40 on whole; counted over x −40 to 40): deepest and its width under 4 m, 3 m at z rows');
for (const z of [-60, -90, -120]) {
  console.log(String(z).padStart(5), layouts.map(([name, c]) => {
    const d = depth(c);
    const width = (limit: number) => { let n = 0; for (let x = -40; x <= 40; x += 0.5) if (d(x, z) >= limit) n += 0.5; return n; };
    return `${name}: deepest ${f(Math.max(...Array.from({ length: 161 }, (_, k) => d(-40 + 0.5 * k, z))))} m, ≥ 4 m over ${width(4)} m, ≥ 3 m over ${width(3)} m`;
  }).join(' | '));
}
console.log('\nthe join (x 58–82), depth by x at z rows: B / joined / rips / shifted / whole');
const joinXs = [58, 61, 64, 67, 70, 73, 76, 79, 82];
console.log('    x: ' + joinXs.map((x) => String(x).padStart(20)).join(''));
for (const z of [-45, -60, -75, -90, -105, -120, -150]) console.log(String(z).padStart(5) + ': ' + joinXs.map((x) => layouts.map(([, c]) => f(depth(c)(x, z), 1)).join('/').padStart(20)).join(''));
for (const [name, shape] of [['joined', CANYON_B_JOINED], ['shifted', CANYON_B_SHIFTED], ['whole', CANYON_B_WHOLE]] as const) {
  for (const z of [-60, -90, -120]) {
    const d = depth(shape);
    let dip = -Infinity; let at = 0;
    for (let x = 64; x <= 76; x += 0.5) if (d(x, z) > dip) { dip = d(x, z); at = x; }
    console.log(`${name}, z ${z}: the dip ${f(dip)} m at x ${at}, the bars beside it ${f(d(64, z))} m (x 64) and ${f(d(76, z))} m (x 76): ${f(dip - Math.max(d(64, z), d(76, z)))} m deeper than the deeper of them`);
  }
}
const contour = (d: (x: number, z: number) => number, x: number, h: number) => { for (let z = -330; z < 0; z += 0.25) if (d(x, z) <= h) return z; return Number.NaN; };
for (const [name, c] of layouts) {
  console.log(`\n${name}: the 2.0, 2.5, 3.0 and 4.5 m contours' z by x (the most seaward crossing)`);
  for (let x = -28; x <= 84; x += 4) console.log(String(x).padStart(5), [2, 2.5, 3, 4.5].map((h) => f(contour(depth(c), x, h), 0).padStart(6)).join(''));
}
const xs: number[] = []; for (let x = -28; x <= 84; x += 8) xs.push(x);
for (const [name, c] of layouts) {
  console.log(`\n${name}: depth by x (columns) at z rows`);
  console.log('   z \\ x ' + xs.map((x) => String(x).padStart(6)).join(''));
  for (const z of [-230, -200, -170, -140, -120, -100, -80, -60, -40, -20]) console.log(String(z).padStart(8) + ' ' + xs.map((x) => f(depth(c)(x, z)).padStart(6)).join(''));
}

// The picture.
const svgPath = option('svg');
const DEFAULTS = { ...CANYON_MIDDLE };
/** The middle bar's values for a panel: the run's, then a probe's sweep over them. */
const apply = (sweep?: string) => {
  Object.assign(CANYON_MIDDLE, DEFAULTS);
  for (const pair of sweep?.split(',') ?? []) { const [key, value] = pair.split('='); (CANYON_MIDDLE as Record<string, number>)[key] = Number(value); }
};
const probes = process.argv.flatMap((a, i) => (a === '--probe' ? [process.argv[i + 1]] : [])).map((a) => ({ title: a.slice(0, a.lastIndexOf(':')), sweep: a.slice(a.lastIndexOf(':') + 1) }));
if (svgPath) {
  // One hue, light to dark, in 0.5 m bands from 0 to 6 m and deeper (the last); dry sand a neutral.
  const RAMP = ['#cce3fd', '#b6d5f8', '#9dc8f7', '#84b9f3', '#6aabf1', '#519ced', '#338ced', '#257de0', '#2370cd', '#1b64be', '#1757ac', '#0f4a96', '#0e3d7e'];
  const LAND = '#e9e4d8';
  const rgb = (hex: string) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
  const band = (d: number) => Math.min(RAMP.length - 1, Math.floor(d / 0.5));
  const [X0, X1, Z0, Z1, SCALE] = [-200, 200, -270, 12, 3];
  function png(w: number, h: number, pixels: Buffer): Buffer {
    const raw = Buffer.alloc((w * 3 + 1) * h);
    for (let y = 0; y < h; y += 1) pixels.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
    const table = new Int32Array(256).map((_, n) => { let v = n; for (let k = 0; k < 8; k += 1) v = v & 1 ? 0xedb88320 ^ (v >>> 1) : v >>> 1; return v; });
    const crc = (buf: Buffer) => { let v = -1; for (const byte of buf) v = table[(v ^ byte) & 0xff] ^ (v >>> 8); return (v ^ -1) >>> 0; };
    const chunk = (type: string, data: Buffer) => {
      const length = Buffer.alloc(4); length.writeUInt32BE(data.length);
      const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
      const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body));
      return Buffer.concat([length, body, sum]);
    };
    const header = Buffer.alloc(13);
    header.writeUInt32BE(w, 0); header.writeUInt32BE(h, 4); header[8] = 8; header[9] = 2;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
  }
  const W = (X1 - X0) * SCALE; const H = (Z1 - Z0) * SCALE;
  const panel = (c: CanyonShape) => {
    const pixels = Buffer.alloc(W * H * 3);
    const d = depth(c);
    for (let py = 0; py < H; py += 1) for (let px = 0; px < W; px += 1) {
      const x = X0 + (px + 0.5) / SCALE; const z = Z0 + (py + 0.5) / SCALE;
      const here = d(x, z);
      let colour = here <= 0 ? rgb(LAND) : rgb(RAMP[band(here)]);
      // The bowl's rock, where it stands above its bar's sand: hatched darker.
      if (z < 0 && canyonSandDepth(x, z, c) - here > 0.05 && (px + py) % 9 < 3) colour = colour.map((v) => Math.round(v * 0.55));
      pixels.set(colour, (py * W + px) * 3);
    }
    return png(W, H, pixels).toString('base64');
  };
  const PAD = { left: 64, top: 44, gap: 34, right: 150, bottom: 46 };
  const width = PAD.left + W + PAD.right;
  type Kind = 'b' | 'joined' | 'rips' | 'shifted' | 'whole';
  const SHAPES: Record<Kind, CanyonShape> = { b: CANYON_B, joined: CANYON_B_JOINED, rips: CANYON_B_RIPS, shifted: CANYON_B_SHIFTED, whole: CANYON_B_WHOLE };
  // `--panels b,joined,shifted`: which layouts the picture shows (b, joined, rips by default; with `--probe` alone, B and joined), then the probes.
  const picked = (option('panels') ?? 'b,joined,rips').split(',') as Kind[];
  const panels: { title: string; c: CanyonShape; sweep?: string; kind: Kind }[] = [
    ...(probes.length && !option('panels') ? (['b', 'joined'] as Kind[]) : picked).map((kind) => ({ title: '', c: SHAPES[kind], kind })),
    ...probes.map((probe) => ({ title: probe.title, c: CANYON_B_JOINED, sweep: probe.sweep, kind: 'joined' as const })),
  ];
  const height = PAD.top + panels.length * (H + PAD.gap) + PAD.bottom;
  const sx = (x: number) => PAD.left + (x - X0) * SCALE;
  const text = (x: number, y: number, s: string, extra = '') => `<text x="${x}" y="${y}" ${extra}>${s}</text>`;
  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="-apple-system, Helvetica, Arial, sans-serif" font-size="15" fill="#191919">`);
  parts.push(`<rect width="${width}" height="${height}" fill="#ffffff"/>`);
  parts.push(text(PAD.left, 26, 'The Canyon (version B) from above: still depth of the bed. Shore at the bottom, +x to the right, as from his camera.', 'font-size="18" font-weight="600"'));
  const titles: Record<Kind, string> = {
    b: 'B, as he rides it today: the plain 5 m channel between the reef bowl and the right-hand bar',
    joined: '?canyonMiddle=joined: a third sandbar peak joined to the right-hand bar; one channel left beside the bowl',
    rips: '?canyonMiddle=rips: the same peak with a channel either side',
    shifted: '?canyonMiddle=shifted: the joined peak 10 m further from the bowl with a shorter left arm; 30 m of floor left beside the bowl',
    whole: '?canyonMiddle=whole: the peak 20 m further from the bowl than joined, with both arms shorter; 40 m of floor left beside the bowl',
  };
  panels.forEach(({ title, c, sweep, kind }, k) => {
    apply(sweep);
    const top = PAD.top + k * (H + PAD.gap) + 22;
    const sz = (z: number) => top + (z - Z0) * SCALE;
    parts.push(text(PAD.left, top - 7, title || titles[kind], 'font-weight="600"'));
    parts.push(`<image x="${PAD.left}" y="${top}" width="${W}" height="${H}" href="data:image/png;base64,${panel(c)}"/>`);
    parts.push(`<rect x="${PAD.left}" y="${top}" width="${W}" height="${H}" fill="none" stroke="#666666" stroke-width="1"/>`);
    for (let z = -250; z <= 0; z += 50) {
      parts.push(`<line x1="${PAD.left - 5}" x2="${PAD.left}" y1="${sz(z)}" y2="${sz(z)}" stroke="#666666"/>`);
      parts.push(text(PAD.left - 9, sz(z) + 5, `${-z} m`, 'text-anchor="end" font-size="13" fill="#666666"'));
    }
    for (let x = -200; x <= 200; x += 50) {
      parts.push(`<line x1="${sx(x)}" x2="${sx(x)}" y1="${top + H}" y2="${top + H + 5}" stroke="#666666"/>`);
      if (k === panels.length - 1) parts.push(text(sx(x), top + H + 20, `${x}`, 'text-anchor="middle" font-size="13" fill="#666666"'));
    }
    // Direct labels: the bars' tips, the bowl, the channel.
    const label = (x: number, z: number, s: string, anchor = 'middle') => parts.push(`<text x="${sx(x)}" y="${sz(z)}" text-anchor="${anchor}" font-size="14" font-weight="600" fill="#191919" stroke="#ffffff" stroke-width="3" paint-order="stroke">${s}</text>`);
    label(-112, -150, 'left bar (his start)');
    label(-40, -30, 'reef bowl (rock)');
    label(121, -150, 'right bar');
    // The floor's width: the still depth 4.9 m or more on the row 100 m from the shore (the numbers' own measure).
    if (kind === 'b') label(28, -120, 'the middle: 5 m floor, 76 m wide');
    else {
      const bar = canyonBars(c)[2];
      label(bar.x, -150, 'middle peak');
      label(0.5 * (-11 + bar.x - bar.reach - 12), -120, 'channel');
      if (kind === 'rips') label(64, -120, 'channel');
      else label(70, -75, 'dip');
    }
  });
  parts.push(text(PAD.left + W / 2, height - 12, 'along the shore, x (m)', 'text-anchor="middle" font-size="13" fill="#666666"'));
  parts.push(`<text transform="translate(16 ${PAD.top + 22 + H / 2}) rotate(-90)" text-anchor="middle" font-size="13" fill="#666666">distance from the shore</text>`);
  // The scale.
  const lx = PAD.left + W + 26; const ly = PAD.top + 30;
  parts.push(text(lx, ly - 10, 'still depth', 'font-size="13" font-weight="600"'));
  RAMP.forEach((hex, k) => {
    parts.push(`<rect x="${lx}" y="${ly + k * 20}" width="22" height="20" fill="${hex}"/>`);
    parts.push(text(lx + 30, ly + k * 20 + 15, k === RAMP.length - 1 ? '6 m and deeper' : `${(k * 0.5).toFixed(1)}–${(k * 0.5 + 0.5).toFixed(1)} m`, 'font-size="13" fill="#666666"'));
  });
  parts.push(`<rect x="${lx}" y="${ly + RAMP.length * 20 + 10}" width="22" height="20" fill="${LAND}" stroke="#bbbbbb"/>`);
  parts.push(text(lx + 30, ly + RAMP.length * 20 + 25, 'dry sand', 'font-size="13" fill="#666666"'));
  parts.push(`<rect x="${lx}" y="${ly + RAMP.length * 20 + 40}" width="22" height="20" fill="#6aabf1"/><path d="M${lx} ${ly + RAMP.length * 20 + 60} l22 -20 M${lx} ${ly + RAMP.length * 20 + 50} l10 -10 M${lx + 12} ${ly + RAMP.length * 20 + 60} l10 -10" stroke="#27405c" stroke-width="3"/>`);
  parts.push(text(lx + 30, ly + RAMP.length * 20 + 55, 'rock', 'font-size="13" fill="#666666"'));
  parts.push('</svg>');
  apply();
  writeFileSync(svgPath, parts.join('\n'));
  console.log(`\nwrote ${svgPath.split('/').pop()} (${width}×${height})`);
}
