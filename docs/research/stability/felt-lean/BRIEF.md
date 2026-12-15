# The felt lean, and the late pace: one build, one bench

*Work order by the surfer track's coordinator (Claude Opus 5.5), 2026-12-15. Builder: Opus 5.5 at high effort: the designs are fixed,
but one of them touches the balance's loop. Branch `claude/felt-lean`, from Vicente's build b4a0dd21, with round B's and round T's
diagnosis merged in (docs and readers only; `src` is the build's).*

## 1. The question

Vicente, 2026-12-15: "compress balance and turning speed need work"; "turning and the balance need more resources".

Two diagnoses came back today. Read their reviews first: [`../deep-turn/REVIEW.md`](../deep-turn/REVIEW.md) and
[`../turn-start/REVIEW.md`](../turn-start/REVIEW.md).

1. **In a hard Compress turn the body sometimes runs past the lean asked, and the rider falls.** The balance does not know it: it
   believes the lean slows to 28°/s while the body still leans at 56°/s. In the leans that come back it is nearly right.
2. **In an ordinary turn it errs the other way.** It believes the body leans in faster than it does, and holds it back. The stick asks
   for 50°, and the body sits at 19 to 31° from 0.7 to 1.5 s.
3. **The turn starts late because the body follows the stick 0.4 s behind.** Only the pace of the lean asked starts it sooner, and the
   wrong-way swing is the price. Once that swing is over (0.25 s), a quicker pace is almost free.

**Does the balance hold and turn better when it believes what the body feels?** And what does the late pace add?

## 2. The arms

Each has its own switch, off by default. With every switch absent the game is today's, as text.

| Arm | Switch | What it does |
| --- | --- | --- |
| **F1** | `?feltLean=deep` (new) | carries the surprise forward (§3), only with the board deep on its rail |
| **F2** | `?feltLean=turn` (new) | the same, through the whole turn |
| **P** | `?entryPace=late-compress` (new value) | Compress only: from 0.25 s after the stick leaves the middle, the lean asked comes in 3 times as fast until it reaches the stick's ask. Before that, and when the stick comes back, today's pace |
| **E** | `?fastRail=early` (exists) | the yardstick for steadiness: halves the falls of the 2 s turn and costs 4.9° of turn. Never ridden on the climbs |
| **P0** | `?entryPace=pace-compress` (exists) | the yardstick for the pace: from the first step. Never ridden with `fastRail` |

Then, if a felt-lean arm and a pace arm both do their part, the two together.

## 3. The felt lean

- **Today** (`PredictiveController.tick`, after the forward run): the senses arrive 0.1 s late. The filter takes part of their
  surprise into its memory, and the picture runs forward to now. What is left of the miss is forgotten.
- **The change:** keep the forecasts of the last 6 ticks. When the sense of a moment arrives, compare it with the forecast that was made
  for that moment. Add that miss, times a weight, to the forecast of now, for what the body senses: the lean, its rate, and through the
  ankle the deck's roll and its rate.
- **Compare with the forecast before its correction,** so that the correction never feeds on itself.
- **Nothing else changes:** not the filter's memory, the bias, the gains, the aim, the limits or the muscles. The ankle's ruling
  (2026-12-11: no push added from outside the balance) stays closed. If the work leads there, stop and tell me.
- **The weight** goes from 0 to 1 with the estimated deck roll (F1; I used 15 to 28°) or the estimated lean (F2; start near 8 to 16°,
  so that the first swing is left alone).
- **What differs from earlier arms:** 3.6r's `filter` changed the noise settings for the swing on straight rides. 3.8g's
  `rollEdge=ahead` cut the ask. `fastRail` and 3.6t's `deepPicture` change the picture, and so the gains and the aim too. Nobody has
  corrected the forecast alone.

## 4. First, without rides

1. **Choose the channels and the weights** on seeds 1 to 5's saved rows (`<scratch>/dt1/runs/L/on`, the `lq` and `o` rows). The measure:
   the median miss of the lean's rate (a) from 0.1 s before to 0.4 s after the deck passes 30°, for the leans that fell and for those
   that came back, and (b) over the first 1.5 s of the turn. Write your own reader first. My numbers are in round B's review.
2. **Check the loop on paper.** The correction adds feedback that is 0.1 s late, and a late loop can ring. Compute the damping of the
   least damped mode with and without it: Compress, 8 to 12 m/s, rail 0 and 12°, with the board as today's picture has it and as the
   measured rows have it. If it falls under half of today's anywhere, lower the weight before you ride, and say so.
3. **Stop and report** if no setting brings the miss in the falls under 10°/s without making the come-backs' miss worse.

## 5. The bench

- **The address:** Vicente's of today, all 36 switches (`docs/research/stability/address.txt` on `claude/stability-today`).
- **The rides:** Big on the Canyon, Compress held from 0.2 s, 8 s a ride. T1 (`left`, `right`, `rev`, `revR`), T2 (`left`, `right`) and the
  climbs (`climb`, `climb1`). Seeds 1 to 5.
- **All arms in one sea.** The sea costs far more than the riders. If the bench can give each rider its own switches in one process, ride
  the control and the five arms side by side, one process a seed. Work in a copy of the probe in your own folder.
- **Log the balance's row** (`LQALL=on`) on the control, F1 and F2: it shows whether the misreading really shrinks in the ride.
- **At most 2 game processes** (`<scratch>/fl1/caps`, read by `../carve-falls/tools/queue.py`; set `R39V=<scratch>/fl1`).

**Controls:** R0, the control equals 3.9z phase 2's saved rows as text on seed 1 (if the new address changes them, say where and why).
R1, each new switch with its weight at nothing equals the control as text. R2, each arm equals the control up to the first step on which
it can act. R3, a second reader with no shared code for every pass line.

## 6. The lines

Register them with your readings, and push, before any arm's row is opened.

| Line | Passes when |
| --- | --- |
| **1, run-aways** | at most half of today's: round B's registered wording, with the last crossing at 8 m/s or more (18 today, T2 and the climbs together) |
| **2, falls** | on each of the eight drives no class is up by more than 1 ride (a ride the control lost sooner, and that now stalls later, is postponed: left out and listed), the lasting rides are at most 1 fewer, and the balance falls over all eight are no higher |
| **3, the turn** | paired medians: heading at +1.0 s, at +1.5 s and 1 s after the release at most 1° lower; speed at +1.5 s at most 0.10 m/s lower; the peak turn rate at most 3°/s lower (rides standing in both arms 1 s after the release); on the climbs the first turn up at most 0.05 s later |
| **4, the good leans** | of today's 28 deep leans that come back at most 1 falls, and their heading is at most 1° lower |
| **5, the wrong-way swing** | at most 0.5° deeper in the first 0.6 s |
| **6, the stick thrown across** | the board starts back at most 0.03 s later |
| **7, the stability report** | 0 regressions, each one explained. Ask me for the baseline: a new one is being made |
| **Quicker** | 5° of heading at least 0.07 s sooner on two thirds of the pairs, or at least 3° more heading at +1.5 s |

- **An arm is steadier** if it passes 1 to 7. **It is quicker** if it passes 2 to 7 and the last line. One arm can be both.
- **E and P0 are yardsticks.** I expect E to fail line 3 and P0 to fail line 5. Their prices are what Vicente would choose by.
- **An arm that passes** is confirmed on seeds 6 to 10.

## 7. Hand back

**Checkpoint 1** after seeds 1 to 5, before the stability report and before any combination: one table with every arm against every line,
what the correction did to the misreading in the rides, the controls, and what you did not check. I answer with what goes on.

**The rules** are [`../stance-step1/BRIEF.md`](../stance-step1/BRIEF.md) §6, with your own branch, folders and share of the machine. Nothing
in Vicente's build or address changes. No server, no browser.
