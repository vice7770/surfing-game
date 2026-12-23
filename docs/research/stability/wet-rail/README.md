# `?railWet=on` with the balance of today

*The builder (Claude Opus 5.6), 2026-12-23, for the orchestration's order 10 (`BRIEF.md`). The lines were written down before any switched-on ride was read (`REGISTRATION.md`, `8a63b3125`). The switch is `be4a2f1f0`, off by default. Nothing is merged and nothing is served.*

## The answer in five lines

1. **It doesn't pass. L2 misses:** over the 203 rides of the full report, balance falls go from 72 to 75 and the rides that last from 111 to 108. Nine rides that last today fall with the switch, and six that fall today last.
2. **It turns further, in every stance and to both sides:** the nose 1.5 s after the stick is 1° further round standing tall, 3° in Crouch, 4° in Compress. In Snap it is 15°, and there it is the body going over, not control.
3. **The bent legs are where it works:** Compress 9 → 7 balance falls of 34 with two saved and none lost, Crouch 8 → 8 with none lost. Standing tall loses five and saves one, Snap loses two and saves three, and two straight rides fall.
4. **December's fault is gone where the new balance steers, and still there where the older one does.** In Crouch and Compress the body stays within about a degree of today's furthest lean after the stick is let go. In Snap, and standing tall on a board under 6.5 to 8 m/s, it goes over.
5. **What would have to change:** the surfers the older balance still steers would have to go to the new one, which plans no lean the feet can't hold: Snap, and standing tall under 6.5 to 8 m/s. The wetter board only for the bent legs is the smaller step, but then the water would follow the stance, which real water doesn't. Neither was built or tried here.

## The lines

| | Line | Result | Numbers |
| --- | --- | --- | --- |
| L1 | The switch off is the owner's build | **Met** | The quick report of `3358c96f6` and of this branch: 26 of 26 rides equal in every field. Row for row, with one Canyon sea on top (`med:s1`): 28 of 28 files, 11,912 rows |
| L2 | No group with more balance falls, no lasting ride falls | **Missed** | Medium 16 → 21, the test wave standing 6 → 7, the test wave lying 9 → 9, Big 41 → 38. Nine lasting rides fall |
| L3 | Every regression has a cause | **Met, as an explanation** | 22 rides are worse by the rule (16 are better by the same rule turned round). Each is named below |
| L4 | Turned as far or further | **Met** | Every median above 0, in all stances and on both sides |
| L5 | After the let-go the body doesn't go past what the board holds | **Missed in Compress and Snap** | Past the bound for 0.1 s or more: standing tall 3 → 3 of 58, Crouch 11 → 7 of 32, Compress 9 → 13 of 32, Snap 6 → 10 of 25 |
| L6 | The swing isn't more often over 60°/s | **Missed** | 5 of 110 deep turns → 8 of 125. At 7 to 8.5 m/s 1 of 40 → 4 of 52, over 10 m/s 0 of 41 → 2 of 52 |
| L7 | No slower, straight rides the same | **Missed in Snap and on the straight rides** | Standing tall, Crouch and Compress within 0.2 m/s. Snap −0.75 m/s 2 s after the turn (7 pairs). Two straight rides that lasted fall, and three on the test wave are 0.3 m/s faster at 4 s |
| L8 | `tsc`, the touched suites, the whole suite | Met | `tsc` clean. The whole suite, once, on `1d5576b06` (no source file has changed since): 460 files and 4808 tests pass, 3 fail, and all three fail on the base as well: the two cues at planing speed on the peeling wave (`SurfZoneRunner.test.ts`) and one kept uniform (`keptUniforms.test.ts`) |

## L2: who falls

| | Rides | Balance falls | Last 5 s | Lost | Saved |
| --- | --- | --- | --- | --- | --- |
| Test wave, lying | 13 | 9 → 9 | 4 → 4 | 0 | 0 |
| Test wave, standing | 13 | 6 → 7 | 7 → 6 | 1 | 0 |
| Canyon, Medium | 42 | 16 → 21 | 24 → 19 | 5 | 0 |
| Canyon, Big | 135 | 41 → 38 | 76 → 79 | 3 | 6 |
| **All** | **203** | **72 → 75** | **111 → 108** | **9** | **6** |
| Steering, standing tall | 62 | 23 → 27 | 33 → 29 | 5 | 1 |
| Steering, Crouch | 34 | 8 → 8 | 22 → 22 | 0 | 0 |
| Steering, Compress | 34 | 9 → 7 | 21 → 23 | 0 | 2 |
| Steering, Snap | 34 | 28 → 27 | 2 → 3 | 2 | 3 |
| Straight | 39 | 4 → 6 | 33 → 31 | 2 | 0 |

