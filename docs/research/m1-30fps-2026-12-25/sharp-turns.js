// For `long.mjs --stand --page=sharp-turns.js` (dev only): the surfer who is put on the wave also turns, hard, one side after the other, until they fall; so that a ride has the spray of
// turns in it. Half a second straight, then 1.1 s of the deep turn (Space and an arrow) to the wave and as long away from it. By the sea's clock, so a slow ride has the same turns.
// What it saw stands first in the ride's `placed`: pictures with somebody standing, with a turn held, with the thrown wall of `?snapSplash=foam` drawn, the most of its pieces, the most rows of the splash.
const S = window.__stand, put = S.stand, seen = { standing: 0, turning: 0, wall: 0, pieces: 0, rows: 0 };
S.placed.unshift([0, seen]);
let from, held = [];
const key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code === 'Space' ? ' ' : code, bubbles: true }));
const hold = (codes) => { for (const c of held) if (!codes.includes(c)) key('keyup', c); for (const c of codes) if (!held.includes(c)) key('keydown', c); held = codes; };
S.stand = (status) => {
  put(status);
  const mode = window.breaklineDiagnostics.mode, wall = mode.foamLive?.board?.wall?.mesh;
  if (wall?.visible) { seen.wall += 1; seen.pieces = Math.max(seen.pieces, wall.geometry.instanceCount); }
  seen.rows = Math.max(seen.rows, mode.host?.snapshot.splashCount ?? 0);
  if (status.ride?.phase !== 'standing') { from = undefined; hold([]); return; }
  from ??= status.seaTime; seen.standing += 1;
  const t = status.seaTime - from, way = S.placed.at(-1)?.[1].way ?? 1;
  if (t < 0.5) { hold([]); return; }
  seen.turning += 1;
  hold(['Space', (Math.floor((t - 0.5) / 1.1) % 2 ? -way : way) > 0 ? 'ArrowRight' : 'ArrowLeft']);
};
return 'sharp turns begin';
