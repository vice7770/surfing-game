/**
 * A turn on level water with the game's own balance, from a speed reached slowly (set down at 8 m/s or less, 1 m/s a second, one second to settle), so that the jolt of being set down at full speed is no part of it. The stick goes out over 0.1 s and stays;
 * the speed is kept by a tow (TOW=1), or falls as the turn takes it (TOW=0). For each stance, speed and stick: how long the surfer stays up, the pull 0.5 to 1.5 s after the stick, the hardest over 0.3 s, the press of the feet, the way turned and the speed left after 1.5 s.
 *   env ADDRESS=<file> EXTRAS='["","wallGlide=on"]' node …/turns.mjs      SPEEDS, STICKS, TOW
 */
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { STEP, read, riderOptions, session, stanceInput, tow, type Any, type Read, type Stance } from '../../turn-ceiling/lab';

const list = (name: string, d: string): number[] => (process.env[name] ?? d).split(',').map(Number), SPEEDS = list('SPEEDS', '7.3,9,10.5,12'), STICKS = list('STICKS', '0.75,1'), TOW = process.env.TOW !== '0';
const EXTRAS = JSON.parse(process.env.EXTRAS ?? '["","wallGlide=on"]') as string[], water = new PlaneWater({ depth: 6 });
const mean = (r: Read[], k: keyof Read): number => r.reduce((a, b) => a + b[k], 0) / r.length;
for (const extra of EXTRAS) {
  const options = riderOptions(process.env.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', extra);
  for (const stance of ['stand', 'crouch', 'compress'] as Stance[]) for (const speed of SPEEDS) for (const stick of STICKS) {
    const from = Math.min(8, speed), s = session(options, from, water), input = { paddle: false, steer: 0, ...stanceInput(stance) }, before = Math.round(((speed - from) + 1) / STEP), rows: Read[] = [];
    for (let i = 0; i < before && s.rider.attached; i += 1) { s.step(STEP, water, input); if (s.rider.attached) tow(s, Math.min(speed, from + i * STEP), STEP); }
    const early = !s.rider.attached;
    for (let i = 0; i < 300 && s.rider.attached; i += 1) { input.steer = stick * Math.min(1, (i + 1) / 6); s.step(STEP, water, input); if (!s.rider.attached) break; const r = read(s); if (TOW) r.drag = tow(s, speed, STEP); rows.push(r); }
    const a = rows.slice(30, 90), way = rows.slice(0, 90).reduce((n, r) => n + r.yaw * STEP, 0); let hard = 0;
    for (let i = 0; i + 18 <= rows.length; i += 1) hard = Math.max(hard, mean(rows.slice(i, i + 18), 'pull'));
    console.log(JSON.stringify({ extra, stance, speed, stick, early, up: rows.length * STEP, pull: a.length ? mean(a, 'pull') : null, press: a.length ? Math.abs(mean(a, 'press')) : null, roll: a.length ? mean(a, 'rail') : null, lean: a.length ? mean(a, 'lean') : null, hard, way, left: rows[89]?.ground ?? null, test: s.rider.attached ? null : (s.rider as Any).fallTest }));
  }
}
