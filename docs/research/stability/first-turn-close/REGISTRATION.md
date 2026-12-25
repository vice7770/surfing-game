# Order 18: the held turn thrown back, and the weight forward out of the turn

*Claude (coordinator, surfer track), 25 December 2026, 10:47 UTC. Written and committed before any of these rides, the dry run included. The order is in the consult log (`claude/the-record` 14381f07c), the draft it approves is the last part of [README.md](README.md). Bench only: a pass gives the player a way of steering. Nothing in the game changes.*

## The question

On Medium the surfer meets the wave again too slowly after the first turn. In the stored rides a stick held on longer brought 0.4 to 1.0 m/s more to that moment, but nobody steered back, and 741 of 767 such rides were down by 4.4 s. Does the ride last longer if the player holds on until the wave is back and then throws the board the other way? And, as an arm of its own, does it last longer with the weight all the way forward between letting go and that moment?

## What rides

- **Seas:** nine of Medium and nine of Big (seeds 1 to 9), 11 periods each, the owner's start, one surfer a wave. Every hand of a wave is a copy of the same surfer, made at the pop-up.
- **Time:** watched for 8 s after the stand, a row every 0.05 s all the way.
- **Build:** the owner's build once the new foam is in it, joined with `?standRise=path`, at the owner's address of that moment. The two hashes and the address go into this file before the first counted ride.
- **Program:** `turn.ts` on `claude/stand-depth`, with the hands `…-throw` and `…-fore` added for this order.

Three stances, three hands each, the stick over 0.2 s after the stand every time:

| Stance | Letting go (as in all rides so far) | Thrown back | Weight forward |
| --- | --- | --- | --- |
| R2 alone from 0.2 s, today's rise | `r2-0.2` | `r2-0.2-throw` | `r2-0.2-fore` |
| L2 from the stand, new rise | `l2-0.2+path` | `l2-0.2-throw+path` | `l2-0.2-fore+path` |
| Pump: L2 from the stand, R2 on top from 0.3 s, new rise | `p3i-0.2+path` | `p3i-0.2-throw+path` | `p3i-0.2-fore+path` |

- **Letting go:** full stick toward the wave until the nose is 47 degrees round, then the middle; full the other way while the nose is past 67, toward the wave again under 47.
- **Thrown back:** full stick toward the wave until **the wave is back**, whatever the nose does. From then on exactly as above. So the stick goes full the other way until the nose is back at 67 degrees.
- **Weight forward:** exactly as letting go, with the trim all the way forward from the first moment the nose is 47 degrees round until the wave is back.
- **The wave is back:** the surfer's own crest is 4.5 m behind on Medium and 6 m on Big, later than 1.2 s after the stand and after the farthest point. The own crest is followed as in order 16: where the gauge goes over to another crest by more than 1.6 m at once, the own one runs on at its last pace.
- **The pump** is the bench's standard one since order 11 (R2 from 0.3 s). The draft quoted the numbers of R2 from 0.6 s. That is settled here, before any ride.

`straight` (nobody turns) rides along on every wave as the control.

## The lines

Each arm, thrown back and weight forward, is judged by itself against letting go, on the same waves of the same run.

1. **Up at 5 s: in no stance and on no size more than 2 fewer than with letting go.** That is six comparisons, 53 or so Medium and 36 or so Big waves each. One miss is a miss of the line.
2. **Up at 8 s: on more Medium waves than with letting go, under 0.05 by the wave, the three stances together.** For each wave the number of its three rides that are still up, then the sign test over the waves on which the two numbers differ, two-sided.
3. **Told, no line:** line 2 for R2 alone, because only that row speaks for the owner's game of today; line 2 on Big; near and fast at 4 s; the speed through the water when the wave is back; how far round the nose goes and how long it takes from the throw to 67 degrees; how the rides end; how many are up at every second from 2 to 8.
4. **A miss of line 1 or 2 closes the arm.** No second form: no other distance, no other angle, no other moment.

"Up" means neither fallen nor lost the wave (the crest 2 m past the surfer), as in every count of orders 15 and 16.

## What the stored rides already say (read today, no new ride)

