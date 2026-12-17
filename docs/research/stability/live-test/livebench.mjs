// livebench.mjs <config.json> <options.json text> <out.jsonl> <debug port> [page port]: the live game's sea and surfer without the drawing, in my own headless Chrome
import { spawn } from 'node:child_process'; import { readFileSync, writeFileSync, appendFileSync, rmSync } from 'node:fs';
const [,, cfg, opt, out, port, page = '5321'] = process.argv; const o = JSON.parse(opt), config = { ...JSON.parse(readFileSync(cfg, 'utf8')), ...(o.config ?? {}) };
for (const [k, v] of Object.entries(config)) if (v === null) delete config[k];
const dir = `${out}.chrome`, t0 = Date.now();
const c = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--mute-audio', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${dir}`, `--remote-debugging-port=${port}`, '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let t; for (let i = 0; i < 60 && !t; i++) { await wait(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch { /* not yet */ } }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); let n = 0; const open = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { open.get(d.id)?.(d.result ?? d.error); open.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') console.log('EXC', JSON.stringify(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 400)); else if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) console.log(d.params.type, d.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300)); };
  const send = (method, params = {}) => new Promise((r) => { open.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); return r.result?.value; };
  await send('Runtime.enable'); await send('Page.enable'); await send('Page.navigate', { url: `http://127.0.0.1:${page}/live-bench.html` });
  for (let i = 0; i < 240 && !(await js('!!window.liveBench?.loaded')); i++) await wait(250);
  console.log(await js(`startLiveBench(${JSON.stringify(config)}, ${JSON.stringify(o)})`)); writeFileSync(out, ''); let got = 0;
  for (;;) { await wait(2000); const s = await js(`(()=>{const b=window.liveBench; return {l:b.lines.slice(${got}),d:b.done,t:b.t,e:b.error,g:b.device}})()`); if (!s) { console.log('page gone'); break; } for (const l of s.l) appendFileSync(out, l + '\n'); got += s.l.length; if (s.d) { console.log('done', got, 'rides', s.t.toFixed(0), 's of sea in', ((Date.now() - t0) / 1000).toFixed(0), 's', s.e ?? '', 'device', s.g); break; } }
} finally { c.kill(); await wait(500); try { rmSync(dir, { recursive: true, force: true }); } catch { /* busy */ } }
process.exit(0);
