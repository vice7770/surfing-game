/**
 * `?grooveTrail=melts`: the smooth water behind the board melts into the water beside it. The groove closes in the middle first, and for half a second more
 * a hollow lies along each of its edges (`GROOVE.sides`). In a hard turn the light saw their walls as steep as they are, without a ripple and, in the sun,
 * without a glint: two dark straight bars on a glittering face, a bright tube where they mirrored the sky. They ended in points, because the smoothing goes
 * by how steep a wall is (`GROOVE_LOOK.calm`), and as a mark fades less and less of it is steep.
 * Now the look goes by the age of the cut: the older it is, the more its walls are lit as the water beside them, and the ripples come back, sooner in one
 * place than in the next and from the edges inward. Depth, place, foam and the white along the edge are the groove's own. Drawn only; off, no program has a line of it.
 */
export const GROOVE_TRAIL = {
  /**
   * The ages over which a hard turn's look goes over into the soft one, s. In clip 53 the dark hollow still lies there 0.25 s after the board; by the
   * calculation the groove is open for 0.3 s and at most 0.5 s half filled (`docs/research/board-splash-2026-12-23/DESIGN.md`, section 1).
   */
  walls: [0.05, 0.3] as const,
  /** The ages over which the ripples come back, s. By eye: no clip shows how long the smooth water lasts. Beside them the foam lies dense for 0.4 to 1 s. */
  ripples: [0.2, 0.55] as const,
  /** A place is younger or older than its age by up to so much, s, or both would end along a straight line; `pace` turns the age into a way: 0.3 to 1.2 m a patch at 8 m/s. */
  torn: 0.12,
  pace: 8,
  /** The smooth water's edge begins so far inside the groove's, m, and `closes` m more each second; it ends `beside` m outside. */
  edge: 0.1,
  closes: 0.6,
  beside: 0.1,
} as const;

const f = (value: number): string => (Number.isInteger(value) ? value.toFixed(1) : String(value));

/** The picture's time as a way (`pace`), whole turns left out: a place keeps its patch as it ages and drifts. */
export const grooveTrailUniforms = { grooveTrailAt: { value: 0 } };

/** The picture's moment, s. */
export function grooveTrailTo(time: number): void {
  grooveTrailUniforms.grooveTrailAt.value = (time * GROOVE_TRAIL.pace) % (2 * Math.PI);
}

function put(program: string, line: string, instead: string): string {
  if (program.split(line).length !== 2) throw new Error(`The groove's melting trail needs this line once: ${line}`);
  return program.replace(line, () => instead);
}

/** The groove's functions (`groovePars`) for the water's pixels: `trim.w`, how hard the turn looks, and `grooveWiped`, how smooth the water is. */
export function withMeltingTrail(pars: string): string {
  const { walls, ripples, torn, pace, edge, closes, beside } = GROOVE_TRAIL, turn = '  trim.w = hard;\n', wiped = 'grooveWiped = max( grooveWiped, ( 1.0 - outer ) * ';
  let p = put(pars, 'float grooveSlice(', 'uniform float grooveTrailAt;\nfloat grooveSlice(');
  p = put(p, turn, `  float born = grooveTrailAt - ${f(pace)} * t;
  float old = t + ${f(torn)} * ( 0.5 * sin( 5.0 * born + 3.0 * across ) + 0.3 * sin( 11.0 * born - 5.0 * across ) + 0.2 * sin( 19.0 * born + 17.0 * across ) );
  trim.w = hard * ( 1.0 - smoothstep( ${walls.map(f).join(', ')}, old ) );
`);
  return put(p, wiped, `grooveWiped = max( grooveWiped, ( 1.0 - smoothstep( edge - ${f(edge)} - ${f(closes)} * t, edge + ${f(beside)}, away ) ) * ( 1.0 - smoothstep( ${ripples.map(f).join(', ')}, old ) ) * `);
}
