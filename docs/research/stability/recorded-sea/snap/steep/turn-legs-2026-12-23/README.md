# Legs that move too fast for a turn

*Claude (Opus 5.6), the orchestration, morning of 2026-12-23. The owner: "can you continue with movement work after the snap recording". It came out of [landing low and the owner's pump](../low-landing-2026-12-23/README.md), section 5.
Nothing here is in the game. The tests are bench rides: a script presses the buttons on fresh waves of the owner's usual kind (Big, Codex's swell), and every arm gets the same surfers. They don't push the water.*

## The short answer

- **R2 pressed or let go around a turn makes the surfer bounce on their own legs,** and the weight leaves the feet just as the lean comes in. Let go as the stick goes over, 26 of 54 surfers are up after four seconds; with R2 left alone 35.
- **The trial: the legs move at half their pace for as long as the stick is out.** Over six seas (440 turns begun a second after the stand, five ways of using R2) 276 are up after four seconds in place of 233: 55 saved and 12 lost. Of the 21 waves 11 are better, 3 worse by one turn each, 7 the same.
- **It takes no turn and no speed, with one exception.** The nose is about 1° further round, the speed over the ground is today's within 0.02 m/s up to five seconds after the stand. The exception: R2 let go 0.4 s before the stick. There the slower legs start the quick stand-up out of a turn, which today doesn't start, and the nose ends 6° less far (section 3).
- **A turn begun at once** (0.2 s after the stand) isn't decided. On the one sea ridden 27 of 70 are up after four seconds with the slower legs, as today; 28 with landing low alone and 31 with both. That is three waves.
- **Not ridden here:** standing tall, Medium waves, a second turn, and R2 let go after the turn. The bench made room for the build, whose own rides answer them ([order 13](https://github.com/vice7770/surfing-game/blob/claude/turn-legs/docs/research/stability/turn-legs/BRIEF.md), M2 to M4).

## 1. What happens today

The leg's rest length goes to the depth the player asks for, critically damped at 12 rad/s (`LEG_FREQUENCY`), so R2 let go over L2 brings it nine tenths of the 10.5 cm up in 0.32 s. The body hangs on a spring of its own (20 kN/m, damping ratio 0.35), and a move that quick leaves it swinging. Codex worked this out for a
let-go in a turn on 16 December: the support goes up first and is at its lowest 0.3 s later.

L2 held from 0.2 s, the stick from 1.0 to 2.0 s, today's game, the middle of 54 turns (`../low-landing-2026-12-23/out/press.txt` and its rows):

| seconds after the stand | 0.9 | 1.0 | 1.1 | 1.2 | 1.3 | 1.4 | 1.5 | 1.6 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **the push under the feet, in body weights** | | | | | | | | |
| R2 left alone | 1.03 | 1.10 | 1.08 | 1.08 | 0.97 | 0.99 | 1.16 | 1.50 |
| R2 let go at 1.0 s | 1.20 | 1.13 | 1.34 | 1.16 | 0.83 | **0.74** | 1.00 | 1.44 |
| R2 pressed at 0.8 s | **0.67** | 0.95 | 1.33 | 1.42 | 1.11 | **0.81** | 1.00 | 1.50 |
| R2 pressed at 1.0 s | 1.03 | 1.08 | **0.78** | 0.92 | 1.25 | 1.40 | 1.24 | 1.08 |
| **the lean, in degrees** (R2 left alone) | 1 | 1 | 2 | 8 | 15 | 23 | 29 | 33 |

The feet hold the board on its edge with their push times how far out they press, and they can't press further out than 13 cm. A light moment at 15 to 25° of lean uses that room up. December's rule (`legPace=feet`) lets the legs move only as fast as the feet can spare, but it reads what the feet need now, and at 1.0 s they need nothing.

## 2. The trial

`AttachedRider.turnLegs`, bench only: `{ pace: 6, both: true }`. While the stick is past its dead zone, and no Snap, dip, carve flex or front pump is under way, 6 rad/s stands in for `LEG_FREQUENCY` in the legs' acceleration. Every limit after it stays. With the stick centred nothing changes, so the pump going straight on is today's.

## 3. A turn begun a second after the stand

L2 from 0.2 s, full stick from 1.0 to 2.0 s to both sides, caught waves only (7 m/s or more, a metre or more in front of the crest 0.2 s after the stand). Six seas (6, 11, 3, 1, 2, 8), 44 surfers on 21 waves (`out/six-seas.txt`, `tools/legsread.py`):

| R2, 88 turns each | today | legs at 6 rad/s | saved / lost | the nose against today, 1.5, 2.0, 2.5, 3.0 s after the stand |
| --- | --- | --- | --- | --- |
| pulsed, as the owner does | 36 | **52** | 19 / 3 | +0.4, +3.1, +2.3, +2.9° |
| let go at 1.0 s | 44 | **54** | 11 / 1 | +0.1, +1.2, +1.3, +1.5° |
| let go at 1.2 s | 52 | **58** | 11 / 5 | +0.4, +3.2, +2.7, +2.7° |
| let go at 1.6 s | 48 | **55** | 9 / 2 | 0.0, −0.3, −2.1, **−6.4°** |
| pressed at 1.0 s | 53 | **57** | 5 / 1 | 0.0, +0.4, +0.3, +0.5° |
| all 440 | 233 | **276** | 55 / 12 | 0.0, +1.0, +1.2, +0.9° |

The nose is the middle of the differences, the same surfer in both, while both are up.

**Why R2 let go at 1.6 s costs turn.** The quick stand-up out of a turn (`comeUp=quick`, in the owner's game since 17 December) starts when the stick is let go while the legs still come up from a deeper stance. At today's pace they need about 0.3 s, at 6 rad/s about 0.65 s. The stick goes back at 2.0 s, 0.4 s after R2, so only the slower legs are still on their way: the lean is 8° at 2.4 s in place of 23° (`tools/late16.py`). With 4 rad/s, about 1 s, the same shows in the row above it: −6.9° at 3 s. The build keeps today's window for the stand-up (order 13); how much of this row's gain is left then has to be ridden.

**By wave** (today → 6 rad/s, up after four seconds; seed and wave): 1: w1 20 → 20 of 20, w2 5 → 13, w5 14 → 18, w6 12 → 14, w7 20 → 20. 2: w4 0 → 0 of 30, w5 28 → 30 of 30, w8 0 → 0 of 10. 3: w3 15 → 20 of 20, w4 6 → 11 of 20. 6: w3 18 → 24 of 30, w7 0 → 0 of 10, w8 13 → 15 of 20. 8: w1 16 → 15 of 20, w3 18 → 20 of 30, w4 7 → 12 of 20, w6 0 → 0 of 10, w7 12 → 11 of 20. 11: w3 12 → 11 of 30, w6 5 → 5 of 20, w8 12 → 17 of 20.

**The pace.** On four seas (270 turns) coming up only at 6 rad/s keeps 182 up after four seconds, at 4 rad/s 182 (12 lost in place of 6), both ways at 6 rad/s 188, today 152. On the other two seas (170 turns) both ways at 8, 6 and 4 rad/s come out alike: 87, 88 and 89 up in place of 81, with 6, 6 and 7 lost. So half the pace is enough, and slower than that gains nothing sure.

## 4. A turn begun at once

The stick from 0.2 to 1.2 s, L2 from the stand or 0.2 s after it (`out/at-once.txt`, `tools/legsatread.py`):

One sea (seed 2), seven surfers on three waves, 14 turns a row; up after four seconds:

| | today | legs at 6 rad/s | landing low | both |
| --- | --- | --- | --- | --- |
| L2 held at the stand | 2 | 3 | 7 | 7 |
| L2 held at the stand, R2 pulsed | 6 | 6 | 6 | 6 |
| L2 from 0.2 s | 7 | 5 | 7 | 6 |
| L2 from 0.2 s, R2 pressed at 0.3 and let go at 0.8 s | 6 | 6 | 2 | 6 |
| L2 from 0.2 s, R2 pulsed | 6 | 7 | 6 | 6 |
| all 70 | 27 | 27 | 28 | 31 |

The four turns that landing low loses with R2 let go at 0.8 s are on one wave, and the slower legs keep them. That is the one place where the two help each other here.

The other seas were stopped to make room for the build.

## To run it again

The option files are in `tools/`, the bench and its runner are those of [the Snap's retry](../try-2026-12-22/README.md); `rows/*.jsonl.gz` hold every ride at ten rows a second. `legs…`: four seas, coming up only and both ways; `legsb…`: two more, three paces; `legsat…`: the turn at once.
