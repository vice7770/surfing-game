// For moments.mjs --script= with --rounds=0 --shots=<folder>, on an arm with `steadyMedium=on`: one held moment drawn as Medium is today and with the savings that change the picture a little,
// and what stands between the two. `window.waterSteady` is the game's own dev switch; the picture's smoothing (2 samples a point for 4) goes with it.
const wait = (ms) => new Promise((done) => setTimeout(done, ms)), out = {};
const settle = async () => { D.water.update?.(); for (let i = 0; i < 3; i += 1) { D.renderView(H.camera); await wait(80); } };
if (!window.waterSteady) return { error: 'no window.waterSteady in this build' };
const pictures = {};
for (const [name, on] of [['1-with-savings', true], ['2-today', false], ['3-with-savings-again', true]]) {
  window.waterSteady(on); await settle();
  H.pixels(); pictures[name] = H.pixels(); if (options.shots) out[`${name}.png`] = H.shot();
}
const say = (d) => `off by more than 2 at ${(100 * d.over2 / d.points).toFixed(2)} % of the points, by more than 8 at ${d.over8 === undefined ? '?' : (100 * d.over8 / d.points).toFixed(2)} %, mean ${d.mean}, most ${d.most}`;
out['today against the savings'] = say(H.differ(pictures['2-today'], pictures['1-with-savings']));
out['the savings against themselves, thrown off and on'] = say(H.differ(pictures['1-with-savings'], pictures['3-with-savings-again']));
const gl = R.getContext(); out['programs that do not run'] = R.info.programs.filter((p) => !gl.getProgramParameter(p.program, gl.LINK_STATUS)).length;
return out;
