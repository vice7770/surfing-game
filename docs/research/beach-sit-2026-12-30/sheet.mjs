// Photographs the picture page off-screen (no dev server): PORT=<debug port> node sheet.mjs <folder of the bundle> <out.jpg> "<query>" [<out.jpg> "<query>" ...]
// Query: see sheet.ts.
import { createReadStream, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
const W = new URL('../../../', import.meta.url).pathname;
const { launch, sleep } = await import(W + 'scripts/browser/cdp.mjs');
const HEADLESS = ['--headless=new', '--force-device-scale-factor=1', '--hide-scrollbars'];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary' };
/** Serves the first of `dirs` that has the file, on a free port of this machine. */
async function serve(...dirs) {
  const server = createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    const file = dirs.map((dir) => join(dir, path)).find((name) => statSync(name, { throwIfNoEntry: false })?.isFile());
    if (!file) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(response);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { origin: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}
const [dir, ...rest] = process.argv.slice(2);
const server = await serve(dir, W + 'public');
const at = `${server.origin}docs/research/beach-sit-2026-12-30/sheet.html`;
const page = await launch({ url: `${server.origin}nothing`, width: 1000, height: 700, port: Number(process.env.PORT ?? 5420), args: ['--mute-audio', ...HEADLESS] });
try {
  for (let i = 0; i < rest.length; i += 2) {
    await page.eval(`location.href = ${JSON.stringify(`${at}?${rest[i + 1]}`)}; true`).catch(() => {});
    await sleep(500);
    await page.waitFor(`document.title === 'done' || document.title.startsWith('error')`, 240000);
    const title = await page.eval('document.title');
    if (title !== 'done') { console.log(rest[i + 1], title); continue; }
    const url = await page.eval('window.sheet');
    writeFileSync(rest[i], Buffer.from(url.split(',')[1], 'base64')); console.log('wrote', rest[i]);
  }
} finally { await page.close(); server.close(); }
process.exit(0);
