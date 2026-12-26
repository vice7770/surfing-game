# Second order: the numbers of `?autoThirty=on`, on the build with the cheaper sea step

Effort: medium (the code is there; what is missing are numbers and one rule). Your first part is accepted and joined: `claude/m1-30fps` 556327514. Start from the newest `claude/m1-30fps` (fast-forward your branch to it).

**Why a second round.** `claude/sea-step-30` is joined now. The next water goes to the card before the foam and the snapshot are worked out. So:
- `deviceMap` (your `waitMs`) is only what is left of the water after the processor's later work. Its shortest tenth is no longer the water alone: it can come near 0.
- `total - deviceMap` (your `ownMs`) counts all of the processor's work, but only about 7 ms of it stand between two waters. The rest runs while the card works.
- So `rideNeeds` may say yes where the ride runs at 0.77. Find what the worker can say honestly now (the time from the step's start to the sending of the next water, and from the sending to its return: the sea builder's `pipelineMs`
  has or can get both), and put the rule on that. Keep the rule one line long that a reader can check by hand.
- The same for the guard's `workShare` (your own note: this M1 is not caught; with the water added it is 0.9). Say what the share means after your change.

**What to measure, in this order. Nothing else, and one at a time (the night rides sleep only for these minutes):**
1. Medium at 30 and Low at 60, one ride each of 95 s (`long.mjs`), and the menu's test twice. From these: the ride-over-menu factors for picture and work, for both levels, and the mark. The Low ride has never been made; it settles whether this
   M1 gets Low at 60 or at 30.
2. Your final rule: the verdict in three runs; then 12 s of ride and walk with what it chose.
3. The same as a common laptop (`--as=1.4x1.25`) and at `2x1`: one run each.
4. The guard for 3 minutes through broken water, `guardAfter`, one ride. Compare with the night's guard ride (0.864, half size for 56 % of the time).

Each sample carries the fixed sum; 16 ms or more (times the factor with `--as`) is thrown away and said.

**Not to do:** no enlarged pictures, no other spots, no new switches.

Write the numbers into `AUTO30.md` (replace what they correct, keep it at 60 lines or less). One commit for the rule, one for the page. No push. Report in 200 words or less.
