// node paddle.mjs <server port> <debug port> <out prefix>: a series of a sprinting paddler. env SPOT=pool|canyon HOUR=Sunset|Dawn SIZE VW DPR WAIT
import { spawn } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
const [,, port, debug, out] = process.argv; const E = process.env; const prof = `${out}.chrome`;
const VW = Number(E.VW ?? 3600), VH = VW * 9 / 16, DPR = Number(E.DPR ?? 1.75), spot = E.SPOT ?? 'pool', size = E.SIZE ?? (spot === 'pool' ? 'Training' : 'Small');
const c = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', '--disable-backgrounding-occluded-windows', '--use-angle=metal', `--user-data-dir=${prof}`, `--remote-debugging-port=${debug}`, '--window-size=1600,900', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const end = (n) => { try { c.kill(); } catch { /* gone */ } setTimeout(() => { try { rmSync(prof, { recursive: true, force: true }); } catch { /* busy */ } process.exit(n); }, 800); };
process.on('uncaughtException', (e) => { console.log(String(e.stack).slice(0, 500)); end(1); });
process.on('unhandledRejection', (e) => { console.log(String(e?.stack ?? e).slice(0, 500)); end(1); });
process.on('SIGTERM', () => end(1));
setTimeout(() => { console.log('time is up'); end(1); }, 285000);
let ws;
for (let i = 0; i < 80 && !ws; i += 1) { await wait(300); try { const l = await (await fetch(`http://127.0.0.1:${debug}/json`)).json(); const p = l.find((x) => x.type === 'page'); if (p) ws = new WebSocket(p.webSocketDebuggerUrl); } catch { /* not up */ } }
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const open = new Map(); const said = [];
ws.addEventListener('message', (m) => { const o = JSON.parse(m.data); if (open.has(o.id)) { open.get(o.id)(o); open.delete(o.id); return; } if (o.method === 'Runtime.exceptionThrown') said.push('EXC ' + String(o.params.exceptionDetails.exception?.description).slice(0, 200)); });
const send = (method, params = {}) => new Promise((r) => { const k = ++id; open.set(k, r); ws.send(JSON.stringify({ id: k, method, params })); });
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: VW, height: VH, deviceScaleFactor: DPR, mobile: false });
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
const run = async (expression) => { const a = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); return a.result?.exceptionDetails ? `ERR ${a.result.exceptionDetails.exception?.description?.slice(0, 300)}` : a.result?.result?.value; };
const click = async (text, sel = 'button') => { for (let i = 0; i < 40; i += 1) { const hit = await run(`(() => { const b = [...document.querySelectorAll(${JSON.stringify(sel)})].find((e) => e.offsetParent && e.textContent.trim().startsWith(${JSON.stringify(text)})); if (b) { const t = b.textContent.trim().slice(0, 40); b.click(); return t; } return ''; })()`); if (hit) return hit; await wait(300); } return `NO "${text}"`; };
const key = (down) => send('Input.dispatchKeyEvent', { type: down ? 'keyDown' : 'keyUp', key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 });
await send('Page.navigate', { url: `http://localhost:${port}/?graphics=high` }); await wait(5000);
const steps = [await click('Surf')]; await wait(700);
for (let i = 0; i < 20 && !(await run(`document.querySelector('.bl-title')?.dataset.spot ?? ''`)); i += 1) await wait(300);
if (await run(`document.querySelector('.bl-title').dataset.spot`) !== spot) { steps.push(await click('Next')); await wait(700); }
steps.push(await run(`document.querySelector('.bl-title').dataset.spot`));
steps.push(await click(size, size === 'Training' || size === 'Peeling' ? 'button' : '.bl-size')); await wait(400); steps.push(await click(E.HOUR ?? 'Sunset')); await wait(1200);
steps.push(await click('Paddle out'));
for (let i = 0; i < 200; i += 1) { await wait(400); if (await run(`(() => { const l = document.querySelector('#loading:not(.is-hidden)'); return Boolean(globalThis.breaklinePhysical?.host?.snapshot) && !(l && l.offsetParent); })()`) === true) break; }
console.log(steps.join(' > '), await run(`[innerWidth, document.querySelector('canvas')?.width, document.querySelector('canvas')?.height].join(' ')`));
const where = `(() => { const p = breaklinePhysical, cam = p.camera.camera, b = p.host.snapshot.board, s = p.host.snapshot.status; const mul = (m, v) => [0,1,2,3].map((i) => m[i] * v[0] + m[i+4] * v[1] + m[i+8] * v[2] + m[i+12] * v[3]); const q = mul(cam.projectionMatrix.elements, mul(cam.matrixWorldInverse.elements, [b[0], b[1], b[2], 1])); return JSON.stringify({ t: s.seaTime, x: (q[0] / q[3] + 1) * innerWidth / 2, y: (1 - q[1] / q[3]) * innerHeight / 2, phase: s.ride?.phase ?? null }); })()`;
const now = async () => JSON.parse(await run(where));
const t0 = (await now()).t; const until = async (t) => { while ((await now()).t - t0 < t) await wait(30); };
await until(Number(E.WAIT ?? 3));
for (let i = 0; i < Number(E.VIEW ?? 0); i += 1) { for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: 'c', code: 'KeyC', windowsVirtualKeyCode: 67 }); await wait(400); }
if (Number(E.VIEW ?? 0)) await wait(2000);
// press twice and hold: the sprint
await key(true); await wait(120); await key(false); await wait(120); await key(true);
const start = (await now()).t - t0; const marks = [];
for (let k = 0; k < 18; k += 1) {
  await until(start + 0.8 + k * 0.17);
  const s = await now(); const w = VW * Number(E.W ?? 0.3), h = w * 9 / 16; const clip = { x: s.x - w * Number(E.LEFT ?? 0.62), y: s.y - h * Number(E.UP ?? 0.55), width: w, height: h, scale: 1 };
  const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 95, clip }); writeFileSync(`${out}-${String(k).padStart(2, '0')}.jpg`, Buffer.from(p.result.data, 'base64'));
  marks.push(+(s.t - t0).toFixed(2));
}
const full = await send('Page.captureScreenshot', { format: 'jpeg', quality: 60 }); writeFileSync(`${out}-full.jpg`, Buffer.from(full.result.data, 'base64'));
console.log('frames at', marks.join(' '), 'page said', said.slice(0, 3).join(' | ') || 'nothing');
end(0);
