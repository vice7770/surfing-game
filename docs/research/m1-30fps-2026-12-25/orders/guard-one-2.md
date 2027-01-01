# Order: one guard at the player's 30, second part (1 January 2027)

For the builder of `claude/guard-one` (Opus 5.6 at xhigh; the reason as before: two guards whose sizes meet, and everything outside one state has to stay the same to the last bit). It goes on top of 6f9e453e7, which is your
e1858d73f and one line of mine: while it stands aside `describe()` says so.

## Why

Codex (Astra, xhigh) has read 6f9e453e7 and would merge it after two changes. I have both of them in my own model of the page too, with the same numbers.

**1. A size that worked is thrown away.** The sea's guard goes down one step in three seconds. Where the picture guard has found the size before and then stands aside, the picture jumps to its full size, and the sea's guard needs twelve seconds to find it again. Seconds under
25.5 pictures in the 30 s after, a card that takes 50 ms for a whole picture, on a screen of 60 (and of 120):

| | Today (1d22423e9) | 6f9e453e7 | With this order |
|---|---|---|---|
| The page has loaded | 1 (1) | 13 (12) | 2 (1) |
| New settings | 1 (1) | 11 (10) | 2 (2) |
| To a limit of 60 and back | 1 (1) | 11 (10) | 2 (1) |
| From the beach into the Canyon | 0 (0) | 13 (12) | 1 (0) |
| A larger window (20 ms before) | 1 (1) | 9 (8) | 2 (2) |
| From small waves to big ones (20 ms before) | 1 (1) | 13 (12) | 2 (1) |

**2. Time is counted as lost that isn't.** With a page opened on a screen of 120 and then moved to one of 75, the shortest time of the screen stays 8.3 ms. The guard stands aside, the gaps are 26.7 and 40 ms by turns, each of 40 counts as late, and the picture of a card that is nearly idle goes to half its
width for good (4.0 s "lost" in 40 s). The same on 100 and 50, and where a browser calls 30 times a second but wavers by 2 ms.

## The rule, what changes

**When it stands aside.** One more condition beside the three: it has played for **ten seconds** (`played`, the clock its waits count by) since it was made, since the last `reset`, and since the sample's `place` last changed. The place is looked at at every callback that can be used, whether it stands aside or not,
by itself and not through `newSea` (the same sea can get another place). Another sea at the same place begins nothing new. So at a new place and after new settings it works as ever, finds the size a card needs within a second or two, and then hands it over.

**The hand-over.** At the callback where it begins to stand aside and its own size is under 1:

- it gives that size to the page, once;
- its own size becomes 1 from then on, also in what it knows of that place (an event of its own in the history);
- the page passes it on to the sea's guard, after both guards have been asked at that callback and before the canvas is made anew (once): a new method there, `goOnFrom(scale, wallMs)`. From the level in force it goes down the ladder as long as the level's scale times the next one's is over `scale` squared, so to the level
  next to it in ratio, and never up. If that is another level: as after any step down, everything read before counts no more, and it may go up again after ten good seconds; a hold that runs stays; the last step up is no trial any more. It returns whether the level changed. Nothing else in `seaGuard.ts` changes.

**What counts as lost.** Short gaps pay for the long ones beside them. A new number, `spare`, ms, 0 at first and wherever the row begins anew. For each gap between two drawn pictures:

- over 1.1 intervals, and not the page's own doing (as now): `lost` grows by what the gap has over one interval less `spare`, never by less than 0, and `spare` goes down by what the gap has over one interval, never under 0;
- under 0.95 of the interval: `spare` grows by what is missing to one interval, to half an interval at most;
- else nothing.

On screens of 60 and 120 there are no short gaps (none in 740,877 of 92 stored rides), so there `lost` stays what it was, to the last bit.

**Small things.** `reset` ends the standing aside at once (the telemetry said "stands aside" until the next callback). What it does as on a pause is done once, when it begins to stand aside, not at every callback.

Nothing else changes, no new switch. `src/main.ts` only in `guardFrame`.

What stays as it is, and you need not cure: a card that becomes twice as slow in the middle of a sea has 6 to 15 such seconds once (today 1). Rides with a load too heavy for the M1 showed no difference there, and what I tried against it cost either sharpness or a second state.

## Tests, each seen failing first

1. The ten seconds: not at 9.9, at 10.1; a pause doesn't count; a new place begins them anew, also in the same sea and while it stands aside; a new sea at the same place doesn't; `reset` does. The tests that are there and expect it to stand aside at once: let a helper play the ten seconds first, and don't loosen what they check.
2. The hand-over: given once, own size 1 after it, at the place too; nothing given at full size; coming back to a place it knew (the pool) it has that place's size again.
3. `goOnFrom`: every scale from 0.5 to 1 from every level; never up; ten good seconds later one step up; with a hold running; the speed after it.
4. `lost` with `spare`, worked out by hand: gaps of 75, 100 and 50 a second, a browser that wavers by 2 ms by turns, one left-out picture among even ones, 41.7 ms all the time, the most of `spare`, a row that breaks, a long gap that is the page's own doing.
5. In the page's loop: the table above on screens of 60 and 120 with cards of 50 and 60 ms (at most 2 slow seconds in each row, and 6f9e453e7 shown to fail); the screen changed from 120 to 75, 100 and 50 with a card of 10 ms (the picture stays whole).
6. What is there: outside the state the same bits as 1d22423e9 (your comparison by random callbacks, with places that change now).

`docs/research/picture-guard-2026-12-31/README.md`, "The player's 30": the ten seconds, the hand-over and the short gaps, in the same plain manner; the head comment of `pictureGuard.ts`. The sentence that it was not ridden yet stays, I replace it.

## Back to me

The commits (on `claude/guard-one`, not pushed), the numbers of the tests (the four files, all of `src/game`), `tsc -b --force`, the comparison, which of the new tests failed before, and everything in this order that you found wrong or unclear. If a rule here makes something worse in your model than 6f9e453e7, stop and say so before you build
around it.
