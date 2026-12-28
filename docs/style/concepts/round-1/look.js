// Breakline, style round 1. One small page that plays the way start, home, wave, surfer, paddle out in three looks.
// Address: #a/home, #b/wave ... ; #a/home/wait holds the first second; ?still leaves out films, moves and the strip below.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = new URLSearchParams(location.search).has('still'); const calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches;
document.body.classList.toggle('still', still);

// ---- the game's own words and figures -------------------------------------------------------------------------------
const MENU = [
  { id: 'surf', name: 'Surf', about: 'Pick a break', go: 'wave' },
  { id: 'school', name: 'Surf School', about: 'Learn one move at a time on the same good wave.' },
  { id: 'multi', name: 'Multiplayer', about: 'Surf the same waves together.' },
  { id: 'log', name: 'Logbook', about: 'Your bests and your recent rides.' },
];
const SIZE = [['Small', '1.2–1.3 m', 'chest high', 9], ['Medium', '1.9–2.0 m', 'head high', 11], ['Big', '2.8–3.0 m', 'well overhead', 14]];
const TIDE = ['Low', 'Mid', 'High'], WIND = ['Offshore', 'Calm', 'Onshore'], TIME = ['Dawn', 'Midday', 'Sunset'];
const WHO = { Surfer: ['Woman', 'Man'], Look: ['1', '2'], Outfit: ['Full suit', 'Spring suit', 'Zip jacket', 'Rash guard and surf shorts', 'Vest and boardshorts', 'Board shorts'], Colour: ['Teal', 'Coral', 'Sand', 'Navy', 'Lime', 'Graphite'], Board: ['Classic', 'Sunset fade', 'Sea glass', 'Midnight', 'Coral rail'] };
const chosen = { Size: 'Big', Tide: 'Mid', Wind: 'Offshore', Time: 'Midday', Surfer: 'Woman', Look: '1', Outfit: 'Rash guard and surf shorts', Colour: 'Teal', Board: 'Classic' };
const WAIT = (p) => `Getting the sea ready, ${Math.round(p * 9)} of 9 MB`;
const SONG = { day: ['Bossa Antigua', 'Kevin MacLeod'], evening: ['Tokyo Sunset', 'HoliznaCC0'] };
const m = (n) => `media/${n}`;

// ---- pieces ---------------------------------------------------------------------------------------------------------
const pick = (group, list, cls = 'opt', show = (x) => x) => `<div class="pick" role="radiogroup" aria-label="${group}">${list.map((x) => `<button role="radio" class="${cls}" data-pick="${group}" data-value="${x}" aria-checked="${chosen[group] === x}">${show(x)}</button>`).join('')}</div>`;
const go = (step, text, cls = 'go', more = '') => `<button class="${cls}" data-go="${step}" ${more}>${text}</button>`;
const film = (n) => `<video muted loop playsinline preload="auto" data-src="${m(n + '.mp4')}"></video>`;

