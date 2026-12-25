# How quickly the surfer is laid over, and what holds it back

1. **No proposal: the way into the lean is not what keeps our turn from a real one.** A second after standing up, with L2 or R2 held, the surfer leans 30° after 0.50 to 0.60 s. With the feet and the board both at their strongest all the way in, a body would be there after 0.35 to 0.40 s, and that would bring the nose only 4 to 7° further round after a second. A real bottom turn is 70 to 80° further.
2. **Right after standing up the lean comes about 0.15 s later.** It is asked for more slowly there (80° a second, later 120 to 160), and the board is still slow. The quicker pace from the start on would bring 3 to 4° after a second, and there is a sign that it costs early falls. So I don't propose that either.
3. **The board goes as far round as the area under the lean, and nothing else.** Worked out from the lean alone, the turn after 0.95 s comes out within 3° of the ridden one, in every stance and on both sizes. The first degrees the wrong way are part of that sum: the board runs out from under the body, and only that tips it.
4. **What is missing comes after the way in:** how far the surfer leans, how fast the board goes and, on Big, the feet. There 101 to 106 of the sole's 130 mm go into holding the rail in the water, and a surfer who leans 41° turns like one who leans 29°.
5. **From one side to the other it can't work today:** 39 of 39 held turns that were thrown across fell to the inside before the body was upright.

*Order 20 of the orchestration, 25 December 2026 (written 17:10 UTC), by the surfer track. On paper, from rides that were stored already: no code, no new rides, nothing in the owner's game changes.*

## What was counted

First turns on the owner's address, on today's Canyon waves (`canyonLine=reef`): 9 Medium seas with 53 waves and 9 Big seas with 36, 1,756 rides with one second of stick. The stick goes over 0.2, 0.5 or 1 s after the stand, with nothing held, with R2 (from 0.2 s), with L2 (from the stand on) and with the owner's pump (L2 held, R2 pulsed, six ways). L2 and the pump ride with the new rise (`standRise=path`). Every number is the middle over the rides of a wave first and then over the waves. [by-wave.json](by-wave.json) has one line a wave, [tables.txt](tables.txt) all the output.

"Lean" is the angle of the line from the feet to the body's middle against the vertical, "rail" the roll of the board, "nose" how far the nose has turned since the stick. Plus is into the turn.

## 1. How fast

Lean / rail / nose, degrees, after 0.3, 0.5 and 0.8 s. Then the lean of the 10th and the 90th wave of a hundred after 0.5 s, and how many are still up after 0.8 s.

| | the stick 0.2 s after the stand | lean after 0.5 s | up | the stick 1 s after the stand | lean after 0.5 s | up |
| --- | --- | --- | --- | --- | --- | --- |
| **Medium**, nothing held | 5, 15, 25 / 3, 14, 22 / −4, −4, 7 | 8 to 19 | 32 of 33 | 6, 17, 28 / 4, 16, 26 / −3, −3, 11 | 10 to 18 | 30 of 32 |
| R2 | 5, 15, 31 / 3, 13, 25 / −3, −2, 12 | 9 to 20 | 51 of 53 | 15, 29, 38 / 12, 24, 34 / −5, 4, 21 | 18 to 32 | 50 of 51 |
| L2 | 7, 18, 30 / 5, 17, 26 / −3, −2, 11 | 10 to 21 | 51 of 53 | 12, 25, 35 / 9, 23, 31 / −5, 0, 17 | 11 to 28 | 50 of 51 |
| pump | 7, 19, 33 / 5, 17, 28 / −3, −2, 13 | 11 to 21 | 306 of 318 | 15, 27, 34 / 12, 23, 29 / −5, 3, 17 | 16 to 29 | 297 of 306 |
| **Big**, nothing held | 7, 15, 24 / 4, 10, 19 / −3, −3, 8 | 9 to 20 | 23 of 24 | 8, 19, 25 / 4, 14, 22 / −3, −1, 9 | 14 to 21 | 23 of 24 |
| R2 | 6, 15, 30 / 3, 9, 21 / −2, −2, 8 | 9 to 23 | 36 of 36 | 16, 32, 38 / 11, 21, 30 / −5, 3, 15 | 24 to 34 | 34 of 36 |
| L2 | 8, 18, 26 / 4, 12, 18 / −3, −2, 10 | 10 to 23 | 36 of 36 | 13, 27, 33 / 9, 21, 24 / −4, 1, 13 | 20 to 29 | 34 of 36 |
| pump | 8, 18, 29 / 4, 12, 20 / −3, −2, 10 | 11 to 23 | 216 of 216 | 16, 29, 33 / 12, 22, 25 / −4, 3, 14 | 24 to 31 | 195 of 216 |

