# The let-go test: registration, and the outcome (§9)

*Builder: Claude (Opus 5.5), high effort, 2026-12-15, from 20:09 UTC. Asked for by the coordinator's [REVIEW.md](REVIEW.md), "What to
do next", point 1. Measuring only: no fix is looked for. Later changes are dated amendments in §8.*

## 1. The question

Vicente's pump holds L2 (Crouch) and pulses R2 (Compress).
- **Does letting R2 go with L2 held, into a turn, cost falls?** To standing tall it did, on seeds 1 to 3.
- **At the crossing, when may R2 be let go** and the board still turn back the quick way?

## 2. What I had seen

- **Seeds 1 to 3, the afternoon's address:** Compress let go into the turn to standing. 9 of 36 rides fell within 2 s only when it was
  let go, none only when it was held. That is why this test exists. Seeds 4 and 5: what normal, Crouch and Compress held do in the
  turns, but no let-go ride. Seeds 6 to 8 of these drives: nothing.
- **No row of this test.** R0's rides were running while I wrote. The new rows are not opened before this file is pushed.

## 3. The rides

Vicente's new address (`../address.txt` on `claude/stability-today`: `deepen=on` out, `bothHeld=deeper` in), the build b4a0dd21, Big on the
Canyon, 8 s a ride. L2 is the crouch at 1, R2 is Compress at 1. The trim and the 0.2 s start are as before. Jobs:
[jobs-letgo.txt](jobs-letgo.txt). **Seed 1** shows only that the inputs arrive. **Seeds 4 to 8 are the test.**

| Group | Arm | Held from 0.2 s | Let go |
| --- | --- | --- | --- |
| **Into the turn:** the stick to full at tS 1.0 for 1 s, left and right | `r2` | R2 | never |
| | `l2` | L2 | never |
| | `tall` | R2 | R2 as the stick goes over: the rider stands up |
| | `crouch` | L2 and R2 | R2 as the stick goes over: the rider stops at Crouch |
| **The crossing:** the stick over for 1 s, then the other way for 1 s, both ways | `both` | L2 and R2 | never |
| | `xm1`, `x0`, `x1`, `x2` | L2 and R2 | R2 0.1 s before the stick changes sides, with it, 0.1 s after, 0.2 s after |

## 4. What the code says will happen [C]

- **L2 alone asks for 0.195 m** (0.65 of 0.30 m). Under a tube's curl it would ask for 0.45 m.
- **The rise to Crouch has no limit on its pace.** The limit (`projectionCatch`, 0.59 m/s) needs `fromCompress`, and any stance still held
  clears it. So the legs may rise at up to 2.5 m/s, over about 0.1 m.
- **The quicker turn back starts if R2 is held on the step the stick changes sides.** So I expect it in `x1`, `x2` and `both`, not in
  `xm1` or `x0`.
- **Once started it runs on without R2:** its clock is 0.7 s down and 0.6 s back. So I expect `x1` and `x2` to turn back about as fast
  as `both`, and `xm1` and `x0` to be slow.

## 5. The lines

P, X and the fields are REGISTRATION.md §2 and §5. L is the first step without R2. Pairs are the same seed, wave and side.

**A. Falls into the turn.** Pairs up at P in both arms. A fall counts if it comes by P + 2.0 s, whatever its class.
For `tall` against `r2`, and for `crouch` against `r2`, I count the rides that fall **only when let go** and **only when held**.
- **It costs falls** if the first is at least 5 more than the second, and at least three times it, and comes from at least 4 waves.
- **No cost shown** if it is at most 2 more.
- **Anything between is not settled.**

*Why 5:* I expect about 54 pairs. Five is about 1 ride in 10, and seeds 1 to 3's rate would give 13. If both ways of holding were equal, 5 to 0 would
come by luck about 1 time in 30.

**What that says of the pump:**
- `crouch` shows no cost and `tall` costs falls: letting go with L2 held is the safe one.
- Both cost falls: L2 doesn't make it safe.
- `tall` shows no cost: seeds 1 to 3 were not repeated, and I say so before anything else.

Beside it, deciding nothing: `crouch` against `l2` (is it the letting go, or Crouch?), `tall` against `crouch`, 3.9z's classes, and the
balance falls over the whole 8 s.

**B. The turn.** The heading since P at P + 1.0 and + 1.5 s, paired against `r2` and against `l2`, with the 95 % interval.

**C. The crossing.** Against `both`.
- **The turn back:** on pairs up at X whose `both` board has come round 5° or more since P. The heading less its own value at X, toward the
  old side, at X + 0.5 and X + 1.0 s. The line is at X + 1.0, on the paired difference (arm less `both`):
  **as quick** if the interval's upper end is at most +5°; **the slow way** if its lower end is at least +5°; else not settled.
- **Falls:** pairs up at X − 0.1 s, a fall by X + 2.0 s, by A's rule.

**D. The legs,** deciding nothing: from L, the time to within 10 % of the way to the new depth, the fastest rise (`w.lv`), the least leg force
in the next 0.5 s, for `tall` and `crouch`; and the lowest bar, P to P + 1.5 s.

