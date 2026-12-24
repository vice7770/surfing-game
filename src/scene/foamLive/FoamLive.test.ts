import { describe, expect, it } from 'vitest';
import { FOAM_SECTION_STRIDE } from '../../wave/foamEngine/foamSections';
import { FoamLive, foamCapacity } from './FoamLive';

describe('the live foam\'s room for sections', () => {
  it('comes from the length of the sea\'s list, which the page reads before the worker takes the list back', () => {
    expect(foamCapacity({ length: 3200 * FOAM_SECTION_STRIDE })).toBe(3200);
  });

  it('is never none: a sea with no room would break without foam, and nothing would say so', () => {
    const takenBack = new Float32Array(8 * FOAM_SECTION_STRIDE);
    structuredClone(takenBack, { transfer: [takenBack.buffer] });
    expect(() => new FoamLive(undefined as never, undefined as never, foamCapacity(takenBack), 1)).toThrow('no room');
  });
});
