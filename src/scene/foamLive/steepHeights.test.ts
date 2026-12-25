import { describe, expect, it } from 'vitest';
import { waterHeightPars } from '../WaterSurface';
import { withSteepHeights } from './steepHeights';

describe('the water\'s height where the foam is drawn, on the steep face (`?canyonFace=steep`)', () => {
  it('is the drawn wall\'s, with the sea\'s own beside it, once', () => {
    const program = withSteepHeights(`${waterHeightPars}\nvoid main() { float y = waterHeightAt( vec2( 0.0 ) ); }`);
    expect(program.split('float waterHeightAt( vec2 xz ) {').length).toBe(2);
    expect(program.indexOf('float waterSeaHeightAt( vec2 xz ) {')).toBeLessThan(program.indexOf('float waterHeightAt( vec2 xz ) {'));
    expect(program.split('uniform float steepShown;').length).toBe(2);
    expect(program).toContain('float y = waterHeightAt( vec2( 0.0 ) );');
  });

  it('says so when a program has no such height, or has the wall already', () => {
    expect(() => withSteepHeights('void main() {}')).toThrow('once');
    expect(() => withSteepHeights(withSteepHeights(waterHeightPars) + waterHeightPars)).toThrow('once');
  });
});
