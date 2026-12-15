// node receiver.mjs <outdir> <port> <framesdir>: the film's uploads and log, and the first pass's frames at /frame/NNN.jpg
import { createServer } from 'node:http';
import { appendFileSync, writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
const [dir, port, frames] = [process.argv[2], Number(process.argv[3]), process.argv[4]];
mkdirSync(dir, { recursive: true });
createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') { res.end(); return; }
  const url = new URL(req.url, 'http://x');
  if (req.method === 'GET' && url.pathname.startsWith('/frame/')) {
    const file = `${frames}/${url.pathname.slice(7).replace(/[^0-9a-z.]/gi, '')}`;
    if (!existsSync(file)) { res.statusCode = 404; res.end(); return; }
    res.setHeader('Content-Type', 'image/jpeg'); res.end(readFileSync(file)); return;
  }
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const body = Buffer.concat(chunks);
    if (url.pathname === '/upload') {
      const name = (url.searchParams.get('name') ?? 'video.mp4').replace(/[^a-z0-9._-]/gi, '_');
      writeFileSync(`${dir}/${name}`, body);
      appendFileSync(`${dir}/log.txt`, `saved ${name} (${body.length} bytes)\n`);
    } else appendFileSync(`${dir}/log.txt`, `${body.toString()}\n`);
    res.end('ok');
  });
}).listen(port, '127.0.0.1', () => console.log('receiver on', port));
