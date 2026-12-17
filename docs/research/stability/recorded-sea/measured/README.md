# What the balance believes, beside what is true

*The orchestration, 2026-12-16. A probe: nothing under `src/` changes, and nothing here is in the owner's build.*

The question was why the first turn is slow and why the corrected picture still falls. These are the measurements behind the answer and how to make them again. All rides are on the Canyon at
Big, in Compress, with the line drive (stick 0.8 s after the stand, 50° along the wave, then held there), on recorded sea 4, waves 1, 3, 8 and 11, unless a line says otherwise. That is four rides a side.

## Where it stands

**The candidate for the game is the arm `R2p1f`, on the steady foam layer (`?foamLayer=steady`).** It is `B0ta`, the balance on offer, with a planned way into the lean (section 8) that goes no deeper while his weight presses near the edge of his feet (13), leans of 35° standing, 40° in Crouch and 45° in Compress (12),
his own movements felt at once and every surprise 0.1 s late (14, 16), no knee bend of the balance's own (11) and a gentler rise after the pop-up (12). Order 5 (`claude/planned-lean`) puts it into the game as `?waterPicture=plan`, off by default.

| Compress, the steady layer, every sense late | turns and climbs | still up after 8 s: today / `B0ta` / `R2p1f` | turned after 1.5 s | steering at once (0.2 s), still up after 8 s |
| --- | --- | --- | --- | --- |
| ten Big sets on today's wave (16, 17, 21) | 336 | 12 / 31 / 31 | 19 / 29 / 37° | 1 / 14 / 27 of 44 |
| three Big sets on the straight, held wave (23) | 80 | 9 / 17 / 16 | 20 / 30 / 39° | 1 / 8 / 15 of 20 |

**The slow turn back at the top has a cure, `lgi` (section 28).** The balance didn't know that the face tilts the water under the board. Where the board lies flatter than the water under it, a term fitted from rides speeds the lean, and the turn back begins twice as quickly: on five recordings of the straight, held
wave (38 starts) the nose comes 37° round in the first second instead of 21° (`B0ta` 14°), and 7 fall off balance in it instead of 13. It doesn't come round more often, because more run out of speed, and the other rides stay as they are. Order 6 puts it into the game as `?waterPicture=face`.

**Compress pressed or let go in the middle of a hard turn throws the surfer, and that has a cure too (section 30).** The legs fold and rise faster than the feet can bear. With legs that wait for the feet 24 of 494 rides are lost to it instead of 145, and the owner's pump is as it was. Order 6 puts it in as `?legPace=feet`.

**Letting go of the stick and the stance together now stands the surfer up (section 31, `upr`).** The lean comes back first and the legs come after, so the surfer is upright in 0.4 to 0.6 s instead of about 1.2, in 83 of 112 starts instead of 30. With the stance held every ride is the next balance's in every digit. It is the first step of the back-foot action. Order 7 puts it into the game as
`?comeUp=quick`.

**The press of the back foot starts a turn a third of a second sooner (section 32).** Held for about half a second, it brings the nose 21 to 34° round in the first second instead of 10 to 21°. Over 831 starts, eight of the twelve recordings never seen before, 545 stay up with it and 545 without. It is no Snap and no top turn, and a straight press hardly slows the surfer (further back it would, but that throws those whose board points along the wave). For those the wave has to be steeper, or the tail has to let go.

**Held a whole second it is as safe as no press, once the weight goes back only as far as the nose stays low (section 33).** Of 831 starts 545 are still up after two seconds with nothing pressed, and 387 with section 32's rule held a whole second: the nose comes up and the board rides on its tail. With the nose held under 8° above the water 550 are. The nose is then 8 to 14° further round after a second than with the stick alone. Order 8b gives the game's press this rule.

`R2p1f` loses 3 of the 12 rides that last today on today's wave and 2 of the 9 on the straight one, and where the stick is held for 2 s it has come round so far that the board goes on into the wave by itself (24). What is left of the slow first turn is the hull, the wave and the width of his feet, not the balance (20, 22).
The sections before are the way there, with the attempts that didn't stay.

## 1. Told the truth, the same balance turns two to three times as far in the first second

`told` (`curved.ts`) puts the ten states as they are now in place of the balance's own estimate. Gains, aim, limits and the stick are the same.

| heading after 0.5 / 1 / 1.5 / 2 s | going right | going left | middle time up, right and left |
| --- | --- | --- | --- |
| today's | −0.2 / 1.9 / 11.5 / 23.2° | 4.4 / 2.9 / 17.2 / 33.9° | 7.7 and 1.7 s |
| today's, told the truth (`ZT`) | 5.7 / 6.8 / 22.2 / 32.3° | 5.7 / 7.9 / 26.6 / 44.8° | 13.4 and 9.1 s |
| `H1` | 2.6 / 5.5 / 16.6 / 29.1° | 4.0 / 9.3 / 21.7 / 37.7° | 14.5 and 12.3 s |
| `H1`, told the truth (`OT`) | 7.1 / 16.5 / 27.4 / 41.7° | 6.1 / 16.8 / 31.3 / 48.5° | 15.3 and 11.1 s |
| `H1k`, told the truth (`OTk`) | 9.0 / 21.0 / 29.3 / 44.4° | 7.6 / 20.5 / 37.3 / 54.4° | 15.1 and 12.6 s |
| `H1`, told only lean and its rate | 4.8 / 11.5 / 23.1 / 36.8° | 4.7 / 12.4 / 26.0 / 42.1° | 14.5 and 11.8 s |
| `H1`, told only roll, or only the turn and slide, or only the trunk and the lags | within 2° of `H1` | within 2° | the same |

