// For moments.mjs --script=... --timed --rounds=0 --shots=<folder>: what "Sea detail: Rich" costs one picture, in a held moment of one and the same sea.
// It changes the row itself in the pause's settings, as a player does. The sea keeps its waves (the row says "next wave"), so only the look differs.
const wait = (ms) => new Promise((done) => setTimeout(done, ms)), says = (e) => e.textContent.trim().toLowerCase();
const button = (text, root = document) => [...root.querySelectorAll('button')].find((b) => says(b) === text.toLowerCase());
const middle = (v) => [...v].sort((a, b) => a - b)[v.length >> 1], out = {};
document.querySelector('.hud-pause')?.click(); await wait(300);
button('settings')?.click(); await wait(300);
[...document.querySelectorAll('.settings-tab')].find((b) => says(b).startsWith('graphics'))?.click(); await wait(300);
const row = () => [...document.querySelectorAll('.setting-row')].find((r) => says(r.querySelector('.setting-label') ?? r).startsWith('sea detail'));
if (!row()) return { 'no row': [...document.querySelectorAll('.setting-row .setting-label')].map(says).join(' | ') || document.querySelector('#app')?.dataset.screen };
const set = async (text) => { button(text, row()).click(); await wait(150); for (let i = 0; i < 4; i += 1) { D.renderView(H.camera); await wait(200); } };
const reads = { Standard: [], Rich: [] };
for (let round = 0; round < 4; round += 1) for (const text of round % 2 ? ['Rich', 'Standard'] : ['Standard', 'Rich']) {
  await set(text);
  if (!round) out[`${text}.jpg`] = H.shot(H.camera, .92);
  reads[text].push(H.time(8));
}
for (const [text, all] of Object.entries(reads)) out[text] = `${middle(all.map((r) => r[0])).toFixed(2)} ms a picture (page ${middle(all.map((r) => r[1])).toFixed(2)}); all ${all.map((r) => r[0].toFixed(1)).join(' ')}`;
out.programs = R.info.programs.length;
document.querySelector('.icon-back')?.click(); await wait(200); button('resume')?.click(); await wait(200);
return out;
