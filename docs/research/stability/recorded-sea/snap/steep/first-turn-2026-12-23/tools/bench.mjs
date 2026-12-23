// bench.mjs <name> <options json file> <debug port> [address file]: the Snap test page in a headless Chrome of my own; rows to runs/<name>.jsonl
import { spawn } from 'node:child_process'; import { readFileSync, writeFileSync, appendFileSync, rmSync } from 'node:fs';
const [,, name, optFile, port, link = 'SNAP'] = process.argv, here = new URL('.', import.meta.url).pathname;
const o = JSON.parse(readFileSync(optFile, 'utf8')), out = `${here}runs/${name}.jsonl`, dir = `${here}runs/${name}.chrome`, t0 = Date.now();
const query = readFileSync(`${here}../q/links-1222.txt`, 'utf8').split('\n').find((l) => l.startsWith(link + ' ')).split('?')[1].trim();
try { await fetch(`http://127.0.0.1:${port}/json`); console.log('port in use'); process.exit(1); } catch { /* free */ }
const c = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--mute-audio', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${dir}`, `--remote-debugging-port=${port}`, '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let t; for (let i = 0; i < 80 && !t; i++) { await wait(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch { /* not yet */ } }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); let n = 0; const open = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { open.get(d.id)?.(d.result ?? d.error); open.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') console.log('EXC', JSON.stringify(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 500)); else if (d.method === 'Runtime.consoleAPICalled' && ['error'].includes(d.params.type)) console.log(d.params.type, d.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300)); };
  const send = (method, params = {}) => new Promise((r) => { open.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); return r.result?.value; };
  await send('Runtime.enable'); await send('Page.enable'); await send('Page.navigate', { url: `http://localhost:5321/snap-bench.html?${query}` });
  for (let i = 0; i < 480 && !(await js('!!window.snapBench?.loaded')); i++) await wait(250);
  console.log(await js(`startSnapBench(${JSON.stringify(o)})`)); writeFileSync(out, ''); let got = 0, said = 0;
  for (;;) {
    await wait(2000);
    const s = await js(`(()=>{const b=window.snapBench; return {l:b.lines.slice(${got}),d:b.done,t:b.t,e:b.error,g:b.device,c:b.config,w:b.waves,p:b.pace,n:b.riders}})()`);
    if (!s) { console.log('page gone'); break; }
    for (const l of s.l) appendFileSync(out, l + '\n'); got += s.l.length;
    if (Date.now() - said > 20000 || s.d) { said = Date.now(); console.log(JSON.stringify({ sea: s.t?.toFixed?.(1), waves: s.w, pace: s.p, riders: s.n, lines: got, after: ((Date.now() - t0) / 1000).toFixed(0), ...(said && got === 0 ? { config: s.c } : {}) })); }
    if (s.d) { console.log('finished', got, 'lines', s.e ?? '', 'device', s.g, JSON.stringify(s.c)); break; }
  }
} finally { c.kill(); await wait(500); try { rmSync(dir, { recursive: true, force: true }); } catch { /* busy */ } }
process.exit(0);
