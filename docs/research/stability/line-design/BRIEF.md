# 3.9t: a line the rider can hold — the work order for phase 1, the design

**Claude (Opus 5.5), coordinator, surfer track. 2026-12-12, 13:25 UTC.**

**Model and effort:** Fable at xhigh. Vicente's rule 19 puts balance, stability and turn designs, the hardest surfer work, on Fable at xhigh. This round changes the balance's aim on the face, so it is that kind of work.

**Scope:** design only. Nothing is built, and no probes run.

## His question and his pick

- **His complaint, about 13:01 UTC:** "Im done testing, as you said surfing nothing has changed the surfer loses to much speed."
- **His pick, 13:20 UTC:** "Held line (Recommended)". The words he accepted:
  - Design a line he can hold. The balance aims at a banked line when the stick points along the wave, and the stick steers the height on the face.
  - The design runs now, on Fable, with nothing built.
  - Tests run only at his word.
  - The round stops if the line cannot be had without falls (his rule of November 5).
  - Five earlier line attempts failed.
- **His terms:**
  - Design only. The probes need his word; the coordinator puts them to him with your numbers and their Fable cost.
  - **His rule of November 5:** a design ends either in a design for his approval or in the evidence that it cannot be had without falls. The second is a valid result.
  - **Rule 19's report:** stability and agility, meaning falls and turn speed, with no silent trade.
- **He knows** that this is the balance-on-the-face piece he stopped this morning for the first turn (3.9s, "Stop here"), now aimed at speed.

## Where you start

- **Branch:** `claude/line-design`, made from his ride build `claude/ride-look-legs` 7ab2d09a. That build includes the climb switch (778b93c1) and the walk port, both off by default.
- **Worktree:** `<scratch>/wt/line-design`, with `node_modules` linked. Write only under `docs/research/stability/line-design/`.
- **His address** (Canyon), today:

  `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&canyonMiddle=shifted&bandReach=lens&climbUnder=on`

- **His way of riding:**
  - On the pad he holds Compress (R2) from 0.1–0.3 s after the stand and trims forward at the stand. On the keyboard he turns tall.
  - Since 2026-11-29 his model is the three flows: movement follows the stick, the balance only judges, and drawn reactions go on top (`flows=three` is in his address).

## What phase 1 may and may not do

**May:**
- Read the code at 7ab2d09a, the saved rows, and the documents below.
- Do arithmetic from the game's constants and the saved rows. Small offline scripts may run on saved data only. Keep them under `docs/research/stability/line-design/tools/`, and run Python with `-I`.

**May not:**
- Run any game: no bench, no browser, no server, no stability report.
- Change anything under `src/` or `scripts/`.
- Run a probe of any kind. If the design needs a number that no saved row gives, list it as a phase 2 probe with its size.

**How to quote numbers:**
- Mark every number **measured** (from a saved row; give branch, commit, file and row), **computed** (from constants or the code) or **estimated**.
- Give its input, sample, time and reference frame. Say for every angle whether it is in the world frame or the face's, and which rail is down.
- **Phase 16's counts, a correction to the coordinator's message today:**
  - With the bank held, 13 of 15 riders are on the face at 4 s and 12 of 15 at 6 s (the chart).
  - Phase 16's "12 of 15 stand on the face at 8 m/s or more at 4 s" is a different count. Say which one you quote.

## What is settled (build on it, do not re-open it)

The water's drag is right, and the speed is lost at the wave's foot.
- **3.9f** (`claude/speed-budget` 411e1b93, `docs/research/stability/speed-budget/README.md`):
  - The drag is 5–7 km/h each second everywhere on the face.
  - The push falls from about +8 above 0.2 of the face to about +2.7 below 0.1.
  - Every net loss is below 0.2 of the face, and the board is there by about 2 s after the stand.
