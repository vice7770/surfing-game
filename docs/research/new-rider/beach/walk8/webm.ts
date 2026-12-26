// A small WebM writer for the walk's film page: encoded VP9 chunks with their own times into one file, so the film keeps
// its 30 pictures a second however slowly this machine drew them (a MediaRecorder takes the clock on the wall).
type Bytes = number[] | Uint8Array;
const join = (parts: Bytes[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
};
const id = (hex: string) => hex.match(/../g)!.map((b) => parseInt(b, 16));
const size = (n: number) => [0x01, ...Array.from({ length: 7 }, (_, i) => Math.floor(n / 2 ** (8 * (6 - i))) % 256)];
const el = (name: string, ...parts: Bytes[]) => { const body = join(parts); return join([id(name), size(body.length), body]); };
const uint = (n: number) => { const out: number[] = []; do { out.unshift(n % 256); n = Math.floor(n / 256); } while (n > 0); return out; };
const text = (s: string) => [...new TextEncoder().encode(s)];
const float = (x: number) => new Uint8Array(new Float64Array([x]).buffer).reverse();

/** Film `frames` pictures of `canvas` at `fps`, drawn one after another by `draw(i)`, as a WebM data URL. */
export async function film(canvas: HTMLCanvasElement, frames: number, fps: number, bitrate: number, draw: (i: number) => void): Promise<string> {
  const chunks: { time: number; key: boolean; data: Uint8Array }[] = [];
  let failed: unknown;
  const encoder = new VideoEncoder({
    output: (chunk) => { const data = new Uint8Array(chunk.byteLength); chunk.copyTo(data); chunks.push({ time: Math.round(chunk.timestamp / 1000), key: chunk.type === 'key', data }); },
    error: (error) => { failed = error; },
  });
  encoder.configure({ codec: 'vp09.00.31.08', width: canvas.width, height: canvas.height, bitrate, framerate: fps });
  for (let i = 0; i < frames; i += 1) {
    draw(i);
    const frame = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
    encoder.encode(frame, { keyFrame: i % (2 * fps) === 0 });
    frame.close();
    while (encoder.encodeQueueSize > 4) await new Promise((done) => setTimeout(done, 5));
    if (failed) throw failed;
  }
  await encoder.flush();
  const info = el('1549A966', el('2AD7B1', uint(1000000)), el('4489', float(frames * 1000 / fps)), el('4D80', text('breakline')), el('5741', text('breakline')));
  const tracks = el('1654AE6B', el('AE', el('D7', [1]), el('73C5', [1]), el('83', [1]), el('86', text('V_VP9')), el('23E383', uint(Math.round(1e9 / fps))),
    el('E0', el('B0', uint(canvas.width)), el('BA', uint(canvas.height)))));
  const groups: (typeof chunks)[] = [];
  for (const chunk of chunks) { if (chunk.key || !groups.length) groups.push([]); groups[groups.length - 1].push(chunk); }
  const clusters = groups.map((group) => el('1F43B675', el('E7', uint(group[0].time)), ...group.map((c) => {
    const at = c.time - group[0].time;
    return el('A3', [0x81, at >> 8, at & 255, c.key ? 0x80 : 0], c.data);
  })));
  let place = info.length + tracks.length;
  const cues = el('1C53BB6B', ...groups.map((group, i) => {
    const cue = el('BB', el('B3', uint(group[0].time)), el('B7', el('F7', [1]), el('F1', uint(place))));
    place += clusters[i].length;
    return cue;
  }));
  const head = el('1A45DFA3', el('4286', [1]), el('42F7', [1]), el('42F2', [4]), el('42F3', [8]), el('4282', text('webm')), el('4287', [4]), el('4285', [2]));
  const blob = new Blob([head, el('18538067', info, tracks, ...clusters, cues)] as BlobPart[], { type: 'video/webm' });
  return new Promise((done, fail) => { const r = new FileReader(); r.onload = () => done(r.result as string); r.onerror = fail; r.readAsDataURL(blob); });
}
