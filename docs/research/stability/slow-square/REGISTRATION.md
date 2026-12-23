# What I expect of `?slowBoard=square`, and the lines it has to pass

*The builder (Claude Opus 5.6), 2026-12-23. Written and committed before I read any ride of the game with the switch on. Until then it has ridden here only in its unit tests, on a flat plane of water. The brief: `BRIEF.md`, with the
final law; the switch: commit `bbcfb2931`. The bench's own numbers (section 2 of the brief, and the 72 turns with the final law) were known to me.*

## 1. The rides

- **Four arms, one build of this branch, the owner's 45 switches** (`../wet-rail/address.txt`): `off`; `sq` with `&slowBoard=square`; `both` with `&railWet=on&slowBoard=square`; `wet` with `&railWet=on`.
- **The rides of the full stability report, each to 8 s after the stand:** the test wave (every stance straight, left and right, and the owner's way, lying and standing), Canyon Medium and Big, three seas each. One second of stick, 1.0 s after the stand. The stance is held to the end.
- **The report's own five seconds are the first five of these rides.** Nothing of a ride depends on how long it will be ridden, so I cut the files at 5 s (`tools/cut.py`) and give those to the report. That it is so is checked, not assumed: `off`, cut, has to be order 10's `off` row for row (M1).
- **The surfers read the sea and don't push it** on the Canyon, so the rides of one id are the same wave, take-off and stand. On the test wave the board does push the water.
- **The rides of M6** are extra: Medium and Big, three seas each, `off` and `sq` in the same sea (`tools/act.ts`).

## 2. The lines

`tS` is the time after the stand. The stick is over from 1.0 to 2.0 s. Speeds are through the water. A pair counts at a moment if both surfers still stand then.

| | Read | Passes if |
| --- | --- | --- |
| M1 | `off`, cut at 5 s, against order 10's `off` (whose test wave and `med:s1` were the owner's build `3358c96f6` in every field): every ride of the report in every field, and every row of every file | all equal |
| M2 | Per group (`tw-catch`, `tw-ride`, `med`, `big`), to 5 s: balance falls, and the rides that last off and fall on. `sq` against `off`; `both` against `off` | for each: no group with more balance falls, and no ride that lasted falls |
| M3 | `CLAUDE.md`'s rule, `sq` and `both` against `off`, with the report's own comparison | each regression has a cause from its rows, or "none found" |
| M4 | To 8 s: how many still stand at 6 and at 8 s, by stance (standing tall, Crouch, Compress, Snap, straight) and size (Medium, Big), and the test wave by itself. A ride the wave cuts off counts as down | more in all at 6 and at 8 s, and no stance and size with 10 or more rides has fewer |
| M5 | The change since `tS` 1.0 of the board's way (`crs`) and its nose (`hd`) at `tS` 2.0, 2.5 and 3.0, by stance and side. The run-on: the nose at 3.5 less the nose at 2.0. **The rocking:** on a slow board (under 7.5 m/s) with the stick centred, from `tS` 2.0 on, how often the body's lean turns back by 8° or more (a turning point counts once the lean has come 8° back from it), per second of such riding; also with the last second before a fall left out | turned: no median under −0.5°. The run-on and the rocking: reported |
| M6 | On a slow board, after a turn standing tall, `sq` against `off`, to 8 s: the owner's pump (L2 held, R2 pulsed), the press of the back foot (`&backFoot=press`; with the stick centred, and with it out to the other side), the front pump, the quick way up out of Compress. 26 to 30 rides or more of each on each size | for each: no more than one ride in 30 more down at 5 s and at 8 s than `off` |
| M7 | The balance falls after `tS` 2.5 of a surfer with the stick centred on a board under 7.5 m/s: the speed as the lean passes 12° for the last time | reported, `off` and `sq` |
| M8 | `npx tsc --noEmit -p .`, the touched suites, the whole suite once | clean; nothing new fails |

**M2 and M3 decide.** The new Snap (`snapFace=catch`) isn't on this branch, so M6 leaves it out.

## 3. What I expect

| | |
| --- | --- |
| M1 | Equal |
| M2, `sq` alone | **Close, and I would not bet on it.** Medium's balance falls go from 16 to about 5, the test wave's lying from 9 to 7 or 8, and Big's from 41 to about 38, since most of Big's falls within 5 s are in the turn or in Snap, where the law isn't. One or two rides that last today fall, by touch and not by the law |
| M2, `both` | **Misses.** Order 10's losses that fell late on a stalled board (four of Medium's five) come back. The two in Snap don't, because the law stays out of Snap, and neither do the one at the sole's edge (`big:s3:w13:none:left`) and, I think, the one that goes over the crest (`tw-ride:none:left`) |
| M4 | More at 6 and 8 s everywhere but in Snap. Most on Medium: from almost none at 8 s to about a third |
| M5 | Turned: the same at 2.0 s, up to 1° less at 3.0. The run-on 2 to 4° less. The rocking half of today's or less |
| M6 | The pump: no worse. The front pump and the back foot with the stick centred: the likeliest to be worse, since both shake a slow board and the law answers what they do to the lean |
| M7 | Today about 4 m/s, with the law about 2 |

