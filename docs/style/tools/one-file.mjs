// Packs a click-through page into one file (styles, typefaces, scripts, pictures and films inside), because the app's browser pane shows only single files.
//   node docs/style/tools/one-file.mjs docs/style/concepts/round-1 dist/three-looks.html
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
const [from, to] = process.argv.slice(2); const read = (f) => readFileSync(`${from}/${f}`, 'utf8');
const type = { webp: 'image/webp', mp4: 'video/mp4' };
const media = Object.fromEntries(readdirSync(`${from}/media`).map((f) => [f, `data:${type[f.split('.').pop()]};base64,${readFileSync(`${from}/media/${f}`).toString('base64')}`]));
const before = 'const m = (n) => `media/${n}`;'; const js = read('look.js');
if (js.split(before).length !== 2) throw new Error('the picture function has changed');
// a stylesheet's pictures come from media/; its typefaces lie beside the stylesheet itself
const put = (css, at) => css.replace(/url\(media\/([^)]+)\)/g, (_, f) => `url(${media[f]})`)
  .replace(/url\(([^):]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(join(from, dirname(at), f)).toString('base64')})`);
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => `<style>${put(read(f), f)}</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${f === 'look.js' ? `const MEDIA = ${JSON.stringify(media)};\n${js.replace(before, 'const m = (n) => MEDIA[n];')}` : read(f)}</script>`);
writeFileSync(to, html); console.log(Math.round(html.length / 1e5) / 10, 'MB');
