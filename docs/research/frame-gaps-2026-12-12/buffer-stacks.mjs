// Frame-gap round (2026-12-12): who creates the WebGL buffers that frame-instrument.js counts piling up (created, never
// deleted). Attaches to the page a frame-gaps.mjs run already drives (a second CDP connection to the same Chrome), wraps
// createBuffer for --seconds to keep the caller's stack of each call, then restores it and prints the callers by count.
//   node docs/research/frame-gaps-2026-12-12/buffer-stacks.mjs [--cdp=9421] [--seconds=2]
import { Page, sleep } from '../../../scripts/browser/cdp.mjs';

const args = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const port = Number(args.cdp ?? 9421);
const seconds = Number(args.seconds ?? 2);
const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const target = list.find((e) => e.type === 'page');
const page = await Page.connect(target.webSocketDebuggerUrl);
await page.eval(`(() => {
  const proto = WebGL2RenderingContext.prototype;
  const wrapped = proto.createBuffer;
  window.__bufStacks = { wrapped, stacks: new Map(), calls: 0, frames: 0, limit: Error.stackTraceLimit };
  Error.stackTraceLimit = 40;
  proto.createBuffer = function (...a) {
    const s = window.__bufStacks;
    s.calls += 1;
    // The stack's frames outside three.js (the game's own code), up to 4, else three's own top frames.
    const lines = (new Error().stack ?? '').split('\\n').slice(2, 40).map((l) => l.trim());
    const own = lines.filter((l) => !l.includes('three.module')).slice(0, 4);
    const key = (own.length ? own : lines.slice(0, 4)).map((l) => l.replace(/\\(.*\\/(src|deps)\\//, '($1/').replace(/\\?[^:)]*/, '')).join(' < ');
    s.stacks.set(key, (s.stacks.get(key) ?? 0) + 1);
    return wrapped.apply(this, a);
  };
  return true;
})()`);
await sleep(seconds * 1000);
const out = await page.eval(`(() => {
  const s = window.__bufStacks;
  WebGL2RenderingContext.prototype.createBuffer = s.wrapped;
  Error.stackTraceLimit = s.limit;
  return { calls: s.calls, top: [...s.stacks.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8) };
})()`);
console.log(`${out.calls} createBuffer calls in ${seconds} s`);
for (const [stack, n] of out.top) console.log(`${n}\n  ${stack.split(' < ').join('\n  ')}`);
page.socket.close();
