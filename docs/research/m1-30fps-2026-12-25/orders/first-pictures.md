# Work order: no standstill in play, and a shorter first start

From the coordinator on the M1, 26 December 2026, 11:30 UTC. Builder: `opus`, effort high (one cause is found, the others are open).

**The owner's goal, in their words:** "The objective is that the game runs 30 fps on medium to low setting consistently so every person can play."

## What was found

The game builds a picture program when something is drawn for the first time, and the picture waits for it: first for the program (`getProgramInfoLog`), then for the card's own form of it (the first drawing). macOS keeps finished programs for all browser profiles, so a second run hides most of it. `firsts.mjs --fresh` puts a number of its own into every program, so the machine has never seen one: that is a new player, or any player after a new build.

Medium at 30, this M1, first visit, four night rides beside it (so somewhat too slow; `results/first-pictures/first-visit.json`):

| Where | Waiting for programs | First drawings | Longest pictures |
|---|---|---|---|
| Menu and walk, before the walk starts | 35.8 s | 23.0 s | 13.4, 9.2 (menu), 20.3 s |
| Ride after the walk, before it starts | 15.3 s | 12.1 s | 17.7, 8.7 s |
| **In the walk, sea second 146** | 2.1 s | 3.5 s | **5.7 s** |
| **In the ride, sea second 146, the first steep wave** | 2.0 s | 3.4 s | **5.4 s** |

With macOS's own store filled the same two places cost 0.3 s. In play also: `beach-footprints`, the sand grains, two or three small ones without a name (`[onBeforeCompile(){}]`), 0.1 to 0.35 s each.

**The cause of the standstill at the first steep wave.** `WaterSurface.makeWall` makes the strip's two programs ahead only while no wall stands (`!strip.live`). At the start of a ride a wall already stands out of view (live from the first picture on, `made` stays 0), so nothing is made ahead, and the picture waits when that wave comes into view. It is so in `claude/wall-go-in` too.

Nothing in the game asks for programs ahead: no `compile`, no `compileAsync`, no word of `KHR_parallel_shader_compile`.

## What to build

A worktree and a branch of your own: `claude/ready-programs`, from `claude/m1-for-next-build` (a16c2aaf8). One commit for each piece.

1. **The wall's programs at the start, also when a wall already stands.** Smallest change, first commit, so that it fits `origin/claude/wall-go-in` alone (`git merge-tree`). A part of the strip that was never drawn is drawn once, unculled, with a wave that is not there (a slot without a wall). With a test that has a wall out of view from the first picture.
2. **Nothing new in play.** Everything the walk and the ride can show in their first minutes is made and drawn once before the loading picture goes: the wall, footprints, sand grains, spray, drips, foam pieces, lip and tube, the groove, under water, a fall. One pixel is enough (scissor), on the same kind of target and with the same blending as later, or the card builds its own form again.
3. **The programs side by side.** Ask for all of them at once, do not ask whether they are good (`renderer.debug.checkShaderErrors` stays on in dev and in the tests), let the browser link them on its own threads (`KHR_parallel_shader_compile`, three's `isReady`), and take the loading picture away only when all are there. The loading picture has to stay alive meanwhile, and so has the menu: today a new player's menu does not answer for 13 and 9 seconds. The first drawings one or two per picture.
4. **Read and report, do not build yet:** (a) the menu makes `WATER-steep`, its edge band and its fine water twice; what differs? (b) which of the water's programs (three for the menu, seven for the walk, eight for the ride, two for the wall) differ only by something that a number in the program could say, above all the shoreline (`walk`, `surf`, none), and what a picture would pay for that.

## The proof

- `node docs/research/m1-30fps-2026-12-25/firsts.mjs <arms.json> <arm> <out.json> --places=walk,ride --seconds=26 --like=bench --keepRides --fresh` (on `claude/m1-30fps`; copy the folder's tools into your tree, do not commit them there): no new program and no first drawing after the loading picture is gone; no picture over 100 ms in play. Before and after, first visit and second visit: seconds from the click to the first picture of play.
- The picture itself is untouched: held pictures of the walk and the ride are the same bytes with and without (`moments.mjs`, `look.mjs`).
- Low and High too: they have other programs. One run each of the walk and the ride.
- Tests of the files you touch, types.

## Rules

- The rides of the other computer come first on this machine: everything heavy at `nice -n 12` and through `quiet.mjs`; until 12:30 UTC only `--keepRides`, nothing that puts them to sleep.
- The sea builder works in `src/physics`, `src/wave`, the kernels builder in `src/wave/kernels`. Yours are `src/scene`, `src/main.ts`, `src/ui/App.ts`.
- Do not download anything. No `npx` for a tool that is not in `node_modules`.
- Commit when a piece is done and say so in one line; I push. A short page: `docs/research/ready-programs-2026-12-26/README.md`, plain short sentences, with the table before and after, what was not checked, and what the owner would see.
