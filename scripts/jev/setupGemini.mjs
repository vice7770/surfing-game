// Run from a terminal. Never echo the key or put it in a command argument.
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';

if (!process.stdin.isTTY) throw new Error('Use an interactive terminal or set GEMINI_API_KEY.');
const folder = join(homedir(), '.config', 'breakline');
const file = join(folder, 'gemini-api-key');
const muted = new Writable({ write(_chunk, _encoding, done) { done(); } });
const rl = createInterface({ input: process.stdin, output: muted, terminal: true, historySize: 0 });
rl.once('SIGINT', () => { rl.close(); process.exit(130); });
try {
  process.stdout.write('Google AI Studio API key (hidden) › ');
  const key = (await rl.question('')).trim();
  if (!key || /\s/.test(key)) throw new Error('Expected a non-empty API key without spaces.');
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  writeFileSync(file, key + '\n', { flag: 'wx', mode: 0o600 });
  console.log('\nSaved privately in ' + file);
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.error('\nKey file already exists. Set GEMINI_API_KEY to override it for this session.');
  process.exitCode = 1;
} finally {
  rl.close();
}
