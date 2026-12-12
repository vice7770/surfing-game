// Frame-gap round (2026-12-12): one row per sample of a frame-gaps.mjs run with its replay (replay.mjs --out), as a
// Markdown table: when, the drawn gaps in display frames, p95, the cap's phase, GPU and main-thread ms, the guard, the
// heap, listeners, WebGL buffers, the sea's rate, the load, this Chrome's CPU and the thermal note.
//   node docs/research/frame-gaps-2026-12-12/table.mjs <run.json> <replay.json> [--every=1]
import { readFileSync } from 'node:fs';

const [runFile, replayFile] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const every = Number(process.argv.find((a) => a.startsWith('--every='))?.split('=')[1] ?? 1);
const run = JSON.parse(readFileSync(runFile, 'utf8'));
const replay = Object.fromEntries(JSON.parse(readFileSync(replayFile, 'utf8')).map((r) => [r.i, r]));
const t0 = run.samples[0]?.wallStart ?? 0;
const events = run.events.filter((e) => ['control', 'frozen', 'resumed', 'ride'].includes(e.kind));
console.log('| # | UTC | min | 1 / 2 / 3 / 4+ frames | p95 ms | phase p50 ms | GPU p50 / p95 ms | main p50 ms | scale | heap MB | listeners | GL buffers | sea | load | Chrome CPU % | thermal |');
console.log('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const s of run.samples) {
  for (const e of events.filter((e) => e.wall > (s.prev ?? 0) && e.wall <= s.wallStart)) console.log(`| | ${e.at.slice(11, 19)} | | **${e.kind}${e.cmd ? ` ${JSON.stringify(e.cmd).replace(/[{}"]/g, '')}` : ''}** | | | | | | | | | | | | |`);
  const r = replay[s.i];
  if (s.i % every === 0) {
    const h = r?.hist ?? s.gapHist;
    const chrome = s.machine.chrome ? Math.round(Object.values(s.machine.chrome).reduce((a, b) => a + b.cpu, 0)) : '';
    const therm = /No thermal warning/.test(s.machine.therm) ? 'none' : s.machine.therm.slice(0, 40);
    console.log(`| ${s.i} | ${s.at.slice(11, 19)} | ${((s.wallStart - t0) / 60000).toFixed(1)} | ${h[1]} / ${h[2]} / ${h[3]} / ${h['4+']} | ${r?.p95 ?? s.gapP95} | ${r?.fit?.phaseP50 ?? '–'} | ${s.gpuP50 ?? '–'} / ${s.gpuP95 ?? '–'} | ${s.cpuWorkP50} | ${s.guard?.level?.scale ?? '–'} | ${s.page?.heapUsedMB} | ${s.page?.listeners} | ${s.gl?.Buffer} | ${s.seaRate} | ${s.machine.load[0]} | ${chrome} | ${therm} |`);
  }
  run.samples[run.samples.indexOf(s) + 1] && (run.samples[run.samples.indexOf(s) + 1].prev = s.wallStart);
}
