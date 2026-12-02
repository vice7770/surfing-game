// 3.8j's flat-water exploration (run before the registration; no sea): his rider with the braced legs standing straight on
// `PlaneWater` from SPEEDS m/s in STANCE, with EXTRA's switch (`&deckHollow=on|dry`); every 10 frames the board's speed,
// pitch and roll, the hollow (open, entry, the stations' air paths tail to nose), the tail's bottom edge under the surface
// and V/sqrt(g d_T), the water's force and work on the rider, and each station's rail deck edges under the surface (cm).
//   ./node_modules/.bin/rolldown docs/research/stability/dry-legs/explore/flat.ts -o <bin>/flat.mjs --format esm --platform node
//   EXTRA='&deckHollow=dry' SPEEDS=7 STANCE=crouch FRAMES=110 node <bin>/flat.mjs
import '../../../../../scripts/stability-location';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../../src/physics/RideSession';
type Any = any;
const DEG = 180 / Math.PI;
const KEYS = ['rider', 'feltFrame', 'riderBody', 'stanceReach', 'deepen', 'cueLater', 'plantFloor', 'flows', 'legTwist', 'deckHollow'];
function opts(extra: string): Record<string, unknown> {
  (globalThis as Any).location = { search: `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced${extra}` };
  const settings = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
  const config = surfZoneConfigFor(settings, 1, true) as Any;
  const o: Record<string, unknown> = {};
  for (const k of KEYS) if (config[k] !== undefined) o[k] = config[k];
  return o;
}
const water = new PlaneWater({ depth: 3 });
const stance = process.env.STANCE ?? 'compress';
const extra = process.env.EXTRA ?? '&deckHollow=on';
for (const v0 of (process.env.SPEEDS ?? '3.5,4.5,5.5,6.5').split(',').map(Number)) {
  const o = opts(extra);
  const s = new RideSession(o as Any);
  s.place({ x: 0, z: 0, heading: 0, speed: v0, phase: 'standing' }, water);
  const b = s.board as Any;
  const rd = s.rider as Any;
  console.log(`== v0 ${v0} ${stance} ${JSON.stringify(o)}`);
  for (let n = 0; n < Number(process.env.FRAMES ?? 150); n += 1) {
    const t = n / 60;
    const input: Any = { paddle: false, popUp: false, steer: 0 };
    if (t >= 0.2 && stance !== 'none') input[stance] = 1;
    s.step(1 / 60, water, input);
    if (!rd.attached) { console.log(`  fell at ${t.toFixed(2)}`); break; }
    if (n % 10 === 9) {
      const fwd = new Vector3(0, 0, 1).applyQuaternion(b.orientation);
      const side = new Vector3(1, 0, 0).applyQuaternion(b.orientation);
      const pitch = Math.asin(fwd.y) * DEG;
      const roll = Math.asin(side.y) * DEG;
      const n12 = b.stationPatches.length;
      const rails: string[] = [];
      for (let st = 0; st < n12; st += 1) {
        const list = b.stationPatches[st];
        const last = list.length - 1;
        const dd = (k: number) => b.deckDepth(k);
        const rd2 = (o2: number, i2: number) => (Number.isFinite(o2) && Number.isFinite(i2) ? o2 + (o2 - i2) / 2 : o2);
        const l = rd2(dd(list[0]), dd(list[1])), r = rd2(dd(list[last]), dd(list[last - 1]));
        rails.push(`${(Math.max(l, r) * 100).toFixed(0)}/${(Math.min(l, r) * 100).toFixed(0)}`);
      }
      const bottom = (k: number) => { const sm = b.samples[k]; return sm.wet ? sm.surfaceY - b.point[k * 3 + 1] : -Infinity; };
      let tail = -Infinity;
      for (const strip of b.strips) { const d0 = bottom(strip[0]), d1 = bottom(strip[1]); tail = Math.max(tail, Number.isFinite(d1) ? d0 + (d0 - d1) / 2 : d0); }
      const V = b.alongFlow;
      const fr = tail > 0 ? V / Math.sqrt(9.81 * tail) : NaN;
      const mask = Array.from(b.hollowVent).join('');
      console.log(`  t ${t.toFixed(2)} v ${b.velocity.length().toFixed(2)} along ${V.toFixed(2)} pitch ${pitch.toFixed(1)} roll ${roll.toFixed(1)} open ${b.hollowOpen ? 1 : 0} entry ${b.hollowEntry.toFixed(2)} vent ${mask} tail ${(tail * 100).toFixed(1)}cm FrT ${fr.toFixed(2)} Frw ${rd.waterForce.length().toFixed(0)}N work ${rd.work.water.toFixed(0)} | low/high cm tail->nose ${rails.join(' ')}`);
    }
  }
}
