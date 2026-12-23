// queue.mjs <first port> <most lanes of mine at once> <name:options:LINK> ... : runs bench jobs one after the other, never more than the given number of bench pages at once
import { spawn, execSync } from 'node:child_process'; import { openSync } from 'node:fs';
const [,, first, most, ...jobs] = process.argv; let port = Number(first), mine = 0;
const running = () => Number(execSync(`ps -axo command | grep -c "^node bench.mjs" || true`).toString().trim());
const next = () => { while (jobs.length && running() + 0 < Number(most)) { const [name, opt, link] = jobs.shift().split(':'); const log = openSync(`logs/${name}.log`, 'w'); mine += 1; spawn('node', ['bench.mjs', name, `${opt}.json`, String(port++), link ?? 'USUAL'], { stdio: ['ignore', log, log] }).on('exit', () => { mine -= 1; }); console.log('started', name, port - 1); execSync('sleep 0.7'); } if (jobs.length || mine > 0) setTimeout(next, 3000); else console.log('all done'); };
next();