The falls to the wave itself are the same in both (20), and no ride falls to the whitewater in either.

**Medium is ridden standing tall only** (that is the report's own choice), so its 16 → 21 says nothing about bent legs.

**Counted by wave, outside Snap, it looks worse than by ride:** the seven lost rides are on six waves (two of them on one), and the three saved are all on one wave, Big sea 2, wave 9. So the two saved in Compress are one wave's.

**How much of this is chance?** The single rides aren't chance, the total could be. The control is the switch off and the stick 1/60 s later. On Big's 120 steering rides it loses one and saves none (41 → 42 balance falls), and one falls 0.25 s or more sooner. On Medium's 28 steering rides, ridden to eight seconds, no fall moves by more than 0.1 s. The switch changes fifteen rides, so the losses and the savings are its doing. But nine lost against six saved is what a fair coin gives (two-sided p 0.6): the report shows that it isn't better, not that it is worse by three. The one ride the control loses is `big:s3:w3:compress:right`, one of the two in D below.

**Which balance has the command** (read after the lines, to find out why; `read.py who`). The rides fly on two balances. `waterPicture=face` plans the lean. The older one keeps Snap, standing tall below 6.5 to 8 m/s, and straight below 8 m/s. Counted by which one has the most of the turn (1.25 to 2.5 s after the stand):

| Steering rides | Rides | Balance falls | Last 5 s | Lost | Saved | Nose, 1.5 s after the stick |
| --- | --- | --- | --- | --- | --- | --- |
| The new balance | 116 | 38 → 38 | 68 → 68 | 2 | 2 | +2.2° |
| – standing tall | 48 | 21 → 23 | 25 → 23 | 2 | 0 | +1.0° |
| – Crouch | 34 | 8 → 8 | 22 → 22 | 0 | 0 | +2.7° |
| – Compress | 34 | 9 → 7 | 21 → 23 | 0 | 2 | +4.4° |
| The older one | 48 | 30 → 31 | 10 → 9 | 5 | 4 | +11.9° |
| – standing tall | 14 | 2 → 4 | 8 → 6 | 3 | 1 | +6.6° |
| – Snap | 34 | 28 → 27 | 2 → 3 | 2 | 3 | +14.8° |

## L3: every regression and its cause

22 rides are worse by the rule: nine that lasted fall, seven fall 0.25 s or more sooner, eleven have their lowest reserve more than 0.10 lower (some count twice). The report prints them as 27 lines. What the rows show is measured. The cause named over each block is what I infer from them. `why.py` and `ride.py` print them again.

**A. The older balance lets the body go over in the turn (Snap).** Ten rides, two of them lost. In nine of them the body leans 8 to 40° further than with the switch off, in the turn or in the half second after it, and the board with it. What I infer: the older balance goes for the lean asked, up to 50°, whatever the feet can hold. Today the board's own push back keeps the body at half of that; the wetter board lets it further, past what the board can carry. December found the same, and telling that balance about the softer board made it worse.

| Ride | Off → on | What the rows show |
| --- | --- | --- |
| `big:s1:w11:snap:left` | lasts → **falls at 4.82** | 0.25 s after the let-go the body leans 46°, not 34, and the board 38, not 26. The turn is 20° further round, and the board glides on with the slope up to 4° across. From 3.9 s it rolls the other way until it falls |
| `big:s2:w6:snap:left` | lasts → **falls at 3.50** | The body at 48°, not 32, the load at 2.0 times the weight. Speed drops from 10.4 to 6.8 m/s in a quarter of a second, the feet reach the sole's edge, and it goes over a second time |
| `big:s1:w11:snap:right` | 4.82 → 2.23 | Body 43 → 54° between 1.75 and 2.1 s, off 33 to 38 |
| `big:s3:w6:snap:right` | 3.55 → 2.27 | Starts at 6.5 m/s. Body 50 → 70° from 1.9 s, off 29 to 2 |
| `big:s2:w9:snap:left` | 3.05 → 1.95 | Starts at 5.8 m/s. Board 75°, body 55° at 1.9 s; off 50 and 41 |
| `big:s2:w9:snap:right` | 2.82 → 2.40 | Starts at 5.8 m/s. Board 43° over at 1.75 s, off 15; the nose swings at 150°/s, then the feet are at the edge |
| `big:s3:w3:snap:right` | 3.13 → 2.50 | Body 45°, board 44° at 2.0 s, off 29 and 26; thrown back over the other side |
| `big:s3:w3:snap:left` | 2.37 → 2.28; reserve 0.11 → 0.00 | The same fall in both, 0.1 s sooner and deeper |
| `big:s1:w9:snap:left` | 4.03 → 4.53, later; reserve 0.16 → 0.00 | Lasts longer, then goes over in the glide |
| `big:s3:w12:snap:left` | 4.28 → 1.50 | The board jumps from 6.6 to 10 m/s in 0.1 s, in both. With the switch it is 9° over to the wrong side just then, and the nose swings away at 142°/s. A matter of the moment, as far as I can tell |

Five of Big's Snap turns to the left were ridden again with the switch on for only a part of the ride (`parts.ts`). It is the turn that does it: with the water on the bottom up to the let-go alone they fall as with the whole switch (3.05, 1.95 and 4.57 s for the worse ones), with it from the let-go
alone nearly as without (5.02, 2.97 and 4.72). The two lost rides, ridden on to eight seconds with the switch off, fall at 5.33 and 5.45.

**B. The same on a slow board, standing tall.** Two rides, both lost.

| Ride | Off → on | What the rows show |
| --- | --- | --- |
| `med:s2:w5:none:left` | lasts → **falls at 2.72** | **December's fault, whole.** 3.5 m/s as the stick starts, 5 to 6 after it, the older balance all the way. The lean asked is back to 0° by 2.4 s, and the body goes on from 24 to 49°, the board from 27 to 48. Off, the body stops at 28° and comes back, and it still stands at 8 s. The switch in the turn alone is enough for the fall (2.73), and so is the switch from the let-go alone (3.15, and then the turn to the right falls too, which lasts with the switch off and on). That slow board stands near its edge |
| `med:s1:w6:none:left` | lasts → **falls at 4.47** | 4.7 m/s as the stick starts. The nose is 26° further round at 3 s, and the board runs at 5 to 6 m/s with the slope 10° across. There the new balance's own plan runs off to 53° the other way with no lean asked, then 61° back, and the body follows it. In no ride with the switch off does the plan do that. It is a weakness the code already names (`PLAN_LOST` in `waterPicture.ts`: the plan's "own gains can't always bring it back on a slow board", seen there at 3 to 4 m/s). The wetter board turned this one into the slope; that this is what set the plan off is inferred. Ridden on, the surfer with the switch off falls at 5.20 |

