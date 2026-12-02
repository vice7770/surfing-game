// 3.8l's short flat-water explorations, run by path as unit tests are: not part of the suite.
import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { testTimeout: 600_000, include: ['docs/research/stability/pitch-ledger/**/*.test.ts'] } });
