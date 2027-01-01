# The drops at the waves, and a guard that watches the pictures (31 December 2026)

`?pictureGuard=on`, `src/game/pictureGuard.ts` and `src/game/stepClock.ts`. The owner, after playing: "foam causes the game to have unstable fps causes really big
drops. Impossible to play right now if not for testing."

## What was measured

The built game as the owner has it (ea8279bb3), in Chrome without a window at 60 Hz, on the owner's M4 Pro, High, the Canyon, Big waves, midday, 1512 x 982 at
density 2 (2646 x 1718 pixels), nothing else running. It comes in through the menus, and a surfer is put standing 3 m before the highest crest, falls, lies five
seconds in the white and is put before the next one. Counted are pictures really drawn, second by second, from the first one on.

| The same sea (seed 118), 60 s | Drawn a second | Seconds under 55, of 60 | The least | Width | The sea's pace |
| --- | --- | --- | --- | --- | --- |
| The game as it was, its first 34 s | 57.2 | 7 of 34 | 43 | 1.00, then 0.85, 0.72, 0.61 (0.84 in the mean) | 0.99 |
| No guard at all | 55.3 | 22 | 44 | 1.00 | 0.97 |
| No guard, no live foam | 55.8 | 20 | 46 after the first seconds | 1.00 | 0.57 |
| No guard, the cheaper pile of foam | 51.5 | 36 | 38 | 1.00 | 0.89 |

- In calm water the card is busy 82 to 91 % of the time and nothing is lost. As a wave with its foam comes close it is busy 100 %, and 43 to 55 pictures a second come
  for two to four seconds.
- The pictures lost are left out by `pictureHold.ts`: the sea's next step lies on the card behind the picture and comes back after the next picture was due.
- It is not the foam alone: without it the card is as full, and the sea falls behind instead, for nothing leaves pictures out there.
- The page's own thread is idle two thirds of the time, and the card runs at its full clock throughout.
- **Size is enough.** With the width changed every 0.7 s among 1, 0.85, 0.72, 0.61 and 0.5 on that sea, full width lost pictures at every wave (48 to 56 a second);
  0.85 and less lost none.
- **`seaGuard.ts` can't see it.** It watches the sea's speed over two seconds and more, takes one step of 0.85 each two seconds at most, and tries the larger size again
  after ten good seconds, that is, before the next wave.
- Older readings of 60 a second were right for what they read: they let the guard settle for 15 s at one place and then took a mean.

Three more things came up, and none of them is the card's load:

- **The first two seconds of a ride: 43 to 48 a second with the card half idle.** A sea begins with no time owed, and on a screen of 60 a second a picture is exactly as
  long as a step of the sea. Whether a tenth of a millisecond is missing then decides between no step and two, and a picture without a step of its own is left out. In the
  times without a window this ends after two seconds, when the two clocks have drifted apart by that tenth. Replayed on 60 pictures a second to the digit it never
  ends: every third picture is lost. Replayed on the callback times of the owner's own 120-Hz screen
  ([frame-gaps-2026-12-12](../frame-gaps-2026-12-12/README.md)) it costs 0.1 to 0.3 pictures a second, for there the picture after one left out comes half a step later, and
  that takes the count off the edge.
- **The jam.** After a hitch the page is called 50 times a second and draws 28 pictures. Each picture that was left out leaves two steps for the next one, whose answer
  comes back later still. It held for more than seven seconds. Ten pictures with one step each ended it at once.
- **Thirty exactly**, from the first moment on, in 7 of about 36 fresh browsers without a window while everything else on the computer stood still (none of 23 beside other work). It is the browser's
  own doing: its log gives every frame `"interval_us": 33332, "unthrottled_interval_us": 16666`, for the page and for the display alike. A moved mouse frees it at once and
  for good; a style animation, the menu's films emptied or taken out of the page, or an event made up in the page don't. Chrome's source (read at HEAD, 31 December:
  `external_begin_frame_source_mac.cc`, `root_compositor_frame_sink_impl.cc`, `frame_interval_decider.cc`) says how: two films that play at once may set the display's pace to
  33.3 ms for a while, and on the timer Chrome falls back to when it has no display link, that pace is read back as the display's own and stays. With a display link, that
  is in a window on a screen that is awake, it is worked out anew each time. So a trap of the readings here, not a fault of the game: a run that begins at 30 counts for
  nothing, and the test's player clicks through the menus with a real mouse (none of its nine runs so far began at 30).

