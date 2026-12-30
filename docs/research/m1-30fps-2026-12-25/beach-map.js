// How firm and how deep under water the Canyon's beach is, by distance from the end of the sea's grid, over 80 s (page script; returns a map)
// For each line: the middle firmness over x 61 to 135, the share of places that are damp (0.2 to 1 without water on them), the share under more than 5 mm, the share too deep to walk (> 0.1 m)
const D = window.breaklineDiagnostics, water = D.water, grid = D.mode.host.init.grid, waterEnd = grid.zMin + (grid.nz - 1) * grid.spacing;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const smooth = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
const sums = {}, times = [];
for (let n = 0; n < 40; n += 1) {
  await wait(2000);
  times.push(+D.mode.host.snapshot.status.seaTime.toFixed(0));
  for (let dz = -42; dz <= -15; dz += 1.5) {
    const s = (sums[dz] ??= { firm: 0, damp: 0, wet: 0, deep: 0, count: 0, most: 0 });
    let wetNow = 0;
    for (let x = 61; x <= 135; x += 2) { const z = waterEnd + dz, d = water.beachDepthAt(x, z), f = Math.max(smooth(d / 0.02), smooth((water.beachWetnessAt(x, z) - 0.02) / 0.28)); s.firm += f; if (f > 0.2 && d <= 0.005) s.damp += 1; if (d > 0.005) { s.wet += 1; wetNow += 1; } if (d > 0.1) s.deep += 1; s.count += 1; }
    s.most = Math.max(s.most, wetNow / 38);
  }
}
const map = Object.keys(sums).map(Number).sort((a, b) => a - b).map((dz) => { const s = sums[dz], share = (v) => Math.round(100 * v / s.count); return `${dz}: firm ${(s.firm / s.count).toFixed(2)}, damp ${share(s.damp)} %, wet ${share(s.wet)} % (most ${Math.round(100 * s.most)}), deep ${share(s.deep)} %`; });
return { waterEnd: +waterEnd.toFixed(2), sea: [times[0], times.at(-1)], map };
