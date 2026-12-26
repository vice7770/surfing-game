// `moments.mjs --script= --timed --shots=`: the question "which of the wall's water stands here?" (`steepOwnOf`, steepGlsl.ts) answered in 3 to 4 steps with the shape's own slope
// in place of ten halvings, put into every program of the running game that asks it. Tells what a foam step costs either way and how far the two pictures are apart. Dev only.
const QUICK = `float steepOwnOf( vec4 a, vec4 b, float z ) {
  float L = a.y, H = a.w - b.x, d = b.y, g = b.z, ahead = z - a.x;
  if ( ! steepReaches( a, b, ahead ) || H <= 0.05 ) return z;
  if ( ahead <= d ) {
    float u = min( 0.0, ahead - d );
    for ( int i = 0; i < 3; i ++ ) { float t = clamp( 1.0 + u / 10.0, 0.0, 1.0 ); u -= ( u + d * t * t * ( 3.0 - 2.0 * t ) - ahead ) / ( 1.0 + 0.6 * d * t * ( 1.0 - t ) ); }
    return a.x + clamp( u, -10.0, 0.0 );
  }
  float angle = mix( steepTop.x, steepTop.y, clamp( ( H - 1.2 ) / 0.6, 0.0, 1.0 ) ), sine = sin( angle ), rise = 1.0 - cos( angle ), highest = sine / rise;
  float reach = pow( H * highest, g ) * pow( L, 1.0 - g ), end = d + reach;
  if ( ahead >= end ) {
    float D = end - L, u = max( L, ahead );
    for ( int i = 0; i < 3; i ++ ) { float t = clamp( ( u - L ) / 12.0, 0.0, 1.0 ); u -= ( u + D * ( 1.0 - t * t * ( 3.0 - 2.0 * t ) ) - ahead ) / max( 0.05, 1.0 - 0.5 * D * t * ( 1.0 - t ) ); }
    return a.x + clamp( u, L, L + 12.0 );
  }
  float want = ahead - d, k = a.z / ( L - a.z ), r1 = 0.08 / rise, r2 = 0.92 / rise, high = min( want / H, 0.999 * highest );
  float p = high <= sqrt( 0.08 * ( 2.0 * r1 - 0.08 ) ) ? r1 - sqrt( max( 0.0, r1 * r1 - high * high ) ) : 1.0 - r2 + sqrt( max( 0.0, r2 * r2 - ( highest - high ) * ( highest - high ) ) );
  float s = 0.5 - sin( asin( clamp( 1.0 - 2.0 * p, -1.0, 1.0 ) ) / 3.0 );
  float u = clamp( mix( L * want / reach, L * k * s / ( 1.0 - s + k * s ), g ), 0.001 * L, 0.999 * L ), lo = 0.0, hi = L;
  for ( int i = 0; i < 4; i ++ ) {
    float m = u + k * ( L - u ), dp;
    s = u / m; p = s * s * ( 3.0 - 2.0 * s ); dp = 6.0 * s * ( 1.0 - s ) * k * L / ( m * m );
    float q = max( 0.0, 1.0 - p ), w, T, dT;
    if ( p <= 0.08 ) { T = w = sqrt( max( 1e-12, p * ( 2.0 * r1 - p ) ) ); dT = ( r1 - p ) / w; }
    else { w = sqrt( max( 1e-12, q * ( 2.0 * r2 - q ) ) ); T = highest - w; dT = ( r2 - q ) / w; }
    float at = pow( H * T, g ) * pow( u, 1.0 - g ), f = at - want, next = u - f / max( 1e-3, at * ( g * dT * dp / T + ( 1.0 - g ) / u ) );
    if ( f < 0.0 ) lo = u; else hi = u;
    u = next >= lo && next <= hi ? next : 0.5 * ( lo + hi );
  }
  return a.x + u;
}`;
const TODAY = /float steepOwnOf\( vec4 a, vec4 b, float z \) \{[\s\S]*?\n\}/;
const gl_ = R.getContext();
if (!H.useQuick) {
  H.quick = false; H.quickPrograms = 0; const known = new WeakMap(), was = R.render, source = gl_.shaderSource.bind(gl_);
  const touch = (x) => { let s = known.get(x); if (!s) { const key = x.customProgramCacheKey; x.customProgramCacheKey = function () { return key.call(this) + (H.quick ? '#quick' : ''); }; s = { on: false }; known.set(x, s); } if (s.on !== H.quick) { s.on = H.quick; x.needsUpdate = true; } };
  gl_.shaderSource = (shader, text) => { if (H.quick && TODAY.test(text)) { H.quickPrograms += 1; text = text.replace(TODAY, () => QUICK); } source(shader, text); };
  R.render = (scene, camera) => { scene.traverse?.((o) => { for (const x of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) touch(x); }); return was(scene, camera); };
  H.useQuick = () => { H.quick = true; return () => { H.quick = false; }; };
}
const before = H.pixels(), again = H.pixels(), today = H.shot(); let undo = H.useQuick(); const after = H.pixels(), quick = H.shot(); undo();
const out = { programs: H.quickPrograms, 'two pictures without a change': JSON.stringify(H.differ(before, again)), 'with the quick search': JSON.stringify(H.differ(before, after)), 'today.png': today, 'quick.png': quick };
const live = D.mode.liveFoam;
if (live) {
  const m = live.motion, px = new Uint8Array(4), done = () => { R.setRenderTarget(null); gl_.readPixels(0, 0, 1, 1, gl_.RGBA, gl_.UNSIGNED_BYTE, px); };
  const eye = { x: m.eye.x, y: m.eye.y, z: m.eye.z, w: m.eye.w }; let clock = live.time;
  const steps = (n, fresh) => { for (let i = 0; i < n; i += 1) { clock += 1 / 60; m.step(R, clock, live.thrown, 0, eye, { fresh, lag: 0 }); } };
  const timed = (n, fresh) => { steps(2, fresh); done(); const from = performance.now(); steps(n, fresh); done(); return (performance.now() - from) / n; };
  const middle = (v) => [...v].sort((a, b) => a - b)[v.length >> 1], reads = { today: [[], []], quick: [[], []] };
  for (const way of ['today', 'quick']) { const back = way === 'quick' ? H.useQuick() : undefined; timed(1, 1 / 60); timed(1, 'same'); back?.(); }
  for (let round = 0; round < 6; round += 1) for (const way of round % 2 ? ['today', 'quick'] : ['quick', 'today']) { const back = way === 'quick' ? H.useQuick() : undefined; reads[way][0].push(timed(12, 1 / 60)); reads[way][1].push(timed(12, 'same')); back?.(); }
  for (const way of ['today', 'quick']) out[`a foam step, ${way}`] = `${middle(reads[way][0]).toFixed(2)} ms with new water, ${middle(reads[way][1]).toFixed(2)} with the same`;
  out.programs = H.quickPrograms;
}
return out;