function lookA() { const word = (i, big) => `<button class="go ${big ? 'big' : ''}" data-menu="${i.id}" ${i.go ? `data-go="${i.go}"` : 'data-none'}>${i.name}</button>`;
  const top = (left, song, lab) => `<div class="top">${left}<span class="song">${song.join(', ')}</span>${lab ? '<button data-none data-lab>Wave Lab</button>' : ''}<button data-sound>Sound on</button><button data-none>Settings</button><button data-none>Fullscreen</button></div>`;
  const sky = '<div class="sky"><div class="sun"></div></div>';
  return `
  <section data-step="home"><div class="film">
      <img data-show="wait" src="${m('sea-dawn.webp')}" alt=""><img data-show="surf" src="${m('wave-sunset.webp')}" alt=""><span data-over="surf">${film('sunset')}</span>
      <img data-show="school" src="${m('wave-midday.webp')}" alt=""><span data-over="school">${film('midday')}</span><img data-show="multi" src="${m('wait-sunset.webp')}" alt=""><img data-show="log" src="${m('beach-out.webp')}" alt=""></div>${sky}
    ${top('<span class="name">Breakline</span>', SONG.evening, true)}
    <p class="line nums" data-loading style="top:17rem"></p>
    <div class="low">${MENU.map((i, n) => word(i, n === 0)).join('')}</div></section>
  <section data-step="wave" class="wave"><div class="film">
      ${TIME.map((t) => `<img data-show="${t}" src="${m(`canyon-${t.toLowerCase()}.webp`)}" alt="">`).join('')}<span data-over="Midday">${film('midday')}</span><span data-over="Sunset">${film('sunset')}</span></div>${sky}
    ${top(`${go('home', 'Back', 'go')}<button data-none style="margin-right:auto">Next: Wave Pool</button>`, SONG.day)}
    <h1 class="title">Canyon</h1><p class="figs nums"><b data-fig></b><span data-tall></span><br>Long waves over a reef. They break to the <br>right and run 119 m along it.</p>
    <div class="fields nums"><h3>Size</h3>${pick('Size', SIZE.map((s) => s[0]), 'opt', (x) => { const z = SIZE.find((s) => s[0] === x); return `<u>${x}</u><small>${z[1]}, ${z[3]} s</small>`; })}<h3>Tide</h3>${pick('Tide', TIDE)}<h3>Wind</h3>${pick('Wind', WIND)}<h3>Time of day</h3>${pick('Time', TIME)}</div>
    <div class="low"><span class="end"></span>${go('surfer', 'Your surfer')}${go('out', 'Walk the beach', 'go', 'data-none')}${go('out', 'Paddle out', 'go paddle', 'data-first')}</div></section>
  <section data-step="surfer" class="surfer"><div class="film"><img data-show="all" src="${m('surfer-dawn.webp')}" alt=""></div>${sky}
    ${top(go('wave', 'Back', 'go') + '<span style="margin-right:auto"></span>', SONG.day)}
    <h1 class="title">Your surfer</h1><div class="dress"><div><h3>Surfer</h3>${pick('Surfer', WHO.Surfer)}</div><div><h3>Look</h3>${pick('Look', WHO.Look)}</div></div>
    <div class="dress2"><div><h3>Outfit</h3>${pick('Outfit', WHO.Outfit)}</div><div><h3>Colour</h3>${pick('Colour', WHO.Colour)}</div><div><h3>Board</h3>${pick('Board', WHO.Board)}</div></div>
    <div class="low">${go('out', 'Paddle out', 'go paddle', 'data-first')}</div></section>
  <section data-step="out" class="out"><div class="film"><img data-show="all" src="${m('ride-sunset.webp')}" alt=""></div>${sky}
    ${top('<span class="name">Breakline</span>', SONG.evening)}
    <h1 class="talk">Paddling out…</h1><p>Hold Space to paddle into a wave</p><div class="low">${go('home', 'Back to the menu', 'go', 'data-first')}</div></section>`; }

