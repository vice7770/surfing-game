// Which of these tests can a change touch at all? node touched.mjs <old worktree> <new worktree> <list of test files> <out prefix>
// Each test is packed with everything it uses, unused code left out, from both trees. Two packs that are equal byte for byte give the same result.
// Never left out: a test that reads files itself or runs other programs, a new test, and one that cannot be packed.
import { createRequire } from 'node:module';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const [oldTree, newTree, list, out] = process.argv.slice(2);
const { rolldown } = await import(createRequire(`${newTree}/package.json`).resolve('rolldown'));
const pack = async (tree, file) => {
  const bundle = await rolldown({ cwd: tree, input: file, platform: 'node', external: (id) => !id.startsWith('.') && !id.startsWith('/'), logLevel: 'silent' });
  const { output } = await bundle.generate({ format: 'esm', minify: { compress: false, mangle: false, codegen: { removeWhitespace: true } } }); await bundle.close();
  return output.map((o) => (o.type === 'chunk' ? o.code : `${o.fileName} ${o.source?.length}`)).join('\n').replaceAll(tree, '');
};
// What reads a file or starts a program by itself is not told by its code.
const READS = /node:fs|readFile|readdir|child_process|execFile|spawn\(|import\.meta\.glob|Worker\(/;
const files = readFileSync(list, 'utf8').split('\n').filter(Boolean), touched = [], same = [], reads = [], unknown = [];
const one = async (file) => {
  if (!existsSync(`${oldTree}/${file}`)) return touched.push(file);
  try {
    const [a, b] = [await pack(oldTree, file), await pack(newTree, file)];
    (a !== b ? touched : READS.test(b) ? reads : same).push(file);
  } catch (error) { unknown.push(`${file}  ${String(error.message).split('\n')[0].slice(0, 90)}`); }
};
const line = [...files], begun = Date.now();
await Promise.all([0, 1].map(async () => { while (line.length) await one(line.shift()); }));
const write = (name, rows) => writeFileSync(`${out}-${name}.txt`, rows.sort().join('\n') + (rows.length ? '\n' : ''));
write('touched', touched); write('same', same); write('reads', reads); write('unknown', unknown);
console.log(`${files.length} tests in ${((Date.now() - begun) / 1000).toFixed(0)} s: ${touched.length} have other code, ${reads.length} the same code but read files or start programs, ${unknown.length} could not be packed, ${same.length} the same code byte for byte`);
