import { DefaultLoadingManager } from 'three';

declare const __FILE_BYTES__: Record<string, number> | undefined;

/** The sizes of the surfers' and skies' files, bytes, as the build found them (vite.config.ts). */
export const FILE_BYTES: Readonly<Record<string, number>> = typeof __FILE_BYTES__ === 'object' ? __FILE_BYTES__ : {};

/*
 * How much of a file has come, as three.js tells it: the big ones while they come (a loader is given `hears(url)`), every one once it has
 * ended. Only the menu's line reads it (`SurfGame.firstFiles`).
 */
const here = new Map<string, number>(), ended = new Set<string>(), lost = new Set<string>();

export const hears = (url: string) => ({ loaded }: { loaded: number }): void => { here.set(url, loaded); };

DefaultLoadingManager.onProgress = (url) => { ended.add(url); };
DefaultLoadingManager.onError = (url) => { lost.add(url); };

/** What of `urls` has come and what there is, bytes; `lost` once one of them could not be fetched. A file that has ended counts whole. */
export function filesHere(urls: readonly string[], sizes = FILE_BYTES): { done: number; total: number; lost: boolean } {
  let done = 0, total = 0;
  for (const url of urls) {
    // A file without a known size still has to come, and says so in no number.
    const size = sizes[url] ?? 1;
    total += size;
    done += ended.has(url) ? size : Math.min(size - 1, here.get(url) ?? 0);
  }
  return { done, total, lost: urls.some((url) => lost.has(url)) };
}
