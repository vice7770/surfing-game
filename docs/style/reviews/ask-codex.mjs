// Asks Codex for a second opinion on the game's style. Codex may look at files and pictures; it can't change anything.
//   node docs/style/reviews/ask-codex.mjs <answer.md> <picture> [more pictures] [--note="one line about the pictures"] [--earlier=<file with the last review and the keeper's answers>] [--effort=medium]
// The question is always question.md beside this file, so whoever drew the pictures can't steer the review.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const MODEL = 'gpt-6.3-astra';
const here = dirname(fileURLToPath(import.meta.url));
const option = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const [answer, ...pictures] = process.argv.slice(2).filter((a) => !a.startsWith('--')).map((p) => resolve(p));
const missing = pictures.filter((p) => !existsSync(p));
if (!answer || !pictures.length || missing.length) {
  console.error(missing.length ? `No such picture: ${missing.join(', ')}` : 'Usage: ask-codex.mjs <answer.md> <picture> [more pictures]');
  process.exit(1);
}
const app = '/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex';
const codex = process.env.CODEX ?? (existsSync(app) ? app : 'codex');
const effort = option('effort') ?? 'medium';
const style = option('folder') ? resolve(option('folder')) : dirname(here);

const question = [
  readFileSync(join(here, 'question.md'), 'utf8').replace(/^# .*\n+/, ''),
  option('note') && `About the pictures: ${option('note')}`,
  `The pictures, in this order:\n${pictures.map((p, i) => `${i + 1}. ${basename(p)}`).join('\n')}`,
  option('earlier') && `This is a second look. Below are your points from the last time and the keeper's answers. Say first which points are settled, which aren't, and what has become worse; then only what is new.\n\n${readFileSync(resolve(option('earlier')), 'utf8')}`,
].filter(Boolean).join('\n\n');

const scratch = mkdtempSync(join(tmpdir(), 'codex-style-'));
const last = join(scratch, 'answer.md');
const started = Date.now();
const run = spawnSync(codex, [
  'exec', '--ephemeral', '--ignore-user-config', '--no-read-memories', '--no-subagents', '--web-search', 'disabled',
  '--sandbox', 'read-only', '--color', 'never', '--model', MODEL, '--effort', effort, '--cd', style, '--output-last-message', last,
  ...pictures.flatMap((p) => ['--image', p]), '--', '-',
], { input: question, encoding: 'utf8', timeout: 600_000, maxBuffer: 64e6 });
const text = existsSync(last) ? readFileSync(last, 'utf8').trim() : '';
rmSync(scratch, { recursive: true, force: true });
if (run.status !== 0 || !text) {
  console.error(`Codex gave no answer (${run.error?.message ?? `code ${run.status}`}).\n${`${run.stderr ?? ''}`.trim().split('\n').slice(-8).join('\n')}`);
  process.exit(1);
}
const when = `${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`;
writeFileSync(answer, `# Codex's review, ${when}\n\nBy ${MODEL} at ${effort} effort, word for word. It saw: ${pictures.map((p) => basename(p)).join(', ')}. Advice, not a decision: the owner decides.\n\n${text}\n`);
console.log(`${text.split(/\s+/).length} words in ${Math.round((Date.now() - started) / 1000)} s: ${answer}`);
