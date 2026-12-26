// The texts that bench.mjs times: the question whole and by its parts, today's and with cures.
import { readFileSync } from 'node:fs';
/** `pars`: the text as it was with the ten halvings; `built`: a builder's text with its own search. */
export function variants(pars, built) {
  const js = readFileSync(new URL('../quick-wall.js', import.meta.url), 'utf8'), cut = js.slice(js.indexOf('const QUICK'), js.indexOf('const gl_'));
  const { QUICK, RANKED, PUT, OWN, TODAY, LANES, PUTS, OWNS } = new Function(`${cut}; return { QUICK, RANKED, PUT, OWN, TODAY, LANES, PUTS, OWNS };`)();
  const quick = (t) => t.replace(TODAY, () => QUICK), ranked = (t) => t.replace(LANES, () => RANKED).replace(PUTS, () => PUT).replace(OWNS, () => OWN);
  const whole = (p, ask) => `#version 300 es\nprecision highp float;\nlayout( location = 0 ) in vec3 at;\n${p}\nvoid main() { float say = 0.0; ${ask} gl_Position = vec4( 2.0 + 1e-7 * say, 2.0, 0.0, 1.0 ); gl_PointSize = 1.0; }`;
  const none = 'say = at.x;', lanes = 'vec4 a[ 3 ], b[ 3 ]; ivec3 order; steepLanesAt( at.x, at.z, a, b, order ); say = a[ 0 ].x + a[ 1 ].y + a[ 2 ].z + a[ 0 ].w + b[ 0 ].x + b[ 1 ].y + b[ 2 ].z + float( order.x );';
  const near = 'if ( b[ 0 ].z + b[ 1 ].z + b[ 2 ].z > 0.0 )', own = `${lanes} ${near} say += steepOwnAt( a, b, order, at.z );`, all = `${lanes} ${near} { float z = steepOwnAt( a, b, order, at.z ); vec3 p = steepPut( a, b, order, z ); say += p.x + p.y + p.z + z; }`;
  return [
    { id: 'nothing asked', text: whole(pars, none) },
    { id: 'today: the lanes only', text: whole(pars, lanes) }, { id: 'today: lanes and search', text: whole(pars, own) }, { id: 'today: all', text: whole(pars, all) },
    { id: 'quick: all', text: whole(quick(pars), all) },
    { id: 'ranked: the lanes only', text: whole(ranked(pars), lanes) }, { id: 'ranked: lanes and search', text: whole(ranked(pars), own) }, { id: 'ranked: all', text: whole(ranked(pars), all) },
    { id: 'both: lanes and search', text: whole(ranked(quick(pars)), own) }, { id: 'both: all', text: whole(ranked(quick(pars)), all) },
    ...(built ? [{ id: 'built: lanes and search', text: whole(built, own) }, { id: 'built: all', text: whole(built, all) }, { id: 'built and ranked: all', text: whole(built.replace(LANES, () => RANKED).replace(PUTS, () => PUT).replace(OWNS, () => OWN), all) }] : []),
  ];
}