function lookB() { const word = (i, n) => `<button class="go ${n === 0 ? 'first' : ''}" data-menu="${i.id}" ${i.go ? `data-go="${i.go}"` : 'data-none'}><i>${i.name}</i><em>${i.about}</em></button>`;
  return `
  <section data-step="home"><h1 class="mast cond">Breakline</h1><div class="list">${MENU.map(word).join('')}</div>
    <div class="small"><button data-none data-lab>Wave Lab</button><button data-sound>Sound on</button><button data-none>Settings</button><button data-none>Fullscreen</button></div>
    <div class="main"><img data-show="surf" src="${m('canyon-midday.webp')}" alt=""><span data-over="surf">${film('midday')}</span><img data-show="school" src="${m('ride-midday.webp')}" alt=""><img data-show="multi" src="${m('bar-midday.webp')}" alt=""><img data-show="log" src="${m('out-midday.webp')}" alt=""></div>
    <div class="cap"><em class="nums" data-shown></em><span class="song">${SONG.day.join(', ')}</span></div>
    <div class="strip">${[1, 2, 3, 4, 5, 6].map((n) => `<div><img src="${m(`seq-${n}.webp`)}" alt=""></div>`).join('')}</div></section>
  <section data-step="wave"><div class="wide">${TIME.map((t) => `<img data-time="${t}" src="${m(`canyon-${t.toLowerCase()}.webp`)}" alt="">`).join('')}</div>
    <div class="turn">${go('home', 'Back', 'plain')}<button data-none>Next: Wave Pool</button><span class="r">${SONG.day.join(', ')}</span><button data-sound>Sound on</button></div>
    <h1 class="head cond">Canyon</h1><p class="deck">Long waves over a reef. They break to the right and run 119 m along it.</p>
    <table><thead><tr><th>Size</th><th>Height</th><th></th><th>Between waves</th></tr></thead><tbody role="radiogroup" aria-label="Size">${SIZE.map((s) => `<tr><td><button role="radio" class="opt" data-pick="Size" data-value="${s[0]}" aria-checked="${chosen.Size === s[0]}">${s[0]}</button></td><td class="fig cond nums">${s[1]}</td><td>${s[2]}</td><td class="nums">${s[3]} s</td></tr>`).join('')}</tbody></table>
    <div class="rows"><h3>Tide</h3>${pick('Tide', TIDE)}<h3>Wind</h3>${pick('Wind', WIND)}<h3>Time of day</h3>${pick('Time', TIME)}</div>
    <div class="foot">${go('surfer', 'Your surfer', 'plain')}<button class="plain" data-none>Walk the beach</button><span style="margin-left:auto"></span>${go('out', '<i>Paddle out</i>', 'go', 'data-first')}</div></section>
  <section data-step="surfer"><div class="portrait"><img src="${m('surfer-midday.webp')}" alt=""></div>
    <div class="who"><h2 class="cond">Your surfer</h2>${Object.entries(WHO).map(([k, v]) => `<div class="line"><h3>${k}</h3>${pick(k, v)}</div>`).join('')}</div>
    <div class="foot" style="left:98rem">${go('wave', 'Back', 'plain')}<span style="margin-left:auto"></span>${go('out', '<i>Paddle out</i>', 'go', 'data-first')}</div></section>
  <section data-step="out"><div class="page"><img src="${m('ride-midday.webp')}" alt=""></div><h1 class="say cond">Paddling out…</h1><p>Hold Space to paddle into a wave<br>${go('home', 'Back to the menu', 'plain', 'data-first')}</p></section>`; }

