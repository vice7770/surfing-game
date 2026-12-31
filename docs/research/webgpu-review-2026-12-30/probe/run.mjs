// Opens one probe page in headless Chrome and prints what it reports. Dev only.
//   CDP=<path to scripts/browser/cdp.mjs> node run.mjs <page.html[?query]> [--out=file.json] [--unsafe] [--size=1280x720]
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const cdp = process.env.CDP ?? join(process.cwd(), 'scripts/browser/cdp.mjs'), three = join(dirname(cdp), '../../node_modules/three/build');
const { launch } = await import(pathToFileURL(cdp));
const here = dirname(fileURLToPath(import.meta.url)), [page0, ...flags] = process.argv.slice(2);
const flag = (name) => flags.find((f) => f.startsWith(`--${name}=`))?.split('=')[1];
const PORT = 5431, server = createServer((request, response) => {
  const path = new URL(request.url, 'http://x').pathname.slice(1);
  let body;
  for (const folder of [here, three, process.env.STILLS].filter(Boolean)) try { body ??= readFileSync(join(folder, path.replace(/[^\w.-]/g, ''))); } catch { /* the other folder may have it */ }
  if (!body) { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'content-type': path.endsWith('.html') ? 'text/html' : path.endsWith('.png') ? 'image/png' : 'text/javascript', 'cache-control': 'no-store' }).end(body);
});
await new Promise((done) => server.listen(PORT, '127.0.0.1', done));
const args = ['--headless=new', '--mute-audio', '--hide-scrollbars', '--force-device-scale-factor=1'];
if (flags.includes('--unsafe')) args.push('--enable-unsafe-webgpu', '--enable-webgpu-developer-features');
const [width, height] = (flag('size') ?? '1280x720').split('x').map(Number);
const page = await launch({ url: `http://127.0.0.1:${PORT}/${page0}`, width, height, port: 5430, args });
try {
  await page.waitFor('globalThis.result !== undefined', Number(flag('wait') ?? 120) * 1000, 250);
  const result = await page.eval('globalThis.result');
  if (flag('out')) writeFileSync(flag('out'), JSON.stringify(result, null, 1));
  console.log(JSON.stringify(result, null, 1));
} finally { await page.close(); server.close(); }
process.exit(0);
