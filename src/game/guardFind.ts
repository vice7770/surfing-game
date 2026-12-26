import { devParam } from '../devTools';
import type { FenceContext } from './pictureHold';
import type { GuardMemory, SeaGuardLevel } from './seaGuard';

/**
 * `?guardFind=quick` (docs/research/m1-30fps-2026-12-25/orders/guard-find.md): the sea guard goes down as soon as the card says
 * that it is full, as far as it needs, and remembers the width at which the sea kept up. Anything else: off, and as before.
 */
export function guardFindSwitch(search?: string): boolean {
  return devParam('guardFind', search)?.trim().toLowerCase() === 'quick';
}

/**
 * A picture is asked about when it began this long ago, ms: more than half a picture's time, so it is the last one, also where the next came a little
 * early, and on a display faster than 60 one of about a sixtieth ago. At 60 it is not the one before it: a browser lets only about two wait, so that one is
 * always finished, also on a full card.
 */
export const CARD_ASK_MS = { 30: 20, 60: 10 } as const;

/**
 * Whether the card keeps up with the pictures: one question for each, looked at and never waited for. It is asked as the next picture begins: a picture's
 * time after its own beginning. Asked after the next one's commands (another 9 to 16 ms, on a full card) the answer was nearly always "finished": in two rides on this M1 half
 * of the late pictures ended in just that time, and the guard heard of a full card 5 to 7 s late.
 */
export class CardAnswer {
  private readonly fences: { sync: WebGLSync; from: number }[] = [];
  private began = 0;

  constructor(private readonly gl: FenceContext, private readonly now = () => performance.now()) {}

  /** A picture begins: is the last one unfinished? undefined: none is old enough. */
  ask(limit: 30 | 60): boolean | undefined {
    const { gl, fences } = this;
    this.began = this.now();
    let old = fences.length - 1;
    while (old >= 0 && this.began - fences[old].from < CARD_ASK_MS[limit]) old -= 1;
    if (old < 0) return undefined;
    const late = gl.getSyncParameter(fences[old].sync, gl.SYNC_STATUS) !== gl.SIGNALED;
    // That one's answer holds for all before it, and none of them is asked about again.
    for (const { sync } of fences.splice(0, old + 1)) gl.deleteSync(sync);
    return late;
  }

  /** The picture's commands are all given. */
  drawn(): void {
    const { gl } = this, sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (sync) this.fences.push({ sync, from: this.began });
  }
}

export const GUARD_MEMORY_KEY = 'breakline.guard.v1';
/** The places kept; the oldest go. */
const PLACES = 12;

/** The width found for each place, in the browser: a place says the spot, the window and the settings, and all of it goes with a new version. */
export class StoredGuardMemory implements GuardMemory {
  private readonly places = new Map<string, SeaGuardLevel>();

  constructor(private readonly storage: Pick<Storage, 'getItem' | 'setItem'> | undefined, private readonly version: string) {
    try {
      const saved = JSON.parse(storage?.getItem(GUARD_MEMORY_KEY) ?? 'null') as { version?: unknown; places?: unknown } | null;
      if (saved?.version !== version || !Array.isArray(saved.places)) return;
      for (const [place, level] of saved.places as [unknown, SeaGuardLevel | undefined][]) {
        if (typeof place !== 'string' || typeof level?.scale !== 'number' || !(level.scale > 0 && level.scale <= 1)) continue;
        this.places.set(place, { cap60: level.cap60 === true, scale: level.scale, ...(level.cap30 === true ? { cap30: true as const } : {}) });
      }
    } catch { /* nothing that can be read: nothing remembered */ }
  }

  load(place: string): SeaGuardLevel | undefined {
    return this.places.get(place);
  }

  save(place: string, level: SeaGuardLevel | undefined): void {
    this.places.delete(place);
    if (level) this.places.set(place, level);
    while (this.places.size > PLACES) this.places.delete(this.places.keys().next().value!);
    try {
      this.storage?.setItem(GUARD_MEMORY_KEY, JSON.stringify({ version: this.version, places: [...this.places] }));
    } catch { /* full or not allowed: it holds for this visit */ }
  }
}
