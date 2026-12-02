# The Thrown lip's look, round 1: a smooth sheet, a rounded root, no long joins (brief)

*Coordinator: Claude Opus 5.5, 2026-12-02, about 13:30 UTC. The wave track, one builder.*

| | |
|---|---|
| **Branch** | `claude/lip-smooth`, from this brief's commit |
| **Worktree** | `.claude/worktrees/lip-smooth` |
| **Builder** | Opus, **high** effort |

The branch holds:
- main `69d84f85`;
- the wave track's records;
- the look consult (`0ca9d978`);
- the dev film tool (`4619499b`).

`CLAUDE.md` asks for high effort on an implementation with open causes. The consult did not separate the two possible causes of the pleats: the root's motion, and rows that share a step.

## The owner's words

- **After films of the Thrown lip:** "the speed and consistency looks good. But the wave is really rough, can we work on the way it looks".
- **His plan:** "my idea was to work on a stable wave in wave pool, then in the canyon beach add a tube in the reef section. SO the wave will be spitting then it will star a tube function based ont he conditions of the beach". So this round serves the pool's tube, and it should stay general enough for the Canyon later.
- **His go** (2026-12-02, about 13:25 UTC): "Yes, start it". He was answering "Start the first look round: a smooth sheet, a rounded root and no flat panels?"

## Read first

- **The look consult:** [README.md](README.md) in this folder.
  - The advisor's consult: defects A to I, the round and bars in §2, and the Canyon in §3.
  - The coordinator's check: the advisor's probe was rebuilt byte-identical, and every number reproduced.
- **The choice's report:** [../README.md](../README.md), including "The Thrown lip choice", its choice table and "The coordinator's check".
- **The launch and the rider:** `../../water-physics/thrown-lip-consult.md`, §3 (the launch) and §4 (the rider).
- **The thread:** `../../water-physics/ONBOARDING.md`, with rules 2 and 11 and the "Do not retry" line.
- **The code:**
  - `src/wave/thrownLip/ThrownLip.ts`:
    - the release: lines 361–406;
    - `sheet()`: the joins and one quad per pair of consecutive rows;
    - `forEachContactNear`: half the thickness as the radius;
    - `stepMs` and `sheetMs`.
  - `src/wave/thrownLip/rootCut.ts` (`cutJet`) and its two calls in `src/wave/barrel/sweptLoft.ts`.
  - `src/game/PhysicalMode.ts`: `THROWN_LIP_CHOICE`, and how the `?thrownLip` switch is read (about line 877).
  - `src/main.ts`'s online pins: the list that sets `thrownLip: undefined`.
  - `src/scene/LipSheetMesh.ts`.

## What to build: A, B and C behind one switch

**The switch:** `?thrownSheet=smooth`.
- It is a config field, read from the URL like `?thrownLip`.
- It is off by default.
- It is pinned off online, beside `thrownLip` in `main.ts`.

With the switch off, everything stays byte-identical to today, including the Thrown lip choice itself. The switch works on the Thrown lip choice, and also under `?thrownLip=on`.

### A. Rows at their own times, and a coarser sheet

1. **Release each row at its own table time inside the step.**
   - Place it where its flight from that time puts it at the step's end. Today every row due in a step leaves from the step's shared place.
   - Its water and momentum still go through the ledger, exactly.
2. **Build the triangles on blocks of rows by release time**, about 0.1 τ (about 4 rows), not on every row.
   - The ids stay stable per (station, block).
   - Each block's rows give their water to its triangles, and take back the strike's change by their share of that water.
   - The rider meets the triangles that are drawn: `sheet()` feeds both.
3. **Start the first block cleanly.** Row 0 leaves from the overhang's centroid, 0.15–0.40 m from row 1 (the coordinator's check), so today the tip starts with a jump.

**Measure the two causes of the pleats separately:** 1 alone, then 1 and 2 together. Report both.

### B. A rounded root

- In `cutJet`, round the top corner and the throat corner inside the cut's own box. The radius is about ⅓ of the root's height.
- Keep the middle point on the vertical, so rows still leave from a drawn point.
- Apply it only where `TubeFace.thrown` is set and the switch is on.
- It may only remove drawn water, never add any.

### C. No long joins

- Drop a join when its two stations' throw places are more than about 2.5 station widths apart.
- Or rebuild the joins from each step's neighbours.
- Report any holes that this opens in the sheet.

### Keep it general, for the Canyon later

- Build the sheet by release time and distance, not by the pool table's row index or row count.
- The rounded root must work on any case profile. It must draw nothing where `cutJet` returns false.

### Do not build in this round

- **D:** the slab's drawn thickness. It is his call, after this round.
- **E:** a torn tip.
- **F:** the sea's lace.
- **G:** the spray's colour.
- Nothing about the tube's size or the seam.

