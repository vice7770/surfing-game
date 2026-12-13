// G16: a stills sheet. Lays out JPEG stills in a grid with captions in a blank Chrome page and saves the page as one JPEG.
//   node docs/research/ultra-sea/g16-sheet.mjs <out.jpg> --cdp=9431 --cols=2 --width=1600 --title="..." <caption>=<file.jpg> ...
import { readFileSync, writeFileSync } from 'node:fs';
import { launch } from '../../../scripts/browser/cdp.mjs';

const argv = process.argv.slice(2);
const args = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const [OUT, ...cells] = argv.filter((a) => !a.startsWith('--'));
const cols = Number(args.cols ?? 2), width = Number(args.width ?? 1600);
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const items = cells.map((cell) => { const i = cell.indexOf('='); return { caption: cell.slice(0, i), src: `data:image/jpeg;base64,${readFileSync(cell.slice(i + 1)).toString('base64')}` }; });
const html = `<!doctype html><html><body style="margin:0;background:#111;color:#eee;font:15px system-ui">
<div id="sheet" style="width:${width}px;padding:10px;box-sizing:border-box">
${args.title ? `<div style="font-size:18px;margin:0 0 8px">${esc(args.title)}</div>` : ''}
<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px">
${items.map((it) => `<figure style="margin:0"><img src="${it.src}" style="width:100%;display:block"><figcaption style="padding:3px 0">${esc(it.caption)}</figcaption></figure>`).join('\n')}
</div></div></body></html>`;
const page = await launch({ url: 'data:text/html,sheet', width, height: 800, port: Number(args.cdp ?? 9431) });
try {
  await page.send('Page.setDocumentContent', { frameId: (await page.send('Page.getFrameTree')).frameTree.frame.id, html });
  await page.eval(`Promise.all([...document.images].map((i) => i.decode()))`);
  const box = await page.eval(`(() => { const r = document.getElementById('sheet').getBoundingClientRect(); return { width: Math.ceil(r.width), height: Math.ceil(r.height) }; })()`);
  const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 85, captureBeyondViewport: true, clip: { x: 0, y: 0, width: box.width, height: box.height, scale: 1 } });
  writeFileSync(OUT, Buffer.from(data, 'base64'));
} finally {
  await page.close();
}
