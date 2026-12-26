/**
 * One step of the live foam for a picture at 30 a second (`?foamPace=picture`), in place of two of 1/60 s. What is dear is worked out once: the counting,
 * and for each piece its water, its front, its lumps, humps and eddies, where it is half way through the step. What is stiff, its weight, the
 * water's lift and grip, the push and hold of the foam round it, the bodies and the sand, still acts twice, each time where the piece then is.
 *
 * These are today's programs with some lines changed, each of which must stand in them exactly once: today's own texts stay as they are.
 */
function change(program: string, changes: readonly (readonly [from: string, to: string])[]): string {
  for (const [from, to] of changes) {
    if (program.split(from).length !== 2) throw new Error(`The foam's long step needs this once in today's program: ${from.trim()}`);
    program = program.replace(from, () => to);
  }
  return program;
}

const LOOP = '  vec3 force = vec3( 0.0, - 9.81, 0.0 );\n';
const AFTER = '  // What comes to the light breaks up into small ones; the births fill up what is lost.\n';

/** The program that moves the pieces. In it `step_` is half of the step. `levels`: the sizes of cell in the pile. `steep`: with the Canyon's steep wall, whose own changes come on top (`foamSteep.ts`). */
export function longMotion(program: string, levels: number, steep: boolean): string {
  const [before, rest] = program.split(LOOP), [inside, after] = (rest ?? '').split(AFTER);
  if (after === undefined) throw new Error('The foam\'s long step does not find the forces in today\'s program');
  const whole = (part: string) => part.replace(/(?<!uniform float )\bstep_\b/g, '( 2.0 * step_ )');
  const first = change(whole(before), [
    ['  vec3 v = move.xyz;\n', `  vec3 v = move.xyz;
  // A piece that lives looks for all that is dear where it will be half way.
  vec3 stood = place.xyz;
  if ( lives ) place.xz += step_ * v.xz;
`],
    // How high it stands over the water now, half a step earlier than that.
    ['over = place.y - floats;\n', 'over = place.y - floats + ( lives ? step_ * ( water.y + dot( slope, v.xz ) ) : 0.0 );\n'],
    // Two short steps make up less than one long one: after the first there is less left to make up.
    ['  float chance = lacks / fillTime * ( 2.0 * step_ )', '  float chance = lacks / fillTime * ( 2.0 * step_ ) * ( 1.0 - 0.5 * step_ / fillTime )'],
  ]);
  const twice = change(inside.replaceAll('foamInFront( place.xz ', 'foamInFront( spot '), [
    ['  vec3 whirl = vec3( 0.0 );\n', ''],
    ['  if ( full > 0.0 && drives > 0.01', '  if ( part == 0 && full > 0.0 && drives > 0.01'],
  ]);
  const last = change(after, [
    ['( 1.0 - exp( - step_ / breaks ) )', '( 1.0 - exp( - 2.0 * step_ / breaks ) )'],
    // How high it will stand over the water of the next step half way through it: there it is counted.
    ['  nextOver = nextPlace.y - floats - step_ * ( water.y + dot( slope, v.xz ) );\n', '  nextOver = nextPlace.y + step_ * v.y - floats - 2.0 * step_ * water.y - dot( slope, nextPlace.xz + step_ * v.xz - spot );\n'],
  ]);
  return `${first}  vec2 spot = place.xz;
  place.xyz = stood;
  vec3 whirl = vec3( 0.0 );
  for ( int part = 0; part < 2; part ++ ) {
  if ( part > 0 ) {
    // The second half begins where the first has left it: its height over the water and what lies there; the rest as it was found.
    place.xyz = nextPlace.xyz;
    over = place.y - floats - dot( slope, place.xz - spot );
    sunk = clamp( ( radius - over${steep ? ' * mix( 1.0, up.y, onWall )' : ''} ) / ( 2.0 * radius ), 0.0, 1.0 );
    rows = push = vec4( 0.0 );
    if ( map.w > 1e-3 ) under = foamPileUnder( pile, foamLayerOf( map ), over );
    if ( kind < 2.5 && level < ${levels} ) {
      float row = foamRow( over / foamLayerOf( map ) );
      vec2 there = cell + ( place.xz - spot ) / foamPileFrom[ level ].z;
      if ( row < 8.0 ) {
        rows = foamRowsRead( foamRows, level, there, row );
        push = foamRowsRead( foamPush, level, there, row );
      }
    }
    full = rows.w;
    mean = full > 0.001 ? rows.xyz / full : v;
  }
${LOOP}${twice}  }
${AFTER}${last}`;
}

/** The program that counts the pieces: each where it will be after `foamHalf` seconds, half a step. */
export const longCount = (program: string): string => change(program, [
  ['uniform sampler2D foamOver;\n', 'uniform sampler2D foamOver;\nuniform float foamHalf;\n'],
  ['  vec4 place = texelFetch( foamPlace, at, 0 );\n', '  vec4 place = texelFetch( foamPlace, at, 0 );\n  place.xyz += foamHalf * texelFetch( foamMove, at, 0 ).xyz;\n'],
]);

/** Seconds in which the air stops a piece of each kind, as the motion says (`airTime`). */
const AIR = [1, 0.7, 0.5, 0.8, 0.08, 0.8];
/** Thrown foam born half way through a step, `half` s after its begin: put where it comes from, so that the first half brings it to its place with the speed it is thrown with. */
export function bornHalfWay(rows: Float32Array, from: number, to: number, stride: number, half: number): void {
  for (let n = from; n < to; n += 1) {
    const o = n * stride, slows = 1 + half / (AIR[Math.floor(rows[o + 7])] ?? 1);
    for (let c = 0; c < 3; c += 1) { rows[o + c] -= rows[o + 4 + c] * half; rows[o + 4 + c] *= slows; }
    rows[o + 5] += 9.81 * half;
  }
}