**What would tell me the law itself does harm:** a ride that falls with the law adding a lean of 5° or more toward the side it falls to in its last second. A ride that falls while the law asks it back, or asks for nothing, falls by something else.

## 4. How much of it is chance

Order 10 rode a control: the switch off and the stick one step (1/60 s) later. On Big's 120 steering rides that lost one ride and saved none, and on Medium's 28 it moved no fall by more than 0.1 s. That is the size of chance here. I don't ride it again.

## 5. The law changed: what holds from here on

*2026-12-23, about 05:29 UTC, committed before any ride of the changed law was made. The change is the orchestration's (the brief, section 3): the law waits until the turn is over, and it acts from 6 m/s down instead of 7.5.*

**What I had seen by then, of the law without the wait:** all three Medium seas and one Big one to 8 s, and parts of the other two Big ones, against today. To 5 s nothing was worse by the rule: Medium's balance falls went from 16 to 13 (I had expected about 5) and Big's didn't change. But the turn's run-on was cut on Medium: of the pairs that still stood at 5 s, 7 of 11 had lost more than 10° of nose. That is why it changed. Those rides stay as an arm of their own, `sq1`, for the README. No line is judged on them.

**The arms now:** `off`, `sq` (the changed law), `both` (the changed law with `railWet=on`), and order 10's `on` for the wetter board alone, to 5 s. I don't ride my own `wet`.

**M5 is stricter.** The lines of section 2 stay (no median of the way or the nose under −0.5° at `tS` 2.0, 2.5 and 3.0). On top of it:

- the nose is reported at `tS` 2.0, 2.5, 3.0, 3.5, 4 and 5 s, with the median, the worst tenth and how many lose more than 10°;
- **the run-on is judged on the rides that last 6 s in `off`: no stance and size with 8 or more such rides loses more than 3° in the middle at `tS` 4.** A surfer who turns further because he is already falling isn't a turn to keep.

**All other lines stay as they were.** Two readings are added, neither with a line: every count of "still up" a second time with the ride ended where the surfer stops standing (on a board under 4 m/s, 45° over or less than 0.3 of his weight on the feet for 0.1 s), because the game's fall test lets him lie on a board that has stopped for up to a second; and the falls in which the board gives way under a surfer who is still within 5° of upright.

| | What I expect now |
| --- | --- |
| M2, `sq` | No group with more balance falls and no ride lost. Medium 16 to about 14; the others the same or one fewer |
| M2, `both` | **Misses,** as before: the two in Snap, `big:s3:w13:none:left` and `tw-ride:none:left` stay lost, and of Medium's five at most three come back |
| M4 | Fewer gained than `sq1`: on Medium, turns, 1 to 3 more at 6 s; Compress and Crouch on Big the most |
| M5 | Both lines pass. Within 1° everywhere up to 3 s |
| M6 | No worse: the law now also waits after the stick in `footturn`. The front pump is still the likeliest |
| M7 | Today about 3.5 m/s, with the law about 2.5 |

## 6. The law changed once more: a board that has slowed

*2026-12-23, about 06:18 UTC, committed before any ride of this law was made. The change is the orchestration's: from the stand on the law does nothing until the stick was out or the speed felt was 6 m/s or more. After that it waits for a lean under 12° as before.*

**What I had read by then, of the law of section 5:** Medium seas 1 and 2 against today, 27 rides to 5 s. Balance falls 11 to 10, two rides saved and **one lost: `med:s2:w5:none:right` lasts today and falls at 3.92 s.** The law had added 1.2° at most in the first 1.2 s, before the stick, and nothing after it. So M2 was missed with that law, and that is why it changed. Big sea 1 was ridden and not read. Those three seas stay as an arm of their own, `sq2`.

**The arms now:** `sq` and `both` are this law, all rides new. Every line stays as section 5 has it.

**A check that follows from the rule and isn't chance:** every row of a ride is today's until the first tick on which the stick was out or the felt speed was 6 m/s. I count the rides that part before that; the number has to be 0.

| | What I expect now |
| --- | --- |
| M2, `sq` | No ride lost and no group with more balance falls. Medium 16 to about 14 |
| M2, `both` | Still misses, on the same rides as in section 5 |
| M3 | Few or none for `sq`; `med:s2:w5:none:right` is today's row for row or very near it |
| M4 to M7 | As in section 5 |

**`both` is dropped, 2026-12-23, about 06:44 UTC, before any ride of it with this law.** The orchestration's decision: the wetter board doesn't pass its own stability check (order 10), so the two together answer nothing that is asked now. The second half of M2 and its line in the table above are not ridden and not judged. What was seen of the pair is one Medium sea with the first law, and nothing is concluded from it.