**C. A stalled board tips over at the end of the five seconds, a little sooner.** Six rides, three lost.

The board has lost the wave, runs under 5 m/s and rolls over slowly with nobody steering. That happens today too. What the switch does is bring it forward: the board rights itself less, so the same tilt grows sooner. Four of these rides were ridden on to eight seconds with the switch off (`parts.ts`, and `HOLD=8` for the straight ones), and all four fall within 0.4 s of the report's end.

| Ride | Off → on | What the rows show |
| --- | --- | --- |
| `med:s3:w2:hisway` | lasts → **falls at 4.93** | At 5.00 s the body leans 57° and the board 69° with the switch **off** too, at 1.0 m/s; ridden on, it falls at 5.40 |
| `med:s3:w8:hisway` | lasts → **falls at 4.68** | The same: 70° and 81° at 5.00 s with it off, at 0.6 m/s, on 0.08 of the weight; it falls at 5.03 |
| `med:s1:w6:none:right` | lasts → **falls at 4.70** | Off, 25° and growing at 5.00 s; ridden on, it falls at 5.25 |
| `med:s1:w10:none:left` | reserve 0.25 → 0.00 | 24 and 32° at 5.00 s; ridden on, **both fall at 5.12** |
| `med:s1:w11:hisway` | reserve 0.13 → 0.03 | 30 and 51° at 5.00 s, at 1.5 and 1.2 m/s |
| `tw-catch:snap:straight` | 3.67 → 3.28 | Off it goes over the same way 0.4 s later, at 2 m/s |

**D. Pressed harder in the turn.** Two rides, both last. For about 0.1 s near 1.65 s the feet carry more, and the knees' part of the reserve goes down with it. It is general: of the 106 turns standing tall, in Crouch and in Compress that get to 2.6 s, 88 press harder at their hardest with the switch on, by 0.05 of the weight in the median.

| Ride | Off → on | What the rows show |
| --- | --- | --- |
| `big:s3:w3:compress:right` | reserve 0.12 → 0.00 | 12.5 m/s, 2.07 times the weight on the feet, off 1.83 |
| `big:s3:w3:crouch:left` | reserve 0.25 → 0.14 | 12.6 m/s, 1.93 times the weight, off 1.67 |

