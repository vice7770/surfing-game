// What the question "how high is the wall's water here?" costs the card for each corner of a foam piece, by its parts and with several cures: the real walls and pieces of one ride
// (lanes.json), 524,288 corners a draw, no game. node bench.mjs [<tree with src/ and node_modules>] ; `--variants=today,quick,…`. Dev only.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'; import { createRequire } from 'node:module'; import { tmpdir } from 'node:os'; import { dirname, join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
import { launch } from '../../../../scripts/browser/cdp.mjs'; import { BUSY_SUM, FIXED_SUM, holdRides, serve, takeTurn } from '../lib.mjs';
import { variants } from './variants.mjs';
const argv = process.argv.slice(2), root = resolve(argv.find((a) => !a.startsWith('--')) ?? '.'), only = argv.find((a) => a.startsWith('--variants='))?.slice(11).split(',');
const { createServer } = await import(pathToFileURL(createRequire(root + '/').resolve('vite')).href), cache = mkdtempSync(join(tmpdir(), 'wall-bench-'));
const server = await createServer({ root, configFile: false, appType: 'custom', logLevel: 'error', cacheDir: cache, server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true } });
const { steepOwnPars, steepPars } = await server.ssrLoadModule('/src/scene/water/steepGlsl.ts');
const built = argv.find((a) => a.startsWith('--built='))?.slice(8), other = built ? await server.ssrLoadModule(`/@fs${resolve(built)}/src/scene/water/steepGlsl.ts`) : undefined; await server.close(); rmSync(cache, { recursive: true, force: true });
const moments = JSON.parse(readFileSync(new URL('./lanes.json', import.meta.url), 'utf8')).filter((m) => m.living > 20000);
const list = variants(steepPars + steepOwnPars, other && other.steepPars + other.steepOwnPars).filter((v) => !only || only.includes(v.id));
const give = takeTurn('the wall bench'); const files = await serve(new URL('.', import.meta.url).pathname), page = await launch({ url: `${files.origin}lanes.json`, width: 400, height: 300, port: 9493, args: ['--headless=new', '--mute-audio'] }); const held = holdRides(3, () => {});
try {
  const told = await page.eval(`(() => { const list = ${JSON.stringify(list)}, moments = ${JSON.stringify(moments.map((m) => ({ sea: m.sea, steepHead: m.steepHead, steepLane: m.steepLane, steepTop: m.steepTop, pieces: m.pieces })))};
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 4; const gl = canvas.getContext('webgl2', { antialias: false }), px = new Uint8Array(4), COUNT = 524288, out = [];
    const shader = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s).slice(0, 400)); return s; };
    const programs = list.map((v) => { try { const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, v.text)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, '#version 300 es\\nprecision highp float; out vec4 c; void main() { c = vec4( 1.0 ); }')); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p).slice(0, 400)); return p; } catch (e) { out.push(v.id + ' DOES NOT COMPILE: ' + e.message); return undefined; } });
    const middle = (v) => [...v].sort((a, b) => a - b)[v.length >> 1], done = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    for (const m of moments) { const n = m.pieces.length / 3, at = new Float32Array(3 * COUNT); for (let i = 0; i < COUNT; i += 1) { const k = (i >> 2) % n, c = i & 3; at[3 * i] = m.pieces[3 * k] + 0.12 * (c & 1 ? 1 : -1); at[3 * i + 1] = m.pieces[3 * k + 1]; at[3 * i + 2] = m.pieces[3 * k + 2] + 0.12 * (c & 2 ? 1 : -1); }
      const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, at, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      const reads = programs.map(() => []);
      programs.forEach((p) => { if (!p) return; gl.useProgram(p); const u = (name) => gl.getUniformLocation(p, name); gl.uniform4fv(u('steepHead'), new Float32Array(m.steepHead)); gl.uniform4fv(u('steepLane'), new Float32Array(m.steepLane)); gl.uniform2fv(u('steepTop'), new Float32Array(m.steepTop)); gl.uniform1f(u('steepShown'), 1); gl.drawArrays(gl.POINTS, 0, COUNT); }); done();
      for (let r = 0; r < 5; r += 1) programs.forEach((p, i) => { if (!p) return; gl.useProgram(p); gl.drawArrays(gl.POINTS, 0, COUNT); done(); const from = performance.now(); for (let k = 0; k < 6; k += 1) gl.drawArrays(gl.POINTS, 0, COUNT); done(); reads[i].push((performance.now() - from) / 6); });
      out.push('sea second ' + m.sea + ', ms for 524,288 corners'); list.forEach((v, i) => { if (programs[i]) out.push('  ' + middle(reads[i]).toFixed(2).padStart(6) + '  ' + v.id); }); }
    return out; })()`);
  console.log(told.join('\n')); const sum = await page.eval(FIXED_SUM); console.log(`fixed sum ${sum} ms${sum < BUSY_SUM ? '' : ' NOT QUIET'}`);
} finally { await page.close(); held.release(); give(); }
process.exit(0);
