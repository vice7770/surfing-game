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

## Limits

One sea, four waves a side, one drive, Compress only, and the same gains throughout, unless a line says otherwise. Not checked: standing tall, Crouch, Snap, under 5 m/s, Medium and Practice, the steep wave. The formula has only seen Compress. A ride with `LINEAR` or
`EXPLORE` on may differ from one without: use them to measure, never to judge.
