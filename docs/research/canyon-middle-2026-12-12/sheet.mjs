// canyon-middle (round W4, 2026-12-12): lays stills out as one labelled sheet (a grid of panels under a title), drawn on
// a canvas in a blank Chrome page (the machine has no image tools).
//
//   node docs/research/canyon-middle-2026-12-12/sheet.mjs --out <sheet.jpg> --title "…" --cols 3 --cell 640x401 \
//     --panels "<label>=<file>" "<label>=<file>" … [--note "…"] [--port 9421] [--crop x,y,w,h: this part of every
//     picture, in its own pixels, fills the cell]
// A panel may be a JPG, a PNG or an SVG (`bed-map.ts`'s picture: `--cols 1 --cell <its size> --panels "=<file.svg>"`).
import { readFileSync, writeFileSync } from 'node:fs';
import { launch } from '../../../scripts/browser/cdp.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback; };
const at = args.indexOf('--panels');
const panels = [];
for (let i = at + 1; i < args.length && !args[i].startsWith('--'); i += 1) { const cut = args[i].lastIndexOf('='); panels.push([args[i].slice(0, cut), args[i].slice(cut + 1)]); }
const [cw, ch] = option('cell', '640x401').split('x').map(Number);
const cols = Number(option('cols', 3));
const crop = option('crop')?.split(',').map(Number);
const rows = Math.ceil(panels.length / cols);
// No title, or no labels (`=file` panels): no band for them, so a single picture (an SVG) comes out as itself.
const TITLE = option('title') ? 44 : 0; const LABEL = panels.some(([label]) => label) ? 30 : 0; const GAP = TITLE || LABEL ? 6 : 0; const NOTE = option('note') ? 30 : 0;
const width = cols * cw + (cols + 1) * GAP;
const height = TITLE + rows * (ch + LABEL + GAP) + NOTE + GAP;
const page = await launch({ url: 'data:text/html,<body style="margin:0;background:white"></body>', width: 800, height: 600, port: Number(option('port', 9421)) });
try {
  await page.eval(`(() => {
    const c = document.createElement('canvas'); c.width = ${width}; c.height = ${height}; window.sheet = c;
    const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#191919'; g.font = '600 22px -apple-system, Helvetica, Arial, sans-serif'; g.textBaseline = 'middle';
    g.fillText(${JSON.stringify(option('title', ''))}, ${GAP + 4}, ${TITLE / 2});
    ${NOTE ? `g.fillStyle = '#666666'; g.font = '16px -apple-system, Helvetica, Arial, sans-serif'; g.fillText(${JSON.stringify(option('note'))}, ${GAP + 4}, ${height - NOTE / 2 - GAP / 2});` : ''}
    return true;
  })()`);
  for (const [k, [label, file]] of panels.entries()) {
    const x = GAP + (k % cols) * (cw + GAP);
    const y = TITLE + Math.floor(k / cols) * (ch + LABEL + GAP);
    const data = `data:image/${file.endsWith('.png') ? 'png' : file.endsWith('.svg') ? 'svg+xml' : 'jpeg'};base64,${readFileSync(file).toString('base64')}`;
    await page.eval(`new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        const g = window.sheet.getContext('2d');
        g.fillStyle = '#191919'; g.font = '600 17px -apple-system, Helvetica, Arial, sans-serif'; g.textBaseline = 'middle';
        g.fillText(${JSON.stringify(label)}, ${x + 2}, ${y + LABEL / 2});
        g.drawImage(image, ${crop ? `${crop.join(', ')}, ` : ''}${x}, ${y + LABEL}, ${cw}, ${ch});
        resolve(true);
      };
      image.onerror = () => reject(new Error('image failed'));
      image.src = ${JSON.stringify(data)};
    })`);
  }
  const url = await page.eval(`window.sheet.toDataURL('image/jpeg', ${Number(option('quality', 0.88))})`);
  writeFileSync(option('out'), Buffer.from(url.split(',')[1], 'base64'));
  console.log(`${option('out').split('/').pop()}: ${width}×${height}, ${panels.length} panels`);
} finally {
  await page.close();
}
