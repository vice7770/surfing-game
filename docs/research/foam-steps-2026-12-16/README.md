# The foam layer held steady between two steps (`?foamLayer=steady`)

*The builder (Claude Opus 5.5), 2026-12-16, on `claude/foam-steps`. The order is [ORDER.md](ORDER.md).*

## What I expect, written before any ride with the switch on

| Line | The bar | What I expect |
| --- | --- | --- |
| 1 Jumps of the reading, ≥ 0.8 m/s in a step | at most 0.2 in 1,000 | met: 0.05 to 0.15. What stays: a lens's crest found up to 2 m away in one step |
| 2 The layer under the board, ≥ 3 cm in a step | at most a tenth | close: the toe is blunt (a quarter ellipse), so a board passing it at 2 m/s can still meet 3 cm |
| 3 Falls before 2 s, `B0ta`, the seven waves | at least 15 fewer than 72 | met, 20 to 30 fewer: sea 2, 3, 8 and 10 most of theirs; sea 5 least, there the stand itself goes wrong |
| 3 The same, all other waves | at most 3 more than 93 | 0 to 3 more. The layer will be thicker where one crest was cut into pieces, and nothing was asked of the riders there |
| 4 Rides that never meet the foam | the same in every number | met |
| 5 Switched off | the same | met |
| 6 The look | not thinner, later or shorter | met: his foam (`foamBody=band`) is drawn from the lenses, which do not change; only the surface under it moves, by a quarter of the layer's thickness |
| 7 Cost | at most 0.1 ms a step | met, about 0.03 ms |

## Where the steps come from (switch off)

The layer under the board and the reading, step by step, with each step's table before and after it. A step is put down to
the one part of the lens that moved it most.

| What moved it, ten Big seas, `B0ta`, 201,479 steps | Layer, ≥ 3 cm | Reading, ≥ 0.8 m/s | With the switch: layer | Reading |
| --- | --- | --- | --- | --- |
| `alongCrest`'s shoulder at a run's end moves along the crest | 79 | 73 | 0 | 0 |
| The front edge (the toe) passes the board | 21 | 135 | 32 | 3 |
| Four seats: the old run finds none for a step, or a lens comes or goes for want of one | 16 | 15 | 0 | 0 |
| The front finds its crest up to 2 m away | 4 | 9 | 9 | 13 |
| The layer hardly changes (under 1 cm): the reading point itself moves up or down in its lowest third, where all its speed change sits | 0 | 41 | 0 | 17 |
| A lens starts, ends or is cut off (gone, other column, other lens) | 9 | 1 | 0 | 0 |
| The lens's length | 3 | 0 | 0 | 0 |
| Another lens overtakes it | 2 | 6 | 0 | 0 |
| Not from the layer | 0 | 4 | 0 | 0 |
| **All** | **134** | **284** | **41** | **33** |

Two things make most of them.

- **One crest carries several wave numbers.** The front starts a new wave wherever a crest breaks again. The table lays each
  number's lenses in a run of its own, with a 5 m shoulder at both ends, in one of four seats. So a crest that is broken from
  side to side is thinned where its pieces meet. When a piece gains or loses a column, the shoulder beside it moves at once.
  When a fifth piece is born, one of the old runs loses its seat for that step.
- **The front edge has no thickness but full speed.** The thickness goes to zero there as a quarter ellipse does, upright, while
  the share of the foam's speed does not depend on it.

The ramp, `joinedAt`, the change from active to shedding, the length at birth and the clip at half the depth hardly count.

## What changed

**Part A, the thin end** (`lensFill`, `applySteadyLens` in `src/physics/PhysicalSurfWater.ts`). A lens counts by the square of
the share of the board's floating draft that it fills. The draft is 0.12 m: the water the standing board and its rider displace,
75.5 kg over 0.6 m² of planform. It holds for everything the lens does at a point: flow, air, and what the hull's entry and
froth read. A thin lens is read by its mean over the height, because its shear layer is then a centimetre or two.
*Try 1* was a straight share of 0.06 m, the board's thickness. It took sea 5 from 63 jumps to 51 and sea 3 from 43 to 42: the
upright toe still passed the reading point in one step. *Try 2* is the one above.

