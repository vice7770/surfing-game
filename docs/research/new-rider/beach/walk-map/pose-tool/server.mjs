// Walk-map pose tool: a tiny local server for pose.html.
//
//   node server.mjs --port 5226 --ross <folder with 8775689-hd_1920_1080_30fps.mp4>
//     --odintsov <folder with 9185705-uhd_3840_2160_30fps.mp4> --model <folder with pose_landmarker_heavy.task>
//     --out <folder for results>
//
// It serves the page, the two Pexels videos (with byte ranges, so the page can seek frame by frame) and the
// MediaPipe model, and writes whatever the page POSTs to /save?name=<file> into --out. Nothing is downloaded here:
// the videos and the model are fetched once by hand (see ../README.md) and are never committed.
import { createServer } from 'node:http';
import { createReadStream, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, value, index, all) => {
  if (value.startsWith('--')) pairs.push([value.slice(2), all[index + 1]]);
  return pairs;
}, []));
const here = dirname(fileURLToPath(import.meta.url));
const port = Number(args.port ?? 5226);
const files = {
  '/v/ross.mp4': join(args.ross, '8775689-hd_1920_1080_30fps.mp4'),
  '/v/odintsov.mp4': join(args.odintsov, '9185705-uhd_3840_2160_30fps.mp4'),
  '/model.task': join(args.model, 'pose_landmarker_heavy.task'),
};
mkdirSync(args.out, { recursive: true });

createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'POST' && url.pathname === '/save') {
    const name = basename(url.searchParams.get('name') ?? 'out.json');
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      let body = Buffer.concat(chunks);
      if (name.endsWith('.png')) body = Buffer.from(body.toString().replace(/^data:image\/png;base64,/, ''), 'base64');
      writeFileSync(join(args.out, name), body);
      res.writeHead(200, { 'content-type': 'text/plain' }).end(`saved ${name} ${body.length}`);
    });
    return;
  }
  if (url.pathname === '/' || url.pathname === '/pose.html') {
    res.writeHead(200, { 'content-type': 'text/html' }).end(readFileSync(join(here, 'pose.html')));
    return;
  }
  if (url.pathname.startsWith('/out/')) {
    try {
      const body = readFileSync(join(args.out, basename(url.pathname)));
      res.writeHead(200, { 'content-type': url.pathname.endsWith('.png') ? 'image/png' : 'application/json' }).end(body);
    } catch { res.writeHead(404).end(); }
    return;
  }
  const path = files[url.pathname];
  if (!path) { res.writeHead(404).end(); return; }
  const size = statSync(path).size;
  const type = path.endsWith('.mp4') ? 'video/mp4' : 'application/octet-stream';
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? '');
  if (range) {
    const start = range[1] ? Number(range[1]) : 0;
    const end = range[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
    res.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': end - start + 1,
      'content-range': `bytes ${start}-${end}/${size}` });
    createReadStream(path, { start, end }).pipe(res);
  } else {
    res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': size });
    createReadStream(path).pipe(res);
  }
}).listen(port, '127.0.0.1', () => console.log(`pose tool on http://localhost:${port}`));
