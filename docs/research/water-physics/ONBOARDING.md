# Water physics advisor: onboarding

Written 2026-09-30 (evening), when the advisor moved to another machine; brought up to date on 2026-10-03, when the work moved again (see [the handoff](../../superpowers/handoffs/2026-10-03-all-pending-work.md)). It is for whoever takes over the "Water physics research" role: a new Claude session, or a person.

Read in this order:
1. this page;
2. [README.md](README.md), for the owner's standing decisions and the page index;
3. the newest rows of [consult-log.md](consult-log.md).

[HANDOVER.md](HANDOVER.md) is the history before this page.

## The role

- **What it covers:** research and advice on how the game's waves break: the face, the lip and its jet, the tube, whitewater, foam, spray, and the view underwater.
- **Values:** every value is sourced (a measurement, a simulation or a paper) or marked provisional.
- **Findings go to the owner first.**
- **Consults:** other sessions ask before settling a shape. Answer with sourced values and what the player will see, and log every consult (see the rules below).
- **Limits:** the advisor doesn't edit game code and doesn't merge. Throwaway prototypes are fine for images and measurements, but are never merged.
- **Session name:** call the session "Water physics research", so other sessions on the same machine can find it with ListAgents.

## Where things are

- **Repo:** `vice7770/surfing-game`.
  - The advisor's branch is `claude/water-physics-advisor-local` (PR #82).
  - Once #82 is merged, work from main on a new branch.
- **This folder:**
  - one page per topic (the index is in README.md);
  - `consult-log.md` and `sources.md`;
  - `notes/round1-…` to `notes/round6-…`. Round 6 is the Basilisk work, with `data/` and `img/`.
- **The live doc:** the Claude Doc "Wave Physics Research", https://claude.ai/code/artifact/5eca44ce-d128-48b3-916d-6fcb8ea94624, with one tab per page.
  - Editing it needs the docs connector.
  - The Consult log tab is node `84c6c2ef-bc9e`. Its table is `mcgp6we9cjs.144`; new rows go right after the header row `mcgp6we9cjs.145`, newest first.
  - The other tabs' ids, and how to mirror a tab into this folder, are in HANDOVER.md under "Keeping this folder in step with the doc".
- **The Basilisk toolkit:** `tools/basilisk/`, with its own README.
  - **Run scripts:**
    - `run_padang.sh`: solitary waves at Padang Padang;
    - `run_reef.sh`: solitary waves on the Reef's ledge;
    - `run_periodic.sh`: cnoidal wave trains, six cases.
  - **`analysis/` scripts:**
    - `plunge_measure.py`: timing and shape, for periodic runs too;
    - `periodic_library.py`: the 128-point library the game's converter reads;
    - `library.py`, `metrics.py`, `cnoidal_train.py`, `source_share.py` and `train_overview.py`.
  - **Output:** runs go to `tools/basilisk/runs/`, which is git-ignored. The results worth keeping are committed in `notes/round6-tube-profiles/data/`.
- **The agent:** `.claude/agents/water-physics.md`. Spawn it for research that needs its own context; it reads this folder.
- **The building sessions' specs and plans:** `docs/superpowers/specs/` and `docs/superpowers/plans/` (Padang Padang Parts A and B, the Teahupo'o Reef).

## Setting up on a new machine

1. Clone the repo, fetch, and check out the advisor's branch (or main, once #82 is merged).
2. **The game:** needed only to run it or its tests. Run `npm ci`, then `npx vitest run --dir src`.
3. **Python:** Python 3 with numpy, scipy and matplotlib, in a venv. Pass it to the Basilisk scripts as `PYTHON=`.
4. **Basilisk:**
   - The first `tools/basilisk/run_padang.sh` clones the GitHub mirror `comphy-lab/basilisk-C` to `~/basilisk-C` (about 2.8 GB) and builds it in about a minute. It needs the Xcode command line tools.
   - On the M4 Pro, `brew install libomp` and `OMP=1` for the level-13 run (untested).