const SLEEVE = { surf: ['var(--marigold)', 'print-surf', 'var(--sky)'], school: ['var(--foam)', 'print-school', 'var(--marigold)'], multi: ['var(--coral)', 'print-bar', 'var(--foam)'], log: ['var(--sand)', 'print-out', 'var(--sky)'] };
const disc = (label, cls = '') => `<div class="disc ${cls}"><svg viewBox="0 0 200 200"><g fill="none" stroke="#2c4350" stroke-width=".5"><circle cx="100" cy="100" r="94"/><circle cx="100" cy="100" r="86"/><circle cx="100" cy="100" r="70"/><circle cx="100" cy="100" r="62"/><circle cx="100" cy="100" r="54"/><circle cx="100" cy="100" r="46"/></g><circle data-groove cx="100" cy="100" r="78" fill="none" stroke="#f4f8f6" stroke-width="5" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 100 100)"/><circle cx="100" cy="100" r="33" fill="${label}"/><path d="M100 67a33 33 0 0 1 28.6 49.5L100 100z" fill="#10222c" opacity=".16"/><circle cx="100" cy="100" r="3" fill="#8fcbd0"/></svg></div>`;
function lookC() { return `
  <section data-step="home" class="home">${disc('#e9603a')}
    <div class="crate">${MENU.map((i) => `<button class="sleeve" data-menu="${i.id}" ${i.go ? `data-go="${i.go}"` : 'data-none'} style="--p:${SLEEVE[i.id][0]}"><img src="${m(SLEEVE[i.id][1] + '.webp')}" alt=""><b>${i.name}</b><em>${i.about}</em><span class="soon"></span></button>`).join('')}</div>
    <div class="words"><h1 class="name">Breakline</h1><p class="about nums" data-about></p><p class="song"><b>${SONG.evening[0]}</b><br>${SONG.evening[1]}</p>
      <div class="set"><button data-none data-lab>Wave Lab</button><button data-sound>Sound on</button><button data-none>Settings</button><button data-none>Fullscreen</button></div></div></section>
  <section data-step="wave" class="wave" style="--p:var(--marigold);--g:var(--marigold)"><div class="fold film"><img class="on" src="${m('print-wave.webp')}" alt=""><span data-over="print">${film('print-wave')}</span></div>
    <div class="back"><div class="crumbs">${go('home', 'Back', '')}<button data-none>Next: Wave Pool</button><button class="r" data-sound>Sound on</button></div>
      <h1 class="title">Canyon</h1><p class="lead">Long waves over a reef. They break to<br>the right and run 119 m along it.</p>
      <div class="tracks" role="radiogroup" aria-label="Size"><div class="hd"><span></span><span>Size</span><span>Height</span><span></span><span>Between waves</span></div>${SIZE.map((s, n) => `<button role="radio" class="track nums" data-pick="Size" data-value="${s[0]}" aria-checked="${chosen.Size === s[0]}"><span>${n + 1}</span>${s[0]}<span>${s[1]}</span><span>${s[2]}</span><span>${s[3]} s</span></button>`).join('')}</div>
      <div class="sets"><h3>Tide</h3><div class="chips">${pick('Tide', TIDE, 'chip').replace(/^<div[^>]*>|<\/div>$/g, '')}</div><h3>Wind</h3><div class="chips">${pick('Wind', WIND, 'chip').replace(/^<div[^>]*>|<\/div>$/g, '')}</div><h3>Time of day</h3><div class="chips">${pick('Time', TIME, 'chip').replace(/^<div[^>]*>|<\/div>$/g, '')}</div></div>
      <div class="act">${go('out', 'Paddle out', 'key', 'data-first')}<div class="ways">${go('surfer', 'Your surfer', '')}<button data-none>Walk the beach</button></div></div></div></section>
  <section data-step="surfer" style="--p:var(--sky);--g:var(--foam)"><div class="fold"><img src="${m('print-surfer.webp')}" alt=""></div>
    <div class="back"><div class="crumbs">${go('wave', 'Back', '')}<button class="r" data-sound>Sound on</button></div><h1 class="title" style="font-size:12rem">Your surfer</h1>
      <div class="sets">${Object.entries(WHO).map(([k, v]) => `<h3>${k}</h3><div class="chips">${pick(k, v, 'chip').replace(/^<div[^>]*>|<\/div>$/g, '')}</div>`).join('')}</div>
      <div class="act">${go('out', 'Paddle out', 'key', 'data-first')}</div></div></section>
  <section data-step="out" style="background:var(--coral)">${disc('#f5b335', 'spin')}<div class="outwords"><h2>Paddling out…</h2><p>Hold Space to paddle into a wave</p><div style="margin-top:4rem">${go('home', 'Back to the menu', 'key second', 'data-first')}</div></div></section>`; }

// ---- the page -------------------------------------------------------------------------------------------------------
const stage = $('#stage'); stage.innerHTML = `<div class="look a" hidden>${lookA()}</div><div class="look b" hidden>${lookB()}</div><div class="look c" hidden>${lookC()}</div>`;
$$('.look').forEach((l) => { l.style.cssText = 'position:absolute;inset:0;overflow:hidden'; });
let look = 'a', step = 'home', ready = 0, menu = 'surf', timer = 0, down = false;
const root = () => $(`.look.${look}`), sect = () => $(`section[data-step="${step}"]`, root());

let size = () => { const w = stage.clientWidth, h = stage.clientHeight, narrow = w < 700 && look === 'a'; document.documentElement.style.fontSize = `${narrow ? w / 39 : Math.min(w / 192, h / 108)}px`; stage.classList.toggle('narrow', narrow); place(false); };

