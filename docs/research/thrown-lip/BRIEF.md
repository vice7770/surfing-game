# T6: the thrown lip on the live pool sea (brief)

*Coordinator: Claude Opus 5.5, 2026-12-01, about 20:40 UTC. The wave track, one builder.*
- **Branch:** `claude/thrown-lip`, from this brief's commit. Main `1a29a6c7` + the Rapier study + the advisor's consult `5f754045`.
- **Worktree:** `.claude/worktrees/thrown-lip`.
- **Builder:** Opus at **high** effort. `CLAUDE.md` asks for high on an implementation with open causes, and this one has three: rows may starve, the breaking may count the jet's energy twice, and the release table is new.

## The owner's question and rulings

Vicente asked for "a dynamic alternative to tube placemenent of the Basilisk approach". When the wave reaches its curl, points leave the existing wave, a function gives their path, and water is drawn over them to make the tube. **Wave pool only** ("is more stable"). On 2026-12-01 he reopened the wave track on it, and ruled three things:

1. **The launch speed may be measured** (rule 11, standing handoff). The conditions:
   - it comes from the Basilisk cases and published measurements;
   - the lip's water and momentum leave the sea through the ledger, so nothing is created;
   - g stays 9.81;
   - any other force is a named real force with its reaction.
2. **The hybrid** ("Yes, the hybrid (Recommended)"). Our sea cannot make the face: its Kennedy onset holds it at about 23° (consult §2).
   - For the last 1.6 s before the throw, the case gives the face and the root, as the swept barrel does.
   - From the root on, the lip is live. Rows are released by the measured table and fly at g. They take their water and momentum from the sea, land, and strike the rider.
3. **The release table follows the cases' own rows** ("Yes, the cases' rows (Recommended)"). Each row leaves at the time, place, speed and rise the case measured, Froude-scaled. That includes late rows at 1.2–1.6 C on the weak beds.

His standing rules apply (standing handoff, top). The ones that matter most here:
- **Rule 1, seatbelts:** `tsc`, the suites, the Canyon bytes, the default game byte-identical, no unpaired force.
- **Rule 2, physics only:** no hidden motor, and every force with its reaction.
- **Rule 3, his ride decides.** No wave round ships without it.

## Read first

- [The advisor's consult](../water-physics/thrown-lip-consult.md). **It is the design.** §3 is the launch, §4 the rider, §5 the code map, §6 the bars and §7 the stops.
- The thread in [ONBOARDING.md](../water-physics/ONBOARDING.md), "The thrown lip on the live pool sea".
- [Prototype D's report](../water-physics/notes/round7-wave-methods/D-report.md) (what tuned steepening did) and the 2026-11-12 ranking ([README](../wave-strategy-alternatives/README.md), D4 and T6).
- The swept barrel's machinery that F1 reuses: `tubeForm=early`, C2 `?wave=library`, `BreakingFront`, `sliceClock`. The knowledge base's c2-step5e notes.

## The build, in three phases with stops

**Phase 1: the release table** (offline, no game code).
- **Input:** the cases' library and velocity files (`lip_lib.py`, the `pool-tube-runs*` and `pool-tube-flow/data` sets).
- **Per case, frame by frame from the face going vertical to touchdown:**
  - the water added to the jet beyond its root;
  - the root's place;
  - the water velocity there.
- **Froude-scale it per station.** This is the measured rule. Use the cases' rows as they are (ruling 3).
- **Correct the yardstick for surface tension** (Bo 1000 adds a 2–3 m/s pull-back sea water lacks; consult §1). Do not add the force.
- **Return:** the table, the script, and a check that re-flying the rows at g lands within the consult's 0.0–0.22 s of the case.

**Phase 2: T6, headless, behind a URL switch** (off by default; pinned off online this round).
- **The hybrid (F1):**
  - the case's face and root over the last 1.6 s, swept per station;
  - stations every 0.5 m on the sub-cell crest line, with clocks fitted over 2 m (`sliceClock`);
  - onset at the swept barrel's throw, where `breakerForm` says jet.
- **Rows:**
  - released from the root by the table;
  - flying under g = 9.81 only (a code check);
  - landing through today's `land` and `deposit`.
- **The ledger** (`drawFromCrest`):
  - mass and horizontal momentum exact at every launch, strike and landing;
  - the part of V·u_L the crest's forward flow cannot supply is the jet's thrust, with its reaction placed on the crest's water column within ±H of the station, by depth (consult §3);
  - zero clamps and zero unplaced momentum;
  - starved water counted, under 5 %;
  - vertical momentum to the bed, stated;
  - energy reported at each launch, never gated.
- **White only where and when a row lands**, never by age in the air. `FOAM_AGE` must not apply to this sheet.
- **The harness:** a rolldown-bundled probe like `c2-step5e-face.ts`, at `?poolSize=ref`, against `big` L13 and its L14 Bo 4000 rerun.
- **The bars are the consult's §6 table, as written there:**
  - the lip path;
  - the face, ≥ 60° for 0.5 s, read on the surface the rider meets;
  - the tube at matched stages 0.4 / 0.6 / 0.8;
  - the jet water;
  - the neighbours;
  - the ledger;
  - the cost, measured on this machine and not a gate;
  - g only on flying points;
  - clear water until touchdown;
  - energy reported.

  The pool's crest is oblique to the grid, so the plain run is also the staircase test.
- **Register before the first T6 run** (`REGISTRATION.md` in this folder): the bars, your predictions, and what would stop you.
- **Stop and report if a bar fails.** Do not tune a constant to pass. Diagnose and name the cause instead. Its likely places are §7: starvation, the double-counted breaking energy, and the release table.

**Phase 3, only if T6 passes: ready for his ride.**
- **The drawn sheet and the collided sheet are the same triangles,** with stable ids (`LipSheetMesh`).
- **The rider's strike keeps `resolveLipContact` as it is** (`AttachedRider.ts:3280-3333` on this branch). Change only its inputs:
  - the struck mass is the water the body part intercepts, ρ·thickness·area, in place of `LIP_CONTACT_FRACTION`'s 5 %;
  - keep the 8 m/s cap;
  - the swept contact keeps only the root and face, so nothing strikes twice.
- **Report the default knee bed and `?poolFloor=ledge` side by side.** The knee bed is a weak plunger (consult §7.7).
- **Give the address he should ride,** and a few still frames of the drawn lip from the browser pane, in your own tab.
- **The seatbelts:** `tsc`, the suites, the Canyon bytes, the default game byte-identical (the switch off), and no unpaired force.

## Limits

- Wave pool only. Do not touch the Canyon or other spots' behaviour, or the surfer's balance.
- At most **2 game processes** at a time. A surfer builder is running beside you, and the machine total is at most 8.
- Never read or edit other worktrees.
- Raw data goes to `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/t6/`.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Stage only your own paths. Never `git add -A`, never `node_modules` (a symlink here).
  - Push with `git push origin "HEAD:refs/heads/claude/thrown-lip"` and check it with `git ls-remote`.
- No PRs and no merges. Those are Vicente's.
- No downloads without his OK.
- The repo is public, so put no local paths in committed text.

## What to return

- **`docs/research/thrown-lip/README.md`:**
  - what was built;
  - each bar against its result, with the input, sample, time and frame of every number;
  - the ledger's totals;
  - the cost;
  - what failed and why;
  - for Phase 3, the address and the frames.
- **Your hand-back:**
  - the branch head;
  - the bars, pass or fail;
  - the plain verdict;
  - what needs his decision;
  - what is not done.
