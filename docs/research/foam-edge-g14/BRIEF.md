# G14: the foam band drawn on dry sand (2026-12-12)

*Brief by the Claude coordinator (Opus 5.5), 2026-12-12, about 05:19 UTC. Branch `claude/foam-edge`, started from his ride build `claude/ride-look-legs` 2074edf4.*

## Why this round

- **His pick and his build:**
  - Vicente picked `?foamBody=band` (round G11) on 2026-12-11.
  - It is in his address and merged into his ride build.
  - His standing word lets the coordinator chain graphics fixes overnight.
  - His game changes only when he says so.
- **His full address:**
  `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural`
- **The fault:** round W4's builder found it while checking the Canyon's middle. At Big, the band draws foam past the water's edge, onto dry sand. Its pictures are in this folder.
  - `foam-comb-switches.jpg`: a comb of foam teeth on the sand. It goes when `foamBody=band` alone is off. It stays when `thinFoam`, `foamAlbedo` or `seeThrough` is off.
  - `foam-comb-b.jpg`: the same on version B, the layout he rides today. There are combs at both bars' run-up, and one band entry 262 m long runs up the beach.
- **W4's count on B** (Big, seed 1): band entries drawn 5 m or more past the water's edge appear in 33 % of 751 steps.
  - At his Practice sea it saw none in the Canyon's middle.
  - It did not check the bars' run-up at Practice.

## The question

Why does the band draw entries past the water's edge, and one of them 262 m long? What is the smallest fix that keeps every band entry on water and changes nothing else the band draws?

## Scope

1. **Find the cause in the code first, and change nothing until you have it.** Read:
   - `src/wave/drawnBand.ts` and its test;
   - `src/scene/water/foamBody.ts`;
   - how `src/wave/SpillingCurl.ts`, `SpillingRoller.ts` and `SurfZoneSimulation.ts` feed the band;
   - the probe `src/wave/probes/foamBodyBug.probe.test.ts`;
   - round G11's record in `docs/research/water-look-g11/`.
2. **Checkpoint:** send me the cause, with file:line, and the fix you plan, by SendMessage to main. Then go on, unless I disagree.
3. **If the cause is in the solver's foam or in the swash itself,** rather than in how the band is drawn: stop at the checkpoint, and change no physics.
4. **The fix lives on this branch only.** His ride build stays untouched.
   - It may change what `?foamBody=band` draws only where an entry leaves the water.
   - Everywhere else the band must be unchanged. Prove that with a pin over its entries on water, or a pixel diff away from the shore.
   - `?foamBody` stays off by default and pinned off online, as today.

## Evidence to return

- **The cause**, with file:line.
- **The count, before and after.** State your definition of "past the water's edge"; W4 used drawn 5 m or more past it. Give the share of steps with such entries, and the longest entry, for:
  - B at Big, seed 1, over the same 751 steps;
  - B at his Practice sea, seed 1, including the bars' run-up.
- **Pictures from his camera**, before and after, at the same sea times. His camera is round G13's fit of his 23:24 frame (eye −41.9, 120, 130; yaw 158°, pitch −33.5°, fov 56°).
  - Big seed 1 at sea times 366.3 s and 383.9 s, W4's frames.
  - One set on his Practice sea.
  - Optionally a crop of each fault.
  - W4's stills script, `docs/research/canyon-middle-2026-12-12/stills.mjs` on `claude/canyon-middle`, is a model you may copy.
- **Tests:** the band's tests, the probe and the touched files pass, and `tsc -b` is clean. Leave the `SurfZoneSimulation` test "spills at the Canyon at every size" out of quick checks; it runs past 4 minutes.
- **The band's frame cost, before and after,** at his address (High, his camera).
  - This needs a quiet timing window.
  - Ask me for it, and run no fps test while other solver or browser work runs. W4's solver runs end near 06:00 UTC.
  - Report the frame rate and the sea's speed.
- **The hand-back:** a signed section in `docs/research/foam-edge-g14/README.md` with all of the above.
  - List any edit needed in round G11's record or another living doc.

## Rules

- **Model and effort:** Opus at high effort, for a diagnosis with open causes.
- **Worktree:** `<scratch>/wt/foam-edge`, with `node_modules` symlinked from the main checkout.
  - The symlink shows as untracked; never commit it. Add files by name and never use `git add -A`.
  - Never write in `.claude/worktrees/`.
- **Commits:**
  - Commit with a message file, with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/foam-edge"` and check it with `git ls-remote`.
  - No local paths in committed text.
- **Ports:**
  - Use dev servers on 5243 (and 5244), and CDP on 9423 and 9424.
  - Never use 5193–5195 (his) or 5241/5242 and 9421/9422 (W4).
- **Load:** at most 2 game or solver processes at a time while W4 runs.
- **No downloads.** Every test runs on the Canyon.
- **Writing:** plain, short sentences. Record no personal details about him.
