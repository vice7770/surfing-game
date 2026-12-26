// half.mjs <out folder> <wave.gz ...>: the same recorded waves with `pace: 'half'` in their head, so that SteepWave gives their water as ?steepPace=half does; PACE=face: as ?steepPace=face.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { gunzipSync, gzipSync } from 'node:zlib';
const [, , out, ...files] = process.argv, pace = process.env.PACE ?? 'half'; mkdirSync(out, { recursive: true });
for (const file of files) {
  const b = gunzipSync(readFileSync(file)), size = b.readUInt32LE(0), head = JSON.parse(b.subarray(4, 4 + size).toString()), rest = b.subarray(4 * Math.ceil((4 + size) / 4));
  let text = Buffer.from(JSON.stringify({ pace, ...head })); while ((4 + text.length) % 4) text = Buffer.concat([text, Buffer.from(' ')]);
  const first = Buffer.alloc(4); first.writeUInt32LE(text.length); const name = `${out}/${file.split('/').pop().replace('.wave.gz', `-${pace}.wave.gz`)}`; writeFileSync(name, gzipSync(Buffer.concat([first, text, rest]), { level: 9 })); console.log(name, head.swell, head.seed, head.from, (head.from + (head.frames - 1) * head.every).toFixed(2));
}