// the film behind: one picture for each place, with the same height of the horizon in all of them
function pictures() { const s = sect(); if (look === 'c') sleeves();
  const key = look === 'c' ? (step === 'wave' ? 'print' : '') : step === 'home' ? (ready < 1 && look === 'a' ? 'wait' : menu) : step === 'wave' ? chosen.Time : 'all';
  $$('[data-show]', s).forEach((e) => e.classList.toggle('on', e.dataset.show === key)); $$('[data-time]', s).forEach((e) => { e.style.display = e.dataset.time === chosen.Time ? '' : 'none'; });
  $$('video').forEach((v) => { const o = v.parentElement, on = !still && !calm && root().contains(v) && s.contains(v) && o.dataset.over === key && ready >= 1; if (on && !v.src) v.src = v.dataset.src; clearTimeout(v.wait);
    if (on) { v.wait = setTimeout(() => { v.play().then(() => o.classList.add('on')).catch(() => {}); }, look === 'a' && step === 'wave' ? 5000 : 900); } else { o.classList.remove('on'); v.pause(); } }); }

function sleeves() { if (step !== 'home') return; const s = sect(), all = MENU.map((i) => i.id), order = [menu, ...all.filter((x) => x !== menu)];
  s.style.setProperty('--ground', SLEEVE[menu][2]); const strip = 6.6, base = 7.2;
  $$('.sleeve', s).forEach((b) => { const k = order.indexOf(b.dataset.menu); b.style.zIndex = 10 - k; b.classList.toggle('front', !k); b.style.transform = `translate(0, ${base + k * strip}rem)`; $('img', b).style.visibility = k ? 'hidden' : ''; }); }

function words() { const s = sect(); $$('[data-loading]', s).forEach((e) => { e.textContent = ready < 1 ? WAIT(ready) : ''; });
  $$('[data-about]', s).forEach((e) => { e.textContent = ready < 1 ? WAIT(ready) : MENU.find((i) => i.id === menu).about; });
  $$('[data-shown]', s).forEach((e) => { e.textContent = ready < 1 ? WAIT(ready) : { surf: 'Canyon. Long waves over a reef', school: 'Canyon', multi: 'Our beach bar', log: 'Our beach' }[menu]; }); s.style.setProperty('--ready', ready);
  const z = SIZE.find((x) => x[0] === chosen.Size); $$('[data-fig]', s).forEach((e) => { e.textContent = z[1]; }); $$('[data-tall]', s).forEach((e) => { e.textContent = `${z[2]}, ${z[3]} s between waves`; });
  $$('.strip > div', s).forEach((e, n) => e.classList.toggle('empty', ready < 1 && n >= Math.round(ready * 6))); $$('[data-groove]', s).forEach((e) => e.setAttribute('stroke-dasharray', `${step === 'out' ? 30 : ready < 1 ? ready * 100 : 0} 100`));
  $$('.soon', s).forEach((e) => { e.textContent = ''; }); s.classList.toggle('wait', step === 'home' && ready < 1);
  if (step === 'home') $$('[data-menu], [data-lab]', s).forEach((b) => b.setAttribute('aria-disabled', ready < 1)); }

// look A: the sun stands behind the word you are on; it moves through the sky and is cut by the horizon
function place(move = true) { if (look !== 'a') return; const s = sect(), sun = $('.sun', s), sky = $('.sky', s); if (!sun) return; const e = $$('button', s).includes(document.activeElement) ? document.activeElement : ready < 1 ? $('.big', s) : $('[data-first]', s) ?? $('.big', s); if (!e) return;
  sky.style.height = `${(ready < 1 && step === 'home' ? 58.5 : { home: menu === 'surf' ? 54.7 : 58, wave: 57.7, surfer: 56.8, out: 58 }[step] ?? 58.5) * (stage.classList.contains('narrow') ? 1.23 : 1)}%`; const b = e.getBoundingClientRect(), k = sky.getBoundingClientRect(), f = parseFloat(getComputedStyle(e).fontSize), low = !!e.closest('.low'); let r = low ? (e.classList.contains('big') ? f * .62 : f * 1.5) : f * 1.25, x = b.left + b.width / 2 - k.left, y = b.top + b.height / 2 - k.top + (low ? f * .22 : 0);
  if (e.tagName === 'BUTTON' && e.querySelector('small')) y -= f * .4; if (ready < 1 && step === 'home') y = k.height + r - ready * r * 1.42; 
  const to = down ? `translate(${x}px, ${low ? k.height : b.bottom + f * .3}px) scale(${b.width * .5 / 50}, ${f * .24 / 50})` : `translate(${x}px, ${y}px) scale(${r / 50})`; if (!move || calm) { sun.getAnimations().forEach((q) => q.cancel()); sun.style.transform = to; return; }
  const from = getComputedStyle(sun).transform; sun.style.transform = to; sun.animate([{ transform: from === 'none' ? to : from }, { transform: to }], { duration: ready < 1 ? 700 : 340, easing: 'cubic-bezier(.3,.7,.2,1)' }); }

