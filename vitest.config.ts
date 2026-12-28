import { configDefaults, defineConfig } from 'vitest/config';
import { fileBytes } from './fileBytes.ts';

// The physics suites step whole surf zones; under a parallel run several take
// longer than Vitest's 5 s default, though each passes alone in a few seconds.
// On a busy machine (load 12–16) a dozen of them take 25–45 s, so the default
// leaves room for that.
export default defineConfig({
  define: { __FILE_BYTES__: JSON.stringify(fileBytes()) },
  test: {
    testTimeout: 60_000,
    include: ['src/**/*.test.ts', 'server/**/*.test.ts', 'scripts/**/*.test.ts'],
    // Frozen research source is evidence, not a second runtime test suite.
    exclude: [...configDefaults.exclude, 'docs/**'],
  },
});
