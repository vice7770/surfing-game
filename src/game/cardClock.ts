import type { FenceContext } from './pictureHold';

/**
 * How long the card takes for a picture, ms, while the menu's test runs (`?autoThirty=on`): from the page's last command to the
 * card's end with it. The card is asked again and again, between everything else the page does, so only the test uses it.
 */
export class CardClock {
  private readonly fences: { sync: WebGLSync; from: number }[] = [];
  private readonly channel = new MessageChannel();
  private stopped = false;
  /** The last picture the card finished, ms, once: `take` empties it. */
  private last?: number;

  constructor(private readonly gl: FenceContext & Pick<WebGL2RenderingContext, 'flush'>, private readonly now = () => performance.now()) {
    this.channel.port1.onmessage = () => this.look();
  }

  /** A picture's commands are all given. */
  drawn(): void {
    if (this.stopped) return;
    const sync = this.gl.fenceSync(this.gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) return;
    this.gl.flush();
    this.fences.push({ sync, from: this.now() });
    if (this.fences.length === 1) this.channel.port2.postMessage(0);
  }

  take(): number | undefined {
    const { last } = this;
    this.last = undefined;
    return last;
  }

  look(): void {
    if (this.stopped) return;
    const { gl, fences } = this;
    while (fences.length && gl.getSyncParameter(fences[0].sync, gl.SYNC_STATUS) === gl.SIGNALED) {
      const { sync, from } = fences.shift()!;
      gl.deleteSync(sync);
      this.last = this.now() - from;
    }
    if (fences.length) this.channel.port2.postMessage(0);
  }

  stop(): void {
    this.stopped = true;
    for (const { sync } of this.fences) this.gl.deleteSync(sync);
    this.fences.length = 0;
    this.channel.port1.close();
  }
}