## How a wave announces itself

The first two forms of the guard asked the card once a second how long a picture took (a fence behind it), and a picture that filled the interval was the warning. On a
ride with every picture timed at full width that reading turned out wrong in one direction. **The page can only look between its own tasks.** While it works on the next
picture, 5 to 7 ms, a picture that is done isn't seen to be done. Of 2,300 pictures many read 8 to 10 ms, hardly any 11 to 13 and most 14 to 18; of those that read 13 to 16 ms
two thirds had more than 3 ms without a look before the end, and they can have been done after 10. Whole calm stretches without one lost picture read 16.0 to 16.7 ms, "full".
So the picture was made smaller than it had to be.

**The sea's own steps tell it truly.** Each step goes to the same card, and the worker writes down how long it waited for its answer (`pipelineMs.deviceMap`). While the card
has room that is always the same short time. Where the picture before isn't done yet the step lies behind it:

| Wait of a step, ms | Middle | One in ten over |
| --- | --- | --- |
| Calm water beside the waves | 2.6 to 3.5 | 2.9 to 4.5 |
| The two seconds before the first lost pictures | 3.5 to 4.0 | 8.1 to 8.8 |
| While pictures are lost | 9 to 16 | 13 to 30 |

The sign: three steps of the last thirty that waited longer than the calm ones by a fifth of an interval and by 1.25 of what those wait, here 3.7 ms. It came 1.5 and 0.9 s before
the first lost picture of the two waves of one ride and 2.4 and 2.7 s before those of the other; over 80 s it came once for nothing. The second part is for slower cards: on an M1
at Low a calm step waits 6.5 ms, one in ten more than 10, and with half of a calm wait in place of 1.25 its picture was drawn at 71 % of the width for a whole ride, for nothing. Only a step that is its picture's only one counts: a second one is handed over when the first is back, behind the
picture, and waits for all of it. So at the player's 30 pictures (where this guard is at work there, see "The player's 30"), and where the processor steps the sea, there is no such sign; then a run of six pictures is timed every
1.5 s and the mean of the last five counts. Each time runs from where the one before it ended, so a late look lengthens one and shortens the next, and the mean stays.

## The guard

