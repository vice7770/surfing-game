// For moments.mjs --script=... --rounds=0 [--timed --shots=<folder>]: how the picture changes when a live foam piece takes the water round it as a plane (its middle's height, which the list knows already,
// and a slope) in place of asking the water at each of its four corners. The plane is worked out here at each corner from five questions, so the times of these rows mean nothing; the pictures count.
const pieces = D.mode.liveFoam?.pieces; if (!pieces) return { none: true };
const M = pieces.mesh.material, before = M.onBeforeCompile, key = M.customProgramCacheKey;
let edit = (t) => t, name_ = '';
M.onBeforeCompile = function (shader, renderer) { before.call(this, shader, renderer); shader.vertexShader = edit(shader.vertexShader); };
M.customProgramCacheKey = () => key.call(M) + name_;
const ASK = 'float sea = waterHeightAt( at );', swap = (text, from, to) => { if (!text.includes(from)) throw new Error(`not in the program: ${from}`); return text.replace(from, () => to); };
const plane = (reach, most) => (t) => swap(t, ASK, `vec2 fpE = vec2( ${reach}, 0.0 );
    vec2 fpSlope = vec2( waterHeightAt( fpPlace.xz + fpE.xy ) - waterHeightAt( fpPlace.xz - fpE.xy ), waterHeightAt( fpPlace.xz + fpE.yx ) - waterHeightAt( fpPlace.xz - fpE.yx ) ) / ( 2.0 * fpE.x );
    float sea = foam.w + dot( clamp( fpSlope, ${(-most).toFixed(1)}, ${most.toFixed(1)} ), at - fpPlace.xz );`);
const ways = {
  today: (t) => t,
  'level, the middle\'s height': (t) => swap(t, ASK, 'float sea = foam.w;'),
  'plane, slope over 10 cm': plane('0.05', 8),
  'plane, slope over 20 cm': plane('0.1', 8),
  'plane, slope over 40 cm': plane('0.2', 8),
  'plane over 20 cm, at most 3 steep': plane('0.1', 3),
  'plane over 20 cm, at most 1.5 steep': plane('0.1', 1.5),
};
const out = {}, set = (name) => { edit = ways[name]; name_ = name === 'today' ? '' : `#${name}`; M.needsUpdate = true; };
const say = (d) => `${d.any} points differ, ${d.over2} by more than 2, ${d.over8} by more than 8, most ${d.most}`;
try {
  set('today'); H.pixels(); const whole = H.pixels(); if (options.shots) out['today.png'] = H.shot(); out['today again'] = say(H.differ(whole, H.pixels()));
  for (const name of Object.keys(ways).slice(1)) { try { set(name); H.pixels(); out[name] = say(H.differ(whole, H.pixels())); if (options.shots) out[`${name.replace(/[^a-z0-9]+/g, '-')}.png`] = H.shot(); } catch (error) { out[name] = String(error); } }
} finally { set('today'); M.onBeforeCompile = before; M.customProgramCacheKey = key; M.needsUpdate = true; H.time(1); }
const bad = R.info.programs.filter((p) => p.diagnostics && !p.diagnostics.runnable).length; if (bad) out.broken = `${bad} programs do not run`;
return out;
