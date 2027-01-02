// The drive a surfer finds who keeps the lip's own pace along the wave: gravity down the face along the board's way THROUGH the water, in shares of g, by the seconds since the lip let go beside them (rows) and the metres in front of the crest (columns).
// A board at 6 to 7 m/s loses about 0.2 g. WHAT=drive|slope|water|cover, PACE=<m/s along the crest, the lip's own unless given>, LANE=<pool m>
import { PoolWave } from 'TREE/src/wave/pool/PoolWave';
import { TUBE_RUN, tubeFloor } from 'TREE/src/wave/pool/TubeRun';
import { createWaterSample } from 'TREE/src/physics/SurfWater';
const H = Number(process.env.H ?? 2), focus = { x: 84.4, z: -213 };
Object.assign(TUBE_RUN, JSON.parse(process.env.TUBE_RUN ?? '{}'));
const wave = new PoolWave(focus as never, H, 'on') as any, floor = tubeFloor(focus, H), o: any = createWaterSample();
const lane = Number(process.env.LANE ?? -40), x = focus.x + lane;
const crestAt = (age: number): [number, number] => { const p0 = wave.at(x, -150, 40), t0 = 40 - p0.age, t = t0 + age; for (let q = -330; q < -10; q += 2) { const p = wave.at(x, q, t); if (Math.abs(p.age - age) < 1e-6) return [p.crest, t]; } return [NaN, t]; };
const k = (TUBE_RUN.skew as number), c = TUBE_RUN.pace * Math.sqrt(H / TUBE_RUN.reference), lean = Math.hypot(1, k), own = c * lean / 1 * 0 + c * (k + 1 / Math.tan(TUBE_RUN.angle * Math.PI / 180)) / lean;
const pace = Number(process.env.PACE ?? own), what = process.env.WHAT ?? 'drive', ds = [0.5, 0.8, 1.1, 1.4, 1.7, 2, 2.3, 2.6, 3, 3.5, 4, 5];
console.log(`${what}; the lip's pace along x ${own.toFixed(2)} m/s, the surfer's ${pace.toFixed(2)}; lane ${lane}`);
console.log('   age |' + ds.map((d) => d.toFixed(1).padStart(6)).join(''));
for (const age of (process.env.AGES ?? '-4,-3,-2,-1.5,-1,-0.6,-0.3,-0.1,0.1,0.3,0.5,0.7,0.9,1.1,1.3,1.5,1.8,2.2,2.6').split(',').map(Number)) {
  const [crest, t] = crestAt(age); let row = '';
  for (const d of ds) {
    const z = crest + d; o.bedY = -floor(x, z); wave.sampleSurface(x, 9, z, o, t);
    const sx = o.slopeX, sz = o.slopeZ, steep = Math.hypot(sx, sz), sin = steep / Math.hypot(1, steep);
    // over the ground: along −x at `pace`, staying in front of the crest
    const vx = -pace, vz = c * lean - k * pace, rx = vx - o.flowX, rz = vz - o.flowZ, r = Math.hypot(rx, rz) || 1;
    const along = (-(sx * rx + sz * rz)) / (steep || 1) / r;
    const v = what === 'drive' ? sin * along : what === 'slope' ? Math.atan(steep) * 180 / Math.PI : what === 'water' ? o.flowZ : what === 'through' ? r : o.surfaceY;
    row += v.toFixed(2).padStart(6);
  }
  console.log(age.toFixed(1).padStart(6) + ' |' + row);
}
