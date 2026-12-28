// Makes the menu's songs from the makers' files: node songs.mjs <folder with the files> <folder for the game> [kbit/s]
// For each: its loudness (ITU-R BS.1770, gated), a smaller AAC file, and its level, dB: with it all sound equally loud, and as loud as they can be with no song's peak above -0.5 dB.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { basename, extname, join } from 'node:path';

const [, , from, to, kbit = '112'] = process.argv;
const RATE = 48000;
/** The two filters of the K-weighting at 48 kHz, from the standard: [b0, b1, b2, a1, a2]. */
const SHELF = [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585], HIGH_PASS = [1, -2, 1, -1.99004745483398, 0.99007225036621];

function filtered(samples, [b0, b1, b2, a1, a2]) {
  const out = new Float64Array(samples.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const x = samples[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x; y2 = y1; y1 = y; out[i] = y;
  }
  return out;
}

/** The sides of a 16-bit WAV file, and its highest sample. */
function read(wav) {
  const bytes = readFileSync(wav);
  let at = 12, sides = 2, data;
  while (at < bytes.length - 8) {
    const id = bytes.toString('latin1', at, at + 4), size = bytes.readUInt32LE(at + 4);
    if (id === 'fmt ') sides = bytes.readUInt16LE(at + 10);
    if (id === 'data') { data = bytes.subarray(at + 8, Math.min(bytes.length, at + 8 + size)); break; }
    at += 8 + size + (size % 2);
  }
  const length = Math.floor(data.length / 2 / sides), out = Array.from({ length: sides }, () => new Float64Array(length));
  let peak = 0;
  for (let i = 0; i < length; i += 1) for (let side = 0; side < sides; side += 1) { const v = data.readInt16LE((i * sides + side) * 2) / 32768; out[side][i] = v; peak = Math.max(peak, Math.abs(v)); }
  return { sides: out, peak, seconds: length / RATE };
}

function loudness(sides) {
  const heard = sides.map((side) => filtered(filtered(side, SHELF), HIGH_PASS)), size = 0.4 * RATE, step = 0.1 * RATE, blocks = [];
  for (let start = 0; start + size <= heard[0].length; start += step) {
    let power = 0;
    for (const side of heard) { let sum = 0; for (let i = start; i < start + size; i += 1) sum += side[i] * side[i]; power += sum / size; }
    blocks.push(power);
  }
  const lufs = (power) => -0.691 + 10 * Math.log10(power), mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  const loud = blocks.filter((power) => lufs(power) > -70), gate = lufs(mean(loud)) - 10;
  return lufs(mean(loud.filter((power) => lufs(power) > gate)));
}

mkdirSync(to, { recursive: true });
const songs = readdirSync(from).filter((name) => /\.(mp3|wav|m4a|ogg|flac)$/i.test(name)).sort().map((name) => {
  const wav = join(to, 'reading.wav'), file = `${basename(name, extname(name)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.m4a`;
  execFileSync('afconvert', ['-f', 'WAVE', '-d', `LEI16@${RATE}`, join(from, name), wav]);
  const { sides, peak, seconds } = read(wav), lufs = loudness(sides);
  rmSync(wav);
  execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', String(+kbit * 1000 / (sides.length === 1 ? 2 : 1)), '-q', '127', join(from, name), join(to, file)]);
  return { name, file, seconds, lufs, peak: 20 * Math.log10(peak), before: statSync(join(from, name)).size, after: statSync(join(to, file)).size };
});
const measure = Math.min(...songs.map(({ lufs, peak }) => lufs - peak - 0.5));
for (const { name, file, seconds, lufs, peak, before, after } of songs) console.log(name.padEnd(36), `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`, `${lufs.toFixed(1)} LUFS, peak ${peak.toFixed(1)} dB`, `${(before / 1e6).toFixed(1)} -> ${(after / 1e6).toFixed(1)} MB`, JSON.stringify({ file, level: +(measure - lufs).toFixed(1) }));
console.log('all', (songs.reduce((sum, { after }) => sum + after, 0) / 1e6).toFixed(1), 'MB');