(Today's row: the 8 rides a side of `l7`. The others: 4 a side.)

**So the gains and the aim are not what makes the start slow. The belief is.** It is also most of why today's balance falls early: with the same gains and the truth it lasts 13 s in place of 8 going right. From 0.3 s before the stick to 1.2 s after it, `H1`'s forecast of the present has the lean's rate 8.3°/s too
high toward the turn, the lean 1.3° too far over, the turn 3.4°/s too low, the trunk 6°/s too low, and 1.9° of ankle that is not there (middle values, 720 ticks). Through the gains these
take 6.6° off the ankle, which sends 3.6°, and 14 N·m off the trunk, which sends 34. `truth.py` prints the table from the rows `true`.

## 2. Two of those mistakes are free to remove

The game's senses carry no noise, they are only 0.1 s late; the filter still trusts them only in part, and it moves the two muscles' lags, which follow from commands the balance itself sent.
`sure` takes the seven sensed numbers as they come and the lags from the commands. Only the slide stays an estimate.

| | going right | going left | middle time up |
| --- | --- | --- | --- |
| `H1` | 2.6 / 5.5 / 16.6 / 29.1° | 4.0 / 9.3 / 21.7 / 37.7° | 14.5 and 12.3 s |
| `H1` with `sure` (`S0`) | 6.2 / 11.1 / 19.8 / 27.4° | 5.7 / 12.1 / 23.8 / 36.0° | 14.4 and 11.2 s |

Today's balance does not gain from it (`Z0`: 3.0° after 1 s, 4.6 and 2.3 s up), nor from being told the true state of 0.1 s ago (`ZTh`: 4.6 and 4.9 s): there it is the forecast that is wrong.

**What does not work:** taking the forecast's last known mistake off the next one (`mend`). The mistakes last (0.79 to 0.97 alike 0.1 s later in the turn), but all of it at once falls at
1.3 s, half of it or a slow share at 3 to 5 s on one side or both. It doubles a wrong command's effect before it can be seen.

## 3. The table of the water has its roll column wrong, and the balance thinks the body is harder to tip than it is

- The solver's own answer for the water the board drags was added to the lab's roll moment, although the picture already has that water in the board's inertia. Read without it, the moment a
  slide gives turns over: at 9 m/s −775 becomes +255 N·m a radian, the roll rate's −2.6 becomes −19.8. `kr.json` holds all the columns, `tabfix.py` makes it from the stored rows and the
  repeated lab (`../../../new-rider/rail-dig/dry.ts`, rows in `dry/`). `WATERFIX=<kr.json>` rides with it.
- `riderBody=two` gives the body an inertia of its own in the balance's picture. The game's rider is a point mass on its leg (step 3.4's README says so, R1).
- Both corrected, with `H1`'s settings and no fitted law (`CN`): going right 28.7° after 1.5 s where today's has 11.5, up for 8.7 s where the same settings on the old table last 2.4 s;
  going left the lean runs to 52–62° and he falls at 3 s. Either correction alone makes it worse. Today's balance with the table corrected falls at 2.3 s.

## 4. The ride's own answer, one tick ahead

`linear.ts` (`LINEAR=<n>`) nudges copies of the rider in each of the ten states and both commands and reads what the next tick brings. Beside it today's picture is off, in the size of a row, by
23–25 % for the roll's acceleration, 77–86 % for the lean's, 40–59 % for the turn's and 85–93 % for the slide's rate. The rides agree with one another at the same speed and roll within 2–9, 9–21,
7–15 and 9–26 % (`spread.py`), so it can be foretold.

**Gains made from that answer fall within 2 s**, whether from a law fitted to it (`HGa`, `HGh`) or taken fresh in the ride every second tick (`OG`, `OGT`, `OAGT`), with the truth told or not. They ask two
to three times the push for the same cost, meet the limits at once, and the lean is at 59° half a second after the stick. So a better picture for the gains is not enough by itself; it would need costs of its own.

## 5. A forecast learned from the ride does it

`../foretell.ts` is one formula for the whole 0.1 s: the ten states then and the six commands sent since (the middle of the first three and of the last three), each times eight modifiers (1, the roll's
size, its square, the speed, speed and roll, the speed's square, the lean's size, the depth). `fore.ts` fits it on copies of the rider moved by chance in all ten states and both commands and run on
for six ticks (`explore.ts`, `EXPLORE=<n>[,<copies>]`; the rides themselves do not change, checked tick by tick). The rides alone cannot teach it, because there the commands always follow from the state.
The copies take each step together with the ride, because the sea moves 0.7 m toward the beach in that time: with the sea held still the copies go elsewhere.

**What was wrong with the old forecasts.** On rides as they go, `H1`'s law forecasts about as well as the formula. What it has wrong is how the present changes when the commands or the state change: there it
is off by 24 to 29°/s in the lean's rate and 21 to 27°/s in the roll's, no better than saying that nothing changes, and the formula by 7 to 10°/s in both, on a sea it has not seen.

**The rides, with the formula learned on sea 2 alone and ridden on sea 4** (four a side):

| heading after 0.5 / 1 / 1.5 / 2 s | going right | going left | middle time up |
| --- | --- | --- | --- |
| today's | −0.2 / 1.9 / 11.5 / 23.2° | 4.4 / 2.9 / 17.2 / 33.9° | 7.7 and 1.7 s |
| `H1` | 2.6 / 5.5 / 16.6 / 29.1° | 4.0 / 9.3 / 21.7 / 37.7° | 14.5 and 12.3 s |
| `F1`: `H1`, `sure`, the formula | 5.5 / 13.5 / 20.7 / 33.9° | 6.0 / 12.9 / 27.7 / 41.7° | 14.1 and 9.9 s |
| `F1k`: the same with `H1k`'s quicker trunk | 7.4 / 17.7 / 16.2 / 34.8° | 8.3 / 18.1 / 33.6 / 50.4° | 13.8 and 9.6 s |
| **`F5k`: the same, and no filter at all** | 7.4 / 17.1 / 19.7 / 38.1° | 8.8 / 20.1 / 37.6 / 52.7° | 14.7 and 11.4 s |
| told the truth (`OTk`) | 9.0 / 21.0 / 29.3 / 44.4° | 7.6 / 20.5 / 37.3 / 54.4° | 15.1 and 12.6 s |

`F5k` (`still`, `slide: 0`) takes the senses as they come, the slide as the formula itself said it 0.1 s before, and no steady push: the filter is out of use, and the old picture is left only where the gains and
the aim are made. Carrying the formula's last mistake on (`mend` with each state's own share, `carry.ts`) makes the rides worse: falls at 1 to 2 s going left.

## 6. On seas it has not seen: the planned lean makes the start, the formula a few more rides to the end

The surfer track's own drives (turns of 1 and 2 s left and right, two of them back again, and the climbs), Compress, Big seas 4, 6, 8 and 10, 168 rides an arm. The formula (`c12`: eleven modifiers) was learned on
seas 1, 2, 3, 5, 7 and 9. `B0ta` is the surfer track's final design, the one behind `?waterPicture=on`.

| | lasting | before 2 s | balance | out of speed | heading 1 / 1.5 / 2 s after the stick, 1 s turn |
| --- | --- | --- | --- | --- | --- |
| `B0ta` | 5 | 33 | 13 | 116 | 11.1 / 27.6 / 28.5° |
| `Sta`: and `sure` | 7 | 21 | 10 | 129 | 10.6 / 28.2 / 28.9° |
| `P0`: and the planned lean (`plan`: 0.5 rad, costs 0.18 rad and 60 N·m, caps 33 and 40°) | 7 | 34 | 15 | 110 | 18.0 / 34.6 / 34.1° |
| `PS`: plan and `sure` | 6 | 26 | 11 | 125 | 17.5 / 34.3 / 33.5° |
| `G4`: `sure` and the formula | 10 | 20 | 16 | 121 | 10.0 / 26.6 / 28.0° |
| `P4`: plan, `sure` and the formula | 14 | 21 | 16 | 116 | 16.5 / 31.7 / 32.6° |

The plan gives the first second, with or without the formula. `sure` takes 8 to 12 falls before 2 s away in both pairs. The formula's own part is small.

## 7. The nose's swing is the balance's own loop

In every turn the heading's rate rises and falls about 2.4 times a second. The surfer track's log took what was left of it for the wave's own push (SEARCH.md section 9). The measured one-tick answers say otherwise.

- **The board alone does not swing.** Over 1,112 of `linear.ts`'s answers on sea 4 (8 to 13 m/s, rolled 0 to 45°), no free motion of board and body has a damping under 0.94. The balance's flat-water picture believes
  in one of 2.0 a second at 0.78.
- **The loop does** (`loop.ts`: the answer of one tick, the senses six ticks late, the balance's forecast, its gains and its filter, as one matrix; the damping of its least damped swing). It is a reckoning on
  frozen moments, without the muscles' limits.

| rolled | 0-8° | 8-16° | 16-24° | 24-45° | a second |
| --- | --- | --- | --- | --- | --- |
| today's | 0.03 | 0.13 | 0.26 | 0.32 | 2.3-2.7 |
| `B0ta` | 0.20 | 0.23 | 0.27 | 0.31 | |
| `PS` | 0.24 | 0.29 | 0.30 | 0.36 | |
| `P4` | 0.28 | 0.31 | 0.36 | 0.40 | |
| any of the last three with the forecast that is right | 0.55 | 0.63 | 0.73 | 0.80 | |

- **Where the forecast is wrong** (`looprows.ts`): in how the roll's rate, the lean's rate and the turn of now follow from the roll and the lean of 0.1 s ago. For a usual roll (0.15 rad) it is off by 50°/s in the
  roll's rate, 57 in the lean's and 20 in the turn. With those three rows right the loop is damped as with the truth; with any one of them alone it is not.
- **Other costs do little** (`loopcost.ts`): one cost at a time doubled or halved moves the damping by 0.02 to 0.1, and a search over all ten finds 0.40, 0.42 and 0.35 where `PS` has 0.25, 0.33 and 0.30.
- **The rides agree.** Told the truth of now, with the same gains, aim and caps (seas 4 and 6, 78 turns an arm):

| | swing of the heading's rate | before 2 s | balance | heading 1 / 1.5 / 2 s, 1 s turn | 2 s turn at 2 s |
| --- | --- | --- | --- | --- | --- |
| `B0ta` | 6.5°/s | 18 | 6 | 9.9 / 26.0 / 26.5° | 42.8° |
| `Tt`: told the truth | 2.8 | 12 | 2 | 9.8 / 27.0 / 26.1° | 43.4° |
| `P0` | 13.0 | 18 | 6 | 17.2 / 31.8 / 30.1° | 45.4° |
| `Ttp`: told the truth | 3.6 | 12 | 4 | 16.5 / 30.7 / 29.9° | 44.9° |
| `Tt50p`: told the truth, leans to 50° | 5.5 | 12 | 13 | 20.5 / 42.2 / 38.2° | 73.2° |

  (The swing: the heading's rate less its own mean over half a second, its middle size from 0.6 to 2 s after the stick.) So the board and the water allow a turn half as far again in the same time; what stands in the way is the
  guess. No balance of the game can be told the truth: these arms are a measure.

## 8. The truth on four seas, quicker senses, and a guess that is taught

Compress, Big seas 4, 6, 8 and 10, the six turns of 1 and 2 s (126 rides an arm). The first second, the 2 s turn and the swing as in sections 6 and 7.

| | lasting | before 2 s | balance | out of speed | 1 / 1.5 / 2 s, 1 s turn | 2 s turn at 2 s | swing |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `B0ta` | 1 | 24 | 9 | 92 | 11.1 / 27.6 / 28.5° | 45.3° | 7.0°/s |
| `PS`: plan and `sure` | 6 | 18 | 8 | 94 | 17.5 / 34.3 / 33.5° | 47.0° | 11.0 |
| `Tt`: told the truth | 12 | 12 | 4 | 97 | 10.2 / 27.6 / 27.8° | 46.0° | 3.4 |
| `Tt50p`: told, plan, leans to 50° | 15 | 12 | 25 | 73 | 21.2 / 44.3 / 41.8° | 78.3° | 5.8 |
| `Q0`: the senses as they are now | 14 | 12 | 5 | 95 | 10.2 / 27.5 / 28.0° | 46.5° | 3.3 |
| `Q3`: the senses 0.05 s late | 10 | 12 | 4 | 99 | 10.3 / 27.5 / 27.5° | 45.7° | 4.8 |
| `Q0m`: now, plan, leans to 45° | 10 | 12 | 11 | 91 | 19.1 / 38.1 / 37.5° | 59.7° | 4.3 |
| `Q3m`: 0.05 s late, plan, to 45° | 9 | 18 | 13 | 86 | 19.5 / 41.4 / 39.1° | 62.4° | 7.3 |
| `Nb0`: the taught guess, 0.1 s late | 12 | 18 | 2 | 93 | 9.8 / 25.6 / 26.9° | 44.3° | 3.9 |
| `Nb1`: taught, plan | 11 | 21 | 5 | 88 | 17.0 / 31.4 / 32.3° | 46.3° | 7.4 |
| `Nb3`: taught, plan, to 45° | 15 | 24 | 12 | 75 | 18.2 / 37.3 / 37.6° | 60.7° | 8.4 |

- **Twelve of the falls before 2 s are in every arm**: sea 6's waves 4, 9 and 10, where the board never reaches 4.5 m/s (*not caught*, under 4.5 m/s 0.6 s after the stand). Section 7's fall from 18 to 12 was in part the
  same: rides on a wave that had not caught him, which only lasted longer. Of the waves that had him, `B0ta`, `PS`, `Nb3` and `Q3m` lose 6 turns before 2 s (all on sea 10's wave 1, 11.8 m/s), `Nb1` 3, the rest none.
- **Senses of now do what the truth does** (`Q0` beside `Tt`), though the slide is still guessed. So the slide need not be known, and what is missing is only the present.
- **The taught guess** (`net.ts`, `nettrain.ts`): two layers of 48, the same for left and right by its build, from the ten states 0.1 s ago, the six commands since, the speed, the depth, the load, the board's fall through the
  water, the slope along and across the board, the nose and the wetted area, to the ten of now. Taught on the copies of `explore.ts` on seas 1, 2, 3, 5, 7 and 9, whose sea goes on moving. With it, and the senses as
  late as a person's, the balance rides about as with senses 0.05 s late.
- **It is weakest in deep turns, where it had no lessons.** Copies from deep turns (`Nb3` and `Tt50p` with `EXPLORE`) on seas 1 and 2 take its mistake in the roll's rate there (sea 4, from 2 s after the stand) from
  16 to 9°/s.
- Two more senses the game's surfer has, the nose's rate and the soles' load less what they are used to, make it no better.

## 9. Where the speed goes after the drop

`line0.8-50-4`, the surfer who steers for speed, on the waves that had him (35 or 36 rides an arm, the same four seas; the middle ride of those still up).

| s after the stand | today: up, ahead of the crest, slope, speed | `B0ta` | `Nb3` |
| --- | --- | --- | --- |
| 1 | 35, 6.0 m, 15°, 8.6 m/s | 36, 5.8 m, 16°, 9.0 | 33, 5.8 m, 16°, 8.9 |
| 2 | 28, 10.3 m, 5°, 10.9 | 28, 8.6 m, 5°, 9.9 | 28, 7.4 m, 8°, 9.1 |
| 3 | 24, 11.2 m, 1°, 9.1 | 26, 10.0 m, 3°, 9.1 | 26, 7.8 m, 8°, 8.4 |
| 4 | 18, 7.6 m, 10°, 6.1 | 26, 8.3 m, 7°, 7.2 | 24, 5.4 m, 17°, 7.2 |
| 5 | 11, 4.4 m, 17°, 5.4 | 22, 5.0 m, 17°, 6.0 | 23, 4.5 m, 18°, 6.8 |
| 7.9 | 3 | 21 | 21 |

The face is steep (13 to 19°) from 1 to 6 m ahead of the crest, 9° at 7 m, 4° at 9 and nothing at 12. The crest runs at about 7 m/s and the board leaves the drop at 10 to 11, so a board that has not turned within about 1.5 s is out
on the flat, loses 1.5 to 2 m/s every second, and waits there for the wave. A surfer who turns sooner and further stays on the slope: what is called *speed lost after a turn* is mostly the turn coming too late.

## 10. Why he still falls at 50°, even told the truth

Turns of 2 s with the senses of now or the truth (`Wt` = `Tt50p`, `Gd` = `Q0m` with leans to 50°), sea 4, with the water under the board and the board's own ledgers written down (`told.log: 'water'`).

- **The falls come at the foot of the drop.** The slope under the board goes from 20° to 5° between 1.0 and 2.0 s after the stand, at 11 to 12 m/s, so the load through the feet rises to 1.5 to 1.65 times his weight at about
  1.95 s and is back at 1.1 to 1.3 by 2.2 s. No foam is near; the water's own flow hardly changes.
- **The board's nose swings there about three times a second** (its own turn 40, then 0, then 40°/s), and the trunk's and the ankle's commands swing with it (12 to 36 N·m, 0 to 11°). Who turns the board: the hips push
  it into the turn, the fins hold it back; the hull's push and the feet's are a pair. The board itself is so light in this direction that it follows at once.
- **The roll stops at 28 to 31° while the lean goes on to 45 to 48°.** A steady lean of 45° needs 37°. The plan allows the roll to trail, the ankle lets the board roll back to fall deeper, and when the load
  drops under his weight the feet no longer hold the board: it rolls out at 100 to 300°/s within 0.1 s.
- The same turns at 45° (`Q0m`) lose none on that sea. **A rule that the asked lean stays near the lean he has** (`near`) does no better than the lower cap: margins that stop the falls take the turn back as well
  (27° instead of 37° in 1.5 s).

| senses of now, sea 4, 24 turns | 1 / 1.5 / 2 s, 1 s turn | 2 s turn at 2 s | balance |
| --- | --- | --- | --- |
| `Q0m`: plan, to 45° | 20.2 / 37.0 / 34.7° | 56.3° | 0 |
| `Gd`: plan, to 50° | 22.8 / 44.1 / 40.6° | 81.4° | 5 |
| `Gb`: to 50°, margins 30 to 4° | 17.3 / 33.4 / 32.2° | 59.8° | 2 |
| `Gc`: to 50°, margins 25 to 3° | 14.5 / 27.4 / 28.1° | 45.0° | 0 |

## 11. Senses of now and a planned lean, in every stance

Sections 4 to 8 leave one thing missing, the present. What was tried to get it from senses that stay 0.1 s late is closed: the net's own aim and gains follow the ride better on paper and ride no better; the taught guess
rides as well as the true one on most waves and throws him on others, with nothing in its error to tell which. So the arm taken further is `Q0m`: the senses as they are now (`sure`, `late: 0`), a planned way into the lean
(`plan`, driven with the costs lean 0.5, ankle 0.18 rad, trunk 60 N·m; the way out at the balance's own pace), and leans to 38° at 8.5 m/s and 45° at 10.5, by the legs' fold to 40° standing, 42° in Crouch and 45° in Compress.
`Q0` has the senses alone.

Rides on waves that had him (4.5 m/s or more 0.6 s after the stand), up at 8 s / down before 2 s / thrown by the balance, in brackets after more than 100° of turn / out of speed. `B0ta` is `?waterPicture=on`.

| | rides | `B0ta` | `Q0m` |
| --- | --- | --- | --- |
| Compress, 1 s turns, ten Big seas | 176 | 11 / 12 / 3 / 150 | 27 / 8 / 6 / 134 |
| Compress, 2 s turns, six seas | 52 | 6 / 4 / 2 [+2] / 38 | 4 / 4 / 4 [+11] / 28 |
| Compress, climbs, eight seas | 70 | 12 / 6 / 3 [+1] / 48 | 5 / 5 / 5 [+1] / 54 |
| Crouch, 1 s turns, seas 4 to 10 | 116 | 8 / 4 / 0 / 104 | 40 / 8 / 0 / 68 (`Q0`: 14 / 4 / 0 / 98) |
| Crouch, 2 s turns | 58 | 4 / 2 / 2 [+7] / 42 | 2 / 4 / 3 [+25] / 22 (`Q0`: 3 / 2 / 4 / 49) |
| Crouch, climbs | 58 | 0 / 5 / 2 [+10] / 41 | 0 / 8 / 5 [+15] / 27 (`Q0`: 0 / 2 / 4 [+8] / 43) |
| Practice 1 and 2, 1 s turns | 44 | 0 / 0 / 6 / 38 | 0 / 0 / 5 / 39 (`Q0`: 0 / 0 / 0 / 44) |
| Practice, 2 s turns and climbs | 44 | 0 / 4 / 3 / 37 | 0 / 3 / 8 [+6] / 27 |

- **The turn.** 1.5 s after the stick the board has come round 38 to 41° in Compress (`B0ta` 28, today's balance 19), 47° in Crouch (32) and 50° on Practice (35). At the same 25° of heading, both up, 264 pairs, `Q0m` is
  0.23 to 0.25 s sooner and 1.2 to 1.8 km/h faster than `B0ta`, and 0.65 to 0.70 s sooner and 3.5 to 3.8 km/h faster than today's. Straight rides on Medium and Practice do not change (5.45 and 5.53 s, 5.27 and 5.47 s).
- **Steering.** A surfer who steers along the wave (three ways, seas 4, 5, 8 and 10, 108 rides) is up after 8 s in 35 rides with `B0ta` and in 52 with `Q0m`; the one who steers by the steep part (`surf0.8-60-4`) in 5 and 17 of 36.
- **The falls it adds come after 100° of turn**, when a stick held for 2 s has pointed the board back up the wave: the turn got quicker and the drive's time did not.
- **His bar** (the balance's reserve, the lowest in the 2 s after the stick, the middle ride): in Compress today's 0.35, `B0ta` 0.31, `Q0m` 0.26; in Crouch `B0ta` 0.31, `Q0m` 0.09. Section 12 says why Crouch runs it empty.
- **Deeper or quicker in Compress throws him** (seas 4 and 10, 54 turns): `Q0m` is thrown 4 times, with leans to 48° 11, with a quicker way in 12, with both 16, and no more rides stay up when he steers.

### Standing tall, and how fast he stands up

The surfer track found that the fall a second after standing up is the rise itself: 0.8 s from the landing crouch throws the body light at its end. A rise of 1.2 s cures it (`?standRise=slow` in its order 4). The steering surfer
standing tall from the start (seas 4, 5, 8 and 10): up after 8 s in 4 of 70 rides today, 12 of 72 with the slow rise and `?waterPicture=tall` (`F`), 26 of 72 with senses of now and the plan on top (`F0m`). But `F0m` goes down
before 2 s in 10 of 80 turns and climbs, where today's and `F` lose 1.

## 12. The knees bend by themselves at the edge of the feet, and that throws him

The falls before 2 s that the plan adds have one cause. Sea 10, wave 15, Crouch, `Q0m`, all four 1 s turns, from 0.4 to 0.75 s after the stick (`LEGROW=on`):

1. The point of balance goes past the feet's edge, as it must on a quick way into a lean.
2. `HumanBalance.strategies` (`src/physics/humanBalance.ts`) answers by bending the knees: as much as the stance leaves, 0.30 m standing, 0.15 m in Crouch, 0.05 m in Compress.
3. The fold goes from 0.20 to 0.29 m in 0.35 s. The real push of his feet (`LOADROW=on`) goes from 0.83 to 0.57 body weights, and his weight presses 0.128 m from the board's middle line, at the edge of his soles (section 13).
4. So light, his feet can't hold the rail: the board rolls back from 19 to 8° while the lean goes on to 36°. He is down at 1.75 s.

With that bend off (`ownDrop: 'off'`) the push stays at 0.82 or more, his weight presses at 0.122 m at most, the rail goes on to 25°, and the same four rides last 7.8 s or more, whichever way he rose. In Compress it hardly shows because only 0.05 m of it is left there. The surfer track's `own0` had found the same switch no cure for standing
tall with today's rise: there the rise itself was the cause.

`D0m` is `Q0m` with the slow rise, the bend off, and leans to 35° standing, 40° in Crouch and 45° in Compress, the plan on in all three. `E0` is the same with a rise paced by the stance he is in (below).
Turns of 1 and 2 s and climbs on waves that had him (`table.py`): up at 8 s / down before 2 s / thrown by the balance [after more than 100° of turn] / out of speed; heading 1.5 s after the stick (1 s turn) and 2 s after it
(2 s turn); the lowest his bar gets in the 2 s after the stick, the middle ride.

| | rides | how they end | mean time up | 1.5 s | 2 s | bar |
| --- | --- | --- | --- | --- | --- | --- |
| **Compress**, seas 4, 5, 8, 10: his game today | 128 | 0 / 8 / 10 [+13] / 97 | 5.0 s | 20° | 39° | 0.34 |
| `B0ta`, the build on offer | 128 | 5 / 17 / 4 [+4] / 98 | 5.3 s | 30° | 47° | 0.30 |
| `E0` | 128 | 9 / 1 / 5 [+5] / 108 | 5.5 s | 40° | 59° | 0.26 |
| **Crouch**, seas 4 and 10: today | 72 | 0 / 0 / 8 [+17] / 47 | 5.0 s | 20° | 41° | 0.33 |
| `B0ta` | 72 | 4 / 1 / 2 [+8] / 56 | 5.7 s | 32° | 48° | 0.30 |
| `D0m` | 72 | 7 / 0 / 6 [+3] / 53 | 5.6 s | 38° | 53° | 0.28 |
| `E0` | 72 | 8 / 3 / 8 [+2] / 48 | 5.3 s | 38° | 53° | 0.30 |
| **Standing tall**, seas 4, 8, 10: today | 96 | 1 / 1 / 24 [+15] / 54 | 4.5 s | 31° | 74° | 0.17 |
| `E0` (there the same as `D0m`) | 96 | 1 / 0 / 3 [+7] / 82 | 5.7 s | 33° | 46° | 0.16 |

Standing tall and steering from 0.8 s after the stand (48 rides, the same seas): up after 8 s today 2, with order 4's two switches 9, with `E0` 21.

**Leans deeper than these throw him.** In Compress (seas 4 and 10, 54 turns) the balance throws him 2 times at 45°, 8 at 48° and 11 at 52°. Standing tall at 42° he goes down before 2 s in 3 of 24 turns and climbs, at 46° in 12, at 35° in none.

The arms are in `arms-now.json` (`Q0`, `Q0m`, `F0m`, `D0m`, `E0`; `R1`, `R2` for the rise below; `R2p1` to `R2p3`, `N0`, `N0e`, `Rf0`, `G2` for section 13; `R2t`, `R2w`, `R2p1t`, `R2p1k` for section 14; `R2p1e`, `R2p1v`, `R2p1f` for section 16; `R2p1g`, `R2p1h`, `Pa` and `Pb` for the check of the port; `fcp`, `tm`, `fl1`, `lr`, `lgp`, `lgi` for section 28, and `lgig`, `lgi` without its gentler rise, for the check of its port); `sea-probe.ts` rides them like any other policy file (`POL=<the file>`, one `pol=<name>` a variant, on a recorded sea).

### The rise again

In Compress the slow rise throws him where today's does not: sea 4, wave 11, three rides at 1.3 s. With the rise paced by the legs' fold (`settleBy`: 1.2 s standing, 0.8 s folded) those three last 6 to 8 s, and no other of the 40 rides on
that sea changes by more than a second. But in Crouch the paced rise throws him in climbs at 1.0 s (3 of 72) where neither constant rise does. `R2` has one rise for every stance, 1.2 s with most of its push in the first 0.36 s (`rise`),
and throws him in neither. Nine Big seas (2 to 10) in Compress, 328 rides on waves that had him, the same columns as above:

| | how they end | mean time up | 1.5 s | 2 s | bar |
| --- | --- | --- | --- | --- | --- |
| his game today | 12 / 12 / 41 [+30] / 233 | 5.2 s | 19° | 40° | 0.35 |
| `B0ta`, the build on offer | 31 / 25 / 10 [+9] / 252 | 5.7 s | 29° | 47° | 0.32 |
| `R2` | 35 / 19 / 14 [+11] / 247 | 5.6 s | 38° | 57° | 0.27 |

In Crouch (seas 4, 5, 8, 10, 128 rides) `R2` ends 11 / 8 / 6 [+10] / 88 where today has 0 / 8 / 10 [+21] / 89 and `B0ta` 5 / 10 / 2 [+11] / 99, and turns 38° for 20° and 32°. Standing tall (seas 4, 8, 10, 96 rides) it ends 1 / 1 / 3 [+8] / 81
where today has 1 / 1 / 24 [+15] / 54. Snap (20 rides) and straight rides (13) do not change.

**A correction.** This section first said the rise takes the weight off his feet. The row it read (`LEGROW`, `lf`) is the legs' spring before the solve, not the push of his feet (found by Codex and the surfer track). The real push is the
contact's impulse over the step (`LOADROW`, `ld`). Its least from 0.4 to 1.4 s after the stand, sea 4, the middle of 18 rides, in body weights: Compress `D0m` 0.68, `E0` 0.68, `R2` 0.65; Crouch 0.55, 0.37, 0.50. No rise leaves him weightless.

## 13. At the edge of his feet

What ends the early rides that are left is neither the rise nor his hand (dry, or without its twist, he falls at the same moment). It is how hard he can press the rail. The soles end at 0.13 m from the board's middle line, so the most his feet can
turn the board by is about 0.13 m times the push straight onto the deck: 93 N·m at one body weight (73 kg), 65 at 0.7, less what the same feet need for their grip. In a good turn his weight presses at 0.10 to 0.11 m. Compress, seas 3, 6 and 9, 1 s turns and steering from 0.8 s, `R2` and `B0ta`, 84 rides on waves that had him:

| how the ride ends | rides | his weight was past 0.12 m for three steps or more in the last 0.8 s |
| --- | --- | --- |
| before 2 s | 19 | 18 |
| later, at 6 m/s or more a second before | 5 | 3 |
| later and slower | 47 | 1 |

There are 38 such spells in all, and 24 of them end the ride within 0.8 s. Sea 3, wave 3, steering right, `R2`, goes like this:

| s after the stand | push, body weights | his weight presses at | his push on the rail | rail | lean |
| --- | --- | --- | --- | --- | --- |
| 0.93 | 1.37 | 0.105 m | 105 N·m | 21° | 33° |
| 1.07 | 1.09 | 0.124 m | 96 N·m | 23° | 35° |
| 1.13 | 0.89 | 0.130 m | 83 N·m | 21° | 36° |
| 1.20 | 0.69 | 0.130 m | 60 N·m | 10° | 38° |

(The place is the contact's own centre of pressure. The first version of this table had 0.119 m in its last row: it divided his roll push by the whole push of his feet and by 75 kg. Codex found it. The count above was made that way too; it reads a little short of the true place, so it counts too few spells.)

His feet's push swings about once a second in every turn, from 0.7 or 0.8 to 1.5 body weights. The water wants the same push on the rail all the while. When the feet are light they can't give it, the board rolls back flat and the lean goes on.

**The rule** (`plan.feet`, `R2p1`): he leans in only as fast as his feet can press the rail. The planned lean goes deeper at its full pace while his weight presses less than 0.10 m from the middle line on the side he leans to, and not at
all from 0.125 m; the way out is never slowed. The felt place is the last step's (`contact.centreOfPressure`). Five Big seas (3, 4, 6, 8, 10) in Compress, 192 turns and climbs on waves that had him:

| | how they end | mean time up | 1.5 s | 2 s | bar | before 2 s, with 48 rides of steering from the stand |
| --- | --- | --- | --- | --- | --- | --- |
| his game today | 9 / 3 / 32 [+20] / 128 | 5.2 s | 17° | 37° | 0.35 | |
| `B0ta`, the build on offer | 22 / 17 / 8 [+8] / 136 | 5.7 s | 27° | 43° | 0.32 | 26 of 240 |
| `R2` | 27 / 10 / 11 [+5] / 138 | 5.7 s | 36° | 56° | 0.27 | 14 |
| `R2p1` | 28 / 1 / 10 [+6] / 146 | 6.0 s | 34° | 53° | 0.28 | 3 |

It costs 2 or 3° of turn. It also cures most falls on sea 3 wave 10 and sea 10 wave 1, where the foam's edge passes under the board and the sensed speed jumps: the three left are on the first of them.

- **A gentler rule** (0.11 to 0.128 m, `R2p2`; 0.115 to 0.125, `R2p3`) cures the same falls but one (sea 3, wave 3, steering right: 1.28 and 1.23 s, `R2p1` 8.02 s).
- **The gentle rise is still worth its place.** With the rule the game's own rise (0.8 s, `N0e`, `Rf0`) rides as well in Compress on seas 4 and 10 and in Crouch, ride for ride. But who steers hard while he is still standing up (the same ride) falls at
  0.83 s: for 0.35 s his feet press with 0.6 body weights.
- **Reckoning ahead** for feet that get lighter (`ahead`) changes nothing, and pulling the plan back to where he is (`hold`) throws him again.
- **Deeper leans** threw him without the rule (48°: section 12). With it 50° in Compress (`G2`) holds on sea 4: 37° after 1.5 s and 60° after 2 s, none thrown before 100° of turn. A quicker way in turns no further and runs the bar down to 0.18.

## 14. Only a surprise is felt late

Ruling 29 gives the rider a person's 0.1 s. Senses of now break it. Codex's condition: his own movement he may know at once, a surprise stays 0.1 s late. On the bench the surprise can be told apart (`knock.ts`): before each tick two copies of the
rider are stepped once, one in the water as it is and one in the same water without its foam, and what their states differ by is what the foam did. `R2t` is `R2` with that part felt 0.1 s late. Seas 4, 8 and 10 in Compress, 96 turns and climbs:

| | how they end | mean time up | 1.5 s | 2 s | bar |
| --- | --- | --- | --- | --- | --- |
| `R2`, all at once | 7 / 0 / 7 [+3] / 79 | 5.6 s | 38° | 58° | 0.26 |
| `R2t`, the foam's part 0.1 s late | 8 / 1 / 5 [+5] / 77 | 5.6 s | 38° | 59° | 0.26 |
| `R2w`, all his picture did not foresee while foam is on the board, 0.1 s late | 6 / 9 / 4 [+4] / 72 | 5.2 s | 37° | 57° | 0.25 |

**Withdrawn:** this section first ended with "the ruling can stay whole and costs nothing". Only the ten states were late there. The speed through the water and the place and push under his feet still came at once (Codex). Section 16 has them late too.

Stepping two copies is too dear for the game; `R2w` is cheap, but it loses the two waves where the foam's edge passes under the board. What his picture misses in a tick, sea 4, with no foam on the board:
the roll's rate by 5.3°/s (the middle tick) to 19°/s (99 in 100), the lean's by 0.7 to 3.4, the turn's by 1.1 to 5.2. With foam the same three reach 36, 6 and 16. A margin there (`knocks: { past }`) makes only the real knocks late.

## 15. Longer rides, and the steep part

Compress, steering along the wave for up to 16 s on sea 4's four waves that had him, 24 rides an arm, mean and middle time up:

| | today's wave | the straight wave | straight, with the steep part beside the foam |
| --- | --- | --- | --- |
| his game today | 5.1 / 4.2 s | 3.8 / 3.5 s | 3.8 / 3.5 s |
| `B0ta` | 11.2 / 11.8 s | 11.6 / 12.3 s | 9.1 / 7.8 s |
| `R2` | 12.9 / 14.0 s | 11.6 / 11.9 s | 11.1 / 11.9 s |

`R2`'s rides end by speed, not by balance: on today's wave 18 slow, 2 thrown, 4 up at the end. He runs 8 to 12 m ahead of the crest, where the face is flat, loses speed there, and is at about 5 m/s when the wave has caught him up. The steep part gives no longer rides yet.

## 16. Every sense late, and a foam layer that doesn't jump

`R2p1` has no surprise delay at all. Four arms put the 0.1 s back, piece by piece: `R2p1k` hides from the ten states what goes past the margins of section 14 (`knocks: { past }`); `R2p1e` has the place and the push under his feet six ticks late as well
(`plan.feet.late`), `R2p1v` the speed through the water (`speedLate`), `R2p1f` both. Big 3, 4 and 10, Compress, 120 turns and climbs:

| | how they end | mean time up | 1.5 s | 2 s | bar |
| --- | --- | --- | --- | --- | --- |
| `R2p1` | 24 / 1 / 6 [+2] / 87 | 6.3 s | 33° | 51° | 0.27 |
| `R2p1f` | 21 / 8 / 9 [+3] / 79 | 5.9 s | 34° | 53° | 0.27 |

All the early falls it adds are on sea 3 wave 10, and the other loss is on sea 10 wave 1: the two waves where the foam's layer changes its thickness from one step to the next under the board, by up to 4.4 m/s of sensed speed. On sea 4 nothing is lost.

**On a layer held steady** (`?foamLayer=steady`, `claude/foam-steps` 151acdee0; the recorded seas' own lenses laid through it, `LENS_FROM`; with the switch off that bench gives this one's rides in every number) late senses cost next to nothing: one lasting ride of 88 and one fall within 2 s. Seas 3 and 10, 88 turns and climbs, the line being that `R2p1f` rides as well as `R2p1`:

| | how they end | mean time up | 1.5 s | 2 s | bar | steering from 0.8 s: down before 2 s |
| --- | --- | --- | --- | --- | --- | --- |
| today | 8 / 0 / 21 [+9] / 50 | 5.1 s | 16° | 37° | 0.36 | 1 of 22 |
| `B0ta` | 18 / 0 / 9 [+2] / 59 | 6.1 s | 25° | 41° | 0.33 | 2 |
| `R2p1` | 20 / 0 / 7 [+2] / 59 | 6.1 s | 32° | 51° | 0.28 | 0 |
| `R2p1f` | 19 / 1 / 6 [+1] / 60 | 6.1 s | 33° | 52° | 0.28 | 2 |

Two small things came after that: he feels his feet six ticks late on every tick he stands, not only in a turn, and goes no deeper while they carry less than 0.3 of his weight (no ride of the 24 looked at had met that). Sea 4 is the same with them. **The final bench, six Big sets, 208 turns and climbs on the steady layer:**

| | how they end | mean time up | 1.5 s | 2 s | bar |
| --- | --- | --- | --- | --- | --- |
| today | 9 / 0 / 32 [+20] / 147 | 5.4 s | 17° | 37° | 0.36 |
| `B0ta` | 23 / 0 / 18 [+6] / 161 | 6.1 s | 27° | 43° | 0.33 |
| `R2p1f` | 27 / 1 / 9 [+10] / 160 | 6.0 s | 36° | 55° | 0.28 |

Of the 9 that last today `B0ta` and `R2p1f` both lose the same 2 (Big 3 wave 7 and Big 6 wave 7, the reversals from the right); newly lasting: 16 and 20. (Corrected: 10, 3, 20 and 25 stood here first, with a limit of 7.9 s; Codex.) The 208th ride is a lost board (Big 10 wave 1, the short climb, 4.6 s). Of the 160 out of speed 135 end with the balance's own fall.

A surfer who steers all the time (full stick from 0.8 s, to 50° and held, 51 rides that had him): 5 last 8 s today, 32 with `B0ta`, 35 with `R2p1f`; 5, 7 and 2 fall within 2 s; 4.7, 6.4 and 6.8 s up in the mean.

So the version for the game is `R2p1f`, with the steady layer. A jump of the sensed speed must not reach it at once and needs no rule of its own.

**A slip of the bench, mended.** The picture's word for the next tick was made with this balance's own command, not with the one sent after the two balances are mixed (Codex). It now takes the command sent. The 50 rides of sea 10 come out the same within half a second.

## 17. Sets it was not chosen on, and the rides it loses

Big 1, 2, 7 and 9, none of them used to choose anything above, 128 turns and climbs in Compress:

| | how they end | mean time up | 1.5 s | 2 s | bar |
| --- | --- | --- | --- | --- | --- |
| today | 3 / 1 / 7 [+13] / 104 | 5.3 s | 21° | 45° | 0.34 |
| `B0ta` | 8 / 0 / 2 [+1] / 117 | 5.8 s | 30° | 49° | 0.33 |
| `R2` | 7 / 1 / 4 [+4] / 111 | 5.6 s | 40° | 60° | 0.27 |
| `R2p1` | 7 / 0 / 4 [+3] / 114 | 5.7 s | 39° | 58° | 0.28 |

**The final candidate, every sense late, the steady layer, the same four sets:**

| | how they end | mean time up | 1.5 s | 2 s | bar | steering from 0.8 s (31 rides): up after 8 s / mean / down before 2 s |
| --- | --- | --- | --- | --- | --- | --- |
| today | 3 / 1 / 7 [+13] / 104 | 5.3 s | 21° | 45° | 0.34 | 4 / 5.0 s / 2 |
| `B0ta` | 8 / 0 / 2 [+2] / 116 | 5.8 s | 30° | 49° | 0.33 | 18 / 6.7 s / 3 |
| `R2p1f` | 4 / 0 / 5 [+8] / 111 | 5.6 s | 40° | 61° | 0.27 | **22 / 7.5 s / 0** |

With a stick held for a fixed time it lasts a little less than `B0ta` on sets nobody tuned on, because it has turned further; a surfer who steers stays up longer with it. Of the 3 rides that last today it loses one (Big 2 wave 15, the climb, 6.3 s), `B0ta` none. All ten sets on the steady layer, 336 turns and climbs: 12 / 31 / 31 last, `B0ta` loses 2 of the 12 and `R2p1f` 3.

**The rides that last today**, on the layer as it is. Of all 448 turns and climbs on the ten sets 17 last with today's balance. `B0ta` adds 24 and loses 2, `R2p1` adds 28 and loses 4:

| | down at | turned, next against today | speed then, next against today |
| --- | --- | --- | --- |
| Big 3 wave 7, reversal from the right (lost by `B0ta` too) | 6.63 s | 82° against 21° | 1.9 against 6.1 m/s |
| Big 6 wave 7, the same (lost by `B0ta` too) | 3.33 s | 57° against 46° | 3.3 against 5.4 |
| Big 2 wave 9, 2 s turn right | 5.70 s | 77° against 23° | 1.2 against 8.1 |
| Big 2 wave 15, climb | 5.35 s | 108° against 83° | 5.3 against 5.1 |

In three of the four he has turned further in the same time and ends on a board that has no speed left. "Out of speed" in these tables is a class, not a cause: 127 of `R2p1`'s 152 such rides end with the balance's own fall at under 5 m/s.

**Small waves, let go at the same heading.** With the stick held for the same 2 s `R2p1` goes past 100° on Practice and falls sooner (Codex). So: full stick from 1 s after the stand, let go at 45° along the wave and held there. On the steady layer, every sense late:

| | rides | today / `B0ta` / `R2p1f`: at 45° after | at | stays up |
| --- | --- | --- | --- | --- |
| Medium 1 | 8 | 2.02 / 1.77 / 1.34 s | 29 / 25 / 29 km/h | 3.7 / 4.7 / 4.6 s |
| Practice 1 | 10 | 1.67 / 1.77 / 1.30 s | 27 / 26 / 30 | 4.1 / 4.6 / 4.3 |
| Practice 2 | 12 | 1.71 / 1.75 / 1.36 s | 28 / 27 / 30 | 4.3 / 4.9 / 4.6 |

It is there 0.4 s sooner and faster, stays up longer than today and 0.1 to 0.3 s less than `B0ta`. With senses of now, on the layer as it is, it stayed up longer than `B0ta` too (Medium 1 and 3, Practice 1 and 2: 3.7 / 4.6 / 5.0 s and 4.1 / 4.7 / 5.1 s), and that does not hold.

Steered at once, from 0.2 s: Medium 1 5.3 s (`B0ta` 4.8, today 3.0), Practice 1 and 2 3.5 and 3.4 s (3.8 and 3.9, 2.5 and 3.2). Practice 2 wave 7 throws him at 1.25 s on both sides, with the gentle rise alone: at 0.9 s the board meets the flat with 2 body weights on it, a third of a second later they are 0.45, and with the game's own rise he just lasts through it.

## 18. The other stances, and Snap

On the steady layer, every sense late, waves that had him:

| | rides | how they end | mean time up | 1.5 s | 2 s | bar |
| --- | --- | --- | --- | --- | --- | --- |
| Crouch, seas 4 and 10: today | 72 | 0 / 0 / 8 [+17] / 46 | 5.0 s | 20° | 37° | 0.33 |
| `B0ta` | 72 | 3 / 1 / 2 [+8] / 58 | 5.7 s | 32° | 48° | 0.31 |
| `R2p1f` | 72 | 6 / 1 / 1 [+7] / 55 | 5.8 s | 34° | 50° | 0.33 |
| Standing tall, seas 4 and 8: today, and `B0ta` too | 48 | 1 / 1 / 15 [+8] / 22 | 4.7 s | 30° | 61° | 0.15 |
| `R2p1f` | 48 | 0 / 0 / 1 [+4] / 42 | 6.1 s | 31° | 43° | 0.17 |

Standing tall and steering from the stand on, 48 rides, the layer as it is: 4 fall within 2 s with the gentle rise, 15 or 16 with the game's own.

**The owner's pump** (Crouch held, Compress pulsed twice; steady layer, seas 1, 4 and 5, 22 rides that had him): the second pump reaches both stances 1 time today, 0 times with `B0ta` and **20 times with `R2p1f`**; falls until 2 s after it 8, 7 and 4; 35 km/h with all three. The balance's own knee bend is what stood in the way: it is off.
With Compress alone, pulsed from standing tall, none of the three gets there on the second pump (0 of 22): `R2p1f` stands up more fully between the two and its second dip ends at 0.246 m, 2 mm short of the line.

Snap from 1.0 s after the stand (30 rides, seas 2, 4 and 9): 4.15 s up against 4.22 today; Snap while Compress is held (30): 6.79 against 6.33; straight (15): 6.94 against 6.77. Two Snap rides end sooner, 1.8 for 5.7 s (Big 9 wave 5) and 2.8 for 4.0 s (Big 2 wave 10), and both by the gentle
rise: with the game's own they last 5.6 and 3.9 s. In the first a wave had tipped him over while he was still getting up, without a stick, so on today's balance.

## 19. How fast he turns at each speed

The nose goes the wrong way first, with every balance: to lean one way his feet have to go the other. The middle of the fast 2 s turns on five Big sets, + toward the stick:

| after the stick | 0.25 s | 0.5 s | 0.75 s | 1 s | 1.5 s | 2 s |
| --- | --- | --- | --- | --- | --- | --- |
| today | −1.8° | 0° | 3° | 7° | 18° | 37° |
| `B0ta` | −1.8° | −1° | 5° | 11° | 25° | 45° |
| `R2p1` | −2.5° | −0.6° | 9° | 18° | 34° | 53° |

By the speed through the water at the stick (2 s turns, six Big sets), 1.5 / 2 s after it:

| | 20 km/h | 28 | 35 | 40 |
| --- | --- | --- | --- | --- |
| today | 35 / 60°, 4 of 6 down within 3 s | 17 / 35° | 21 / 37° | 22 / 48° |
| `B0ta` | 15 / 24°, 1 of 6 | 27 / 43° | 28 / 46° | 32 / 51° |
| `R2p1` | 32 / 43°, 4 of 10 | 37 / 54° | 39 / 55° | 38 / 57° |

Filmed at five speeds in `turning-film/` (`claude/speed-film`).

Putting his weight back while he steers (`TURN_TRIM` −0.5 or −1, the trim stick with the turn; sea 4) gives 0 to 2° more at 1.5 and 2 s, costs 0.1 to 0.2 m/s and takes the bar from 0.25 to 0.20. It is no lever.

## 20. What holds the first turn back

Full stick from 0.2 s after the stand against the same from 2 s, `R2p1`, Big 4, 8 rides each, the middle of them (`LEGROW`, `LOADROW`, `PLACEROW`, `PHYSROW`):

| after the stick | | lean | board's roll | his weight presses at | push, body weights | slope under the board | the path bends at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0.5 s | from 0.2 s | 11° | 8° | 0.088 m | 0.94 | 20° | |
| | from 2 s | 22° | 15° | 0.088 m | 1.04 | 2° | 2.7 m/s² |
| 0.8 s | from 0.2 s | 27° | 20° | 0.107 m | 0.98 | 20° | 4.7 m/s² |
| | from 2 s | 38° | 27° | 0.101 m | 1.29 | 1° | 6.3 |
| 1.2 s | from 0.2 s | 29° | 18° | 0.110 m | 1.07 | 18° | 2.8 |
| | from 2 s | 44° | 36° | 0.101 m | 1.27 | 1° | 7.1 |

- Just after the stand his feet carry 0.66 to 0.8 body weights for a third of a second, and the new balance is only fully in at 0.6 s (by the depth of the legs).
- From 0.8 s on his weight presses at the edge of what the rule allows while he leans 29°. On the flat the same place carries 44°: a turn that is under way loads his feet with a quarter more, and that load is what presses the rail.
- The same lean also bends the path less there. The steep part pulls the board back toward straight down.

So this is the wave and his feet, not a fault of the balance: turning hard is a thing of the bottom. **The first turn doesn't have to be quick. It has to be early** (next section).

## 21. The sooner he steers, the longer the wave keeps him

Full stick from 0.2, 1 or 2 s after the stand until 60° along the wave, held, and back down when the crest is near (`hisway:surf<t0>-60-4`). Big 2, 3, 4 and 6, 44 rides each, cut at 8.2 s:

| | the stick from | still up after 8 s | mean time up | down before 2 s | km/h over ground after 4 / 5 / 6 / 7 s, the middle of those still up |
| --- | --- | --- | --- | --- | --- |
| today | 0.2 s | 1 | 3.5 s | 4 | 26 / 20 / – / – |
| | 1 s | 0 | 4.1 | 1 | 23 / 19 / – / – |
| | 2 s | 0 | 5.4 | 0 | 29 / 20 / 15 / – |
| `B0ta` | 0.2 s | 14 | 5.9 | 4 | 28 / 24 / 25 / 31 |
| | 1 s | 7 | 5.8 | 2 | 27 / 21 / 23 / 26 |
| | 2 s | 1 | 5.9 | 0 | 27 / 20 / 19 / 19 |
| `R2p1` | 0.2 s | **30** | **6.8** | 2 | 27 / 28 / 33 / 35 |
| | 1 s | 19 | 6.5 | 0 | 27 / 22 / 29 / 34 |
| | 2 s | 6 | 6.3 | 0 | 26 / 20 / 14 / 24 |

Going straight for 2 s takes him 10 to 12 m ahead of the crest, onto the flat, where the board loses 1.6 to 1.8 m/s every second by honest drag. Steering at once he is 9 m ahead at most, the wave has him back on its slope by 4 to 5 s, and gives the speed back. Today's balance can't take it: it throws him
when he steers that early. `R2p1`'s two early falls are both on sea 3 wave 10, the foam that jumps.

**The final candidate on the steady layer, every sense late, the same 132 rides:** from 0.2, 1 and 2 s still up after 8 s: today 1 / 0 / 0, `B0ta` 14 / 6 / 1, `R2p1f` **27 / 17 / 6**; mean time up 3.5 / 4.1 / 5.3, 5.9 / 5.9 / 5.9 and 6.6 / 6.3 / 6.1 s; down before 2 s 4, 2 and **0** rides of the 132.
One ride that lasts with `B0ta` ends sooner with it (Big 3 wave 9 left, 5.1 s), 29 the other way round.

On the long recordings (16 s, seas 4 and 2) the same: from 0.2 s to 50° 12.4 and 9.9 s up with `R2p1`, 7.0 and 6.3 with `B0ta`, 3.5 and 4.3 today.

## 22. The rule for his feet by looking ahead, and what the rule costs

Codex's form of the rule (`plan.feet.see`): run the plan and the surfer forward by the picture for 9 ticks at full, half or no pace, then 6 more with nothing but upright asked, and take the fastest pace at which his weight stays on his soles all the way.

**How well the picture sees his feet** (Big 4, sticks from 0.2 and 1 s, 6,400 ticks; `seefit.py`, the row `se` with `SEEROW=on`). The ankles' spring and damper give the moment of now to within 1.2 body weights times cm, with no correction from the contact. Three ticks on it is off by 2.9, and by 2.0 where his weight comes to press
over 10 cm from the middle line; the place 6 ticks late is off by 1.6 there. In place it misses by 2.0 to 2.3 cm, 3 to 9 ticks on, and the whole band of the rule is 2.5 cm wide. Knowing the push that comes would not help: the moment is what it misses. In the steady part of a turn the place hardly moves (0.5 cm quick swing around 10.7 cm).

**Ridden**, the stick from 0.2 s after the stand to 60° along the wave, the four Big sets of section 21, 44 rides each, steady layer, every sense late. Codex's score is the rides that have turned 45° by 2.5 s after the stand and are still up at 8 s:

| | score | up after 8 s | down before 2 s | heading at 1.5 / 2 / 2.5 s | lean at 1.5 s |
| --- | --- | --- | --- | --- | --- |
| the rule we have, 0.10 to 0.125 m | 13 | 27 | 0 | 22 / 33 / 45° | 33° |
| looking ahead, five paces and the stopping test (`see3`) | 7 | 23 | 1 | 21 / 31 / 45° | 34° |
| looking ahead 9 ticks, no stopping test (`see4`) | 18 | 28 | 0 | 23 / 35 / 48° | 36° |
| a looser rule, 0.12 to 0.13 m (`fe12`) | 17 | 26 | 0 | 23 / 34 / 48° | 35° |
| no rule at all (`fe99`) | 17 | 28 | 0 | 23 / 35 / 48° | 36° |

With the lean-in to be over by the last tick as well (`see2`) six of eight fall within 2 s. `see4` takes the full pace on 96 % of the ticks, so it is no rule in all but name. From 1 s on the stopping test makes the turn slower (29° for 35° at 2.5 s), the others are alike.

**The measurement that decides it** (Codex: a slightly faster plan at matched starts, and whether the board then rolls and the path bends more; `deciding.py`, the same 44 starts, the middle of them):

| after the stick | | lean | board's roll | turned | the path has bent | his weight presses at | push, body weights |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1.2 s | the rule | 32.9° | 22.9° | 19.8° | 14.6° | | |
| | no rule | 34.9° | 25.1° | 19.8° | 14.8° | 0.106 m | 1.23 |
| 1.5 s | the rule | 34.5° | 24.4° | 26.2° | 20.5° | | |
| | no rule | 35.7° | 27.2° | 27.8° | 22.9° | 0.109 m | 1.15 |
| 2 s | the rule | 36.6° | 26.8° | 37.5° | 32.6° | | |
| | no rule | 36.3° | 27.2° | 39.6° | 36.3° | 0.107 m | 1.16 |

So looking ahead is no better than the rule, and **the rule costs 2 to 4° of the first two seconds and no more**: what is left of the slow first turn on the steep face is the hull, the wave and the width of his feet (section 20).

**Ridden on everything else**, steady layer, every sense late (`table.py`, `lost.py`; up after 8 s / down before 2 s / thrown [+ after 100°] / out of speed):

| | the rule, 0.10 to 0.125 m | looser, 0.12 to 0.13 m | no rule | on offer (`B0ta`) |
| --- | --- | --- | --- | --- |
| six Big sets, 208 turns and climbs | 27 / 1 / 9 [+10] / 160 | 31 / 1 / 10 [+10] / 155 | 31 / 2 / 10 [+10] / 154 | 23 / 0 / 18 [+6] / 161 |
| heading 1.5 / 2 s after the stick | 36 / 55° | 36 / 57° | 36 / 57° | 27 / 43° |
| rides that last today, lost, of 9 | 2 | 2 | 2 | 2 |
| steering from 0.8 s, 51 rides, up after 8 s | 35 | 35 | 35 | 32 |
| four sets it was not chosen on (17), 128 | 4 / 0 / 5 [+8] / 111 | 4 / 0 / 5 [+9] / 110 | | 8 / 0 / 2 [+2] / 116 |
| the same, rides lost of the 3 that last today | 1 | 2 | | |
| Crouch, 72 | 6 / 1 / 1 [+7] / 55 | 3 / 1 / 1 [+8] / 56 | | 3 / 1 / 2 [+8] / 58 |
| standing tall, 48 | 0 / 0 / 1 [+4] / 42 | 0 / 0 / 1 [+4] / 42 | | 1 / 1 / 15 [+8] / 22 |
| the straight, held wave (23), 80 | 16 / 0 / 3 [+9] / 52 | 17 / 0 / 3 [+8] / 52 | | 17 / 0 / 3 [+1] / 59 |

Nothing in it is worth a change of the order: looser gives 4 more of 208 and takes 3 of 72 in Crouch and one more of the rides that last today. On the steady layer the rule protects him from nothing we have met; it was made for the foam that jumps, and it stays as ordered for that.

## 23. On the straight, held wave

The wave the owner has been offered with `B0ta` (`?canyonLine=straight&canyonHold=on`), with the steady layer, every sense late. Three recorded sets, 14 waves; the layer's own lenses were logged from the live sea and give today's rides back in every number (16, 16 and 20 of as many). Compress:

| | turns and climbs (80): how they end | mean time up | 1.5 s | 2 s | bar | steering from 0.8 s (20): up after 8 s / mean | steering at once (20): the same |
| --- | --- | --- | --- | --- | --- | --- | --- |
| today | 9 / 0 / 8 [+11] / 52 | 5.4 s | 20° | 37° | 0.35 | 3 / 5.1 s | 1 / 3.9 s |
| `B0ta` | 17 / 0 / 3 [+1] / 59 | 6.3 s | 30° | 47° | 0.32 | 13 / 6.4 s | 8 / 6.4 s |
| `R2p1f` | 16 / 0 / 3 [+9] / 52 | 6.1 s | 39° | 59° | 0.27 | **15 / 7.1 s** | **15 / 7.2 s** |

The same picture as on today's wave. Of the 9 rides that last today `B0ta` loses none and `R2p1f` two, both on Big 3 wave 9 with the stick held for 2 s: it has turned 139 and 178° by the end, back into the wave, where today's game turned 34 and 10°.

## 24. Where the board goes once the stick is let go

`after.py`, every turn left or right, the 13 Big sets of sections 16, 17 and 23. After the 1 s stick the board holds the line it has when he is upright again: half a second and two seconds after the release 17 and 16° today, 27 and 25° with `B0ta`, 35 and 32° with `R2p1f` (six sets). After the 2 s stick it depends on where it points by then, with every balance:

| half a second after the release the board points | | rides | it turns on by itself in the next 0.5 / 1 / 1.5 s |
| --- | --- | --- | --- |
| 50 to 65° along the wave | today / `B0ta` / `R2p1f` | 21 / 37 / 9 | 3, 3, 14 / 0, 3, 6 / 0, −1, 0° |
| 65 to 75° | | 22 / 40 / 12 | 2, −2, −1 / 3, 12, 17 / 6, 14, 39° |
| 75 to 85° | | 14 / 9 / 31 | 7, 17, 14 / 10, 33, 16 / 9, 22, 43° |

Up to about 65° along the wave a released board holds its line. From about 75° on it goes round into the wave, whoever balances, and he loses it there. The middle of the rides with `R2p1f`, + toward the turn's side, which is the wave's:

| after the release | | points | body leans | board rolled | speed | slope under the board | ahead of the crest |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 s | it pointed 70 to 88° at 0.5 s (41 rides) | 89° | 4° | −2° | 6.0 m/s | 10° | 7.3 m |
| 1.5 s | | 96° | 11° | 14° | 5.5 | 18° | 4.7 |
| 2 s | | 119° | 24° | 29° | 4.9 | 16° | 2.2 |
| 1 s | 50 to 65° (9 rides) | 59° | 0° | −3° | 7.9 | 9° | 7.9 |
| 2 s | | 59° | 0° | −2° | 7.1 | 17° | 5.4 |

A board that points along the wave has hardly any way on toward the beach, and the crest does 7 to 8 m/s: within a second and a half the steep face is under it from the side, he is tipped toward the wave and the board goes with him. To stay where he is on the face his speed toward the beach has to be the crest's: at 10 m/s that is 40 to 45° along the wave.
`R2p1f` is simply there sooner: the 2 s stick that brings today's board to 67° brings this one to 78 to 83°. That is where its falls after 100° come from, and both rides it loses on the straight wave. A surfer who lets go at 50 or 60° (section 21) doesn't meet it.

## 25. Sixteen seconds on the straight, held wave, with and without the steep part

Big 4, waves 1, 3, 8 and 11, recorded for 16 s after the stand on the straight, held line (`hold16`) and on the same line with the steep part beside the foam (`?canyonPocket=on`, `allon16`). 24 matched starts each, all steering: from 0.2 s to 50° or 60° along the wave, or from 0.8 s to 50°. Compress, steady layer, every sense late.

| without / with the steep part | mean time up | whole 16 s | up after 8 s | down before 2 s |
| --- | --- | --- | --- | --- |
| today | 2.4 / 2.4 s | 0 / 0 | 0 / 0 | 14 / 14 |
| `B0ta` | 10.2 / 8.9 s | 3 / 0 | 14 / 12 | 0 / 0 |
| `R2p1f` | **11.5** / 10.1 s | **6** / 4 | **20** / 18 | 0 / 0 |

**The steep part gives no longer rides, because he is never on it.** The slope under the board is the same with it and without it, within 1 to 2° at every second. It sits 2 to 3 m ahead of the crest beside the foam, and he rides 4 to 10 m ahead. The middle ride of `R2p1f`:

| after the stand | speed through the water | slope | ahead of the crest |
| --- | --- | --- | --- |
| 2 s | 10.7 m/s | 10° | 7.4 m |
| 4 s | 7.6 m/s | 10° | 7.4 m |
| 6 s | 6.6 m/s | 17° | 4.2 m |
| 8 s | 8.9 m/s | 9° | 6.6 m |
| 10 s | 6.4 m/s | 7° | 7.1 m |
| 12 s | 5.9 m/s | 15° | 4.8 m |

So he rides out in front with the speed of the drop, loses it there, the wave catches up with him and gives some back, and it starts again: a round of about six seconds.

**A limit:** both long seas were recorded with an earlier form of the hold than the one committed, and the foam's own lenses were logged with the committed one. Today's rides come back equal in every number in 9 and 11 of 20; the others part after 3.4 to 7 s, and 39 of 40 end at the same time. Both seas are alike in this, so the comparison holds better than the single numbers.

## 26. A cutback

The owner's clips 46 (a roundhouse cutback, as a lesson) and 47 (one cutback of about 200°) ask for a turn back toward the foam, and clip 46 for another off it. The drive (`sea-probe.ts`, header 10): steer at once to 50° along the wave; from 3.0 s full stick the other way until the board points 60° (or 30°) past straight in; then full stick back to 20° on the first side. 11 waves, both sides, two sizes: 44 starts of each size on Big 2, 3, 4 and 6. Compress, steady layer, every sense late. `cutback.py` reads it.

| | in the turn at 3 s | turned in its first second | to 30° / 60° the other way | round again, 30° / 60° | up after 8 s, 30° / 60° |
| --- | --- | --- | --- | --- | --- |
| today | 30 of 44, at 38° and 8.7 m/s | 14° | 13 after 2.2 s / 4 after 2.5 s | 2 / 0 | 0 / 0 |
| `B0ta` | 40, at 45° and 9.5 m/s | 16° | 31 after 2.3 s / 24 after 3.1 s | 11 / 1 | 3 / 2 |
| `R2p1f` | 42, at 52° and 8.6 m/s | **42°** | **36 after 1.7 s / 34 after 2.3 s** | **19** / 4 | 7 / 5 |

- **The first half is there with the next balance**, on 34 of 44 starts. It turns at 118° a second at its quickest; clip 47's turn, if the film is slowed 2.5 times, at about 200.
- **The second half is a matter of speed** (Codex, from the rows of two sets; these are all four). The 4 that come round from 60° had 8.5 to 9.1 m/s when the stick was thrown over, the 30 that don't 5.3 to 7.7. Codex took the speed where the nose points furthest to the foam: 6.7 to 7.6 m/s for the 4, at most 5.8 for the 30.
- **The change of sides eats it.** Once the stick is thrown over the nose goes on another 48° (37° in the small size) before it stops. In the small size the lean crosses upright after 0.65 s, from 38° the other way, and is 25° deep on the new side after 0.9 s.

**Started high on the face** (16 s rides on the straight, held wave; from 2.5 s on, as soon as the crest is 6 or 4.5 m behind him), 8 starts each, `R2p1f`, 60° the other way:

| | goes in at | gets to 60° the other way | with |
| --- | --- | --- | --- |
| from 3 s, on the flat | 9.1 m/s, slope 5° | 8 of 8 after 2.4 s | 5.6 m/s |
| the crest 6 m behind | 6.0 m/s, slope 14° | 6 of 7 after 2.6 s | 6.5 m/s |
| the crest 4.5 m behind | 6.2 m/s, slope 17° | 4 of 7 after 2.7 s | **7.5 m/s** |

On the flat the turn costs him a third of his speed, high on the face it gives him some. That is what the lesson in the clip says too ("initiate turn high on wave"). He still doesn't come round again (0, 0 and 1), and he has to wait until 5 to 7 s for the wave to come that near. `B0ta` starts it from 6 m on 5 of 8 and from 4.5 m on 4, and gets there on 4 and 0; today's balance doesn't live long enough to try (1 and 1).

Not measured: whether he touches the foam at the far end. The rows don't hold it.

## 27. The same cutback the way the lesson does it: up the face first

Clip 46 says it in a caption: "initiate turn high on wave". The cutbacks of section 26 begin on the flat. Three beginnings beside each other, `R2p1f`, the turn 30° or 60° past straight in and then round again to 20° on the first side:

| the cutback begins | starts of each size | he goes in at | 60° the other way | round again, 30° / 60° | up after 8 s, 30° / 60° |
| --- | --- | --- | --- | --- | --- |
| at 3 s, on the flat (Big 2, 3, 4, 6) | 44 | 52°, 8.6 m/s | 34, at 5.8 m/s | 19 / 4 | 7 / 5 |
| at 2 s, on the flat (the same sets) | 32 | 35°, 10.2 m/s | 29, at 6.2 m/s | 23 / 7 | 4 / 3 |
| **high on the face** (Big 4, the straight, held wave) | 8 | 78°, 6.3 m/s | 6, at **8.3 m/s** | **5 / 4** | **7 / 6** |

The last line is `surf0.2-70-1.5[LR]c2.5n5-…`: full stick at once until he points 70° along the wave, held there with a small stick while the board climbs, and from 2.5 s on the cutback as soon as the crest is 5 m behind him. That comes after 4 s, on 17° of slope.

| the high line, 8 starts of each size | begins the cutback | 60° the other way | round again, 30° / 60° | up after 8 s, 30° / 60° |
| --- | --- | --- | --- | --- |
| today | 1 | 0 | 0 / 0 | 0 / 0 |
| `B0ta` | 7 | 2 | 1 / 1 | 3 / 3 |
| `R2p1f` | 7 | **6** | **5 / 4** | **7 / 6** |
| … with the steep part beside the foam (`allon16`) | 7 | 4 | 4 / 2 | 5 / 4 |

- **The face gives him the speed the flat takes.** He throws the stick over at 9.4 m/s in place of 5.3 to 7.7. Seen from above, moving with the wave, the path is the lesson's figure of eight.
- **It is slow.** The first half takes 3.6 s (2.9 in the small size), the second 1.9 s. The owner's clips in real time have the turn back to the foam in 0.8 to 1.1 s. He leans 42°, the surfers in the clips 60 to 65°, and a carve turns at g·tan(lean) / speed.
- **He comes round on open water,** 7 to 9 m ahead of the crest. The surfer in the lesson goes up into the foam and turns off it.
- **Level with the foam.** He comes back 1 to 7 m along the crest from the foam's edge in all seven rides, and 3 to 11 m in front of the crest. So the way up into the foam is short; nobody asks him to take it.
- **Eight starts of one set are few.** The last two rows differ by one or two rides. So the same line was ridden on two sets of today's wave (below).

**On two sets of today's wave** (16 s recordings `today16_s4`, 8 starts of each size, and `today16_s2`, 12; steady foam; the small and the large size, 30° / 60°):

| | begins the cutback | comes back that far | round again | up after 8 s |
| --- | --- | --- | --- | --- |
| Big 4, today | 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| … `B0ta` | 7 | 3 / 2 | 2 / 1 | 3 / 3 |
| … `R2p1f` | 8 | 6 / 4 | **5 / 4** | 5 / 5 |
| Big 2, today | 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| … `B0ta` | 10 | 3 / 3 | 1 / 1 | 2 / 2 |
| … `R2p1f` | 11 | 3 / 2 | 2 / 0 | 2 / 2 |

It holds on Big 4 and not on Big 2. There the board goes in at 5.8 m/s (6.6 on Big 4), turns 9° in the first second (25°), is down to 4 m/s, and in 5 of the 11 the crest has run past him before he is round (1 of 8 on Big 4). Over the three sets, 28 starts of each size: back 60° 0 / 7 / 12, round again 0 / 3 / 8.
Section 28 says why a slow board turns back so slowly.

**A quicker change of sides doesn't give the second half.** Codex, on clip 47: the lean asked unwinds at 2.8 rad/s, try 4.2 first. Ridden from the flat on Big 3 and 4, 20 starts of each size, with two new options of the bench: `over: 4` (`policy.ts`: the lean asked crosses four times as fast once the stick is thrown over with Compress held) and `plan.out: 'over'` (`curved.ts`: the plan keeps its quick costs all the way across, where `R2p1f` goes back to the balance's own):

| | gets upright again, 30° / 60° | after | round again, 30° / 60° | up after 8 s, 30° / 60° |
| --- | --- | --- | --- | --- |
| `R2p1f` | 18 / 8 | 0.65 s | 12 / 3 | 5 / 3 |
| `over: 4` (`swa`) | 15 / 7 | 0.44 s | 8 / 2 | 2 / 3 |
| `plan.out: 'over'` (`swb`) | 18 / 9 | 0.55 s | 14 / 5 | 4 / 3 |
| both (`swc`) | 18 / 10 | 0.4 s | 12 / 3 | 3 / 1 |

He is upright a quarter of a second sooner, and as few come round. To come up, the board first has to steer further the old way: in 26 pairs the sooner throw-over leaves the nose 4.3° further back after 0.4 s, in every one.

**Where the speed goes at the far end** (`R2p1f`, 60° from the flat at 3 s, the 37 starts that get as far as throwing the stick over; middle values):

| | still up | the nose points | the board goes | over the ground | ahead of the crest |
| --- | --- | --- | --- | --- | --- |
| at once | 37 | 41° back | 34° | 6.4 m/s | 9.0 m |
| 0.5 s later | 29 | 79° | 63° | 4.8 m/s | 7.2 m |
| 0.7 s later | 22 | 81° | 60° | 3.6 m/s | 6.2 m |

So the board skids 15 to 20° and points back at a wave that comes at 7 m/s. Those who live through the next half second get their speed back from the slope as the wave arrives, and come round.

## 28. Why a slow board turns back so slowly: the balance doesn't know that the face tilts the water under the board

**Where the lean stops.** In the cutback from high on the face (section 27), `R2p1f` on the straight, held wave, seven rides, middle values after the stick is thrown over (`aimwhy.py`):

| after | the stick asks | the balance aims at | its plan is at | the body is at | the board's roll | the nose turns |
| --- | --- | --- | --- | --- | --- | --- |
| 0.7 s | 43° | 38° | 34° | 27° | 23° | 34°/s |
| 1.0 s | 43° | 38° | 36° | 30° | 24° | 33°/s |
| 1.6 s | 50° | 38° | 37° | 30° | 27° | 33°/s |

So the aim isn't in the way; the body stays 7 to 10° short of it for more than a second, on 17 to 18° of slope. **This corrects a first reading** (the steady turns of the picture under 7 m/s, worked out without the rider's own settings `plantFloor: 6`, `railRows: 'G12b'`, `riderBody: 'two'`): no limit of the balance's own is reached there. Crouch's law for a slow board (`slowAs`, `lwa`) makes it slower, 14° in the first second.

**What the board rests on.** The water pushes a board back according to its roll against the water, as it must: over 104,025 moments in which the board is within 8° of the water, the roll moment goes by 4.9 N·m per degree of the roll and 5.3 per degree of the water's tilt at 8 m/s (5.2 and 5.9 at 9; `tiltfit.py`). The push his feet
need to hold it (place times load) grows over the first 9° or so and then hardly any more up to 35 or 40° (`railpush.py`): 6 to 7 cm of his weight at 6 m/s, 8.5 at 7, 9.7 at 8, 12 at 10, 13 at 11. In the cutback the board is rolled 24° on an 18° face, so it lies 6 or 7° against the water, still on the rising part. The picture only knows the
roll from the vertical and takes it to be well over on its rail. 17° of tilt is worth about 85 N·m, more than his feet can give (0.1 m of 736 N).

**A first cure: the water's frame and a pull (`fcp`).** The picture can be read in the water's frame: the tilt is taken off the roll and off the lean. That was tried as a sense in September's form `F40` (`SEARCH.md`, sections 15 and 16) and closed, and it fails here too (`fcb`, `fcc`: the nose swings 77 to 108° in the first second and the surfer is thrown). Turning the frame turns gravity with it.
The thought was that what is left out is the part of gravity that then lies along the water: g·sin(tilt) pulls the surfer and the board down the face. It pulls both alike, so it moves neither against the other; all it does in the picture is push the whole of him sideways, g·sin(tilt)/speed on the slide, 25°/s at 17° and 6.5 m/s. `face.pull` adds that one term, to the steady turn, to the plan's run and to the forecast (`curved.ts`). The tilt is felt 0.1 s late, like the rest, and the lean asked stays what it is today.

**The steady turn needs care.** With the pull, upright is no rest, and the board's roll passes the water's own on the way to the lean, where the law has a corner. Newton's rule in eight rounds did not settle there at 5 to 6 m/s on a 20° face: the aim jumped between 35 and 18° from one tick to the next. All rides below are with a rule that halves its step until it
gains (`settle`); over 1,296 tilts, speeds and leans every turn down the face then settles, and what stays short is a lean up the face at 5 m/s, held by the 12° of slide allowed (16 and 20° ride the same).

**The same line with it**, straight, held wave, 8 starts of each size, steady foam:

| 30° / 60° | begins | turned in the first second | comes back that far | after | round again | after |
| --- | --- | --- | --- | --- | --- | --- |
| `R2p1f` | 7 / 7 | 22° | 6 / 6 | 3.2 / 4.0 s | 5 / 4 | 4.3 / 6.0 s |
| **`fcp`: with the frame and the pull** | 8 / 8 | **33°** | 7 / 7 | 2.7 / 3.5 s | **7 / 5** | 4.0 / 5.0 s |
| `fcq`: and the cap by speed lifted to 45° | 7 / 7 | 55° | 4 / 5 | 1.8 / 2.9 s | 3 / 3 | 2.5 / 4.0 s |
| `fcu`: and half the face's tilt added to the lean asked, 50° at most | 8 / 8 | 62° | 2 / 2 | 1.8 / 3.8 s | 1 / 1 | 3.8 / 4.4 s |
| `fcr`: and the lean asked counted from the face, 60° at most | 8 / 8 | 81° | 2 / 0 | 1.0 s / - | 1 / 0 | 2.0 s / - |
| `fcv`: less lean asked of a slow board, 25° at 5 m/s, 38° from 6.5 | 8 / 8 | 32° | 7 / 7 | 2.7 / 3.4 s | 7 / 4 | 3.9 / 4.7 s |
| `fca`: the lean asked counted from the face, without the frame | 7 / 7 | 31° | 4 / 5 | 3.0 / 3.5 s | 2 / 3 | 4.5 / 5.1 s |

The body now reaches 38 to 40° after 0.7 to 1.0 s, where the aim is. Deeper aims turn faster and throw him.

**On three recordings** (the straight, held wave and two of the curved one), 28 starts of each size:

| | begins | turned in the first second, by recording | comes back 30 / 60° | round again | up after 8 s |
| --- | --- | --- | --- | --- | --- |
| `R2p1f` | 26 / 26 | 22, 25, 9° | 15 / 12 | 12 / 8 | 14 / 13 |
| **`fcp`** | 27 / 27 | 33, 36, 34° | 15 / **16** | 15 / **11** | 17 / 17 |

On the wave with the steep part beside the foam (`?canyonPocket=on`, 8 starts of each size) 4 / 4 come back with `R2p1f` and 6 / 6 with `fcp`.
 In ordinary turns it costs nothing and gives little: on Big 4, 10 and 3 (120 turns and climbs) 26 last where 21 do with `R2p1f`, falls out of balance 7 [+2] against 6 [+2], the same turns; on the straight, held wave (80) 20 against 16, falls 2 [+6] against 3 [+9].
Steering all the time (40, the straight wave) 26 last against 30.

**But that is not what the tilt does.** Codex, asked to look for mistakes, said to check it on the rides themselves, and found that the balance's guess of its slide gets neither the frame nor the pull. `R2p1f`, written tick by tick with the water under the board (`told.log: 'water'`), 24 rides on four waves, 14,833 ticks: the picture for level water says
the next tick from the true ten and the command sent, and what it leaves out is fitted on its own answers to a roll and a lean counted from the surface, and on the pull (`tilteffect.ts`; 1 = the tilt does just that, 0 = it doesn't; in brackets wave by wave):

| | the level picture leaves out, 68 % | counted from the surface | share of the roll's answer | of the lean's | of the pull |
| --- | --- | --- | --- | --- | --- |
| the nose turns | 264°/s² | **160** | 1.10 (1.0 to 1.3) | 0.71 (0.6 to 0.9) | |
| the board slides | 10°/s | 9; **with the pull 15** | 0.68 | 0.62 | **0.00** (-0.0 to 0.1) |
| the body leans | **121°/s²** | 180 | 0.29 (0.2 to 0.5) | 0.34 (0.2 to 0.6) | |
| the board rolls | 528°/s² | 428 | 0.57 (0.5 to 0.7) | 0.44 (0.3 to 0.6) | |

So the turn goes by the board's roll against the water, the lean mostly by the vertical, and **there is no pull on the slide**. `fcp` is wrong on the lean and on the slide, and the two mistakes cancel part-way. With the shares as measured (`face.by` 0.4, 0, 1, 1) the body stays at 22° in the cutback where the plan is at 37°, and the first second turns 22°, as without it. What holds him back there goes
by the side: leaning down the face, with the board flat on it, the level picture leaves out 205°/s² of push against the lean; leaning up the face, 4 to 35 (0.1 s means, tilt 13 to 30°).

**The slide he can't feel.** On a face tilted 12 to 30° the balance guesses its slide 2.4 to 3.4° off, always the same way. With the tilt's part in the turn and the slide it is 0.1 to 0.5° off, and 68 % of all guesses are within 0.98° in place of 1.33 (`slideguess.ts`: the same filter run again over the rides, the tilt felt 0.1 s late).

**The law of the face, all of it.** So the tilt goes in as the rest of the picture did, from the rides: eight terms that turn over with the side (`faceTerms`: the tilt, its size on the side the board rolls to, each by speed, by size and by the roll against the water), fitted to what the level picture leaves out and judged on waves the fit hasn't seen (`facefit.ts`, 15,615 ticks, five waves, means over 0.2 s, 68 %):

| | rolls | leans | turns | slides |
| --- | --- | --- | --- | --- |
| the level picture | 481°/s² | 93 | 248 | 7°/s |
| all counted from the surface | 419 | 158 | 135 | 7 |
| the tilt, by side and by speed | **330** | **86** | **135** | 7 |
| all eight terms | 324 | 86 | 124 | 7 |

It belongs in all five places: the guess of the slide, the aim, the plan, the gains and the word for the next tick (`face.law`). With `fcp` ten of 3,360 aims jump for 0.07 m/s of speed; with the tilt as measured none does.

Ridden on the same line (straight, held wave, 8 starts of each size), the better picture turns the surfer back no quicker, rather slower: `fl1` (fitted on four waves), `fl2` (on 21 files, 13 different waves), `fl3` and `fl4` (`fl2` with 35 and 60 % of the tilt added to the lean asked, 45 and 50° at most) turn 16, 17, 19 and 19° in the first
second, where `R2p1f` turns 22 and `fcp` 33, and 4 / 4, 3 / 4, 4 / 4 and 2 / 3 come back by 30 / 60° (6 / 6 and 7 / 7). So knowing more is not what makes `fcp` quicker.

**What a turn back answers to (`jabs.py`).** From the drive's order to turn back on, something is added to the two commands (`curved.jab`): until then the ride is the same, so ride and ride can be compared. Seven of the eight starts get to the order, and nobody falls in the 2.2 s after it; + is toward the new side:

| from the order on | turned after 0.5 / 1 / 1.5 / 2 s | lean after 0.5 / 1 / 1.5 / 2 s | lowest reserve |
| --- | --- | --- | --- |
| `R2p1f` | 8 / 22 / 41 / 54° | 26 / 30 / 30 / 31° | 0.40 |
| the ankles 8° toward the new side, all the time | +1 / +7 / +20 / +27 | +5 / +9 / +11 / +6 | 0.43 |
| the trunk 40 N·m against the turn, all the time | +1 / +9 / +21 / +35 | +7 / +10 / +13 / +10 | 0.39 |
| both, 6° and 30 N·m | +1 / +17 / +44 / +55 | +9 / +18 / +18 / +11 | 0.28 |
| both, 12° and 60 N·m | +68 after 1.5 s | +32 | 0.03 |

A push of 0.15 to 0.2 s (5° or 40 N·m) gives 1 to 3° after 1.5 s whenever it comes, and as much less with the other sign: no moment counts more than another. What turns the board faster is a deeper lean sooner, about 2° of heading for each degree of it, and there are 7° of plan that aren't used.

**The law's rows one at a time (`face.fromOrder`: `fl2`'s rows, from the order on only).**

| the rows in the picture | turned after 0.5 / 1 / 1.5 / 2 s | lowest reserve |
| --- | --- | --- |
| **the lean's** | +1 / +5 / +14 / +17 | 0.43 |
| the roll's | -2 / -1 / -10 / -7 | |
| the turn's | 0 / -2 / -7 / -10 | |
| the slide's | 0 | |
| the roll's and the lean's | 0 / -8 / +2 / +8 | |
| all but the lean's | -2 / -8 / -16 / -22 | |
| all four | +1 / -10 / -5 / -4 | 0.40 |
| `fcp` | +3 / +22 / +19 / +21 | 0.34 |
| half the tilt added to the lean asked | +1 / +8 / +18 / +20 | |
| the same, with the lean's row | 0 / +17 / +43 / +51 | 0.00 |

**The lean's row is the cure.** While the board lies to the low side of the face, or flat on it, something pushes the body back up that the level picture doesn't know; while it is held on its high rail the push is small. The rides say how big (`facebins.ts`: what the level picture leaves out of the lean's change, the middle of means over
0.2 s, deg/s², + = toward the low side of the face; first the waves it was fitted on, Big 3, 4 and 5; then 13 waves the fit never saw, Big 6 and 10; in round brackets the one number below; 6 to 8 m/s):

| the water's tilt | on the low rail: fitted, unseen | flat on the water, within 3° | on the high rail |
| --- | --- | --- | --- |
| 5 to 10° | -104 (-79), -87 (-93) | -85 (-52), -38 (-45) | -8 (-4), -27 (-2) |
| 10 to 15° | -188 (-142), -142 (-142) | -60 (-78), -38 (-58) | -17 (-5), -19 (-5) |
| 15 to 20° | -302 (-189), -267 (-175) | -92 (-85), -89 (-72) | -17 (-18), -22 (-22) |

So it holds on waves it wasn't made on, and past 15° on the low rail it says too little on both. Without it the body stops 7° short of the plan and the board stays flat on the water. `fcp` got there with two mistakes that cancel. With the roll's row the plan counts on the water to roll the board over, and goes slowly.

*Why it is there is less sure than that it is there.* The likely reason is the one a slope gives: a board lying on a face is carried down it, the feet with it, and seen from the feet the body is pushed back up, at most by g·sin(tilt) over the body's height (80, 130 and 175°/s² for 0.9 m at 7.5, 12.5 and 17.5°). But that is a board sliding freely on a fixed
slope, and this one does not: at 15 to 20° and 6 to 8 m/s it speeds up down the face by 5.2, 2.5 and 1.2 m/s² on the low rail, flat and on the high rail, where free sliding gives 2.5 to 3.4, and part of the low rail's 5.2 is the turn (found by Codex, checked here). So it is an empirical correction, and it should be measured again when the board or the water changes.
(`SEARCH.md`, section 15, had it as one number before this: -11.7 rad/s² a radian of tilt, over both sides.)

The whole ride with the lean's row (`lr` = `R2p1f` with `face {down 0, full 20, late 6, law [0, the lean's row, 0, 0]}`), written tick by tick, seven or eight turns back (`chain.py`). The plan goes to 37 or 38° in all four:

| after the stick comes over | `R2p1f`: lean, roll on the water, turned | **`lr`** | `lr25`: and a quarter of the tilt added to the lean asked, 45° at most | `fcp` |
| --- | --- | --- | --- | --- |
| 0.4 s | 27°, 4°, -1° | 30, 9, 5 | 37, 13, 12 | 28, 7, -2 |
| 0.6 s | 28, 7, 10 | 33, 13, 13 | 42, 21, 25 | 37, 23, 8 |
| 0.8 s | 29, 7, 15 | 39, 20, 21 | 46, 30, 37 | 39, 26, 19 |
| 1.0 s | 30, 12, 22 | **40, 23, 35** | 47, 36, 49 | 40, 27, 33 |
| 1.2 s | 30, 14, 30 | 40, 29, 46 | 44, 36, 61 | 36, 28, 47 |
| 1.6 s | 30, 21, 43 | **36, 29, 63** | 37, 33, 79 | 34, 25, 61 |

**One number does as well.** Eight terms with the speed in them are only known up to 10 m/s, and a fast board on a steep face is where they would be carried on. With `law [0, [-6.4, -6.4, 0, 0, 0, 0, 0, 0], 0, 0]` the push is -6.4 · (tilt + |tilt| · s) rad/s², `s` going from -1 to 1 with the side the board lies on (half way over at 3° of roll on the
water): -12.8 a radian of tilt on the low rail, 0 on the high one, -6.4 flat, at every speed. It turns back as quickly as the eight.

**The aim, found three ways.** The push has a corner, where the board lies flat on the tilted water, and the steady turn the balance aims at has to be found across it. Two ways went wrong in the rides before one held:

| | what it does | what went wrong |
| --- | --- | --- |
| followed up with careful rounds (`lg`) | goes past the lean where the law still has a steady turn | standing tall at 12 m/s it aimed at 35° where 25 to 30° can be held, and on Big 3's held wave 12 of 32 rides fell off balance, most about 2.2 s after the stand (`R2p1f`: 1) |
| followed up as without the tilt, eight plain rounds (`lgp`) | stops in time | sometimes it sticks at the corner, at half the lean: 30° becomes 14° from one tick to the next and back again, at 4 to 6 m/s on 13 to 20° (205 ticks in 184 rides) |
| **the turn of level water first, the push let in at that lean (`face.after`, `letIn`; `lgi`)** | the lean aimed at is always the one without the tilt; the push changes only the roll, the place on the deck and the two commands | nothing yet: of 3,000 states drawn at random, half of them where `lgp` sticks, none stops short and none goes deeper (`lgp` 28 short; careful rounds 133 of 1,500 deeper); the same time to work out |

What is left in the rides are steps of 5 to 7° at about 3 m/s, in the last second before a ride ends, and `R2p1f` has those too: 19 ticks over 4° of 39,914 in the 92 rides below, `R2p1f` 12 of 31,285 in 76, all at 2.2 to 4.1 m/s.

The tilt reaches the balance 0.1 s late and is carried on by how it has been changing. `face.ahead` holds what is carried on to 8°. In the rides that bound does nothing (95 % of it is under 1.7°, 99 % under 2.7; the error of the tilt stays 0.38° for 68 %, 1.11 for 95 %), but a tilt that jumps from 0 to 20° in one tick would otherwise be looked ahead as 46°.

**Ridden (`lgi`: one number, the aim in two steps, 8° carried on at most).** The turn back of section 27 (`backpool.py`) on five 16 s recordings: the straight, held wave of Big 4, 3 and 1, the curved one of Big 4, and Big 4's straight one with the steep part beside the foam. 38 starts of each size, `B0ta` on the last three with the foam as it is in the game:

| | begins it | turned in its first second | 30° / 60° the other way | after | round again, 30° / 60° | up after 8 s, 30° / 60° |
| --- | --- | --- | --- | --- | --- | --- |
| `B0ta`, the game now | 35 | 14° | 10 / 9 | 3.2 / 4.1 s | 5 / 2 | 12 / 12 |
| `R2p1f` | 35 | 21° | 24 / 20 | 3.2 / 3.9 s | 18 / 13 | 23 / 21 |
| **`lgi`** | 35 | **37°** | 22 / 24 | **2.5 / 3.4 s** | 15 / 11 | 22 / 22 |

**It is quicker, and fewer fall off balance in it (7 of the 76 rides for 13). It is not surer to come round again:** that happens a little less often, and as many are up after 8 s, because more run out of speed (25 for 19) near the top of the wave, where the board does 4 to 6 m/s. Begun from near the foot (section 26's line, 5° of slope) there is little tilt and little
to gain: 42 and 46° in the first second, 30° the other way 36 and 35 of 44 after 1.7 and 1.6 s, 60° 34 and 34, round again 19 and 20 of the first and 4 and 7 of the second. The share of short turns that end high enough on the face to last doesn't change either (on 3° of slope or more 4 s after the stand: 36 and 35 of 168; 21 and 21 of those last).

Whole rides, waves that had the surfer. Up after 8 s / down before 2 s / off balance [and past 100°] / out of speed; mean time up; turned 1.5 s (1 s of stick) and 2 s (2 s of stick) after the stick:

| | rides | `R2p1f` | `lgi` |
| --- | --- | --- | --- |
| Compress, Big 3, 4, 5, 6, 8, 10 | 208 | 27 / 1 / 9 [+10] / 160, 6.0 s, 36°, 55° | 29 / 1 / 10 [+10] / 157, 6.0 s, 36°, 55° |
| Compress, Big 1, 2, 7, 9, which the push wasn't chosen on | 128 | 4 / 0 / 5 [+8] / 111, 5.6 s, 40°, 61° | 6 / 1 / 6 [+8] / 107, 5.5 s, 40°, 61° |
| Compress, the straight, held wave of Big 1, 3, 5 | 80 | 16 / 0 / 3 [+9] / 52, 6.1 s, 39°, 59° | 19 / 0 / 2 [+8] / 51, 6.2 s, 39°, 59° |
| Crouch, Big 4, 10 | 72 | 6 / 1 / 1 [+7] / 55, 5.8 s, 34°, 50° | 3 / 1 / 2 [+7] / 57, 5.7 s, 35°, 50° |
| Crouch, the straight, held wave | 80 | 15 / 0 / 5 [+13] / 46, 5.8 s, 40°, 58° | 15 / 0 / 5 [+13] / 46, 5.7 s, 40°, 58° |
| standing tall, Big 4, 8 | 48 | 0 / 0 / 1 [+4] / 42, 6.1 s, 31°, 43° | 0 / 0 / 1 [+5] / 41, 6.1 s, 31°, 43° |
| standing tall, the straight, held wave | 80 | 11 / 0 / 2 [+5] / 61, 6.1 s, 34°, 47° | 11 / 0 / 2 [+7] / 60, 6.0 s, 34°, 47° |
| Medium 1, Practice 1, 2 | 60 | 0 / 0 / 16 / 44, 4.2 s, 51° | 0 / 0 / 17 / 43, 4.2 s, 51° |

Steering all the time, up after 8 s: 36 and 36 of 52 (Big), 22 and 22 of 31 (the four others), 15 and 14 of 20 (the straight, held wave). 16 s of steering there, 30 rides: 20 / 9 / 6 up after 8 / 12 / 16 s and 20 / 9 / 4. Straight rides, quick changes of side and Snap, 85 rides: 9 and 8 last. The pump is the same (the second press reaches both stances on 20 of 22). What got worse is Crouch on Big 4 and 10, where 3 of the 6 rides that
lasted don't; one of them runs out of speed at 6.4 s after 170° of turning.

**What Codex asked for before handing it over**, three rides:

- **From a carve down the face back up it** (`reverse.py`, three recordings, 24 starts of each size). Nobody falls off balance in it: upright after 0.50 to 0.55 s, the lowest reserve 0.20 to 0.22, as with `R2p1f`. The five more that come back 60° all run out of speed before they come round.
- **The stick let go and feathered across the middle on 10° of slope or more** (`feather.py`): the aim goes by 2.7° a tick at most, which is the pace it is given, and the ankles' command by 10.6°, in 74 crossings.
- **A tilt that jumps:** the 8° above.

**Tried before in this direction, and not this:** `?faceTrim=on` (step 3.5r) gave the balance a whole column for the tilt, the same on both rails, and moved the trim it holds; it lost the climbs. `?waterHeel` (3.3p) read the water's terms at the heel against the face. Here the trim asked for stays level and only the body's lean is told.

Order 6 (`claude/face-push`) puts it into the game as `?waterPicture=face`, off by default.

## 29. The lessons' lines: a slide across the lip, a Snap and a top turn (the owner's clips 48, 49 and 50)

What the surfers in the three clips do, what is missing and the test that closes each gap is in [movement-gaps.md](https://github.com/vice7770/surfing-game/blob/claude/ride-everything/docs/research/movement-gaps.md). Here are the rides behind its numbers: the straight, held wave, 16 s recordings of Big 1, 3 and 4 (14 waves, both sides, 28 starts), the
foam as it is in the game for `B0ta` and steady for the others. The line is section 27's.

| of 28 starts | today's game (`B0ta`) | the next balance (`R2p1f`) |
| --- | --- | --- |
| along the wave at the foot | 26 | 26 |
| up the face, the stick over 5 m ahead of the crest | 22 | 22 |
| the nose through straight in | 8 | 17 |
| 30° / 60° the other way | 5 / 5 | 14 / 12 |
| round again, 30° / 60° | 2 / 0 | 9 / 7 |
| up after 8 s, 30° / 60° | 6 / 6 | 13 / 12 |

**R1 at the top (`…c2.5n<m>k45[s<d>]`, `BACKROW`, three seas).** The stick goes over 5 or 3 m ahead of the crest, with R2 held; R1 pressed with it for 0, 0.25 or 0.5 s or until the nose points 45° down.

| from the moment the stick goes over | today's game, 18 rides | the next balance, 20 rides |
| --- | --- | --- |
| the nose round after 0.4 / 0.6 / 0.8 / 1.0 s, R2 alone | 13 / 23 / 30 / 27° | 11 / 18 / 22 / 25° |
| the same with R1 held | 16 / 18 / 21 / 25° | 10 / 13 / 27 / 44° |
| still up 4 s later: R2 alone, R1 0.25 s, 0.5 s, held | 3 / 5 / 4 / 3 | 13 / 12 / 6 / 3 |

The clip turns its nose 132° in 0.33 to 0.42 s. R1 asks for 85 % of the weight on the back foot. It is 47 to 49 % when R1 is pressed, 50 after 0.2 s, 56 after 0.3 and 59 to 61 after 0.4, and only 7 to 10 of the 18 to 20 rides ever reach 80. The lean passes upright after 0.34 to 0.65 s. The nose is 0 to 6° off the board's way through the water and the centre fin 6 to
9° off, where it lets go at 18. So in today's Snap the weight comes back too late and the tail never lets go: the board carves, slowly. Pressed inside a bottom turn (0.3 to 0.8 s after the stick, 32 matched pairs) R1 makes it turn less, 8 / 21 / 23° against 18 / 36 / 35° after 1 / 1.5 / 2 s.

**Straight up the face.** The surfers stand tall with the nose up the wave (145 to 180° from straight in) before they turn at the top. Section 27's line gets there along the wave, at 82 to 87°. With the bottom turn begun at the foot and 100 to 110° asked (72 rides, `R2p1f`) the nose passes 100° in 54, 120° in 50 and 140° in 38, and one second after 140° none is up. As
they pass 100° the body still leans 39° into the wave, the rail is at 40°, the board does 7.1 m/s, the stick is already the other way, and it spins on at 110 to 150° a second. So what is missing first is standing up out of the turn in time, not the turn at the top.

## 30. Compress let go and pressed again in a hard turn: the legs moved faster than the feet could bear

The owner's pump is L2 held and R2 pulsed. On clip 48's line (section 27's, `CLIP_L2`, `CLIP_PUMP`, `CLIP_GAP`; `pulsecount.py`; four recordings of the straight, held wave), R2 is let go for 0.3 s and pressed again, or let go and left off. Counted are the rides still up at the let-go, with it and without it, that are down
within 1.2 s of it:

| what the player does in the turn | at 1.2 s: today's legs | at 1.2 s: the rule | R2 left alone | at 2.0 s: today's legs | at 2.0 s: the rule | R2 left alone |
| --- | --- | --- | --- | --- | --- | --- |
| the next balance, Crouch held: Compress let go for 0.3 s and pressed again | 23 of 32 | 4 of 32 | 2 | 16 of 31 | 4 of 30 | 3 |
| the same with the cure of section 28 (`lgi`) | 23 of 32 | 4 of 32 | 3 | 15 of 30 | 5 of 30 | 3 |
| the next balance, standing tall in between | 29 of 32 | 6 of 32 | 2 | 16 of 31 | 5 of 30 | 3 |
| let go and left off, down to Crouch | 7 of 32 | 5 of 32 | 2 | 6 of 31 | 4 of 30 | 3 |
| let go and left off, up to standing tall | 7 of 32 | 6 of 32 | 2 | 5 of 31 | 4 of 30 | 3 |
| Compress pressed for the first time, from Crouch | 10 of 29 | 4 of 29 | 4 | 3 of 27 | 3 of 27 | 3 |
| Compress pressed for the first time, from standing tall | 14 of 33 | 6 of 33 | 6 | 6 of 28 | 3 of 28 | 2 |
| the balance in the game now (`B0ta`), Crouch held: let go for 0.3 s and pressed again | 7 of 32 | 4 of 32 | 3 | 5 of 31 | 4 of 31 | 3 |

So a hand on Compress in a hard turn costs 96 rides of 254 at 1.2 s and 49 of 240 at 2.0 s with today's legs, and 15 and 9 with the rule below.

**Why (the rows tick by tick, `pulserows.py`).** In such a turn the body leans 38°, the rail lies at 30°, the feet carry 1.25 body weights and press at 0.11 m of the 0.13 m they reach. The moment they hold is that load times that place, so when the load falls the place moves out.

- **Pressed again,** the legs fold at 0.6 g. The load falls to 0.5 to 0.6, the place is at the edge, the rail rolls flat (30 to 21°) and the body falls in about 0.2 s. The game has a hold for this (`CROUCH_HOLD`), but not while Compress is pressed.
- **Let go,** the legs come up in 0.25 s (to Crouch, with L2 held) or 0.55 s (to standing tall, at the pace the leg's spring can just catch the body at with nothing asked of the feet: `projectionCatch`, 0.57 m/s). The load goes to 1.5 to 1.7 and swings back to 0.8 to 0.9 about 0.3 s later, the leg's own swing, and the same thing
  happens, less often.
- **Pressed again after that,** the two add up. And a first press of Compress in the middle of a turn does what a second one does.

**The rule: the legs wait for the feet (`legpace.py`, a patch on the game's `prepareLeg`; `LEG_SPARE=0.15 LEG_DOWN=1 LEG_UP=0`).** The feet need `N · (1 − margin)` of load to stay off their edge, with `N` the load on them and `margin` how far the pressing place is from the edge (`rawMargin`), both of the substep before.

- **Folding,** the legs speed up by at most `(load / m) · (margin − 0.15) / (1 − 0.15)`, on top of today's limits.
- **Rising,** they go no faster than `2.5 m/s · (1 − need / load)`, and never faster than today. A rise that is already faster is braked by at most `max(1 m/s², (1 − need / load) · load / m)`.
- With nothing asked of the feet both are today's. The front pump, the dips, the carve's flex and Snap keep their own laws.

**The rest stays as it is.** On the owner's pump (24 rides on Big 4, 5 and 1) the crouches, their times, the board's way up and down and the speed are the same. So are the whole rides and the steering (`R2p1f` and `lgi`, Compress held, Big 4 and 10, 72 rides and 18 of them steering; Crouch, 72; the straight, held wave, 80 and 20): the counts of
last, off balance and out of speed are equal but for one steering ride more that lasts. The pulse still does its work: when R2 comes back the legs have come up from 0.30 to 0.22 m (to 0.21 without the rule on the rise), and 1.2 s after the let-go speed, rail and place on the face are those of a ride with R2 held.

**What it costs:** the way up takes longer in the hardest part of a turn: to Crouch 0.35 s after 0.25, to standing tall 0.72 s after 0.55. Riding straight it takes what it takes today. In the filmed bottom turns the legs stretch in 0.2 to 0.3 s, but late in the turn, as the board comes up the face.

**Tried on the way, and not enough:** 

- the press made softer by time (`SOFT`, over 0.15, 0.25 and 0.4 s: 15, 11 and 10 of 31 at 2.0 s, 18, 17 and 14 of 32 at 1.2 s); the second press spread over 0.4 to 1.5 s (`CLIP_RAMP`: 6 of 31);
- the fold's rule with only 5 % of the edge kept (8 and 12) or with half and a quarter of its allowance (3 to 5 and 9 to 10, with the rise as today);
- the fold's rule on the rise's end too: the legs then run on through Crouch to standing tall, though R2 is down again;
- a slower rise while the feet are near their edge, with today's fold (`LEG_RISE`: 16 and 23, nothing);
- the rise with 15 or 35 % of the edge kept, or at the caught pace times the share: one or two falls fewer, but 1.1 to 2.3 s to come up.

Codex read the rule (the consult log, 2026-12-16): the cause and the fold are right; a rise that is too slow would save the rider by taking away the pump, which is why the pump, the pulse's fold and the speed after it are counted above; and the paths left out are its list.

## 31. Standing up out of the bottom turn: the lean comes back first, the legs after (step G1 of the back-foot action)

The owner's order of 2026-12-17: the first step of the back-foot action is the surfer standing up tall out of the bottom turn with the nose up the wave (`docs/research/movement-gaps.md`, G1, on `claude/ride-everything`). It is a switch on top of the next balance, and the owner's game doesn't change by it.

**The rides.** `hisway:surf0.2-<deg>-1.5[LR]c1.5n4-60-20` with `LIP_HOLD=0`: full stick and Compress from 0.2 s after the stand, both let go (`CLIP_REST=0.01`), and the turn back ordered when the crest is 4 m behind. The drive lets go 0.4 s of its turn early: with 60, 70, 80 and 90 the nose is then 46, 53, 62 and 70° round. Four recordings of
the straight, held wave, 28 starts a size, 25 or 26 of them still up when the stick is let go, and the foam held steady. `standup.py`, `standcount.py` and `standnose.py` read them.

**Upright (10° of lean or less) after the let-go, of 28 starts, and the median time it takes:**

| | nose 46° round | 53° | 62° | 70° | all |
| --- | --- | --- | --- | --- | --- |
| the game now (`B0ta`, today's legs) | 10, 1.04 s | 3, 0.72 s | 5, 0.82 s | 4, 0.78 s | 22 of 112 |
| the next balance and section 30's legs (`R2p1f`) | 15, 1.02 s | 10, 1.27 s | 5, 1.33 s | 0 | 30 |
| the same with Compress kept held | 23, 0.77 s | 20, 0.83 s | 12, 1.02 s | 2, 0.98 s | 57 |
| **coming up: the lean first, the legs after (`upr`)** | **25, 0.40 s** | **23, 0.40 s** | **20, 0.47 s** | **15, 0.63 s** | **83** |

**The same rides at fixed times after the let-go, medians (the next balance → `upr`):**

| nose at the let-go | lean after 0.3 s | after 0.5 s | after 0.8 s | nose after 0.5 s | still up after 0.8 s, of 25 | after 1.1 s |
| --- | --- | --- | --- | --- | --- | --- |
| 46° | 40 → 20° | 34 → 5° | 17 → 3° | 70 → 60° | 25 → 25 | 25 → 25 |
| 53° | 41 → 22° | 35 → 6° | 22 → 4° | 82 → 71° | 24 → 25 | 23 → 23 |
| 62° | 40 → 22° | 37 → 9° | 35 → 10° | 95 → 86° | 21 → 25 | 10 → 18 |
| 70° | 41 → 27° | 42 → 17° | 48 → 13° | 110 → 105° | 8 → 23 | 3 → 19 |

In Crouch it is the same (two recordings, 14 starts a size): after 0.5 s 32 → 6, 33 → 8 and 36 → 12° of lean at 46, 53 and 62°. After a short turn (27° round at the let-go) 26 of 28 are upright after 0.37 s. In clip 48 the owner's surfer takes about 0.4 s up the face.

**Why the surfer didn't come up (`LEANROW`, the game's own books of the lean; `leanbook.py`).**

- The tail never lets go: the centre fin meets the water at 3 to 10° throughout, and the board's own way turns with its nose.
- In the steady turn the body leans 40°. Gravity turns it further down with 250 N·m about the feet, the ankles hold 80 to 95 of it, and the feet's own movement inward under the body the rest. With stick and Compress let go together the legs come up first. The body over the feet goes from 0.55 to 0.85 m long while it still leans 40°, so
  gravity's moment grows to 300 to 370 N·m, and the same push of ankles, hips or feet now turns a body with 2.2 times the moment of inertia. The feet's movement takes 270 to 330 N·m. That only just matches gravity, and the lean stays.
- The way back was slow on top of that. The lean asked comes back at 1.4 rad/s, and since `out: 'own'` (section 8) the plan leaves a turn by the balance's own careful costs.

**What "coming up" is.** It begins when a stance is let go, by 5 cm of fold or more, with the stick free (`|steer| ≤ 0.05`) while the body leans more than 20° (`COME_FROM=20`). It ends when the stick steers or a stance is pressed again.

1. **The legs stay as they are** until the lean is back to 12°, and only then rise, at section 30's pace (`comeup.py`, `COME_UP=12`). It is the stance itself that is kept, as deep as the legs are folded. A rule on the legs' rise alone (`LEG_WAIT`) leaves the hips with the standing stance's room while the body is still folded, and did worse in the two
   latest climbs (lean after 0.3 s 33 and 36° against 28 and 32°).
2. **The lean asked comes back four times as fast** (`COME_PACE=4`).
3. **The plan keeps its quick costs on the way up** (`plan.out: 'free'` in `curved.ts`, with `let: true` in `policy.ts`). A stick thrown to the other side keeps the balance's own: the quick ones were what threw the surfer there ([SEARCH.md](../SEARCH.md), section 21).

**The two thumbs don't have to let go together.** With Compress let go 0.15 s before the stick or 0.15 s after it, 14 starts a size (seas 4 and 1), still up after 1.1 s at 53 / 62 / 70°: together 13 / 10 / 11, early 13 / 12 / 8, late 13 / 13 / 9. Without the first rule, and Compress 0.15 s early, the latest climbs keep 3 of 14.

**The player may change their mind** (`CLIP_MIND`, seas 4 and 1, 14 starts a size, let go with the nose 46 or 62° round; still up 0.8 / 1.2 / 2 s after the let-go, the next balance → `upr`):

| after the let-go | nose 46° round | 62° round |
| --- | --- | --- |
| the stick full to the same side again after 0.1 s, and held | 14, 10, 0 → 14, 12, 0 | 11, 1, 0 → 12, 1, 0 |
| the same after 0.3 s | 14, 10, 0 → 14, 14, 1 | 13, 1, 0 → 13, 3, 1 |
| Compress pressed again after 0.1 s | 14, 14, 13 → 14, 14, 13 | 13, 9, 5 → 14, 12, 9 |
| the stick thrown to the other side after 0.1 s | 14, 14, 14 → 14, 14, 13 | 13, 6, 2 → 14, 14, 11 |
| the same after 0.3 s | 14, 14, 14 → 14, 14, 13 | 13, 6, 2 → 14, 13, 7 |

No case is worse by more than a ride. The last two are the turn at the top: a second after the let-go the surfer leans 10 to 21° to the new side, where the next balance still leans 2 to 24° into the wave.

**Why only when the stance is let go too.** The quick way up on every let-go of the stick (arm `upf`) was ridden through all the ordinary rides. They last a little longer (Compress on six Big sets 260 pairs, +0.09 s, 22 later and 11 sooner by half a second, 63 up after 8 s both times; the straight, held wave 120, +0.05 s, 46 → 46; Crouch 72, +0.13 s;
standing tall 48, +0.09 s; small seas 120, +0.29 s; balance falls in the turns and climbs in Compress 31 → 22 of 288). But every turn then ends sooner. One second after the let-go a turn of 1 s has come 25° round instead of 35°, and one of 2 s 68° instead of 84° (`runon.py`). Turning is what the owner asks for, so with Compress held the ride is the next
balance's, row by row, and letting both go is the player's way of saying "stand up".

**With the stance held nothing changes.** 138 rides with the rule in the rider and Compress held, or pumped with the stick in the middle (T1, T2, C and U on Big 4 and 10, the pump on Big 4, 5 and 1), are the next balance's in every row of every field. A first form of the rule began whenever the legs were folded deeper than asked. It switched itself on in 49 of 88 such rides,
because a bump folds the legs a little too, and it isn't used.

**What it costs: the surfer almost nothing** (corrected on 2026-12-17). Half a second after the let-go the *board* is 0.9 to 1.5 m/s slower, and this paragraph used to give that as the price, with the rail digging in as its cause. Both were wrong. The surfer track logged the surfer's own speed beside the board's on 56 starts of Big 1 and 4 (`face`, `claude/recorded-sea` SEARCH.md section 52), and I read the raw rows again:
at half a second the board does 7.1 m/s instead of 8.3, the surfer 7.4 instead of 7.6. On the same start the surfer is 0.15 m/s slower then (0.66 at the worst), level at 0.6 s and 0.9 m/s faster after a second. In a lean the board runs on the outside of the turn, ahead of the surfer, and it loses that lead as the lean comes back. The water takes no more from the two together than without the quick way up. From 0.3 s on the nose stays where it is (20° further in the latest climb), where the next balance's runs on by 30 to 45°.

**How far up the wave the nose can point.** Nearly upright (15° or less for a tenth of a second, at 4.5 m/s or more, 1.5 m or more ahead of the crest, within 1.2 s of the let-go), the best size of each: nose past 80° in 6 of 26 (now), 15 of 25 (next) and 21 of 25 (`upr`); past 100° in 4, 6 and 7; past 110° in 3, 4 and 3. So the surfer is now reliably up
with the nose along the wave or a little above it, and no more often than before with the nose well up it.

The wave sets that limit. A point that loses speed as the board does and can only change its lean so fast (`pointrider.py`) comes back with this wave (2.2 m, 19 to 20° at its steepest, the crest at 7 m/s) after a course of at most 118° from straight in if the lean changes by 60° a second, 128° at 100, 138° at 160 and 145° at 250, with the bottom turn begun 13 to
14 m ahead of the crest. The lessons' 145 to 180° are on faces of about 45°, and there the press throws the board round. The gap's first test (nose past 140° within 5 m of the crest, and still up two seconds later) asked for more than standing up can give on this wave. So it is split: standing up belongs here, the rest of the turn to the press.

**Tried on the way, and not the cause** (the same starts):

- **the rail's bite** (`RAIL_BITE`: past 48° of rail on the water the feet can't dig it further): off altogether 4 → 6, 1 → 3 and 0 → 0 of 8 upright; at 60° only while coming up 5 → 9, 3 → 5 and 0 → 0 of 14, and nothing on top of the quick way up. The steep rail is mostly what a fall looks like;
- **the ankle's range** (`?ankleRange=wide`, 14 → 28.6°): 9 / 5 / 3 / 0 → 10 / 7 / 3 / 0 of 14, and 13 / 9 / 3 / 2 → 13 / 9 / 4 / 1 on top of the quick way up, so the ruling of 2026-12-11 (the ankle tests end) needs no reopening;
- **the turn back ordered earlier** (the crest 6 or 8 m behind): the crest is there before the bottom turn is done;
- **the quick costs only once the lean asked is back at nothing** (`out: 'stand'`): 8 to 10° more lean after 0.3 s;
- **the legs rising from 20° of lean** instead of 12: as good in the three earlier climbs, 12 of 19 against 16 still up after 1.1 s in the latest;
- **the push of the face known as well** (section 28's `face`): the same.

## 32. The press of the back foot: a turn begins a third of a second sooner, and it isn't a Snap (steps G2 to G5 of the back-foot action)

The second step of the action the owner settled on 2026-12-17 (`docs/research/movement-gaps.md` on `claude/ride-everything`): the player presses X, R5 or Q, the weight goes back and stays there while the button is held, a second at most, and the back leg pushes the board round. These are test rides. Nothing here is in the owner's game.

**How it is ridden.** `press.ts` copies a ride at its order to turn back, once for every press (`PRESS=<file.json>`, sea-probe.ts, note 24), so every press starts from the same body, board and water. The surfer is the next balance with order 6's legs and face (arm `Pf`, `claude/face-push` c951ecc11), in the game's own classes, and with section 31's way up.
`comeplan.py`, `presshook.py`, `pressbody.py` and `pressplace.py` give those classes what a press needs. 64 ordinary rides are the same in every digit with them and without. The starts are section 31's climbs (sizes 60, 70 and 80) with the order to turn back half a second after the let-go, a median 7 to 8 m ahead of the crest on Big, and a reserve of 0.25 or more at the order.
Pressed or not, the stick is full over until the nose is 40° off straight in.

**The press as a rule** (`foot` in `press.ts`; `press-turn.json` and `press-straight.json` are the presses of the tables):

1. **Where the weight goes.** 0.15 m back, wherever the stick is, in one smooth move of 0.35 s. (Until 2026-12-17, 07:16 UTC, it was 0.30 m with the stick in the middle; the tables of the presses in a turn are the same in every row either way.) A right stick held back adds nothing to that: the weight goes to the press's own place and no further (below).
2. **When it starts.** Once the surfer leans 2° to the stick's side, or, with the stick in the middle, less than 12°. A press given too early waits. One let go before it could start still makes the move, if it can within 0.4 s of the press.
3. **Less in a deep lean.** The whole way if the surfer leans 10° or less when it starts, none of it from 40°.
4. **How it comes home.** On the let-go, or after a second: in 0.42 s in a turn and 0.6 s from a straight press. A move begun is finished first.
5. **What the balance is told, and may do, while it is on.** It is told half of the way the body has gone. The plan's quick prices on the board's turning, its slide, the twist and the trunk's turning are 0.06 of theirs, and the plan then winds the trunk up (100 N·m against the turn for a tenth of a second) and lets it go by itself. The lean asked follows the stick three times as fast, and in Compress it goes to 32° at most (in Crouch and above to the stance's own, in between in proportion: 36° at 0.82 of the way down). *Section 34 takes the freed prices and the 32° out again: in a first turn they throw the surfer.*
6. **The way out.** With the stick let go while the press is on, or within a second after, the surfer comes up the quick way of section 31, with R2 held too.

**What it does**, held 0.4 s, the same starts with the stick alone and with the press (`presspairs.py`):

| | starts | up 2 s after the order | of those lost, won | nose round after 0.6 s | after 1 s | after 1.5 s | the surfer's own way after 1 s |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **eight recordings it had never seen** (Big 2, 6, 8, 10, Medium 1, 3, Practice 1, 2; today's wave) | | | | | | | |
| Compress | 204 | 134 → 131 | 10, 7 | 1 → 12° | 19 → 28° | 43 → 38° | 19 → 24° |
| Crouch | 204 | 121 → 122 | 5, 6 | −1 → 11° | 17 → 34° | 34 → 34° | 16 → 24° |
| standing tall | 204 | 118 → 121 | 5, 8 | −5 → 7° | 11 → 23° | 41 → 37° | 15 → 20° |
| **the straight, held wave, where it was tuned** | | | | | | | |
| Compress | 73 | 61 → 59 | 3, 1 | 1 → 12° | 21 → 28° | 49 → 38° | 19 → 23° |
| Crouch | 73 | 57 → 59 | 0, 2 | −1 → 11° | 15 → 31° | 39 → 36° | 16 → 23° |
| standing tall | 73 | 54 → 53 | 1, 0 | −6 → 7° | 10 → 21° | 44 → 42° | 15 → 20° |

545 of 831 rides are up with the stick alone and 545 with the press (24 lost, 24 won). From the same start the nose is 20° round a median 0.3 s sooner. After a second and a half the nose is no further round than with the stick alone: the press begins the turn sooner and takes it no further.

**How long it may be held.** Up after 2 s, the straight wave, stick alone / held 0.4 / 0.6 / 0.8 / 1 s: Compress 61 / 59 / 58 / 55 / 45, Crouch 57 / 59 / 58 / 50 / 44, standing tall 54 / 53 / 46 / 36 / 26 of 73. So half a second is safe, and a whole second throws a quarter to a half of the rides. The owner's answer covers that: the game puts no stop on it, and held too long it can end in a fall.

**In the middle of a turn** (pressed 0.3 or 0.6 s after the stick): Compress 58 and 60 of 73, Crouch 53 and 53, where the stick alone keeps 61 and 57. Without the weight, the same press costs nothing (61 and 61, 58 and 56). With neither rule 3 nor the 32°, Compress at 0.6 s keeps 28. At 35° Compress loses 3 to 4 more of 73 than at 32, and with 32° asked at once, not followed up to, a press in the middle of a turn keeps 53.

**A straight press: 0.15 m is nearly safe, 0.30 m isn't** (corrected on 2026-12-17, 07:16 UTC). I had ridden it only with the nose 10 to 30° round (62 starts, the order 0.6 s after the let-go). There 0.30 m loses nobody in any stance, held 0.4 or 1 s, and takes 0.1 to 0.3 m/s off the surfer, so I called it safe and said it doesn't brake. Both were wrong for a board that points along the wave.
The surfer track rode the same presses after the climbs of 60 to 80° (the stick let go, the quick way up, then the press; Big 1 and 4 of the straight wave, Big 6 of today's; 77 starts), and I counted its rows again. Up two seconds later, Compress / Crouch / standing tall:

| the nose at the press | starts | nothing pressed | 0.30 m, 0.4 s | 0.30 m, 1 s | 0.15 m, 0.4 s | 0.15 m, 1 s |
| --- | --- | --- | --- | --- | --- | --- |
| under 60° | 14 | 14 / 14 / 14 | 14 / 14 / 14 | 11 / 11 / 12 | 14 / 14 / 14 | 14 / 14 / 14 |
| 60 to 75° | 30 | 24 / 24 / 21 | 21 / 19 / 18 | 14 / 14 / 11 | 23 / 24 / 22 | 22 / 23 / 18 |
| 75 to 90° | 26 | 17 / 18 / 11 | 9 / 6 / 2 | 8 / 6 / 5 | 16 / 15 / 10 | 15 / 15 / 7 |
| over 90° | 7 | 3 / 2 / 0 | 1 / 0 / 0 | 0 / 0 / 0 | 1 / 1 / 0 | 1 / 1 / 0 |

With the weight 0.30 m back the board rolls into the wave and the surfer goes with it (in the rides lost in Compress and Crouch the roll is 13 to 15° after 0.7 s, where it is 4 to 9° with nothing pressed). Telling the balance the whole way, or giving the plan its own prices back, doesn't change that. So the weight goes 0.15 m back in a straight press too.
**The brake is there, further back.** On the same starts, held a second, the surfer's own speed two seconds after the press is 0.9 to 1.5 m/s lower with 0.30 m and 0.2 to 0.4 m/s with 0.15 m. With 0.30 m the board also reads up to 1.7 m/s faster through the water while the weight goes back and as much slower while it comes home: that is the body moving along the board.
Further back still nobody stands: 35 starts with the nose nearly straight in, 27 up with nothing pressed, 23 with 0.35 m, 14 with 0.40 and 3 with 0.45 standing tall (27, 26, 25 and 20 in Compress). With the weight home in 0.42 s from a straight press of 0.4 s, 10 more fell in Crouch: the nose is on its way down then, and the feet carry 0.38 of the surfer's weight.

**With the right stick held back or forward** (`press-trim.json`, `press-trim-straight.json`, `presstrim.py`; added 2026-12-17, 06:31 UTC). The right stick moves the weight by up to 0.063 m, so a press on top of a stick held full back takes it to 0.21 m in a turn and 0.36 m straight. That costs rides: up to 6 of 73 more than the press alone in a turn, up to 5 of 62 straight. If the press stops at its own place instead, it costs no more than the press by itself. The straight wave, the stick held from the order on, up after 2 s:

| | nothing pressed | pressed | right stick back, nothing pressed | pressed on top of it | pressed, stopping at its own place |
| --- | --- | --- | --- | --- | --- |
| **in a turn, 73 starts, held 0.4 / 0.6 s** | | | | | |
| Compress | 61 | 59 / 58 | 60 | 59 / 56 | 63 / 62 |
| Crouch | 57 | 59 / 58 | 56 | 56 / 55 | 59 / 57 |
| standing tall | 54 | 53 / 46 | 50 | 49 / 40 | 54 / 47 |
| **straight, with 0.30 m as it was then, 62 starts, held 0.4 / 1 s** | | | | | |
| Compress | 53 | 52 / 52 | 53 | 51 / 51 | 53 / 53 |
| Crouch | 53 | 53 / 53 | 53 | 51 / 51 | 53 / 53 |
| standing tall | 53 | 52 / 51 | 53 | 48 / 46 | 53 / 53 |

The nose comes as far round with the stop as with the press alone (27, 29 and 21° after a second; 28, 31 and 21). A limit of 0.30 m for the two together would not do: in a turn they only reach 0.21 m. Held forward, the stick takes its own 0.063 m off the press, and that costs nothing (62, 60 and 57 of 73 in a turn, 53 of 62 straight).
The straight presses here come 0.5 s after the let-go and those above at 0.6 s, so they aren't the same starts: a press by itself loses 0 to 2 of 62 here and none there.

**What does the work.** Mostly the trunk and the sooner lean, not the weight. Nose after a second with the stick alone / pressed without moving the weight / with it: Crouch 15 / 24 / 31°, standing tall 10 / 19 / 21°. The surfer's own way: 16 / 21 / 23 and 15 / 20 / 20°.

**The back leg's own push adds nothing here.** The owner's list asks for it in the same step. The legs stretched for 0.35 s in the press, from 0.25, 0.35 or 0.45 s after the stick, and folded again (`legs` in `press.ts`, `press-legs.json`): the surfer's own way comes 19 to 24° round after a second, as without the stretch (23 and 24°), and in Compress 46 to 53 of 73 stay up instead of 58 (in Crouch 52 to 58, instead of 58).
A push of each leg by itself isn't in the body's model. It has one leg force, shared between the feet by where the surfer presses.

**Why it isn't a Snap or the lessons' top turn.**

- **The surfer's own way turns only as fast as the lean allows**: gravity times the lean's tangent, over the speed. That is 59° a second at 35° of lean and 6.7 m/s, and the body needs 0.3 to 0.5 s to cross over first. In clips 48 to 50 it comes 60 to 75° round in the 0.33 to 0.42 s of a Snap (the nose 132°), and a top turn brings the nose about 145° round in a second.
  Those faces are about 45° steep. This wave is 2.2 m high and 19 to 20° at its steepest, and the surfer does 7.3 m/s at the order.
- **More weight back, or more lean, throws the surfer.** On the straight wave in Compress 0.21 m keeps 38 of 73, and 0.15 m without the 32° keeps 50, where the stick alone keeps 61. In the rides lost, the lean runs past 42 to 45° in a tight carve (the way turns 80° a second, so it *is* a top turn's path) and doesn't come back once the stick is let go (`presswhy.py`).
- **A thrown trunk isn't one either.** 100 N·m against the turn for a quarter to a third of a second and then 100 N·m into it, in the balance's place: the nose comes 37 to 65° round by 0.6 to 0.8 s and is back at 25 to 30° at 1 s. The centre fin stays under 18°, so the tail never lets go, and 16 to 26 of 26 fall.
- **At the lip there is no time left.** With the order 3.4 m ahead of the crest an ordinary turn back falls in 14 of 24, at 2.4 m in 14 of 18. The surfer still leans 10 to 20° into the climb there.

So the Snap (G5) and the top turn (G4) need a steeper face, such as the steep part beside the foam, and the tail let go (G6). They don't need a harder press.

**Why the weight back threw the surfer at first.** The balance has one number for where the surfer's push works on the board, the middle of the feet (`feetStation`). With the weight further back that is wrong, and the lean ran on from 33 to 50 or 60° once the body's middle was under 0.45 m from the tail. Told the whole way, the balance holds the surfer but stops the turn, and more fall at its end. Told half, 18 of 26 stay up for 2 s, against 14 told nothing and 12 told all.
Codex was asked (17 December; the answer is in the consult log). It reads the half as two errors that cancel. The water's numbers were measured with the surfer in the middle, and the picture has no term for the sideways push of a body moving along a turning board, up to 4 m/s² in such a move. So 0.5 belongs to this bench. It isn't a number of the surfer's.

**Tried, and left:** the hips' full throw (200 N·m: the nose goes 24 to 29° up, 0 of 25 up after 2 s); the pressing place alone (0.5 s for half the way, held back by the ankle's damping); the weight back before the surfer has crossed over (0 of 32 up with the order 0.2 s after the let-go); an extra wind-up by hand (nothing on top of what the plan does by itself);
searches over 45, 22 and 17 loose numbers (they settle on this same press with more lean and more weight, which falls too often on other starts); and the press's two freedoms on every ordinary turn (`presseager.py`). On 80 rides the cheaper prices are even (18 → 21 last, 39 → 41° after a 1 s stick). With the lean asked three times as fast as well, 7 fall within 2 s of the stand instead of none. So that belongs to the press alone.

**The gaps' tests.** G2: the weight gets there in 0.3 to 0.5 s and home in 0.4 to 0.6, not in 0.2 (0.25 m in a quarter of a second left 9 of 26 up, in 0.4 s 19). The legs' depth is unchanged, and with the stick in the middle the board doesn't turn. G3: with 0.30 m the surfer is slowed, without a spin, but held a second it throws half of those whose board points along the wave; the press as it is now (0.15 m) hardly slows. G4 and G5: not met.

**Not checked:** a person's timing (the drive presses at set moments), the steep part of the wave, the pump with a press in it, the stability report, and the frame rate.

## 33. The nose kept low: a whole second of the press is safe (an addition to section 32's rule)

Section 32's press may be held for about half a second; a whole second throws a quarter to a half of the surfers who would have stayed up. The owner's answer lets the button be held for a second. This section says why the weight far back throws the surfer, and gives one more line for the rule that mends it. These are test rides. Nothing here is in the owner's game.

*Safe only in a later turn: section 34 has the first turn, where this rule still throws the surfer, and the rule that doesn't.*

**Why it throws.** Straight presses of a whole second with the weight 0.30 m back, Compress, Big 1 and 4 of the straight wave, 42 starts (`rollcourse.py`). Nine rides are lost that stay up with nothing pressed, 20 are kept. Medians:

| seconds after the press | 0.4 | 0.6 | 0.8 | 1.0 | 1.2 | 1.3 |
| --- | --- | --- | --- | --- | --- | --- |
| lost: the nose above level | 6° | 19° | 20° | 20° | 20° | 18° |
| kept: the same | 6° | 16° | 12° | 6° | 5° | 5° |
| lost: the surfer's lean (+ into the wave) | 0° | −3° | −4° | 2° | 18° | 29° |
| kept: the same | −1° | −5° | −8° | −6° | −2° | −1° |

The nose comes up and stays up, the board rides on its tail, and the lean runs away into the wave. On its tail the board also answers a lean the other way round. The ride's own answer over one step (`linear.ts`, `PRESS_SEEN` with `seen.ts`), yaw acceleration for a radian, Compress, beside the balance's picture of it:

| the weight | by the lean: ride / picture | by the roll: ride / picture |
| --- | --- | --- |
| in the middle | −22 / 0.4 1/s² | +59 / 10.5 |
| 0.15 m back | +35 / 4.4 | +4 / 12.8 |
| 0.30 m back | +91 / 7.4 | −34 / 16 |

With the weight back a lean turns the nose toward the lean, as the leg then pushes sideways behind the board's middle. Start by start (86 to 101 pairs) the change is about +430 (lean) and −420 (roll) for a metre in Compress, +330 and −325 standing tall, and the quartiles are all on one side. A tenth of a second ahead the picture is two to four times further off than with the weight in the middle (roll rate 30 instead of 15 °/s, lean rate 24 for 8, yaw rate 24 for 6).

**Telling the balance so doesn't mend it** (`placeturn.py`, `foot.turn`). Up two seconds later, of 42: nothing pressed 29 in Compress and 26 standing tall; 0.30 m back 20 and 18; with every changed row told 4 and 12, with the turn's rows alone 20 and 16. The balance then leans and turns to use what it has been told, and the feet have no room for it.

**What mends it is what a surfer does: the weight goes back only as far as the nose stays low.** In `press.ts` (`foot.nose`, `foot.home`):

1. **The nose's height** is the board's pitch above the water's slope along it, at the board's centre of mass, in degrees; its rate is smoothed (0.3 of the new one each step, from nothing when the button goes down). It is read 0.15 s ahead: `seen = up + 0.15 × rate`.
2. **How far back**: the press's place times `(8 − seen) / 6`, between none and all. So the whole way with the nose at 2° or less, none from 8° on.
3. **The place** is 0.15 m, wherever the stick is (`far` and `free` 0.15).
4. **The travel** is a spring without a swing, 9 rad/s, to that place: `a = 81 × (place − x) − 18 × v`. It replaces the timed moves there and home.
5. **With the stick let go in a turn** the weight comes home until the surfer leans less than 12°, and goes back again if the button is still held.
6. **No press does anything in the first 0.8 s after the stand**, while the surfer is still getting up. A button still down starts it then. (Not in `press.ts`, whose copies begin later than that.)

The rest of section 32's rule stays: when it starts, less in a deep lean, a move begun lasts 0.35 s, a right stick held back adds nothing, what the balance is told, the way out.

**In a turn.** The order half a second after the let-go, as in section 32. Up two seconds later; `32` is section 32's rule:

| starts | stance | | nothing pressed | `32`, 0.4 s | `32`, 1 s | this rule, 0.4 s | this rule, 1 s (lost, won) | nose round after 1 s: nothing / `32` 0.4 s / this rule 1 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| straight, held wave, Big 1, 3, 4, 5 | Compress | 73 | 61 | 59 | 45 | 62 | 62 (0, 1) | 21 / 28 / 26° |
| | Crouch | 73 | 57 | 59 | 44 | 59 | 58 (1, 2) | 15 / 31 / 27° |
| | standing tall | 73 | 54 | 53 | 26 | 57 | 54 (2, 2) | 10 / 21 / 21° |
| curved Big 2, 6, 8, 10, never seen | Compress | 105 | 88 | 87 | 80 | 86 | 88 (0, 0) | 22 / 27 / 26° |
| | Crouch | 105 | 82 | 83 | 69 | 85 | 83 (2, 3) | 19 / 32 / 29° |
| | standing tall | 105 | 81 | 81 | 46 | 81 | 78 (4, 1) | 13 / 23 / 22° |
| Medium 1, 3, never seen | Compress | 53 | 24 | 23 | 13 | 26 | 25 (0, 1) | 9 / 26 / 21° |
| | Crouch | 53 | 21 | 20 | 9 | 22 | 21 (1, 1) | 3 / 29 / 19° |
| | standing tall | 53 | 18 | 21 | 14 | 20 | 18 (2, 2) | 2 / 14 / 11° |
| Practice 1, 2, never seen | Compress | 46 | 22 | 21 | 19 | 21 | 25 (2, 5) | 20 / 28 / 22° |
| | Crouch | 46 | 18 | 19 | 10 | 18 | 18 (1, 1) | 20 / 40 / 37° |
| | standing tall | 46 | 19 | 19 | 12 | 22 | 20 (3, 4) | 11 / 29 / 27° |
| **all** | | **831** | **545** | **545** | **387** | **559** | **550 (18, 23)** | |

Start by start, where both are still up after the second, the nose is a median 8° further round in Compress, 14° in Crouch and 12° standing tall than with nothing pressed, and 20° round 0.20 to 0.25 s sooner (section 32's rule 0.3 s).

**Pressed when the turn is already under way**, or with the right stick held full back, for a whole second; up two seconds after the order, of 73 on the straight wave:

| | nothing pressed | pressed 0.3 s into the turn: `32` / this rule | 0.6 s: `32` / this rule | the right stick back: alone / and `32` / and this rule |
| --- | --- | --- | --- | --- |
| Compress | 61 | 49 / 61 | 57 / 60 | 60 / 53 / 61 |
| Crouch | 57 | 40 / 55 | 45 / 56 | 56 / 50 / 58 |
| standing tall | 54 | 15 / 47 | 31 / 49 | 50 / 28 / 44 |

Standing tall it still costs something there: 5 to 7 of 54 when the turn is under way, and 6 more than the right stick alone does. It is the way out of the turn that throws them, 1.4 to 2 s after the order, not the press.

**It is the nose, not the spring.** With the spring alone, a whole second: 47 / 47 / 24 of 73 on the straight wave (section 32's rule 45 / 44 / 26), 83 / 71 / 39 of 105 on the curved Big recordings (80 / 69 / 46).
**The range.** 2 to 8° loses nobody in a whole second on Big 1 and 4 (43 starts). 4 to 12° loses 1 in Compress and 5 standing tall for 2° more turn, and 0.30 m in a turn with 0 to 8° loses 1, 2 and 3 for 1 to 3° more.
**The weight's way home with the stick let go** (line 5) is for standing tall: pressed 0.3 or 0.6 s into a turn and held a second, 41 and 43 stay up without it. In Compress and Crouch it changes nothing.

**Pressed just before the stick goes over**, held a second, the same starts; up two seconds after the stick:

| | 0.2 s before: without the press / with it | 0.4 s before |
| --- | --- | --- |
| Compress | 51 / 54 | 46 / 45 |
| Crouch | 53 / 52 | 50 / 41 |
| standing tall | 48 / 49 | 41 / 38 |

With the weight 0.30 m back while the stick is free, as this section first had it, a press 0.2 s before the stick threw 21 of 54 surfers in their first turn. The weight was that far back when the quick lean and the freer plan began. With 0.15 m, with the lean at its own pace or with the plan as it was, none of them fell. Hence line 3.

**Straight on**, 72 starts, the stick free, held a second: how many are up two seconds after the press, and the surfer's own speed then against the same start with nothing pressed:

| | Compress | Crouch | standing tall |
| --- | --- | --- | --- |
| nothing pressed, up | 49 | 52 | 44 |
| section 32's rule, 0.15 m | 47, −0.30 m/s | 48, −0.29 m/s | 42, −0.24 m/s |
| **this rule** | **51, −0.13** | **49, −0.09** | **43, −0.04** |
| the nose rule with 0.30 m | 48, −0.31 | 49, −0.29 | 43, −0.12 |

So a straight press is safe and hardly brakes. More brake needs the weight further back or a higher nose, and both cost rides: 0.30 m with 4 to 12° 47 / 46 / 43 up and 0.3 to 0.4 m/s off, with 6 to 14° 44 / 46 / 40 and about 0.5. The stall stays a step of its own.

**At the moments where the built press threw the surfer.** The surfer track found two: in each pulse of the owner's pump, and right after the stand. With this rule written into a copy of the built press (`claude/back-foot` b882689b), Big 4 and 1, down by 3 s:

| | rides | nothing pressed | as built | this rule |
| --- | --- | --- | --- | --- |
| in each pulse of the pump (L2 held, R2 pulsed) | 36 | 8 | 36 | 8 |
| 0.1 to 0.6 s after the stand | 108 | 24 | 41 | 24 |
| 0.4 to 0.9 s, 0.7 to 1.2 s, 0.8 to 1.3 s, 0.3 to 1.3 s | 108 each | 24 | | 24 each |
| five times a second, all ride long | 108 | 24 | 44 | 24 |

Without line 6 a press 0.4 to 0.9 s after the stand still threw 12 of the 108, and one at 0.1 to 0.6 s 5.

**What it takes away.** The weight is less far back: in a turn 53 to 59 % of it is on the back foot after 0.6 s in Compress and Crouch, where section 32's rule has 67 to 71 and nothing pressed 45 to 48. The nose is up to 4° less far round after a second on Big than with section 32's rule, and 3 to 10° less on Medium and Practice.
It is no Snap, no slide and no stall either. Those need the nose up and the board on its tail, which is where this balance loses the surfer.

The files: `press-nose-turn.json`, `press-nose-straight.json`, `press-nose-unseen.json` (the presses), `nosetable.py`, `presstable.py` and `straighttable.py` (the tables), `rollcourse.py`, `seen.ts`, `seenread.py`, `pictkept.py`, `placeturn.py`. The last two patch the bench for the measuring only; the rule is ridden without them.

## 34. Pressed in the first turn: what threw the surfer, and the rule without it (sections 32 and 33 corrected)

Sections 32 and 33 rode the press in a turn back, with the surfer already in a lean. The surfer track rode the built press (`claude/back-foot` 4b026c8c5) with the stick, one second after the stand. Two seconds later 32 of 50 surfers are down in Crouch and 27 of 52 standing tall, against 9 and 10 with nothing pressed. Compress has 16 of 100 either way. So section 33's "a whole second is safe" holds for a later turn only. These are test rides. Nothing here is in the owner's game.

**Which part did it.** The same starts (the straight, held wave, Big 1, 3, 4 and 5, and Big 1 and 4 as recorded; the stick 1 s after the stand), one part changed at a time; down two seconds after the stick, Crouch / standing tall / Compress of 50 / 52 / 100:

| | held 0.4 s | held 1 s | pressed 0.2 s before the stick |
| --- | --- | --- | --- |
| nothing pressed | 9 / 10 / 16 | | |
| as built | 32 / 27 / 16 | | |
| the plan's prices at 0.2 of theirs in place of 0.06 | 22 / 19 / 16 | | |
| at 0.5 | 21 / 12 / 16 | | |
| the plan's own prices | 12 / 12 / 16 | 14 / 15 / 16 | 30 / 20 / 16 |
| the plan's own prices, and the weight stays in the middle | 9 / 11 / 16 | | |
| **the rule below** | **9 / 11 / 16** | **9 / 11 / 16** | 10 / 11 / 16 |

1. **The freed prices on the board's turning.** With the board's yaw, its slide and the twist nearly free, the plan first swings the board about 10° the other way (3° without a press), and the body goes past the lean the plan has asked for.
2. **The weight back at speed.** A first turn is made at 8 to 11 m/s. With the weight 0.15 m back the nose comes round faster than the lean can hold; the load goes from 0.77 to 2.1 times the surfer's weight and the body is thrown to the outside. In the later turns of sections 32 and 33 the boards did a median 6.7 m/s, and none was over 9.

**The rule.** Section 33's, with three changes:
- The plan keeps its own prices (`loose: 1` in `press.ts`).
- The weight goes back only as far as the nose and the speed allow: section 33's share, or `(9 − speed) / 2` if that is less, with the board's speed through the water in m/s (`speed: [7, 9]`). So the whole way up to 7 m/s, none from 9 m/s on. A limit of 8 to 10 m/s still threw 13 more in Crouch with the press 0.2 s before the stick.
- The lean in Compress has no limit of its own any more. The 32° of section 32 were there for the weight at speed.

**First turns with the finished code** (`claude/back-foot-8c`), a press of a whole second with the stick. Down two seconds after the stick, and how far round the nose is where both surfers are up:

| the stick after the stand | stance | starts | down: nothing / pressed (new falls) | nose after 0.6 s | after 1 s | after 1.5 s |
| --- | --- | --- | --- | --- | --- | --- |
| 1 s, at 8.2 m/s | Crouch | 50 | 9 / 9 (0) | 1 → 10° | 19 → 23° | 37 → 34° |
| | standing tall | 52 | 10 / 11 (1) | 0 → 7° | 16 → 20° | 33 → 34° |
| | Compress | 100 | 16 / 16 (0) | 1 → 9° | 19 → 26° | 37 → 39° |
| 1.5 s, at 10 m/s | Crouch | 50 | 8 / 10 (2) | 2 → 10° | 20 → 29° | 39 → 41° |
| | standing tall | 50 | 8 / 11 (3) | 1 → 8° | 18 → 22° | 34 → 36° |
| | Compress | 100 | 16 / 16 (0) | 1 → 10° | 19 → 30° | 41 → 47° |
| 2 s, at 10.7 m/s | Crouch | 48 | 6 / 6 (0) | 1 → 10° | 20 → 30° | 44 → 46° |
| | standing tall | 46 | 4 / 4 (0) | 1 → 8° | 19 → 24° | 39 → 39° |
| | Compress | 96 | 12 / 12 (0) | 1 → 10° | 20 → 31° | 46 → 51° |
| 3 s, at 9.8 m/s | Crouch | 42 | 6 / 6 (0) | 2 → 14° | 27 → 37° | 58 → 63° |
| | standing tall | 42 | 6 / 10 (4) | 1 → 10° | 25 → 30° | 48 → 52° |
| | Compress | 84 | 12 / 12 (0) | 2 → 12° | 25 → 36° | 57 → 63° |

In all 2 new falls of 190 in Crouch, 8 of 190 standing tall and none of 380 in Compress. They come from the quick lean: with the weight kept in the middle they are the same at 1.5 s. Four seconds after the stick 167 of the 380 in Compress are down instead of 153, as their turn goes further.

**At awkward moments** (the finished code, Big 4 and 1): pressed 0.1 to 0.6, 0.3 to 1.3 or 0.7 to 1.2 s after the stand, or five times a second, 24 of 108 are down by 3 s, the same rides as with nothing pressed; in each pulse of the owner's pump 8 of 36, the same.

**In a later turn**, the 831 starts of section 33, up two seconds after the order:

| | nothing pressed | section 33's rule, 0.4 / 1 s | this rule, 0.4 / 1 s |
| --- | --- | --- | --- |
| straight, held wave, 73 each: Compress, Crouch, standing tall | 61, 57, 54 | 62, 59, 57 / 62, 58, 54 | 60, 60, 55 / 58, 60, 54 |
| curved Big 2, 6, 8, 10, 105 each | 88, 82, 81 | 86, 85, 81 / 88, 83, 78 | 86, 85, 81 / 87, 83, 78 |
| Medium 1, 3, 53 each | 24, 21, 18 | 26, 22, 20 / 25, 21, 18 | 25, 22, 19 / 25, 22, 18 |
| Practice 1, 2, 46 each | 22, 18, 19 | 21, 18, 22 / 25, 18, 20 | 18, 19, 19 / 17, 18, 19 |
| **all 831** | **545** | **559 / 550** | **549 / 539** |

| nose round after 1 s: nothing / section 33's rule / this rule, held 1 s | Compress | Crouch | standing tall |
| --- | --- | --- | --- |
| straight, held wave | 21 / 26 / 32° | 15 / 27 / 20° | 10 / 20 / 17° |
| curved Big | 22 / 25 / 32° | 19 / 30 / 26° | 13 / 23 / 20° |
| Medium | 9 / 20 / 17° | 5 / 21 / 10° | 2 / 12 / 8° |
| Practice | 20 / 29 / 34° | 21 / 37 / 28° | 11 / 21 / 16° |

A turn begins 0.13 to 0.17 s sooner (medians for the nose 10 and 20° round, 174 to 213 pairs each), where section 33's rule gave 0.18 to 0.24. What it costs sits in Compress: 4 to 5 of 22 on Practice, and 1 to 3 of 61 on the straight wave. A limit of 32° on the lean would save most of those (19 and 20 of 46, 61 and 60 of 73) and take 5 to 8° of the turn after a second. Pressed 0.3 or 0.6 s into a turn for a second, 60 / 61 in Compress, 57 / 57 in Crouch and 53 / 53 standing tall stay up of 73 (nothing pressed 61, 57, 54). With the right stick full back as well, 56, 58 and 42 (the stick alone 60, 56, 50): standing tall that still costs 8.
Straight on, 72 starts held a second, 50, 52 and 44 are up in Compress, Crouch and standing tall against 49, 52 and 44 with nothing pressed, 0.03 to 0.05 m/s slower. So the press is no brake.

**Nearly all of the sooner turn is the quick lean.** The straight wave, the order half a second after the let-go, 73 starts each; nose round after 0.6 / 1 / 1.5 s:

| | Compress | Crouch | standing tall |
| --- | --- | --- | --- |
| nothing pressed | 1 / 21 / 49° | −1 / 15 / 39° | −6 / 10 / 44° |
| the weight alone | 3 / 19 / 36° | −1 / 18 / 35° | −6 / 11 / 42° |
| the quick lean alone | 5 / 26 / 41° | 4 / 19 / 35° | 0 / 16 / 43° |
| both | 8 / 26 / 36° | 5 / 20 / 35° | 1 / 17 / 42° |

(Ridden with the limit of 32°, which is why 1.5 s reads less far round in Compress.) The weight adds 3° in Compress and 1° in the others. Its worth is as the base for the Snap and the slide, which need the nose up and a slower board. The quick lean needs no button: section 35.

The files: `press-speed-turn.json`, `press-speed-straight.json`, `press-speed-unseen.json`, `press-parts.json` (the presses), `speedtable.py`, `firstcount.py` (the tables).

## 35. The quick lean in every turn, without a button

Section 34 found that nearly all a press gives is its quick lean. So the same quick lean was ridden in every turn, with no button. It is built as a switch, `?leanIn=quick` ([BRIEF-9.md](../../water-picture/BRIEF-9.md)), off unless the address asks for it. These are test rides; nothing here is in the owner's game.

**The rule.** The lean asked follows the stick at 80° a second. On its way out, or over to the other side, it now follows quicker, and only
- once the surfer has stood for 0.8 s,
- while the legs keep their length (they fold or come up by less than 0.15 m/s), and
- on bent legs: as before up to a fold of 0.1 m, twice as fast from 0.29 m on. That is twice in Compress (0.3 m), one and a half times in Crouch (0.195) and the old pace standing tall.

The way back keeps its pace. Nothing else of the balance changes: its prices, the lean it may reach and what it is told are the game's of 2026-12-17.

**Whole rides**, the surfers still up 8 s after the stand, the game of 2026-12-17 against the built switch on the same waves. "Seen" is the straight, held wave (Big 1, 3, 4, 5) with Big 1 and 4 as recorded, where the first two conditions were found; the others they had never met:

| | rides | now | quicker (lost, won) |
| --- | --- | --- | --- |
| seen: turns and climbs, the stick 1 s after the stand | 324 | 44 | 58 (3, 17) |
| seen: the same with the stick at 1.5 s | 324 | 34 | 44 (1, 11) |
| seen: steering from 0.8 s, and the pump | 216 | 79 | 79 (0, 0) |
| Big 2, 3, 5 to 10: all of these drives | 800 | 170 | 188 (10, 28) |
| Medium 1, 3 | 200 | 16 | 16 (1, 1) |
| Practice 1, 2 | 220 | 5 | 4 (1, 0) |
| **all** | **2084** | **348** | **389 (16, 57)** |

**By drive**, on the ten Big seas, and the nose where both surfers are up two seconds after the stick:

| | rides | up after 8 s, now → quicker | nose round after 0.6 s | after 1 s | after 1.5 s |
| --- | --- | --- | --- | --- | --- |
| Compress, a second of stick | 376 | 45 → 79 | 1 → 8° | 19 → 26° | 38 → 44° |
| Crouch, a second | 188 | 33 → 47 | 1 → 6° | 19 → 23° | 38 → 40° |
| Compress, two seconds | 188 | 14 → 14 | 1 → 8° | 19 → 26° | 38 → 43° |
| Compress, climbs | 188 | 29 → 26 | 17 → 17° | 27 → 28° | 43 → 45° |
| standing tall, a second | 188 | 15 → 15 | the same rides | | |
| steering from 0.8 s after the stand | 268 | 155 → 155 | | | |
| the owner's pump | 268 | 36 → 33 | | | |

**What it costs.**
- More surfers fall in the middle of the ride: 880 of 2084 are down 5 s after the stand instead of 849 (42 more between 2 and 5 s, 12 fewer). All 42 fall today as well, about half a second later. The stick is held for the same time, so the nose is 11° further round, the board is slower (3.5 m/s instead of 4.2) and it stalls sooner.
- A turn of two seconds in Compress goes further round (61 instead of 56° after two seconds), and 150 of 188 are down by 5 s instead of 135.
- The pump loses 6 and wins 3 of 268, all on the unseen seas. The climbs lose 4 and win 1 of 188.
- The balance bar dips as the lean goes out and is back within half a second. In the first 0.6 s of a turn it shows red (under 0.3) in 40 of 152 Crouch turns for 0.08 s, and in 96 of 311 Compress turns for 0.03 s. Today it doesn't.
- Where the board does 11 m/s or more as the stick goes over, the quicker lean throws 2 of 20 Crouch turns within 2.5 s of it (Big 3 wave 3 at 12 m/s, both sides; none today). From 6 to 11 m/s it throws none: 6 of 170 either way. Counted by the speed 0.6 s after the stick, as section 34 and SEARCH.md section 56 do, they are the same 2, of 70 turns at 11 m/s or more.

**Why the first two conditions.** With the quick lean from the stand on, three times the pace, 6 of 108 surfers who steer right after the stand are lost. In the owner's pump (L2 held, R2 pulsed) the legs come up as the stick goes over, the load under the feet swings between 0.6 and 1.3 times the surfer's weight, and 24 of 108 more are down within three seconds. With both conditions none of those 108 steering rides and none of the 108 pumps is lost at twice the pace.

**Why by the fold of the legs.** At twice the pace in every stance, standing tall gained 2 to 3° after a second and no rides (16 of 230 up after 8 s either way). Of 220 it threw 10 more within 2.5 s of the stick and saved 2, at 8 to 11 m/s: the load swings back harder on straight legs, up to 1.5 to 1.7 times the surfer's weight, then down to 0.6, the sole reaches the end of its push, the board rolls flat and the surfer falls inside the turn (Big 4 wave 3, Big 6 wave 3). One and a half times does the same there (9 more, 2 saved). In Crouch the pace is a trade:

| Crouch, a second of stick, every sea | now | 1.5 times | 1.67 | twice |
| --- | --- | --- | --- | --- |
| up after 8 s, of 230 | 33 | 47 | 47 | 55 |
| down within 2.5 s of the stick, of 218: more (fewer) | | 2 (0) | 4 (1) | 5 (0) |
| the bar red in the first 0.6 s, of 188 turns | 2 | 40, for 0.08 s | 86, for 0.10 s | 123, for 0.15 s |
| the nose round after a second | 19° | 24° | 25° | 26° |
| the stick held or thrown across on fast seas: down by 5 s, of 132 | 28 | 28 | 31 | |

One and a half times was chosen: it costs no ride by 5 s with the stick thrown across, and the bar stays out of the red in three turns of four.

**Three times the pace** in every stance is further round and saves a few more (410 of 2084, 26 lost, 88 won), but on the unseen Big seas 101 surfers are down within two seconds of the stand instead of 87. With the built switch it is 88.

**What was tried before.** Steps 3.8u and 3.8v doubled the pace at the entry of a turn under the old balance, and no version passed: the gain in Compress was there, the falls came after the let-go. Since then the balance plans the turn, the way out is quick (`comeUp`), and the conditions above keep the quick lean out of the moments that threw the surfer.

The counts: `quickturn.py <runs folder>/`.

## Limits

Sections 1 to 5: one sea, four waves a side, one drive, Compress only, and the same gains throughout, unless a line says otherwise. Not checked: standing tall, Crouch, Snap, under 5 m/s, Medium and Practice, the steep wave. The formula has only seen Compress. A ride with `LINEAR` or
`EXPLORE` on may differ from one without: use them to measure, never to judge.
