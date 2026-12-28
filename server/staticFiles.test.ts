import { once } from 'node:events';
import * as fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { join } from 'node:path';
import { PassThrough } from 'node:stream';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { serveStatic } from './staticFiles';

let root: string;
const page = '0123456789';
const br = brotliCompressSync(page);
const gzip = gzipSync(page, { level: 1 });
const accepts = { 'accept-encoding': 'gzip, br' };
const put = (name: string, data: string | Buffer) => fs.writeFileSync(join(root, name), data);

beforeEach(() => {
  root = fs.mkdtempSync(join(import.meta.dirname, 'site-'));
  put('index.html', page);
  put('index.html.br', br);
  put('index.html.gz', gzip);
});
afterEach(() => fs.rmSync(root, { recursive: true }));

async function get(url: string, headers = {}, method = 'GET', slow?: PassThrough) {
  const chunks: Buffer[] = [];
  const stream = slow ?? new PassThrough();
  if (!slow) stream.on('data', chunk => chunks.push(chunk));
  const response = Object.assign(stream, {
    status: 0, fields: {} as Record<string, string | number>,
    writeHead(status: number, fields: Record<string, string | number>) {
      return Object.assign(this, { status, fields });
    },
  });
  await serveStatic(root, { url, headers, method } as IncomingMessage, response as unknown as ServerResponse);
  return { status: response.status, headers: response.fields, body: Buffer.concat(chunks) };
}

it('sets the tag and length for each encoding', async () => {
  const plain = await get('/', { 'accept-encoding': 'br;q=0, gzip;q=0' });
  expect(plain.body.toString()).toBe(page);
  expect(plain.headers).toMatchObject({ 'cache-control': 'no-cache', vary: 'accept-encoding' });
  for (const [offer, encoding, suffix, bytes] of [
    ['br;q=0.5, gzip', 'gzip', 'gz', gzip], ['gzip, br', 'br', 'br', br],
  ] as const) {
    const headers = { 'accept-encoding': offer };
    const full = await get('/', headers);
    expect(full.body).toEqual(bytes);
    expect(full.headers).toMatchObject({
      'content-length': bytes.length, 'content-encoding': encoding,
      etag: String(plain.headers.etag).replace(/"$/, `-${suffix}"`),
    });
    const head = await get('/', headers, 'HEAD');
    expect(head).toEqual({ status: 200, headers: full.headers, body: Buffer.alloc(0) });
  }
});

it('serves a second reader while the first never reads', async ({ onTestFinished }) => {
  const slow = new PassThrough({ highWaterMark: 1 });
  const pending = get('/', accepts, 'GET', slow);
  onTestFinished(async () => { slow.destroy(); await pending; });
  await once(slow, 'readable');
  expect((await get('/', accepts)).body).toEqual(br);
}, 3000);

it('ignores a timestamp change but catches a same-size edit', async () => {
  const file = join(root, 'index.html');
  const tags = { 'if-none-match': (await get('/', accepts)).headers.etag };
  fs.utimesSync(file, 100, 100);
  expect(await get('/', { ...accepts, ...tags })).toMatchObject({ status: 304, body: Buffer.alloc(0) });
  const plain = await get('/', tags);
  expect(plain.status).toBe(200);
  put('index.html', 'abcdefghij');
  fs.utimesSync(file, 2e9, 2e9);
  const changed = await get('/', accepts);
  expect(changed.headers.etag).not.toBe(plain.headers.etag);
  expect(changed.body.toString()).toBe('abcdefghij');
});

it('asks anew for a file that only looks hashed', async () => {
  fs.mkdirSync(join(root, 'assets/surfers'), { recursive: true });
  put('/assets/surfers/surfer1-jacket.glb', page);
  expect((await get('/assets/surfers/surfer1-jacket.glb')).headers['cache-control']).toBe('no-cache');
});

it('skips missing or unsafe neighbours of hashed scripts', async () => {
  fs.mkdirSync(join(root, 'assets'));
  const url = '/assets/main-D9oNos76.js';
  put(url, page);
  fs.symlinkSync('../../staticFiles.ts', join(root, url + '.br'));
  const plain = await get(url, accepts);
  expect(plain.headers['cache-control']).toContain('immutable');
  expect(plain.body.toString()).toBe(page);
  put(url + '.gz', gzip);
  expect((await get(url, accepts)).body).toEqual(gzip);
});

it.each(['css', 'mjs', 'json', 'svg', 'txt', 'wasm', 'hdr', 'bin'])('serves packed .%s', async ext => {
  put('x.' + ext, page);
  put('x.' + ext + '.gz', gzip);
  expect((await get('/x.' + ext, accepts)).body).toEqual(gzip);
});

it.each(['mp4', 'webm', 'glb', 'sea', 'jpg', 'mp3', 'woff2'])('revalidates plain .%s', async ext => {
  const url = '/x.' + ext;
  put(url, page);
  put(url + '.gz', gzip);
  const { headers } = await get(url, accepts);
  expect(headers['content-encoding']).toBeUndefined();
  if (ext === 'mp4' || ext === 'webm') expect(headers['content-type']).toBe(`video/${ext}`);
  expect((await get(url, { 'if-none-match': headers.etag })).status).toBe(304);
});

it.each([
  ['0-1', '0-1', '01'], ['3-5', '3-5', '345'], ['7-', '7-9', '789'], ['-2', '8-9', '89'], ['8-20', '8-9', '89'],
])('streams bytes=%s plain', async (range, span, body) => {
  const part = await get('/', { range: 'bytes=' + range, ...accepts });
  expect(part.status).toBe(206);
  expect(part.headers).toMatchObject({
    'accept-ranges': 'bytes', 'content-range': `bytes ${span}/10`, 'content-length': body.length,
    etag: (await get('/')).headers.etag,
  });
  expect(part.headers['content-encoding']).toBeUndefined();
  expect(part.body.toString()).toBe(body);
});

it.each(['10-', '4-2', '-0'])('rejects bytes=%s', async range => {
  const part = await get('/', { range: 'bytes=' + range });
  expect(part).toMatchObject({ status: 416, headers: { 'content-range': 'bytes */10' }, body: Buffer.alloc(0) });
});

it('refuses other methods and paths or links outside the root', async () => {
  fs.symlinkSync('../staticFiles.ts', join(root, 'link'));
  expect((await get('/', {}, 'POST')).status).toBe(405);
  expect((await get('/..%2FstaticFiles.ts')).status).toBe(404);
  expect((await get('/link')).status).toBe(404);
});
