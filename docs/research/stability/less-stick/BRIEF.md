# 3.6w brief: the same turn with less stick, and B's release

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-29.*

> **Status:** planned by the coordinator under Vicente's standing word (handoff rule 8). It follows 3.6u, reviewed at `claude/calm-turn` `7ec3d48f` (README §13). It runs beside 3.6v (`claude/rail-loop`) and shares no file with it.

## The owner's question

**His words:**
- "The turn is too slow in Compress and Crouch".
- "still falls As I steer".
- He goes over into the turn (3.6i).

**Why this round.** 3.6u's B (`&deepPicture=on&deepScope=stance&slipShare=third`) is the first change to make the deep turn much faster while keeping the steer's falls down. Its cost is the release.
- **The gain.** By tS 2.5, B turns Compress 26.5° further (14 pairs, 14 up) and Crouch 13.2° further (9 pairs, 8 up). The start is no slower. The bench's falls during the steer stay at 8 of 80, against 29 today.
- **The cost.** The body goes over into the turn after the stick centres.
  - In the 0.6 s after the release, B's median peak bank in Compress is 47.9°, against C's 32.1° and off's 24.3°.
  - The bench's falls after the steer are 38, against 30 for C and 18 for off.
  - On `hisway` (Big), B has 20 falls (17 after the steer) and 3 lasting rides. C has 12 falls and 11 lasting; off has 19 and 5.