## 6. Controls

- **R0:** with `bothHeld` absent, at the afternoon's address, the merged build gives the saved Compress rows back as text (seed 1: the turns,
  the climbs, the straight ride), and the medium crouch's too.
- **R0b:** `r2` at the new address equals the old `way:compress` rows as text on seeds 4 and 5, left and right. If not, I say what moved.
- **R1, as text:** `both` equals `r2` on every drive of seed 1. `tall` and `crouch` equal `r2` before L; each crossing arm equals `both` before its L.
- **R2, printed on seed 1:** the keys sent (`k` rows); the depth asked 0.30 m, then 0.195 m with L2 alone and 0 standing; the leg settles at
  0.195 m; and in which arms the quicker turn back starts (`o.rv`).
- **R3:** a second reader with no shared code recounts every number of A, B and C.

## 7. What it can't say

It lets R2 go once, in a hard turn, and doesn't press it again: it is one beat of the pump, not the pump. Bots ride, not Vicente.

## 8. Amendments

**1. 2026-12-15, 23:40 UTC, after seeds 4 to 8 were read.** No line or definition was changed. Two readings were added after the
result and are not registered (`tools/letgo_more.py`, [out](out/letgo-more.txt)): the falls by speed, and the bar pair by pair. They
decide nothing. I expected about 54 pairs. There are 42, because seeds 4 to 8 have 50 stands and 8 fall before the press. The lines
stand as written.

## 9. The outcome (2026-12-15, seeds 4 to 8)

### The answer for Vicente's pump

1. **Letting R2 go into a turn is safe from falls when L2 is held, by the lines of §5.** The rider stops at Crouch: 1 extra fall in 42
   rides, against Compress held. **With L2 up the rider stands tall, and it costs falls:** 8 extra in 42. Seeds 1 to 3 gave 9 in 36.
2. **The turn gains too.** Stopping at Crouch, the board comes round 4° further by 1.5 s than with Compress held, on 36 of 36 pairs.
   Standing tall gains more, 6.5°, and that is the arm that falls.
3. **The price is the bar.** Stopping at Crouch, its lowest value in the turn is 0.29, against 0.38 with Compress held. It falls by more than
   0.10 on 14 of 36 pairs. That is the stability report's mark for a regression, so it must be said beside "no extra falls".
4. **At the crossing, R2 must still be down as the stick changes sides.** Let go 0.1 or 0.2 s after it, the board turns back as quickly as
   with R2 held, by the line. Let go with the stick or 0.1 s before, it turns back the slow way: 17° behind one second later. None
   of the four costs falls.
5. **So the beat is: cross the stick first, then let R2 go, with L2 held all the time.**
6. **Pressing R2 again was not ridden.** This answers half of the pump. Whether the next press, the rhythm or the speed holds is not known.

### The falls

A fall counts if it comes by 2 s after the press. 42 pairs (21 left, 21 right) in every row, the same waves in both arms.

| R2 let go as the stick goes over | Only this arm falls | Only the other | Both | Neither | The line |
| --- | --- | --- | --- | --- | --- |
| To standing, against Compress held | 8, from 6 waves | 0 | 7 | 27 | **costs falls** |
| To Crouch, against Compress held | 1, from 1 wave | 0 | 7 | 34 | **no cost shown** |
| To Crouch, against Crouch held | 2, from 1 wave | 0 | 6 | 34 | no cost shown |
| To standing, against to Crouch | 7, from 5 waves | 0 | 8 | 27 | costs falls |

| The crossing: R2 let go | Pairs | Only this arm falls | Only R2 held | Both | Neither | The line |
| --- | --- | --- | --- | --- | --- | --- |
| 0.1 s before the stick changes sides | 36 | 0 | 1 | 1 | 34 | no cost shown |
| With it | 36 | 0 | 1 | 1 | 34 | no cost shown |
| 0.1 s after | 36 | 1 | 0 | 2 | 33 | no cost shown |
| 0.2 s after | 36 | 1 | 0 | 2 | 33 | no cost shown |

- **Over the whole 8 s** (50 stands an arm) the balance falls are 11 standing, and 0 for Crouch, Compress held and Crouch held.
- **Almost every ride ends by 8 s in every arm,** most in a stall. One of the 200 rides into the turn lasts.
- **The falls of standing up are the fast ones** (not registered). On the 16 rides at 11 m/s or more as the stick centres, 7 fall standing and
  none in the other three arms. On the 16 between 9 and 11 m/s nobody falls.

### The turn

| Heading since the press | Pairs | This arm / the other | Paired difference | 95 % |
| --- | --- | --- | --- | --- |
| To standing, against Compress held, +1.0 s | 36 | 10.7° / 7.6° | +3.7° | +2.5 to +4.1 |
| the same, +1.5 s | 30 | 26.8° / 20.4° | +6.5° | +4.6 to +7.6 |
| To Crouch, against Compress held, +1.0 s | 36 | 9.9° / 7.6° | +1.6° | +0.5 to +2.1 |
| the same, +1.5 s | 36 | 22.6° / 18.4° | +4.1° | +3.8 to +4.5 |
| To Crouch, against Crouch held, +1.0 s | 36 | 9.9° / 9.6° | −0.2° | −0.5 to +0.1 |
| the same, +1.5 s | 36 | 22.6° / 21.6° | +0.9° | +0.4 to +1.6 |

