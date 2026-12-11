# G10: fresh foam's brightness, ready for his eye, and the see-through water's edges (brief)

*The coordinator (Claude Opus 5.5), wave and look track, 2026-12-11, about 10:54 UTC.*

## His question

- On 2026-12-11, about 10:45 UTC, Vicente was offered this work:

  > Fresh foam is drawn too white (0.84; real foam is about 0.50), and the see-through water has stair-step edges.
  > Fixes both behind new switches, off by default, for your eye. Uses the browser and GPU for pictures while it runs.

  At about 10:50 UTC he answered: "i like those 2 oprions too, work on all at the same time if possible".
- On 2026-12-10, about 00:40 UTC, after riding the seven look switches, he said: "keep all switchs". So every existing switch stays exactly as it is. This round adds; it replaces nothing.

## A correction to the offer: the fresh-foam fix already exists

- `?foamAlbedo=on` (C2 step 5i) already caps fresh foam at the sourced 0.50. `?foamAlbedo=bubbles` (step 5j) grades it by bubble layers. Both are in `src/scene/water/foamAlbedo.ts`, with their records in `docs/research/wave-strategy-alternatives/c2-step5h.md`, `c2-step5i.md` and `c2-step5j.md`.
- **He has never ridden either.** Step 5j's "Next, in order" puts his ride of `?foamAlbedo=on` first, with `bubbles` in the same sitting, and says everything after it waits on that ride. G5 (`claude/water-look`, `docs/research/water-look-g5/README.md`) noted that `?foamAlbedo=on` turns the foam grey (its sheet 2). Step 5h predicted that first reaction: real whitewater beside lit water is often the darker thing in the frame (his own photograph measured 0.75, against ours at 1.31).
- **So for the foam this round builds no new switch.** It makes the existing ones ready for his ride and measures the two open items that need no new code.

## Base and branch

- **Base:** his ride build `claude/ride-look-legs` a8cabeee. It carries all eight look switches, the sea guard and `rippleKeep`. His Canyon seabed pick is `bedFade=flat`.
- **Branch:** this branch, `claude/look-g10`. Work in the worktree the coordinator names in the dispatch.
- **Dev server:** port 5198. Ports 5193 and 5194 are his.

## Part 1: fresh foam, ready for his eye (no new code)

1. **Check that today's ride build still draws each switch as its record says,** with `?thinFoam=on` off and on:
   - `?foamAlbedo=on` as step 5i recorded it;
   - `?foamAlbedo=bubbles` as step 5j recorded it.
   - If either has drifted, say where and why.
2. **Make one comparison sheet for his ride.** Use the Canyon (Big, `vb`) at dawn, midday and sunset, from the paddler's, behind and side cameras.
   - **Columns:** today, `foamAlbedo=on`, `foamAlbedo=bubbles`, each with his `thinFoam=on`.
   - **Per still:** add a measured row with the within-frame ratio (broken water against flat water, in linear light, as step 5h measured it) and the near-white share.
   - **Address:** give the exact address for his ride: his full address plus each value.
3. **Measure the aged end's turn** (step 5j's next item 2). Run a few legs of the same frame at a few values of `FOAM_REFLECTANCE.aged` below 0.18. Find where lowering it stops darkening the lace (the water's floor).
   - This is a dev-page setting for stills only. Ship no constant.
4. **Test the flat water's named suspect** (step 5j's next item 4). Ours reads 0.80 of the photograph. Measure how `RICH_WATER.reflection` (0.5 today) moves that ratio, again as stills legs only.
5. **The open motion check** of `?thinFoam=on` (G5's "not done"):
   - a frame sequence of at least 2 s at 30 frames a second on the Canyon inside;
   - check it for pulsing or crawling.

## Part 2: the see-through water's edges (new value, off by default)

- **The flaw:** G6 (`claude/water-look`, `docs/research/water-look-g6/README.md`; `src/scene/water/seeThrough.ts`, `LAYER_SCALE` 0.5) leaves a stair-step about 2 px wide on a thin part's outline at 1280 × 720 (sheets 1, 2 and 6).
- **The candidates G6 named:** a smoother upsample, or a full-size layer at High and Ultra. The layer costs at most about 1 ms at Ultra now.

1. **Measure the steps** on G6's cameras, at 1280 × 720 and at his screen's size (1512 × 982).
2. **Build the fix** as a new value of the same switch, `?seeThrough=smooth`, or a companion switch if the code's pattern needs one.
   - `?seeThrough=on` stays byte-identical.
   - Try a depth-aware or edge-aware upsample of the half-size layer first.
   - Use a full-size layer at High and Ultra only if the upsample can't remove the steps.
3. **Stills:** G6's sheet 1, 2 and 6 cameras, `on` against the fix, with zoomed crops of the outline. Add a measured row for the step's width.

## Checks

- **Rule 1:** with every switch off, the pictures and the sim are byte-identical to the base (G1's hashes).
- **Code:** both `tsc` configs exit 0. The touched tests and any new ones pass. `lookSwitches.test.ts` covers the new value: off by default, pinned off online.
- **Frame rate (his rule 16):** every preset reaches 60 fps on the Canyon on his M4 Pro with `?seeThrough=smooth` on. So does his full address with it, at the screen's cap. Use `npm run survey:fps`, with the method in `claude/ripple-keep` 3fd6fda7's README.
  - **Ask the coordinator for a quiet window before any frame-rate run.** Other rounds run game processes beside you and would skew it. Stills can run at any time.
- **Processes:** at most 1 browser game process at a time outside the frame-rate window.

## What to hand back

- **The README,** in `docs/research/water-look-g10/`:
  - "For Vicente" first, in plain words: the sheets to look at and the addresses to ride;
  - then the checks, the measured rows, the fix, the frame rate and what is not done;
  - each claim marked [M] measured, [I] inferred or [S] sourced;
  - your signature under your own heading, with the UTC time.
- **Sheets:** PNGs in the record, sized like G5's and G6's and named in the README.
- **Push:** `git push origin "HEAD:refs/heads/claude/look-g10"`. Verify with `git ls-remote` and name the head in the hand-back.

## Rules

- **Scope:**
  - Drawing only: no physics, no defaults.
  - No merge into his ride build; that is his word.
  - No new foam switch before his ride.
- **Effort is high,** because the edge fix's method is open and the foam checks span three earlier rounds.
- **Git:**
  - Never `git add -A`, never a bare `git stash`.
  - Never commit `node_modules`. The worktree's `node_modules` is a link to the main checkout's, and git shows it as untracked.
  - Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Writing:**
  - Run `date -u` in its own call before writing any time.
  - No local paths in committed text.
  - Don't name other games.
- **Usage:** the weekly limit read 0 % at about 10:20 UTC. If it passes 99 %, start nothing new, and commit and push what you have with notes.
- **Stop and ask the coordinator** if a premise above is wrong, or a fix would need more than drawing code.
