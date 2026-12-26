// For long.mjs --page=...: nothing on the screen blurs what lies behind it. With such a blur over the canvas Chrome can't show the game's picture directly: it
// mixes the page itself, and its graphics process stands still until the card has finished the picture (swap/README of this folder: RIDING-VIEW.md, "The labels' blur").
const blurred = [...document.querySelectorAll('*')].filter((e) => { const s = getComputedStyle(e); return s.backdropFilter !== 'none' && e.getClientRects().length > 0 && s.visibility !== 'hidden'; }).map((e) => e.className || e.tagName);
const style = document.createElement('style'); style.textContent = '* { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }'; document.head.append(style);
return `blurred until now: ${JSON.stringify(blurred)}`;
