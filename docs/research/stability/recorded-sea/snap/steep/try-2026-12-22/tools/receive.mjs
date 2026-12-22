// receive.mjs <port>: pictures, rows and log of each film set at http://127.0.0.1:<port>/<set>/...; kept in films/<set>/
import { createServer } from 'node:http'; import { appendFileSync, writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
const root = new URL('./films/', import.meta.url).pathname, plain = (s) => s.replace(/[^a-z0-9.]/gi, '');
createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') { res.end(); return; }
  const url = new URL(req.url, 'http://x'), [, set, what, name] = url.pathname.split('/'), dir = `${root}${plain(set)}`; mkdirSync(dir, { recursive: true });
  if (req.method === 'GET' && what === 'frame') { const f = `${dir}/${plain(name)}`; if (!existsSync(f)) { res.statusCode = 404; res.end(); return; } res.setHeader('Content-Type', f.endsWith('.json') ? 'application/json' : 'image/jpeg'); res.end(readFileSync(f)); return; }
  const chunks = []; req.on('data', (c) => chunks.push(c));
  req.on('end', () => { const body = Buffer.concat(chunks); if (what === 'upload') writeFileSync(`${dir}/${plain(url.searchParams.get('name') ?? 'x')}`, body); else appendFileSync(`${dir}/log.txt`, `${body.toString()}\n`); res.end('ok'); });
}).listen(Number(process.argv[2]), '127.0.0.1', () => console.log('receiving'));
