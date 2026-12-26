// Pictures and questions on one held moment of the game (dev only), without a clock on them: the night rides go on.
//   node docs/research/m1-30fps-2026-12-25/look.mjs <arms.json> <folder> --only=<arm> --script=<file.js> [--place=walk|ride] [--warm=5]
// The script runs in the page as the body of an async function with H (held.mjs), D (the game's dev hooks) and R (its renderer);
// it returns an object: pictures (data:image/...) are written into the folder under their names, the rest is printed.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { openHeld } from './held.mjs';
import { serve, takeTurn } from './lib.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [ARMS, OUT] = argv.filter((a) => !a.startsWith('--'));
const arm = JSON.parse(readFileSync(ARMS, 'utf8')).find((entry) => !flags.only || entry.name === flags.only);
const give = takeTurn('look');
const server = await serve(flags.dir ?? arm.dir ?? 'dist');
const page = await openHeld(server, arm, flags.place ?? 'ride', flags);
try {
  const found = await page.eval(`(async () => { const H = window.__hold, D = window.breaklineDiagnostics, R = D.renderer; const options = ${JSON.stringify(flags)}; ${readFileSync(flags.script, 'utf8')} })()`);
  mkdirSync(resolve(OUT), { recursive: true });
  for (const [name, value] of Object.entries(found ?? {})) {
    if (typeof value === 'string' && value.startsWith('data:image/')) writeFileSync(join(resolve(OUT), name), Buffer.from(value.split(',')[1], 'base64'));
    else if (typeof value === 'string' && value.length > 2000) writeFileSync(join(resolve(OUT), name), value);
    else console.log(name, JSON.stringify(value));
  }
} catch (error) { console.log(`STOPPED: ${error.message}`); } finally { await page.close(); server.close(); give(); }
process.exit(0);
