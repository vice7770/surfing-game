// For long.mjs --page=...: from here on no piece of the live foam is drawn and no list of them is made (they still live and move). The most that a cheaper drawing of them could win.
const pieces = window.breaklineDiagnostics.mode.liveFoam?.pieces; if (!pieces) return 'no pieces';
pieces.mesh.layers.mask = 0; pieces.light = () => {}; return 'no pieces drawn';
