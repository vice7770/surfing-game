import { describe, expect, it } from 'vitest';
import { FOAM_WAVES, FoamWave, FoamWaveFront } from '../../dev/foamLiveWave';
import { foamWaterPars } from './foamFill';
import { FoamMotion } from './foamMotion';
import { FOAM_FAR_PLACES, FOAM_LIVE_PLACES, FOAM_LIVE_WIDTH, FOAM_STEP, foamLife } from './foamState';
import { foamCard, glslProgram } from './glslTestSupport';

/** The foam's own programs, run in node by `foamCard`. */
describe('a step of the live foam', () => {
  it('reads GLSL as the card does', () => {
    const run = glslProgram(`
#define TWICE( a ) ( 2.0 * a )
struct Look { vec2 at; float far; };
const float LIST[ 3 ] = float[ 3 ]( 1.0, 4.0, 9.0 );
bool look( int n, out Look k ) { if ( n < 0 ) return false; k.at = vec2( float( n ), 3.0 ); k.far = length( k.at + vec2( 0.0, 1.0 ) ); return true; }
float sums( int n ) { Look k; if ( ! look( n, k ) ) return - 1.0; k.at.y *= 2.0; float s = 0.0; for ( int i = 0; i < 9; i ++ ) { if ( i == 1 ) continue; if ( i > 2 ) break; s += LIST[ i ]; } return TWICE( k.at.y + s ) + k.far; }
float dice( float a ) { uint n = uint( a ) * 1597334673u; n ^= n >> 15u; return float( n >> 8u ) / 16777216.0; }
void main() { gl_Position = vec4( 0.0 ); }`);
    expect(run.routines.sums(3)).toBe(2 * (6 + 10) + 5);
    expect(run.routines.sums(-1)).toBe(-1);
    let n = Math.imul(77, 1597334673) >>> 0;
    n = (n ^ (n >>> 15)) >>> 0;
    expect(run.routines.dice(77)).toBe((n >>> 8) / 16777216);
  });

  it('finds the height and the slope of a plane between the sea\'s nodes', () => {
    const run = glslProgram(`${foamWaterPars}\nfloat high( vec2 xz ) { vec2 s; return foamWaterAt( xz, s ).x; }\nfloat lean( vec2 xz ) { vec2 s; foamWaterAt( xz, s ); return s.y; }\nvoid main() { gl_Position = vec4( 0.0 ); }`);
    const data = new Float32Array(4 * 12 * 12);
    for (let j = 0; j < 12; j += 1) for (let i = 0; i < 12; i += 1) data[4 * (12 * j + i)] = 0.5 * i - 0.25 * j;
    const sheet = { width: 12, height: 12, data, linear: false, repeats: false };
    for (const [name, value] of Object.entries({ foamWater: sheet, foamWaterLag: 0, waterGrid: [-4, -4, 1, 0], waterGridSize: [12, 12] })) run.set[name](value);
    expect(run.routines.high(1.3, 0.6)).toBeCloseTo(0.5 * 5.3 - 0.25 * 4.6, 6);
    expect(run.routines.lean(1.3, 0.6)).toBeCloseTo(-0.25, 6);
  });

  it('fills a breaking front with living pieces and leaves the rows it doesn\'t draw empty', () => {
    const wave = new FoamWave(FOAM_WAVES.weak, 3), front = new FoamWaveFront(wave, 16), card = foamCard();
    const motion = new FoamMotion(wave.uniforms as never, front.uniforms as never);
    // From 30 m off the pieces are larger and so fewer.
    for (let n = 1; n <= 12; n += 1) {
      wave.at(n * FOAM_STEP);
      front.update(n * FOAM_STEP);
      motion.step(card.renderer, n * FOAM_STEP, new Float32Array(8), 0, { x: 0, y: 3, z: wave.crest + 30 }, { middle: { x: 0, z: wave.crest }, fresh: n === 1 ? 0 : FOAM_STEP });
    }
    const [place, move, over] = motion.state.present.textures.map((texture) => card.read(texture));
    let alive = 0, wrong = 0;
    for (let n = 0; n < FOAM_LIVE_PLACES; n += 1) {
      const row = Math.floor(n / FOAM_LIVE_WIDTH), age = place[4 * n + 3];
      if (row >= motion.rows.filled && n < FOAM_LIVE_PLACES - FOAM_FAR_PLACES && !(age === -1 && over[4 * n] === -1000)) wrong += 1;
      if (age < 0) continue;
      alive += 1;
      if (!(age < foamLife(move[4 * n + 3]) + 1e-3 && Math.abs(place[4 * n + 2] - wave.crest) < 6 && Math.abs(over[4 * n]) < 1)) wrong += 1;
    }
    expect(wrong).toBe(0);
    expect(alive).toBeGreaterThan(200);
    expect(alive).toBeLessThan(FOAM_LIVE_WIDTH * motion.rows.filled);
  }, 120000);
});
