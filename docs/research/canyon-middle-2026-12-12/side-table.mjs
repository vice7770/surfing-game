// canyon-middle W4b (2026-12-12): two arms' pass tables side by side, B beside them. It runs `pass-table.mjs` once per arm
// (the same B runs for both) and joins their rows line by line; the lines and their verdicts are pass-table's, unchanged.
//
//   node docs/research/canyon-middle-2026-12-12/side-table.mjs [--big] --b <B.json>[,…] --arm <name>=<runs> --arm <name>=<runs>
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const values = (name) => args.flatMap((a, i) => (a === `--${name}` ? [args[i + 1]] : []));
const big = args.includes('--big') ? ['--big'] : [];
const table = fileURLToPath(new URL('./pass-table.mjs', import.meta.url));
const arms = values('arm').map((spec) => {
  const out = execFileSync('node', [table, ...big, '--b', values('b')[0], '--arm', spec], { encoding: 'utf8' });
  const heading = out.split('\n').find((l) => l.startsWith('### ')).replace(/^### /, '');
  const rows = out.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Pass line') && !l.startsWith('| ---')).map((l) => l.slice(2, -2).split(' | '));
  const count = out.split('\n').find((l) => / pass, \d+ fail of /.test(l));
  return { name: spec.slice(0, spec.indexOf('=')), heading, rows, count };
});
console.log(`\n### ${arms.map((a) => a.heading).join('; and ')}\n`);
console.log(`| Pass line | ${arms.map((a) => `${a.name} | ${a.name}'s number`).join(' | ')} | B, same runs |`);
console.log(`| --- | ${arms.map(() => '--- | ---').join(' | ')} | --- |`);
arms[0].rows.forEach((row, i) => {
  const cells = arms.map((a) => { const r = a.rows[i]; if (r[0] !== row[0]) throw new Error(`row ${i}: ${r[0]} against ${row[0]}`); return `${r[1]} | ${r[2]}`; });
  console.log(`| ${row[0]} | ${cells.join(' | ')} | ${row[3]} |`);
});
console.log(`\n${arms.map((a) => `${a.name}: ${a.count}`).join(' ')}`);