## Bars

Measure headless, with the advisor's probe ([sheet-probe.ts](sheet-probe.ts)) and the same settings:
- Big 1.8 m, seed 1, CPU stage 2;
- to 50 s of sea time, read every 6th step.

| Measure | Today | Bar |
|---|---|---|
| Fold edges | 11.1 % | 2 % or less |
| Row turn-backs among the triangulated rows | 17.2 % | 2 % or less |
| Slivers | 20.0 % | 5 % or less |
| Joins over 1 m | 5.3 % | 0 |

- **Running the probe:** bundle it with `npx rolldown <file> -o <out>.mjs --format esm --platform node`, then run `node <out>.mjs 50` from the repo root. One run takes about 1.5 min.
- **Adapting the probe:** it must read the block sheet. Say how you changed it, and keep the "Today" column reproducible.

## Checks to return

- **The ledger:**
  - water, momentum and the strike at float64 round-off, including `worstStrike`;
  - 0 landings that add energy;
  - 0 % starved, 0 clamps, 0 unplaced.
- **The choice table**, reported but not gated:
  - the first landing (0.87 case-s, 6.7 m);
  - the tube readers;
  - the strike impulse (median 6.0 N·s) and the struck mass;
  - the sheet thickness.

  Explain every change.
- **Rule 1's seatbelts:**
  - `tsc` clean, for the app and the server;
  - the whole suite, run to completion in parts. Report each part, and never claim a pass you did not see;
  - the byte probe identical to base `0ca9d978` (the game there is main `69d84f85`): the Canyon, the default pool, the Barrel at both sizes, and the Thrown lip choice with the switch off;
  - no unpaired force.
- **The cost**, before and after:
  - the sheet's ms per step (`stepMs`, `sheetMs`);
  - the page build.
- **The films.** Use the dev film tool, `src/dev/rideRecorder.ts` in watch mode, committed on this branch.
  - The URL is `?inpage&record&spot=pool&size=big&waves=thrown&watch=15`.
  - Film three cameras, each with the switch off and on (`&thrownSheet=smooth`):
    - raised: `side=12&shoreward=8&lift=4`;
    - low: the defaults;
    - front: `side=0&shoreward=14&lift=2`.
  - Keep the same seed for every film.
  - Each film saves stills at 0, 3, 6, 9, 12 and 15 s. For each camera, put the off and on stills side by side in one contact-sheet image.
  - Add one pair filmed in Classic graphics.
  - `&source=<label>` sets the overlay's label.
  - The receiver is `node scripts/ride-video-receiver.mjs <folder>`, on port 5199. Save each film in its own folder under the main checkout's `recordings/lip-smooth/` (gitignored).
  - A 15 s film takes about 2.5 min in a hidden pane. Editing the recorder while a film runs makes Vite reload the page and restart the film.
- **F's two test stills.** Use the raised camera with the switch on:
  - one with Foam set to simple;
  - one with Caustics off.

  Find how the recorder can be given these settings (localStorage or the URL). Report which still loses the lace.
- **What he will see:** a short, plain note for Vicente. He is not a native English reader.

## Limits

- **Scope:** the Wave Pool only. Do not touch the Canyon, the other spots, the surfer's balance, or the online code beyond pinning the switch off.
- **Processes:** at most 2 game processes at a time. Headless runs and the browser both count. The surfer track is running its own rounds.
- **Dev server:**
  - Run your own, on port **5192**, through a launch entry `breakline-lip-smooth` in the main checkout's `.claude/launch.json` (untracked).
  - Never use ports 5184, 5185, 5190 or 5191.
  - Use your own browser tab, and pass its `tabId` on every call.
  - Stop the server at the end.
- **Other worktrees:** never read or edit them.
- **Commits:**
  - Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Stage only your own paths. Never `git add -A`. Never stage `node_modules` (a symlink here).
  - Push with `git push origin "HEAD:refs/heads/claude/lip-smooth"`, and check it with `git ls-remote`.
- **Main:** do not merge or push to main. The coordinator reviews, and the merge is his word.
- **No downloads.** No local paths in committed text: the repo is public.
- **Living docs:**
  - Record your round in [README.md](README.md) in this folder, under your own signed heading, "The builder's round 1". Keep the text above it as it is.
  - Add the switch to the choice section of `../README.md`, described as a switch.

## Hand back

- The branch head.
- Each bar, today and after.
- The two causes of the pleats: 1 alone, and 1 and 2 together.
- The ledger, the choice table, the seatbelts with their results, and the cost.
- The films and the contact sheets, with their paths, and F's two test stills.
- The note for Vicente.
- What is not done.
