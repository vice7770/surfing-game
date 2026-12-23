# What I expect of `?standRise=low`, and the lines it has to pass

*The builder (Claude Opus 5.6), 2026-12-23. Written and committed before I read any ride on the game's waves with the switch on. Until then it has ridden here only on a flat plane of water, in its unit
tests and beside today's rise. The brief: `BRIEF.md`, with the correction of its section 3. The bench's own numbers (its section 2) were known to me.*

## 1. The rides

- **The address** is the owner's 45 switches (`../wet-rail/address.txt`). `off`: as it stands, `standRise=gentle`. `low`: `standRise=low`. `sq` and `lowsq`: the same two with `&slowBoard=square`.
- **The rides of the full stability report, each to 8 s after the stand,** cut at 5 s for the report's own reading, as order 12 rides them. One second of stick, 1.0 s after the stand; the stance from 0.2 s on.
- **The other side of each pair is order 12's:** its `off` and `sq` rows, ridden on the same source but for this switch.
- **On the test wave** every ride has a process of its own, because the board pushes the water there. **On the Canyon** the surfers read the water and don't push it, so I ride the arms of a wave in one
  sea (`tools/arms.ts`, which sets the switch on each surfer by itself). Two checks: its `off` surfers have to be order 12's row for row, and one sea is ridden once more with the switch in the address.
- **M6's rides** are Big, three seas, `off` and `low` in the same sea.

## 2. The lines

`tS` is the time after the stand. A pair counts at a moment if both surfers still stand then.

| | Read | Passes if |
| --- | --- | --- |
| M1 | Ten rides of the quick report with `standRise=gentle` on this branch (Crouch, Compress: straight, left, right; standing tall: left, right; two that start lying), every field of every row against order 12's `off` | all equal |
| M2 | To 5 s: the rides that hold Crouch, 36 or so (six on the test wave, the rest Big), `low` against `off` and `lowsq` against `sq`; and ten rides or more without Crouch, `low` against `off` | per group (`tw-catch`, `tw-ride`, `big`): no more balance falls, and no ride that lasted its 5 s falls. Without Crouch: every field equal |
| M3 | `CLAUDE.md`'s rule on those pairs | each regression has a cause from its rows, or "none found" |
| M4 | The change since `tS` 1.0 (the stick) of the board's way and its nose at `tS` 2.0, 2.5 and 3.0, Crouch, by side | no median under −0.5° |
| M5 | The push under the feet, `tS` 0.3 to 1.5, Crouch, straight and turning: the greatest less the least of each ride | the middle ride's is smaller with `low` |
| M6 | (a) **The pump**: L2 from the stand, R2 from `tS` 0.2, 0.3 or 0.6 to 1.2, then 1.0 s of every 1.3 from 1.5 on; pressed at once and over 0.2 s; the stick to each side at `tS` 1.0 as in the report, and at 0.2. (b) The press of the back foot, held from 0.6 to 1.4. (c) The front pump, pressed at 0.3 and at 0.7. 30 rides or more of each | for each: no more than one ride in 30 more down at 5 s than `off`. No leg folds, or stretches past its rest, further than `off`'s do, and the body no lower than `off`'s lowest. For the pump also the turn, reported by M4's measure |
| M7 | `npx tsc --noEmit -p .`, the touched suites by path, the whole suite once at the end | clean; nothing new fails |

**M2, M3 and the pump of M6 decide.** If the pump misses its line I report it and build nothing for it.

## 3. What I expect

| | |
| --- | --- |
| M1 | Equal |
| M2 | **`low` alone: about even in falls.** Today 8 of 34 steering rides in Crouch fall by balance. In the report's rides the stick goes out 1.0 s after the stand, when the rise is nearly over: what is left of the swing then is small, so I expect one or two saved, and one lost by touch. Not the bench's 12 of 146 |
| M2, with `slowBoard=square` | The same |
| M4 | Within 0.5° |
| M5 | The swing about 0.3 to 0.5 of the weight smaller for a stance held from 0.2 s; on flat water it is 0.35 in both there, and 0.9 against 0.3 with the stance held from the stand itself |
| M6 | The pump: even or a little better, since the push under the feet swings from 0.72 to 1.48 today and from 0.86 to 1.15 with `low` on flat water. The back foot: even. **The front pump is the likeliest to be worse:** its press is a dip of the legs, and the path moves the pose so that the body does not follow a fold. Inside the rise the dip may do less |

**What would tell me the law itself does harm:** a ride that falls while the push under its feet is below the push of the same ride today, between the stand and 1.5 s.

## 4. How much of it is chance

Order 10's control, the switch off and the stick one step later, lost one ride of Big's 120 steering rides and saved none. That is the size of chance here. I don't ride it again.

