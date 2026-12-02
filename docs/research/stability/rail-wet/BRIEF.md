# 3.8m brief: the tilted board's grip (the rolled bottom's spray root)

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-02, about 21:39 UTC, under rule 8. Builder: Opus at high effort (an
implementation with open causes). Branch `claude/rail-wet`, from `claude/pitch-ledger` `426bdc0e` (3.8l's code: the dry legs'
switch, the pitch ledger off by default, and the probe-only knobs `rollWet` and `buoyColumn`).*

## Why

- **His words, 2026-12-02 (about 21:10–21:20 UTC), after riding the dry legs and today's braced legs:** "The dry legs looks
  good. but the agility turn still an issue." And: "the surfer still keeps his back straight instead of leaning inside to cut
  the wave". His objective is more stability **and** agility, judged together.
- **His recording** (`<scratch>/rec38m/read.md`): Compress throughout; one left turn of about 90° in about 2.3 s; no lean to the
  inside; the board nearly flat; 36 → 17 km/h; a fall at 8.4 s.
- **His reference clip** (video read 31, `claude/video-ref-setup` `497de4f9`): the low at each turn's entry, with the board on its
  rail and the body leaning in.
- **3.8l's W2** (`rollWet` 1 − 2/π, the rolled bottom wetting up toward its low edge) turned the board 7–20° further, with more
  falls. Its take-offs differed, because the knob also acted while paddling.
- **The water-physics advisor's 3.8m consult** (`<scratch>/38m/advisor/answer.md`; the knowledge base, `claude/ride-everything`
  `19b3ad42`, consult-log row "3.8m"):
  - The game under-wets a heeled bottom. W2's form is TN 4187's rolled plate as a wedge.
  - Its size should fall with roll: r(φ) = 1 − 1/(1 + η_max(φ)), with η_max 0.5556, 0.5087, 0.4243 and 0.2866 at 10, 20, 30 and
    40° (Zhao & Faltinsen via Iafrati 2013 Table 1). So r = 0.36 up to 10°, 0.34 at 20°, 0.30 at 30° and 0.22 at 40°, ramped to 0
    by 60° (provisional).
  - The shipped hull's righting moment about the feet is 1.4–1.5× the spray-root version's at 20–30° of rail (lab). Against
    TN 4187 the shipped hull rights 1.5–3× too hard [inferred].
  - W2's +20° is mostly a deeper rail after the release.
  - The lean a turn holds is tan θ = G·tan(rail): today's 17–20° of rail holds 14–17° of lean.
  - The risk: 3.6k's deep-rail mode rings harder at 6–7 m/s.
  - The coordinator checked the table, the lab rows and the roll medians.

## The question

As a test switch, does the roll-sized spray-root wetting, gated to the standing rider, let the deep stances lean in and turn
further while passing rule 9 against braced? Does it pass with the balance's plant re-measured on the new hull? Report both
goals for every arm: the falls and the turn.

## Scope

