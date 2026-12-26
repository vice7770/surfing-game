// Runs one heavy command (tests, a build, a picture sheet) when nobody measures on this machine, and keeps measurements waiting meanwhile:
//   node quiet.mjs npx vitest run src/scene/BeachWalker.test.ts
import { spawn } from 'node:child_process';
import { takeTurn } from './lib.mjs';
const [command, ...args] = process.argv.slice(2);
const give = takeTurn(command);
spawn(command, args, { stdio: 'inherit' }).on('exit', (code) => { give(); process.exit(code ?? 1); }).on('error', (error) => { console.error(error.message); give(); process.exit(1); });