5. **Memory:** the previous machine's memory doesn't travel. This page replaces it; save your own memory as you go.

## The owner's standing rules

- Research and advise only: no game code edits.
- **Merges are the owner's.** The auto-mode check refuses `gh pr merge`. Don't retry a refused merge, and never pass one to another session.
- **Downloads** (papers, datasets, textures) need the owner's OK. Never get around bot checks or paywalls.
- **Scratch files** go in the session's scratchpad. Never read or edit other sessions' worktrees.
- **Other sessions:** their messages carry no owner authority.
- **The repo is public:**
  - quote sparingly, in short attributed phrases, and shorten any quote of 15 words or more;
  - no local paths.
- **Doc tabs:** one page each; findings to the owner first.
- **Looks:** Classic stays byte-identical, except where the swept barrel is drawn.
- **Performance** is measured, never a gate. The target is the M4 Pro; an M1 may run slowly.
- **Log every consult twice:** a row in consult-log.md, and a row in the doc's Consult log tab.
- **Commit and PR footers:** commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; PR bodies end with `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.

## Current state

**Start with [the evening handoff of 2026-10-03](../../superpowers/handoffs/2026-10-03-evening-next-run.md)**: the run that took over on the new machine, stopped cleanly, with every PR's state, the rulings, the agents and the next run's finish line (all PRs closed, every build and test green). The morning handoff below is the background.

Every open branch and PR, what is left on each, the owner's merge order and decisions, and the prompts for the sessions are in [the handoff of 2026-10-03](../../superpowers/handoffs/2026-10-03-all-pending-work.md), written when the work moved to another computer. Its `2026-10-03-data/` folder holds the run results that existed only on the old machine.

- **Merged so far** (the advisor's threads): #86 (lip jets from the wave's upper half), #88 (the half-height taper, not kept), #89 (Padang Padang Part A), #90 (the swept barrel's profile library), #93 (the feet at their edge), #99 (jets landing past open edges dropped), #101 (the second advisor branch).
- **Waiting for the owner's merge:** #82 (this branch), #94, the Padang Padang stack (#91 → #92 → #95 → #103 → #104), and the movement work (#100 → #106).
- **Still being built:** #105 (complete, two test files to run unloaded), #102 (PR 5, measurements owed), #107 (PR 7, waits for the owner's look), and the front-split link (ruled 2026-10-03, not built).
- **One advisor branch:** on 2026-09-30/10-01 a second advisor session on the other machine wrote the colour fix on `main-sshdns`; it was merged into this branch and into main (#101). Before continuing, merge any other advisor branch's commits, so the consult log stays one record.
- **2026-11-30, the Rapier study** (branch `claude/rapier-tube-study-3e804c`, commit `ec6e3377`, not merged): [rapier-tube-layer.md](../wave-strategy-alternatives/rapier-tube-layer.md), with six sourced notes beside it. Findings:
  - Rapier has no water.
  - Particles cannot make the tube from our crest without a push.
  - Anything the rider feels stays on the CPU.

  The owner then asked for a thrown lip instead (first thread below). His page: https://claude.ai/artifact/ERhuqDt43kk44mnQgRQYWz.

## Threads to pick up

- **The thrown lip on the live pool sea** (the owner's direction, 2026-11-30; reopened 2026-12-01, branch `claude/thrown-lip`).
  - **What he asked for:** "a dynamic alternative to tube placemenent of the Basilisk approach ... When the wave reachs its curl stage, the particle or other library is added to the existing wave and with a func calculates its trajectory to simulate a wave tube", drawn as water.
  - **Site:** the wave pool only ("is more stable"). No Canyon, and no other beach. On 2026-12-02 his plan added the Canyon's
    reef section as a later step (see "His plan for the wave track" below).
  - **What it is:** prototype D ([D-report.md](notes/round7-wave-methods/D-report.md), 2026-10-01) run on the live sea. That is route D4 and test T6 of the [2026-11-12 ranking](../wave-strategy-alternatives/README.md).
  - **Design to test.** The launch values are sourced, not tuned.
    - **When:** at each crest station's onset, where `breakerForm` says jet.
    - **Launch:** points leave the crest at a measured speed: the cases' 0.93–1.08 C median, peak 1.08–1.23 C (the library jet speed, below); Erinin et al. 2023 give 1.1–1.3 C. Thickness and jet water also come from the cases: the tip is about 0.045 H, and the jet holds 0.12–0.19 H².
    - **Flight:** under g = 9.81.
    - **Ledger:** the points' water and momentum leave the sea through `PlungingLip`'s ledger.
    - **Drawing:** a clear-water sheet mesh runs through the points, in rows by launch time and stations along the crest. It turns white only at touchdown (ruling 36).
    - **Rider:** collides with that same sheet on the CPU, in float64, in the same step. The lip's strike keeps today's inelastic exchange (`src/physics/AttachedRider.ts:3272-3330`).
  - **Risks:**
    1. **The face.** The pool's sea holds 13–18°. The cases are 24–31° at 1–1.6 s before the throw and 64–90° at it (ruling 17). A lip over a gentle face makes a low, flat cavity. D reached only 65°, and its steepening was tuned.
    2. **The fall.** The cases' tips fall at 0.58–0.71 g, so a ballistic lip at 9.81 may land early. Name the missing force (the feed from the root, or pressure) and add it as a real force with its reaction. Never weaken gravity (do-not-retry: D4's fitted 0.65 g).
       **Answered 2026-12-01** ([thrown-lip-consult.md](thrown-lip-consult.md) §1): no force is missing from the flight. The 0.58–0.71 g is a fit to the tip landmark, not to water. Water still in the crest's root is held by the crest's pressure gradient. So model the hold by when each row is released, and let flying points feel g only.
    3. **The staircase.** D showed steps between columns on an oblique crest. Launch from stations along the crest line, not from grid columns.
    4. **Rule 2.** Our crest water moves at only 0.3–0.55 C ("The solver's crest gives no roof", consult-log 2026-11-03), so the launch speed is a measured rule. The owner decides whether that counts as physics, as the swept barrel's Basilisk shapes do.
  - **The deciding test (T6, updated).** Run it headless first, in one process slot: the pool's live sea plus the thrown lip, against the pool's level-13/14 cases.
    - **Bars:**
      - lip path within 0.1 s and 0.3 m;
      - face ≥ 60° for 0.5 s;
      - tube area within ±0.05 H², width ÷ length within ±0.1, tilt within ±5°;
      - jet water between 0.10 and 0.22 H²;
      - neighbouring stations within 0.05 m (provisional);
      - momentum ledger exact;
      - cost measured on the M4 Pro, with 2 ms as the target.
    - **Staircase run:** if the pool can take an oblique feed (the 11-12 plan's T3 used two directions 15° apart), add one.
    - **After it passes:** a URL switch, off by default, with the default byte-identical. Then the owner's ride; no wave round ships without it.
  - **His calls, answered on 2026-12-01 (about 19:55 UTC), through the coordinator's questions:**
    - **When:** now. He asked "can we start on the previous wave work we discussed" and chose "Thrown lip (the tube)" over the waves' speed. The wave track is open again, beside the surfer track.
    - **The launch rule:** "Yes, measured (Recommended)". The question was whether the lip may leave the crest at the speed measured in real breaking waves (about the crest's own speed) although our sea's crest water moves at a third to a half of that. The option's terms:
      - the speed comes from the Basilisk cases and published measurements (about 1.0–1.2 C);
      - the lip's water and momentum are taken out of the sea, so nothing is created;
      - gravity stays 9.81;
      - any other force is a named real force with its reaction, like the swept barrel's Basilisk shapes.
  - **His two further calls, 2026-12-01 (about 20:30 UTC), on the consult's §8:**
    - **The hybrid:** "Yes, the hybrid (Recommended)". Our sea's breaking onset holds the face at about 23° (§2 of the consult), so for the last 1.6 s before the throw the case gives the face and the root, as the swept barrel does. From the root on, the lip is live: rows are released by the measured table, fly at g, take their water and momentum from the sea, land, and strike the rider.
    - **The release table:** "Yes, the cases' rows (Recommended)". Each row leaves at the time, place, speed and rise the case measured, Froude-scaled, including late rows at 1.2–1.6 C on the weak beds.
  - **T6 run 2 (2026-12-01, `3a746351`) failed on the frame,** and the builder stopped. The drawn crest ran at 7.29 m/s against the case's 5.39.
    The advisor's addendum ("T6's frame", `e3a331c0`) found two causes that feed each other:
    - the swept barrel's face anchor catching up after the throw (about 0.8 m behind the sea at the throw);
    - the thrown lip's own early landings pushing the sea's face.

    With the lip off, the sea's crest runs at the case's pace (5.54 against 5.47 m/s). The coordinator reran that probe and got the
    same numbers.
  - **His call, 2026-12-01 (about 22:40 UTC):** "Yes, Basilisk's pace (Recommended)". After the throw the drawn tube moves at the
    case's own pace, and the rows keep their measured speeds. The tube's face then stays where it was at the throw (typically about
    0.8 m behind the sea's face) instead of catching up. A new join bar limits how much that gap changes. This applies under
    `?thrownLip=on` only.
  - **Runs 3 and 4 and the controls (2026-12-01, `a4fd3a56`, `af109e94`):** the case's pace holds (the drawn crest is 1.02× the case's),
    but the join fails. The sea's face runs ahead of the case's face, even with no rows (seam 0.52 m), and the rows push it further
    (seam 0.74 m, sea crossing 6.0 m/s). Every row lands behind the sea's 0.3 H crossing, on its face. The advisor's join addendum
    ("T6's join", `853524c7`) found no design within rules 2 and 11, and its cause is §2's gentle bore. Two lessons:
    - **The right join bar is the floor lift** (the seam), not the gap change. With `tubeForm=early` the seam blend draws and collides
      the tube's floor at the sea's height wherever the sea stands above it.
    - **The case's jet lands at the foot of its own face,** 0.75–1.05 m ahead of its 0.3 H crossing at h0 4.5 m.
  - **STOPPED, his call (2026-12-02, about 00:10 UTC):** "Stop it, keep the parts (Recommended)". Today's swept barrel stays.
    - **Kept on this branch (until his word to merge it, below):**
      - the release table and its tool (`docs/research/thrown-lip/`), with the 0.356 s hold, and the finding that the weak beds
        form no sheet before first contact;
      - the probe's join, seam and landing-split readers, to read today's barrel's floor lift first;
      - `ThrownLip.ts` and the frame code (`CrashCurve.caseFrame`): the frame alone turns a 0.06 m seam into 0.52 m. They run only
        in the Thrown lip choice (below) and under `?thrownLip=on` with `?poolSize=ref`.
    - **A possible later round, his call:** port the exact ledger and the thrust placement (`ThrownLip.take` and `thrust`) into
      `PlungingLip.drawFromCrest`, where the momentum the rings cannot give is only counted today. Behind a switch.
    - **Do not retry** the thrown lip on this sea without a sea that makes its own steep face (§2: the Kennedy onset holds it at
      about 23°). The hybrid's join cannot close, whichever frame the rows fly in.
  - **The pool's Thrown lip choice, for main (2026-12-02, his word, about 00:20 UTC):** "from the wave stand point, is it possible
    for you to work overnight and merge that work into a main. Add that wave as a option in the pools option for waves". Built
    from [BRIEF-option.md](../thrown-lip/BRIEF-option.md) (code `d0ab5a3d`; the report is the thrown-lip README's "The Thrown lip
    choice").
    - **What it is:** the Wave Pool's Waves row reads Training, Barrel, Thrown lip (`'thrown'`, experimental, solo only). It is the
      Barrel at its two sizes, with `THROWN_LIP_CHOICE` set through the config: the lip, the `big` case and `tubeForm=early`'s
      parts. The lip is drawn and struck as one sheet, and turns white only where its rows land. Rows land on the drawn surface,
      so no landing adds energy.
    - **Its limits, as T6 measured:** the tube is small at both sizes (a rider does not fit), and the seam, about 0.6 m, stays at
      the wave's foot. The join is not fixed.
    - **Rule 1's seatbelts, checked by the coordinator:**
      - `tsc` clean, app and server;
      - the whole suite, 406 files in five parts, all passed on the final source;
      - the byte probe identical to main `1a29a6c7` for the Canyon, the default pool and the Barrel at both sizes;
      - the ledger exact at every launch, landing and strike.

      Online rooms neither offer it nor run it.
    - **The merge is his word.** The coordinator merges this branch into main after these checks; the pickup on
      `claude/ride-everything` records it.
    - **Merged** (2026-12-02, about 03:05 UTC): main `69d84f85`, a fast-forward.
  - **His first look, from films (2026-12-02):**
    - **How the films were made:** the dev recorder's watch mode (`src/dev/rideRecorder.ts`), with a local patch that is not
      committed. The stock recorder cannot take the Waves choice, and its watch camera waits for `PlungingLip` parcels, which the
      thrown sheet does not throw. The patch aims at the sheet's points and raises the camera.
    - **No ride film:** main's surfer falls within 0.6–1.4 s from the pool's face and trough starts, so the recorder saves no ride.
    - **His words** (about 12:40 UTC): "the speed and consistency looks good. But the wave is really rough, can we work on the way
      it looks".
  - **His plan for the wave track (2026-12-02, about 12:45 UTC):** "my idea was to work on a stable wave in wave pool, then in the
    canyon beach add a tube in the reef section. SO the wave will be spitting then it will star a tube function based ont he
    conditions of the beach". Earlier in the same exchange: "support also inconsistent tubing ... Not right now but maybe a func
    that supports that".
    1. **Now:** a stable, good-looking tube in the Wave Pool (the Thrown lip choice).
       - **The look consult** (`docs/research/thrown-lip/look/README.md`): the rows pleat, the cut stands the root up as a box,
         and old joins make long flat panels.
       - **Look round 1** (`claude/lip-smooth`, on his "Yes, start it"): A + B + C behind `?thrownSheet=smooth`, off by
         default. Built and checked, and rule 1 is complete. Folds 11.1 → 2.5 % (the 2 % bar is missed: the drawn tube's slices
         swing), row turn-backs 0.9 %, slivers 0.7 %. The ledger stays exact. The rider gets fewer, bigger strikes for the
         same total. A large dark navy wedge stays on the smooth sheet, and its cause is not found.
       - **Merged on his word** ("Yes, merge it", about 20:43 UTC): main `62510505`, a fast-forward from `69d84f85`. The
         switch stays off by default.
       - **The dark wedge round** (`claude/lip-wedge`, on his "Yes, find the cause" and "continue with all the work dont wait
         for my feedback", 2026-12-03): the wedge was the sheet drawn nearly opaque in deep-water navy (`richLipBody`), with
         no light through it from these views; not round 1's. The fix, `?lipShade=slab` (off by default), draws the sheet as a
         slab of the pool's water, so the wave behind shows through. Only drawing changes. Rule 1 is complete. The lip may now
         read too faint (no refraction, no torn edge).
       - **Merged on his word** ("Yes, merge it", 2026-12-03, about 10:07 UTC): main `ef78cb8f`, a fast-forward from
         `62510505`. `?lipShade=slab` stays off by default.
    2. **Later, his call when:** the Canyon's reef section. The wave spills, then a tube function driven by the beach's conditions
       (swell, tide, wind) makes the tube, so the tubes differ from wave to wave.
    - **Read before planning step 2:** the Canyon's reef bowl is the one place where our sea plunges by itself (20–30 m of crest;
      the Rapier study), which is what the "Do not retry" line above asks for. Two records of that bowl from 2026-10-23 conflict;
      settle them first.

- **Medium's fast throw fronts** (the front-split runs on #105's base): 11 of 44 fronts throw at 20 m/s or more. In 6 of them the joins peel at only 4–17 m/s while the throws go 28–134 m/s, and most aren't jumped. The hypothesis: between the join (the solver's fresh onset, deeper) and the throw (the Navier–Stokes vertical depth, shallower), the crests refract toward the contours and reach the throw depth together. Check each fast front's throw times against its joins and η before ruling. If confirmed, a throw follows its join by the library's own lag, in time.
- **The fresh test:** rise ≥ 0.65 in the crest's segment never fired for 80 % of ordinary joins on Small. Don't use it as a gate anywhere without first checking what it measures.
- **The library's jet speed (settled 2026-09-30):** normalised by each case's own crest speed, the four cases throw at 0.93–1.08 C (median horizontal), peak at 1.08–1.23 C, and fall at 0.58–0.71 g. That's the low end of Erinin et al. 2023's 1.1–1.3 C, falling close to free fall; the Small periodic case is the slowest. The level-13 runs should nudge them up; recheck them then.
- **Wave Lab max's one-cell troughs (from 20°):** numerical. If the owner wants them traced, first check the dispersive mask at each dip: the mask interface against the onset trigger.
- **The Wave Pool** (the Movement mapping prototype, #106): settled on 2026-10-01. A finger reef with a ramped crest, 71° arms easing to 65°; rides of 18–21 s a side at about 55°; 12 of 12 of the smallest waves break at the tip. The approach as built (the finger's faces running on seaward, two ridges before a 1:2 blend into the 9 m feed) is kept as Mead's focus; the step reflects at most 0.17 of the amplitude, into the absorbing zone.
- **The Reef, the owner's calls:** raise the jet ask from 0.47 to about 0.55–0.6 H² (the periodic Basilisk runs) and the source's cap to about 0.3; keep the tube and lip (the tube 0.43 H², L/W 1.42 and 23°; the lip 0.5 H).
- **Part B follow-ups, ruled but not yet assigned:**
  - residual lace on the curl's lifted face: a face-aligned foam mapping;
  - whitening at the lip's leading edge: with the spray look;
  - the library's underside wiggles: a light smoothing of near-vertical undersides in the converter;
  - the curl's crest light at weight 0: the profile's own horizontal chord, if the seam's contrast shows;
  - Rich's upload size: half floats.

## How other sessions reach the advisor

- **On the same machine:** ListAgents, then SendMessage "Water physics research".
- **Sessions on another machine** can't message across machines unless Remote Control is connected. They spawn the `water-physics` agent instead, or leave the question in a PR comment or the consult log.

## Method notes

- **PDFs:**
  - Extract the text locally and read it; web-fetch summaries have invented tables.
  - With no PDF tools installed, a short Python script works for LaTeX papers: inflate the page streams with zlib and join the `TJ` strings.
- **Basilisk measurements:**
  - Landmarks move one cell at a time, so frame-to-frame speeds are quantized: about 0.33 C at level 12, with outputs every 0.025 √(h0/g). Fit over ±4 frames instead.
  - For periodic runs use `plunge_measure.py`. It takes the local trough ahead as the water level, and looks for the crest only past the steps behind the break.
- **Screenshots:** use the water sheet dev view (see HANDOVER.md). A hidden browser pane runs the game at about 1.5 fps.
