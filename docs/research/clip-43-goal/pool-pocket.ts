import { PoolWave } from '../../../src/wave/pool/PoolWave';
import { POOL_BARREL_FACES, POOL } from '../../../src/wave/pool';
const G = 9.81, K = 3.6;
for (const size of ['small', 'big'] as const) {
  const H = POOL_BARREL_FACES[size];
  const w = new PoolWave({ x: 0, z: -130 }, H) as any;
  const lag = size === 'big' ? 1.1 : 1.6;
  const tCurl = (x: number) => -x / 5.5 + lag + POOL.period * 0.5;
  const crestAt = (x: number, t: number) => { w.profile.set(x, t, 0, H, w.front, -130); return w.profile.crest; };
  for (const x0 of [-50, -30]) {
    const t0 = tCurl(x0);
    const a = crestAt(x0, t0), b = crestAt(x0 - 5.5 * 0.1, t0 + 0.1);
    const vz = (b - a) / 0.1, vx = -5.5;
    console.log('==', size, 'H', H, 'curl at x', x0, 'moves', vx, vz.toFixed(2), 'm/s =', (Math.hypot(vx, vz) * K).toFixed(1), 'km/h over the ground');
    for (const ahead of [1, 2, 3, 4, 6, 8, 10, 13]) {
      const x = x0 - ahead, t = t0; // the curl runs toward -x, so ahead = smaller x
      const crest = crestAt(x, t);
      const c2 = crestAt(x - 0.55, t + 0.1);
      const top = w.surfaceAt(x, crest, t);
      let low = Infinity; for (let d = 0; d < 14; d += 0.02) low = Math.min(low, w.surfaceAt(x, crest + d, t));
      let d = 0; while (w.surfaceAt(x, crest + d, t) > low + 0.5 * (top - low) && d < 14) d += 0.01;
      const out: any = { bedY: -1.5 };
      w.sampleSurface(x, 0, crest + d, out, t);
      const V = { x: vx, z: (c2 - crest) / 0.1 };
      const r = { x: V.x - out.flowX, z: V.z - out.flowZ }, n = Math.hypot(r.x, r.z);
      const along = (out.slopeX * r.x + out.slopeZ * r.z) / n; // rise per metre along the heading through the water
      const steep = Math.hypot(out.slopeX, out.slopeZ);
      const off = Math.acos(Math.max(-1, Math.min(1, -along / steep))) * 180 / Math.PI;
      const drive = -G * along / Math.sqrt(1 + along * along) * K;
      console.log(' ', String(ahead).padStart(2), 'm ahead, mid-face: slope', (Math.atan(steep) * 180 / Math.PI).toFixed(0) + '°', 'speed through the water', (n * K).toFixed(1), 'km/h, heading off straight down', off.toFixed(0) + '°', 'push', drive.toFixed(1), 'km/h/s, less flat drag 6.25 =', (drive - 6.25).toFixed(1));
    }
  }
}