- **"Held on" in order 16 was a stick held for 2 s.** It went to the middle 2.2 s after the stand, and on Medium the wave was back at 2.75 to 2.85 s. So the hand of this order holds about 0.6 s longer than any ride so far, and the board will go further round. When the wave was back the nose stood at 105 degrees with R2, 113 with L2 and 108 with the pump (letting go: 91, 95 and 87), and the body still leaned 24 to 32 degrees into the turn.
- **On Big the wave is back within 4.5 s on 13 to 19 of 36 waves only.** On the others the stick stays over that long, which no ride has tried.
- **Where letting go stands** (the owner's build of 24 December, no foam): up at 5 s with R2, L2 and this pump 16, 14 and 14 of 53 on Medium, 21, 22 and 13 of 36 on Big.

## What I expect

- **Thrown back: one chance in five that it passes** (I gave it one in three before I had read the point above). Line 1 is where I expect the miss, on Medium: the way out of a lean of 30 degrees takes about 0.7 s, and in that time the crest comes 1 to 2 m nearer.
- **Weight forward: one chance in ten.** It should give 0.1 to 0.3 m/s when the wave is back on Medium, and nothing on Big. I expect line 1 to hold and line 2 to miss.

## The build and the order of reading, 13:09 UTC, 25 December, before the first counted ride

- **The owner's game** since 12:50 UTC is `claude/ride-look-legs` 0e655c22f: the new foam, its shorter push and 54 switches.
- **What rides:** 41ffcdfc1 joined with the new rise 84bcecf1e (`claude/one-rise`). From 41ffcdfc1 to 0e655c22f only three texts of the settings differ; no line of the water, the board or the surfer does. The merge has one conflict, the first two import lines of `src/game/PhysicalMode.ts`: the one from three is the owner's build's, the one from `AttachedRider` is the rise's.
- **The program:** `turn.ts` at c897a58d8 (`claude/stand-depth`), its hands as committed there.
- **The address:** the owner's. A hand with `+path` rides it with `standRise=path`, the others exactly as it stands.

```
?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&fastRail=on&bothHeld=deeper&waterPicture=face&canyonLine=reef&legPace=feet&standRise=gentle&balanceKnees=off&foamLayer=steady&comeUp=quick&leanIn=quick&slowBoard=square&bodyMoves=clips&waterMood=bold&climbWater=board&boardGroove=on&boardDrops=on&backShape=human&fallView=steady&foamEngine=on&rollerToe=stage
```

- **Other numbers than before are expected for letting go.** The foam changes a ride from its first white water on, so the 16, 14 and 14 of 53 and the 21, 22 and 13 of 36 above are not the comparison. Letting go rides along on every wave.
- **Medium first, three seas at a time** (1 to 3, 4 to 6, 7 to 9), then Big the same way.
- **An arm stops early only on clear evidence:** after three or six seas of a size it is more than 2 fewer up at 5 s in one stance, and that stance alone is under 0.05 by the wave. Then line 1 is missed, the arm is closed and its hands are left out of the seas that follow. Otherwise both lines are read after nine Medium seas.
- **An arm that misses line 1 or line 2 on Medium doesn't ride Big.** Then the part of line 1 that asks about Big stays unanswered, and the result says so.

## 15:06 UTC, 25 December: the held turn thrown back is closed, after three Medium seas

Read at 14:11 UTC with Medium seas 1 to 3 in, 16 waves with a surfer up (`tools/throw18.py`). The orchestration counted the same from the raw rides with a reader of its own.

| Up at 5 s, of 16 | Letting go | Thrown back | Chance |
| --- | --: | --: | --: |
| R2 alone, today's rise | 6 | **0** | 0.031 |
| L2, new rise | 6 | **0** | 0.031 |
| The pump, new rise | 6 | **0** | 0.031 |

- **Line 1 is missed in all three stances, each beyond chance.** By the order of reading above the arm is closed. Its hands are left out of the later seas and Big isn't ridden, so the part of line 1 that asks about Big stays unanswered. No second form.
- **The first half of the idea holds.** When the wave is back the board has 5.7, 5.9 and 6.1 m/s through the water (R2, L2, pump). With letting go it is 4.6, 4.5 and 4.6.
- **The held turn winds itself up** (`tools/before18.py`). On 36 of the 45 rides that meet the wave again the nose is past 67 degrees then, so the stick really goes the other way. Half a second earlier these surfers lean 32 to 35 degrees, at the throw 41 to 53, and for another 0.2 s the lean goes on growing.
- **14 of the 36 were going down already:** they are down within 0.1 s, and their balance bar falls from 0.35 to 0.15 in the tenth of a second before the throw. 33 are down within half a second, the last one after 1.0 s. No nose comes home.
- **Weight forward** rides on alone. It is read by lines 1 and 2 after nine Medium seas.

## 17:15 UTC, 25 December: the weight forward is closed, after nine Medium seas. Order 18 is over

Read at 17:15 UTC with all nine Medium seas in, 53 waves with a surfer up (`tools/throw18.py`; a second count from the raw rides gives the same numbers).

| Medium, of 53 | Up at 5 s, letting go | Weight forward | Chance | Up at 8 s, letting go | Weight forward |
| --- | --: | --: | --: | --: | --: |
| R2 alone, today's rise | 16 | 18 | 0.500 | 6 | 4 |
| L2, new rise | 14 | 13 | 1.000 | 1 | 2 |
| The pump, new rise | 14 | 16 | 0.625 | 2 | 1 |

- **Line 1 holds:** nowhere more than 2 fewer up at 5 s.
- **Line 2 is missed:** up at 8 s in the three stances together 9 → 7 of 159, more on 2 waves and fewer on 4, chance 0.688. So the arm is closed. No second form.
- **Big isn't ridden,** as fixed before. The part of line 1 that asks about Big stays unanswered.
- **Why it does nothing:** when the wave is back the board is no faster (R2 4.4 → 4.5 m/s, L2 4.9 → 4.9, pump 4.8 → 4.9). Before the rides I expected 0.1 to 0.3 m/s, line 1 to hold and line 2 to miss.
- **For R2 alone,** the owner's game of today: up at 8 s 6 → 4, more on no wave, fewer on 2.
