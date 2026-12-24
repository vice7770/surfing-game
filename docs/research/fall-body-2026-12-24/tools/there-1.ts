/** `there.ts`, before the recording: its folder is a fresh one that goes away at the end. */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const E = process.env;
E.RESULT = E.OUT; E.OUT = E.DIRS = join(mkdtempSync(join(tmpdir(), 'breakline-fall-')), `${E.SWELL}${E.SEED}`);
process.on('exit', () => rmSync(join(E.DIRS!, '..'), { recursive: true, force: true }));
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) process.on(signal, () => process.exit(1));
