// Walk round 5 (round 4's driver): renders walk-sheet.html jobs over CDP and saves the JPEGs. Jobs are JSON lines on argv[2]:
//   { "query": "bodies=surfer3&gaits=ref,smooth&scene=events", "out": "<file.jpg>", "real": [{ "title": "...", "file": "<jpg>" }] }
// With `real`, the real frames (files kept outside the repo) are stacked above the game sheet by the page's compose();
// such output must stay outside the repo too. The game is served on 127.0.0.1:5261.
import { readFileSync, writeFileSync } from 'node:fs';
import { launch, sleep } from '../../../../../scripts/browser/cdp.mjs';
const ORIGIN = 'http://127.0.0.1:5261/docs/research/new-rider/beach/walk5/walk-sheet.html';
const jobs = readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const page = await launch({ url: ORIGIN, width: 1000, height: 700, port: 9441, args: ['--mute-audio'] });
try {
  for (const job of jobs) {
    await page.eval(`location.href = ${JSON.stringify(`${ORIGIN}?${job.query}`)}; true`);
    await sleep(1000);
    await page.waitFor(`document.title === 'done' || document.title.startsWith('error')`, 300000);
    const title = await page.eval('document.title');
    if (title !== 'done') throw new Error(`${job.query}: ${title}`);
    let url = await page.eval('window.sheet');
    if (job.real?.length) {
      const parts = job.real.map((r) => ({ title: r.title, url: `data:image/jpeg;base64,${readFileSync(r.file).toString('base64')}` }));
      parts.push({ title: job.gameTitle ?? 'the game', url });
      url = await page.eval(`window.compose(${JSON.stringify(parts)}, ${job.width ?? 1920})`);
    }
    writeFileSync(job.out, Buffer.from(url.split(',')[1], 'base64'));
    console.log('wrote', job.out);
  }
} finally {
  await page.close?.();
}