1. **The switch `?railWet=on`.**
   - Off by default, read only as `on`, pinned off online (`main.ts`), carried by `scripts/stability-ride.ts`.
   - It uses W2's code path (`BoardBody.liftWetting`, `hullForces.patchForce`'s `wetLift`) with r(φ) from the table above.
     Interpolate the table, and state the interpolation.
   - Gates:
     - only while the rider stands (as 3.8l's W1s did);
     - only on a planing patch, by its Froude share F_d²/(1 + F_d²), so floating and paddling are unchanged.
   - Leave the slab volume and the low rail as they are.
   - With the switch off, the ride must stay the same to the bit.
2. **The balance's plant re-measured with the switch on.**
   - `PLANT_SPEEDS` (`predictiveBalance.ts:206`) and `RAIL_PLANT` (about L267–284) were measured on the shipped hull, on flat water.
     Use the method in `docs/research/new-rider/3.3/plant.ts` and its README.
   - The re-measured tables apply only under the switch, as a second arm (`&railPlant=wet`, or the knob your design needs).
   - They are a measurement of the board, not a gain retune: no motor, bound, gain, weight or sense changes.
3. **The arms,** on his address with the braced legs, `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`:
   - A0 braced. 3.8l's rows may stand in once your control shows they are equal.
   - A1 `+railWet=on`, today's plant.
   - A2 `+railWet=on`, the re-measured plant.
   - A3 A2 `+deckHollow=dry`. He is being asked whether the dry legs become normal. Dry alone has 3.8j's and 3.8l's rows.
4. **The benches:**
   - Canyon Big (Hs 2.4 m, Tp 14 s), organic seeds 1–3: b1, the 1 s turn (stick tS 1–2, REL 2.0, hold 5); and b2, the 2 s turn
     (REL 3.0, hold 6).
   - m8, Medium his way held to 8 s.
   - The full stability report (`npm run report:stability`) for every arm that meets rule 9's lines 1 and 2 on b1, and for A2 in
     any case.
   - Run the quick report after each `src` change.
5. **The lab:** 3.6k's roll-plant lab (`claude/rail-hold` `92227e9b`, `railhold.ts`; the advisor's `rollwet-lab.ts`):
   - 6, 7, 8 and 9 m/s at 20, 30, 40 and 45° of rail, shipped and with the switch;
   - for each: steady or ringing (yaw rate peak to peak), G, the turn per degree, and the righting moment about the feet.

## Measures (paired with braced, medians with the pair count and up/down)

- **Falls:** balance falls by stance (tall, Compress, Crouch); on b2, the falls after the release.
- **The turn:**
  - H, the heading change toward the steer from tS 1.0: by tS 2.5 on b1 (rule 9's line 2; the run-on counts, his ruling of
    2026-12-02) and by tS 3.0 on b2;
  - the run-on.
- **The lean:** the body's bank and the rail, during the steer (tS 1.0 → REL) and from the release to +0.5 s; the lean the turn
  holds (tan θ = G·tan(rail)) against the body's.
- **Speed:** vS at REL + 0.5 and + 1.5.
- **Rule 9 against braced:**
  1. at most 9 balance falls on the 36 Big Compress turns;
  2. the paired H by tS 2.5, median ≥ 0;
  3. no ride that lasts with braced falls;
  4. no report group worse.

## Controls

- The switch off:
  - the quick report 26 of 26 and the full report 227 of 227, identical to the braced baseline (`claude/braced-baseline` `d5331fba`);
  - the Canyon byte check at the reference (`a367d938f15fa934`, `9e5831f80e38abd9`);
  - `tsc -b` clean, and the touched suites by path, the gain lock among them.
- **A0's rows** equal 3.8l's braced rows (f, o, w, b).
- **The gates:** the switch never acts while paddling or on a non-planing patch.
- **Re-measured plant:** the method reproduces the shipped `PLANT_SPEEDS` and `RAIL_PLANT` with the switch off.

## Logistics

- **Worktree:** `.claude/worktrees/rail-wet`, with `node_modules` symlinked to the main checkout's.
- **Registration:** write `REGISTRATION.md` (the arms, the measures, rule 9's reading, the predictions) and push it before any
  Canyon row.
- **Processes:** at most 6 of your own, and none started while 7 or more game processes (node with `--max-old-space-size`) run
  machine-wide. Vicente may be playing, and his game is the 8th.
- **Git:**
  - Stage only your own paths; never `git add -A`.
  - Push with `git push origin "HEAD:refs/heads/claude/rail-wet"` and check it with `git ls-remote`.
  - No pull request, no merge.
  - Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Living docs:** the README (`docs/research/stability/rail-wet/README.md`) carries a "For Vicente" section in plain, short
  sentences, and the edits How the Surfer Moves needs. That page lives on `claude/ride-everything`; the coordinator applies the edits.
- **Regressions:** every regression line of any full report is explained before the hand-back.

## Hand-back (at most 40 lines)

- The branch and the head.
- The registration's time.
- Each arm's falls, turn, run-on, lean and speed against braced.
- Rule 9 per arm.
- The lab table (steady or ringing).
- The controls.
- The regressions explained.
- What is not done.
