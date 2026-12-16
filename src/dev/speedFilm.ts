/** Dev only: turns at several speeds, three balances side by side, from clean portrait frames and their rows (`/frame/cut.json`). Each part plays at normal speed, then at half speed. */
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
type Any = any;
const params = new URLSearchParams(location.search), receiver = params.get('receiver')!;
const post = (path: string, body: BodyInit) => fetch(receiver + path, { method: 'POST', body }).catch(() => undefined);
const FPS = 30, W = 1920, H = 1080, GAP = 6;
const wait = () => new Promise((r) => setTimeout(r, 0));
const INK = 'rgba(5,24,34,0.78)';
try {
  const cut = await (await fetch(`${receiver}/frame/cut.json`)).json() as Any;
  const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H }, fastStart: 'in-memory' });
  const encoder = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => void post('/log', `encoder error ${e.message}`) });
  encoder.configure({ codec: 'avc1.640028', width: W, height: H, bitrate: cut.bitrate ?? 14_000_000, framerate: FPS });
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  let written = 0;
  const put = async (repeat = 1) => {
    for (let n = 0; n < repeat; n += 1) {
      const frame = new VideoFrame(canvas, { timestamp: Math.round((written * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      encoder.encode(frame, { keyFrame: written % (2 * FPS) === 0 }); frame.close(); written += 1;
      while (encoder.encodeQueueSize > 8) await wait();
    }
  };
  const text = (s: string, x: number, y: number, size: number, weight = 600, ink = 'white', align: CanvasTextAlign = 'left') => { ctx.font = `${weight} ${size}px system-ui`; ctx.fillStyle = ink; ctx.textAlign = align; ctx.fillText(s, x, y); };
  const wrap = (a: number) => ((a + 540) % 360) - 180;
  /** The board from above: its way now, against the way it had when the stick went on. */
  const dial = (x: number, y: number, r: number, start: number, now: number, ink: string) => {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, r - 6); ctx.stroke(); ctx.setLineDash([]);
    // Seen from the beach: straight to the beach is down, the board's own left (+) is to the right of the picture.
    const a = (-(now - start) * Math.PI) / 180;
    if (Math.abs(now - start) > 1) { ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r - 12, Math.PI / 2, Math.PI / 2 + a, a < 0); ctx.stroke(); }
    ctx.rotate(a); ctx.fillStyle = 'white'; const l = r * 0.74, b = r * 0.2;
    ctx.beginPath(); ctx.moveTo(0, l); ctx.bezierCurveTo(b * 1.3, l * 0.5, b * 1.25, -l * 0.5, b * 0.7, -l); ctx.lineTo(-b * 0.7, -l); ctx.bezierCurveTo(-b * 1.25, -l * 0.5, -b * 1.3, l * 0.5, 0, l); ctx.fill();
    ctx.restore();
  };
  const grab = async (name: string) => { const a = await fetch(`${receiver}/frame/${name}`); if (!a.ok) return undefined; return createImageBitmap(await a.blob()); };
  const only = params.get('still') ? params.get('still')!.split(',').map(Number) : undefined;
  let seen = 0;
  for (const part of cut.parts as Any[]) {
    const strips = [] as Any[];
    for (const s of part.strips as Any[]) {
      const data = await (await fetch(`${receiver}/frame/${s.frames}rows.json`)).json() as Any;
      // Row: time, x, y, z, phase, speed, face, crest, reserve, stick, compress, heading, lean, frame.
      const by = new Map<number, Any>(); for (const row of data.rows) if (row[13] >= 0) by.set(row[13], row);
      const on = data.rows.findIndex((row: Any) => Math.abs(row[9]) > 0.5), start = data.rows[on][11], first = data.rows.find((row: Any) => row[13] >= 0);
      strips.push({ ...s, by, start, onAt: data.rows[on][0], zero: first[0] - first[13] / 60, fell: data.fell, last: Math.max(...by.keys()), first });
    }
    for (const pass of part.passes as Any[]) {
      for (let t = pass.from; t <= pass.to + 1e-6; t += pass.step) {
        ctx.fillStyle = '#05181f'; ctx.fillRect(0, 0, W, H);
        const wide = (W - GAP * (strips.length - 1)) / strips.length;
        for (let n = 0; n < strips.length; n += 1) {
          const s = strips[n], x0 = n * (wide + GAP);
          // `t`: seconds from the stick; every strip shows the same moment.
          const want = Math.round((s.onAt + t - s.zero) * 60), at = Math.max(0, Math.min(want, s.last)), shot = await grab(`${s.frames}${String(at).padStart(3, '0')}.jpg`);
          if (!shot) { await post('/log', `missing ${s.frames} ${at}`); continue; }
          ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, wide, H); ctx.clip();
          ctx.drawImage(shot, (shot.width - wide) / 2, 0, wide, H, x0, 0, wide, H); shot.close();
          const row = s.by.get(at) ?? s.first, gone = s.fell !== undefined && row[0] >= s.fell - 1e-6, turned = Math.abs(wrap(row[11] - s.start)), stick = Math.abs(row[9]) > 0.5;
          const held = s.heldRow ??= undefined;
          if (!gone) s.heldRow = row;
          const show = gone ? (held ?? s.heldRow ?? row) : row, degrees = t < 0 ? 0 : Math.abs(wrap(show[11] - s.start));
          ctx.fillStyle = INK; ctx.fillRect(x0, 0, wide, 64); text(s.name, x0 + wide / 2, 43, 31, 700, s.ink, 'center');
          ctx.fillStyle = INK; ctx.fillRect(x0 + 18, H - 262, wide - 36, 144);
          dial(x0 + 92, H - 190, 60, s.start, t < 0 ? s.start : show[11], s.ink);
          text(`${Math.round(degrees)}°`, x0 + 176, H - 178, 66, 700); text('turned', x0 + 180, H - 142, 24, 500, 'rgba(255,255,255,0.8)');
          text(gone ? 'fallen' : `${Math.round(row[5] * 3.6)} km/h`, x0 + wide - 40, H - 192, 40, 700, gone ? '#ffb4a2' : 'white', 'right');
          text(stick && !gone ? 'stick full' : ' ', x0 + wide - 40, H - 144, 24, 600, '#ffe08a', 'right');
          ctx.restore();
          void turned;
        }
        ctx.fillStyle = INK; ctx.fillRect(0, H - 100, W, 100);
        text(part.title, 40, H - 38, 42, 700); text(pass.label, W - 40, H - 40, 32, 600, '#b6f9e9', 'right');
        seen += 1;
        if (only) { if (only.includes(seen)) { const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.92)); if (blob) await post(`/upload?name=still-${String(seen).padStart(4, '0')}.jpg`, blob); } } else await put();
      }
    }
  }
  for (const card of (cut.cards ?? []) as Any[]) {
    ctx.fillStyle = '#05181f'; ctx.fillRect(0, 0, W, H); text(card.title, 120, 150, 54, 700);
    const cols = card.cols as Any[]; cols.forEach((c: Any) => text(c.name, c.x, 270, 34, 700, c.ink ?? 'white', c.align ?? 'center'));
    (card.rows as string[][]).forEach((r, i) => r.forEach((v, j) => text(v, cols[j].x, 360 + i * 92, j ? 48 : 40, j ? 700 : 600, j ? 'white' : '#b6f9e9', cols[j].align ?? 'center')));
    (card.notes as string[]).forEach((n, i) => text(n, 120, H - 150 + i * 44, 28, 500, 'rgba(255,255,255,0.8)'));
    if (only) { const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.92)); if (blob) await post('/upload?name=card.jpg', blob); } else await put(Math.round(card.seconds * FPS));
  }
  if (!only) { await encoder.flush(); muxer.finalize(); await post(`/upload?name=${cut.name}.mp4`, muxer.target.buffer); }
  await post('/log', JSON.stringify({ finished: true, name: cut.name, frames: written, seen }));
} catch (error) { await post('/log', JSON.stringify({ failed: String(error), stack: (error as Error)?.stack })); }
