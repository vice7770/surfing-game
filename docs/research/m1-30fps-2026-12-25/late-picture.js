// For long.mjs --page=...: the big pass of a picture waits for the sea's second water of this picture. It needs a build whose `App.paint` asks `window.__later` first.
// In the address: `lateBy=sent` until that water is with the card, `back` until it is back in the worker, `time` for `lateMs` after the picture's begin every
// time. `lateMs`: the longest wait (18 without it). Everything else of the picture is as it was.
const K = window.__weak, D = window.breaklineDiagnostics, port = D.mode.host?.port; if (!port) return 'no worker in this ride';
const asked = new URLSearchParams(location.search), LATEST = Number(asked.get('lateMs') ?? 18), by = asked.get('lateBy') ?? 'sent';
let open = true, plan, timer;
const paint = (why) => {
  const { app, view, row } = plan; plan = undefined; clearTimeout(timer); app.paintNow(view);
  // The picture's own times: its big pass, and when the card has finished it.
  const p = K.pictures.at(-1); if (K.on && p && row === p[0]) { [p[11], p[12]] = K.big.map((t) => +t.toFixed(1)); p[14] = why; K.fence(p); }
};
window.__later = (app, view) => {
  if (plan) paint('next');
  if (open && by !== 'time') return false;
  plan = { app, view, row: undefined };
  timer = setTimeout(() => { if (plan) paint('latest'); }, Math.max(0, LATEST - (performance.now() - K.began)));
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
return `the big pass waits: ${by}, ${LATEST} ms at the latest`;
