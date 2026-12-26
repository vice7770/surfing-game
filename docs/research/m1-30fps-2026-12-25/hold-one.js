// For long.mjs --page=...: the page sends no picture while the card has one unfinished (today: two may wait, and never two frames in a row are left out).
// Everything else of the frame goes on, so the sea is still asked for its steps. At most five frames in a row are left out.
const h = window.breaklinePictureHold; if (!h) return 'no picture hold in this ride';
const gl = window.breaklineDiagnostics.renderer.getContext(), was = `${h.rule}, unfinished ${h.unfinished}`;
let row = 0; const rows = window.__holdRows = [];
h.hold = function (seaTime, outstanding, needed) { this.look(); const busy = !needed && this.fences.length >= 1 && row < 5; if (busy) { row += 1; this.leftOut += 1; } else { rows.push(row); row = 0; } this.lastHeld = busy; return busy; };
h.drawn = function (seaTime) { this.drawnSea = seaTime; this.lastHeld = false; const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (fence) this.fences.push(fence); gl.flush(); };
return `was: ${was}; now one unfinished picture at most`;
