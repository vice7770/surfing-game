// The proposed foam-thickness law, integrated for one point passed by a bore (advisor's arithmetic, provisional constants).
// d(delta)/dt = keep * alpha(t) * w / phi  -  delta / tauBurst ;  alpha(t): the game's void fraction under the point.
const w = 0.25, peak = 0.2, kappa = 0.3;           // AerationField: rise speed, peak void, bore plume depth / bore height
const keep = 0.5, phi = 0.85, tauBurst = 3.0;      // provisional: share kept as foam, foam's air fraction, bursting e-fold
const dB = (age) => 0.7e-3 + 2.3e-3 * Math.exp(-age / 3); // provisional bubble diameter by age, m
const cap = 0.50, R = (N) => cap * (1 - Math.exp(-0.2 * N)); // the owner's cap as ceiling
const over = (Rf, U) => Rf + (1 - Rf) ** 2 * U / (1 - Rf * U);
console.log('bore height | feed (roller pass + degassing) | peak thickness | thickness, layers, R at 1, 3, 5, 10, 15 s after the peak');
for (const Hb of [0.25, 0.8, 1.5, 2.5]) {
  const reach = kappa * Hb, tau = reach / w;
  const pass = 2.9 * Hb / Math.sqrt(9.81 * (1.2 * Hb + Hb)); // roller length 2.9 H over the bore speed (rough)
  const alpha0 = Hb < 0.5 ? 0.12 : peak;
  let delta = 0, t = 0, peakDelta = 0, peakT = 0; const dt = 0.01; const out = [];
  const marks = [1, 3, 5, 10, 15];
  let age = 0;
  for (; t < 40; t += dt) {
    const alpha = t < pass ? alpha0 : alpha0 * Math.exp(-(t - pass) / tau);
    const feed = keep * alpha * w / phi;
    // foam-weighted age: new foam is age 0
    age = (age + dt) * delta / (delta + feed * dt + 1e-12);
    delta += (feed - delta / tauBurst) * dt;
    if (delta > peakDelta) { peakDelta = delta; peakT = t; }
    for (const m of marks) if (Math.abs(t - (peakT + m)) < dt / 2 && t > pass + tau) out.push(`${m}s: ${(delta * 100).toFixed(2)} cm, d ${(dB(age) * 1000).toFixed(1)} mm, N ${(delta / dB(age)).toFixed(1)}, R ${R(delta / dB(age)).toFixed(2)}`);
  }
  console.log(`Hb ${Hb} m | pass ${pass.toFixed(2)} s + tau ${tau.toFixed(1)} s | peak ${(peakDelta * 100).toFixed(1)} cm at ${peakT.toFixed(1)} s |`);
  // recompute marks cleanly after the loop (peak known)
  delta = 0; age = 0; const res = [];
  for (t = 0; t < 40; t += dt) {
    const alpha = t < pass ? alpha0 : alpha0 * Math.exp(-(t - pass) / tau);
    const feed = keep * alpha * w / phi;
    age = (age + dt) * delta / (delta + feed * dt + 1e-12);
    delta += (feed - delta / tauBurst) * dt;
    for (const m of marks) if (Math.abs(t - (peakT + m)) < dt / 2) res.push(`+${m}s ${(delta * 100).toFixed(2)} cm / ${(delta / dB(age)).toFixed(1)} layers / R ${R(delta / dB(age)).toFixed(2)}`);
  }
  console.log('   ', res.join('  |  '));
}
console.log('layer over water, R 0.5 cap: thick foam and one-layer film against water U');
for (const U of [0.05, 0.12, 0.2, 0.45]) console.log(`U ${U}: film(N=2) ${over(R(2), U).toFixed(2)}  mat(N=5) ${over(R(5), U).toFixed(2)}  thick(N=25) ${over(R(25), U).toFixed(2)}  -> thick/water x${(over(R(25), U) / U).toFixed(1)}, film/water x${(over(R(2), U) / U).toFixed(1)}`);