## 5. Added on 2026-12-23, before I read any ride with the switch on

- **The pairs with `slowBoard=square` wait, on the orchestration's word:** that switch's law may still change. `low` alone against today comes first. The first sea was already being ridden with both, on the law as it stood at `638cfb599`; those surfers count for nothing until the law is settled.
- **The orchestration's own check** of this build came in before my first sea had ended: in Crouch 26 of 26 rides with the stick 0.2 s after the stand equal the bench's law in every field (924 rows), and in Compress 13 of 13 equal today's (529 rows). On Medium its four Crouch turns end 0.02 to 0.05 s sooner with the switch.
- **The full report rides no Crouch on Medium** (it rides Medium standing tall only), so M2 can't say whether that holds. I add one Medium sea with Crouch, straight and turning, `off` and `low`, read apart from M2 and without a line of its own. I expect nothing there, or a little worse.

## 6. Added on 2026-12-23, after the three Big seas of M2 and before any early turn was read

M2's Big seas are in: `off` and `low` are the same to 5 s (11 falls and 11, none lost, none saved). The orchestration's reading and mine is that the report's stick comes too late for it, 1.0 s after the stand, when the two rises are at one height. **To prove or refute that, the same surfers with the
stick earlier:** Crouch from 0.2 s as in the report, the stick for one second from 0.2, 0.3, 0.5 and 0.7 s; and once more Crouch from the stand itself with the stick from 0.2 s. Big, three seas, both sides, `off` and `low` in one sea, counted by the report's own rule.

- **The reading stands if** `low` saves rides with the stick at 0.2 s and the gain fades towards 1.0 s. It falls if the early turns gain nothing either.
- **What I expect:** the bench saved 12 of 146 at 2.5 s and lost none; on these 30 turns that is two or three at 2.5 s, none lost, and nothing left from 0.7 s on. The turn within 0.5°.
- **`sq` and `lowsq`** are ridden on the settled law of `slowBoard=square` (`13385cd78`), in a bundle of its own.

## 7. Added on 2026-12-23, after the early turns were read and before the rides below

**Our reading did not hold as it was put.** With L2 from 0.2 s after the stand the early turns gain next to nothing at any delay (one surfer on one wave). With L2 already held at the stand and the stick from 0.2 s, balance falls go from 20 to 5 of 30. So what matters is when L2 comes, not only the stick.
**To see how late a turn may start and still gain:** L2 held at the stand (as a trigger held through the pop-up gives it) and L2 pressed at the stand by a key (over 0.2 s), each with the stick from 0.2, 0.3, 0.5, 0.7 and 1.0 s. The same three seas, sides, arms and count.

- **What I expect:** today's push is lightest 0.6 to 0.9 s after the stand, so the gain is greatest for a stick at 0.2 and 0.3 s, whose lean is on its way just then, and small at 1.0 s. Pressed by a key: in between.

## 8. The law changed on 2026-12-23, on the orchestration's order, before any ride of the changed one was read

**Why.** The pump missed its line (M6 a). With the stick from 1.0 s after the stand, 80 of 180 are down by 5 s today and 99 with `low`: 19 lost, none saved. The path went down with R2 at 3 per second and had 6 to 8 cm still to go when the rise ended; the last quarter of the rise then dropped the body just as the
turn began. With the stick from 0.2 s the pump gains (84 down today, 46 with `low`), and without R2 nothing is lost that way.

**What changed: the path knows Crouch only.**
- Its goal is at most Crouch's depth, whatever R2 or Snap does.
- The pose counts the legs' fold only down to Crouch's. What R2 folds beyond that goes through the leg's own spring, as in any ride.
- When it begins stays as it was. One thing follows from the second point, and I added it: let go of R2 over L2, the legs are still folded beyond Crouch as the path begins, and that part of the height isn't the path's either. Counted in, it left 0.05 to 0.25 of the weight on the feet on flat water; left out, 0.76 to 0.81.

**What is ridden again**
- **Rides without R2 must be the same:** one Big sea with twelve kinds of hands (Crouch from 0.2 s, held at the stand or pressed there by a key, the stick at several delays), every field of every row equal to the first law's. Then the counts of M2, M4, M5 and of the early turns carry over.
- **The pump's twelve rows on the three Big seas,** the new `low` beside the `off` already ridden. **The line is the one registered: no row with more than one ride in 30 more down at 5 s than `off`.**
- **The press of the back foot and the front pump** on the three seas with the new law; their first ride with the old one was read on sea 1 (nothing lost, nothing saved).

**What I expect:** without R2 equal. With the stick from 1.0 s the pump rides about as today; R2 from 0.6 s is the row to watch. With the stick from 0.2 s most of the 40 saved stay saved.
