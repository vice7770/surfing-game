# What I expect of `?railWet=on` with today's balance, and the lines it has to pass

*The builder (Claude Opus 5.6), 2026-12-23. Written and committed before any ride of the stability report was run with the switch on. Until then the switch has ridden only in its unit tests, on flat water. The brief: `BRIEF.md`; the switch:
commit `be4a2f1f0`.*

## 1. The rides

- **The full stability report, off and on,** from one build of this branch: `--mode full --address docs/research/stability/wet-rail/address.txt`, the second with `--extra '&railWet=on'`. Test wave: every stance straight, left and right. Canyon Medium and Big, three seas each. One second of
  stick, 1.0 s after the stand; the stance is held to the end, 5 s after the stand.
- **Both write `DETAIL=on` rows** (read only): the nose, the board's roll, the body's lean, the lean asked, where the feet press.
- **The surfers read the sea and don't push it,** so a ride's id is the same wave, take-off and stand in both. The two rides of an id are a pair. On the test wave the board does push the water; there a pair is the same recorded sea.
- **"Off" is also held against the build it comes from,** `3358c96f6` (L1).

## 2. The lines

`tS` is the time after the stand. The stick is over from `tS` 1.0 to 2.0 s. Every angle is signed toward the side the stick asks for. A pair counts at a moment if both surfers still stand then.

| | Read | Passes if |
| --- | --- | --- |
| L1 | The quick report of `3358c96f6` and of this branch with the switch off, ride by ride and field by field. Mine on top: every row of every ride file, on the fields both write, and one Canyon sea (`med:s1`) | all equal |
| L2 | Per group (`tw-catch`, `tw-ride`, `med`, `big`): balance falls, and the rides that last 5 s off and fall on | no group with more balance falls, and no ride that lasted falls |
| L3 | `CLAUDE.md`'s rule, on against off, with the report's own comparison | each regression has a cause from its rows, or "none found" |
| L4 | The change since `tS` 1.0 of the board's way over the ground (`crs`) and of its nose (`hd`) at `tS` 2.0, 2.5 and 3.0, on less off, by stance and side, all groups together | every median at least −0.5° |
| L5 | From `tS` 2.0 to 3.5: the lean asked (`as`), the body's lean (`b`), the board's roll (`ro`, and `rl` against the water), the feet's place (`cp`), as medians every 0.25 s. **Past what the board holds** = the body leans further than the balance's own bound for that speed and depth (`plannedLeanLimit`: 38° at 8.5 m/s and under, 45° from 10.5; at most 35° tall, 40° in Crouch, 45° in Compress) for 0.1 s or more. Of the pairs that both stand at 2.0 | no more surfers past it on than off, in each stance |
| L6 | A deep turn: a ride with the board over 25° (`ro`, toward either side) for 0.25 s or more, from `tS` 1.0. The swing = the turning rate less its own mean over the half second around it, on those frames, the last 0.25 s before a fall left out. By speed: under 7, 7 to 8.5, 8.5 to 10, over 10 m/s | the share of deep turns whose swing passes 60°/s is no higher on than off, over all and in each speed band with 5 or more such turns in both |
| L7 | Speed through the water at `tS` 3.0 and 4.0 (1 and 2 s after the stick is let go), by stance; the straight rides' speed at 2, 3, 4 and 5 s | every median of on less off at least −0.2 m/s; no straight ride falls that lasted, and their medians within 0.2 m/s |
| L8 | `npx tsc --noEmit -p .`, the touched suites, the whole suite once | clean; only the three old failures |

**L2 and L3 decide.** A turn that goes further with more falls is a miss, and I will call it that.

## 3. What I expect

| | |
| --- | --- |
| L1 | Equal |
| L2 | **A narrow miss.** Big's balance falls go down by 3 to 8, mostly in Compress. One to four rides that last today fall, most of them standing tall or in Snap: the bench lost two standing tall and none in Compress, today's balance still has the command in Snap and below 6.5 to 8 m/s standing tall, and Crouch hasn't been ridden on the bench with this balance at all |
| L4 | The nose further round 1.5 s after the stick: Compress +3 to +6°, Crouch the same, standing tall +1 to +3°, Snap +3 to +8°; the board's way half of that. Both sides alike |
| L5 | The body's greatest lean after the let-go 1 to 3° more, still under the bound in Compress and Crouch, since the plan stops going deeper when the feet press at the edge of their reach. Past it more often in Snap |
| L6 | No more often over 8.5 m/s. More often under 7, where December's lab turned a steady turn into a ringing one at 30 to 40° of rail |
| L7 | 0.1 to 0.3 m/s slower 1 s after the let-go, because the turn is further round; straight rides the same |

**What would tell December's fault apart from chance.** December's was a body that keeps going over after the stick is let go, with the board behind it. Then the body's lean after the let-go passes the lean asked by more than it does with the switch off, in the rides that are lost. A
ride that is lost some other way (the board stalls, the foam hits, the feet lift) isn't that fault.

## 4. A control for chance

These rides are touchy: a small change anywhere can cost or save one. So a third arm rides the same seas with the switch **off** and the stick **one frame (1/60 s) later**, Big and Medium. How many rides that last does that alone cost, and how many does it save? It moves none of
the lines above; it says how much of L2's and L3's count a change of nothing would give.

## 5. If rides are lost

For the lost rides alone, a diagnosis and no arm to choose: the same ride again with the switch on only up to the let-go, and only from it, to see which half does it. That needs a probe copy of the ride script, kept beside the tools.
