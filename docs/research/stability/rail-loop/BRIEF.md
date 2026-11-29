# 3.6v brief: does the balance hold the board on its rail?

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-29.*

> **Status:** planned by the coordinator under Vicente's standing word (handoff rule 8: "plan yourself and continue with this tests into you are hapy with the solution", and "plan paralell options to this and test them all"). It runs beside 3.6u (`claude/calm-turn`) and shares no file with it. This round is Part 1, a measurement. It has no `src` change. The coordinator plans any Part 2 after reviewing Part 1.

## The owner's question

**His words:**
- "The turn is too slow in Compress and Crouch".
- "still falls As I steer".
- He goes over into the turn (3.6i).
- "This system is not correctly implemented".

**Why this round.**
- **3.6p: the falls after the steer are the steer's swing, finished later** (`claude/after-steer`, README §7, and the coordinator's review §9).
  - When the stick centres, the body is already moving in. On the falling rides the yaw swing over the steer's last 0.5 s has a range of 140 deg/s, against 80 on the rides that survive.
  - Changing how the lean returns does not help. The fix belongs where the swing is: in the loop, on the rail.
- **3.6t: the calm entry moves the falls but does not remove them** (`claude/deep-picture`, the coordinator's review §13).
  - The bench's falls during the steer go from 29 to 8. But 15 of them now come after the steer, a median of 0.53 s later.
  - The design's rail (`sRail`) follows the lean asked and sits at the 12° cap through the steer. There the deep design is about 90 % today's. So the turn itself runs on today's design.
- **3.6q's rail picture Q predicts that today's design cannot hold the rail in Compress** (`claude/rail-picture` `1cac442e`, `results/design/gate-Q.md`, checks 1–2, the column "today's design on Q").
  - On fresh waves (Big seeds 8–9), Q predicts the game's board on the rail in Compress at 0.489 of today's picture's error, and better on 23 of 27 sets. It fails its bar in the tuck (0.794) and standing tall (0.741).
  - **Today's design on Q, at the 12° cap, with the 0.1 s line:**

    | stance | 6 m/s | 7 m/s | 8 m/s | 9.5 m/s |
    | --- | --- | --- | --- | --- |
    | Compress | ζ −1 (\|z\| 1.0242) | ζ −1 (1.0328) | ζ −1 (1.0213) | 0.213 |
    | the tuck | ζ −1 (1.0042) | ζ −1 (1.0016) | 0.232 | 0.174 |
    | standing tall | 0.178 | 0.230 | 0.158 | ζ −1 (1.0624) |

    ζ −1 is a real mode that grows. At 60 ticks a second, |z| gives a growth of 60 ln|z| per second: in Compress about **1.4, 1.9 and 1.3 per second** at 6, 7 and 8 m/s; in the tuck about 0.25 and 0.1.
  - On today's own picture, the same design is damped at the cap: ζ 0.53–0.56 in Compress.
- **The coordinator's hypothesis** (from these numbers; never measured):
  - In Compress, the balance cannot hold the board on its rail. The loop at the cap grows.
  - A calmer start then only delays the fall. At 1.3–1.9 per second, a start two to three times calmer delays it by 0.4–0.9 s. The 0.53 s seen in 3.6t is inside that range.
  - If this holds, no change to the entry, the aim or the release can stop the falls in the turn. The next work would be a design that is stable on the rail.
- **It has never been measured in the game.**
  - 3.6d's closed twins were on straight rides only, at rail 0.
  - 3.6q's twins on the rail were open: they read the board alone, not the loop.

## The coordinator's decisions (under rule 8)

- **Q1, the start:** `claude/deep-picture` `90db798f`. It has the switch-off build and 3.6t's `?deepPicture=on`.
  - The branch is `claude/rail-loop`, in the worktree `.claude/worktrees/rail-loop`.
  - Bring in 3.6q's probe and tools: `git checkout 1cac442e -- docs/research/stability/rail-picture`. These are docs only.
  - **No `src` change.** If one turns out to be needed, stop and ask the coordinator.
- **Q2, the measurement: closed twins kicked on the rail, in the steer.**
  - Use 3.6q's `rail-probe.ts` in **closed** mode, as 3.6d defines it: the kick is unknown to the controller, and its predictor is fed what it sent.
  - **Kicks:** the ankle and the twist, at 3.6q's readable size (δ × ¼: 1.25 × 10⁻³ rad and 0.25 N·m), at +1, −1 and +2.
  - **Kick times:** tS 1.4, 1.6 and 1.8, inside the bench's steer, with `sRail` at its cap. Add tS 2.2, after the release, with `sRail` still at the cap.
  - **Rides:** the bench's `compress:left|right`, `crouch:left|right` and `none:left|right`, on Canyon Big seeds 1–3. Use his address with `&cueLater=on&plantFloor=6`.
  - **The straight control:** `compress:straight` and `crouch:straight`, kicked at the same times. Their reading must agree with 3.6d's and 3.6t's straight readings (the swing at 2.4–3.0 Hz and its decay). This checks the reader on the game.
  - **Builds:** switch off, and `&deepPicture=on` (3.6t). At the cap the deep design is about 90 % today's, so the two should read alike. That is a control too.
- **Q3, the read-out.** Register it before any twin row is read.
  - **The window:** 20 ticks (0.33 s), 3.6q's. Use 3.6q's mask: a set is read only if no clamp, bound or limit changes state between the twin and its rider inside the window.
  - **What is read:** the twin's difference from its rider, in the board's yaw rate and the body's bank. Read each set's growth or decay with a pre-registered estimator. One sign of the growth must be readable in 20 ticks: a dominant real exponential, or an envelope slope, or a short Prony. Choose and justify it.
  - **The known-plant control comes first.** On the linear model's own closed loop, at 6, 7 and 8 m/s, at the cap:
    - today's design on today's picture (damped, ζ 0.53–0.56);
    - today's design on Q (growing at 1.3–1.9 per second).

    The estimator must recover each sign and each rate within ±25 %, at the game's window and mask. It must pass before any game set counts. If no estimator passes in 20 ticks, say so and stop.
  - **Report per stance, speed bin, kick time and build:** the readable fraction, the median rate with its bootstrap 5–95 %, and the share of sets that grow.
- **Q4, the decision.** Register it with Q3.
  - **It grows:** in Compress, with the switch off, the median rate is above zero, its 5–95 % is above zero, and at least 60 % of the readable sets grow. Then the hypothesis holds for Compress.
  - **It is damped:** the median rate is below zero, its 5–95 % is below zero, and the median decay is at least ζ 0.2 where an oscillation is read. Then the hypothesis is refuted for Compress.
  - **Otherwise:** it is unsettled. Report it as such.
  - Read the tuck and standing tall the same way, as the comparison.
  - **Also report:**
    - whether the game's rates sit nearer Q's prediction or today's picture's, at the twins' own speed;
    - what limits the readable sets: which clamp or bound, and when.
- **Q5, beside the decision.** These decide nothing:
  - the same twins kicked at tS 1.0, as the rail starts to build. 3.6q found Q worse than R1 there.
  - for the bench's falls in 3.6t's rows, the time from the steer's start to the fall, against the size of the swing at the steer's start. The hypothesis predicts a delay of about ln(k)/rate for a start k times calmer.

## What is known (read these first)

- **3.6q's README** §0–§13, with the review §13: the probe, the mask, the pilot's readable fractions, Q's fits, the design check and the column "today's design on Q".
- **3.6d's README** (`docs/research/stability/response/README.md` on this branch): the twins, the closed mode and the Prony reader.
- **3.6t's README** §0–§13, with the review §13: the falls moved after the steer, and the design's rail at the cap.
- **3.6p's README** §1 and §7, with the review §9: the swing at the release (`git show 4151f598:docs/research/stability/after-steer/README.md`).
- **3.6r's README** §1 and §3: the `picture` arm, and the stability of today's design on R1 and on today's picture.
- **The stability system:** `docs/research/stability/README.md`. No `src` change means no stability report is due. If `src` changes, the quick report runs after each change and the full report before the hand-back.

## The evidence to return

- **The commits,** with their order and times.
- **The pre-registration** (Q3 and Q4), committed before any twin row is read.
- **The controls:**
  - the probe at identity with the switch off;
  - the zero twins bit for bit;
  - the known-plant control for the estimator.
- **The growth table,** per stance, speed bin, kick time and build, with readable fractions.
- **The decision** for Compress by Q4, and the reading for the tuck and standing tall.
- **The comparison** with Q's and today's picture's predictions.
- **Q5's two tables.**
- **A README** in this folder, with "For Vicente" in plain words. List the edits How the Surfer Moves needs. Do not edit the page itself.
- **If it grows:** what a Part 2 would need. That is a design on the rail stable on Q, using 3.6o's and 3.6r's search tools, with today's aim. The coordinator plans it.
- Give every physical result with its input, sample, time and reference frame.

## Logistics

- Work only in `.claude/worktrees/rail-loop`, on `claude/rail-loop`. Its `node_modules` is a symlink to the main checkout's. Never commit it.
- **Do not touch 3.6u's worktree** (`.claude/worktrees/calm-turn`) or its runs (`<scratch>/36u/`).
- `<scratch>` is `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.
  - Put raw runs in `<scratch>/36v/`.
  - Other rounds' rows there are read-only: 3.6t's runs are `<scratch>/36t/`, 3.6j's off is `<scratch>/36j/scr/off`, and 3.6q's are `<scratch>/36q/` where present.
- **Game processes.** The machine runs at most 8 in all.
  - While 3.6u runs, use **at most 2** of your own at once.
  - Count machine-wide (`ps`) before each start, and start only while fewer than 8 run in all.
  - A stability report counts as its `--jobs`.
- Commit with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Push with `git push origin "HEAD:refs/heads/claude/rail-loop"`, and check it with `git ls-remote`.
- Stage only your own paths.
  - Never `git add -A`, never commit `node_modules`, and never use a bare `git stash`.
  - Never run the whole vitest suite; use a path filter.
  - Never open a PR, and never merge.
- Benchmark timings in bundled Node, not under vitest. In zsh, an unquoted `$VAR` does not split into words.
- **Usage:** at 80 % of the 5-hour window, stop at a clean pushed commit and hand back. Commit and push at every milestone.
- **Effort:** high. This is a diagnosis with open causes (`CLAUDE.md`'s dispatch rule).
