# The Canyon's waves in sets

`?seaSets=on`, Canyon only, never in a room. **In the owner's game and in `main` since 31 December 2026**, at their "i say yes" to the chart below (about 14:31 UTC): the page's own list of switches has it on, and `?without=sets` leaves it out. Branch `claude/wave-sets`, started at 57175ec82.

On the Canyon a seed now gives the same waves in another order. A ride or a price on a random sea can be compared with an older one only with `?without=sets`.

The owner's words (31 December): "wave cycle and sets are messed up in my game… makes no sense has a set of 15 straigh after another big waves then no waves."

## The answers

- **What it is.** The same waves in another order: 4 to 7 good ones, then the time of 3 to 5 small ones. The spectrum, the heights and the periods stay today's.
- **The long rows.** Where the surfer waits on Big, in three seas of ten minutes in the page's own water, the longest row of good waves is 7 instead of 14. On paper, in 17 hours, rows of ten or more come 0.06 times an hour instead of 1.5 times, and the longest is 10 instead of 23. How long a row is hangs on where "good" begins: see "The longest rows hang on the line".
- **The rests.** They get longer in the middle and shorter at the worst: 32 > 54 s from the last good wave to the next where the surfer waits on Big. On paper the longest is 93 s instead of 175 s.
- **The start.** The first good wave of a set is with the surfer about 15 s after the start. The line was 10 to 20 s on 9 of 10 seeds a size. On High graphics Big has 9, Medium 10 and Small 9 of 10. On Medium graphics Big and Medium have 9, and **Small misses the line with 8**: on two seeds a wave before the set was already good, at 4 and 6 s, and the set itself came at 15 to 16 s.
- **The rides.** No more falls were found on waves of the same height. There are few waves behind that (19 today and 22 in sets on Big).
- **The price, longer waits.** In the middle a rest is longer than today (32 > 54 s above), and on paper there are about 6 % fewer good waves an hour (Big 173 > 163).
- **The price, a loop.** In sets the sea comes round. On High and Ultra graphics that takes 16 to 26 minutes. On Low and Medium graphics it takes 6 to 10, and an attentive player could notice. Today's sea never comes round.
- **Off is today**, to the last digit.

![Ten minutes of big waves where the surfer waits, today and in sets](ten-minutes-big.png)

The drawing's numbers: [today](waves-big-today.csv), [in sets](waves-big-sets.csv), one line a wave. Both come from the page's own water on High graphics, not from the paper sea, and begin with the first wave after the start.

- **How the seed was picked:** three were recorded, and 6219 is the one whose rows today are the middle ones: 5.2 good waves a row on average, the other two 9.3 and 3.1.
- **The biggest wave differs on this seed:** 4.3 m in sets, 3.7 m today. The sets do not make waves bigger in the long run (17 hours below: 3.84 m against 3.92 m at most), but another order of the same parts gives other single waves, and in these ten minutes the biggest one is 0.6 m higher.

## What real sets are

