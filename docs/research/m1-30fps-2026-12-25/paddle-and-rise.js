// For `long.mjs --page=paddle-and-rise.js`, without `--stand` (dev only): the surfer in the line-up paddles for 5 s, lies still for 3, gets up, and is put back in the line-up 4 s later, over and
// over, by the sea's clock. For the price of a body while it lies, paddles and rises. What it saw stands first in the ride's `placed`: pictures of each phase.
const seen = {}, S = window.__stand = { placed: [[0, seen]] };
let from, held = '', risen = false;
const key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code === 'Space' ? ' ' : code, bubbles: true }));
const hold = (code) => { if (code === held) return; if (held) key('keyup', held); if (code) key('keydown', code); held = code; };
S.stand = (status) => {
  const phase = status.ride?.phase ?? 'nobody'; seen[phase] = (seen[phase] ?? 0) + 1;
  from ??= status.seaTime; const t = status.seaTime - from;
  if (t < 5) { hold('Space'); return; }
  hold('');
  if (t >= 8 && !risen) { risen = true; key('keydown', 'Enter'); setTimeout(() => key('keyup', 'Enter'), 120); }
  if (t >= 12) { from = undefined; risen = false; key('keydown', 'KeyR'); setTimeout(() => key('keyup', 'KeyR'), 120); }
};
window.__weak.standing = true;
return 'paddles and gets up, again and again';
