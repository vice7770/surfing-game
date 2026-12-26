# More of the sea's step in the C kernels, the same bits

*Claude builder on the M1 (Opus 5.6). Branch `claude/sea-kernels-2`, from `claude/sea-step-clean`. **State at 10:44 UTC, 26 December 2026: the first look is done, no kernel is changed yet.***

## Where a step's time goes

Node's processor profile, one run of 180 steps on each saved sea (Medium, wave 7232, seconds 178 and 200, a surfer standing), without the water itself. Means, ms a step. The four night rides ran beside it, so read these as shares, not as clocks: the game's own middle is 14.2.

| Function | s178 | s200 | Where |
|---|---|---|---|
| `foam_row` | 1.68 | 1.68 | kernel |
| `snapshot_nodes` | 1.65 | 1.53 | kernel |
| `air_row` | 1.54 | 1.55 | kernel |
| `snapshot_cells` | 1.24 | 1.07 | kernel |
| `SectionReader.read` (the roller's sections) | 0.81 | 0.76 | JavaScript |
| `SpillingRoller.eachRise` (the lens tops) | 0.54 | 0.48 | JavaScript |
| `row_reach` and `row_drift` | 0.36 | 0.33 | kernel |
| `field_rows` | 0.32 | 0.29 | kernel |
| `SpillingFront.update` | 0.31 | 0.32 | JavaScript |
| `kernelSnapshot` itself (mostly copies to the page's arrays) | 0.28 | 0.21 | JavaScript |
| `count_breaking` | 0.26 | 0.25 | kernel |
| `boreDissipation` | 0.25 | 0.25 | JavaScript |
| All of the step | 18.5 | 17.0 | |

The rest is spread over many functions of 0.3 ms or less.

## What the first look says

- **Wet columns save nothing:** 98 % of the cells in a carried row are wet.
- **What a row holds does.** Counted on one step of each sea, in eights of columns: foam can reach 44 and 46 % of a carried row's columns, air 32 and 44 %.
- **`air_row` asks JavaScript for `exp` cell by cell,** and nine in ten aired cells have the same reach as the one before: the answer is known already.

Next: `foam_sweep` and `air_sweep`, which work only where foam and air can reach; then the snapshot. 2 ms a step looks possible; nothing is measured yet.

## The module can be built on this M1 after all

Apple's clang 17 cannot write WebAssembly, but it hands over LLVM's own code, and the linker in the Rust toolchain that is already installed finishes it. Nothing was downloaded:

    node scripts/build-sea-kernels.mjs --lld ~/.rustup/toolchains/stable-aarch64-apple-darwin/lib/rustlib/aarch64-apple-darwin/bin/rust-lld

The unchanged C built this way passes the 9 tests of `seaKernels.test.ts`. I use it for tests only and commit no module: that stays with the M4 Pro.
