// node run.mjs <file out> "<query>" "<query>" …  [--headed]: each case 4 s, with one second of Chrome's trace for what the graphics process waits for.
import { writeFileSync } from 'node:fs';
import { HEADLESS, serve, holdRides, takeTurn } from '../lib.mjs';
import { launch, sleep } from '../../../../scripts/browser/cdp.mjs';
const args = process.argv.slice(2), headed = args.includes('--headed'), [out, ...cases] = args.filter((a) => !a.startsWith('--')), more = args.filter((a) => a.startsWith('--') && a !== '--headed');
const server = await serve(new URL('.', import.meta.url).pathname), give = takeTurn('swap'); let rides = { release: give };
const page = await launch({ url: `${server.origin}index.html?hud=none`, width: 1440, height: 810, port: 9477, args: ['--mute-audio', ...(headed ? ['--force-device-scale-factor=2'] : HEADLESS), ...more] });
const rows = [];
try {
  rides = holdRides(5, give);
  for (const query of cases) {
    await page.eval(`location.href = ${JSON.stringify(`${server.origin}index.html?${query}`)}; true`).catch(() => {}); await sleep(700); await page.waitFor('window.ready === true', 30000);
    const r = await page.eval('window.measure(4000)');
    await page.send('Tracing.start', { transferMode: 'ReturnAsStream', traceConfig: { recordMode: 'recordUntilFull', includedCategories: ['gpu', 'viz', 'toplevel'] } }); await sleep(1200);
    const over = new Promise((done) => page.on('Tracing.tracingComplete', done)); await page.send('Tracing.end'); const { stream } = await over; let text = ''; for (;;) { const part = await page.send('IO.read', { handle: stream, size: 1 << 20 }); text += part.base64Encoded ? Buffer.from(part.data, 'base64') : part.data; if (part.eof) break; } page.listeners.delete('Tracing.tracingComplete');
    const ev = JSON.parse(text).traceEvents, waits = ev.filter((e) => /WaitForCommandsToBeScheduled::/.test(e.name) && e.dur !== undefined), swaps = ev.filter((e) => /ScheduleOverlays/.test(e.name));
    const kinds = {}; for (const w of waits) { const k = w.name.split('::').pop(); (kinds[k] ??= { n: 0, ms: 0 }); kinds[k].n += 1; kinds[k].ms += w.dur / 1000; } for (const k of Object.values(kinds)) k.ms = +k.ms.toFixed(0);
    rows.push({ query, ...r, swaps: swaps.length, layers: [...new Set(swaps.map((e) => e.args?.num_overlays))].join('/'), stands: kinds }); console.log(JSON.stringify(rows.at(-1)));
  }
  const info = await (await fetch('http://127.0.0.1:9477/json/version')).json(); console.log(info.Browser);
} catch (error) { console.log('STOPPED', error.message); } finally { await page.close(); server.close(); rides.release(); }
writeFileSync(out, JSON.stringify(rows, null, 1)); process.exit(0);
