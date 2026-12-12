// Frame-gap round (2026-12-12): which drawn objects get a new geometry attribute every frame (three.js then makes a new
// WebGL buffer for it, and the old one is only freed when the garbage collector gets to it). Attaches to the page a
// frame-gaps.mjs run drives, walks every Object3D reachable from the physical mode's fields for --frames frames, and
// counts, per object, how often a geometry attribute (or the geometry itself, or its index) is a new object.
//   node docs/research/frame-gaps-2026-12-12/attribute-churn.mjs [--cdp=9421] [--frames=30]
import { Page } from '../../../scripts/browser/cdp.mjs';

const args = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const port = Number(args.cdp ?? 9421);
const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = await Page.connect(list.find((e) => e.type === 'page').webSocketDebuggerUrl);
const out = await page.eval(`new Promise((resolve) => {
  const mode = window.breaklineDiagnostics.mode;
  // The scene: the top parent of any Object3D among the mode's fields.
  let root = null;
  for (const v of Object.values(mode)) { if (v && v.isObject3D) { root = v; while (root.parent) root = root.parent; break; } }
  const seen = new WeakMap();
  const counts = new Map();
  let frames = 0;
  const path = (o) => { const n = []; for (let x = o; x && n.length < 4; x = x.parent) n.push(x.name || x.type); return n.join(' < '); };
  const step = () => {
    root.traverse((o) => {
      const g = o.geometry;
      if (!g || !g.attributes) return;
      const ids = [g, g.index, ...Object.values(g.attributes)];
      const prev = seen.get(o);
      if (prev && frames > 0) {
        const changed = ids.filter((x, i) => x !== prev[i]).length;
        if (changed) { const k = path(o) + ' [' + Object.keys(g.attributes).join(',') + ']'; counts.set(k, (counts.get(k) ?? 0) + changed); }
      }
      seen.set(o, ids);
    });
    frames += 1;
    if (frames <= ${Number(args.frames ?? 30)}) requestAnimationFrame(step); else resolve({ frames: frames - 1, root: root.type, top: [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12) });
  };
  requestAnimationFrame(step);
})`);
console.log(`${out.frames} frames of the ${out.root}`);
for (const [k, n] of out.top) console.log(`${(n / out.frames).toFixed(2)} new per frame  ${k}`);
page.socket.close();
