# Order: at the player's 30 the picture guard gives the sharpness back

**Corrected on 1 January 2027, 05:10 UTC (the coordinator on the M1):** "within 5 s" below is wrong, it is 8 s. A trial can take 6.5 s to fail: twice 2.5 s until trouble is seen, and twice a
breath of ten late pictures. The builder found it on a card of 60 ms at a limit of 60, where one of the 50 old tests fell. My trial had passed all 50 only because it looked at the limit
alone; the rule as ordered also counts the screen's own time. A second round follows in `guard-grows-2.md`.

From the coordinator on the M1, 31 December 2026, by the order of the M4 Pro's coordinator (note of 18:31 UTC). Builder: Opus at xhigh (the owner's rule for every new builder; the change is small, but it sits in a loop
of two guards that has fooled three careful readers so far).

## Where

Working copy `../paddle-water` (seen from this one), branch `claude/guard-grows`, which stands at `main` 1d22423e9. It is sparse: `docs/research` is not on disk except the guard's own paper. `node_modules` is a link; don't touch its target.
Commit there, don't push. No other branch, no other folder.

You may change: `src/game/pictureGuard.ts`, `src/game/pictureGuard.test.ts`, `src/game/pictureGuardLoop.test.ts`, one expression in `src/main.ts` (`guardFrame`), `docs/research/picture-guard-2026-12-31/README.md`. Nothing else.

## What is wrong

Read first: the guard's paper (`docs/research/picture-guard-2026-12-31/README.md`), `src/game/pictureGuard.ts` as a whole, `guardFrame`, `stepWait` and `stepsFor` in `src/main.ts`, `src/game/seaGuard.ts`, `src/game/pictureHold.ts`,
and in this working copy the newest entry of `docs/research/m1-30fps-2026-12-25/README.md` with `guard-paper/README.md` beside it.

On the M1, Medium at a limit of 30, Big waves: after the first real trouble the picture shrinks to about half its width within minutes and never grows again, for 25 minutes, though the speed would hold at more.

- At 30 a picture takes two steps of the sea, so no step's wait is known (`stepWait`) and the guard goes by timed pictures (`PictureClock`, a run of five every 1.5 s).
- `grow` lets the picture become no larger than the dearest run of the last 60 s allows. At half width half of the runs read 18 ms, which would allow 0.92. But one run in ten reads 31 to 34 ms with every picture in time: in a heavy moment the
  card is a picture behind, or it is done while the page works and is seen late. In a sea of waves in sets every minute has such a run. 34 ms at 0.54 of the width count as 59 at full width and allow 0.5: the picture can't grow, ever.
- With the picture guard on, the sea's guard no longer hears of pictures left out (`leftOut: -this.letOff`). At 30 that is the better sign: with the sea's guard alone, which counts them, the same rides had the same speed and a larger picture.

## What to build

Only where **a picture takes two steps of the sea**: the interval, with the screen's own time in it (`interval` in `frame`), is more than one and a half steps of 1/60 s. That is the player's 30, and a browser that calls the page only 30 times a second.

1. **Growing goes by trial alone.** The timed runs no longer limit it. It begins 20 s after the last trouble (longer than from one Big wave to the next, about 14 s), then 8 % every 3 s. A trial that meets trouble within 5 s doubles the wait, to
   60 s at most. (Today, everywhere: 45 s, 8 % every 10 s, within 30 s, 360 s at most.) The lower limits stay as they are: at least 2 %, no growing while a late picture is among the last 2.5 s.
2. **The sea's guard counts the pictures left out again, there and only there.** The guard keeps that count, for it alone knows how many steps a picture takes: how many pictures were left out between two samples in a row while a picture took two steps.
   Not over a pause (`frame(undefined)`), not over the beginning of a sea, never less than before when the hold's own count starts anew. `src/main.ts` then gives the sea's guard `leftOut: <that count> * this.fixedStep - this.letOff`.

Everything else stays, also that a timed reading can warn (`foresee`), and the sizes after lost pictures. **Where a picture takes one step nothing may change, not one digit of one size, whether the steps' waits are known or not.** I shall
hold the old and the new guard against each other with random inputs. The first wait and the longest depend on the pace, and the pace can change while the guard lives (a browser that begins or ends to save power, the player's own
limit, which calls `reset` before the next sample): think of what `wait` and `growAt` hold at that moment.

A trial of both, made of switches, is `docs/research/m1-30fps-2026-12-25/guard-paper/trial.patch` in this working copy: it passes the 50 tests that exist, but it isn't to be copied (its count runs at every pace, its waits are global). In `guardFrame` the
sea's guard is fed before the picture guard, so the count it gets is one callback old: that is all right.

No new switch. The guard may import only `../devTools` and `./pictureHold` (a test reads that). Names and comments as in the file: short, plain, saying what and why; a constant's comment names where its number comes from.

## Tests first, and seen to fail

- At 30, a card that never loses a picture while its runs read 33 ms at every size: after trouble the picture is whole again within a minute and a half. (Today it stays small for good.)
- At 30, runs of 18 ms and one of 34 every 14 s, no picture late: the same.
- At 30, a card that loses pictures above some width: the trials that fail come further apart, 20, 40 and then 60 s, and after calm water the wait is 20 s again.
- The count: at 30 it follows the pictures left out; at 60 it stays; over a pause, over a new sea and when the hold begins anew at nought it doesn't jump.
- The two guards together at 30: a card that keeps the sea's pace only by leaving pictures out has the sea's guard step down. `Page` in `pictureGuardLoop.test.ts` stands for `src/main.ts`, so it has to feed the sea's guard as the page now does; it has no hold yet.
  A loop with the real `PictureHold` in it is `docs/research/m1-30fps-2026-12-25/guard-paper/replay.mjs` in this working copy.
- All 50 tests that exist stay as they are and pass. If one of them has to change, stop and tell me why.

Show for each new test that it fails on 1d22423e9 (or say why it can't) before you write the cure.

## The paper

`docs/research/picture-guard-2026-12-31/README.md`: point 5 ("It stays there"), the last paragraph of "The guard" (what the sea's guard is told) and a short section on the player's 30 with what was measured (numbers from the news entry, only those you
read there, with their number of rides). Plain sentences.

## How to run things

- This is the owner's own small computer (8 GB, no fan), and rides are measured on it in between. Every test or type check goes through
  `node docs/research/m1-30fps-2026-12-25/quiet.mjs <command>` of this working copy (it lets a measurement pass): from the branch's folder
  `node ../m1-30fps/docs/research/m1-30fps-2026-12-25/quiet.mjs npx vitest run src/game/pictureGuard.test.ts src/game/pictureGuardLoop.test.ts --configLoader runner --no-cache --maxWorkers=2 --testTimeout=600000`.
  Node 22 must be first: `export PATH="$HOME/.nvm/versions/node/v22.17.0/bin:$PATH"` in every command.
- Types: `npx tsc -b --force`; four errors in `src/physics/waterPicture.test.ts` are the sparse copy's own and don't count.
- At the end once: `npx vitest run src/game --configLoader runner --no-cache --maxWorkers=2 --testTimeout=600000`. No browsers, no builds, no servers, no agents of your own. Stop only what you started.

## What I need back

The commit (message in the project's style, plain, ending with the line `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`); the output of the tests before and after; every place where you did something else than written here,
and why; and what you think is wrong with this order.
