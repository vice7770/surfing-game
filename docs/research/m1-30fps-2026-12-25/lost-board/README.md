# The sea that stopped: the programs that found its cause and check its cure

What came out of them stands in the entries of 31 December in [../README.md](../README.md). The cure is on `claude/lost-board`.

The three `.ts` programs run in Node: copy one into `scripts/` of the version to be asked, bundle it (`node_modules/.bin/rolldown scripts/<name>.ts -o <name>.mjs --format esm --platform node`) and run it with node 22.

- **`air.ts`**: a board alone in the air, thrown with several spins: the energy of its spin after 1, 2 and 3 s, and when it is no number. The shortest way to see the fault.
- **`loose-hunt.ts`**: forty surfers and loose boards at a time at the steep wall of a real sea, each on its own water. It needs a sea file (`scripts/steep-cost.ts make`) and, in `src/wave/SurfZoneRunner.ts` of the copy, the session's options kept aside:
  `new RideSession({` becomes `new RideSession((globalThis as any).__ride = {`. With `--fixed 2.6` two versions get the very same starts, and `--rides <file>` writes one line a ride with a hash of all its bits until the fall.
- **`same-read.mjs <a.jsonl> <b.jsonl>`**: lays two such files beside each other: the same start, the same bits until the fall, the fall in the same step, and how far the board lies elsewhere afterwards.
- **`left-in.ts`**: takes a number away from a surfer or a board in fifteen ways and looks for what is still no number three steps later and after another ride and fall (the same line in the runner).
- **`spin.mjs`**: the ways to take the twist, beside an exact reference.
- **`lose-check.mjs <dist> <picture prefix> [seconds]`**: the game in a browser without a window whose sea loses the board's spin every ten seconds. The build needs one line before `this.water.withSurfaceNodeCache(() => session.step(` in the runner:
  `{ const own = this as any, turn = Math.floor(this.simulation.seaTime / 10); if (turn !== (own.lostAt ??= turn)) { own.lostAt = turn; session.board.angularVelocity.set(NaN, NaN, NaN); } }`
