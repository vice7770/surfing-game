// Breakline's menus in the magazine look, to click through. The rows and words come from the game (parts.js); the look comes from the kit.
const m = (n) => `media/${n}`;
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const ask = new URLSearchParams(location.search), still = ask.has('still'), calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches;
const app = $('#app'), bar = $('#bar'); if (still) document.body.classList.add('plain'); if (still) app.classList.add('bl-still');
const S = { page: ask.get('page') ?? 'home', spot: ask.get('spot') ?? 'canyon', hour: ask.get('hour') ?? 'midday', light: ask.has('light'), ready: +(ask.get('ready') ?? (still ? 1 : 0)), failed: ask.has('failed'), sound: ask.has('sound'), tab: ask.get('tab') ?? 'gameplay', waves: ask.get('waves') ?? 'training',
  pick: { canyon: { swell: 'big', tide: 'mid', wind: 'offshore' }, pool: { swell: 'big' } }, surfer: { sex: 'female', look: '1', outfit: 'vest', color: 'teal', board: 'classic' }, set: {} };
const SONG = { day: 'Bossa Antigua, Kevin MacLeod', evening: 'Tokyo Sunset, HoliznaCC0' }, ABOUT = { surf: 'Pick a break', school: 'Learn one move at a time on the same good wave.', multiplayer: 'Surf the same waves together.', logbook: 'Your bests and your recent rides.' };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---- parts ----
const word = (text, data, cls = '', more = '') => `<button class="bl-word ${cls}" ${data}><span>${text}</span>${more}</button>`;
const small = (text, data) => `<button class="bl-small" ${data}>${text}</button>`;
const track = () => SONG[S.hour === 'evening' || S.hour === 'sunset' ? 'evening' : 'day'], sound = () => small(S.sound ? 'Sound on' : 'Sound off', `data-sound aria-pressed="${S.sound}"`);
const song = (button = '') => `<span class="bl-song ${S.sound ? '' : 'is-off'}">${button}<i class="bl-disc"></i><span>${track()}</span></span>`;
const choices = (label, list, now, name) => `<div class="bl-choices" role="group" aria-label="${esc(label)}">${list.map((o) => `<button class="bl-choice" aria-pressed="${String(o.value) === String(now)}" data-set="${name}" data-value="${esc(o.value)}">${o.swatch ? `<i style="--bl-dot:${o.swatch}"></i>` : ''}<span>${esc(o.label)}</span></button>`).join('')}</div>`;
const strip = (full) => `<ol class="bl-strip" aria-label="One ride, picture by picture">${[1, 2, 3, 4, 5, 6].map((n) => `<li class="${n <= full ? '' : 'is-empty'}"><img src="${m(`seq-${n}.webp`)}" alt="" style="object-position:${[50, 50, 50, 54, 66, 82][n - 1]}% 50%"></li>`).join('')}</ol>`;
const single = (surf) => { const [a, b] = surf.split(' · '), r = a.match(/^([\d.]+)–([\d.]+) m$/); return [r && r[1] === r[2] ? `${r[1]} m` : a, b]; };
const way = (p) => `Getting the sea ready, ${(p * 9.4).toFixed(1)} of 9.4 MB`;

// ---- pages ----
const corner = () => `<div class="bl-corner">${small('Wave Lab', `data-none data-needs ${S.ready < 1 ? 'disabled' : ''}`)}${small('Settings', 'data-go="settings"')}${small('Fullscreen', 'data-full')}${sound()}</div>`;
const home = () => { const wait = S.ready < 1, off = wait ? 'disabled' : '';
  const line = S.failed ? `<div class="bl-loading is-failed" role="alert"><span>No connection. The game could not be fetched.</span>${small('Try again', 'data-again')}</div>` : wait ? `<p class="bl-loading" role="status">${way(S.ready)}</p>` : `<p class="bl-caption">${place().name}. ${place().blurb.split(':')[0]}</p>`;
  return `<h1 class="bl-name">Breakline</h1><nav class="bl-words" aria-label="Main menu">${word('Surf', `data-go="wave" data-first ${off} style="--bl-ready:${S.ready}"`, `bl-word--lead ${wait ? 'is-waiting' : ''}`, `<em>${ABOUT.surf}</em>`)}
    ${['school', 'multiplayer', 'logbook'].map((id) => word(PARTS.menu.find((x) => x.id === id).label, `data-none ${off}`, wait ? 'is-waiting' : '', `<em>${ABOUT[id]}</em>`)).join('')}</nav><div class="bl-line">${line}${wait ? '' : song()}</div>${strip(wait ? Math.floor(S.ready * 6) : 6)}${corner()}`; };
