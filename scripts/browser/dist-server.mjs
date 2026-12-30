// Serves a built game to a browser tool on this machine, with text packed (gzip) as a real host sends it. Dev only.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.m4a': 'audio/mp4', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2' };
const TEXT = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.wasm', '.txt']);

/** `rules`, asked anew for each request: `gone(path)`, a file this host no longer has; `down()`, no answer at all; `hold(path)`, a promise the answer waits for; `more(path)`, lines to put after a script's own. */
export async function serveDist(dir, rules = {}) {
  const root = resolve(dir), packed = new Map();
  const server = createServer(async (request, response) => {
    if (rules.down?.()) { request.socket.destroy(); return; }
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    const file = join(root, path === '/' ? 'index.html' : path), kind = extname(file);
    await rules.hold?.(path);
    if (rules.gone?.(path) || !file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) { response.writeHead(404).end(); return; }
    const more = rules.more?.(path);
    if (more) { response.writeHead(200, { 'content-type': TYPES[kind], 'cache-control': 'no-store' }); response.end(`${readFileSync(file, 'utf8')}\n${more}`); return; }
    let body = packed.get(file);
    if (!body) {
      body = readFileSync(file);
      if (TEXT.has(kind)) body = gzipSync(body);
      packed.set(file, body);
    }
    response.writeHead(200, { 'content-type': TYPES[kind] ?? 'application/octet-stream', 'content-length': body.length, ...(TEXT.has(kind) ? { 'content-encoding': 'gzip' } : {}), 'cache-control': kind === '.html' ? 'no-cache' : 'max-age=31536000' });
    response.end(body);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { origin: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}
