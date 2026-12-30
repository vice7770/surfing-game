// Leads the surfer on the Canyon's beach without a player (dev only), the same way in every arm:
//   node long-watch.mjs <arms.json> <arm> walk <out.json> --seconds=182 --led --page=<this file>
// Four stretches of 40 s: a walk on the damp strip, a walk on dry sand, a run on the damp strip, each half there (toward the lower x) and half back; and sitting down on dry
// sand (a press of A; without `beachSit` the surfer only stands there). 6 s between two of them to reach the next line.
// A pretended pad holds the stick; its tilt is the pace, as for a player. `window.__led`: every 0.1 s the page's clock, the stretch (-1 between two), x, z, how firm the sand is there (1 wet, 0 dry), m/s,
// and how high the head is over the feet, m (it tells whether they really sit).
const D = window.breaklineDiagnostics, water = D.water, scene = water.mesh.parent, W = (window.__walkPath ??= {});
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const smooth = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
/** `beachFirmness` (beachRunGait.ts): what the walk itself asks. */
const firm = (x, z) => Math.max(smooth(water.beachDepthAt(x, z) / 0.02), smooth((water.beachWetnessAt(x, z) - 0.02) / 0.28));
const pad = { axes: [0, 0, 0, 0], buttons: new Array(17).fill(0) };
navigator.getGamepads = () => [{ id: 'Pretended pad (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: performance.now(), axes: [...pad.axes], buttons: pad.buttons.map((v) => ({ pressed: v > 0.5, touched: v > 0, value: v })) }];
// The camera looks along (5.3, 2.65) and doesn't turn (`beachCameraOffset`): ahead and right on the screen, in the world's x and z.
const ahead = [0.8944, 0.4472], right = [-0.4472, 0.8944];
const push = (dx, dz, tilt) => { const far = Math.hypot(dx, dz) || 1; pad.axes[0] = tilt * (dx * right[0] + dz * right[1]) / far; pad.axes[1] = -tilt * (dx * ahead[0] + dz * ahead[1]) / far; };
// Who walks: of the groups in the scene with a head, the one furthest up the beach.
const headOf = (o) => { let head; o.traverse((b) => { if (b.isBone && /head$/i.test(b.name)) head ??= b; }); return head; };
const walker = scene.children.filter((o) => o.isGroup && headOf(o)).sort((a, b) => b.position.z - a.position.z)[0];
if (!walker) return { failed: 'nobody with a head', groups: scene.children.filter((o) => o.isGroup).map((o) => [o.name, +o.position.x.toFixed(1), +o.position.z.toFixed(1)]) };
const head = headOf(walker), who = walker.position, HOME_X = who.x, HOME_Z = who.z, grid = D.mode.host.init.grid, waterEnd = grid.zMin + (grid.nz - 1) * grid.spacing;
/** The pad's tilt for a share of the full pace: the dead zone and the stick's curve as the game has them (0.1 to 1 in steps, the nearest). */
const saved = JSON.parse(localStorage.getItem('breakline.settings.v1') ?? '{}').controls ?? {}, dead = saved.deadzoneGamepad ?? W.dead ?? 0.15, curve = saved.stickResponse ?? W.curve ?? 'linear', cubic = W.cubic ?? 0.6;
const shaped = (v) => { const t = Math.max(0, (v - dead) / (1 - dead)); return curve === 'precise' ? (1 - cubic) * t + cubic * t ** 3 : t; };
const tiltFor = (pace) => { let best = 1; for (let v = 0.05; v <= 1; v += 0.005) if (Math.abs(shaped(v) - pace) < Math.abs(shaped(best) - pace)) best = v; return best; };
const LONG = W.long ?? 40, BETWEEN = W.between ?? 6, FROM = W.from ?? HOME_X, DAMP = W.damp ?? waterEnd - 20.5, DRY = W.dry ?? waterEnd - 12;
/** Each line: its z and the pace on it; no pace: sitting down there. (On Medium waves the sand is damp two thirds of the time 19 to 22 m before the end of the sea's grid, and dry from 15 m on: beach-map.js.) */
const lines = W.lines ?? [[DAMP, 0.45], [DRY, 0.45], [DAMP - 0.9, 1], [DRY + 2, 0]];
const log = (window.__led = []); let start, last = [performance.now(), who.x, who.z], logged = 0;
W.stop = setInterval(() => {
  const now = performance.now(); if (!window.__weak?.on) { if (start) push(0, 0, 0); return; }
  start ??= now;
  const t = (now - start) / 1000, k = Math.floor(t / (LONG + BETWEEN)), into = t - k * (LONG + BETWEEN), line = lines[Math.min(k, lines.length - 1)];
  if (k >= lines.length) push(0, 0, 0);
  // Between two stretches: back to where the next one begins, on its own line, at a jog.
  else if (into > LONG) { const next = lines[Math.min(k + 1, lines.length - 1)]; push(FROM - who.x, next[0] - who.z, Math.hypot(FROM - who.x, next[0] - who.z) > 0.6 ? 0.8 : 0); }
  else if (!line[1]) { push(0, 0, 0); pad.buttons[0] = into > 0.5 && into < 0.65 ? 1 : 0; }
  // The way back lies 0.9 m further up, so that it prints its own sand.
  else { const way = into < LONG / 2 ? -1 : 1, aim = line[0] + (way > 0 ? 0.9 : 0); push(way, Math.max(-0.6, Math.min(0.6, (aim - who.z) * 0.8)), tiltFor(line[1])); }
  if (now - logged >= 100) { const speed = Math.hypot(who.x - last[1], who.z - last[2]) / Math.max(0.001, (now - last[0]) / 1000); log.push([Math.round(now), k < lines.length && into <= LONG ? k : -1, +who.x.toFixed(2), +who.z.toFixed(2), +firm(who.x, who.z).toFixed(2), +speed.toFixed(2), +(head.matrixWorld.elements[13] - who.y).toFixed(2)]); last = [now, who.x, who.z]; logged = now; }
}, 33);
return { from: [+HOME_X.toFixed(1), +HOME_Z.toFixed(1)], waterEnd: +waterEnd.toFixed(1), lines: lines.map(([z, pace]) => [+z.toFixed(1), pace && +tiltFor(pace).toFixed(2)]), dead, curve };
