// For long.mjs --page=...: the big pass of a picture waits for the sea's second water of this picture. It needs a build whose `App.paint` asks `window.__later` first.
// In the address: `lateBy=sent` until that water is with the card, `back` until it is back in the worker, `time` for `lateMs` after the picture's begin every
// time. `lateMs`: the longest wait (18 without it). `lateFlush=off`: what the picture gave before its big pass may lie in Chrome's buffer until then (so until 27 December, 14:45). `lateFoam=on`: the live foam's own passes wait with the big pass, so nothing of this
// picture is with the card before the sea's water. Everything else of the picture is as it was.
const K = window.__weak, D = window.breaklineDiagnostics, port = D.mode.host?.port; if (!port) return 'no worker in this ride';
const asked = new URLSearchParams(location.search), LATEST = Number(asked.get('lateMs') ?? 18), by = asked.get('lateBy') ?? 'sent', flush = asked.get('lateFlush') !== 'off', foamToo = asked.get('lateFoam') === 'on';
let open = true, plan, timer, foam;
if (foamToo) { const draw = D.mode.drawFoamEngine.bind(D.mode); D.mode.drawFoamEngine = (...given) => { if (open) draw(...given); else foam = () => draw(...given); }; }
const foamNow = () => { const now = foam; foam = undefined; now?.(); };
const paint = (why) => {
  const { app, view, row } = plan; plan = undefined; clearTimeout(timer); foamNow(); app.paintNow(view);
  // The picture's own times: its big pass, and when the card has finished it.
  const p = K.pictures.at(-1); if (K.on && p && row === p[0]) { [p[11], p[12]] = K.big.map((t) => +t.toFixed(1)); p[14] = why; K.fence(p); }
};
window.__later = (app, view) => {
  if (plan) paint('next');
  if (open && by !== 'time') { foamNow(); return false; }
  plan = { app, view, row: undefined };
  timer = setTimeout(() => { if (plan) paint('latest'); }, Math.max(0, LATEST - (performance.now() - K.began)));
  // The foam's passes of this picture are given already: they go to the card now, and not with the big pass.
  if (flush) window.breaklineDiagnostics.renderer.getContext().flush();
  return true;
};
// The row of this picture is written when its callback ends: then the plan learns which one it is.
const push = Array.prototype.push, name = () => { const list = K.pictures; if (list.named) return; list.named = true; list.push = function (p) { if (plan) plan.row = p[0]; return push.call(this, p); }; }; name(); setInterval(name, 200);
const ask = port.postMessage.bind(port); port.postMessage = (m, ...rest) => { if (m?.type === 'advance') open = false; return ask(m, ...rest); };
const heard = port.onmessage; port.onmessage = (e) => {
  const { type, sent } = e.data ?? {};
  if (type === 'with the card' || type === 'back') { if (sent === 1 && type === (by === 'back' ? 'back' : 'with the card')) { open = true; if (plan && by !== 'time') paint(type); } return; }
  // The arrays of the picture that is still to be drawn go back to the worker with the next hand-over: draw it first.
  if (type === 'snapshot') { open = true; if (plan) paint('answer'); }
  heard.call(port, e);
};
new BroadcastChannel('weaker').postMessage({ tell: by !== 'time' });
return `the big pass waits: ${by}, ${LATEST} ms at the latest${foamToo ? ', the foam with it' : flush ? ', the foam goes ahead' : ''}`;
