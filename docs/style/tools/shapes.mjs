// Does every page hold in a window of any shape? Walks through all pages of a round and reports what can't be seen or reached.
//   node docs/style/tools/shapes.mjs [--round=round-2] [--port=9495] [--scale=1.5] [--pictures=<folder>] <WxH> [WxH ...]
// By the coordinator, 28 December 2026; the keeper let it walk all pages. It opens one hidden Chrome and closes it again.
// It counts as a fault: a button, title or figure that something else covers, even after scrolling to it; words over the film or over other words;
// a page that is wider than the window; "Paddle out" out of sight before one scrolls; type under 14 px; a film without any room on Home or on a wave's page.
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { writeFileSync } from 'node:fs';
const args = process.argv.slice(2), option = (n, d) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d, sizes = args.filter((a) => !a.startsWith('--'));
const url = new URL(`../concepts/${option('round', 'round-2')}/index.html`, import.meta.url).href, scale = option('scale', ''), folder = option('pictures', '');
const PAGES = { home: '', loading: 'ready=.6', failure: 'ready=.6&failed', canyon: 'page=wave', 'canyon-dawn': 'page=wave&hour=dawn&sound', pool: 'page=wave&spot=pool', tube: 'page=wave&spot=pool&waves=peeling', surfer: 'page=surfer', settings: 'page=settings', graphics: 'page=settings&tab=graphics', controls: 'page=settings&tab=controls', audio: 'page=settings&tab=audio', ride: 'page=ride' };
const look = () => {
  const app = document.querySelector('main'), view = document.querySelector('.bl-view.is-on') ?? app, film = document.querySelector('.bl-film').getBoundingClientRect(), bottom = app.getBoundingClientRect().bottom, name = (e) => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 22), faults = [];
  const drawn = (e) => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0'; }, foot = view.querySelector('.bl-foot');
  const lines = (e) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].filter((r) => r.width > 1); };
  const words = () => { const out = [], w = document.createTreeWalker(view, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const e = w.currentNode.parentElement; if (!w.currentNode.textContent.trim() || !e.offsetParent || !drawn(e)) continue; const px = parseFloat(getComputedStyle(e).fontSize); for (const r of lines(w.currentNode)) { const cut = Math.max(0, (r.height - px * .8) / 2); out.push({ e, px, l: r.left, r: r.right, t: r.top + cut, b: r.bottom - cut, foot: !!foot?.contains(e) }); } } return out; };
  const go = view.querySelector('.bl-foot .bl-word'); if (go) { const r = go.getBoundingClientRect(); if (r.top < 0 || r.bottom > bottom + 1 || r.left < 0 || r.right > innerWidth + 1) faults.push(`not in sight at once: ${name(go)}`); }
  if (['home', 'wave'].includes(app.dataset.blPage) && (film.height < bottom * .15 || film.width < innerWidth * .3)) faults.push(`the film is only ${Math.round(film.width)}x${Math.round(film.height)}`);
  const all = words(), small = Math.min(...all.map((w) => w.px)); if (small < 14) faults.push(`type of ${small} px`);
  for (const w of all) if (w.r > innerWidth + 2 || w.l < -2) faults.push(`out at the side: ${name(w.e)}`);
  if (app.dataset.blPage !== 'out') for (const w of all) if (Math.min(w.r, film.right) - Math.max(w.l, film.left) > 2 && Math.min(w.b, film.bottom) - Math.max(w.t, film.top) > 2) faults.push(`on the film: ${name(w.e)}`);
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j]; if (a.e === b.e || a.foot !== b.foot) continue; if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1) faults.push(`touch: ${name(a.e)} and ${name(b.e)}`); }
  // the line beside a word of Home shows only when one stands on that word
  for (const b of view.querySelectorAll('.bl-words button:not([disabled])')) { b.focus(); const e = b.querySelector('em'); if (!e || !e.offsetParent) continue; for (const r of lines(e)) { if (Math.min(r.right, film.right) - Math.max(r.left, film.left) > 0 && Math.min(r.bottom, film.bottom) - Math.max(r.top, film.top) > 0) faults.push(`on the film: ${name(e)}`); for (const w of all) if (!b.contains(w.e) && Math.min(r.right, w.r) - Math.max(r.left, w.l) > 1 && Math.min(r.bottom, w.b) - Math.max(r.top, w.t) > 3) faults.push(`touch: ${name(e)} and ${name(w.e)}`); if (r.right > innerWidth) faults.push(`out at the side: ${name(e)}`); } }
  if (app.scrollWidth > app.clientWidth + 1) faults.push('the page is wider than the window');
  const parts = [...view.querySelectorAll('button, input, h1, h2, h3, p, output, dd, .bl-figure, .bl-strip li')].filter((e) => e.offsetParent && drawn(e));
  for (const e of parts) { e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const seen = [.15, .5, .85].every((f) => { const x = r.left + r.width * f, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return t && y < bottom && (e.contains(t) || (t.contains(e) && !t.matches('.bl-foot'))); }); if (!seen) faults.push(`covered or out of sight: ${name(e) || e.className || e.tagName}`); }
  return { parts: parts.length, film: `${Math.round(film.width)}x${Math.round(film.height)}`, scrolls: app.scrollHeight - app.clientHeight, faults: [...new Set(faults)] };
};
const page = await launch({ url, width: 1200, height: 900, port: +option('port', 9495), args: ['--headless=new', '--mute-audio'] }); let bad = 0;
try {
  for (const size of sizes) { const [width, height] = size.split('x').map(Number); await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    for (const [name, query] of Object.entries(PAGES)) { await page.send('Page.navigate', { url: 'about:blank' }); await page.send('Page.navigate', { url: `${url}?still&bar&${query}${scale && `&scale=${scale}`}` }); await sleep(350); await page.eval('document.fonts.ready.then(() => 1)');
      if (folder) { const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); writeFileSync(`${folder}/${size}${scale && `-${scale}`}-${name}.jpg`, Buffer.from(data, 'base64')); }
      const r = await page.eval(`(${look})()`); bad += r.faults.length; console.log(`${size}${scale && ` type ${scale}`}`, name, `${r.parts} parts, film ${r.film}${r.scrolls > 0 ? `, scrolls ${r.scrolls}` : ''}:`, r.faults.slice(0, 6).join('; ') || 'good'); } }
} finally { await page.close(); }
console.log(bad ? `${bad} faults` : 'No faults.'); process.exitCode = bad ? 1 : 0;
