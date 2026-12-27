// For moments.mjs --stand --rounds=0 --script=...: the held game goes on one sea step for one picture, as on a computer that draws 60 a second, and says of
// each picture what the page had of the steep wall and how far it is from the picture before it. `--at` a little before the wall stands. The surfer is put on the
// wave once more, `--before=45` pictures later `--steps=48` of them are told, and saved with --shots.
// `--view=crest`: a camera that goes along with the end of the white water, 11 m before the wall (the same in two builds: it is led by the sea alone); without it the game's own.
// `--view=foam`: a camera that goes along too, 16 m before the end of the white water, and looks at it. `--view=own`: the game's own, also for a game without foam and wall (Low).
// `--put=12016 --face=12.5,-90,1`: the second row of a film puts its surfer on at the same step and the same place as the first (both are told: the first number of `told` less the steps before it, and `face`).
// `--pace=30`: as on a computer that draws 30, so two sea steps for one picture (with an arm whose limit is 30).
// A picture's numbers: [sea step, 1 when the page has the wall's lanes, where the drawn wall's crest stands (z, m), breaking line's rows before and after the wall's,
// the fronts, % of the points more than 16 of 255 away from the picture before, % away from the one before that].
const mode = D.mode, host = mode.host, STEP = 1000 / Number(options.pace ?? 60), S = window.__stand, live = mode.liveFoam, strip = D.water.strip, lane = {}, gl = R.getContext();
if ((!live || !strip) && !options.view) return { no: 'live foam or wall' }; // Low has neither: it can only be looked at, with --view
let clock = performance.now();
const rest = () => new Promise((done) => setTimeout(done, 0));
const picture = () => { clock += STEP; for (const f of H.waiting.splice(0)) f(clock); };
const at = () => Math.round(host.snapshot.status.seaTime * 60);
const { xMin, zMin, spacing, nx, nz } = host.init.grid;
// The end of the white on the wave the surfer was put on: the crest at each x near the last one, and the first white one from the clean side.
const lead = { way: 1, z: 0, x: 0 }, sea = { x: 0, z: 0, y: 0, vx: 0, vz: 0 };
const edge = () => {
  const s = host.snapshot.surface; let found;
  for (let m = -14; m <= 14 && !found; m += 1) {
    const c = Math.round((lead.x + lead.way * (14 - (m + 14)) - xMin) / spacing); if (c < 1 || c > nx - 2) continue;
    let top = -9, row = 0; for (let r = Math.max(1, Math.round((lead.z - 5 - zMin) / spacing)); r <= Math.min(nz - 2, Math.round((lead.z + 5 - zMin) / spacing)); r += 1) { const h = s[2 * (r * nx + c)]; if (h > top) { top = h; row = r; } }
    let white = 0; for (let r = row - 1; r <= row + 2; r += 1) white = Math.max(white, s[2 * (r * nx + c) + 1]);
    if (white > 0.5) found = { x: xMin + c * spacing, z: zMin + row * spacing, y: top };
  }
  if (found) { lead.x += 0.2 * (found.x - lead.x); lead.z += 0.2 * (found.z - lead.z); lead.y = (lead.y ?? found.y) + 0.1 * (found.y - (lead.y ?? found.y)); }
  // A slow, smooth follower (it swings to the place in about a second).
  const dt = 1 / 60, w = 3; for (const k of ['x', 'z']) { const v = `v${k}`; sea[v] += dt * (w * w * (lead[k] - sea[k]) - 2 * w * sea[v]); sea[k] += dt * sea[v]; } sea.y += 0.05 * ((lead.y ?? 1) - sea.y);
};
const next = async () => { const shown = host.snapshot; do { picture(); while (host.inFlight || host.pending > 0) await rest(); } while (host.snapshot === shown); };
// `--pace`: at the full width whatever the game's guard says (`--canvas=1080x608` for a game that draws three quarters). `--odd=1` or `0`: starts at an odd or even step of the sea, for the second row of a film (at 30 a picture has two, so one goes in between).
// `?snapshotPace=once` always goes two at a time: record that row first, see its first step in `told`, and give the other row the same.
const size = [R.setPixelRatio, R.setSize];
if (options.pace) { R.setPixelRatio(1); R.setSize(...(options.canvas ?? '1440x810').split('x').map(Number), false); R.setPixelRatio = R.setSize = () => {}; for (let n = 0; n < 4 && options.odd !== undefined && at() % 2 !== Number(options.odd); n += 1) { clock += 1000 / 60; await next(); } }
const START = options.put ? Number(options.put) : Math.round(Number(options.at.split(',')[0]) * 60) + 15; while (at() < START) await next();
const face = options.face ? (([x, z, way]) => ({ x, z, way }))(options.face.split(',').map(Number)) : S.face(); if (!face) return { no: 'face' };
S.put_(host.snapshot.status.seaTime, face);
Object.assign(lead, { way: face.way, x: face.x - 8 * face.way, z: face.z - 2 }); Object.assign(sea, { x: lead.x, z: lead.z, y: 1, vz: 6, vx: 6 * face.way });
for (let n = 0; n < Number(options.before ?? 45); n += 1) { await next(); edge(); }
const camera = H.camera.clone(), aim = () => { const { way } = lead; if (options.view === 'foam') camera.position.set(sea.x + 5 * way, sea.y + 2.2, sea.z + 16); else camera.position.set(sea.x + 13 * way, sea.y + 1.3, sea.z + 11); camera.up.set(0, 1, 0); if (options.view === 'foam') camera.lookAt(sea.x - 5 * way, sea.y - 0.3, sea.z + 1); else camera.lookAt(sea.x + 10 * way, sea.y - 0.7, sea.z); camera.updateMatrixWorld(true); };
const told = [], out = {}, write = live?.steep.write.bind(live.steep); let rows = [0, 0], one, two;
if (live) live.steep.write = (line, lanes, time) => { const before = line.count; write(line, lanes, time); rows = [before, line.count]; };
const crest = (x) => { if (strip) for (let slot = 0; slot < 8; slot += 1) { try { if (strip.map.count(slot) > 0 && strip.map.laneAt(slot, x, lane) && lane.g > 0.5) return lane.zc; } catch { return Number.NaN; } } return Number.NaN; };
const away = (a, b) => { if (!a || !b || a.length !== b.length) return -1; let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 16) n += 1; return +((400 * n) / a.length).toFixed(2); };
for (let n = 0; n < Number(options.steps ?? 48); n += 1) {
  const lanes = host.snapshot.steep !== undefined; picture();
  if (options.view && options.view !== 'own') { edge(); aim(); D.renderView(camera); }
  const url = options.shots ? R.domElement.toDataURL('image/jpeg', 0.92) : undefined;
  R.setRenderTarget(null); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
  told.push([at(), lanes ? 1 : 0, +crest(face.x).toFixed(3), rows[0], rows[1], live?.births.fronts ?? 0, away(px, one), away(px, two)]); two = one; one = px;
  if (url) out[`${options.only}-${options.view ?? 'own'}-${String(n).padStart(3, '0')}.jpg`] = url;
  while (host.inFlight || host.pending > 0) await rest();
}
if (live) live.steep.write = write;
[R.setPixelRatio, R.setSize] = size;
const mean = (k) => { const v = told.slice(2).map((t) => t[k]).filter((x) => x >= 0); return +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(2); };
out.face = face; out.told = told; out['points away from the picture before, %'] = mean(6); out['points away from the one before that, %'] = mean(7); out.size = `${gl.drawingBufferWidth} x ${gl.drawingBufferHeight}`;
return out;
