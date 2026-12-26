import { devParam } from '../devTools';

/**
 * `?autoThirty=on` (docs/research/m1-30fps-2026-12-25/AUTO30.md): the game finds by itself what a small machine can hold.
 * The menu's test also tries Medium, and then Low, at a limit of 30 pictures a second (`AutoBenchmark`), the sea guard goes to
 * 30 before it makes the picture small (`seaGuard.ts`), and a browser that cannot run the sea on the card is told so.
 * Anything else: off, and everything is as before.
 */
export function autoThirtySwitch(search?: string): boolean {
  return devParam('autoThirty', search)?.trim().toLowerCase() === 'on';
}
