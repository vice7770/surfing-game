// Working numbers for the foam consult (advisor's own arithmetic; no game code run).
const g = 9.81;
// --- 1. A Canyon Big bore, by the game's own formulas (FoamField.boreDissipation, AerationField.addBore/update)
function bore(still, depth) { // m^4/s^3 per unit crest length (over rho)
  const headLoss = (depth - still) ** 3 / (4 * still * depth);
  const speed = Math.sqrt((g * depth * (still + depth)) / (2 * still));
  return { D: g * speed * still * headLoss, c: speed };
}
const share = 0.1, kappa = 0.3, wb = 0.25, peak = 0.2;
console.log('--- bore air (game formulas): still depth h1, bore height Hb, D (W/m per rho*1), steady air column A, void, quasi-steady foam');
for (const [h1, Hb] of [[1, 0.25], [1.5, 0.8], [2.5, 1.5], [3.0, 2.0], [3.5, 2.5]]) {
  const { D, c } = bore(h1, h1 + Hb);
  const reach = Math.min(kappa * Hb, h1 + Hb);
  // addBore per step: dA = share*D*dt*dx/(g*reach/2) / (dx*dz) -> rate per area with dz=1 m: share*D/(g*reach/2)
  const rate = share * D / (g * reach / 2);           // m/s of air per m2 (cell 1 m long across shore)
  const tau = reach / wb;                              // degassing e-fold
  const Asteady = Math.min(rate * tau, peak * reach);  // capped at peak void
  const flux = Asteady / tau;                          // surfacing air flux m/s
  const power = 1025 * D;                              // W per m crest, dissipated in one 1 m row if breaking strength 1
  console.log(`h1 ${h1} Hb ${Hb}: c ${c.toFixed(1)} m/s, D*rho ${(power/1000).toFixed(1)} kW/m, reach ${reach.toFixed(2)} m, tau ${tau.toFixed(1)} s, A ${(Asteady*100).toFixed(1)} cm (cap ${(peak*reach*100).toFixed(1)}), void ${(Asteady/reach).toFixed(2)}, flux ${(flux*100).toFixed(1)} cm/s`);
}
// --- 2. Reflectance against thickness: R(N)=0.55(1-exp(-0.2N)), N = delta/d_b
const R = (N) => 0.55 * (1 - Math.exp(-0.2 * N));
console.log('--- R against foam thickness (mm) for bubble diameter 0.5, 1, 3 mm');
for (const d of [0.5, 1, 3]) console.log(`d ${d} mm:`, [0.5, 1, 2, 5, 10, 20, 50, 100].map((t) => `${t}mm ${R(t / d).toFixed(2)}`).join('  '));
console.log('half of 0.55 at N =', (Math.log(2) / 0.2).toFixed(1), 'layers; 90 % at N =', (Math.log(10) / 0.2).toFixed(1));
// diffusion check: T = (1+ze)/(L/l* + 2 ze), l* = d(1.5+0.14/eps)
const ze = 2 / 3;
for (const eps of [0.3, 0.1]) { const ls = 1 * (1.5 + 0.14 / eps); console.log(`diffusion: eps ${eps}, l* ${ls.toFixed(1)} mm (d=1 mm):`, [2, 5, 10, 20, 50].map((L) => `${L}mm R ${(1 - (1 + ze) / (L / ls + 2 * ze)).toFixed(2)}`).join('  ')); }
// --- 3. Layer over water: R + T^2 U/(1-R U)
const over = (Rf, U) => Rf + (1 - Rf) ** 2 * U / (1 - Rf * U);
console.log('--- foam over water of reflectance U: [R_f -> total], contrast against bare water');
for (const U of [0.03, 0.08, 0.2, 0.45]) console.log(`U ${U}:`, [0.1, 0.18, 0.35, 0.5, 0.55].map((Rf) => `${Rf}->${over(Rf, U).toFixed(2)} (x${(over(Rf, U) / U).toFixed(1)})`).join('  '));
// --- 4. Bubble rise: clean small bubbles ~ Stokes-like (dirty): w = g d^2/(18 nu) capped ~0.25-0.35 m/s
const nu = 1.0e-6;
console.log('--- rise speed and time to rise 0.5 m (dirty-bubble Stokes, capped 0.3 m/s)');
for (const dmm of [0.1, 0.2, 0.5, 1, 2, 5]) { const d = dmm / 1000; const w = Math.min(0.3, g * d * d / (18 * nu)); console.log(`d ${dmm} mm: w ${(w * 100).toFixed(1)} cm/s, 0.5 m in ${(0.5 / w).toFixed(0)} s`); }
// --- 5. Pixel footprints at the G10 cameras (vertical FOV 50 deg assumed, 982 px tall)
const px = (dist) => 2 * dist * Math.tan(25 * Math.PI / 180) / 982;
console.log('--- pixel size (mm) at distance:', [1, 2, 5, 10, 20, 40].map((d) => `${d} m: ${(px(d) * 1000).toFixed(1)}`).join('  '));
// --- 6. Display check: foam against flat water with the water light (gain 4 -> 1, exposure 1.05 -> 1.6)
const flat = 0.459, foam = 0.444; // G10 sheet 2, midday paddler, foamAlbedo=on (display-linear)
for (const bodyShare of [0.6, 0.75, 0.9]) {
  const k = 1.6 / 1.05;
  const flat2 = flat * bodyShare / 4 * k + flat * (1 - bodyShare) * k;
  console.log(`body share ${bodyShare}: flat ${flat2.toFixed(3)}, foam ${(foam * k).toFixed(3)} (before the tone map's shoulder), ratio ${(foam * k / flat2).toFixed(2)}`);
}