- **3.9q** (`claude/held-line` 31718979, `docs/research/stability/held-line/README.md`). Read the phase sections by their titles, because the line numbers move.
  - **Phases 6–7:**
    - Most falls by 8 s are stalls under 6 m/s.
    - The bench rider runs at the beach and is at the foot by 2 s, 12 m ahead of the crest.
    - It drops under 6 m/s at about 4.8 s.
  - **Phase 8:** a band 2–6 m ahead of the crest has water rising about 2.2 m/s on a 17–20° slope, enough to hold 9–11 m/s.
  - **Phases 12–13:**
    - The water turns a sliding board's nose down the face, like a weathervane: its grip sits about 0.42 m behind the feet.
    - The bank, not the slide, carries the line.
  - **Phase 16, test hands inside the solve.** These are the target numbers.
    - **bank20** (bank and heading both held):
      - p50 ground speed is 9.1, 9.9, 9.7, 9.5, 9.4 and 9.4 m/s at 1, 2, 3, 4, 6 and 8 s.
      - Riders on the face, of 15: 15, 15, 14, 13, 12 and 5.
    - **slip0** (heading held, no bank):
      - Speed: 9.3, 11.2, 10.8, 8.9, 5.2 and 3.9 m/s.
      - Riders on the face: 15, 11, 4, 3, 0 and 0.
    - **The line climbs.** Its distance ahead of the crest goes 5.9 → 3.4 → 1.8 m, and 10 of 15 riders fall at the crest, 0.5–1.0 m ahead of it.
    - **The bank's cost.** A held 20° bank costs about 70 N·m into the face: the hand gives about 40 (p25–p75 19–61) and the rider's coupling about 31. The yaw hand gives about 7 N·m.
    - **The water rights a railed board.**
  - **Phase 17:** with the hand's reaction on the rider's body, all fall within 1 s. The balance is not told about the moment.
  - **Phase 18:** the stick's lean toward the face adds only 1.5–2° of bank. The body stops 12–15° short.
  - **Phase 19:** the balance's flat-water picture of the lean cancels it; the roll term is about 3/4 of the lean term.
  - **Phase 20:**
    - With the roll aim held at the balance's own estimate, the rider's push doubles.
    - It is still short: the feet give 30–43 N·m against the 65–70 a held bank takes.
  - **Phase 21:** an ankle aimed at the body's offset gains about 1°. The balance takes back about 90 %. Vicente ended the ankle tests here.
  - **Phase 22:** P2 (`?facePicture`, the board on the face in the balance's picture) holds no line.
- **3.9s** (`claude/snap-pivot` 545b1a5c, `docs/research/stability/snap-pivot/`: README, `entry-law.ts`, `advisor-read.md`, `advisor-read-2.md`):
  - A law that takes over the balance's aim can pace and stop a lean within the body's limits.
  - On the face its balance line was flat water's, and it fell more.
  - The soles can carry 87–94 N·m.

## Prior attempts: name each, and say how the design differs

Search the code notes, the consult log (`claude/the-record`, `docs/research/new-rider/3.5/consult-codex-2026-11-18.md`) and `docs/research/*-study.md` for others too.

| Attempt | Where | What it found |
| --- | --- | --- |
| 3.3p `?waterHeel` | `claude/the-record` `docs/research/new-rider/3.3/README.md` and 3.4 | A face-frame steady turn. When ridden, it traded one thing for another. |
| 3.5r `?faceTrim=on\|model` | `claude/face-trim` 41748e53 `docs/research/new-rider/3.5/face-trim.md` | Aimed at the face's neutral trim (body plumb, 7.6° of uphill rail, 4.9° slip). The board rode flush (−2.5°) and turned 76° down the face. The falls became stalls. Off his address. |
| 3.5s `?holdLine=ref` | `claude/hold-line` 6e8bdc2d `docs/research/new-rider/3.5/hold-line.md` | Halved the weathervane, but every test-wave ride turned back up. |
| 3.2 `?hull=rail` | consult log | The rail's suction needs 15–18° of slide; the slides measured 0.8–3.3°. |
| 3.9q phases 8–22 | above | Pushes from outside the balance, and P2's picture alone. No line. |
| 3.9s's entry law E | above | Took over the aim, but with a flat-water balance line on the face. |
| The advisor's side-grip read | `claude/side-grip-read` 015ff42f `docs/research/water-physics/side-grip-small-slide.md` | A real board holds a line by its bank first, then by the low rail's suction forward under the feet, then by cambered fins. The game lacks the suction, and its size has no source. Weigh it; do not lead with it. |

- **Real riders:** `claude/the-record` `docs/research/new-rider/3.5/movement-map/movement-map.md` (v5, 40 clips). Check its trimming and line entries for what the body does on a held line.
- **The chain from the pad to the board:** How the Surfer Moves (`claude/ride-everything` `docs/research/new-rider/how-the-surfer-moves.html`, v106).

## The design questions

**D1. The aim.**
- Which state does the balance hold when the stick points along the wave on the face: the board's bank, the body's lean that carries it, and the heading?
- Derive it as an equilibrium from the saved rows, with its frame, and say why 20° (or another bank).

**D2. Who makes the moment.**
- The rider must make what the hand gave, inside the body's ranges, the soles' capacity and the fall test's reserve.
- Where does it come from: the weight over the low rail, the ankle, or the hips?

**D3. What the balance must know.**
- The options: the aim as an equilibrium with its feed-forward, a face picture about the line, or both.
- Explain why each prior piece fell short:
  - phase 19's flat picture;
  - phase 21's 90 % taken back;
  - P2's picture alone;
  - 3.9s's flat balance line.

**D4. The height.**
- The held line climbs to the crest.
- How does the stick steer the height?
- What holds the band 2–6 m ahead of the crest when the stick is still? Say what the rider can sense to do it, and the limits.

**D5. Entry, exit and turns.**
- What counts as "along the wave", relative to the wave's travel?
- **Entry:** from the stand, including his way.
- **Exit:** into turns. Today's first turn up the face takes 2.20 s from the stick to on course; 3.9s is closed.
- The line must not slow turns or add falls.

**D6. Falls.**
- The fall test, the water and the board stay as they are.
- The switch is off by default. With it off, the stability report's rides must be unchanged.
- Say which rides the switch touches when it is on.

**D7. What he sees and feels.**
- The rider leaning into the wave, the rail engaged, and the balance bar.
- Check this against the three flows.

**D8. Phase 2, at his word only.**
- The rides, the arms, the pass lines, the stop rule and the size, in rides × arms, so the coordinator can cost it.
- Test hands go inside the solve, never `applyImpulse`: that bug made phase 13–15's hands act 10–17 times too hard.

## Pass lines to start from

Change these with reasons, then freeze them in `REGISTRATION.md` before any probe.

- **L1, the line.** On U.7's 15 rides (his address, Canyon `vb`, Big seeds 1–4, A0, 8 s), with no hands:
  - riders on the face at 4 s and 6 s at least as many as the hands' bank20 (13 and 12);
  - p50 ground speed at least 9 m/s at both times (the hands gave 9.5 and 9.4).
- **L2, the band.**
  - The p50 distance ahead of the crest stays within 2–6 m from 2 s to 8 s.
  - No crest falls from the line's climb. The hands had 10 of 15.
- **L3, falls.** No more falls by 8 s than today on the same rides.
- **L4, agility.**
  - The first turn up the face takes no longer than today: 2.20 s median, stick to on course.
  - Turns out of the line are no slower.
  - Neither adds falls.
- **L5, his way.** His-way rides (phase 16's `hisway`, with `PEEL=on`) hold the line too.
- **L6, stability.** A quick report after each change and a full one before review:
  - 0 regressions with the switch off;
  - with it on, each regression explained.

## Stop rules

- **His rule of November 5.** If the design shows the line cannot be had without falls, say so with the evidence and stop. That ends the round.
- **The budget.** Vicente accepted about 8–10 % of the weekly Fable limit for this design: 79 % at 13:16 UTC, reset 12-15 14:00 UTC, extra usage off.
  - Read the sections named here, not whole logs.
  - Ask the coordinator before any advisor consult.
  - Do not draw pictures: give the numbers for each, and a cheaper agent draws them.
  - If the work needs much more, stop at a checkpoint and say what remains.

## The hand-back

- **`README.md`** in `docs/research/stability/line-design/`, headed "3.9t: a line the rider can hold, phase 1: the design (checkpoint)" and signed "Claude (Fable 5.2, xhigh), the round's designer", with the UTC time from `date -u`. In order:
  - the verdict: can the line be had, and what does it need;
  - D1–D8;
  - the prior attempts and how this design differs from each;
  - the numbers, each marked and sourced;
  - at most three open choices for Vicente, each with the numbers for one picture;
  - phase 2's plan with its size.
- **`REGISTRATION.md`** with phase 2's pass lines.
- **Commit and push:**
  - Stage only your files under `docs/research/stability/line-design/`.
  - End the commit message with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/line-design"`, then check with `git ls-remote`.
- **The final report:** under 300 words, giving the commit, the verdict, the open choices and phase 2's size.

## Rules

- **Privacy:**
  - No local paths in committed text: write `<scratch>`.
  - No email addresses.
  - Before each commit, grep the staged text for `/Users/|@gmail|@1global|@1Global`.
- **Git:**
  - Never `git add -A`, and never commit `node_modules` (it is linked in this worktree).
  - Never stash, reset or switch branches.
  - Never write inside `.claude/worktrees/`.
- **Times:** run `date -u` before writing any time.
- **zsh:** quote globs, and write `"${T}:path"`, not `$T:path`.
- **Words:** plain words, and "the rider" for the game's surfer.
