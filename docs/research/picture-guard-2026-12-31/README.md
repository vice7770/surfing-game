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

## The guard

1. **It looks ahead.** A wave grows for seconds, and the card is full before the first picture is late. Once a second a picture is timed on the card
   (`PictureClock`: from the end of the picture before to the end of this one). Where it fills the interval, the next five are timed too, and if their middle does as well,
   the size gives way. One reading alone says little: on a sea that lost nothing, two readings a second apart warned eleven times in 40 s, and the picture shrank to half
   its width for nothing (the first form did that). A warning takes at most 15 % of the width at a time and never goes under 0.7; only lost pictures do.
2. **Late pictures are trouble at once:** four lost in half a second, or eight in two and a half.
3. **A breath:** ten pictures in which the sea takes no more than a picture's own steps. It loses a tenth of a second and frees the jam. If the pictures then come in
   time, nothing else changes.
4. **Else the size**, in one go, as the card's own time for those pictures asks. Pictures that are
   late though the card was done with them early are not the card's fault: the size stays, and the guard rests, one second at first, twice as long each time it comes
   again at once. (A first form rested ten seconds: it slept through the first big wave of a sea whose first second had been late like that.)
5. **It stays there.** After 45 s without trouble the size grows by at most 8 % every ten seconds, and only as far as the dearest picture of the last minute lets it.
   Trouble right after that doubles the wait.
6. Each place (spot and size of the waves) keeps what it needed, so the second ride begins right. New settings or another window begin at the full size.

**The steps** (`stepClock.ts`): a picture takes as many steps of the sea as the one before it until the time owed is three quarters of a step off. The sea is never
further from the clock than 12 ms and doesn't drift from it.

The smaller of the two guards' sizes is drawn. The sea's guard is told what the breaths let off, and no longer counts the pictures left out: this one does. Never online,
never while the menu's test runs, never in the Wave Lab, slow motion or a pause. Drawing only: no ride, no wave changes.

## Results

The same page, menus and seas; every picture from the first on; "lost" are the pictures left out in the whole run (34 to 60 s). The numbers on the right are this commit's.

| Level, seed | The game as it was: a second / least from the 3rd second on / lost / width | With the guard: a second / least / lost / width |
| --- | --- | --- |
| High, 118 | 57.2 / 43 / 87 / 0.84 | 59.9 / 56 / 5 / 0.81 |
| High, 7202 | 59.0 / 50 / 41 / 0.83 | 59.6 / 54 / 15 / 0.78 |
| High, 5663 | 58.7 / 50 / 52 / 0.82 | 59.9 / 53 / 7 / 0.77 |
| High, 5116 | 59.1 / 53 / 58 / 0.91 | 60.0 / 59 / 2 / 0.84 |
| Ultra, 118 | 57.9 / 45 / 71 / 1.03 | 59.6 / 52 / 16 / 0.83 |
| Medium, 118 | 59.1 / 59 / 31 / 1.00 | 59.6 / 59 / 14 / 1.00 (the form before; Medium has no drops at the waves here) |

- Seconds under 55 pictures, High, all four seas together: 16 of 174 before, 3 of 148 now. The first two seconds of a ride (43 to 48 before) are at 60.
- What it costs is sharpness: 0.77 to 0.84 of the width in the mean instead of 0.82 to 0.91, never under 0.7 by a warning alone. Lost pictures took it to 0.5 once, on Ultra.
- **With another game page open on the same computer** the first run of seed 7202 had 54.7 a second, least 40, at 0.54 of the width: a card that somebody else fills too can't be
  helped by a smaller picture alone.
- Steps on the way: the first form saw late pictures only (59 a second, one lost second at every first wave); the second warned from two single readings and halved the
  width for nothing; the third took all it wanted at the first warning (1.00 to 0.72 at once). This one gives way by at most 15 % at a time.
- Not measured: Safari and Firefox, a window that is really shown (all runs are without one), the Wave Pool beyond one ride (60 throughout), other computers.

## The sky that did not come back

The same evening the owner wrote "no sky in my game so looks weird". 260 pictures of a game clicked through at random on the development server, and some 60 more on every
level at every hour, all have their sky. But a sky whose photo fails to load ONCE never came back: nothing asked for it again, a new ride at the same hour neither, and
the first fall or dive wiped the sky shown before to a flat pale blue, for the painted sky had been put away with the first photo. Now the sky shown before stands until
the right one comes, or the painted one where there never was a photo, and the photo is asked for again after 2, 6 and 20 s, then every minute, and with every new ride (`askSkyAgain`, `showBackground` in `src/main.ts`).
Whether that is what the owner met isn't known.