function show(focus = true) { $$('.look').forEach((l) => { l.hidden = !l.classList.contains(look); }); $$('section').forEach((s) => s.classList.toggle('on', s === sect())); $$('#bar [data-look]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.look === look)); size();
  words(); pictures(); const first = step === 'home' ? $(`[data-menu="${menu}"]`, sect()) : $('[data-first]', sect()); if (focus && first && ready >= 1) first.focus({ preventScroll: true }); else document.activeElement?.blur(); place(false); if (!still) history.replaceState(null, '', `#${look}/${step}`); }
function start() { clearInterval(timer); ready = 0; step = 'home'; menu = 'surf'; show(); const t0 = performance.now(); timer = setInterval(() => { ready = Math.min(1, (performance.now() - t0) / 5200); if (ready >= 1) { clearInterval(timer); show(); place(); return; } words(); place(); }, 380); }
function note(t) { const n = $('#note'); n.textContent = t; n.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(() => n.classList.remove('on'), 1800); }
const waits = (b) => ready < 1 && b.matches('[data-menu]');

document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.look) { look = b.dataset.look; show(); return; } if ('again' in b.dataset) { start(); return; }
  if (waits(b)) return; if ('sound' in b.dataset) { b.textContent = b.textContent === 'Sound on' ? 'Sound off' : 'Sound on'; place(false); return; }
  if (b.dataset.pick) { chosen[b.dataset.pick] = b.dataset.value; $$(`[data-pick="${b.dataset.pick}"]`).forEach((o) => o.setAttribute('aria-checked', o.dataset.value === b.dataset.value)); words(); pictures(); return; }
  if ('none' in b.dataset) { note('Not drawn in this round.'); return; } if (b.dataset.go) { step = b.dataset.go; show(); } });
document.addEventListener('pointerdown', (e) => { if (e.target.closest('.look button')) { down = true; place(); } }); document.addEventListener('pointerup', () => { if (down) { down = false; place(); } });
document.addEventListener('focusin', (e) => { const b = e.target.closest('[data-menu]'); if (b && !waits(b) && menu !== b.dataset.menu) { menu = b.dataset.menu; words(); pictures(); } place(); });
stage.addEventListener('pointermove', (e) => { const b = e.target.closest('button'); if (b && document.activeElement !== b && !waits(b)) b.focus({ preventScroll: true }); });
// arrows go to the nearest button in that direction
document.addEventListener('keydown', (e) => { if ('123'.includes(e.key)) { look = 'abc'['123'.indexOf(e.key)]; show(); return; }
  if (e.key === 'Escape') { step = { wave: 'home', surfer: 'wave', out: 'wave', home: 'home' }[step]; show(); return; }
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); const list = $$('button', sect()).filter((b) => !waits(b)); const now = list.includes(document.activeElement) ? document.activeElement : null; if (!now) { (list.find((b) => b.matches('[data-first], [data-menu]')) ?? list[0])?.focus(); return; }
  if (look === 'c' && now.dataset.menu && d[1]) { const ids = MENU.map((i) => i.id), n = (ids.indexOf(now.dataset.menu) + d[1] + ids.length) % ids.length; $(`[data-menu="${ids[n]}"]`, sect()).focus(); return; }
  const box = (e) => { const r = e.getBoundingClientRect(), f = Math.max(0, parseFloat(getComputedStyle(e).fontSize) * .7 - r.height) / 2; return { left: r.left, right: r.right, top: r.top - f, bottom: r.bottom + f, height: r.height + 2 * f }; }; const a = box(now); let best = null, low = 1e9; for (const b of list) { if (b === now) continue; const r = box(b); const ahead = d[0] ? (d[0] > 0 ? r.left - a.right : a.left - r.right) : (d[1] > 0 ? r.top - a.bottom : a.top - r.bottom); if (ahead < -Math.min(r.height, a.height) * .5) continue;
    const side = d[0] ? Math.max(0, Math.max(r.top - a.bottom, a.top - r.bottom)) : Math.max(0, Math.max(r.left - a.right, a.left - r.right)); const mid = d[0] ? Math.abs((r.top + r.bottom - a.top - a.bottom) / 2) : Math.abs((r.left + r.right - a.left - a.right) / 2); const q = Math.max(0, ahead) + side * 3 + mid * .25; if (q < low) { low = q; best = b; } } best?.focus({ preventScroll: true }); });