**Part B, between two steps** (`src/wave/steadyFoam.ts`, used by `SpillingRoller.writeTable`; one try). The layer is laid along
the crest, whatever its wave numbers, and it is kept from step to step. Each column's layer is carried with its crest. Its scale,
thickness, length and speed go over to the lenses' no faster than a run's end passes by: the shoulder's slope times the speed at
which the break runs along the shore (1.22 times the breakers' own). Each run sits in one seat.

The lenses themselves do not change, so his drawn foam does not. The drawn water surface is read from the same table, on the
processor and on the card, so drawn and felt are still one. The online rooms keep the switch off.

## The front edge (the second review's finding)

**It is covered, as a jump in space.** Part A makes the foam's share go to zero with its thickness, so a board that crosses the
edge meets no step of speed, whether the edge moves or the board does. Part B alone would cover only the steps in time.

The ride named: recorded sea 10, wave 1, `line0.8-40-4R`, rows 104 to 105, where the board leaves the toe.

| | Layer under the board | The reading |
| --- | --- | --- |
| Switch off | 8.6 mm, then none | 7.07, then 11.47 m/s: 4.40 in one step |
| Switch on | 19.9 mm, then none | 10.98, then 11.10 m/s: 0.13 in one step |

At 8.6 mm the layer used to count in full, in the hull's water as in the reading. Now it counts for (8.6 / 120)², half a percent, and
at 19.9 mm for 3 percent. The ride is no longer the same one by then, but it leaves the toe on the same row. Every crossing of an edge in the rides:

| Ten Big seas, `B0ta` | Crossings | The reading's change in that step, mean | Worst | 0.8 m/s or more |
| --- | --- | --- | --- | --- |
| Switch off | 380 | 0.92 m/s | 5.41 m/s | 139 |
| Switch on | 256 | 0.11 m/s | 1.47 m/s | 3 |

The 3 left are stalled boards on sea 6 wave 3, with the foam's front passing at 8 m/s: 13 cm of the layer in one step.

The thickness itself still starts upright, so it can still go from nothing to 3 to 8 cm in one step. That is why line 2 fails
(below). The second review's other point holds as written: the code it names is the switched-off path, which is unchanged.

## The lines

The same 672 rides on the ten recorded Big seas, switch off and on.

| Line | The bar | Switch off | Switch on | |
| --- | --- | --- | --- | --- |
| 1 Jumps of the reading, ≥ 0.8 m/s in a step | at most 0.2 in 1,000 | 284, 1.41 in 1,000 | 33, **0.17 in 1,000** | met, narrowly (seas 6 and 7 alone: 0.54) |
| 2 The layer under the board, ≥ 3 cm in a step | at most a tenth: 13 | 134 | **41**, under a third | **failed** |
| 3 Falls before 2 s, the seven waves | at least 15 fewer than 72 | 72 | **2** | met by the letter, not in spirit (below) |
| 3 The same, all other waves | at most 3 more than 93 | 93 | **69** | met; the 24 fewer are two waves where he no longer stands |
| 4 Rides that never meet the foam | the same in every number | | 63 of 63 the same | met |
| 5 Switched off | the same | | 26 of 26 rows of the quick run equal the baseline's; type check clean; 289 tests pass | met |
| 6 The look | not thinner, later or shorter, no more flicker | | the same to 0.002 of a percent of white | met |
| 7 Cost | at most 0.1 ms a step | 0.23 ms for the table | 0.25 ms | met: 0.02 ms more |

**Line 2, why it fails.** 32 of the 41 are the front edge passing the board. A lens is a quarter ellipse, upright at its toe, so a
thickness of 3 to 8 cm stands there from one step to the next. Part A takes away what such an edge does, not its shape. To
meet the line the lens would need another profile, and that is his foam's drawn shape. The other 9 are the front finding its crest
a metre or two away.

**Line 4.** Seas 1, 2 and 3, 240 rides. 63 have no foam within 3 m of the board and none on the line the wave gauge reads (56 m ahead and
behind): all the same in every number. 47 more have none within 3 m: 41 are the same, and 6 differ only after the gauge, which the bot steers by,
has read the surface under foam elsewhere. No ride differs before one of the two.

**Line 6.** One Big wave at the owner's look, 26 s, 781 frames from each of two cameras, off and on
([side by side](look-off-on.jpg)). White share of the water: 5.796 and 5.794 % (high view), 17.778 and 17.776 % (near view).
Flicker, the mean of a pixel's way there and back over three frames: 0.6172 and 0.6173, 1.2821 and 1.2826 of 255. I looked at the
frames with the widest gap and cannot tell them apart.

**Line 7.** Sea 5's lenses, 2,200 steps, three rounds each, on a machine with seven other programs: 0.23 ms off (0.22 to 0.24), 0.25 ms on
(0.24 to 0.26). The reading's own extra sums at each water point were not timed.

### Line 3: what the player would see where the take-off goes

The bot presses stand-up when the cue lights. The cue (`cueLater=on`) asks for 3.6 m/s through the water. On four of the seven
waves the cue lit only because the layer blinked off or had a hole under the board: on sea 5, waves 5 and 6, the foam went
0.29, 0, 0.29 m in three steps. With the switch on those holes are gone, so the cue does not light, and the bot never stands.
Those 48 rides are not falls saved. So every wave that lost its take-off was also ridden with the stand-up pressed at the same moment as
before:

| Sea, wave | Switch off: falls before 2 s | On, the bot waits for the cue | On, stand-up pressed at the same moment |
| --- | --- | --- | --- |
| 2, wave 11 | 12 of 12, 0.4 s after standing | no cue, never stands | 12 fall in the pop-up itself |
| 3, wave 10 | 10 | 1 | the same press (the cue does not move): 1 |
| 5, wave 4 | 12 of 12, 1.2 to 1.6 s | no cue, never stands | 12 stand and fall at 1.1 s |
| 5, wave 5 | 12 of 12, 0.8 to 1.4 s | no cue, never stands | 12 fall in the pop-up itself |
| 5, wave 6 | 12 of 12, 1.0 s | no cue, never stands | 12 fall in the pop-up itself |
| 8, wave 4 | 5 of 12 | cue 0.32 s later; all 12 lose the board in the pop-up | **0: all 12 stand, for 3.7 to 7.8 s** |
| 10, wave 1 | 9 | 1 | the same press: 1 |
| **The seven together** | **72** | 2, and 60 that never stand | **50, of which 36 before he stands** |
| 6, wave 9 | 12 of 12, 0.2 s | cue 0.73 s sooner; all 12 lose the board in the pop-up | **0: all 12 stand and are still up at 5 s** |
| 7, wave 4 | 12 of 12, 0.8 to 0.9 s | cue 0.25 s later; all 12 lose the board in the pop-up | 12 lose the board in the pop-up |
| **All ten seas** | **165** | 71, and 84 that never stand | **131, of which 48 before he stands** |

- **(a) Why he stays lying.** On sea 2 wave 11 and all three waves of sea 5 the cue never comes. The stand is not refused: the
  button works without the cue. On sea 8 wave 4, sea 6 wave 9 and sea 7 wave 4 the cue comes at another moment, a worse one: the pop-up starts
  and he loses the board 0.5 to 0.7 s into it.
- **(b) How the foam carries him.** He lies 2 to 4 m ahead of the crest, three quarters up the face or higher (sea 5 wave 5: 6.6 m ahead, a third up), and goes
  at the wave's speed:

| Sea, wave | Off: lying in the foam | On: lying in the foam | On: over the ground, mean and top | On: through the water, mean |
| --- | --- | --- | --- | --- |
| 2, wave 11 | 0.2 s, then stands | 3.0 s, until the bench stops looking (19 s) | 6.0 and 7.3 m/s | 0.7 m/s |
| 5, wave 4 | 0.6 s | 9.9 s | 8.1 and 9.5 m/s | 0.5 m/s |
| 5, wave 5 | 2.6 s | 5.8 s, until the bench stops looking | 6.2 and 7.5 m/s | 0.8 m/s |
| 5, wave 6 | 3.9 s | 5.5 s | 6.5 and 7.7 m/s | 0.8 m/s |
| 8, wave 4 | 1.4 s | 1.9 s | 6.6 and 7.6 m/s | 2.0 m/s |
| 6, wave 9 | 7.5 s | 6.8 s | 7.4 and 8.2 m/s | 1.0 m/s |
| 7, wave 4 | 2.4 s | 2.6 s | 6.2 and 8.1 m/s | 1.7 m/s |

- **(c) The same press.** The table above. In thick foam he still falls: the board goes as fast as the foam, so it has no speed
  through the water, lies 13 to 19 cm deep and does not plane. Where the foam is thin (sea 8) the steady layer carries the stand well.
- **(d) The other take-offs.** Over all ten seas he stood on 56 waves before. On 49 he still stands, with the cue at the same step. On 7 he no longer
  does, the seven above without seas 3 and 10. On none does he stand where he did not before. Of the 49 waves outside the seven, 47 keep their
  take-off; the two lost, sea 6 wave 9 and sea 7 wave 4, used to end in a fall within 0.9 s.

**So line 3 is met by its letter and not in its spirit: by the cue, the switch turns one good take-off into none.** On sea 8 wave 4
7 rides lasted 3.4 s or more before, and now none stands. The loss is the cue's, not the water's: with the old press all 12 stand and last. By the
same press the gain is 22 falls on the seven waves (72 to 50: seas 3, 8 and 10) and 34 over all seas (165 to 131). Sea 2 and sea 5 gain
nothing: there the stand itself goes wrong, in foam that is really there. What it would take: a cue that does
not take its moment from where the foam happens to be thin. That is the surfer track's question, and nothing was built for it.

### Today's balance (`zero`), Medium and Practice: told, not judged

| Sea, balance | Take-offs kept | Falls before 2 s | Never stand, switch on | Jumps in 1,000 steps | Seconds standing (at most 5 a ride) |
| --- | --- | --- | --- | --- | --- |
| Big, ten seas, `B0ta` | 49 of 56 | 165, then 71 | 84 rides | 1.41, then 0.17 | 2,947, then 2,905 |
| Big, ten seas, `zero` | 49 of 56 | 160, then 81 | 84 rides | 1.59, then 0.43 | 2,746, then 2,670 |
| Medium, seas 1 and 3, `B0ta` | 10 of 10 | 12, then 12 | 0 | 0.54, then 0.24 | 544, then 538 |
| Medium, seas 1 and 3, `zero` | 10 of 10 | 17, then 17 | 0 | 0.42, then 0.34 | 434, then 433 |
| Practice, seas 1 and 2, `B0ta` | 11 of 11 | **20, then 5** | 0 | 4.98, then 1.92 | 538, then 575 |
| Practice, seas 1 and 2, `zero` | 11 of 11 | 16, then 5 | 0 | 4.86, then 1.90 | 518, then 561 |

On today's balance the seven waves go from 55 early falls to 0, with the same 60 rides that never stand, so 7 are true gains (seas 3 and 10).
The rest of Big goes from 105 to 81, the 24 being the same two waves.

**Practice gains most clearly:** 15 of 20 early falls go, and every take-off stays. But 1.9 jumps in 1,000 steps are left there. On sea 1, 35 of 44 are
the board bobbing in a layer that hardly changes: the lens's speed change sits in its lowest third, 6 cm of a 20 cm layer. That is the lens's
shape, not a change between two steps, and it was not touched.

## What I did not check

- **The stand in thick foam.** Why the pop-up fails there (seas 2, 5 and 7) was not looked into.
- **A live sea with the switch on.** The rides replay each sea's recorded lenses through the new layer. Switched off, the replay gives
  the recorded table value for value. The films ran live, but nobody rode in them.
- **The card's own numbers.** The card reads the same table as before; its tests pass, and no value was read back from it.
- **Other looks.** The film is at the owner's look (`foamBody=band`, `foamAlbedo=on`). Looks that draw the foam from the table itself would
  show the steadier layer, and were not filmed.
- **A state handed over in mid-sea.** The kept layer is not in the state: the first step after it takes the lenses as they are.
- **The air at the lens's edge.** Inside the lens the plume's air lightens the hull's entry, outside it does not. That small step is as before.
- **Feel.** Nobody has played it.

## Docs this touches

None is wrong while the switch is off. If it is accepted: *How the Surfer Moves* (the reading of the water, and the falls it puts down to the
foam), and the pickup's table of switches, both on `claude/ride-everything`.
