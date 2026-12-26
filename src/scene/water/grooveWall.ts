/**
 * `?grooveWall=broken`: the board's groove (`boardGrooveGlsl.ts`) for a camera that stands low over the water. From there the near edge hides the
 * bottom and only the wall behind it is seen: steep, turned toward the camera so that it mirrors little sky, in shade, without a ripple and
 * between two exact edges. Over 8 to 10 m that was a dark rope on the water. Each of these alone kept the rope, so they go together: the older the
 * cut, the more its wall is lit as the water beside it and has its ripples, the more its edges wander, and the lower it stands. From the ride's
 * front view and the one behind the board (over `high`) nothing changes. Drawn only; off, no program has a line of it.
 */
export const GROOVE_WALL = {
  /** How high the camera stands over the groove, degrees: broken in full up to the first, not at all from the second. The film's camera 4, the ride's side view 7, its front view 18, behind 33. */
  high: [9, 14] as const,
  /** The age over which the wall takes the light and the ripples of the water beside it, s: begun at the tail, or a clear tube lay behind the board. */
  light: [-0.1, 0.12] as const,
  /** How much of the wall's slope the light still sees then. */
  slope: 0.15,
  /** The edges wander by up to so much, m, from none at the tail to all at the second age, s; `pace` turns the age into a way: 0.3 to 1.6 m a wave at 10 m/s. */
  wander: 0.2,
  wanders: [0, 0.12] as const,
  pace: 8,
  /** What is left of the depth and of the water at the edges, reached over these ages, s. */
  left: 0.3,
  sinks: [0, 0.3] as const,
} as const;

const f = (value: number): string => (Number.isInteger(value) ? value.toFixed(1) : String(value));

/** `x`: how low the camera about to draw stands, 0 to 1. `y`: the picture's time as a way (`pace`), whole turns left out: a place keeps its wave as it ages. */
export const grooveWallUniforms = { grooveWall: { value: { x: 0, y: 0 } } };

/** For the camera about to draw: `up` m over the groove and `away` m beside it. */
export function grooveWallSeen(up: number, away: number): void {
  const [from, to] = GROOVE_WALL.high, high = Math.atan2(up, away) * (180 / Math.PI), t = Math.min(1, Math.max(0, (to - high) / (to - from)));
  grooveWallUniforms.grooveWall.value.x = t * t * (3 - 2 * t);
}

/** The picture's moment, s. */
export function grooveWallAt(time: number): void {
  grooveWallUniforms.grooveWall.value.y = (time * GROOVE_WALL.pace) % (2 * Math.PI);
}

function put(program: string, line: string, instead: string): string {
  if (program.split(line).length !== 2) throw new Error(`The groove's broken wall needs this line once: ${line}`);
  return program.replace(line, () => instead);
}

/** The groove's functions, for the water's own points and pixels. */
export function withBrokenGroove(pars: string): string {
  const piece = '    vec4 nb = grooveSlices[ 3 * i - 2 ];', height = 'mix( grooveHard[ i ], grooveHard[ i - 1 ], u ), here )';
  let p = put(pars, 'float grooveAt( vec2 xz, ivec2 near, out vec4 trim ) {', `uniform vec2 grooveWall;
/** The age at this place, s. */
float grooveAge = 0.0;
float grooveAt( vec2 xz, ivec2 near, out vec4 trim ) {`);
  p = put(p, piece, `    float aged = mix( grooveSlices[ 3 * i + 2 ].w, grooveSlices[ 3 * i - 1 ].w, u );
    grooveAge = max( grooveAge, aged );
    if ( grooveWall.x > 0.0 ) {
      float w = grooveWall.y - ${f(GROOVE_WALL.pace)} * aged;
      float side = clamp( 6.0 * left, -1.0, 1.0 );
      left += ${f(GROOVE_WALL.wander)} * grooveWall.x * smoothstep( ${GROOVE_WALL.wanders.map(f).join(', ')}, aged ) * ( 0.5 * sin( 5.0 * w + 2.0 * side ) + 0.3 * sin( 12.0 * w + 1.3 * side ) + 0.2 * sin( 23.0 * w + side ) );
    }
${piece}`);
  return put(p, height, `${height} * ( 1.0 - ${f(1 - GROOVE_WALL.left)} * grooveWall.x * smoothstep( ${GROOVE_WALL.sinks.map(f).join(', ')}, aged ) )`);
}

/** The pixels' own lines: the slope the light sees, the shade, the ripples. */
export function withBrokenLight(fragment: string): string {
  let p = put(fragment, '  grooveTurn = trim.w;\n', `  grooveTurn = trim.w;\n  grooveBroken = grooveWall.x * smoothstep( ${GROOVE_WALL.light.map(f).join(', ')}, grooveAge );\n`);
  p = put(p, '  float foam = vGrooveKept * trim.z;\n', `  groove.yz *= 1.0 - ${f(1 - GROOVE_WALL.slope)} * grooveBroken;\n  float foam = vGrooveKept * trim.z;\n`);
  p = put(p, 'waterSlope = mix( waterSlope, grooveCut, ', 'waterSlope = mix( waterSlope, grooveCut, ( 1.0 - grooveBroken ) * ');
  p = put(p, 'float grooveShade = 1.0 - ', 'float grooveShade = 1.0 - ( 1.0 - grooveBroken ) * ');
  return put(p, 'float grooveTurn = 0.0;\n', 'float grooveTurn = 0.0;\nfloat grooveBroken = 0.0;\n');
}
