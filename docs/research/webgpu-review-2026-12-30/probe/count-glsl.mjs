// Counts lines of GLSL written by hand in the game: template strings that look like GLSL. Usage: node count-glsl.mjs <src>
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const root = process.argv[2];
const files = [];
const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.ts') && !/\.test\.ts$|TestSupport/.test(p)) files.push(p); } };
walk(root);
const glsl = /\b(void main|gl_Position|gl_FragColor|vec[234]\s|vec[234]\(|float\s+\w+\s*[=(;]|uniform\s+\w+\s+\w+|varying\s|sampler2D|texture(2D|Lod)?\(|#include <|smoothstep\(|\bmix\()/;
let total = 0, dev = 0; const by = [];
for (const f of files) {
  const s = readFileSync(f, 'utf8');
  if (f.endsWith('Wgsl.ts')) continue;
  // template literals (nested ${} kept as text), good enough for a count
  let lines = 0, i = 0;
  while (i < s.length) {
    if (s.startsWith('//', i)) { i = s.indexOf('\n', i); if (i < 0) break; continue; }
    if (s.startsWith('/*', i) && !s.startsWith('/* glsl', i)) { i = s.indexOf('*/', i) + 2; continue; }
    const c = s[i];
    if (c === "'" || c === '"') { let j = i + 1; while (j < s.length && s[j] !== c && s[j] !== '\n') { if (s[j] === '\\') j++; j++; } const t = s.slice(i, j); if (glsl.test(t)) lines += 1; i = j + 1; continue; }
    if (c === '`') { let j = i + 1, depth = 0; while (j < s.length) { if (s[j] === '\\') { j += 2; continue; } if (s.startsWith('${', j)) { depth++; j += 2; continue; } if (depth && s[j] === '}') { depth--; j++; continue; } if (!depth && s[j] === '`') break; j++; }
      const t = s.slice(i + 1, j); if (glsl.test(t)) lines += t.split('\n').filter((l) => l.trim() && !l.trim().startsWith('//')).length; i = j + 1; continue; }
    i++;
  }
  if (!lines) continue;
  const r = relative(root, f);
  if (r.startsWith('dev')) dev += lines; else { total += lines; by.push([lines, r]); }
}
by.sort((a, b) => b[0] - a[0]);
console.log('files with GLSL (game, not dev):', by.length, 'lines:', total, ' dev pages:', dev);
const dir = {}; for (const [n, r] of by) { const d = r.split('/').slice(0, 3).join('/').replace(/\/[^/]+\.ts$/, ''); dir[d] = (dir[d] ?? 0) + n; }
console.log(Object.entries(dir).sort((a, b) => b[1] - a[1]).map(([d, n]) => `${n}\t${d}`).join('\n'));
console.log('--- largest'); console.log(by.slice(0, 40).map(([n, r]) => `${n}\t${r}`).join('\n'));
