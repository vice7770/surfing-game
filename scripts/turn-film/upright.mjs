/**
 * Whether the surfer of a found ride is really up: the deck's tilt and the body's lean against the vertical, every 0.1 s from the highest nose to the end, and the moment each leaves 45 degrees for good. The game's own fall test can
 * come late: a surfer who lies on the side of a board that has turned over still counted as standing for 0.7 s (26 December). Run it on every ride before it is filmed.
 *
 *   node scripts/turn-film/upright.mjs <what ride.ts wrote, .table.json>
 *
 * The body's lean is that of the line from the board's middle to the body's. A film ends before `over`.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const DEG = 180 / Math.PI, arc = (x) => Math.acos(Math.max(-1, Math.min(1, x))) * DEG;
/** `wide`: one row a step: time, s, the board's middle, its lie as a quaternion, the body's middle, … ; `fell`: when the game counts the fall, s, or none. */
export function upright(wide, fell) {
  const rows = wide.map(([t, x, y, z, qx, qy, qz, qw, bx, by, bz]) => ({ t, nose: 90 - arc(2 * (qy * qz - qw * qx)), deck: arc(1 - 2 * (qx * qx + qz * qz)), body: arc((by - y) / Math.hypot(bx - x, by - y, bz - z)), higher: by - y }));
  const end = fell === undefined ? rows.length - 1 : rows.findLastIndex((r) => r.t <= fell + 1e-6);
  let top = 0; for (let n = 0; n <= end; n += 1) if (rows[n].nose > rows[top].nose && rows[n].deck < 90) top = n;
  /** The first moment after the last one within 45 degrees; none: still within at the end. */
  const leaves = (of) => { let n = end; while (n > top && rows[n][of] > 45) n -= 1; return n === end ? undefined : rows[n + 1].t; };
  const body = leaves('body'), deck = leaves('deck');
  return { rows, top, end, body, deck, over: body === undefined && deck === undefined ? undefined : Math.min(body ?? Infinity, deck ?? Infinity) };
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { wide, fell } = JSON.parse(readFileSync(process.argv[2], 'utf8')), u = upright(wide, fell), at = (t) => (t === undefined ? 'never' : `${t.toFixed(2)} s, ${(t - u.rows[u.top].t).toFixed(2)} s after the top`);
  console.log('s: nose up, deck off level, body off upright (deg), body higher than the board (m)');
  for (let n = u.top; n <= u.end; n += 6) { const r = u.rows[n]; console.log(`${r.t.toFixed(2)}: ${r.nose.toFixed(0)}, ${r.deck.toFixed(0)}, ${r.body.toFixed(0)}, ${r.higher.toFixed(2)}`); }
  console.log(`highest nose ${u.rows[u.top].nose.toFixed(0)} deg at ${u.rows[u.top].t.toFixed(2)} s; past 45 deg for good: body ${at(u.body)}; deck ${at(u.deck)}; the game counts the fall: ${at(fell)}`);
}
