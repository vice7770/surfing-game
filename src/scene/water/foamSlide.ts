/**
 * `?foamSlide=mixed`: no fine lines in the foam where the current turns round. Drawn only, Rich only, off by default.
 *
 * The foam's pattern is carried by the current in two phases that take turns (`foamPattern`). The second one is read
 * beside the first, 12.8 m away (17.3 and 5.9 cells), so the two never look alike; on still water it is not, so foam at
 * rest is one still network. Between the two its place slid with the current's speed, all 12.8 m from 0 to 0.175 m/s.
 * Where the current turns round it passes through 0 within a metre of water, so those 12.8 m of pattern were squeezed
 * into that metre: fine straight lines along the turn, seen whenever the second phase was the one drawn.
 *
 * Mixed, the second phase is read at the two ends only, in its place and 12.8 m away, and the current's speed mixes what
 * they show. Slower than that or faster, the foam is the same to the bit; the second read is made only in between.
 */
import { DEV_TOOLS, devParam } from '../../devTools';

export const foamSlide = { mixed: devParam('foamSlide')?.trim().toLowerCase() === 'mixed' };
const listeners = new Set<() => void>();

/** Called whenever the switch changes: the Rich programs compile again. */
export function onFoamSlideChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setFoamSlide(mixed: boolean): void {
  if (foamSlide.mixed === mixed) return;
  foamSlide.mixed = mixed;
  for (const listener of listeners) listener();
}

/** The Rich programs' cache-key part: none when off (the default). */
export function foamSlideProgramKey(): string {
  return foamSlide.mixed ? '-foam-slide' : '';
}

const PHASES = ['foamPhaseCover( foam, ', 'waterFreshPhase( lace, edge, '];

/** The water's fragment with the second phase mixed between its two ends, in every foam cover it holds. Off, the text itself. */
export function withFoamSlide(fragment: string): string {
  if (!foamSlide.mixed) return fragment;
  let out = fragment;
  let found = 0;
  for (const phase of PHASES) {
    const parts = out.split(`float coverB = ${phase}p - flow * b * FOAM_FLOW_PERIOD + vec2( 17.3, 5.9 ) * FOAM_CELL * offset );`);
    found += parts.length - 1;
    out = parts.join(`vec2 carried = p - flow * b * FOAM_FLOW_PERIOD;
  vec2 beside = vec2( 17.3, 5.9 ) * FOAM_CELL;
  float coverB = ${phase}carried + beside * step( 0.5, offset ) );
  if ( offset > 0.0 && offset < 1.0 ) coverB = mix( coverB, ${phase}carried + beside * ( 1.0 - step( 0.5, offset ) ) ), min( offset, 1.0 - offset ) );`);
  }
  if (!found) throw new Error('?foamSlide=mixed needs the foam\'s second phase');
  return out;
}

if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { waterFoamSlide: setFoamSlide });
