// Draws or tells recorded movements (`src/dev/peopleRides.ts`) in one headless Chrome, against a running dev server.
//   node scripts/assets/people/moves/draw.mjs <jobs.json> <out folder> [port=9741] [server=http://localhost:5361/]
// A job: {"out": "name.png" | "name.jsonl", "ride": "/dist/people-moves/x.json" | "walk", "who": "surfer5", "times": [..], "views": [..], ...}
// TODAY=1: the page without `surfers=new`, the only way to today's surfers on the beach.
// SWITCHES=fallUp=on&fallBody=muscles&duckDrawn=trail: more of the page's address.
// or a sheet: {"out": "name.png", "title": "..", "strips": [a job without "out", with its own "title", ..]}
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { launch } from '../../../browser/cdp.mjs';

const [jobs, out, port = '9741', server = 'http://localhost:5361/'] = process.argv.slice(2);
const page = await launch({ url: `${server}character-sheet.html?studio&${process.env.TODAY ? '' : 'surfers=new&'}rides${process.env.SWITCHES ? `&${process.env.SWITCHES}` : ''}`, width: 1000, height: 800, port: Number(port), args: ['--mute-audio', '--headless=new'] });
try {
  await page.waitFor('window.sheetReady === true', 120000);
  for (const { out: name, ...spec } of JSON.parse(readFileSync(jobs, 'utf8'))) {
    const file = join(out, name);
    mkdirSync(dirname(file), { recursive: true });
    try {
      if (name.endsWith('.jsonl')) writeFileSync(file, await page.eval(`window.peopleRides.tell(${JSON.stringify(spec)})`));
      else {
        const drawn = spec.strips ? `sheet(${JSON.stringify(spec.title)}, ${JSON.stringify(spec.strips)})` : `strip(${JSON.stringify(spec)})`;
        writeFileSync(file, Buffer.from((await page.eval(`window.peopleRides.${drawn}`)).split(',')[1], 'base64'));
      }
      console.log('saved', name);
    } catch (error) { console.log('FAILED', name, String(error).slice(0, 400), (page.errors ?? []).slice(-3)); }
  }
} finally { await page.close(); }
