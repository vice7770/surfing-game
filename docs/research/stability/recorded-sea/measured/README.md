# What the balance believes, beside what is true

*The orchestration, 2026-12-16. A probe: nothing under `src/` changes, and nothing here is in the owner's build.*

The question was why the first turn is slow and why the corrected picture still falls. These are the measurements behind the answer and how to make them again. All rides are on the Canyon at
Big, in Compress, with the line drive (stick 0.8 s after the stand, 50° along the wave, then held there), on recorded sea 4, waves 1, 3, 8 and 11, unless a line says otherwise. That is four rides a side.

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
3. The fold goes from 0.20 to 0.29 m in 0.25 s. The legs' push goes from 0.82 to 0 body weights.
4. With no weight on it, the board springs back from 19 to 8° of roll, while the lean goes on to 36°. He is down at 1.75 s.

With that bend off (`ownDrop: 'off'`) the same four rides last 7.8 s or more, whichever way he rose. In Compress it hardly shows because only 0.05 m of it is left there. The surfer track's `own0` had found the same switch no cure for standing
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

The arms are in `arms-now.json` (`Q0`, `Q0m`, `F0m`, `D0m`, `E0`, and `R1`, `R2` for the rise below); `sea-probe.ts` rides them like any other policy file (`POL=<the file>`, one `pol=<name>` a variant, on a recorded sea).

### The rise again

In Compress the slow rise throws him where today's does not: sea 4, wave 11, three rides at 1.3 s. With the rise paced by the legs' fold (`settleBy`: 1.2 s standing, 0.8 s folded) those three last 6 to 8 s, and no other of the 40 rides on
that sea changes by more than a second. But in Crouch the paced rise throws him in climbs at 1.0 s (3 of 72) where neither constant rise does. The legs' push shows why: the end of the quickened rise takes the weight off his feet
(0.02 to 0.3 body weights at 0.90 to 0.95 s) just as he leans in, and the board rolls back from 8 to 3°. The constant rises leave 0.55 or more there. So it is not the length of the rise that matters but that the feet stay loaded while he leans in.
Being ridden now: a rise that pushes hard at its start and eases in (`rise`), which takes 1.0 s and leaves his feet as loaded at its end as the slow one.

## Limits

Sections 1 to 5: one sea, four waves a side, one drive, Compress only, and the same gains throughout, unless a line says otherwise. Not checked: standing tall, Crouch, Snap, under 5 m/s, Medium and Practice, the steep wave. The formula has only seen Compress. A ride with `LINEAR` or
`EXPLORE` on may differ from one without: use them to measure, never to judge.