const place = () => (S.spot === 'canyon' ? PARTS.canyon : S.waves === 'peeling' ? PARTS.tube : PARTS.pool);
const wave = () => { const P = place(), pool = S.spot === 'pool', row = (id) => P.rows.find((r) => r.id === id), size = row('swell'), now = S.pick[S.spot]; if (!size.options.some((o) => o.value === now.swell)) now.swell = 'big';
  const sizes = `<div class="bl-sizes" role="group" aria-label="${size.label}"><div class="bl-sizes-head"><span>${size.label}</span><span>${pool ? '' : 'Height'}</span><span></span><span>${pool ? '' : 'Between waves'}</span></div>${size.options.map((o) => { const [tall, name] = single(o.surf); return `<button class="bl-size" data-set="swell" data-value="${o.value}" aria-pressed="${now.swell === o.value}"><span class="bl-choice"><span>${o.label}</span></span><span class="bl-figure">${pool ? '' : tall}</span><span>${name}</span><span>${o.seconds ? `${o.seconds} s` : ''}</span></button>`; }).join('')}</div>`;
  const sets = P.rows.filter((r) => r.id !== 'swell').map((r) => `<div><h3>${r.label}</h3>${choices(r.label, r.options, r.id === 'time' ? S.hour : r.id === 'waves' ? S.waves : now[r.id], r.id)}</div>`).join(''), note = P.rows.find((r) => r.note)?.note;
  return `<div class="bl-top">${small('Back', 'data-go="home"')}${small(`Next: ${pool ? 'Canyon' : 'Wave Pool'}`, 'data-spot')}<span class="bl-push"></span>${song(sound())}</div>
    <div class="bl-body"><div><h2 class="bl-title" ${pool ? 'style="--bl-size-title:calc(13.4 * var(--bl-u))"' : ''}>${P.name}</h2><p>${P.blurb}</p>${note ? `<p class="bl-note">${note}</p>` : ''}</div>${sizes}<div class="bl-sets">${sets}</div></div>
    <div class="bl-foot">${small('Your surfer', 'data-go="surfer"')}${pool ? '' : small('Walk the beach', 'data-go="out" data-out="Heading to the beach…"')}${word('Paddle out', 'data-go="out" data-out="Paddling out…" data-first')}</div>`; };
const surfer = () => { const rows = PARTS.surfer[S.surfer.sex]; return `<div class="bl-body">${small('Back', 'data-go="wave"')}<h2 class="bl-title">Your surfer</h2>${rows.map((r) => { if (!r.options.some((o) => o.value === S.surfer[r.id])) S.surfer[r.id] = r.options.at(-1).value; return `<div class="bl-row"><span>${r.label}</span>${choices(r.label, r.options, S.surfer[r.id], `surfer.${r.id}`)}</div>`; }).join('')}</div><div class="bl-foot">${word('Paddle out', 'data-go="out" data-out="Paddling out…" data-first')}</div>`; };
const show = (r, v) => (r.max > 1.4 || r.max <= 1 && r.min === 0 || r.min >= .5 ? `${Math.round(v * 100)}%` : v);
const row = (r) => { const name = `${r.label}${r.help || r.nextWave ? `<small>${[r.nextWave && 'Next wave', r.help].filter(Boolean).map(esc).join('. ')}</small>` : ''}`, v = S.set[r.id] ?? r.value;
  if (r.kind === 'heading') return `<h3 class="bl-heading">${r.label}</h3>`;
  const part = r.kind === 'choice' ? choices(r.label, r.options, v, `set.${r.id}`) : r.kind === 'toggle' ? `<div><button class="bl-switch" role="switch" aria-checked="${v}" data-switch="${r.id}" aria-label="${esc(r.label)}"></button></div>`
    : r.kind === 'slider' ? `<div class="bl-slide"><input class="bl-slider" type="range" min="${r.min}" max="${r.max}" step="${r.step}" value="${v}" data-slide="${r.id}" style="--bl-at:${(v - r.min) / (r.max - r.min)}" aria-label="${esc(r.label)}"><output>${show(r, v)}</output></div>` : r.kind === 'button' ? `<div>${small(r.action, r.disabled ? 'disabled' : 'data-none')}</div>` : r.keys;
  return `<div class="bl-row"><span>${name}</span>${part}</div>`; };
