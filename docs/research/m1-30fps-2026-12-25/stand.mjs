// A standing surfer without a player (dev only), for long.mjs, moments.mjs and price readings: the text of a script for the page (no backticks inside it). It makes `window.__stand`:
// `face()` finds a steep clean face beside white water, `stand(status)`, asked with every picture, puts a surfer there whenever nobody has stood for a second.
export const STAND = String.raw`(() => {
  const S = window.__stand = {};
  /**
   * A standing surfer without a player (long.mjs --stand): whenever nobody stands, a second of sea later a surfer is put standing on a face, as the game's own
   * test wave does it (TEST_WAVE_STARTS.ride). The face: 1 m high or more, 20 to 40 degrees steep, clean, with white water 5 to 14 m beside it; the surfer goes away from the white.
   */
  S.face = () => {
    const host = window.breaklineDiagnostics.mode.host, { xMin, zMin, spacing, nx, nz } = host.init.grid, s = host.snapshot.surface;
    const reach = (m) => Math.max(1, Math.round(m / spacing)), one = reach(1), six = reach(6), eta = (c, r) => s[2 * (r * nx + c)], white = (c, r) => s[2 * (r * nx + c) + 1];
    let best, most = 0;
    for (let c = reach(16); c < nx - reach(16); c += one) for (let r = six + one; r < nz - six - one; r += 1) {
      const x = xMin + c * spacing, z = zMin + r * spacing;
      if (Math.abs(x) > 110 || z < -170 || z > -35 || white(c, r) > 0.12) continue;
      const slope = (eta(c, r - one) - eta(c, r + one)) / (2 * one * spacing);
      if (!(slope > 0.36 && slope < 0.85)) continue;
      let top = -9, low = 9; for (let k = -six; k <= six; k += 1) { const h = eta(c, r + k); if (h > top) top = h; if (h < low) low = h; }
      if (!(top - low > 1)) continue;
      for (const way of [1, -1]) {
        let beside = 0; for (let m = 5; m <= 14; m += 1) for (const k of [-3, 0, 3]) beside = Math.max(beside, white(c - way * reach(m), r + Math.round(k / spacing)));
        const ahead = white(c + way * reach(10), r), score = (top - low) * slope * (beside > 0.5 ? 2 : 0.4) * (ahead < 0.2 ? 1 : 0.2) * (1 - Math.abs((eta(c, r) - low) / (top - low) - 0.5));
        if (score > most) { most = score; best = { x, z, way, height: +(top - low).toFixed(2), slope: +slope.toFixed(2), beside: +beside.toFixed(2) }; }
      }
    }
    return best;
  };
  S.placed = [];
  S.stand = (status) => {
    if (status.ride?.phase === 'standing') { S.stood = status.seaTime; return; }
    if (status.seaTime < Math.max(S.stood ?? 0, S.put ?? 0) + 1) return;
    S.put = status.seaTime; const f = S.face(); if (!f) return;
    S.put_(status.seaTime, f);
  };
  /** Puts the surfer on the face f, as the test wave on the straight reef starts (TEST_WAVE_REEF_STARTS.ride). */
  S.put_ = (seaTime, f) => {
    S.placed.push([+seaTime.toFixed(2), f]);
    window.breaklineDiagnostics.mode.place({ x: f.x, z: f.z, heading: f.way * 60 * Math.PI / 180, speed: 6.9, phase: 'standing', followSurface: true, posture: 'plumb' });
  };
})();`;
