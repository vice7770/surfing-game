/** Start 2's place, by `LINE.md`: from which distance most waves have a surfer who is up one second after the stand, without the wall. node choose.mjs <run ...> */
import { readRun } from './count.mjs';
for (const file of process.argv.slice(2)) {
  const { control, surfers } = readRun(file);
  console.log(`${control.swell} ${control.seed}, ${control.face ? 'with the wall in the sea' : 'the switch left out'}`);
  control.starts.forEach((s, i) => { const v = surfers.filter((q) => q.start === i && q.side === 'off' && q.style === 'r2-along'), stood = v.filter((q) => q.stood), up = stood.filter((q) => q.up(1)); console.log(`  x ${s.x}, ${-s.z} m out: ${v.length} waves, ${stood.length} stood, ${up.length} up after 1 s; stood at ${stood.map((q) => `${q.x0}:${q.z0}`).join(' ')}`); });
}
