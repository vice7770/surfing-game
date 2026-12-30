// Finished GLSL texts in, WGSL out, the same bytes each time. Dev only.
//   node scripts/webgpu-water/translate.mjs <programs.json or a capture's moment-<hold>.json> [<new folder for the WGSL>]
// Prints how many programs went through, at what the others stop, and the lines: as they are / only spelled otherwise / by a rule.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { translateProgram } from './glsl-to-wgsl.js';
const [from, to] = process.argv.slice(2), read = JSON.parse(readFileSync(from, 'utf8')), programs = Array.isArray(read) ? read : read.programs, lines = [0, 0, 0], stops = new Map(); let through = 0;
if (to) mkdirSync(to, { recursive: true });
programs.forEach(({ vs, fs }, i) => {
  try {
    const { vertex, fragment, stats } = translateProgram(vs, fs); through += 1; for (const s of [stats.vertex, stats.fragment]) [s.asTheyAre, s.spelling, s.byRule].forEach((n, k) => { lines[k] += n; });
    if (to) { writeFileSync(`${to}/${i}-corners.wgsl`, vertex); writeFileSync(`${to}/${i}-points.wgsl`, fragment); }
  } catch (error) { const why = String(error.message).replace(/, line [^:]*/, '').split('\n')[0].slice(0, 110); stops.set(why, [...stops.get(why) ?? [], i]); }
});
console.log(`${through} of ${programs.length} programs, lines ${lines.join(' / ')}`); for (const [why, which] of [...stops].sort((a, b) => b[1].length - a[1].length)) console.log(`${which.length} stop at: ${why} (${which.join(', ')})`);
