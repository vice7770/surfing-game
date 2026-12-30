// For long-watch.mjs --stand --page=toggle-ride.js, on a bench build whose page has `benchRiderLight(on)`: the light on the surfer goes on and off inside one ride, in blocks of 3 s in the order
// on, off, off, on, so both sides see the same sea, the same surfer and the same heat. Each block's beginning stands in window.__led: [page clock, on 1 or off 0]. Read with toggle-price.mjs.
const wait = (ms) => new Promise((done) => setTimeout(done, ms)), led = (window.__led = []), ORDER = [1, 0, 0, 1], BLOCK = window.__blockMs ?? 3000;
// Both in turns before the count, until the page has made no new program for eight switches (a program made in the count is a stop of half a second), 60 s at most.
const made = () => window.breaklineDiagnostics.renderer.info.programs.length, from = performance.now(); let same = 0, had = 0, on = 0;
while (same < 8 && performance.now() - from < 60000) { window.benchRiderLight(on === 1); on = 1 - on; await wait(1500); const now = made(); same = now === had ? same + 1 : 0; had = now; }
let n = 0; const turn = () => { const on = ORDER[n % ORDER.length]; n += 1; window.benchRiderLight(on === 1); led.push([Math.round(performance.now()), on]); };
turn(); setInterval(turn, BLOCK);
return { block: BLOCK, programs: had, warm: Math.round((performance.now() - from) / 1000) };
