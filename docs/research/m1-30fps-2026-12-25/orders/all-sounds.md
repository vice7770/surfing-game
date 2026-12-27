# Order: at a limit of 30, every sound of the sea is heard

*Coordinator on the M1, 27 December, 16:30 UTC. One builder, effort xhigh (the owner's rule for every new agent); the work itself is small.*

**Why:** the owner wants the game at a steady 30 for everybody. At a limit of 30 the sea takes two steps for each picture, and its worker sends an answer after each. When both come before the next picture, the first one is replaced and the sounds in it are gone. Counted in 45 s of paddling ([results/watch/sounds-lost.txt](../results/watch/sounds-lost.txt)): Medium at 30 loses 390 of 1161 stroke sounds, Low at 30 713 of 1510, Low at 60 only 12 of 1448. The lip's landings and the board's knock go the same way.

**Where:** `src/game/WorkerSurfZone.ts`, `port.onmessage`: `this.snapshot = data.snapshot` while the old one may not have been heard yet. The only reader of the sounds is `soundFrame` in `src/main.ts` (`lipHits`, `lipHitCount`, `strokeHits`, `strokeHitCount`, `ride.knock`; `fresh` is the sea's clock). The worker fills them in `SurfZoneRunner.fill` (`SoundEvents.drain`, `SOUND_EVENT_CAPACITY`).

## What to build

Branch `claude/all-sounds` from `main` fe9f12668, worktree `.claude/worktrees/all-sounds`. Only `WorkerSurfZone.ts`, `soundFrame` in `main.ts`, their tests, and an export from `SurfZoneRunner.ts` if you need one.

- An answer that is replaced before it was heard hands its landings, its strokes and its knock on to the next one, each heard once and in their order. The host has to know what was heard: let `soundFrame` tell it, or give it a small method that hands the sounds out. Take the simplest that reads well.
- Nothing is heard twice. With one answer a picture everything stays as it is today.
- After a standstill (a hidden tab, a long hitch) no burst: sounds more than 0.15 s of sea older than the newest answer are dropped, and the capacity holds.
- The picture, the ride and the sea don't change: no other field of the answer is touched, and nothing is copied when there is nothing to hand on. No allocation for each answer.
- A room's host uses the same class with several steps an answer: check that it is right there too.

No switch in the address: it's a repair, and it changes nothing one sees. It stays on its own branch until the owner's versions are made.

## Proof

Tests with the stand-in port that `WorkerSurfZone.test.ts` uses: two answers before a picture, one answer a picture, no answer between two pictures, a standstill, a full list, the knock. Then `tsc` and the tests of `src/game` and `src/audio`. The count in the browser I do myself (`sounds-lost.js`).

## House rules on this Mac

As in [two-waves.md](two-waves.md): 8 GB and no fan; every test and build through `node ../m1-30fps/docs/research/m1-30fps-2026-12-25/quiet.mjs nice -n 10 <command>`; no waiting loops; no `git stash`; no folder names with a user's name in what you push; push only `claude/all-sounds`, no pull request, no merge. If a tool call is refused, don't go round it: tell me.

## What to bring back

The commit and a report of 120 words or less: how it knows what was heard, what the tests cover, what you did not do.