**E. The feet go light at the sole's edge.** `big:s3:w13:none:left` lasts → **falls at 2.23**. It is the fall the bench found, at 11.5 m/s, with the new balance. After the press of the turn the load drops to 0.54 of the weight, off 0.78. The feet are at 13 cm from 2.10 s, and the board rolls back flat under a body that still leans 25°. The ride off goes through the same place with a reserve of 0.5 and gets away.

**F. It turns so far that it goes over the top of the wave.** `tw-ride:none:left` lasts → **falls at 4.28**. The nose is 15° further round at 3 s, the board climbs to the crest, and at 3.1 s the feet carry nothing. It lands leaning and never comes back.

## L4: how far it turns

The change since the stick (1.0 s after the stand), at 1.0, 1.5 and 2.0 s after it, the same ride off and on. Today's median, then the change:

| | Way over the ground, 1.0 s | 1.5 s | 2.0 s | Nose, 1.0 s | 1.5 s | 2.0 s |
| --- | --- | --- | --- | --- | --- | --- |
| Standing tall | 17° +0.9 | 38° +1.3 | 42° +1.6 | 18° +0.9 | 38° +1.1 | 44° +1.3 |
| Crouch | 18° +1.5 | 36° +2.4 | 38° +3.3 | 22° +1.4 | 42° +2.7 | 40° +3.5 |
| Compress | 21° +1.8 | 40° +3.9 | 40° +4.7 | 26° +2.3 | 42° +4.4 | 45° +5.3 |
| Snap | 11° +2.8 | 15° +12.9 | 24° +12.7 | 13° +4.5 | 16° +14.8 | 24° +13.4 |

Left and right agree within 1° in every stance but Snap (left 19°, right 9° at 1.5 s). Of 125 pairs still up 1.5 s after the stick, 104 have the nose further round and 10 less far. The full table by side: `out/read.txt`.

I expected 3 to 6° in Compress and got 4.4. I expected the same in Crouch and got less, 2.7. I expected 3 to 8° in Snap and got 15.

## L5: after the stick is let go

The body's lean, and the board's roll from the level, both toward the turn, as medians of the pairs that still stand (off / on):

| s after the let-go | Lean asked | Tall: body | board | Crouch: body | board | Compress: body | board | Snap: body | board |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 49° | 30 / 30 | 28 / 27 | 36 / 37 | 30 / 30 | 39 / 42 | 33 / 36 | 23 / 33 | 19 / 28 |
| 0.25 | 29° | 30 / 30 | 29 / 28 | 36 / 37 | 32 / 32 | 39 / 41 | 30 / 33 | 14 / 28 | 10 / 21 |
| 0.5 | 9° | 25 / 26 | 26 / 27 | 28 / 30 | 25 / 28 | 29 / 31 | 26 / 29 | 20 / 23 | 15 / 20 |
| 0.75 | 0° | 12 / 12 | 9 / 9 | 13 / 13 | 9 / 10 | 11 / 13 | 7 / 9 | 8 / 12 | 4 / 8 |
| 1.0 | 0° | 4 / 4 | 0 / 0 | 3 / 3 | 0 / 0 | 2 / 3 | 0 / −1 | 4 / 6 | 2 / 3 |
| 1.5 | 0° | 2 / 2 | 2 / 2 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 5 / 3 | 5 / 5 |
| Furthest lean | | 31 / 31 | | 38 / 38 | | 43 / 44 | | 33 / 38 | |
| Down within 1.5 s | | 4 → 5 | | 6 → 6 | | 8 → 6 | | 12 → 12 | |

- **The feet** press 0.3 to 1.9 cm closer to the middle in the turn, much as the bench found: at the let-go 6.7 → 5.5 cm standing tall, 10.0 → 9.7 in Crouch, 9.8 → 9.3 in Compress.
- **Compress misses its line, but it isn't December's fault.** The five that pass the bound and didn't before do so by 0.3 to 1.5°, for 0.15 to 0.27 s, and all five last. The body leans as far as the plan lets it, which today it doesn't always reach.
- **Snap is December's fault.** The body leans twice as far 0.25 s after the let-go (14 → 28°), with the older balance.

## L6 and L7: the swing and the speed