| The crossing, 1.0 s after the stick changes sides | Pairs | Past the old heading: this arm / R2 held | Paired difference | 95 % | The line |
| --- | --- | --- | --- | --- | --- |
| R2 let go 0.1 s before | 28 | 17.2° / −0.5° | +16.5° | +13.7 to +19.9 | **the slow way** |
| With it | 28 | 17.6° / −0.5° | +16.9° | +14.6 to +19.9 | **the slow way** |
| 0.1 s after | 28 | 2.5° / −0.5° | +3.1° | +1.6 to +4.7 | **as quick** |
| 0.2 s after | 28 | 2.5° / −0.5° | +3.1° | +1.4 to +4.7 | **as quick** |

0.5 s after the change (29 pairs) the first two are 3.6° and 3.4° behind R2 held, and the last two are level with it.

### The legs and the bar (deciding nothing)

| | Rides | To within 10 % of the new depth | Fastest rise | Least leg force, body weights | Lowest bar, press to +1.5 s |
| --- | --- | --- | --- | --- | --- |
| To standing | 42 | 0.55 s | 0.72 m/s | 0.74 | 0.16 (30 rides up) |
| To Crouch | 42 | 0.30 s | 0.46 m/s | 0.65 | 0.29 (36) |
| Compress held | – | – | – | – | 0.38 (36) |
| Crouch held | – | – | – | – | 0.36 (36) |

- **Against Compress held, pair by pair** (not registered): the lowest bar falls by more than 0.10 on 29 of 30 pairs standing, 14 of 36 to
  Crouch, and 3 of 36 with Crouch held. So part of the drop comes from the change itself, not from Crouch [I].
- **My worry about the rise to Crouch did not matter.** The code lets go of its limit on the pace there (§4), but the legs rise only
  0.1 m and never go fast.

### The controls

- **R0, seed 1:** 15 of 15 comparisons equal as text. **R0b, seeds 4 and 5:** Compress at the new address equals the old rows, 4 of 4.
- **R1:** equal. 300 pairs on seeds 4 to 8 before R2 is let go. On seed 1 both stances held equal R2 alone, 4 of 4 drives.
- **R2:** L2 alone asks 0.195 m on every step. The leg itself settles at 0.22 to 0.24 m, because the balance bends the knees a little. The
  quicker turn back starts on 36 of 36 rides where R2 is still down at the crossing, and on 0 of 36 where it is not.
- **R3:** 594 of 595 numbers the same. The odd one is the lower end of one interval (standing against Compress, left only, +1.5 s: 7.3 or 6.0,
  by the draw). No line uses it. The verdicts are the same.

### What I am unsure of

- **"No cost shown" is not "no cost".** One fall in 42 fits a true rate of up to 13 % (exact 95 % interval). Only 16 of the rides were at 11 m/s
  or more, on 8 waves, and that is where standing up fails.
- **"As quick" is narrow.** The interval ends at +4.7° and the line is +5°. With the left turn first, alone, it ends at +5.6°. The board is
  about 3° slower to come back than with R2 held.
- **The bots throw the stick across in one step.** A thumb takes time, and the code acts when the stick passes its dead zone on the new side [C].
  I have not ridden a slow crossing, or R2 let go less than 0.1 s after it.
- **One let-go, at full stick, for 1 s.** R2 pressed again, half stick, longer turns, other sizes and Vicente's own hands are not ridden.
- **Why standing up falls** was not looked for, and no fix was tried.

### Edits the living docs need (not made)

**How the Surfer Moves:**
- **The stances held together** (the 15 December entry on `bothHeld=deeper`): add that R2 let go into a turn with L2 held shows no extra
  falls (1 in 42), and standing up costs 8 in 42, all but one of them at 11 m/s or more.
- **The quicker turn back** (3.8r to 3.8t): it needs R2 down on the step the stick changes sides. After that it runs on without R2.
  Let go with the stick or before, the board is 17° behind one second later.
- **The limit on the rise:** it is cleared at once when the rider stops at Crouch, with no harm seen.

**DESIGN.md** (the stance model):
- **§5.2, in and out:** going from Compress to standing into a turn costs falls. Going from Compress to Crouch does not show any.
- **§5.3 or the pump:** the order of the beat, the stick first and then R2, with L2 held. The second press is still to be measured.
- **§10.1:** the let-go cells can be filled from the tables above.

Files: [every table](out/letgo-tables.md) · [the numbers](out/letgo-main.json) · [controls, seed 1](out/letgo-controls-s1.txt) ·
[controls, seeds 4 to 8](out/letgo-controls-s4-8.txt) · [added readings](out/letgo-more.txt).
