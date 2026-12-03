// 3.8x: why 3 and 4 m/s are lost on the hold's first frame - the settle and the ramp traced (a debug probe).
import { it } from 'vitest';
import { DEG, Flat, Lab, STEP, euler } from './plant';
const water = new Flat();
it('trace', () => {
  for (const v of (process.env.SPEEDS ?? '4,5').split(',').map(Number)) {
    const lab = new Lab(water, 'point');
    lab.place(v);
    lab.hold = { speed: v, roll: 0, yawRate: 0, slip: 0 };
    const show = (tag: string, i: number) => { const rd = lab.read(); const d = euler(lab.board.orientation).heading - Math.atan2(lab.board.velocity.x, lab.board.velocity.z); process.stdout.write([tag, v, i, 'draft', rd.draft.toFixed(3), 'pitch', rd.pitch.toFixed(1), 'roll', rd.roll.toFixed(1), 'slipDeg', (d * DEG).toFixed(1), 'vy', lab.board.velocity.y.toFixed(2), 'y', lab.board.centerOfMass.y.toFixed(3)].join(" ") + "\n"); };
    for (let i = 0; i < Math.round(2.5 / STEP); i += 1) { lab.frame(); if (i % 15 === 0) show('settle', i); }
    const rail = Number(process.env.RAIL ?? 30);
    const m = Math.ceil(rail / 80 / STEP);
    for (let i = 1; i <= m; i += 1) { lab.hold = { speed: v, roll: Math.min(rail, 80 * i * STEP) / DEG }; lab.frame(); show('ramp', i); }
    lab.hold = { speed: v, roll: rail / DEG };
    for (let i = 0; i < 30; i += 1) { lab.frame(); if (i % 5 === 0) show('hold', i); }
  }
});
