import { TurnForce } from '../../../../src/physics/turnForce.ts';
// On claude/turn-force (48053f0b5): node --experimental-strip-types docs/research/m1-30fps-2026-12-25/turn-look/ripple.ts
const DEG = 180 / Math.PI, H = 1 / 60, LENGTH = 0.8;
// What the stick asks for on level water while the speed goes up and down by `amp` m/s: how far it trembles, and how much lower its middle lies than at a steady speed. The body follows what is asked at once: no pace limit, so an upper bound.
function run(v0: number, stick: number, amp: number, hz: number): [number, number] {
  const t = new TurnForce() as any, all: number[] = []; let asked = 0;
  for (let i = 0; i < 12 / H; i += 1) {
    const v = v0 + amp * Math.sin(2 * Math.PI * hz * i * H);
    t.feel(0, asked, asked, v, H);
    asked = t.lean(stick, v, LENGTH, asked) ?? 0;
    if (i * H > 6) all.push(asked * DEG);
  }
  return [Math.max(...all) - Math.min(...all), all.reduce((a, b) => a + b, 0) / all.length];
}
console.log('speed m/s | stick | steady lean | ripple of the speed: tremble / middle lower, degrees');
for (const v of [6, 7, 8, 9, 10]) for (const stick of [0.75, 1]) {
  const steady = run(v, stick, 0, 1)[1];
  console.log(`${v} | ${stick} | ${steady.toFixed(1)} | ${[[0.1, 1], [0.1, 2], [0.2, 1], [0.2, 2], [0.4, 1], [0.4, 2]].map(([a, f]) => { const [p, m] = run(v, stick, a, f); return `${a} at ${f} Hz: ${p.toFixed(1)} / ${(steady - m).toFixed(1)}`; }).join('  ')}`);
}
