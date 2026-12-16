# Why the body stops on the way into a turn

*The coordinator (Claude Opus 5.5), 2026-12-15, 22:42 UTC. Vicente's words behind it: "compress balance and turning speed need work". A measurement: nothing under
`src/` changes. Today's game: Vicente's address, the Canyon on Big, Compress held, full stick for 2 s from 1.0 s after the stand.*

**[M]** measured in a ride, **[C]** computed from saved rows, no ride.

## The pause [M]

Seas 1 to 5, 46 turns, the felt-lean round's control. The stick's lean reaches 50° after 0.6 s. The body is at 20° at +0.7 s, 25° at +1.0 s, 28° at +1.2 s and
31° at +1.5 s; it reaches 40° a median 1.81 s after the stick (36 of 46 rides). On the balance's own picture, with the same stick and speed, it is at 42° by +1.0 s [C]. The late pace
(`?entryPace=late-compress`) puts the body 5 to 6° further at +0.5 s, and then it stops in the same place.

## How it was measured

`pulse.ts` (`PULSE=<json>`) does two things on a recorded sea.
- **Test pushes.** A copy of a rider gets its original's own commands plus one small push for 0.1 s, and the balance's picture gets the same push beside it.
  The two differ by the board's and the body's real answer and nothing else. The check: 318 copies with a push of nothing, none differs from its original in any figure.
- **The picture's miss.** Each step of each original is compared with what the picture says that step should have done, from the rider's true state and the commands sent.

`python3 -I pushes.py <runs/run> empty 1,2` and `python3 -I miss.py <runs/run> empty 1,2 time|roll|lean` print the tables; `pushes.json` is the plan that rode.

## What the pushes say [M] (seas 1 and 2, 24 turns, 636 pairs of pushes)

- **The feet are not weak in the pause.** An ankle push moves the real body about twice as far as the picture says: 0.04 rad for 0.1 s gives 5.4 to 7.8° of lean
  after 0.5 s where the picture says 3.4 to 3.6°, at every lean from 0 to 43°. The first 0.1 s of it falls from 0.45° upright to 0.14° past 35°; the picture says 0.18° throughout.
- The same push first turns the board out, as it should: in its first 0.1 s three times as fast as the picture says when the rider is upright, and 1.5 times past 25° of
  lean. Past 35° the turning in that follows, 0.4 to 0.5 s on, is half of the picture's or less.
- The trunk's push moves the lean 1.1 to 2.2 times as far as the picture says after 0.2 to 0.3 s.

So the pause is not a lack of grip on the body. It comes from steady pushes the balance does not know of.

## What the picture misses [M] (the same turns)

Toward the turn, a second; each row is the mean over 0.15 s from its time. "Legs known" takes out the torque the game's own braced legs make at that twist (`legTwistAt`: 35 N·m/rad and 10 N·m·s/rad in Compress, over the picture's 20 and 3).

| after the stick | lean | roll | trunk ahead of the board | trunk's turning: missed → legs known | board's turning: missed → legs known | the legs' torque | what the balance had learned |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0.45 s | 10° | 7° | 8° | −298 → +7°/s² | 275 → 19°/s² | 11 N·m | 4 N·m |
| 0.75 s | 21° | 16° | 13° | −330 → +3 | 272 → −6 | 12 | 8 |
| 0.90 s | 22° | 16° | 21° | −562 → +16 | 505 → 10 | 21 | 12 |
| 1.05 s | 25° | 18° | 25° | −550 → −21 | 685 → 227 | 19 | 16 |
| 1.35 s | 31° | 24° | 28° | −668 → −44 | 932 → 392 | 22 | 20 |
| 1.65 s | 34° | 27° | 33° | −718 → −82 | 1011 → 452 | 23 | 24 |
| 1.95 s | 41° | 37° | 29° | −481 → −96 | 1146 → 812 | 14 | 25 |
| 2.25 s | 41° | 40° | 19° | −77 → +22 | 974 → 893 | 4 | 21 |

- **The legs' torque is the whole miss in the trunk, all the way, and the whole miss in the board over the first second.**
- **The second miss is the water's,** in the board's turning, and grows with its roll: about 110°/s² at 10 to 15° of roll, 210 at 20 to 25°, 425 at 30 to 35°, 970 at 40 to 45°.
- The balance learns the first as a steady push on the trunk. It is 0.2 to 0.4 s late going in, and late again when the trunk comes back: at +2.25 s the legs make 4 N·m and it still believes 21.

The picture's twist was right until 2026-12-02, when Vicente's braced legs became the game's. Round 3.8b had built the corrected picture on 2026-12-01 (`?twistPicture`); see
[`../SEARCH.md`](../SEARCH.md) section 6 for what it gave then and for the settings that test it now.

## Which of them makes the pause [C] *(added at 22:45 UTC; it corrects my first reading, that the legs' torque is the pause)*

`paper.ts` puts today's balance on the picture's own board plus the misses above, by the board's roll. *(It has the lean's times right and the heading too small; see the limit further down.)* The rides' medians: 20° at +0.7 s, 25° at +1.0, 31° at +1.5, 40° at +1.81.

