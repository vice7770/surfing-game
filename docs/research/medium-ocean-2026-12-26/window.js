// For moments.mjs --script=: every test of the arm drawn once, off the clock, and how far its picture is from the whole light's. A test that changes nothing, or a program that does not run, shows here and not in the price.
const tests = [["today's Medium", 'row'], ['filter'], ['level'], ['mirror'], ['baked'], ['filter,baked'], ['all']], out = {};
await D.setBigWaveLight(true); D.setLightThrift('');
const look = () => { H.pixels(); H.pixels(); return H.pixels(); }, whole = look();
for (const [name, kind] of tests) {
  if (kind === 'row') await D.setBigWaveLight(false); else D.setLightThrift(name);
  const d = H.differ(whole, look()); out[name] = `off by more than 2 at ${(100 * d.over2 / d.points).toFixed(2)} %, most ${d.most}, mean ${d.mean}`;
  if (kind === 'row') await D.setBigWaveLight(true); else D.setLightThrift('');
}
out['whole again'] = H.differ(whole, look()).any;
out['programs that do not run'] = R.info.programs.filter((p) => p.diagnostics && !p.diagnostics.runnable).length;
return out;