- **Swing.** All five Snap turns over 60°/s with the switch on, and the three with it off, are the older balance's. The rest are standing tall (off 2, on 2) and one Crouch turn on the test wave that falls in both. No Compress turn swings in either. Over 8.5 m/s the two that swing are Snap turns too. The largest swing's median goes from 19 to 25°/s.
- **Speed.** 1 s after the turn: standing tall +0.17 m/s, Crouch +0.02, Compress +0.03, Snap −0.08. 2 s after: +0.05, −0.03, −0.05, −0.75.
- **Straight rides** on Big and Medium are within 0.02 m/s in the median at every second. The two that fall are boards that have stalled under 3 m/s at the end of the five seconds (see L3, C).

## What isn't settled

- **Nothing here says whether the switch would pass with the new balance in command everywhere.** Where it has the command today, two are lost and two saved (116 rides), and the turn is 2° further. That is even, not better.
- **Medium says nothing about bent legs.** The report rides it standing tall only. All five of Medium's losses are there, or straight.
- **Snap's numbers may not matter for long.** The owner has settled that the held Snap goes, for the press of the back foot. The press wasn't ridden with the switch, and it is not in the owner's address.
- **Six of the nine lost rides fall today as well, just after the five seconds:** four of Medium's five (0.03 to 0.4 s later) and the two in Snap (0.33 and 0.45 s), measured by riding on to 8 s. Of the other three, `med:s2:w5:none:left` still stands at 8 s without the switch; `big:s3:w13:none:left` and `tw-ride:none:left` weren't ridden on. Counted to eight seconds, on the 33 Medium rides that were ridden that far, 31 fall today and 32 with the switch. That count wasn't registered, and it doesn't change the line's result.
- **The plan that runs off on a slow board** (`med:s1:w6:none:left`) is the new balance's own, and would need its own look before it is given the slower boards.
- **One control, on Big and on Medium's turns only.** The test wave had none.
- **Not looked at:** the feel, and the picture on the screen. No page was opened.

## What How the Surfer Moves needs

The page is on `claude/ride-everything`; these are the edits, not made here.

1. **"3.8m: the tilted board's grip"** (in the list of what was tried). Its last line, "Not passing your rule 9. The switch is kept, off.", stays true. Add after it: "Ridden again on 23 December with today's balance (`claude/wet-rail`, off): it turns 1° further standing tall, 3° in Crouch and 4° in Compress. In Compress two more surfers stay up and none is lost; in Crouch it is even. Standing tall five are lost and one saved, two straight rides fall as the board stalls, and in Snap the body still goes over after the stick. In all 75 fall, where 72 do today."
2. **"But the extra lean and turn come after you let go of the stick …"** in the same block describes the old balance. Add: "with the balance of 17 December this is gone in Crouch and Compress, and still so in Snap and standing tall on slow boards."
3. **"The hull can only right the board so far"** (the water on the hull). Add a test-switch note: "`?railWet=on` (off; `BoardBody.liftWetting`, `hullForces.ts` `RAIL_WET`): the tilted bottom wets up toward its low edge, so the board rights itself 16 to 39 % less at 20 to 30° of rail, and the feet press 0.3 to 1.9 cm closer to the middle in a turn. It acts from the moment the feet are down in the pop-up."
4. **The version line** at the top.

No line numbers of the page's functions move: the switch adds an option to `RideSession`, `SurfZoneRunner`, `SurfZoneSimulation` and `PhysicalMode`, and those files' later lines move by a few when this is merged.

## Other things found

- **The report refused the owner's own address.** `canyonHold=on` is built as `5`, and the report's build check read that as a switch that wasn't built. It now knows the one value (`BUILT_AS` in `scripts/stability-address.ts`). It changes no ride.
- **The switch acts from the moment the feet are down in the pop-up,** a few tenths of a second before the report's "stand". The waves, the take-offs and the moments of standing are the same in both arms, but at the stand the two boards already differ by about half a degree. My registration said only "standing".

## The files

- `REGISTRATION.md`, `address.txt` (the owner's 45 switches), `out/` (the readings and both reports' tables). The rides themselves are not in the repo.
- **Speeds are through the water** everywhere in this file.
- `tools/read.py <runs>` prints L1 to L7 and the control. `why.py <runs>` prints one row a regression, `ride.py <runs> <ride>` one ride's two timelines, and `parts.ts` rides with the switch on for only a part of the ride, or the stick one step later (`parts.py` reads it).
- To ride them again: `node dist/scripts/stability-report.mjs --mode full --address docs/research/stability/wet-rail/address.txt --out <runs>/off`, and with `--extra '&railWet=on' --out <runs>/on`, `DETAIL=on` in the environment, and a `--baseline` outside the repo.