// the keys: the game lists four rows for one move (two keys, two buttons); on this page they stand in one row
const grouped = (rows) => { const out = []; for (const r of rows) { if (r.kind !== 'binding') { out.push(r); continue; } let g = out.at(-1); if (g?.kind !== 'keys' || g.action !== r.action) { g = { kind: 'keys', action: r.action, label: r.label, help: r.help, list: [] }; out.push(g); } g.list.push(r); }
  return out.map((r) => (r.kind === 'keys' ? { ...r, keys: `<div class="bl-choices" style="margin-left:0">${r.list.map((k) => `<button class="bl-key" data-none aria-label="${esc(`${r.label}, ${k.device}: ${k.value}`)}">${esc(k.value)}</button>`).join('')}</div>` } : r)); };
const settings = () => { const T = PARTS.settings.find((x) => x.tab === S.tab); return `<div class="bl-side" role="tablist">${small('Back', 'data-go="home"')}<h2 class="bl-title">Settings</h2>${PARTS.settings.map((x) => `<button class="bl-choice" role="tab" aria-selected="${x.tab === S.tab}" data-tab="${x.tab}" ${x.tab === S.tab ? 'data-first' : ''}><span>${x.label}</span></button>`).join('')}</div><div class="bl-body">${grouped(T.rows).map(row).join('')}<div class="bl-row"><span></span><div>${small('Reset', 'data-reset')}</div></div></div>`; };
const out = () => `<span class="bl-plate" role="status">${S.out ?? 'Paddling out…'}</span>`;
const ride = () => `${strip(6)}<div class="bl-body"><div class="bl-head"><h2 class="bl-title">Ride complete</h2><span class="bl-new"><span>New best</span></span></div><dl>${[['Distance', '84 m'], ['Top speed', '31 km/h'], ['Ride time', '14 s'], ['In the pocket', '6 s'], ['Bottom turn, speed kept', '82 %'], ['Cutback, speed kept', '64 %']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div><div class="bl-foot">${small('Back', 'data-go="home"')}${small('Change spot', 'data-go="wave"')}${small('New wave', 'data-none')}${word('Replay wave', 'data-none data-first')}</div>`;
const PAGES = { home, wave, surfer, settings, out, ride };

// ---- the film: one frame, one film for each sea; it goes on while the pages change ----
const FILMS = { midday: ['wave-midday.webp', 'midday.mp4'], sunset: ['wave-sunset.webp', 'sunset.mp4'], dawn: ['canyon-dawn.webp'], pool: ['pool.webp', 'pool.mp4'], surfer: ['surfer-midday.webp'] };
app.innerHTML = `<div class="bl-film" aria-hidden="true">${Object.entries(FILMS).map(([k, [p, v]]) => `<img data-film="${k}" src="${m(p)}" alt="">${v ? `<video data-film="${k}" data-src="${m(v)}" muted loop playsinline></video>` : ''}`).join('')}</div>${Object.keys(PAGES).map((p) => `<section class="bl-view bl-${p}" data-page="${p}"></section>`).join('')}<div class="bl-rest"><span class="bl-plate"></span></div>`;
function film() { const key = S.page === 'surfer' ? 'surfer' : S.spot === 'pool' ? 'pool' : S.hour === 'evening' ? 'sunset' : S.hour;
  $$('.bl-film > img').forEach((i) => i.classList.toggle('on', i.dataset.film === key));
  $$('.bl-film > video').forEach((v) => { const on = v.dataset.film === key && !calm && S.ready >= 1; if (on && !v.src) v.src = v.dataset.src; if (on) v.play().then(() => v.classList.add('on')).catch(() => {}); else { v.classList.remove('on'); if (S.page !== 'surfer') v.pause(); } }); }

function draw(focus) { const root = $(`[data-page="${S.page}"]`), keep = focus ?? where(document.activeElement); const top = $('.bl-body', root)?.scrollTop;
  root.innerHTML = PAGES[S.page](); if (top) $('.bl-body', root).scrollTop = top; $$('.bl-view').forEach((v) => v.classList.toggle('is-on', v === root)); app.dataset.blPage = S.page; app.dataset.hour = S.hour;
  if (S.light && S.hour !== 'midday') app.dataset.blLight = S.hour; else delete app.dataset.blLight; $('.bl-rest .bl-plate').textContent = track(); $('.bl-rest').hidden = !S.sound; film(); tell();
  const next = (keep && $(keep, root)) || $('[data-first]:not([disabled])', root); if (next && !(still && ask.has('nofocus'))) next.focus({ preventScroll: true }); }
