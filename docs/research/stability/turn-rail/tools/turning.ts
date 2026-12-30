/**
 * What the turning does to the place of the water's push: the game's own board at the trim, roll, load, turning and slip of a steady turn on level water (`turn-ceiling/steady.ts`), then without its slip, without its turning, without either.
 *   env ADDRESS, STEADY (steady.ts's rows), ARM (on, wet), ASKS (rails), SPEEDS, STANCE   node …/turning.mjs
 */
import { readFileSync } from 'node:fs';
import { Hull, optionsOf, type Any } from './hull';
const E = process.env, D = 180 / Math.PI, f = (x: number, n = 0): string => x.toFixed(n), o = { ...optionsOf(readFileSync(E.ADDRESS!, 'utf8').trim()), ...(E.ARM === 'wet' ? { railWet: 'on' } : {}) } as Any; if (E.ARM !== 'wet') delete o.railWet;
const hull = new Hull(o), asks = (E.ASKS ?? '20,30,40,46').split(',').map(Number), speeds = (E.SPEEDS ?? '8,10.5,12').split(',').map(Number);
for (const line of readFileSync(E.STEADY!, 'utf8').trim().split('\n')) {
  const d = JSON.parse(line) as Any; if (d.stance !== (E.STANCE ?? 'compress') || !asks.includes(d.ask) || !speeds.includes(d.v0)) continue;
  const roll = d.rail / D, up = d.load * 75.54 * 9.81 * 0.97 * Math.cos(roll);
  const place = (turn: number, slip: number): string => {
    // `roll` + leans to one side; a turn to that side is + here, and the slip outward of it −.
    const at = { roll, rollRate: 0, turn: turn / D, slip: slip / D, speed: d.speed }; let lo = -0.3, hi = 0.8;
    for (let i = 0; i < 40; i += 1) { const m = (lo + hi) / 2; if (hull.pass(at, m, d.pitch / D, 0).up < up) lo = m; else hi = m; }
    const h = hull.here(at, (lo + hi) / 2, d.pitch / D, 0); return `${f((-1000 * h.roll) / (up / Math.cos(roll)))} mm on ${f(h.wet, 2)} m2`;
  };
  console.log(`${E.ARM} ${d.v0} m/s rail ${d.ask}, trim ${f(d.pitch, 1)}: steady turn, feet ${f(1000 * d.press)} mm on ${f(d.wet, 2)} m2 | turning and slip as there ${place(d.yaw, d.slip)}, slip the other way ${place(d.yaw, -d.slip)} | turning alone ${place(d.yaw, 0)} | slip alone ${place(0, d.slip)} / other way ${place(0, -d.slip)} | neither ${place(0, 0)}`);
}