- With the stick at 0.5 s the numbers lie between the two, within 1° (tables.txt).
- What the stick adds to the same surfer without it is the same within 3°.
- Left and right are mirror images within 1° (Crouch, 28 waves).
- **From one side to the other** there are only the held turns of order 18 that were thrown all the way across: Medium, 39 rides with R2, L2 and the pump. At the throw the lean is 42°. After 0.3 s it is still 46°, and after 0.5 s 9 of 39 are up. Section 5.

**Beside the real surfers.** The 99° in 0.96 s are Forsyth's 835 bottom turns, ridden into at 7.3 m/s. Ours is 24 to 29° round on Medium and 17 to 23° on Big, 0.96 s after a stick at 1 s. How the device marks the start of a turn isn't published. Counted from where our nose first goes round at half a radian a second, it is 49 to 52° on Medium and 33 to 40° on Big. So two thirds of the gap or more stay even if the whole way in is left out.

## 2. What a body can do

The real body of 73 kg (de Leva's segments: roll inertia 9.7, 7.0 and 5.6 kg·m² standing tall, in Crouch and in Compress; its middle 0.84, 0.65 and 0.55 m over the feet), with its whole weight on the edge of the sole, 0.13 m out. Lean after 0.3 and 0.5 s, and when it passes 30°:

| | feet at the edge at once | feet there after 0.1 s | feet in the middle, the board carried out at 2 m/s² | both | both, the board at 5 m/s² |
| --- | --- | --- | --- | --- | --- |
| standing tall | 4, 13°, 0.70 s | 3, 10°, 0.75 s | 4, 14°, 0.70 s | 7, 24°, 0.55 s | 12, 44°, 0.45 s |
| Crouch | 7, 23°, 0.60 s | 5, 18°, 0.65 s | 5, 18°, 0.65 s | 10, 35°, 0.50 s | 17, 61°, 0.40 s |
| Compress | 10, 32°, 0.50 s | 7, 25°, 0.55 s | 6, 21°, 0.60 s | 12, 46°, 0.45 s | 21, 75°, 0.35 s |

- **The order's rough figures hold:** 3 and 10° standing tall, 7 and 23 to 25° folded low.
- 5 m/s² is the strongest push of the board in the stored rides (3.9 to 4.9 as the middle over the waves, and only for a tenth of a second). The last column keeps it up all the way in, with the feet at the outside edge as well. That is the ceiling.
- The game's surfer is a point of mass on a leg, without the roll inertia: about 0.05 s quicker than the real body in each column.
- **Low is the fast way in, and in the game all of it comes from the board going the other way first.** The feet give nothing. They press outward by 10 mm at most, for less than a tenth of a second, and then inside, because it is the feet that roll the rail in, and that push holds the body back.

## 3. Where it is lost

**What the lean is made of** (the stick at 1 s, after 0.5 s; the equation is linear, so each ride splits exactly; these are the middles, which needn't add up): Big with R2, 32° = 4 from how the surfer stood, −12 from the feet, +40 from the board. L2 27 = 2 − 7 + 32. Pump 29 = 3 − 10 + 38. Nothing held 19 = 1 − 2 + 20. Medium is alike.

**The first limit in each stance.** Before 30° of lean, or 0.8 s:

| | what holds it first | counts |
| --- | --- | --- |
| Nothing held | **The pace of the lean asked**: 80° a second at any time. 30° come after 0.75 to 0.80 s, a body could be there after 0.45 to 0.75 | no other limit in 81 of 98 Medium rides and in 26 of 72 Big ones; on Big the feet reach the inside edge in 36 of 72, at 14 to 15° of lean |
| R2, stick at 0.2 s | The pace asked, 80° a second. The legs have just folded, so the load swings between 0.7 and 1.25. The older balance still holds the board for the first 0.2 s, which costs 2 to 3° | the older balance in 30 of 36 on Big, 52 of 53 on Medium; no other limit in 48 of 53 on Medium, the feet at the inside edge in 18 of 36 on Big |
| L2 and pump, stick at 0.2 s | **The pace asked, 80° a second**, and the slow board. The legs are calm with the new rise (load 0.9 to 1.1), the newer balance holds from the start | no other limit in 350 of 371 on Medium; on Big the feet at the inside edge in 140 of 252 |
| R2, L2 and pump, stick at 1 s | **On Medium nothing but the body itself.** The lean asked is all there after 0.30 to 0.40 s, the body follows 0.2 s behind. **On Big the feet at the inside edge**, and the balance then slows the lean for their sake | Medium: no other limit in 360 of 408; Big: the feet in 178 of 288, after 0.35 to 0.50 s, at 23 to 27° |

Not a limit on the way in: the grip (24 of 696 with the stick at 1 s and a stance held), the legs still rising after the stand (cured by the new rise for L2; R2 alone keeps today's rise), and the roll of the board in the water, which follows the lean 1 to 6° behind on Medium and 3 to 11° behind on Big.

**What the slow start is worth.** At the same speed of the board the quicker pace leans L2 +3, +5 and +2 to +4° further after 0.3, 0.5 and 0.8 s (52 waves). The nose then is 3° (Big) and 6° (Medium) further round after 0.95 s. But with nothing held, where the pace is the same early and late, the nose of the later turn is 3 to 4° further round as well. So the pace itself is worth at most 3°. The rest of the difference between an early and a later turn is the board: about 7 m/s as the stick goes over at 0.2 s, 8 to 10 at 1 s.

## 4. Why no cure is proposed

**The rule.** The only sideways push on the body is the one along the line from the feet to its middle. So the way of travel turns by the sum of load · g · sin(lean, seen from where the feet press) / speed. Tried on every ride: the middle over the waves of (sum − ridden) is −3 to 0° after 0.95 s in all 22 rows. It holds for the held turn too: 36° a second worked out and 36 ridden for R2 on Big, 48 and 49 on Medium.

**What a quicker way in would give**, by that rule, to the lean the ride has at the end. The nose 0.95 s after the stick:

| | ridden | the quicker pace from the start on | as quick as a body can (the ceiling) | the lean there at once |
| --- | --- | --- | --- | --- |
| Medium, stick at 0.2 s: nothing, R2, L2, pump | 14, 20, 19, 22° | +4, +3, +4, +4 | +8, +12, +9, +11 | +18, +24, +21, +24 |
| Medium, stick at 1 s | 19, 28, 25, 24° | | +7, +6, +7, +7 | +19, +22, +23, +22 |
| Big, stick at 0.2 s | 10, 13, 13, 14° | +3, +3, +3, +3 | +5, +11, +6, +9 | +12, +22, +16, +20 |
| Big, stick at 1 s | 12, 21, 17, 18° | | +3, +6, +5, +4 | +12, +18, +16, +14 |

**It is no cure for Medium's lost speed either.** 0.2 s after the stand the surfer is already at the foot of the wave (0.03 to 0.05 of its height, 3.6 m ahead of the crest, on both sizes). The nose is 45° round 1.3 to 1.6 s after the stick, 7 to 9 m ahead of the crest. On the same wave a tenth of a second sooner is worth 0.10 m and 0.14 m/s (260 pairs); on Big 0.27 m and 0.12 m/s.

**What is missing instead.** How far round 0.96 s takes the board with a lean that is there from the first moment on:

| lean | 30° | 38° | 45° | 50° | 55° |
| --- | --- | --- | --- | --- | --- |
| at 7.3 m/s (the real surfers) | 43° | 58° | 74° | 88° | 106° |
| at 8 m/s (Medium) | 39 | 53 | 67 | 80 | 96 |
| at 10.5 m/s (Big) | 30 | 40 | 51 | 61 | 73 |

So a quarter turn in that time asks for 51° at the speed of the real surfers, for 53° on Medium and for 60° on Big, from the first moment on. And part of our lean doesn't turn the board. In the held part of a two-second turn (0.8 to 1.6 s after the stick):

| | lean | the feet press | so it turns like a lean of | way of travel, a second | what the whole lean would give |
| --- | --- | --- | --- | --- | --- |
| Big, R2, L2, pump (stick at 1 s) | 41, 36, 37° | 104, 106, 104 mm inside | 29, 26, 27° | 36, 30, 30° | 52, 39, 43° |
| Medium, the same | 37, 37, 37° | 58, 54, 61 mm inside | 31, 32, 30° | 49, 53, 46° | 59, 57, 58° |

On Medium the lean ends at the balance's own limit for that speed (38°), on Big where the feet run out. More lean asked, higher limits, wider rails and the wetter rail (`railWet`) are closed. I don't ask to open them; this is where the missing degrees are.

**The one thing left over, and why I don't propose it.** The wait of 0.8 s before the quicker lean was put in because the legs came up under the turn (load 0.6 to 1.3, three times the pace, 6 of 108 lost, 24 of 108 in the pump). With L2 held at the stand and the new rise that reason is gone: the legs keep their length, the load is 0.9 to 1.1 from 0.2 s on, and the newer balance has the board from 0.3 s on. So the quicker lean could begin with the landing. But it is worth 3 to 4° of nose after a second, and quicker starts show more early falls: on the same waves 57 of 712 are down within a second of a stick at 1 s, and 24 of 712 within a second of a stick at 0.2 s (R2, L2 and pump). With nothing held, where the pace is the same, it is 3 and 2 of 57. The two moments differ in more than the pace, so that is a sign and no proof.

## 5. From one side to the other, and the turn with the hand

- **Thrown across from a held turn** (39 rides: 36 as the wave comes back, 3 a little later). At the throw the surfer leans 42° at 6 m/s, and the feet are at 96 of 130 mm already. To come up, the board has to be turned further into the OLD turn until it stands under the body. That takes more than g · tan(42°) = 8.8 m/s² toward the inside. At 6 m/s it would be 84° a second. A held turn on Medium goes round at 46 to 53. The feet can add about 2 m/s². So it is lost at the throw, whatever the pace of the lean asked.
- **The early turn of order 19** [worked out, not counted on rides]. There the body leans 8 to 22° to the old side as the feet go light. The feet alone can bring a body back over up to 14° in Compress, 11° in Crouch and 9° standing tall; beyond that its middle is outside the sole. The board then has to go under it: from 15° on the old side, at 5 m/s², that takes 0.25 to 0.3 s to upright and 0.4 to 0.45 s to 30° on the new side. The feet go light 0.18 to 0.36 s after the stick. So no pace of the lean asked can win that race. It needs a body that is nearly upright when the stick goes over.

## 6. What is still true of the older studies

**[turn-entry/DESIGN.md](https://github.com/vice7770/surfing-game/blob/claude/the-record/docs/research/new-rider/turn-entry/DESIGN.md)**, 9 December (Compress, the stick at 1 s, Big, the older balance and the older waves):

| what it said | today |
| --- | --- |
| The body leans 5.6, 11.7 and 30.8° after 0.3, 0.5 and 1 s | 16, 32 and about 40°. Nearly three times as far over after half a second: the newer balance and the quicker lean |
| In the first half second nothing physical is at a limit; the lean is as quick as it is asked for | Still true on Medium and right after the stand. No longer on Big a second after the stand: there the feet reach the inside edge first |
| The nose waits for a step of the rail, not for the body | **Not so, then or now.** By the rule of section 4 that turn's own lean gives 7.8° after a second, and 8.6° were measured. The turn waited for the lean |
| A quicker lean moves the falls into the held turn | Still true: two seconds of stick in Compress on Big, 135 → 150 of 188 down by 5 s with `leanIn=quick` |
| Build the throw of the hips (`hipLead`) | Built and closed as round 3.9l |

**[rail-change-study.md](../../rail-change-study.md)**, September, the old rider, ended with "the next step is the cross-under: the way a lean is actuated". It is right that nothing was built on the new rider under that name. But the force was tried. The feet can push the board across under the body only if something takes the turning moment, and that is the swing of the trunk: round 3.9l, 100 to 200 N·m for 0.06 to 0.14 s. The rail came in by 6.7° within a tenth of a second, the nose went 1.4 to 7.2° deeper the wrong way, and about a dozen more riders fell into the turn on every bench. Today's balance does the same thing by steering, at 4 to 5 m/s². So it is not the proposal. Its sentence about the turn from side to side holds: "the board must keep turning the old way to pass under the body".

## 7. Limits

- Stored rides only: one second of stick for sections 1 to 3, two for the held turn. Test hands, not the owner's.
- The rides after a throw are from one arm of order 18, on Medium only.
- The rows have no column for the ankle's own command, so its range is not judged. Where the feet press is.
- The rule of section 4 is a sum over the ridden lean. For leans that were not ridden it takes the ride's own speed and the load of a held turn, so the table says what the lean would give, not whether a surfer would stay up.

## Files

`load20.py` reads the rides into two small files (`RIDES` = the folder with them), `base.py` has the columns and the stances. Then, each printing its part of [tables.txt](tables.txt): `fast20` (section 1), `bound20` (2), `split20`, `carry20`, `first20`, `chain20`, `pace20`, `still20` (3), `area20`, `most20`, `held20`, `rate20`, `where20`, `worth20`, `ctrl20`, `cost20` (4), `across20`, `other20` (5 and the two sides), `dec20` (6), `wave20` (by-wave.json).
