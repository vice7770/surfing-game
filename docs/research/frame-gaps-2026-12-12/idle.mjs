// Frame-gap round (2026-12-12): leave the page idle for --seconds without reloading it, from a second CDP connection to
// the Chrome a frame-gaps.mjs run drives (its samples during the idle read no callbacks). The window is minimized (a
// hidden page gets no rAF callbacks, so the game neither steps nor draws) and the page frozen (timers and workers stop),
// then both undone.
//   node docs/research/frame-gaps-2026-12-12/idle.mjs [--cdp=9421] [--seconds=150]
import { Page, sleep } from '../../../scripts/browser/cdp.mjs';

const args = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const port = Number(args.cdp ?? 9421);
const seconds = Number(args.seconds ?? 150);
const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = await Page.connect(list.find((e) => e.type === 'page').webSocketDebuggerUrl);
const { windowId } = await page.send('Browser.getWindowForTarget');
const log = (m) => console.log(`[${new Date().toISOString()}] ${m}`);
await page.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'minimized' } });
await sleep(1000);
log(`minimized; hidden ${await page.eval('document.hidden')}`);
let frozen = false;
try { await page.send('Page.setWebLifecycleState', { state: 'frozen' }); frozen = true; log('frozen'); } catch (e) { log(`not frozen: ${e.message}`); }
await sleep(seconds * 1000);
if (frozen) await page.send('Page.setWebLifecycleState', { state: 'active' });
await page.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'normal' } });
await sleep(1000);
log(`restored; hidden ${await page.eval('document.hidden')}`);
page.socket.close();
