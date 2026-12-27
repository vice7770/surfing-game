// For long.mjs --page=...: from here on only every third piece of the live foam is drawn, taken by chance. The picture is wrong; the ride shows what a cheaper foam would be worth.
const bits = window.breaklineDiagnostics.mode.liveFoam?.pieces.pile.stand?.passes[0][0]; if (!bits) return 'no list of pieces';
const was = 'drawn |= 1 << k;', M = bits.material; if (!M.fragmentShader.includes(was)) return 'the list is written otherwise';
M.fragmentShader = M.fragmentShader.replace(was, `if ( ( slot.x * 7 + slot.y * 13 ) % 3 != 0 ) continue;\n    ${was}`); M.needsUpdate = true; return 'every third piece';
