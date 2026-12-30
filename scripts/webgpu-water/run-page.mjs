// Opens replay.html or price.html on a capture in headless Chrome and prints what it reports. Dev only.
//   node scripts/webgpu-water/run-page.mjs <capture folder> 'replay.html?m=moment-260&way=webgl' [--out=<folder for kept pictures>] [--port=5442] [--debug=9691] [--wait=120] [--args='--flag …']
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from '../browser/cdp.mjs';
const here = dirname(fileURLToPath(import.meta.url)), [captures, page0, ...flags] = process.argv.slice(2), flag = (n, d) => flags.find((f) => f.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d, out = flag('out');
const PORT = +flag('port', 5442), clean = (n) => n.replace(/[^\w.-]/g, '');
if (out) mkdirSync(out, { recursive: true });
let page;
const server = createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://x').pathname).slice(1);
  if (request.method === 'POST') { const parts = []; request.on('data', (c) => parts.push(c)); request.on('end', () => { if (out) writeFileSync(join(out, clean(path.slice(5))), Buffer.concat(parts)); response.end('ok'); }); return; }
  // How long the browser's graphics process and its page have worked on the processor so far, in seconds.
  if (path === 'clock') { const about = await (await fetch(`http://127.0.0.1:${flag('debug', 9691)}/json/version`)).json(), socket = new WebSocket(about.webSocketDebuggerUrl); await new Promise((done) => { socket.onopen = done; }); const told = new Promise((done) => { socket.onmessage = (m) => done(JSON.parse(m.data)); }); socket.send(JSON.stringify({ id: 1, method: 'SystemInfo.getProcessInfo' })); const { result } = await told; socket.close(); const sum = (t) => result.processInfo.filter((p) => p.type === t).reduce((n, p) => n + p.cpuTime, 0); response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ card: sum('GPU'), page: sum('renderer') })); return; }
  const file = path.startsWith('capture/') ? join(resolve(captures), clean(path.slice(8))) : path === 'wgsl.json' ? flag('wgsl', join(resolve(captures), 'wgsl.json')) : join(here, clean(path));
  if (!existsSync(file)) { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'content-type': file.endsWith('.html') ? 'text/html' : /\.m?js$/.test(file) ? 'text/javascript' : file.endsWith('.json') ? 'application/json' : 'application/octet-stream', 'content-length': statSync(file).size, 'cache-control': 'no-store' }); createReadStream(file).pipe(response);
});
await new Promise((done) => server.listen(PORT, '127.0.0.1', done));
page = await launch({ url: `http://127.0.0.1:${PORT}/${page0}`, width: 900, height: 600, port: +flag('debug', 9691), args: ['--headless=new', '--mute-audio', '--hide-scrollbars', '--force-device-scale-factor=1', '--use-angle=metal', ...flag('args', '').split(' ').filter(Boolean)] });
page.on('Runtime.consoleAPICalled', (o) => { if (flags.includes('--say') || o.type === 'error') console.log(o.type, o.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 1500)); });
let code = 0;
try { await page.waitFor('globalThis.result !== undefined', +flag('wait', 120) * 1000, 200); const result = await page.eval('globalThis.result'); const text = JSON.stringify(result, null, 1); if (flag('json')) writeFileSync(flag('json'), text); console.log(flags.includes('--quiet') ? `${text.length} letters` : text); if (result.error && typeof result.error === 'string') code = 1; } catch (e) { console.log(String(e).slice(0, 600)); code = 1; } finally { await page.close(); server.close(); }
process.exit(code);