- **Two open questions** (3.6u README §11, and the coordinator's review §13 point 6):
  - **The bench's stick.** The bench holds a full stick for exactly 1 s. A turn that comes round 26° further in that time over-rotates under the same stick. A rider steering B would centre sooner, at a smaller lean. Nobody has compared the arms at a matched turn.
  - **The share after the release.** The mark stays on after the stick centres, until the lean is gone. So B's aim keeps a third of the slip, with its twist feed-forward, while the lean eases. The shipped aim's fuller slip would brake the lean then (3.6s). Nobody has ended the share at the release.

## The coordinator's decisions (under rule 8)

- **Q1, the start:** `claude/calm-turn` `7ec3d48f`, which has 3.6u's switches and reviews.
  - The branch is `claude/less-stick`, in the worktree `.claude/worktrees/less-stick`.
- **Q2, Part 1: the matched turn.** This part is probe-only.
  - **The drives.** Take the bench's scripts, with the full stick held for **L = 0.5, 0.75 and 1.0 s** from the steer's start (tS 1.0):
    - `compress:left|right` and `crouch:left|right`;
    - `hisway:left|right`.

    Add them in your own probe only. Leave `scripts/stability-ride.ts`'s scripts and the stability report unchanged. At L = 1.0 the rows must equal 3.6u's and 3.6j's frame for frame (the identity control).
  - **The builds**, at his address with `&cueLater=on&plantFloor=6`:
    - off;
    - C `&deepPicture=on&deepScope=stance`;
    - B `&deepPicture=on&deepScope=stance&slipShare=third`.
  - **The rides:** Canyon Big seeds 1–3 (`PERIODS=12`).
  - **The read**, registered before any row of a new length is read:
    - **The turn:** per ride, the heading change toward the steer from tS 1.0 to tS 2.5, and the largest to tS 3.0. Pair each ride with off's at L = 1.0 on the same wave.
    - **The falls:** balance falls during the steer (tS 1.0 to 1.0 + L) and after it, and the rides that last, per arm and length.
    - **The release:** the body's bank at the release and its peak in the 0.6 s after.
    - **The curve:** per arm, the falls against the median heading reached, over the three lengths.
  - **The decision for B, and the same for C,** registered with the read:
    - **L\*** is the shortest of the three lengths at which the arm's median paired heading change at tS 2.5 is at least off's at L = 1.0.
    - **"Better at a matched turn":** at L\*, the arm's bench falls (Compress and Crouch, Big) are fewer than off's at L = 1.0, its falls after the steer are no more than off's, and on `hisway` its falls are no more than off's.
    - **"Worse at a matched turn":** at L\*, its bench falls are more than off's at L = 1.0.
    - **Otherwise:** level. Report the counts beside the call.
- **Q3, Part 2: the share ends at the release.** This is the round's one `src` change.
  - **The switch:** `?slipEnd=release`, together with `slipShare=third`. The slip share acts only while the stick is held past its deadband (3.6p's test, |steer| > `STEER_DEADBAND`). Once the stick centres, the shipped steady turn returns, at the easing lean.
    - Off by default, read through `devParam`, pinned off online and added to `RIDER_KEYS`.
    - With it unset, the build rides as 3.6u's.
    - The deep picture's scope (the mark) is unchanged.
  - **The arm:** B′ `&deepPicture=on&deepScope=stance&slipShare=third&slipEnd=release`.
  - **Pre-register the exact construction** before any game run. Say how the aim changes at the release: in one tick, or eased. Pick one and give the reason.
  - **The model screen** closes each design on its own picture: the deep picture (R1 at rail 0) for B and B′. Do not use today's picture for the deep designs; 3.6u found it is the wrong board for them. It screens only, by 3.6u's rules 1 and 2.
  - **The controls,** before any screening number is read, as 3.6u's brief Q5:
    - with every switch off: the quick report 26 of 26, the full report 227 of 227, the byte check, `tsc` and the gain lock;
    - B′'s straight rides frame-identical to B's.
  - **The screening:** 3.6u's set and readers (Big seeds 1–3 with the bench's 80, `hisway`, `release0`, the straight deep rides, Snap and standing tall; the test wave's eight), against 3.6j's off rows. Report B beside, from 3.6u's rows.
  - **His standing lines,** as 3.6u's brief Q7:
    1. at most 1 regression in a full report;
    2. falls no worse (47 / 22 / 2);
    3. no slower turn and no nudge, with each line-3 mean's standard error and up / down count;
    4. (a) falls during the steer at most 33 pooled, or (b) the straight swing damped twice (B′'s straight rides are B's, so (b) is settled by identity).
  - **The full report** for B′ if it meets lines 2 and 3 in the screening.
  - **His ride:** a passing arm on port 5183. If none passes, the closest arm meeting lines 1–3, labelled as not passing. Otherwise nothing. The coordinator serves it after review.
  - **Run B′ in Part 1 as well,** at the three lengths, so its curve sits beside B's.

## What is known (read these first)

- **3.6u's README** §0–§13, with the coordinator's review §13: the switches, the mark, the release, `hisway`, the model screen's lesson and the full reports.
- **3.6p's README** §1–§3 and §7, with the review §9 (`git show 4151f598:docs/research/stability/after-steer/README.md`): the release, the catch and the two arms that failed (`afterSteer=body|pace`).
- **3.6s's README** §2 and the review §11 (`git show 6d5e508f:docs/research/stability/slip-aim/README.md`): the aim's slip brakes the lean.
- **The stability system:** `docs/research/stability/README.md` and `npm run report:stability`.

## The evidence to return

- **The commits,** with their order and times.
- **Part 1:** the identity control, the table per arm and length, the curve, and the decision for B, C and B′.
- **Part 2:** the construction, the model screen, the controls, the screening per line, the full report with every regression explained, and which line B′ meets.
- **A README** in this folder, with "For Vicente" in plain words. List the edits How the Surfer Moves needs. Do not edit the page itself.
- Give every physical result with its input, sample, time and reference frame.

## Logistics

- Work only in `.claude/worktrees/less-stick`, on `claude/less-stick`. Its `node_modules` is a symlink to the main checkout's. Never commit it.
- **Do not touch** `.claude/worktrees/rail-loop` (3.6v, running) or `.claude/worktrees/calm-turn`. Do not touch their runs (`<scratch>/36v/`, `<scratch>/36u/`). 3.6u's runs are read-only.
- `<scratch>` is `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`. Put raw runs in `<scratch>/36w/`. 3.6j's off is `<scratch>/36j/scr/off`.
- **Game processes.** The machine runs at most 8 in all.
  - While 3.6v runs, use **at most 4** of your own at once.
  - Count machine-wide (`ps`) before each start, and start only while fewer than 8 run in all.
  - A stability report counts as its `--jobs`.
- **The quick report** runs with no switch after each `src` change, and the full report before the hand-back.
- Commit with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Push with `git push origin "HEAD:refs/heads/claude/less-stick"`, and check it with `git ls-remote`.
- Stage only your own paths.
  - Never `git add -A`, never commit `node_modules`, and never use a bare `git stash`.
  - Never run the whole vitest suite; use a path filter (inside a worktree, `npx vitest run src/<path>`).
  - Never open a PR, and never merge.
- Benchmark timings in bundled Node, not under vitest. In zsh, an unquoted `$VAR` does not split into words.
- **Usage:** at 80 % of the 5-hour window, stop at a clean pushed commit and hand back. Commit and push at every milestone.
- **Effort:** high. This is a diagnosis with an implementation whose causes are open (`CLAUDE.md`'s dispatch rule).
