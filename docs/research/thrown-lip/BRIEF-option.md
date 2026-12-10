# The thrown lip as a pool Waves option, for main (brief)

*Coordinator: Claude Opus 5.5, 2026-12-02, about 00:30 UTC. The wave track, one builder, overnight.*
- **Branch:** `claude/thrown-lip`, from this brief's commit. It holds main `1a29a6c7` and all the T6 work, ending at `e4f21750`.
- **Worktree:** `.claude/worktrees/thrown-lip`.
- **Builder:** Opus at **high** effort. `CLAUDE.md` asks for high on an implementation with open causes. This one spans the drawing, the rider's contact, the menu and the online rules.

## The owner's request

Vicente, 2026-12-02, about 00:20 UTC, after he chose to stop T6 and keep its parts:

> "from the wave stand point, is it possible for you to work overnight and merge that work into a main. Add that wave as a option in the pools option for waves"

**So the goal is a playable choice he can ride and judge** (rule 3), not passing T6's bars. He knows T6 failed:
- the sea's face runs ahead of the case's;
- the seam is 0.52 m with no rows and 0.74 m with them;
- the rows land on the sea's face;
- the tube is small.

Do not try to fix the join; the advisor found no design for it within rules 2 and 11.

His rule 1 decides the merge: no merge is gated on a probe bar, only on the seatbelts:
- `tsc`;
- the suites;
- the Canyon bytes;
- the default game byte-identical;
- no unpaired force.

The coordinator merges into main after checking your hand-back. You do not merge.

## Read first

- **`README.md` in this folder:** what is built, runs 1–4, the controls.
- **`../water-physics/thrown-lip-consult.md`:** §3 the launch, §4 the rider, and the "T6's join" addendum, especially (A).
- **`../water-physics/ONBOARDING.md`:** the thread, the stop, and what is kept.
- **The pool's Waves row:**
  - `src/ui/SurfScreen.ts` (`CONDITION_OPTIONS.waves`, now `['training', 'barrel']`);
  - `src/ui/strings.ts`;
  - `src/game/SurfConditions.ts` (`PoolWaves`, `poolFace`, the forecast);
  - `src/game/PhysicalMode.ts`, where the config is built and the switches read;
  - `src/main.ts`'s online pins.

## What to build

1. **A third Waves choice for the Wave Pool.** Name the value, for example `'thrown'`. Label it in plain English, for example "Thrown lip", and say in a comment that it is experimental.
   - **It gives the barrel waves, plus the thrown lip,** with whatever the lip needs to run. That means `tubeForm=early`'s behaviour (the case's face and root, the seam blend) and `thrownLip`'s, set through the config, not the URL.
   - **Do not bake in unrelated look switches** (`wallBody`, `tubeLook`, `lipLook`, `afterTube`, `poolReach`) unless the lip needs them. Say which you set and why.
   - **The menu's pool sizes** (from the swell choice) must work with it. Report the tube per size, and say plainly where it is small. The knee bed is a weak plunger.
   - **'training' and 'barrel' stay byte-identical to today.** Default conditions are unchanged.
   - **Online.** The thrown sheet is not in the sea's handover state (`exportState`), so the choice must not run online. Either it is not offered in online rooms, or online rooms run 'barrel'. The `?thrownLip` URL switch stays pinned off online, as now.
2. **Draw the thrown sheet** (the brief's phase 3, the drawing part).
   - **Clear water through the flying rows,** in rows by release time and stations along the crest, built from the same triangles the rider collides with, with stable ids (`LipSheetMesh`, or a sheet beside it).
   - **White only where and when a row lands,** never by age in the air (`FOAM_AGE` must not apply).
   - **Measure the cost** in the browser on this machine. It is reported, not gated.
3. **The rider's strike** (consult §4).
   - Keep `resolveLipContact` as it is.
   - The struck mass is the water the body part intercepts: ρ·thickness·area. That replaces `LIP_CONTACT_FRACTION`'s 5 % for this sheet.
   - Keep the 8 m/s cap.
   - The swept contact keeps only the root and the face, so nothing strikes twice.
   - Each strike's momentum goes with its reaction: the ledger stays exact.
4. **The one-water fix** (the join addendum's (A)).
   - **Rows land on the drawn, seam-blended surface** the rider sees and meets, not on the case's surface below the sea. This removes the 26 energy-adding landings: the bar is none.
5. **Keep the ledger exact:** mass and horizontal momentum at every launch, strike and landing.

## Checks to return (the seatbelts first)

- **`tsc`:** clean.
- **The whole test suite, run to completion.** Earlier it timed out at 50 minutes on the loaded machine. Run it in parts or with fewer workers, and give it the time it needs. Report each part, and never claim a pass you did not see.
- **The byte probe:**
  - Canyon;
  - the default pool;
  - the pool's 'barrel' choice, with no thrown lip.

  Each must match base `1a29a6c7`, with the new choice not chosen.
- **The new choice, headless:**
  - the ledger (0 starved, 0 clamps, 0 unplaced, worst residuals);
  - no energy-adding landing;
  - its tube and seam per pool size, with the probe's readers;
  - its cost.
- **A browser check.**
  - Use your own dev server on a free port such as 5191, via a launch entry, never on 5184 or 5185, and your own browser tab, passing its `tabId`.
  - Open the Surf screen and choose the Wave Pool and the new Waves choice, with no URL switches.
  - Check the console has no errors.
  - Take two or three stills of the drawn lip.
  - Stop your server at the end.
- **What he will see:** a short plain note for Vicente on how to choose it and what to expect (a small tube, a step at the foot of the wave).

## Limits

- Wave pool only. Do not touch the Canyon, other spots, or the surfer's balance.
- At most **2 game processes** at a time: two surfer builders are running.
- Never read or edit other worktrees.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Stage only your own paths; never `git add -A`; never `node_modules`, which is a symlink here.
  - Push with `git push origin "HEAD:refs/heads/claude/thrown-lip"` and check it with `git ls-remote`.
- **Do not merge or push to main.** The coordinator does that after its checks.
- No downloads. No local paths in committed text: the repo is public.

## Hand back

- The branch head.
- Each seatbelt with its result.
- The choice's name and wiring.
- Its tube and seam per size.
- Its cost.
- The stills.
- The note for Vicente.
- What is not done.
