// The sea at the tank's edge alone (linear, no floor): how straight each wave is over the whole map, by the swell's spread.
import '../../../../scripts/stability-location';
(globalThis as any).location = { search: '?canyonWaves=true&barBreak=vb&canyonMiddle=shifted&canyonLine=straight&canyonHold=on' };
const { surfZoneConfigFor } = await import('../../../../src/game/PhysicalMode');
const { physicalSettingsFor } = await import('../../../../src/game/SurfConditions');
const { surfZoneSea } = await import('../../../../src/wave/SurfZoneSimulation');
const med = (v: number[]) => v.slice().sort((a, b) => a - b)[Math.floor(v.length / 2)];
const pct = (v: number[], q: number) => v.slice().sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(q * v.length))];
for (const swell of ['practice', 'medium', 'big']) for (const s of [150, 600, 2000, 6000, 20000]) {
  const bends: number[] = [], tilts: number[] = [], lows: number[] = [], Hs: number[] = [];
  for (const seed of [1, 2]) {
    const settings = physicalSettingsFor('canyon', { swell, tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
    const config: any = { ...surfZoneConfigFor(settings as any, seed, true), spreading: s };
    const sea = surfZoneSea(config), z = -390;
    // Crossing times at x = 0, then each wave followed along x by its crest's time; m = time x the crest's speed.
    const c = Math.sqrt(9.81 * 7.9) * 0.94;
    const xs: number[] = []; for (let x = -195; x <= 195; x += 15) xs.push(x);
    const dt = 0.1, T = 240;
    const crest = (x: number, t0: number, w: number) => { let b = -9, bt = t0; for (let t = t0 - w; t <= t0 + w; t += dt) { const e = sea.elevation(x, z, t); if (e > b) { b = e; bt = t; } } return [bt, b]; };
    for (let t = 20; t < T; t += dt) {
      const e = sea.elevation(0, z, t); if (!(e > 0.35 * config.significantHeight && e > sea.elevation(0, z, t - dt) && e >= sea.elevation(0, z, t + dt))) continue;
      const line: number[] = [], h: number[] = []; let last = t;
      const half = Math.floor(xs.length / 2);
      const L: number[] = new Array(xs.length), A: number[] = new Array(xs.length); L[half] = t; A[half] = e;
      for (const w of [1, -1]) { last = t; for (let i = half + w; i >= 0 && i < xs.length; i += w) { const [bt, b] = crest(xs[i], last, 1.2); L[i] = bt; A[i] = b; last = bt; } }
      const zs = L.map((v) => v * c);
      bends.push(Math.max(...zs) - Math.min(...zs));
      const mx = 0, mz = zs.reduce((a, b) => a + b, 0) / zs.length; let sxx = 0, sxz = 0; xs.forEach((x, i) => { sxx += (x - mx) ** 2; sxz += (x - mx) * (zs[i] - mz); });
      tilts.push(Math.abs(Math.atan(sxz / sxx) * 180 / Math.PI)); lows.push(Math.min(...A) / Math.max(...A)); Hs.push(e);
    }
  }
  console.log(swell.padEnd(9), 'spread', String(s).padStart(5), 'waves', bends.length, 'bend over 390 m: median', med(bends).toFixed(1), 'nine tenths', pct(bends, .9).toFixed(1), 'm; tilt', med(tilts).toFixed(2), 'deg; lowest over highest part', med(lows).toFixed(2));
}
