# Order: the guard's growth at 30, second round

1 January 2027, 05:10 UTC. Coordinator on the M1 (Opus 5.6, max). Builder: the one of the first round, Opus 5.6 at xhigh (the coordinator's reason: a control loop of two guards in
which a wrong sign shows only after minutes; the first round found a fault in the order by itself). Branch `claude/guard-grows`, on top of ef8d3d78f. One new commit.

**Why:** Codex read ef8d3d78f ("yes after these changes", `review-guard-grows-astra.md`). I repeated its cases on the page model of `pictureGuardLoop.test.ts` and on the stored
loads of the six rides, every cure by itself. The three below hold, and on the stored loads they cost nothing (25 minutes, both seas, one draw: 29.53 real FPS, 2.1 % slow, 67 % width
before; 29.54, 2.1 %, 67 % with all three; 3.9 changes a minute both times).

## What to change (all of it only where a picture takes two steps)

1. **A picture left out counts only where the next one comes late for it.** On a screen of 50 at a limit of 30 the limit itself leaves gaps of 40, 40 and 20 ms. A card of 39 ms
   can't make the short one; that picture is left out and comes at 40, which costs nothing. The count takes it for lost time, and the sea's guard goes down to half the width for good
   (menu of 2 s at 5 ms, then 39 ms, limit 30, hold: 25.0 pictures a second and 78 % before ef8d3d78f, 25.0 and 50 % with it, 78 % again with this cure). So: remember when the last
   picture was drawn (for this count alone: `drawn` is forgotten by a breath), and count the pictures left out since only if the one of this callback comes more than `late` after it.
   On a screen of 60 that is every one that costs a refresh. Known and accepted: waves of 24 and 37 ms for 3 of 14 s, limit 30 at 60, hold: 30.00 pictures at 64 % with ef8d3d78f, 29.86 at
   84 % with this cure (29.94 at 84 % before ef8d3d78f).
2. **A growing at one pace says nothing at the other:** `grewAt` is forgotten when the pace changes. (Codex: grown at 30, in trouble 1.35 s later at 60, and the first wait there
   became 90 s.)
3. **Growing at two steps needs proof:** pictures read for `steady.ms` since the last breath, rest, change or new sea, none of them late. Today a breath clears the late ones, and in the
   same callback in which the guard finds a card too slow for the smallest picture (`floor`), or right after a rest, it grows. (Limit 30, 80 ms, no hold: 1.0 change a minute before, none
   with this.)
4. **A sample with a time that is no number** breaks the chain of the count, as an undefined one does. Nothing else about such a sample changes.
5. **The expression in `main.ts`** is written twice, there and in the loop test, so undoing it in the page fails no test. Make it one small pure function that both use. The values
   stay the same to the last bit.

At one step a picture nothing may change, not one digit: I run `same.mjs` on your commit again.

## Tests

- For each of 1 to 4 one that fails on ef8d3d78f. For 2 both directions.
- Codex undid single parts of ef8d3d78f and all eleven new tests still passed. Make these fail: the old rule about long waits back (the test gives waits of 8 ms, the line at 30 is
  9.67: give 11); `within` at 5 or at 30; `every` at 6; `reset` without clearing the failed trials (its test changes to a pace whose count was nought already). Undo each of them once and
  say which test fell.
- The 50 old tests and your eleven stay, unless one of the cures above makes one of the eleven wrong: then say which and why.

## The guard's paper (`docs/research/picture-guard-2026-12-31/README.md`)

- The waits of the two paces are not fully apart: say what they share (Codex on lines 198 to 199), or that they no longer do after cure 2.
- The largest loss is not at 50 ms but at 47: 30.00 before, 29.07 now by Codex, 28.9 in my own run of 600 s. Look for the largest between 40 and 80 in steps of 1 ms with the final code.
- Say plainly that the size changes more often now: about four times a minute on the stored loads where it was 0.2, and 13 times in the worst minute Codex found (sea 1000). I tried
  one cure (no growing while the sea's guard holds the picture smaller): 5.4 a minute instead of 3.9, so it stays out.
- "Not ridden yet" stays until I send you the numbers of the rides.

## Working beside the rides

A ride is measured until about 05:13 UTC and none after it until your commit is there. Write first; every test, type check or model run through
`node docs/research/m1-30fps-2026-12-25/quiet.mjs <command>` of the folder `m1-30fps` (it waits while a ride is measured), two workers, `--testTimeout=600000`.

**Evidence to return:** the commit; for each cure the numbers of its case before and after; which test fell for which undone part; the two guard files, then the whole of `src/game` once on
the committed code; types. No push.

## What became of it (coordinator on the M1, 1 January, 06:15 UTC)

- **fa0fe2a90**, the builder's: points 1 to 5, and one condition more that the builder found necessary. With point 3 alone a trial on a screen of 50 without the hold ended at 25 pictures a second
  for good, where it had had 30: the size that failed was kept because the card read as free. Now a size that failed within 8 s of growing is taken back in any case.
- **86f9edfd2, a second change that I ordered afterwards, is left out** (it stays on this Mac as `claude/hold-own-steps`). In the page model a screen of 100 looked stuck at 20 pictures a second for 30:
  a picture drawn without a step of its own was followed by one that is left out, for ever. So the hold was to count only steps that were on their way before the callback's own. Codex's second reading
  ([`review-guard-grows-2-astra.md`](../review-guard-grows-2-astra.md)) advised against it, and named what my model lacked: **the picture whose size has just changed is always drawn**. With that in the
  model fa0fe2a90 alone has none of 228 steady cards a picture a second under 1d22423e9, with steps of the sea of 2, 3, 5 and 8 ms, and 12 to 30 of them a picture or more over it. Nor was the
  stuck loop ever seen in the real game here: called as on screens of 50, 75 and 100 (Medium at 30, 90 and 75 s) and of 90 and 100 (Low at 60, 75 s).
- **60162b31c**, mine, by Codex's advice: what grew at one place is no failed trial at the next. And the loop test's page now draws the picture whose size has just changed.
