/** Dev only: one film for the owner out of filmed rides (`/frame/cut.json`): the game's own camera full screen with the same moment from the front in a corner, the same ride with several balances side by side, and cards. */
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
type Any = any;
const params = new URLSearchParams(location.search), receiver = params.get('receiver')!;
const post = (path: string, body: BodyInit) => fetch(receiver + path, { method: 'POST', body }).catch(() => undefined);
const FPS = 30, W = 1920, H = 1080, GAP = 6, INK = 'rgba(5,24,34,0.78)', SOFT = 'rgba(255,255,255,0.82)';
const wait = () => new Promise((r) => setTimeout(r, 0));
try {
  const cut = await (await fetch(`${receiver}/frame/cut.json`)).json() as Any;
  const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H }, fastStart: 'in-memory' });
  const encoder = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => void post('/log', `encoder error ${e.message}`) });
  encoder.configure({ codec: 'avc1.640028', width: W, height: H, bitrate: cut.bitrate ?? 7_000_000, framerate: FPS });
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  let written = 0, seen = 0;
  const only = params.get('still') ? params.get('still')!.split(',').map(Number) : undefined;
  const put = async (repeat = 1) => {
    if (only) { seen += 1; if (only.includes(seen)) { const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.92)); if (blob) await post(`/upload?name=still-${String(seen).padStart(4, '0')}.jpg`, blob); } return; }
    for (let n = 0; n < repeat; n += 1) {
      const frame = new VideoFrame(canvas, { timestamp: Math.round((written * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      encoder.encode(frame, { keyFrame: written % (2 * FPS) === 0 }); frame.close(); written += 1; seen += 1;
      while (encoder.encodeQueueSize > 8) await wait();
    }
  };
  const text = (s: string, x: number, y: number, size: number, weight = 600, ink = 'white', align: CanvasTextAlign = 'left') => { ctx.font = `${weight} ${size}px system-ui`; ctx.fillStyle = ink; ctx.textAlign = align; ctx.fillText(s, x, y); };
  const round = (x: number, y: number, w: number, h: number, r: number, ink: string) => { ctx.fillStyle = ink; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
  const grab = async (name: string) => { const a = await fetch(`${receiver}/frame/${name}`); if (!a.ok) return undefined; return createImageBitmap(await a.blob()); };
  /** The balance bar as the game shows it: full is safe, red under 0.3. */
  const bar = (x: number, y: number, w: number, h: number, value: number) => {
    const v = Math.max(0, Math.min(1, value));
    round(x, y, w, h, h / 2, 'rgba(255,255,255,0.22)'); if (v > 0.01) round(x, y, Math.max(h, w * v), h, h / 2, v < 0.3 ? '#ff6b57' : '#7fe3c8');
  };
  /** The stick: a dot on a line, to the left or the right as the surfer sees it from behind the board. */
  const stick = (x: number, y: number, w: number, value: number) => {
    round(x, y - 4, w, 8, 4, 'rgba(255,255,255,0.25)'); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x + w / 2 - 1.5, y - 11, 3, 22);
    ctx.fillStyle = Math.abs(value) > 0.05 ? '#ffe08a' : 'white'; ctx.beginPath(); ctx.arc(x + w / 2 + (w / 2) * Math.max(-1, Math.min(1, value)), y, 13, 0, 7); ctx.fill();
  };
  // Row: time, x, y, z, phase, speed, face, crest, reserve, stick, compress, heading, lean, frame.
  const read = async (name: string) => {
    const data = await (await fetch(`${receiver}/frame/${name}rows.json`)).json() as Any, by = new Map<number, Any>();
    for (const row of data.rows) if (row[13] >= 0) by.set(row[13], row);
    const first = data.rows.find((row: Any) => row[13] >= 0), rate = data.rate ?? FPS;
    // How far the nose has come round since the turn back began (rows 14 to 16: R1, steps since the order, the face's slope).
    const nose = new Map<number, number>(); let sum = 0, old: Any;
    for (const row of data.rows) { if (row[15] >= 0 && row[4] === 'standing') { if (old) sum += ((((row[11] - old[11] + 180) % 360) + 360) % 360) - 180; old = row; } if (row[13] >= 0) nose.set(row[13], Math.abs(sum)); }
    // How far it has come round since the stand (`"turned": true` on a part).
    const come = new Map<number, number>(); let all = 0, was: Any;
    for (const row of data.rows) { if (row[4] === 'standing') { if (was) all += ((((row[11] - was[11] + 180) % 360) + 360) % 360) - 180; was = row; } if (row[13] >= 0) come.set(row[13], Math.abs(all)); }
    return { come, by, first, stand: data.stand as number, fell: data.fell as number | undefined, zero: first[0] - first[13] / rate, last: Math.max(...by.keys()), rate, nose, most: Math.max(...nose.values()) };
  };
  const at = (ride: Any, t: number) => Math.max(0, Math.min(ride.last, Math.round((ride.stand + t - ride.zero) * ride.rate)));
  for (const part of cut.parts as Any[]) {
    if (part.kind === 'card') {
      ctx.fillStyle = '#05181f'; ctx.fillRect(0, 0, W, H); text(part.title, 120, part.rows ? 150 : 470, part.rows ? 54 : 68, 700);
      (part.lines ?? []).forEach((l: string, i: number) => text(l, 120, 560 + i * 58, 38, 500, SOFT));
      const cols = (part.cols ?? []) as Any[]; cols.forEach((c: Any) => text(c.name, c.x, 270, 34, 700, c.ink ?? 'white', c.align ?? 'center'));
      ((part.rows ?? []) as string[][]).forEach((r, i) => r.forEach((v, j) => text(v, cols[j].x, 360 + i * 92, j ? 46 : 38, j ? 700 : 600, j ? 'white' : '#b6f9e9', cols[j].align ?? 'center')));
      ((part.notes ?? []) as string[]).forEach((n, i) => text(n, 120, H - 150 + i * 44, 28, 500, SOFT));
      if (only) await put(); else await put(Math.round(part.seconds * FPS));
      continue;
    }
    if (part.kind === 'full') {
      const ride = await read(part.ride);
      const end = Math.min(part.to, ride.fell !== undefined ? ride.fell - ride.stand + (part.after ?? 1.5) : part.to);
      let hold: Any;
      for (let t = part.from; t <= end + 1e-6; t += (part.speed ?? 1) / FPS) {
        const n = at(ride, t), main = await grab(`${part.ride}play${String(n).padStart(3, '0')}.jpg`), side = await grab(`${part.ride}front${String(n).padStart(3, '0')}.jpg`);
        if (!main) { await post('/log', `missing ${part.ride} ${n}`); continue; }
        ctx.drawImage(main, 0, 0, W, H); main.close();
        if (side) { const w = 576, h = 324, x = W - w - 28, y = 28; ctx.fillStyle = 'white'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6); const cw = side.width * 0.52, ch = side.height * 0.52; ctx.drawImage(side, (side.width - cw) * 0.5, (side.height - ch) * 0.62, cw, ch, x, y, w, h); side.close(); ctx.fillStyle = INK; ctx.fillRect(x, y + h - 38, 136, 38); text('Close-up', x + 14, y + h - 12, 23, 600); }
        const row = ride.by.get(n) ?? ride.first, up = row[4] === 'standing' && !(ride.fell !== undefined && row[0] >= ride.fell - 1e-6), gone = ride.fell !== undefined && row[0] >= ride.fell - 1e-6;
        if (up) hold = row;
        ctx.font = '700 34px system-ui'; round(28, 28, ctx.measureText(part.title).width + 48, 70, 12, INK); text(part.title, 52, 75, 34, 700);
        round(28, H - 234, 900, 206, 14, INK);
        text(gone ? 'fallen' : `${Math.round(row[5] * 3.6)} km/h`, 52, H - 150, 54, 700, gone ? '#ffb4a2' : 'white');
        text(gone ? `stood ${(ride.fell! - ride.stand).toFixed(1)} s` : row[0] >= ride.stand ? `standing ${(row[0] - ride.stand).toFixed(1)} s` : 'paddling', 52, H - 94, 30, 600, SOFT); if (part.speed) text(part.speed === 0.25 ? 'quarter speed' : `${part.speed} speed`, 52, H - 50, 26, 700, '#ffe08a');
        text('Balance', 340, H - 181, 26, 600, SOFT); if (up || gone) bar(484, H - 201, 416, 24, gone ? 0 : row[8]); else text('not standing yet', 484, H - 181, 26, 600, SOFT);
        text('Stick', 340, H - 137, 26, 600, SOFT); stick(484, H - 146, 402, gone || !up ? 0 : -row[9]);
        text('Compress', 340, H - 93, 26, 600, SOFT); const on = up && row[10] > 0.5; round(484, H - 115, 200, 30, 15, on ? '#ffe08a' : 'rgba(255,255,255,0.2)'); text(on ? 'held (R2)' : 'not held', 584, H - 93, 22, 700, on ? '#05181f' : SOFT, 'center');
        text('Snap', 340, H - 49, 26, 600, SOFT); const tap = up && row[14] > 0.5; round(484, H - 71, 200, 30, 15, tap ? '#ff9f5a' : 'rgba(255,255,255,0.2)'); text(tap ? 'tapped (R1)' : 'not pressed', 584, H - 49, 22, 700, tap ? '#05181f' : SOFT, 'center');
        if (row[15] >= 0) { const deg = ride.nose.get(n) ?? 0; round(W - 28 - 420, H - 158, 420, 130, 14, INK); text('Nose turned', W - 28 - 396, H - 78, 30, 600, SOFT); text(`${Math.round(deg)}°`, W - 52, H - 68, 64, 700, deg >= 90 ? '#b6f9e9' : 'white', 'right'); }
        await put();
      }
      if (hold) await post('/log', JSON.stringify({ part: part.title, stood: ride.fell !== undefined ? ride.fell - ride.stand : null }));
      continue;
    }
    const strips = [] as Any[];
    for (const s of part.strips as Any[]) strips.push({ ...s, ride: await read(s.ride) });
    const falls = strips.map((s) => (s.ride.fell !== undefined ? s.ride.fell - s.ride.stand : Infinity)), step = part.step ?? 1 / FPS;
    for (let t = part.from; t <= part.to + 1e-6; t += step) {
      ctx.fillStyle = '#05181f'; ctx.fillRect(0, 0, W, H);
      const wide = (W - GAP * (strips.length - 1)) / strips.length;
      for (let n = 0; n < strips.length; n += 1) {
        const s = strips[n], x0 = n * (wide + GAP), k = at(s.ride, t), shot = await grab(`${s.ride0 ?? part.strips[n].ride}${part.view ?? 'front'}${String(k).padStart(3, '0')}.jpg`);
        if (!shot) { await post('/log', `missing strip ${part.strips[n].ride} ${k}`); continue; }
        ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, wide, H); ctx.clip();
        ctx.drawImage(shot, (shot.width - (shot.height * wide) / H) / 2, 0, (shot.height * wide) / H, shot.height, x0, 0, wide, H); shot.close();
        const row = s.ride.by.get(k) ?? s.ride.first, gone = t >= falls[n] - 1e-6;
        ctx.fillStyle = INK; ctx.fillRect(x0, 0, wide, 70); text(s.name, x0 + wide / 2, 47, 33, 700, s.ink, 'center');
        ctx.fillStyle = INK; ctx.fillRect(x0 + 18, H - 252, wide - 36, 130);
        text(gone ? `fell after ${falls[n].toFixed(1)} s` : t < 0 ? 'standing up' : `${Math.round(row[5] * 3.6)} km/h`, x0 + 40, H - 190, 44, 700, gone ? '#ffb4a2' : 'white');
        text('Balance', x0 + 40, H - 143, 24, 600, SOFT); bar(x0 + 146, H - 162, wide - 200, 22, gone ? 0 : row[8]);
        if (part.turned) { if (t >= 0) text(`turned ${Math.round(s.ride.come.get(gone ? at(s.ride, falls[n]) - 1 : k) ?? 0)}°`, x0 + wide - 40, H - 144 - 46, 40, 700, '#ffe08a', 'right'); } else
        if (row[15] >= 0 || gone) text(`turned ${Math.round(gone ? s.ride.most : (s.far = Math.max(s.far ?? 0, s.ride.nose.get(k) ?? 0)))}°`, x0 + wide - 40, H - 144 - 46, 40, 700, '#ffe08a', 'right'); const st = part.nose ? 0 : row[9]; if (part.turned && !gone && t >= 0) { const held = [row[10] > 0.5 ? 'R2 held' : '', Math.abs(st) > 0.95 ? `stick full ${st < 0 ? 'right' : 'left'}` : 'stick centred'].filter(Boolean).join(', '); ctx.fillStyle = INK; ctx.fillRect(x0, 70, wide, 46); text(held, x0 + wide / 2, 102, 27, 600, Math.abs(st) > 0.95 ? '#ffe08a' : SOFT, 'center'); } else if (!gone && t >= 0 && Math.abs(st) > 0.95) text(`stick full ${st < 0 ? 'right' : 'left'}`, x0 + wide - 40, H - 194, 28, 600, '#ffe08a', 'right');
        ctx.restore();
      }
      ctx.fillStyle = INK; ctx.fillRect(0, H - 100, W, 100); text(part.title, 40, H - 38, 40, 700); text(`${Math.max(0, t).toFixed(1)} s`, W - 40, H - 38, 40, 700, '#b6f9e9', 'right');
      await put();
    }
  }
  if (!only) { await encoder.flush(); muxer.finalize(); await post(`/upload?name=${cut.name}.mp4`, muxer.target.buffer); }
  await post('/log', JSON.stringify({ finished: true, name: cut.name, frames: written, seen }));
} catch (error) { await post('/log', JSON.stringify({ failed: String(error), stack: (error as Error)?.stack })); }
