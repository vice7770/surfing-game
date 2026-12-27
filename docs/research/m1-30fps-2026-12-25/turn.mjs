// One command with the machine to itself, as a measurement has it: it waits for its turn in the row, and the night rides sleep while it works (dev only).
//   [TURN_FIRST=1] node docs/research/m1-30fps-2026-12-25/turn.mjs <command …>        for somebody else's tool that doesn't know the row, at most 7 minutes
import { spawnSync } from 'node:child_process';
import { holdRides, takeTurn } from './lib.mjs';
const rides = holdRides(25, takeTurn('turn.mjs'));
const [command, ...args] = process.argv.slice(2);
const done = spawnSync(command, args, { stdio: 'inherit', timeout: 420000 });
rides.release();
process.exit(done.status ?? 1);