const where = (b) => { if (!b?.matches?.('#app button, #app input')) return ''; for (const a of ['data-value', 'data-switch', 'data-slide', 'data-tab', 'data-sound', 'data-spot', 'data-first', 'data-full', 'data-go']) if (b.hasAttribute(a)) return `${b.dataset.set ? `[data-set="${b.dataset.set}"]` : ''}[${a}="${CSS.escape(b.getAttribute(a))}"]`; return ''; };
const go = (page) => { S.page = page; draw('[data-first]:not([disabled])'); clearTimeout(go.t); };

// ---- getting ready ----
let timer; function start(fail) { clearInterval(timer); Object.assign(S, { ready: 0, failed: false, page: 'home' }); draw(); const t0 = performance.now(); timer = setInterval(() => { S.ready = Math.min(1, (performance.now() - t0) / 5000); if (fail && S.ready > .55) { S.failed = true; clearInterval(timer); draw('[data-again]'); return; } if (S.ready >= 1) { clearInterval(timer); draw('[data-first]'); return; } if (S.page === 'home') { $('.bl-loading').textContent = way(S.ready); $('.bl-word--lead').style.setProperty('--bl-ready', S.ready); $$('.bl-home .bl-strip li').forEach((l, n) => l.classList.toggle('is-empty', n >= Math.floor(S.ready * 6))); } }, 120); }

// ---- left alone, it becomes a film ----
let quiet, last; const rest = (on) => { if (on) last = where(document.activeElement) || last; app.classList.toggle('is-resting', on); }; const REST = 20000;
function wake() { const was = app.classList.contains('is-resting'); rest(false); if (was) { const b = (last && $(last, $('.bl-view.is-on'))) || $('.bl-view.is-on [data-first]:not([disabled])'); setTimeout(() => b?.focus({ preventScroll: true }), 40); } clearTimeout(quiet); quiet = setTimeout(() => { if (S.ready >= 1 && ['home', 'wave'].includes(S.page)) rest(true); }, REST); return was; }

// ---- the bar of this page ----
function tell(t) { if (still) return; const b = (text, data, on) => `<button ${data} ${on === undefined ? '' : `aria-pressed="${on}"`}>${text}</button>`;
  bar.innerHTML = `${b('Start again', 'data-bar="start"')}${b('Let it fail', 'data-bar="fail"')}<span>Paper</span>${b('Always white', 'data-bar="white"', !S.light)}${b('Takes the light', 'data-bar="light"', S.light)}<span>Hour</span>${['dawn', 'midday', 'sunset', 'evening'].map((h) => b(h[0].toUpperCase() + h.slice(1), `data-bar="${h}"`, S.hour === h)).join('')}<span></span>${b('Leave it alone', 'data-bar="rest"')}${b('After a ride', 'data-bar="ride"')}<span id="say">${t ?? 'L changes the paper, H the hour'}</span>`; }
bar.addEventListener('click', (e) => { const k = e.target.closest('button')?.dataset.bar; if (!k) return; if (k === 'start' || k === 'fail') start(k === 'fail'); else if (k === 'rest') { document.activeElement.blur(); setTimeout(() => rest(true), 60); } else if (k === 'ride') go('ride'); else { if (k === 'white' || k === 'light') S.light = k === 'light'; else S.hour = k; draw(); } });

// ---- mouse, keys, pad ----
app.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if ('again' in d) return start(); if ('sound' in d) { S.sound = !S.sound; draw(); return tell(S.sound ? 'Here the music would begin. This page plays none.' : undefined); } if ('spot' in d) { S.spot = S.spot === 'pool' ? 'canyon' : 'pool'; return draw('[data-spot]'); }
  if ('full' in d) return void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {})); if ('tab' in d) { S.tab = d.tab; draw(`[data-tab="${d.tab}"]`); $('.bl-settings .bl-body').scrollTop = 0; return; } if ('switch' in d) { S.set[d.switch] = b.getAttribute('aria-checked') !== 'true'; return b.setAttribute('aria-checked', S.set[d.switch]); } if ('reset' in d) { S.set = {}; return draw(); }
  if (d.set) { if (d.set === 'time') S.hour = d.value; else if (d.set === 'waves') S.waves = d.value; else if (d.set.startsWith('surfer.')) S.surfer[d.set.slice(7)] = d.value; else if (d.set.startsWith('set.')) S.set[d.set.slice(4)] = d.value; else S.pick[S.spot][d.set] = d.value; return draw(); }
  if (d.go) { if (d.out) { S.out = d.out; go('out'); go.t = setTimeout(() => S.page === 'out' && tell('Here the game begins. Esc goes back.'), 1200); return; } return go(d.go); } if ('none' in d) tell('Not in this round.'); });