1. **It looks ahead** (above). A warning takes the width to 0.9 of what it is and looks again 0.3 s later; warnings alone never go under 0.7.
2. **Late pictures are trouble at once:** four lost in half a second, or eight in two and a half (four at the player's 30, where half as many pictures are due), or fewer than 95 % of the
   pictures that were due in two and a half. Late is half of one of the screen's own pictures more than the longest gap the
   limit leaves on that screen: at a limit of 60 the pictures come 13 and 27 ms apart on a screen of 75 Hz, and 14 and 21 on one of 144.
3. **A breath:** ten pictures in which the sea takes no more than a picture's own steps. It loses a tenth of a second and frees the jam. If the pictures then come in
   time, nothing else changes.
4. **Else the size**, in one go, as the card's own time for those pictures asks. Pictures that are late though the card was done with them early are not the card's fault: the
   size stays, and the guard rests, one second at first, twice as long each time it comes again at once. The same at the smallest size, where nothing is left to give: a breath
   takes some of the sea's time, and without a rest a card far too slow would run in slow motion for good.
   A rest ends early once the pictures have come evenly for 2.5 s: what held them is gone. And a page whose own work takes the whole interval keeps its picture too, for no size
   helps it (its times of the card are long only because it can't look sooner).
5. **It stays there.** After 45 s without trouble the size grows by at most 8 % every ten seconds, by trial, if no more than one of the last thirty steps waited long: a warning or trouble soon after doubles the wait. While a breath
   of the last minute says how much was needed, it grows no further than that.
6. Each place (spot and size of the waves) keeps what it needed, so the second ride begins right. New settings or another window begin at the full size, and a new sea finds the
   guard awake.

**The steps** (`stepClock.ts`): a picture takes as many steps of the sea as the one before it until the time owed is three quarters of a step off. The sea is never
further from the clock than 12 ms and doesn't drift from it.

The smaller of the two guards' sizes is drawn, and this one reckons from the size really drawn. The sea's guard is told what the breaths let off, and no longer counts the
pictures left out: this one does. (At the player's 30 in the Canyon it is the other way round, below.) Never online, never while the menu's test runs, never in the Wave Lab, slow motion or a
pause. Drawing only: no ride, no wave changes.

## The player's 30

At 30 pictures a second the two guards together made the picture smaller than either of them would alone. Rides of 25 minutes of the real game, as played, on an M1 (Medium, the Canyon, Big
waves, seed 7232), three of each:

| | Real pictures a second | Slow seconds | Width |
| --- | --- | --- | --- |
| Both guards, the game as it was (1d22423e9) | 29.68 29.53 29.61 | 94 of 4,498 | 57.0 68.2 59.5 % |
| Both guards, this one growing again by trial (60162b31c, not merged) | 29.57 29.59 29.53 | 96 of 4,499 | 69.4 65.3 65.1 % |
| The sea's guard alone, hearing of the pictures left out | 29.55 29.63 29.52 | 100 of 4,499 | 72.4 71.6 73.8 % |

So there one guard is enough, and the picture is sharper with it. This one **stands aside** at every callback where

1. pictures may be left out (`pictureHold.ts`: the Canyon with its live foam, not the beach) and the sea's guard is there to hear of it;
2. the interval is over 25 ms, one and a half steps of the sea;
3. it has played for ten seconds at this place, since the page was loaded or the settings changed. A pause is no play. A new sea at the same place begins nothing new; another place does, also in the same sea; and
4. the screen shows a whole number of its own pictures in the interval: 60, 90, 120 or 240 a second at a limit of 30, but not 50, 75, 100 or 144, where the limit itself leaves uneven gaps. The
   shortest time of the screen read since the last new settings counts, not the last minute's as for late pictures (2): a card that is behind for long is no other screen.
   A first reading, out of eight calls, can be 2 % too short, and then it would never stand aside. But the page has counted since its first frame, through the menu and the loading card, and reads 61 calls: 8.302 to
   8.364 ms all through the record of a screen of 120, where eight read as little as 8.10.

It is then as on a pause: no breath, nothing timed, and its waits and what it knows of other places stay as they are. Until it has stood aside once it is the guard it was, to the last bit. After that it goes on as after a pause.
Only the wait for the next pictures that it times, 1.5 s, goes on meanwhile, so that they come when they would have. Without that they came 0.78 s after every change to 60 on a page just loaded, and not at any moment: of 3,000 such
changes with a short heavy spell 110 cost width, where it was 58 with the guard as it was.

**It hands its size over.** The sea's guard goes down one step in three seconds, this one finds the size a card needs in one or two. So it works as ever for those ten seconds, and as it begins to stand aside it gives its size
away, once: the sea's guard goes down to the step next to it (never up), and goes on from there as after a step of its own, up again after ten good seconds. This one is at full size from then on, at that place too. Without the
ten seconds and the hand-over a size that worked was thrown away, and the sea's guard needed twelve seconds to find it again. Seconds under 25.5 pictures in the 30 s after, in the model of the page, with a card that takes
50 ms for a whole picture, on a screen of 60 (and of 120):

| | Both guards (1d22423e9) | One, without them (6f9e453e7) | One, with them |
| --- | --- | --- | --- |
| The page has loaded | 1 (1) | 11 (11) | 2 (1) |
| New settings | 1 (1) | 11 (10) | 2 (1) |
| To a limit of 60 and back | 1 (1) | 11 (10) | 2 (1) |
| From the beach into the Canyon | 1 (1) | 13 (12) | 2 (2) |
| A larger window (20 ms before) | 1 (1) | 9 (8) | 2 (1) |
| From small waves to big ones (20 ms before) | 1 (1) | 13 (12) | 2 (1) |

Each of these is one ride. Over 480 (cards of 45 to 60 ms, each row begun at ten different moments) it is 1 to 3 seconds with them, mostly 2, and 3 in eleven rides; without them 5 to 19; with both guards 1 or 2.

What stays: a card that becomes twice as slow in the middle of a sea has 5 to 16 such seconds (both guards: 1 or 2), and again each time that the load comes back after the picture has grown. And `?autoThirty=on`, which is not in the page's list, was only read: where the sea's guard goes to 30 by itself
at full size, this one would hand it the smaller size that it had found at 60.

**What it tells the sea's guard** is how much later than they should the pictures come (`lost`). Every gap between two drawn pictures counts by its sign: what it has over the pace is lost, and what it has too little pays for the
next that are too long, half an interval at most. Nothing is lost where the page's own work for the earlier of the two took 0.95 of the interval or more, for no size helps that, nor over a pause, another sea or a stall of more
than a quarter of a second. So uneven gaps that make thirty a second lose nothing, as long as half an interval holds what the short ones save: 26.7 and 40 ms by turns on a page that was moved
from a screen of 120 to one of 75 and still goes by the 120 (4), or a browser that wavers by 2 ms. Fifteen of 30 ms and then fifteen of 36.7 are thirty a second too, but 2 s a minute are lost by them.

The pace is the one the screen keeps: the interval, or the whole number of its own pictures in it (4) where that is a little longer. On a screen of 58 every gap is 34.5 ms, and none of them is late; against the bare interval 3.4 %
would be lost for good, and the picture of a card that is nearly idle would go to half its width. It goes by the screen's time as it reads now, where two or more of its pictures make the interval, and else by the shortest. For
readings scatter, and the shortest is a little too short: with that alone the picture of the model stayed at half its width for good after a heavy spell on a screen of 59 whose calls come unevenly. And a page that is moved from a
screen of 120 to one of 58 has the pace of the new one. One picture is no pace: a card that is behind stretches the calls until each of them draws one.

There were limits at first: only a gap over 1.1 intervals counted, and only one under 0.95 paid. Gaps just inside them deceived the count both ways. 37.9 ms and three times 31.8 are thirty pictures a second, but 2 s a minute were lost
by them, and the picture went to half its width. And on a page that was moved from a screen of 240 to one of 165 a card of 45 ms stayed at 27.5 pictures a second, nearly all gaps 36.4 ms, and nothing more was lost.

It has to be every late picture and not only those left out. In 176 stored rides at 30 on that M1 (1,030,210 pictures) 96,320 came late, and 95,780 had been left out, nearly all of them. But on another computer the
browser itself may call the page late. Then none is left out, and the sea's guard would hear nothing: on paper 20 pictures a second for good.

In the model of the page (`pictureGuardLoop.test.ts`) steady cards of 34 to 56 ms a picture hold 29.8 of 30 pictures a second on screens of 60 and 120 Hz, and after a heavy minute the picture is whole again within two
minutes; with both guards it is not. Where no picture is left out and the browser calls late it is 29.0 to 30: the sea's guard lets up to three in a hundred go.

**Ridden with this code** (joined with 44c646445) on the same M1, as played, quiet, Big waves, 1 January 2027:

| | Real pictures a second | Slow seconds | Width |
| --- | --- | --- | --- |
| 25 minutes, seed 7232, two rides | 29.62 29.56 | 55 of 2,999 (1.8 %) | 70.1 73.2 % |
| 8 minutes, seed 7232, two rides | 29.53 29.50 | 25 of 959 (2.6 %) | 77.5 79.5 % |
| 8 minutes, seed 1000, two rides | 29.47 29.65 | 25 of 959 (2.6 %) | 75.5 72.6 % |
| The game without it (44c646445), 8 minutes, one ride of each | 29.63 29.76 | 15 of 959 (1.6 %) | 65.5 59.6 % |
| At a limit of 60 (Low), 8 minutes, seed 7232 | 59.93 | 0 of 480 | 96.7 % |

The lines had been set before. All are kept but one: 49 slow seconds were allowed in the four rides of 8 minutes, and it was 50. All rides of each together, 6,416 s without it (1d22423e9 and 44c646445) and 4,917 s with it: 29.6 real pictures a
second both, 2.0 and 2.1 % slow seconds, 63 and 73 % of the width.

In `main` since 1 January 2027, 20:14 UTC, and in the owner’s game since that evening, at the owner’s yes to the question with the missed second in it.

**Known, and left so:** after a move from a screen of 120 or 240 to one of 85 or 100 it can be up to 1.0 picture a second slower than the two guards were, with a narrower picture, until new settings or a reload, for the shortest time of the screen is still that of the old one (4). If it forgot the old
screen after a minute, the two guards would be back at all the other uneven screens too, where they take 22.5 to 25 pictures a second for on time. In the model, 180 such moves to screens of 48 to 165: 26.3 real pictures a second with both guards, 27.9 with this, 26.2 if it forgot.

## Results

The same page, menus and seas; every picture from the first on; "lost" are the pictures left out in the whole run (34 to 60 s). The numbers on the right are those of 28c1edd6d, both readings cured (04:47 to 04:53 UTC).

| Level, seed | The game as it was: a second / least from the 3rd second on / lost / width | With the guard: a second / least / lost / width |
| --- | --- | --- |
| High, 118 | 57.2 / 43 / 87 / 0.84 | 59.9 / 58 / 4 / 0.74 |
| High, 7202 | 59.0 / 50 / 41 / 0.83 | 60.0 / 59 / 1 / 0.78 |
| High, 5663 | 58.7 / 50 / 52 / 0.82 | 60.0 / 58 / 2 / 0.76 |
| High, 5116 | 59.1 / 53 / 58 / 0.91 | 59.8 / 55 / 8 / 0.83 |
| Ultra, 118 | 57.9 / 45 / 71 / 1.03 | 59.7 / 54 / 15 / 0.88 |
| Medium, 118 | 59.1 / 59 / 31 / 1.00 | 60.0 / 59 / 2 / 1.00 |

- Seconds under 55 pictures, High, all four seas together: 16 of 174 before, none of 160 now. The first two seconds of a ride (43 to 48 before) are at 60.
- What it costs is sharpness: 0.74 to 0.83 of the width in the mean instead of 0.82 to 0.91, never under 0.7 by a warning alone. The picture is whole until the first big wave comes, or until
  something else fills the card: on seed 118 a disturbance in the first three seconds (waits of 13 to 33 ms, not the game's own; the run before had none) made it small nine seconds before the wave
  (0.74; 0.82 without).
- **With another game page open on the same computer** a ride of seed 7202 had 54.7 a second, least 40, at 0.54 of the width (an earlier form): a card that somebody else fills too can't be
  helped by a smaller picture alone.
- Steps on the way: the first form saw late pictures only (59 a second, one lost second at every first wave); the second warned from two single readings and halved the
  width for nothing; the third took all it wanted at the first warning (1.00 to 0.72 at once); the fourth, read by Codex, warned by six fences in a row (59.6 to 60.0 a second, 2 to 15 lost,
  3 of 148 seconds under 55, at 0.77 to 0.84).
- Not measured: Safari and Firefox, a window that is really shown (all runs are without one), the Wave Pool beyond one ride (60 throughout), other computers but the M1 (below).

## The second reading

Codex read the guard as of 58ff2bbcf for the other computer's coordinator, which ran each finding again on its own model of the page (`docs/research/m1-30fps-2026-12-25/`,
31 December, 03:18 UTC). What came of each:

| Finding | What changed |
| --- | --- |
| A card too slow even for the smallest picture is asked for a breath again and again: slow motion for good | It rests at the smallest size (4). In a model at a limit of 60, real pictures a second before, with the guard as read, and now: 24, 34 and 40 for a picture of 40 ms; 20, 15 and 24 for one of 75 ms |
| On screens of 75 and 144 Hz the gaps the limit itself leaves counted as late pictures | Late is measured by the screen's own time (2) |
| The menu's "Auto" test ran with the guard on, and tried a picture the guard had made smaller | The guard rests while the test runs |
| Without samples (a room, slow motion) a breath under way never ended | It ends with the first missing sample |
| The clock's times can be ambiguous, and a lost graphics context could keep it looking for ever | Times count in runs (above); a picture nobody hears of is given up after a second |
| A rest outlived new settings and a new sea | Both end it |
| The sky's timer could ask for a sky that was no longer wanted | Every new sky ends it |

The model came along as `src/game/pictureGuardLoop.test.ts`: the page's own loop with the real frame limit, step clock and sea guard, on screens from 50 to 240 Hz and cards of all
speeds.

The other computer ran its model on the cured guard (79518e338) and found the findings gone, and one thing new: at the limit of 30 a card always a little too slow was left at 27.6 to
28.9 pictures a second, for `steady` counted as if 60 were due. Now it counts by the pictures due, and those come at 29.4 and more.

**Codex's reading of 79518e338** (`review-picture-guard-again-astra.md` there, 04:05 to 04:14 UTC) named eight points more. The first, fourth, fifth and the growing are the other computer's cures, the rest this one's:

| Finding | What changed |
| --- | --- |
| On screens of 75, 100, 144 and 165 Hz a steady loss passed as healthy, for each gap by itself can be one that the limit makes: 37.5 a second for minutes | Fewer than 95 % of the pictures due over 2.5 s is trouble too: 59.7 and more |
| The screen's own time, once read, was kept for good: another screen, a browser that begins to save power | The shortest read in this half minute and the one before counts |
| The menu's "Auto" test runs with the SEA's guard on | Left as it has always been |
| On a slower card the calm spread of the waits is taken for a wave, and one long wait in thirty keeps the picture small | 1.25 calm waits in place of a half; one long wait in thirty no longer stops the growing |
| The warning by timed pictures never came: six fences give five times, and it waited for six | Five are enough. New settings forget the waits, so that at 30 pictures are timed at once |
| A rest hid the next wave | It ends when the pictures come evenly (4) |
| A page that looks only every second picture read 19 ms for 5 | Pictures seen done together have no times of their own, and a page that needs the whole interval itself is told apart (4) |
| A sky that failed late was asked for again although a newer one was already on its way | Only the last request is repeated |

On the M1 it rode 58ff2bbcf as played (Big waves, 100 s each): Low at 60 and Medium at 30 as fast as before (59.3 to 59.9 and 29.1 real pictures a second), Medium with
76 and 78 % of the width instead of 74 and 73. The drops there come from the sea's step on the processor, which no size of the picture helps.

## The third look, at the two halves joined (28c1edd6d)

Codex reached its limit before it wrote an answer; the other computer's coordinator went on from its programs and log (`docs/research/m1-30fps-2026-12-25/README.md`, 31 December, 04:59 UTC). Four remarks,
none a reason to wait:

- On a screen of 120 Hz with slow answers of the sea the stand-in drew 48 a second with the guard and 59.6 without. In the stand-in a step goes to the card at the end of the worker's own work; the game sends
  the next step's water ahead. Built again in the game's order and tried on 400 made-up computers with two heavy waves each: at a limit of 60, 55.7 a second before and 57.2 now, slow seconds 11.5 and 7.1 of 62,
  the same width, 90 of 194 clearly better and 3 clearly worse; without a limit 55.8 and 62.0, 51 of 64 better and 1 worse; at 30 the same (29.7 and 29.6, 1 better and 8 worse, by half a picture or more).
- On screens of 64 to 68 Hz 6 to 16 breaths a minute that find nothing; as many pictures as before.
- Where a browser goes to half its pace in the middle of a ride, a rest can end too early for a minute: the sea at 97.8 % of its pace.
- A page called 30 times a second that hears nothing from its fences draws at half the width for two minutes and loses no picture.

Ridden on the M1, old and new in turns, Big waves, 100 s each: Medium at 30, six rides before 29.1 real pictures a second and 78 % of the width in the mean, four now 28.9 and 75 %; Low at 60, 59.6 and 59.8, 98 %
of the width, no warning. Left for later: if the sea's guard also heard of the pictures left out while this one rests, nobody without a limit would lose anything; it costs 2 % of the width at 60.

## The sky that did not come back

The same evening the owner wrote "no sky in my game so looks weird". 260 pictures of a game clicked through at random on the development server, and some 60 more on every
level at every hour, all have their sky. But a sky whose photo fails to load ONCE never came back: nothing asked for it again, a new ride at the same hour neither, and
the first fall or dive wiped the sky shown before to a flat pale blue, for the painted sky had been put away with the first photo. Now the sky shown before stands until
the right one comes, or the painted one where there never was a photo, and the photo is asked for again after 2, 6 and 20 s, then every minute, and with every new ride (`askSkyAgain`, `showBackground` in `src/main.ts`).
Whether that is what the owner met isn't known.
