// For moments.mjs --script=... --timed --rounds=0 --shots=<folder>: what a held picture costs, and how it changes, when the list of the live foam's pieces (`foamStand.ts`) leaves out
// those that lie behind foam. For each piece the loose foam between it and the eye is added up along the first metre of the way, m, from the pile's own cells (as `foamShade.ts` does toward
// the sun); behind more than so much it isn't drawn. Beside it: a third of the pieces taken by chance (what fewer pieces can save at most, the picture is wrong), and none at all.
const pieces = D.mode.liveFoam?.pieces, stand = pieces?.pile.stand; if (!stand) return { none: true };
const gl = R.getContext(), [bits] = stand.passes[0], [last] = stand.passes[3], body = bits.scene.children[0], own = body.material;
const eyeAt = { value: H.camera.position.clone() }, hiddenFrom = { value: 1e9 }, chance = { value: 0 };
H.camera.updateMatrixWorld(); eyeAt.value.setFromMatrixPosition(H.camera.matrixWorld);
const full = last.material.fragmentShader, pars = full.slice(0, full.indexOf('layout( location = 0 ) out vec4 foam;'));
const mine = own.fragmentShader.slice(own.fragmentShader.indexOf('uniform sampler2D foamMove;'));
const hides = `
uniform vec3 eyeAt; uniform float hiddenFrom; uniform int byChance;
float fpFill( vec3 at ) {
  float up = at.y - waterHeightAt( at.xz ), layers = up / max( 1e-3, foamLayerAt( at.xz ) );
  if ( layers < 0.0 || layers > 4.0 ) return 0.0;
  return min( 1.0, dot( fpPileAt( at.xz ), max( vec4( 0.0 ), 1.0 - abs( clamp( layers - 0.5, 0.0, 3.0 ) - vec4( 0.0, 1.0, 2.0, 3.0 ) ) ) ) / max( 1e-3, foamLayerAt( at.xz ) ) );
}
float fpBefore( vec3 at, float radius ) {
  vec3 way = normalize( eyeAt - at ); at += radius * way;
  return 0.1 * fpFill( at + 0.05 * way ) + 0.15 * fpFill( at + 0.175 * way ) + 0.25 * fpFill( at + 0.375 * way ) + 0.5 * fpFill( at + 0.75 * way );
}
`;
const test = 'drawn |= 1 << k;';
if (!mine.includes(test) || !pars.includes('fpPileAt')) return { failed: 'the list is written otherwise than this script expects' };
const trial = own.clone(); trial.uniforms = { ...last.uniforms, ...bits.uniforms, eyeAt, hiddenFrom, byChance: chance };
trial.fragmentShader = pars + hides + mine.replace('uniform mat4 eyeView;', 'uniform mat4 eyeView;').replace(test, `if ( byChance > 0 && ( slot.x * 7 + slot.y * 13 ) % byChance != 0 ) continue;\n    if ( hiddenFrom < 1e8 && fpBefore( place.xyz, 0.5 * fpRadius( place, texelFetch( foamMove, slot, 0 ), eyeView * vec4( place.xyz, 1.0 ), eyeProjection, whole, lived ) ) > hiddenFrom ) continue;\n    ${test}`);
trial.needsUpdate = true;
const drawn = () => { const { ring } = stand.targets, v = new Float32Array(4); R.readRenderTargetPixels(ring, ring.width - 1, 0, 1, 1, v); return v[0]; };
const middle = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
const ways = [['today', () => { body.material = own; }], ['the trial, nothing left out', () => { body.material = trial; hiddenFrom.value = 1e9; chance.value = 0; }], ['a third by chance', () => { body.material = trial; hiddenFrom.value = 1e9; chance.value = 3; }],
  ...[0.15, 0.25, 0.35, 0.5].map((m) => [`behind ${m} m of foam`, () => { body.material = trial; hiddenFrom.value = m; chance.value = 0; }]), ['no pieces', () => { body.material = own; pieces.mesh.layers.mask = 0; }]];
const reads = new Map(ways.map(([name]) => [name, []])), out = {}, mask = pieces.mesh.layers.mask;
const back = () => { body.material = own; pieces.mesh.layers.mask = mask; hiddenFrom.value = 1e9; chance.value = 0; };
try {
  const whole = H.pixels();
  for (const [name, set] of ways) {
    back(); set(); const px = H.pixels(), n = drawn(), d = H.differ(whole, px); out[name] = { drawn: n, differ: `${d.any} points, by more than 8: ${d.over8}, most ${d.most}` };
    if (options.shots && (name === 'today' || name.startsWith('behind'))) out[`${name.replace(/\W+/g, '-')}.png`] = H.shot();
  }
  const err = gl.getError(); if (err) out.error = err;
  for (let round = 0; round < 4; round += 1) for (const [name, set] of ways) { back(); set(); H.time(1); reads.get(name).push(H.time(6)[0]); }
} finally { back(); H.time(1); }
const first = middle(reads.get('today'));
for (const [name] of ways) out[name] = `${middle(reads.get(name)).toFixed(2)} ms, saves ${(first - middle(reads.get(name))).toFixed(2)}; ${out[name].drawn} pieces; differs: ${out[name].differ}`;
return out;
