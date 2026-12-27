// How many of the sea's sounds never reach the ear (dev only): long.mjs --page=sounds-lost.js, 45 s of a ride before the measuring begins. Each answer of the sea's worker brings its lip's landings and its
// paddle strokes; the game hears those of the answer that lies there when a picture is made (`soundFrame` in main.ts, the only reader of `roar`). An answer that is replaced before that is never heard.
const host = window.breaklineDiagnostics.mode.host, port = host.port, old = port.onmessage, C = { answers: 0, heardAnswers: 0, lip: 0, lipHeard: 0, stroke: 0, strokeHeard: 0 };
let inside = false;
port.onmessage = (event) => {
  const s = event.data.snapshot;
  if (s) {
    const { roar, lipHitCount: lip, strokeHitCount: stroke } = s; let heard = false;
    C.answers += 1; C.lip += lip; C.stroke += stroke;
    Object.defineProperty(s, 'roar', { configurable: true, enumerable: true, get() { if (!inside && !heard) { heard = true; C.heardAnswers += 1; C.lipHeard += s.lipHitCount; C.strokeHeard += s.strokeHitCount; } return roar; } });
  }
  inside = true; try { old.call(port, event); } finally { inside = false; }
};
// A surfer who lies there paddles (`--stand` left out): the key held down.
if (!window.__weak?.standing) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true }));
await new Promise((done) => setTimeout(done, 45000));
window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', key: ' ', bubbles: true }));
C.phase = window.breaklineDiagnostics.mode.host.snapshot.status.ride?.phase;
port.onmessage = old;
return C;
