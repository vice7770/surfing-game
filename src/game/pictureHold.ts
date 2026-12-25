import { devParam } from '../devTools';

/**
 * `?pictureHold=step|fence|both|off`: the page leaves a picture out rather than send it to a card that is behind
 * (docs/research/sea-step-2026-12-24/README.md, "The long steps"). The sea's next step can only be sent once the step
 * before it has been worked out, so it lies on the card behind every picture sent by then: with four of them unfinished
 * a step takes 70 ms and the sea falls to a fifth of real time, while the page goes on sending 60 pictures a second.
 *
 * - `step`: no new step of the sea has come back since the last picture, and one is on its way.
 * - `fence`: `PICTURE_HOLD.unfinished` pictures are still unfinished on the card. A fence after each picture tells;
 *   it is looked at, never waited for.
 * - `both`: either.
 *
 * Never two in a row, so at least every other picture is drawn whatever the card does. The sea, the camera and the
 * meshes go on as they would; only the drawing is left out, and the canvas keeps the last picture.
 *
 * Without the switch a sea with the live foam on it (`?foamEngine=on`) is held by `step`, any other not at all; `off` holds neither.
 */
export const PICTURE_HOLD = {
  /** The pictures the card may have unfinished when the page comes to send another. */
  unfinished: 2,
} as const;

export type PictureHoldRule = 'step' | 'fence' | 'both';

/** What the address says; absent when it says nothing known. */
export function pictureHoldSwitch(search?: string): PictureHoldRule | 'off' | undefined {
  const value = devParam('pictureHold', search)?.trim().toLowerCase();
  return value === 'step' || value === 'fence' || value === 'both' || value === 'off' ? value : undefined;
}

/** The rule a ride's pictures go by: the address's, or else `step` where the live foam is drawn. */
export function pictureHoldRule(said: PictureHoldRule | 'off' | undefined, liveFoam: boolean): PictureHoldRule | undefined {
  if (said) return said === 'off' ? undefined : said;
  return liveFoam ? 'step' : undefined;
}

/** What the hold needs of WebGL 2. */
export type FenceContext = Pick<WebGL2RenderingContext,
  'fenceSync' | 'getSyncParameter' | 'deleteSync' | 'SYNC_GPU_COMMANDS_COMPLETE' | 'SYNC_STATUS' | 'SIGNALED'>;

export class PictureHold {
  /** The fences of the pictures the card had not finished when last looked at, oldest first. */
  private readonly fences: WebGLSync[] = [];
  /** The sea's clock in the last picture drawn, s. */
  private drawnSea = Number.NaN;
  private lastHeld = false;
  /** Pictures left out so far. */
  leftOut = 0;

  constructor(readonly rule: PictureHoldRule, private readonly gl: FenceContext, readonly unfinished: number = PICTURE_HOLD.unfinished) {}

  /**
   * Whether to leave this picture out. `seaTime` is the sea's clock the picture would show, `outstanding` the steps
   * asked for that no snapshot shows yet, and `needed` a picture that must be drawn (a resized canvas is blank).
   */
  hold(seaTime: number, outstanding: number, needed: boolean): boolean {
    this.look();
    const noStep = this.rule !== 'fence' && outstanding > 0 && seaTime === this.drawnSea;
    const busy = this.rule !== 'step' && this.fences.length >= this.unfinished;
    this.lastHeld = !needed && !this.lastHeld && (noStep || busy);
    if (this.lastHeld) this.leftOut += 1;
    return this.lastHeld;
  }

  /** A picture was drawn: its fence goes behind it. */
  drawn(seaTime: number): void {
    this.drawnSea = seaTime;
    this.lastHeld = false;
    if (this.rule === 'step') return;
    const fence = this.gl.fenceSync(this.gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (fence) this.fences.push(fence);
  }

  /** The fences the card has passed are let go. A lost context signals every fence, so none stays behind. */
  private look(): void {
    const { gl, fences } = this;
    while (fences.length > 0 && gl.getSyncParameter(fences[0], gl.SYNC_STATUS) === gl.SIGNALED) gl.deleteSync(fences.shift()!);
  }
}
