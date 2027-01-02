import { createHash } from 'node:crypto';
import { type BigIntStats, createReadStream, readFileSync } from 'node:fs';
import { lstat, realpath, stat } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.ktx2': 'image/ktx2',
  '.wasm': 'application/wasm',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const PACK = /^\.(html|m?js|css|json|svg|txt|wasm|hdr|bin)$/;
const digests = new Map<string, { version: string; digest: Promise<string> }>();

// The disk scan never waits for a client to read.
function fingerprint(file: string, info: BigIntStats) {
  const version = [info.ino, info.size, info.mtimeNs, info.ctimeNs].join(':');
  const cached = digests.get(file);
  if (cached?.version === version) return cached.digest;

  const hash = createHash('sha256');
  const digest = pipeline(createReadStream(file), hash).then(() => hash.digest('base64url'));
  digests.set(file, { version, digest });
  digest.catch(() => {
    if (digests.get(file)?.digest === digest) digests.delete(file);
  });
  return digest;
}

function encodings(header = '') {
  const weights = new Map<string, number>();
  for (const item of header.toLowerCase().split(',')) {
    const [name, weight = '1'] = item.trim().split(/\s*;\s*q\s*=\s*/);
    weights.set(name, Number(weight));
  }
  const weight = (name: string) => weights.get(name) ?? weights.get('*') ?? 0;
  return ['br', 'gzip']
    .filter(name => weight(name) > 0 && weight(name) >= (weights.get('identity') ?? 0))
    .sort((a, b) => weight(b) - weight(a));
}

function byteRange(header: string, size: number) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  if (!match) return;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  if (start <= end) return { start, end };
}

/** The build a directory holds (Vite writes `build.json`), or 'dev'. */
export function readBuild(root: string): string {
  try {
    const { build } = JSON.parse(readFileSync(join(root, 'build.json'), 'utf8')) as { build?: unknown };
    return typeof build === 'string' && build ? build : 'dev';
  } catch {
    return 'dev';
  }
}

function notFound(response: ServerResponse): void {
  response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found');
}

/**
 * The built game from `root` (spec N1): `/` is `index.html`; Vite's hashed `/assets/` files are cached for good, everything else is asked for anew and answered
 * with 304 while it is the same. A copy packed by `scripts/pack-files.mjs` goes out in place of its file. Nothing outside `root` is ever served.
 */
export async function serveStatic(root: string, request: IncomingMessage, response: ServerResponse): Promise<void> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    let path = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
    if (path.endsWith('/')) path += 'index.html';
    const base = await realpath(root);
    const target = resolve(base, `.${path}`);
    if (!target.startsWith(base + sep)) return notFound(response);
    const file = await realpath(target);
    if (!file.startsWith(base + sep)) return notFound(response);
    const info = await stat(file, { bigint: true });
    if (!info.isFile()) return notFound(response);

    const ext = extname(target).toLowerCase();
    const { range } = request.headers;
    let size = Number(info.size);
    let source = file;
    let suffix = '';
    // Only Vite's own files, right in /assets/, have a hash in their name. A `surfers/new/surfer1-jacket.glb` from `public` only looks like it.
    const hashed = /^\/assets\/[^/]+-[\w-]{8}\.\w+$/.test(path);
    const headers: Record<string, string | number> = {
      'accept-ranges': 'bytes',
      'content-type': TYPES[ext] ?? 'application/octet-stream',
      'cache-control': hashed ? 'public, max-age=31536000, immutable' : 'no-cache',
    };
    if (PACK.test(ext)) {
      headers.vary = 'accept-encoding';
      for (const encoding of range ? [] : encodings(request.headers['accept-encoding'])) {
        const kind = encoding === 'br' ? 'br' : 'gz';
        const neighbour = file + '.' + kind;
        // A link could point outside the root.
        const packed = await lstat(neighbour, { bigint: true }).catch(() => undefined);
        if (!packed?.isFile() || packed.mtimeNs < info.mtimeNs) continue;
        source = neighbour;
        suffix = '-' + kind;
        size = Number(packed.size);
        headers['content-encoding'] = encoding;
        break;
      }
    }
    const etag = `"${await fingerprint(file, info)}${suffix}"`;
    headers.etag = etag;
    const tags = request.headers['if-none-match']?.split(',').map(tag => tag.trim().replace(/^W\//, ''));
    if (tags?.includes('*') || tags?.includes(etag)) {
      response.writeHead(304, headers).end();
      return;
    }

    let part;
    if (range && (!request.headers['if-range'] || request.headers['if-range'] === etag)) {
      part = byteRange(range, size);
      if (!part) {
        response.writeHead(416, { ...headers, 'content-range': `bytes */${size}` }).end();
        return;
      }
      headers['content-range'] = `bytes ${part.start}-${part.end}/${size}`;
    }
    headers['content-length'] = part ? part.end - part.start + 1 : size;
    response.writeHead(part ? 206 : 200, headers);
    if (request.method === 'HEAD') response.end();
    else await pipeline(createReadStream(source, part), response);
  } catch {
    if (response.headersSent) response.destroy();
    else notFound(response);
  }
}
