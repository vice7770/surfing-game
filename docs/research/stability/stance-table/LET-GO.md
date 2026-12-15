# The let-go test: registration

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