| the paper board | 20° | 30° | 40° | deepest |
| --- | --- | --- | --- | --- |
| the picture itself | 0.62 s | 0.77 s | 0.97 s | 48° |
| + the legs and the water's extra turning | 0.68 | 0.87 | never | 38° |
| + the roll's miss too | 0.70 | 0.92 | never | 39° |
| + the lean's miss instead | 0.72 | 1.10 | 1.53 | 45° |
| **+ both: every miss measured** | **0.75** | **1.32** | **1.73** | 45° |
| the same without the legs | 0.68 | 1.03 | 1.47 | 46° |
| the same without the water's extra turning | 0.73 | 1.03 | 1.28 | 86°, a fall |

- With every miss in, the paper board repeats the rides' pause. Three pieces make it: a push on the body's own lean, out of the turn up to about 22° of roll (about 60 to 160°/s²) and into it
  past that (85 to 240); a push on the board's roll of the same shape (300 to 530°/s² out, then in); and the legs, which cost 0.3 s of the way to 30°.
- The same change of sign is what sends the body on past 40° after the pause.
- The water's extra turning is what holds the body up in a deep lean.

## Where the lean's own miss comes from [M] *(added at 23:00 UTC; seas 1 to 3, 36 turns, with the world's own rows)*

**The board pushes the feet sideways harder than the picture says.** The force toward the turn that the ride's own motion needs, against the picture's at the same true state
(`side-force.ts`):

| the board's roll | 7° | 12° | 17° | 22° | 27° | 33° | 37° | 42° | 48° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the ride | 97 N | 162 | 226 | 284 | 350 | 424 | 518 | 628 | 751 |
| the picture | 74 N | 118 | 190 | 257 | 315 | 382 | 453 | 516 | 593 |

- It is about 17 to 20 % more for each degree of roll up to 35°, and more than that past it. The body's lean is what is left of three pushes that cancel (its weight, the feet's push across, the
  ankle), and the board under it is light, so 40 N stops it.
- **It is not the wave's face.** The water under the board slopes by 5° at +0.9 s, 2° at +1.2 s and 1° at +1.5 s: by the time of the pause the rider is out in front of the steep part.
- Past 35° of lean the picture's small angles work the other way: it counts the feet's push at the whole lever however far the body leans.

**The board slides less than the picture has it up to about 20° of roll, and more past it** *(corrected at 23:26 UTC; the first version said less throughout)*: toward the turn the miss in the slip is +4°/s at 7° of roll, +10 at 12°, nothing at 22°, −11 at 33°, −13 at 42° and −28 at 48°.

**All the misses as one table** (`table.py`), a mean by the board's roll with the braced legs known. The left and the right turns, read apart, agree.

| roll | 2° | 7° | 12° | 17° | 22° | 27° | 33° | 38° | 42° | 48° | 55° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the roll's rate, °/s² | −291 | −697 | −813 | −362 | −6 | 472 | 571 | 282 | 475 | 540 | 1222 |
| the lean's rate, °/s² | 76 | −49 | −175 | −68 | 12 | 86 | 193 | 171 | 283 | 399 | 556 |
| the turn, °/s² | 73 | 103 | 117 | 176 | 227 | 354 | 494 | 776 | 1021 | 1066 | 908 |
| the slip, °/s | −2 | 4 | 10 | 2 | −1 | −5 | −11 | −7 | −13 | −28 | −59 |

The trunk's miss, about 150 to 730°/s² before up to 45° of roll, is under 80 with the legs known up to 48°: nothing else is wrong there. *(Corrected at 23:26 UTC: the first version said 630 to 1200.)*

**The paper board's limit.** It has the rides' lean right and their turn too small: 7.5° of heading at +1.5 s without the slide and 12.2° with it, against the rides' 20.8°.

**The side force has a plain rule [M]** *(added at 23:26 UTC)*: 0.91 × the whole weight (741 N) × the tangent of the board's roll, about 675 N × tan(roll). It is within about 10 % of the rides from 7 to 57° of roll and within 3 % from 22 to 48°. In the
quicker rides of section 7's balance, with the board rolling in at 40 to 60°/s, the share is about 0.80.

## What if the balance knew [C]

`knowing.ts` gives today's balance that table (`../curved.ts`) on the paper board that has the misses. Knowing one piece without the others is worse than knowing none: with the legs and the turn's miss
the body goes to 74° and more; with the legs and the lean's miss it never reaches 30°. With all of them it is at 30° after 0.82 s (today 1.20) and at 40° after 1.02 (today 1.70), and stops at the 50° asked.
The rides that test it are registered in [`../SEARCH.md`](../SEARCH.md), section 7.

## What the table got wrong [M] *(added at 23:26 UTC)*

**The table describes today's turn, not the water.** In the rides of the balance that knew it, the board moves faster and the misses are others: at 22° of roll the water turned the board twice as hard as the table says. On sea 1 those rides had 15 balance falls against
today's 3 ([`../SEARCH.md`](../SEARCH.md), section 7). The misses go with the roll's rate, the slip and the turning as well as with the roll. One law of all the balance's own states (`terms` in `../curved.ts`, fitted by `law.mjs`) holds on rides it never saw, the quick ones included:
SEARCH.md, section 9.
