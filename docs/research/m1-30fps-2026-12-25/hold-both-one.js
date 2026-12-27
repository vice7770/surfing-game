// For long.mjs --page=...: no picture is sent while the card has one unfinished, or while no new step of the sea has come since the last one (`pictureHold=both` with one and not two).
// At most four frames of the display in a row are left out, and the next one is tried a display's frame later (`LockedFrameCap.held`), so a held picture comes 17 ms late and not 33.
const h = window.breaklinePictureHold; if (!h) return 'no picture hold in this ride';
const gl = window.breaklineDiagnostics.renderer.getContext(), was = `${h.rule}, unfinished ${h.unfinished}`;
let row = 0; const why = window.__holdWhy = { step: 0, busy: 0, both: 0, drawn: 0 };
h.hold = function (seaTime, outstanding, needed) {
  this.look();
  const noStep = outstanding > 0 && seaTime === this.drawnSea, busy = this.fences.length >= 1, held = !needed && row < 4 && (noStep || busy);
  if (held) { row += 1; this.leftOut += 1; why[noStep && busy ? 'both' : noStep ? 'step' : 'busy'] += 1; } else { row = 0; why.drawn += 1; }
  this.lastHeld = held; return held;
};
h.drawn = function (seaTime) { this.drawnSea = seaTime; this.lastHeld = false; const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (fence) this.fences.push(fence); gl.flush(); };
return `was: ${was}; now one unfinished picture at most, and a new step of the sea for each`;
