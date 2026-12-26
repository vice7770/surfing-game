import { describe, expect, it } from 'vitest';
import { BACK_AFTER, BACK_LET_GO, backKeys } from './filmKeys';

describe('the keys of a filmed ride after its fall', () => {
  it('waits, holds the key until the board is in the hands, presses once more, and stops on the board', () => {
    const keys = backKeys();
    const at = (since: number, holding = false, attached = false) => keys({ since, attached, holding });
    expect(at(BACK_AFTER - 0.1)).toEqual({ popUp: false, reel: false });
    expect(at(BACK_AFTER)).toEqual({ popUp: true, reel: true });
    expect(at(BACK_AFTER + 0.1)).toEqual({ popUp: false, reel: true });
    expect(at(3, true)).toEqual({ popUp: false, reel: false });
    expect(at(3 + BACK_LET_GO, true)).toEqual({ popUp: true, reel: false });
    expect(at(4, true)).toEqual({ popUp: false, reel: false });
    // The board lost again: the key held again, with a new press.
    expect(at(5)).toEqual({ popUp: true, reel: true });
    expect(at(6, false, true)).toEqual({ popUp: false, reel: false });
  });
});
