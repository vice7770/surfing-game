# More of the sea's step in the C kernels, the same bits

*Claude builder on the M1 (Opus 5.6). Branch `claude/sea-kernels-2`, from `claude/sea-step-clean`. State at 12:21 UTC, 26 December 2026: finished, except that the module must be built on the M4 Pro.*

**In short:** about 1.5 ms a step less by the least time, 1.7 to 2.1 by the middle. The mark was 2 ms. Every byte is the same. 0.25 ms of it works already; the rest waits for the new module.

## What each part saves

ms a step, least / middle. Node on this M1, four night rides beside it, old and new in turns on the same fields, in the game's order. Medium, wave 7232, sea seconds 178 and 200.

| Part | s178 before | s178 after | s200 before | s200 after | Turns of each, per sea |
|---|---|---|---|---|---|
| Air: `air_sweep` | 1.65 / 1.89 | 0.99 / 1.14 | 1.73 / 2.27 | 1.14 / 1.36 | 320 |
| Foam: `foam_sweep` | 1.54 / 1.75 | 0.86 / 1.00 | 1.48 / 1.99 | 0.86 / 1.07 | 320 |
| Lens tops: `eachRise`, JavaScript | 0.31 / 0.37 | 0.10 / 0.14 | 0.39 / 0.45 | 0.12 / 0.17 | 360 |

- **The sweeps** work only the columns foam or air can reach: 44 to 46 % of a carried row for foam, 32 to 44 % for air. A quick test first shows that the rest of the row departs from no farther than 7 columns or the next row; if it cannot, the whole row is worked. The air keeps the last `exp`. Both cells of a pair find their row by one comparison.
- **The lens tops** go lens by lens, not every line for every column.
- **Not measured:** the game itself, Low, other computers. The whole step's clock in Node was too noisy to say anything.

## Tried and dropped

- **First to last wet column:** 98 % of the cells are wet.
- **The snapshot in one pass, with empty columns left out:** the same bytes, no time saved. Loading the fields alone takes 0.8 of the 1.1 ms of `snapshot_nodes`.
- **Two buffered rows for a whole second field; multiplying in place of dividing; the roller's section reader with each row read once:** the same bytes, no gain.
- **`air_row` writing down its departures for the foam:** not tried. The sweeps cover different columns, and finding a place got cheaper.

## Checks here

The module could be built on this M1 for tests: Apple's clang hands over LLVM's code and the linker of the installed Rust toolchain finishes it (`--lld`, see the script). So the real module was tested, not a NEON copy of the C. It is not committed.

- **Whole step, old tree against new** (`m1-cpu-ab.ts --drive place --early 1`): 80 steps on each sea with the old module and 80 with the new one, 320 in all. No snapshot differs, and the state at the end is the same.
- **Tests:** `seaKernels.test.ts` 13 of 13 with the new module, 6 and 7 skipped with the old one. `SpillingRoller.test.ts` 41 of 41. Types clean. The neighbouring tests (foam, air, stencil, snapshot, prefetch) pass with both modules. With the new one, the two Canyon tests of `uniformSnapshot.test.ts` first ran out of their 180 s on this loaded Mac; with a longer limit, nothing else changed, both pass.
- **Twelve deliberate mistakes in the C, one at a time:** the kernel tests caught every one.
- **Not run:** `SurfZoneSimulation.test.ts`, the whole suite, the module as the M4 Pro's compiler makes it.

## For the other computer

The C and the TypeScript stand at commit `b9e4c04cb`; nothing after it touches them. The ms before and after are in the table above.

1. **Build:** `node scripts/build-sea-kernels.mjs`, without `--lld`. It must list `foam_sweep` and `air_sweep`. Commit `seaKernelsWasm.ts`.
2. **Test:** `npx vitest run src/wave/kernels/seaKernels.test.ts`. It must say **13 passed, none skipped**; before the build it says 6 passed, 7 skipped. The seven are the sweeps against the JavaScript (4), foam and air in patches (2), and whether the module is the one its C builds to (1). Then `npx vitest run src/wave/FoamField.test.ts src/wave/AerationField.test.ts src/wave/uniformSnapshot.test.ts`: all pass.
3. **If a bit differs:** the failing test names the field and the step. Take `foam_sweep?` or `air_sweep?` out of use by making `kernelSweep` in `FoamField.ts` or `AerationField.ts` return false: the game then goes row by row as before. If the row by row tests fail too, the fault is in `cells_at` (commit 2383c4d50): revert that.
4. To time it: `scripts/sea-kernels-turns.ts`, its head says how.
5. Once it is proven, the row by row path in the kernels (`foam_row`, `air_row`, `field_rows`, `row_reach`, `row_drift`) is only the fallback for a module without the sweeps. It can go, if the plain JavaScript stays for computers without the kernels.