app.addEventListener('input', (e) => { const i = e.target; if (!i.dataset.slide) return; const r = PARTS.settings.flatMap((t) => t.rows).find((x) => x.id === i.dataset.slide); S.set[r.id] = +i.value; i.style.setProperty('--bl-at', (i.value - r.min) / (r.max - r.min)); i.nextElementSibling.textContent = show(r, i.value); });
app.addEventListener('pointermove', (e) => { wake(); const b = e.target.closest('button, input'); if (b && !b.disabled && document.activeElement !== b) b.focus({ preventScroll: true }); });
addEventListener('pointerdown', wake);
const BACK = { wave: 'home', surfer: 'wave', settings: 'home', out: 'wave', ride: 'home' };
function act(k) { if (wake()) return true; if (k === 'back') { if (BACK[S.page]) go(BACK[S.page]); return true; } if (k === 'press') { document.activeElement?.click?.(); return true; }
  const d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[k], root = $('.bl-view.is-on'), list = $$('button:not([disabled]), input', root), now = document.activeElement; if (!list.includes(now)) { ($('[data-first]:not([disabled])', root) ?? list[0])?.focus(); return true; }
  if (now.dataset.slide && d[0]) { now.stepUp(d[0]); now.dispatchEvent(new Event('input', { bubbles: true })); return true; }
  if (now.dataset.tab && k === 'right') { $('.bl-settings .bl-body').scrollTop = 0; $('.bl-settings .bl-body :is(button:not([disabled]), input)').focus(); return true; }
  const a = now.getBoundingClientRect(); let best, low = 1e9; for (const b of list) { if (b === now) continue; const r = b.getBoundingClientRect(), ahead = d[0] ? (d[0] > 0 ? r.left - a.right : a.left - r.right) : d[1] > 0 ? r.top - a.bottom : a.top - r.bottom; if (ahead < -Math.min(r.height, a.height) * .5) continue;
    const side = d[0] ? Math.max(0, r.top - a.bottom, a.top - r.bottom) : Math.max(0, r.left - a.right, a.left - r.right), mid = d[0] ? Math.abs(r.top + r.bottom - a.top - a.bottom) / 2 : Math.abs(r.left + r.right - a.left - a.right) / 2, q = Math.max(0, ahead) + side * 3 + mid * (d[0] ? .6 : .12); if (q < low) { low = q; best = b; } } best?.focus(); return true; }
addEventListener('keydown', (e) => { if (e.target.closest?.('#bar') && e.key !== 'Escape') return; const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Escape: 'back' }[e.key]; if (k) { e.preventDefault(); act(k); return; } if (wake()) { e.preventDefault(); return; }
  if (e.key === 'l') { S.light = !S.light; draw(); } else if (e.key === 'h') { const H = ['dawn', 'midday', 'sunset', 'evening']; S.hour = H[(H.indexOf(S.hour) + 1) % 4]; draw(); } });
// a game pad: the cross or the left stick moves, A chooses, B goes back
let held = '', since = 0; function pads(t) { const p = navigator.getGamepads?.().find((x) => x?.connected); if (p) { const [x, y] = p.axes, b = (n) => p.buttons[n]?.pressed; const k = b(0) ? 'press' : b(1) ? 'back' : b(14) || x < -.6 ? 'left' : b(15) || x > .6 ? 'right' : b(12) || y < -.6 ? 'up' : b(13) || y > .6 ? 'down' : ''; if (k !== held) { held = k; since = t + 420; if (k) act(k); } else if (k && t > since && !['press', 'back'].includes(k)) { since = t + 130; act(k); } } requestAnimationFrame(pads); }

if (ask.has('scale')) app.style.setProperty('--bl-scale', ask.get('scale'));
if (still) { draw(); if (ask.has('rest')) rest(true); } else { addEventListener('gamepadconnected', () => { if (!pads.on) { pads.on = true; requestAnimationFrame(pads); } }); start(); wake(); }
