// Pictures laid out in one sheet with a word over each column and on each row (dev only), through the browser, since this Mac has no picture tool.
//   node docs/research/medium-ocean-2026-12-26/sheet.mjs <sheet.json> <out.jpg> [--width=640] [--quality=90] [--port=9791]
// sheet.json: { "columns": ["Medium today", …], "rows": [{ "name": "The ride", "files": ["a.png", …], "crop"?: [x, y, width, height] in the picture's own points }] }.
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { launch } from '../../../scripts/browser/cdp.mjs';

const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const [SHEET, OUT] = argv.filter((a) => !a.startsWith('--'));
const { columns, rows } = JSON.parse(readFileSync(SHEET, 'utf8')), wide = Number(flags.width ?? 640);
const server = createServer((_, answer) => answer.end('<!doctype html><title>sheet</title>'));
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const page = await launch({ url: `http://127.0.0.1:${server.address().port}/`, width: 800, height: 600, port: Number(flags.port ?? 9791), args: ['--mute-audio', '--headless=new', '--force-device-scale-factor=1', '--hide-scrollbars'] });
try {
  await page.eval(`window.S = { rows: ${JSON.stringify(rows.map(({ name, crop }) => ({ name, crop, files: [] })))} }; true`);
  for (const [r, row] of rows.entries()) for (const [c, file] of row.files.entries()) await page.eval(`(async () => { const i = new Image(); i.src = 'data:image/png;base64,${readFileSync(file).toString('base64')}'; await i.decode(); S.rows[${r}].files[${c}] = i; return true; })()`);
  const url = await page.eval(`(() => {
    const columns = ${JSON.stringify(columns)}, wide = ${wide}, gap = 6, head = 34;
    const tall = S.rows.map(({ files, crop }) => { const i = files.find(Boolean); return Math.round(wide * (crop ? crop[3] / crop[2] : i.height / i.width)); });
    const canvas = document.createElement('canvas'); canvas.width = columns.length * (wide + gap) - gap; canvas.height = head + tall.reduce((a, b) => a + b + gap, 0) - gap;
    const g = canvas.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); g.imageSmoothingQuality = 'high'; g.font = '600 20px -apple-system, sans-serif'; g.fillStyle = '#111'; g.textBaseline = 'middle';
    columns.forEach((text, c) => g.fillText(text, c * (wide + gap) + 8, head / 2));
    let y = head; S.rows.forEach(({ name, files, crop }, r) => {
      files.forEach((i, c) => { if (!i) return; const [sx, sy, sw, sh] = crop ?? [0, 0, i.width, i.height]; g.drawImage(i, sx, sy, sw, sh, c * (wide + gap), y, wide, tall[r]); });
      g.font = '600 17px -apple-system, sans-serif'; const w = g.measureText(name).width + 16; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, y, w, 28); g.fillStyle = '#fff'; g.fillText(name, 8, y + 15); y += tall[r] + gap;
    });
    return canvas.toDataURL('image/jpeg', ${Number(flags.quality ?? 90) / 100});
  })()`);
  writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64'));
} finally { await page.close(); server.close(); }
process.exit(0);
