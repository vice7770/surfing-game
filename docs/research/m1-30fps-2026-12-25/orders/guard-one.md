# Order: at the player's 30 one guard decides (1 January 2027)

For one builder, Opus 5.6 at xhigh. The reason for that effort: the change is small, but it stands between two guards whose sizes meet, and everything outside one state has to stay
the same to the last bit.

## Why

`src/game/seaGuard.ts` keeps the sea at real time, `src/game/pictureGuard.ts` keeps the pictures coming evenly. The smaller of their two sizes is drawn. At the player's 30 pictures a second,
in the Canyon's Big waves, on an M1 (Medium), that makes the picture smaller than either guard would alone. Rides of 25 minutes of the real game, as played, sea 7232, three of each:

| | Real pictures a second | Slow seconds | Width |
|---|---|---|---|
| Both guards, the game as it is (1d22423e9) | 29.68 29.53 29.61 | 94 of 4,498 | 57.0 68.2 59.5 % |
| Both guards, with growing by trial (`claude/guard-grows` 60162b31c, not merged) | 29.57 29.59 29.53 | 96 of 4,499 | 69.4 65.3 65.1 % |
| The sea's guard alone, hearing of the pictures left out | 29.55 29.63 29.52 | 100 of 4,499 | 72.4 71.6 73.8 % |

So one guard is enough there, and better. In 176 stored rides at 30 (1,030,210 pictures) 96,320 came late, and the hold (`pictureHold.ts`) had left out 95,780: on this Mac nearly every late picture is one
that was left out. On another computer the browser itself may call the page late; then nothing is left out, and the sea's guard would hear nothing (on paper: 20 pictures a second for good). So it has to hear of every late picture.

## The rule

**When.** The picture guard *stands aside* for a callback when all three hold:

1. pictures may be left out now (a new field of its sample, `held`);
2. the interval is over 25 ms, one and a half steps of the sea;
3. the screen shows a whole number of its own pictures in the interval (60, 90, 120, 240 a second at a limit of 30; not 50, 75, 100, 144): interval over the shortest `screen` read since the guard was made or last
   `reset`, this callback's reading included, is within `WHOLE` (0.08) of a whole number, one at least. The shortest since then, and not the last minute's as in `learn`: a card that is behind paces the calls, and its
   pace must not pass for another screen's.

**What it does then.** It is as on a pause (`frame(undefined)`): its own size, what it knows of each place and its waits stay as they are, no breath, nothing timed, nothing read. Its size doesn't count for the drawing: for
that it is 1. When it no longer stands aside it goes on as after a pause, and its own size counts again. `frame` returns whether the size that counts has changed, so that the page makes its canvas anew on going aside and on coming back.

**What it tells the sea's guard.** A running total, `lost`, in seconds. For each picture that was drawn (known at the next callback, when the count of pictures left out has not grown) and that has another drawn one before it in an unbroken
row: the gap between the two, and if it is over 1.1 intervals, `lost` grows by the gap less the interval. Not where the page's own work for the earlier of the two took `idle` (0.95) of the interval or more: then the page itself made it late, and no size helps.
A row is broken by `frame(undefined)`, a sample that can't be used, another sea, a callback more than `gapMs` after the one before it or not after it, a `reset`, and a callback at which the guard doesn't stand aside. A change of the size does not break it.

**The page** (`src/main.ts`):

- `held` is true where the sea's guard is there and a ride's pictures may be left out: the rule of `physicalRender` (`pictureHoldRule(…)`), and not on the beach. Take that expression out into one place and use it in both.
- The sea's guard is told `lost` less `letOff`, where there is a picture guard; without one as today.
- The picture guard's size that counts is the one in `pixelRatio()`.

Nothing else changes. Don't touch `seaGuard.ts`, `pictureHold.ts`, `frameLimit.ts`, `stepClock.ts`, the page's list of switches, or any constant that is there. No new switch.

## How to work

- Branch `claude/guard-one`, in the working copy `.claude/worktrees/paddle-water` (it stands on it, at 1d22423e9 = `main`). Commit there, don't push, touch no other working copy and no other branch.
- The tests first, and see each fail before the code is there. At least:
  1. standing aside: late pictures (left out, and late by themselves) make no breath, no smaller size and no timing, and `lost` has what the rule says, to the last digit in a case worked out by hand;
  2. the page's own work as the cause: nothing is lost;
  3. a limit of 60; 30 without `held`; 30 with `held` on screens of 50, 75, 100 and 144: with random callbacks (loads, pauses, new seas and places, resets) the same sizes, breaths, history and timing as the same guard fed without `held`, and `lost` stays 0;
  4. a screen of 120 whose calls come 41.7 ms apart for more than a minute: it still stands aside;
  5. going aside from a smaller size of its own, and coming back: the size that counts, and what `frame` returns;
  6. the page's loop (`pictureGuardLoop.test.ts`; its model on `claude/guard-grows` can leave pictures out and is the better one: take it over, with the tests that still make sense): at 30 with the hold, on screens of 60 and 120, steady cards of 34 to 56 ms hold 29.5 pictures a second after a minute;
     a heavy minute and then a light one: the picture is back at full size within two minutes (with today's guard it isn't: show that the test can fail);
  7. whatever in `src/main.ts` can be tested as the neighbours do it.
- Then the code, as small as it can be. Read the comments of the file you change and write in their manner: short, plain, for somebody who wasn't there. No names of computers' owners, no paths of this Mac.
- `docs/research/picture-guard-2026-12-31/README.md`: where it says what happens at the player's 30, a short section "The player's 30" with the rule, the table above, the 96,320 and 95,780, and the sentence that it was not ridden yet with this code (I replace that one after the rides). Where the
  text before it is no longer true, mend it there too.
- Tests: `npx vitest run src/game/pictureGuard.test.ts src/game/pictureGuardLoop.test.ts src/game/pictureHold.test.ts src/game/seaGuard.test.ts --configLoader runner --no-cache --maxWorkers=2 --testTimeout=600000`, then all of `src/game`.
  Types: `npx tsc -b --force` (four errors in `src/physics/waterPicture.test.ts` are there in this lean copy without you; no others). Node 22: `export PATH="$HOME/.nvm/versions/node/v22.17.0/bin:$PATH"`.
- Undo each part of the change once by itself and name the test that fails. A part that no test misses needs a test, or isn't needed.
- At most two heavy processes at a time, nothing with a browser. End commits with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>` and no other trailer.

## What to bring back

The commit, the diff's size, each test with what it showed before the code, the undone parts, the tests' and types' last lines, and anything in this order that is wrong or that you would do otherwise, with the reason. If the rule can't be right somewhere, stop there and say so rather than bend it.
