# 3.9z phase 2: what moves the body across the feet in the hard turns (measure)

**Work order** by Claude (Opus 5.5), the surfer track's coordinator, 2026-12-15, at about 12:10 UTC.
- **Builder:** the phase 1 builder, resumed. It runs on Opus 5.5 (`opus`) at high effort.
  - *Why high:* this is a diagnosis with open causes, and it only measures.
  - *Why Opus:* rule 19 lets a running round finish on Opus.
- **Branch:** `claude/rider-water`, from 1c742934. Phase 1, its review and the orchestration's review are all on this
  branch. Read `REVIEW.md` first, both signed sections; phase 2 builds on their corrections.
- **Scope:** measuring only. Nothing in `src`, nothing in Vicente's build or game address, and nothing on 5193.

## 1. The owner's question and Vicente's word

- **The question,** sent by the orchestration with the 3.9z chart: "After the 14:00 UTC reset, measure whether the board
  slides out from under the rider in hard turns?"
- **Vicente's answer,** about 12:10 UTC: "i think you dont need to wait for the reset you can just start working i think"
- **What the word covers:** measuring, starting now.
  - The lead touches the ankle ruling ("ankle tests end", 2026-12-11) and 3.9w's closure ("Yes, stop here",
    2026-12-14). So there is no design, and no probe of a closed lever.
  - If a finding points at a closed lever, report it as a finding and name the ruling that closed it.
- **Rule 20 and the main objective still hold:** report the falls and the turn rate beside every finding.

## 2. The three questions

1. **The balance falls in the hard turns.**
   - The falls: the climbs' 12 + 12 (up turn and turn down, 3.9w `on`, seeds 1–5), and full lock's 4 + 18 (3.9v
     phase 2 `on`, T1 and T2, seeds 1–5).
   - **The split.** Over the last 1.5 s before each fall, split the body's speed across the feet, the capture point's
     `cSA` term (`captureStep`, AttachedRider.ts:7449–7457 at c885add4), into two parts:
     - (a) the body's own motion in the world frame;
     - (b) the board's motion at the feet. Split this further into the sideways slide (the centre of mass's velocity
       across), the swing at the feet from yaw, and the swing at the feet from roll (and pitch, if it is not small).
   - **Projection.** Take each part exactly as `capture` (`humanBalance.ts:472`) takes the whole: in the board's
     axes, less its component along the felt vertical. The parts must add up to the logged `cSA`; report the residual.
   - **Report:** which part dominates, from when, and toward which side of the turn (into it or out of it).
2. **The control.** Apply the same split to the rides that survive the same turns.
   - The climbs' up turns and turns down that do not end in a balance fall.
   - The full-lock windows of the rides that last.
   - Use the same windows by phase and by time since the turn began. What differs?
3. **The lean lag at full stick.** The body leans about 25° of the 50° asked at +1 s. Is it held back by one of these?
   - (i) the board moving under it;
   - (ii) its own limits;
   - (iii) the balance's picture.

   One lead to check first: the `o` row's `cap` (`lp.cap`, carve-probe.ts:1185). It read 26.2° at the first standing
   step of the first ride I looked at, close to the 25° the body reaches. Find what sets it, and whether the lean is
   pinned to it.
   - Then check the prior rounds on the lean before naming anything a lever. Use How the Surfer Moves' cards A, A2, B,
     D, S and T, the consult log, and `docs/research/*-study.md`. The rounds to look for:
     - 3.6j and 3.6l: the only faster lean is through the ankle at its range, and the hips' twist;
     - 3.8c, 3.8t and 3.8v: the entry pace;
     - 3.9h: the reach split, 0.57 s for the body's lean;
     - 3.9q phases 18–21: the stick's lean, the flat-water picture, and the ankle aimed at the offset;
     - 3.9s: the entry pace E, stopped.

## 3. What phase 1's review changes here

- **The last half second before a fall is the fall itself.**
  - 311 of 437 wet leg-steps in the turn down came within 0.5 s of the fall.
  - On the wet steps where the hollow was open, the board's rail was a median 54°.
- **So report the split in time bins** (0.1 s from −1.5 s to the fall). Fix an onset rule before counting, for example
  the first bin after which the capture point grows outward to the fall. Report the split before the onset and after
  it apart.
- **The climbs' phases:**
  - Register the rule you use. Phase 1's code read the S-line's phases only while the climb controller was idle
    (`c.m` = 0), and its registration did not say so.
  - Count the falls both ways if the rule moves any of them.

## 4. Rows, keys and runs

