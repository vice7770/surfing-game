/** The browser's store, or none where it is forbidden (private windows, some embedded pages). */
export function localStore(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}
