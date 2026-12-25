import { describe, expect, it } from 'vitest';
import { LockedFrameCap } from './frameLimit';
import { PICTURE_HOLD, PictureHold, pictureHoldRule, pictureHoldSwitch, type FenceContext } from './pictureHold';

/** A card that finishes pictures only when told to. */
class Card {
  readonly SYNC_GPU_COMMANDS_COMPLETE = 1;
  readonly SYNC_STATUS = 2;
  readonly SIGNALED = 3;
  private readonly open: { done: boolean }[] = [];
  deleted = 0;

  get gl(): FenceContext {
    return this as unknown as FenceContext;
  }

  fenceSync(): WebGLSync {
    const fence = { done: false };
    this.open.push(fence);
    return fence as unknown as WebGLSync;
  }

  getSyncParameter(fence: WebGLSync): number {
    return (fence as unknown as { done: boolean }).done ? this.SIGNALED : 0;
  }

  deleteSync(): void {
    this.deleted += 1;
  }

  finish(count = 1): void {
    for (const fence of this.open.splice(0, count)) fence.done = true;
  }
}

describe('the switch', () => {
  it('takes its three rules, off, and nothing else', () => {
    for (const rule of ['step', 'fence', 'both', 'off']) expect(pictureHoldSwitch(`?pictureHold=${rule}`)).toBe(rule);
    for (const search of ['', '?pictureHold', '?pictureHold=on', '?picturehold=both']) expect(pictureHoldSwitch(search), search).toBeUndefined();
  });

  it('holds a sea with the live foam by `step`, any other not at all, unless told otherwise', () => {
    expect(pictureHoldRule(undefined, true)).toBe('step');
    expect(pictureHoldRule(undefined, false)).toBeUndefined();
    for (const foam of [true, false]) {
      expect(pictureHoldRule('off', foam)).toBeUndefined();
      expect(pictureHoldRule('both', foam)).toBe('both');
    }
  });
});

describe('a picture is left out', () => {
  it('by `step` while the sea shows the same step and another is on its way, never two in a row', () => {
    const hold = new PictureHold('step', new Card().gl);
    expect(hold.hold(1, 1, false)).toBe(false);
    hold.drawn(1);
    // Nothing asked for: the same sea is drawn again (the camera still moves).
    expect(hold.hold(1, 0, false)).toBe(false);
    expect(hold.hold(1, 1, false)).toBe(true);
    expect(hold.hold(1, 2, false)).toBe(false);
    hold.drawn(1);
    expect(hold.hold(2, 2, false)).toBe(false);
    expect(hold.leftOut).toBe(1);
  });

  it('by `fence` while the card has pictures unfinished, whatever the sea does', () => {
    const card = new Card();
    const hold = new PictureHold('fence', card.gl);
    for (let i = 0; i < PICTURE_HOLD.unfinished; i += 1) {
      expect(hold.hold(i, 0, false)).toBe(false);
      hold.drawn(i);
    }
    expect(hold.hold(9, 0, false)).toBe(true);
    card.finish();
    expect(hold.hold(10, 0, false)).toBe(false);
    hold.drawn(10);
    card.finish(PICTURE_HOLD.unfinished);
    expect(hold.hold(11, 0, false)).toBe(false);
    expect(card.deleted).toBe(1 + PICTURE_HOLD.unfinished);
  });

  it('never when it must be drawn: a resized canvas is blank', () => {
    const hold = new PictureHold('both', new Card().gl);
    for (let i = 0; i < 6; i += 1) hold.drawn(1);
    expect(hold.hold(1, 3, true)).toBe(false);
    expect(hold.hold(1, 3, false)).toBe(true);
  });
});

it('a picture left out on a 120 Hz screen comes 8 ms later, not a whole interval', () => {
  const cap = new LockedFrameCap();
  const display = 1000 / 120;
  const due: number[] = [];
  let held = false;
  for (let i = 1; i <= 80; i += 1) {
    if (!cap.due(i * display, 1000 / 60)) continue;
    due.push(i);
    if (i >= 60 && !held) {
      held = true;
      cap.held();
    }
  }
  const at = due.findIndex((i) => i >= 60);
  expect(due[at + 1] - due[at]).toBe(1);
  expect(due.slice(at + 2).every((i, k) => i - due[at + 1 + k] === 2)).toBe(true);
});
