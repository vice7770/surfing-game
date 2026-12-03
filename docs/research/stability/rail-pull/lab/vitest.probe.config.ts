// 3.8x's lab probes, run by path (the suite excludes docs/**). From the worktree root:
//   RAILWET=on OUT=<rows> npx vitest run --config docs/research/stability/rail-pull/lab/vitest.probe.config.ts <probe>
import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { testTimeout: 7_200_000, include: ['docs/research/stability/rail-pull/lab/*.probe.ts'] } });