- **Rows first:** 3.9w `on` and 3.9v phase 2 `on` (and `off` beside them where it helps). If the `w`, `o`, `r` and
  `bd` rows can rebuild the parts, use them.
- **A new read-only bench key** is allowed only if the rows cannot answer. A suggested name is `CAPROW`.
  - What it would log: the parts of §2.1 at the moment `captureStep` reads them, on the step's last substep, together
    with the feet's point and the board's angular velocity.
  - Unset, it must leave every row byte-identical. Set, every old row kind must be unchanged.
  - R0 checks both on one seed of one drive before any other run.
  - Run `npx tsc --noEmit` after the change.
- **Runs:** allowed now, at Vicente's word.
  - At most 4 game processes at once, under `nice -n 15`, in the background, and only after checking the load. Other
    sessions also run tests on this machine.
  - New rows go under `<scratch>/39z/p2/`.
  - Use the same drives, seeds and address as the rows they extend: 3.9w's job lines for the climbs, and 3.9v
    phase 2's for full lock (`fastRail=on`).
- **Usage:** extra usage is now enabled on the account (EUR 0 spent at 12:08 UTC). Vicente's rule is never to spend
  extra credits, so the stop is hard:
  - read the plan's usage before each stage and before each run;
  - at 99 % or above, start nothing more: commit, push and report at once;
  - it was 98 % at 12:08 UTC, and it resets at 14:00 UTC.

## 5. Order and evidence

1. **`REGISTRATION-p2.md`, before any count.** It holds the split's formulas, the windows, the time bins, the onset
   rule, the controls' selection, the phase rule, and what you have already seen. Commit and push it.
2. **The tables, then the README's phase 2 section.** Every number carries its input, sample, time and frame, and a
   mark: [M] measured, [C] computed, [L] literature or [I] inferred. The falls and the turn rate go beside each
   finding.
3. **Controls:**
   - R0, if a key is added;
   - R1, a second reader written apart from the tables, which recounts the split for every fall;
   - the split adds up to the logged `cSA` on every step (name any exception);
   - the falls and phases match phase 1's tables.
4. **What you did not check,** and the edits How the Surfer Moves will need, listed and not made.
5. **Stop.** The coordinator reviews, then the orchestration. Nothing goes to Vicente before the orchestration's
   review, and no design starts before its word.

## 6. Rules

Phase 1's rules (BRIEF.md §10) hold unchanged: the worktree, staging only your own paths, the privacy grep before each
commit, `<scratch>` instead of local paths, the push with `git ls-remote`, Python with `-I`, `"${r}:path"` in zsh,
`date -u` before writing any time, and "the rider" and "Vicente"/"you" in new text.

## 7. Resume after the reset (added 2026-12-15, about 14:03 UTC)

- **Vicente's word,** 14:00 UTC, relayed by the orchestration: "usage is good cotinue". The weekly limits reset at
  14:00 UTC (all models 0 %, Fable 0 %; the next reset is 2026-12-22).
- **Resume from 88f9b3df** (`PAUSED-p2.md`), in its order: R0 and its gate first, then the runs (at most 4, under
  `nice -n 15`, after checking the load), then the split tables, R1 and Q3.
- **Usage:** the 99 % stop still applies. Extra usage stays switched on for the account, and Vicente's rule is never to
  spend extra credits. The earlier "Use extra usage" was withdrawn at about 12:18 UTC.
- **Q3, widened.** The target is about 35–45° of body lean at full stick. It rests only on the game's own turn:
  atan(v·ω/g) at the full-lock turn's peak rates (42–56°/s at about 9.7 m/s, phase 1's medians) gives about 36–44°.
  That is a rough [C] figure, and it is not a pass line.
  - Correction, about 14:27 UTC: an earlier version of this section rested the range on by-eye readings of two
    photos from Vicente. The orchestration has withdrawn them, because in both photos the lean points along the lens
    axis and cannot be measured (`claude/photo-refs` 99e042c9). Quote no angle from the photos.
  - Besides why the body stops near 25° of the 50° asked, list every limit in the chain, from the stick to the body,
    that would stop the lean short of 35–45° at the game's turn speeds. For each, give:
    - where it is in the code, by file and line at c885add4;
    - the value it sets;
    - whether it binds on the full-lock rows;
    - the ruling that closed it, if one did.
  - Compute the lean the turn itself calls for, atan(v·ω/g), from the full-lock rows' own speed v and heading rate ω.
    State the sample and window, and mark it [C].
  - This is still measuring only: name no limit as a fix, and probe none.