| Source | What it says | How it was read |
| --- | --- | --- |
| [Australian Bureau of Meteorology, Waves and swell](https://www.bom.gov.au/resources/learn-and-explore/marine-knowledge-centre/waves-and-swell) | 3 to more than 15 large waves in a row; smaller ones first, the largest in the middle, smaller at the end | Only in the search result; the page itself refused (403) |
| [Surf Spot Guide, What is a set wave](https://www.surfspotguide.com/surf-guide/what-is-a-set-wave) | 3 to 7 waves, a rest of a minute or two, sometimes several | Read |
| [CERC-87-14, Wave Group Analysis Based on Kimura's Method](https://erdc-library.erdc.dren.mil/server/api/core/bitstreams/81b728f8-b40c-4ef8-e053-411ac80adeb3/content) | Measured swell that travelled far (Goda 1983, Table 4): 3.77 waves in a row over the mean height, 2.02 over the significant height. Measured seas off Japan (Goda 1976, Table 2): 2.54 over the middle height, 1.42 over the significant one | Read in a scan. One column header of Table 4 says "Simulated", the table's title says measured |
| [HR Wallingford SR39](https://eprints.hrwallingford.com/id/eprint/80/1/SR39.pdf) | Groups get longer as the spectrum gets narrower; the spread of directions does not matter | Read |

Masson and Chandler (1993) could not be opened (503).

**Taken for the game:** 4 to 7 good waves, then the time of 3 to 5 small ones. The first range is the surfers' own (3 to 7) without its weakest sets, and it lies above the measured average for long swell (3.77 over the mean height). It is therefore a sea a little more orderly than most measured ones, chosen for play. The rest is at the short end of what surfers report (a minute or two): a longer rest needs more small waves, and there are only as many as today's sea has. A "good" wave is one of 0.55 of the sea's significant height or more.

## How it is made

`src/wave/seaSets.ts`. The spectrum's parts keep their energy. Their periods are moved a little, onto the overtones of one long cycle, and their starting points are fitted so that the height of the sea follows a plan: high in the sets, low between them. The plan does not invent heights. It takes a random sea's own heights (Rayleigh) and only puts them in another order, which is why the waves do not grow.

A start (`planFirstSet`) looks at the sea where the surfer waits, not at the edge. It takes a set of at least four good waves that comes after a rest and has a clear first wave, and begins the sea so that this first wave arrives 15 s later.

## The counts on paper

At the seaward edge, 40 seeds, 17.1 hours a size, the 64 parts of High and Ultra. Today > in sets.

| | Big | Medium | Small |
| --- | --- | --- | --- |
| Good waves that come in a row of 4 to 7 | 37 > 82 % | 42 > 81 % | 40 > 82 % |
| Good waves in a row, the middle one | 2 > 4 | 2 > 4 | 2 > 4 |
| Nine of ten rows are at most | 6 > 6 | 6 > 6 | 6 > 6 |
| The longest row | 23 > 10 | 20 > 9 | 20 > 9 |
| Rows of ten or more, an hour | 1.52 > 0.06 | 1.52 > 0 | 2.57 > 0 |
| Rest, the middle one | 18 > 41 s | 15 > 32 s | 12 > 27 s |
| The longest rest | 175 > 93 s | 112 > 68 s | 85 > 56 s |
| Middle wave | 1.28 > 1.18 m | 0.74 > 0.69 m | 0.49 > 0.45 m |
| Highest third, average | 2.11 > 2.11 m | 1.23 > 1.23 m | 0.80 > 0.80 m |
| Highest tenth | 2.63 > 2.64 m | 1.54 > 1.54 m | 1.00 > 1.00 m |
| Highest hundredth | 3.32 > 3.34 m | 1.95 > 1.96 m | 1.28 > 1.28 m |
| The highest of all | 3.92 > 3.84 m | 2.49 > 2.26 m | 1.55 > 1.47 m |
| Period of the good waves | 13.0 > 13.0 s | 10.2 > 10.2 s | 8.4 > 8.4 s |
| Good waves an hour | 173 > 163 | 218 > 206 | 271 > 251 |

A good wave can still come alone: 19 to 21 % of the rows in sets are one wave long, 30 to 32 % today. A rest here is the time of the small waves between two rows.

On the 24 parts of Low and Medium graphics: longest row Big 19 > 9, Medium 17 > 9, Small 20 > 8; middle rest 20 > 39 s, 15 > 30 s, 12 > 25 s; highest third 2.09 > 2.11 m, 1.23 > 1.24 m, 0.80 > 0.81 m.

## On the solver, where the surfer waits and at the reef

The page itself, High graphics, 64 parts, nobody riding, ten minutes a sea, three seeds (Small one). Each swell wave is counted once: on the shallow shelf every wave drags a smaller crest behind it. Rests are from the last good crest to the next. The line for a good wave is raised by what the shelf adds where the surfer waits (Big 1.37 m, Medium 0.86 m, Small 0.60 m). Recorded before the last change of the start, which moves only the moment the sea begins.

| Place | Good waves in a row (10 / 50 / 90 %, longest) | Rest, the middle one |
| --- | --- | --- |
| Big, where the surfer waits | 1/4/12, 14 > 1/5/7, 7 | 32 > 54 s |
| Big, turned white where the white starts | 1/4/8, 13 > 1/5/6, 6 | 32 > 55 s |
| Big, the reef's corner | 1/6/9, 10 > 4/6/7, 8 | 29 > 49 s |
| Big, the reef's middle | 4/7/22, 28 > 1/6/7, 8 | 31 > 41 s |
| Medium, where the surfer waits | 1/4/10, 13 > 1/5/6, 7 | 27 > 42 s |
| Medium, turned white where the white starts | 1/2/5, 6 > 1/3/5, 5 | 39 > 54 s |
| Medium, the reef's middle | 1/4/8, 12 > 1/5/6, **15** | 25 > 39 s |
| Small, where the surfer waits | 1/6/13, 13 > 1/5/7, 7 | 20 > 29 s |
| Small, where the white starts | 1/2/8, 10 > 1/5/6, 6 | 22 > 39 s |
| Small, the reef's middle | 1/7/14, 14 > 2/5/6, 6 | 20 > 35 s |

**At the middle of the reef on Medium the sets run together in places.** The shallow water there lifts the small waves between two sets (0.7 to 1.1 m) over the line. Counted with the lower line of the open water (0.70 m) each of the three seas has one row of 13 to 15 there. The surfer waits about 150 m away, where the longest row is 7 with the line of the table.

**The longest rows hang on the line.** With the open water's lower line the same recordings say, where the surfer waits:

| Line for a good wave | Longest row | Rows of ten or more |
| --- | --- | --- |
| Big, 1.37 m (the table's) | 14 > 7 | 2 of 19 > 0 of 18 |
| Big, 1.20 m | 18 > 14 | 2 of 17 > 2 of 17 |
| Medium, 0.87 m (the table's) | 13 > 7 | 3 of 28 > 0 of 24 |
| Medium, 0.70 m | 22 > 8 | 4 of 24 > 0 of 24 |

So on Big, in two of the three seas, waves of 1.2 to 1.4 m join sets that the higher line keeps apart. Whoever counts those as waves of the set still meets a row of 13 or 14 in half an hour. The rests are longer with every line tried (Big, 1.20 m: 32 > 51 s in the middle).

Heights where the surfer waits, highest third and highest: Big 2.80 and 4.07 m > 2.80 and 4.32 m; Medium 1.66 and 2.98 m > 1.76 and 2.60 m. Three times ten minutes is a small sample: the long counts on paper above show the same heights.

## The start

The page itself, nobody riding, ten fresh seeds for each size and graphics (the recordings 111 to 120, not used while the rule was made). The time runs from the first moment the sea is on the screen to the crest of the first good wave where the surfer waits. The line for a good wave is that of the reef table.

| | 10 to 20 s | Earliest / middle / latest | The miss |
| --- | --- | --- | --- |
| Big, High graphics | 9 of 10 | 7.7 / 14.7 / 16.0 s | The wave before the set had 1.39 m, just over the line of 1.37 m, at 7.7 s; the big ones came from 24 s |
| Medium, High graphics | 10 of 10 | 12.9 / 13.9 / 14.7 s | |
| Small, High graphics | 9 of 10 | 13.2 / 15.3 / 21.3 s | The first wave of the set had 0.59 m at 15 s, a hair under 0.60 m; the next one came at 21.3 s |
| Big, Medium graphics | 9 of 10 | 6.2 / 14.8 / 15.7 s | A wave of 1.53 m came at 6.2 s, before the 2.3 and 3.5 m at 15 and 29 s |
| Medium, Medium graphics | 9 of 10 | 13.5 / 14.3 / 21.8 s | The first wave of the set had 0.85 m at 14 s, a hair under 0.87 m; the next one came at 21.8 s |
| Small, Medium graphics | **8 of 10** | 4.4 / 14.6 / 15.5 s | Waves of 0.61 m (4.4 s) and 0.72 m (5.5 s) were over the line of 0.60 m; the sets came at 16 and 15 s |

That is 54 of 60. In every miss the big waves of the set were there by 24 s at the latest. Nothing was changed after these counts.

In 59 of the 60 starts the good waves went on without a small one until the end of the 55 s recorded, or at least four came in a row. The exception is seed 618 on Big, High graphics: after three good waves, up to 3.3 m, came one of 1.0 m at 50 s.

**Today's start, for comparison:** on the seven seas recorded today the first good wave came after 2, 6 and 18 s on Big, 14, 15 and 26 s on Medium, and 20 s on Small. So the sets do not bring the first wave sooner; they bring it at a more even time and with a whole set behind it.

## It comes round

The sets never stop, but in sets the sea is one long loop: after the loop the very same waves come in the very same order.

| The same waves come again after | Big | Medium | Small |
| --- | --- | --- | --- |
| High and Ultra graphics (64 parts) | 25.7 min | 20.2 min | 16.5 min |
| Low and Medium graphics (24 parts) | 9.6 min | 7.6 min | 6.2 min |

**What that means for a player on Low or Medium graphics.** Whoever stays in the water for longer than 6 to 10 minutes meets the same row of waves a second time: the big one that came third in the second set comes third in the second set again. One loop on 24 parts holds only about four sets, so an attentive player could notice. Every new start is another sea, so it is never the same from one session to the next.

**Today's sea does not come round**, not on 24 parts either. The closest it comes to itself (1 would be the same waves again) is 0.44 to 0.45 within half an hour, 0.49 within an hour and 0.57 within ten hours on 24 parts, the closest of 12 seas 0.65. On 64 parts it is 0.23 to 0.25, 0.32 and 0.35 to 0.36. So the loop on Low and Medium is new, and a price of the sets.

Two ways to a longer loop there, neither built:
- **A longer cycle on the same 24 parts** loosens the sets. On Big a loop of 14 minutes still gives rows of 4 in the middle but a rest of 29 s instead of 39; at 19 to 26 minutes the sea is nearly today's.
- **More parts on Low and Medium** gives the loop of High. What it costs there in frames was not measured.

## Rides

The stability report's own Canyon rides on a longer sea (20 peak periods), seeds 1 to 3, the switches of `address-2026-12-31.txt`. Big with nine hands, Medium with three. "Fell" is a fall within 5 s of standing.

| | Big, today | Big, in sets | Medium, today | Medium, in sets |
| --- | --- | --- | --- | --- |
| Waves tried | 68 | 66 | 62 | 61 |
| Waves someone stood up on | 19 | 22 | 17 | 16 |
| Tries that stood | 171 of 612, 28 % | 198 of 594, 33 % | 51 of 186, 27 % | 48 of 183, 26 % |
| Of those, fell | 36, 21 % | 41, 21 % | 18, 35 % | 6, 13 % |
| At the same height, sets minus today | | 1 point more | | 21 points fewer |

The wave decides, not the hand: a wave throws nearly all nine hands or nearly none. So the honest count is waves, and there are few of them. Shuffling "today" and "sets" among waves of like height gives a difference as large in 92 % of the shuffles on Big and in 10 % on Medium.

**What this shows:** no more falls in sets were found on waves of the same height. **What it does not show:** a difference of less than about 20 points on Big would not be seen in 19 and 22 waves.

One thing to know: on Big's highest waves (from 2.88 m, 1.2 of the sea's height, where the surfer is put) 17 of 36 fell in sets and 2 of 54 today. That is two whole waves of the four, both from seed 2 (waves 21 and 23, rise 2.98 and 3.18 m, down after 3.9 to 4.9 s). Today four waves threw seven or more of the nine hands as well, at 1.2 to 2.0 m. Why those two waves throw everybody was not looked into.

The rides in sets used the start rule in its first form. The rule only chooses the moment a sea begins, not its waves.

## Checks

**Off = today.** Compared with the start commit 57175ec82, on the final code:

| What | Result |
| --- | --- |
| The parts of 19,200 seas (Canyon and Wave Pool, four sizes, three tides, 24 and 64 parts, 200 seeds, with the owner's switches and without) | The same to the last digit |
| 144 starts (Canyon and Wave Pool, three sizes, 24 and 64 parts, six seeds, with the owner's switches and without) | The same to the last digit |
| The quick stability report, 27 rides, address `address-2026-12-31.txt` | All 7,135 lines the same, except how long the computer took |
| Rides on the random Canyon sea, Medium and Big, seed 4, six periods, two hands: 26 tries, 10 stood | All 2,205 lines the same, except how long the computer took |

The quick report rides the test wave, one regular train that this switch never touches. It shows that nothing else moved; the random sea is covered by the other three rows.

**Tests.** Types pass. The seven files that concern the change pass, 291 tests: `seaSets`, `SeaState`, `warmStart`, `SurfZoneSimulation`, `PhysicalMode`, `stability-address`, `devTools`. The whole suite was not run.

**The time it takes.** Building the simulation takes 1.1 to 1.3 s with 64 parts, with the switch and without it (the middle of 60 seeds a size, on a busy Mac). On 24 parts it takes 0.46 to 0.51 s in sets and 0.36 to 0.46 s today. The sets therefore cost about a tenth of a second, once, when the sea is made.

**The ride table** was counted a second time from the raw rows by a separate script, and the numbers of tries, stands and falls agree. One of Medium's 18 falls today came at 5.02 s.

## Open

**Not checked**
- Nobody has played it. All of this is counted, not felt.
- Low graphics were not run on the page. They have the 24 parts of Medium graphics.
- The rows and rests on the solver (three seas a size, one on Small) were recorded on High graphics only. On 24 parts there are only the counts on paper.
- Other tides than the middle one, wind, and other hours of the day.
- The counts of rows and rests on the solver, and the rides in sets, were made before the last change of the start. That change moves the moment a sea begins, not its waves.
- Why two of Big's highest waves in sets threw nearly every hand.
- Whether a player on Low or Medium graphics notices that the sea comes round.
- One of the pages lost the browser's graphics connection 31 s after loading ("The browser lost the graphics connection"), on a Mac busy with other work. Its seed was run again. The cause was not looked into.

**For whoever puts it into the game**
- Done at the go-in: the word `sets` in `PIECES` of `src/devTools.ts`, `seaSets=on` in the page's list, the rides' address `../stability/address-2026-12-31-evening.txt`. The game's session test (High, Big waves, 40 s, four seeds): 60.0 pictures a second, never under 59 in a second, at 0.84 of the full width in the mean, as without the sets.
- Rooms keep today's sea (`seaSets` is pinned to `undefined` there).
- `how-the-surfer-moves.html` says nothing about the order of the waves, so none of its words change. Two of its code lines move by seven: `PhysicalMode.ts:2674` becomes 2681 and `:3222` becomes 3229.

**If the sets should be tighter or looser,** the numbers are together at the top of `seaSets.ts`: waves in a set, rest between two, and the length of the loop. Each of them was chosen on paper; a change needs the counts again.
