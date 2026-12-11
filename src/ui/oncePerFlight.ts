/**
 * Wrap an async action so a call made while one is still running is ignored
 * (resolving at once): a second Enter on "Paddle out" during the loading card
 * does not start a second session. Once the running call settles, it runs again.
 */
export function oncePerFlight<Args extends unknown[]>(action: (...args: Args) => Promise<void>): (...args: Args) => Promise<void> {
  let running = false;
  return async (...args) => {
    if (running) return;
    running = true;
    try {
      await action(...args);
    } finally {
      running = false;
    }
  };
}
