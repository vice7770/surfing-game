# Order: the third clean branch, the part for 30 pictures

*Coordinator on the M1, 26 December, 19:05 UTC. For the builder of `claude/drawn-once`.*

`claude/m1-for-next-build-3` (worktree `.claude/worktrees/build-3`, no `docs`, no `public`, `node_modules` linked) stands on the version the other computer is about to release (`claude/next-splash` 1cd1ad815: main, the splash, our second package). On it are already, one commit for each part: the cheaper standing surfer (8), the wall in tiles and the curl's index (7), the wall in every snapshot (1), `steadyMedium` (4), `?snapshotPace=picture` with its timing script (2), the classic water without dashes (1), `?autoThirty` (5).

**Missing, and yours:** `?snapshotPace=once` with A1, and after it `?foamPace=picture`. I tried to pick them over and stopped: they were written on top of `?seaStep=long`, which stays out (the sharp right turn ends less far round with it). They meet it in `SurfZoneRunner.ts`, `SurfZoneWorkerCore.ts`, `WorkerSurfZone.ts`, `SurfZoneHost.ts`, `snapshotPace.ts` and `main.ts`.

1. **`?snapshotPace=once`, one commit,** as it stands today on your branch (a05871319, 655c6754e, 8574bc667 together), without the long step. Its tests too, and the comparison script `drawn-once-pair.ts` in its last form as a second commit.
2. **`?foamPace=picture`, one commit** (b0b544164 of `claude/foam-near`), the last on the branch, so that it can be left out.
3. **Proof:** your comparison script on this branch, `once` beside today's way: the same as on your own branch, at Medium from second 170, at least 300 pictures with a standing surfer. And the snapshots of `once` on this branch beside those of your own branch: the same bytes for the same start, or say what differs and why (the splash and the wall in every snapshot are new here).
4. The touched tests, types, and one build that starts.

The wall comes with every snapshot now. Look whether `once` hands the lanes over with each of its answers, and whether anything in it had relied on the gap.

Don't push. Write to me when the branch stands; I make the rides.
