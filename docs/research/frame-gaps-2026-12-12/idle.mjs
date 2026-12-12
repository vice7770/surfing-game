// Frame-gap round (2026-12-12): leave the page idle for --seconds without reloading it, from a second CDP connection to
// the Chrome a frame-gaps.mjs run drives. The page's main thread is held in the debugger (Debugger.pause), so no rAF
// callback runs and nothing is drawn; then it is resumed with every page state, the frame cap's clock included, as it
// was. (A first version minimized the window and froze the page: under the tools' focus emulation the page stayed
// visible and kept drawing, 14:59:48-15:02:19 UTC, so that attempt was no idle.)
//   node docs/research/frame-gaps-2026-12-12/idle.mjs [--cdp=9421] [--seconds=150]
import { Page, sleep } from '../../../scripts/browser/cdp.mjs';

const args = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const port = Number(args.cdp ?? 9421);
const seconds = Number(args.seconds ?? 150);
const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = await Page.connect(list.find((e) => e.type === 'page').webSocketDebuggerUrl);
const log = (m) => console.log(`[${new Date().toISOString()}] ${m}`);
let paused = false;
page.on('Debugger.paused', () => { paused = true; });
await page.send('Debugger.enable');
await page.send('Debugger.pause');
for (let i = 0; i < 50 && !paused; i += 1) await sleep(100);
log(`paused ${paused}`);
await sleep(seconds * 1000);
await page.send('Debugger.resume');
await page.send('Debugger.disable');
log('resumed');
page.socket.close();