addEventListener('resize', size);

// the sheet: #buttons
function sheet() { const KEY = ['is-wait', '', 'is-focus', 'is-down', 'is-off'], FIVE = ['Getting ready', 'Ready', 'Focused', 'Pressed', 'Not available'], FOUR = ['Not chosen', 'Focused', 'Chosen', 'Chosen and focused'];
  const row = (cls, name, choice, word) => `<div class="row ${cls}"><div class="grid"><h2 class="cond">${name}</h2>${FOUR.map((t) => `<p>${t}</p>`).join('')}<p></p><p>A choice</p>${FOUR.map((t, n) => `<div class="cell s">${choice(n % 2 === 1, n > 1)}</div>`).join('')}<p></p></div>
    <div class="grid two"><p></p>${FIVE.map((t) => `<p>${t}</p>`).join('')}<p>A word to press</p>${KEY.map((k, n) => `<div class="cell">${word(k, n, n === 4 ? 'Multiplayer' : 'Paddle out', n === 4 ? '<small>Coming soon</small>' : '')}</div>`).join('')}</div></div>`;
  const sun = ['<i class="cut"><i class="disc up"></i></i>', '', '<i class="cut"><i class="disc"></i></i>', '<i class="cut" style="left:0;right:0"><i class="disc down"></i></i>', ''];
  return row('a', 'A Slow film', (f, c) => `<div class="hold">${f ? '<i class="disc s"></i>' : ''}<button class="plain" aria-checked="${c}">Sunset</button></div>`, (k, n, t, s) => `<div class="hold">${sun[n]}<button class="go ${k}">${t}${s}</button></div>`)
    + row('b', 'B Surf magazine', (f, c) => `<button class="opt ${f ? (c ? 'is-both' : 'is-focus') : ''}" style="margin-left:0" aria-checked="${c}">Sunset</button>`, (k, n, t, s) => `<button class="go ${k}"><i>${t}</i>${s}</button>`)
    + row('c', 'C Record sleeve', (f, c) => `<button class="chip ${f ? (c ? 'is-both' : 'is-focus') : ''}" aria-checked="${c}">Sunset</button>`, (k, n, t, s) => `<button class="key ${k}">${t}${s}</button>`); }
if (location.hash === '#buttons') { stage.innerHTML = `<div id="sheet">${sheet()}</div>`; $('#bar')?.remove(); document.documentElement.style.setProperty('--bar', '0px'); size = () => { document.documentElement.style.fontSize = `${Math.min(innerWidth / 192, innerHeight / 108)}px`; }; size(); throw new Error('sheet only'); }
const [l, st, w] = location.hash.slice(1).split('/'); if ('abc'.includes(l) && l) look = l; if (st) step = st; ready = w === 'wait' ? .45 : 1; if (still && look !== 'a' && step === 'wave') chosen.Time = 'Midday';
size(); if (!st && !still) start(); else show(); document.fonts?.ready.then(() => place(false));
