# Work order for Codex: a steep pocket on the Canyon (2026-12-15)

> **Since 2026-12-15, about 19:07 UTC, this is Claude's work again, at the owner's word.** Codex's first pass is
> `codex/canyon-pocket` 160b5df9. The second pass is on `claude/canyon-pocket`, with its own order
> (`docs/research/canyon-pocket/second-pass/BRIEF.md`). The goal and the 23 objectives below still hold.

*Written by the Claude coordinator (Opus 5.5), 2026-12-15, at the owner's request. Codex owns this work from here. No
Claude builder is on the waves; Claude's side works on the surfer. **Second version**, about 17:17 UTC: every objective
now has a number, and the peaks' names are corrected. The first version named the wrong peak to start on. Today's values
in objectives 2, 3 and 5 were completed at about 17:25 UTC; no target changed.*

## The goal

**On a small Canyon wave, a surfer stays beside the foam and does what the surfer in the owner's video does: pumps for
speed, turns at the bottom, turns at the top, and cuts back to the foam.**

The owner's words, 2026-12-15, about [the video](https://www.youtube.com/shorts/AOn516uOrTY):

> "the video I posted the wave is rather short but the surfer is able pull all tricks in the simple wave, the game right
> now no wave can generate that type of acceleration."

> "we have to code Canyon to support this"

In the video the foam stays right behind the board. The surfer rides the few metres of steep face just ahead of it. Those
few metres are **the pocket**, and the Canyon has none today. Codex builds the wave's part. The surfer's part, the balance
and how fast the board turns, is Claude's.

**What each move needs from the wave:**

| Move | What the wave has to give |
| --- | --- |
| Stay beside the foam | Foam that moves along the wave at a speed a surfer can follow |
| Pump: up and down the face about once a second, from a third to four fifths of its height | A face that is steep from low to high, not only half-way up |
| Turn at the bottom | A smooth curve into the flat water, so the nose doesn't dig in |
| Turn at the top | Steep water close to the top, with no kick there |
| Cut back to the foam ([the owner's second video](https://www.youtube.com/shorts/sGwokounfBQ)) | A gentler face further out to turn on, and the steep part waiting beside the foam |

## The objectives

All of them have to be met, on Practice, Medium and Big, over at least 30 waves each, unless the line says otherwise.
"Ahead" is metres along the wave from the front of the foam. "Today" is measured (see "What the Canyon does today").

**The shape of the pocket**

| # | Objective | Target | Today |
| --- | --- | --- | --- |
| 1 | Steep beside the foam | Slope half-way up the face, median: 40° or more at 2 m ahead, 35° at 4 m, 28° at 6 m | 20°, 19°, 19° |
| 2 | Steep from low to high | At 2 m and 4 m ahead, 30° or more everywhere between 25 % and 80 % of the face's height | About 15° at 25 %, 17 to 18° at 80 % |
| 3 | A smooth bottom | The face bends into the flat water over a radius of 2 m or more. A board is about 1.8 m long | 9 to 11 m |
| 4 | A gentler face further out | The slope falls off steadily from 6 m, and is within 2° of today's by 12 m | 18° at 12 m |
| 5 | Never too steep | Never over 55°, never folding over. No tube and no thrown lip | Practice: under 28° in 99 % of readings, 33° at most. Big: 7 % of readings over 30°, 41° at most |

**Where it is and how long it lives**

| # | Objective | Target | Today |
| --- | --- | --- | --- |
| 6 | It stays beside the foam | Its steepest place is 1 to 4 m ahead of the foam for 80 % of its life or more | No pocket |
| 7 | A surfer can follow it | 18 to 32 km/h over the ground for 80 % of its life or more. It never stops for over 1 s and never jumps over 3 m | Start peak, going right: 28 km/h on Practice |
| 8 | It lasts | Full strength by 5 s after the foam starts, then for 80 % or more of the rest of the foam's run. On Practice, 6 s or more (median): room for five or six pumps | The foam there runs 47 m in 13 s |
| 9 | Most waves have it | 80 % or more of the waves that break on that arm | None |
| 10 | The surfer can get into it | After a normal take-off, a surfer who turns along the wave reaches it. Report how many standing rides reach it, how soon, and how long they stay | Not measured |
| 11 | Right and left | First the start peak going right, where the game starts the surfer. Then one left | – |
| 12 | Every sea | Practice comes first: it is the size the owner's game starts on. Also no faults at low and high tide, or with wind | – |

**What it gives the surfer**

| # | Objective | Target | Today |
| --- | --- | --- | --- |
| 13 | Speed | A board 2 to 5 m ahead of the foam, 45 to 60° off straight down, at 20 km/h, gains 3 km/h or more each second. From the slope alone, with no hidden push. Show the drag beside it | About nothing (worked out from the slope) |
| 14 | The surfer can stay ahead | A board riding along the wave in the pocket, without pumping, keeps at least the foam's speed for the pocket's whole life | Not measured |

**What must not get worse**

| # | Objective | Target |
| --- | --- | --- |
| 15 | No kicks | The pocket's strength changes by 2 % of full or less in one 1/60 s step, also when foam arrives. Seen from a point moving with the crest, the surface moves 4 cm or less in a step. The last try kicked boards by 13 to 38 cm |
| 16 | The water is kept | The volume of each section within 0.5 % of the sea's. The crest's and the trough's heights within 2 cm |
| 17 | One water | What is drawn and what the board feels agree within 1 mm. The water's upward speed at the surface matches the moving surface's within 0.1 m/s |
| 18 | The take-off | No worse than with the switch off: catches, stands, falls within 2 s of standing, boards lost in the pop-up |
| 19 | The riding | `npm run report:stability`, switch on against off: every regression explained, and none caused by a kick from the water. A regression is a ride that lasted and now falls, a balance fall 0.25 s or more sooner, or a lowest balance reserve down by more than 0.10. Report the turn's speed beside the falls |
| 20 | The look | No step where the pocket meets the foam. The roller, the small curl, the foam band and the spray stay on the crest as it leans. The colour stays. Check the owner's camera, the ride camera and the beach |
| 21 | Frame rate | 60 fps at every graphics setting at the owner's address on the M4 Pro, with the sea at 0.99 of real time or more |
| 22 | Off means off | With the switch off, the water and the states are byte-identical on the Canyon, the pool and the reef. Never on in online rooms |
| 23 | Both sides measure the same pocket | A read-only function that gives, for a wave and a place: the foam's front, the pocket's place, its strength and its slope. Claude's ride tests will use it |

**If two of them conflict:** 13 (speed), 15 (no kicks) and 18 (the take-off) come first. A 35° pocket that gives speed and
doesn't throw the surfer beats a 45° one that does. If an objective can't be met, keep the best version behind its switch
and say which one and why. Don't move a target after seeing the result.

**Not objectives:** a tube, a thrown lip, a push on the board, the surfer's code, the pool, the reef, the beach.

**The last test is the owner's.** One ride on Practice: three pumps beside the foam that gain speed, a bottom turn, a top turn and
a cutback to the foam. It also needs Claude's side, because today the board starts to turn about half a second after the
stick. So it isn't a pass line for this order.

## Why a steep face gives speed

Riding along the wave, 45 to 60° off straight down, the slope has to beat the water's drag. A flat board loses about
6.25 km/h each second.

| Slope of the face | Speed gained each second |
| --- | --- |
| 20° | −0.2 to +2.3 km/h |
| 30° | +2.6 to +6.2 km/h |
| 40° | +5.1 to +9.8 km/h |

## What the Canyon does today

Measured 2026-12-15 on the owner's game and address, on the processor's sea
([`docs/research/canyon-pocket/`](../../research/canyon-pocket/TODAY.md)). Two seeds at Practice, one each at Medium and
Big, 120 s of sea each.

**There is no pocket.** The face beside the foam is as gentle as the face 12 m away. The slope half-way up, median:

| Metres ahead of the foam | 0 | 2 | 4 | 6 | 8 | 12 |
| --- | --- | --- | --- | --- | --- | --- |
| Practice | 20.0° | 19.5° | 19.1° | 18.7° | 18.3° | 17.4° |
| Medium | 20.7° | 20.0° | 19.5° | 19.0° | 18.6° | 18.2° |
| Big | 20.3° | 19.8° | 19.3° | 18.9° | 18.4° | 17.8° |

**On Big, whole waves sometimes stand up.** About 7 % of the readings there are over 30°, up to 41°, and just as often 12 m
from the foam as beside it. On Practice and Medium it is 0.1 %. So work out the lean from the slope that is missing, not as
a fixed amount, or Big will go over objective 5's limit.

**The foam's speed depends on the arm.** Right and left are the surfer's, facing the beach: right is −x, left is +x. The
game starts the surfer at x −122, beside the start peak. "Too fast" is over 7.5 m/s along the wave, about 32 to 35 km/h over the
ground.

| Arm (its group in `SpillingFront`) | Where, x | Foam's speed over the ground: Practice / Medium / Big | Its run on Practice | Seconds too fast, Practice |
| --- | --- | --- | --- | --- |
| **Start peak, right** (1) | −112 to −179 | 28 / 23 / 27 km/h | 47 m in 13 s | 10 % |
| Start peak, left (2) | −112 to −57 | 45 / 38 / 41 km/h | 43 m in 3.7 s | 84 % |
| The bowl, left (0) | −56 to −10 | 24 / 27 / 28 km/h | 34 m in 13 s | 0 %, but it stops for 27 % |
| Middle peak, right (5) | 41 to 18 | 22 / 21 / 41 km/h | 22 m in 13 s | 0 %, but it stops for 47 % |
| Middle peak, left (6) | 41 to 76 | 28 / 30 / 49 km/h | 17 m in 2.8 s | 31 % |
| Far peak, right (3) | 121 to 64 | 27 / 30 / 35 km/h | 35 m in 7.5 s | 25 % |
| Far peak, left (4) | 121 to 178 | 24 / 27 / 31 km/h | 40 m in 12 s | 7 % |

- **Start with the start peak, going right.** The surfer starts there, its foam runs the longest, and it moves at a speed
  a surfer can follow.
- **For the left,** compare the bowl and the far peak's left, which already move at a speed a surfer can follow, with a
  slower left from the start peak (option D below). Choose by the numbers.
- Each crest's foam starts in several separate pieces that join up. `chain.py` links them by its own rule, so read these
  speeds as rough.

**Why the water has no pocket** (W5, `claude/wave-top`, `docs/research/water-physics/notes/w5-top-of-wave/answer.md`):
- The sea is a grid with one height per cell. Its equations (Madsen–Sørensen, `src/wave/BoussinesqSolver.ts`) make a round
  crest and a face of about 20° on their own. Finer cells, the breaking rule and the wind don't change that.
- The steepest wave any sandbar and breaking rule has given on this water is about 25 to 26°. The moments over 30° on Big
  (above) are whole waves, not a pocket.

**The pool has one, by formula** (`src/wave/pool/PoolWave.ts`, your Peeling tube). On the 1.5 m wave:

| Metres ahead of the curl | Slope half-way up | At 25 % and 80 % of the height | Bottom's radius | Speed gained each second (worked out, not ridden) |
| --- | --- | --- | --- | --- |
| 2 | 51° | 47° and 46° | 0.8 m | +13 km/h |
| 4 | 42° | 38° and 36° | 1.2 m | +7 km/h |
| 6 | 33° | 29° and 28° | 2.0 m | +3 km/h |
| 8 to 10 | 26 to 22° | 23 to 20° | 3.0 to 4.1 m | under +1 km/h |

It is a good pattern for the slopes. Don't copy its bottom: the bend is tighter than a board is long.

## What was tried, and why it failed

| Round | What it did | What happened |
| --- | --- | --- |
| Breaking rule (`docs/research/canyon-bar-break/`) | New start and stop of breaking on the bars | 20 to 26° at the start of the break, back to about 18 to 20° within 2 s. The owner chose `vb` |
| W3, the steepest wave (`claude/steep-takeoff`) | The steepest bar and breaking this sea allows | About 25°. 11 of 46 waves stood up against 2 of 39, and 10 of those 11 fell within 5 s |
| W5, a real wave's top (`claude/wave-top`, `?crestShape`) | A real crest's shape laid over the sea's, drawn and felt | One water, but it failed: 141 stability regressions, fewer stands, boards slower at the top |

**What W5 teaches.** Each of these has to be avoided:
1. **It switched on and off inside one step.** 946 crests lost more than 30 % of their shape in a single 1/60 s step, 386
   of them because foam arrived. That kicked the water by 0.13 to 0.38 m at the crest.
2. **It raised the trough to keep the water's volume,** so the face got lower: 0.68 of the depth against 0.76.
3. **It changed the take-off.** Stands fell from 30 to 25, and boards lost in the pop-up rose from 2 to 5.
4. **The steeper top slowed the board.** The slope pushed harder, but the surfer's body and legs in the water took more
   than that back (−10.8 km/h each second against −0.8).
5. **Boards riding along the wave hardly ever reached the top,** where the new shape was.

## The plan

### Step 1. Check the ground
1. Make the branch, then take the measuring tools from Claude's branches:

```
git checkout origin/claude/ride-everything -- docs/research/canyon-pocket
git checkout origin/claude/stance-step1 -- docs/research/stability
```

   Commit them before you build: the ride bench only builds from clean files. Both were built this way from a clean
   checkout of the owner's game on 2026-12-15.

2. Run `pocket-probe.ts` (its command is in `TODAY.md`) on more seeds and confirm the tables above. It already measures
   objectives 1 to 5 on any build.
3. Watch the same waves in the owner's game. Check that the foam's front in the numbers is the one the eye sees.
4. Measure where today's rides sit: how far ahead of the foam the board is, second by second, after a normal take-off
   (objective 10).

### Step 2. Choose the method
Compare these on the same waves, with numbers, then build the winner:

| Option | What it is | What I expect |
| --- | --- | --- |
| **A. Lean the wave's top forward** | Near the foam, move each level of the wave forward by an amount that grows with its height. The face steepens and the back flattens, as a real wave does before it breaks | **My recommendation.** Each level keeps its width, so the volume, the crest's height and the trough stay exactly as they are |
| B. A formula wave in the pocket | The pool's profile, blended into the sea near the foam | Full control of the shape. The joins in height, volume and flow are hard, and every Canyon wave is a different size |
| C. New sea equations | A fully nonlinear solver | Weeks of work, and not shown to give a pocket |
| D. A different sandbar | An arm at a wider angle, so the foam moves more slowly | Doesn't steepen the face. Worth adding to A only where the foam races |

**How A could work:**
- **The slopes decide the lean.** Give each level of the face its target slope and add up the shifts from the trough
  upward. Then the face can never fold over. With today's waves the crest ends up 3 to 4.5 m further forward.
- **One pocket per crest and arm,** not one per piece of foam. Give it its own position that follows the foam's front
  smoothly. The front is `SpillingFront.frontX` and `crestAt` (`src/wave/SpillingFront.ts`). On the beach peaks its speed
  cap is 20° (`CANYON_BEACH_LOOK`), so it follows the sea's own break.
- **Full at 1 to 3 m ahead of the foam, gone by 10 to 12 m.** Behind the foam's front it eases off under the white water.
  It grows over 2 s or more.
- **Nothing at the take-off.** The surfer starts 10 m along the start peak's right arm. Let the pocket grow only once the
  foam has run about 10 m from the peak and has reached that place, so the catch and the pop-up ride today's water.
- **If the foam races past it** (a section closing out), fade it smoothly.
- **One shape for the eye and the board.** Put it where W5 did: `PhysicalSurfWater.nodeHeight`, and `SurfZoneSimulation`'s
  `afterWater`, `heightAt`, `writeUniformSnapshot`, `writeLensTops` and `writeUniformFields`.
- **The water has to move with the shape.** Read the sea's flow where that water came from, and add the lean's own forward
  speed. At the surface, the upward speed is the surface's own rise plus the flow along its slope. Today the Canyon uses
  only the sea's rise (`PhysicalSurfWater.ts:749`). The pool does it in full just above (from line 730), and
  `?flowW=kinematic` is the Canyon's own version, off today. On a steep face, leaving this out lifts the board toward the
  crest.
- **Whatever sits on the crest moves with it:** the roller (`SpillingRoller.ts`), the small curl (`SpillingCurl.ts`), the
  foam band (`drawnBand.ts`) and the spray.
- **Say how much speed the lean adds to the water,** since the sea's own equations don't supply it.

### Step 3. Build it behind a switch
`?canyonPocket=on`, off by default, and never on in online rooms. The start peak's right arm first, then the left.

### Step 4. Ride it on the bench
- **Ride as the owner does:** Compress (R2) held from 0.1 to 0.3 s after standing, and the board trimmed forward at the
  stand. On the keyboard the owner turns tall.
- **The bench** is `docs/research/stability/carve-falls/`: `carve-probe.ts`, `tools/build.sh` and `tools/queue.py`. W5's
  job list shows how to ride a wave switch on against off (`claude/wave-top`,
  `docs/research/water-physics/notes/w5-top-of-wave/phase-c/jobs-r1.txt`; the switch goes in its `EXTRA` column).
- **Objectives 13 and 14 need a new drive.** `hisway:angle45` and `hisway:angle50` put a standing board on a heading, but
  nothing steers to stay 2 to 5 m ahead of the foam yet. `curlDistance` in `src/physics/waveFrame.ts` can't be used: it
  looks for breaking at the crest, where this water has none. Use your own function from objective 23.
- **If the surfer falls in the pocket** because of the balance, not the water, report it with its numbers. That part is Claude's.

### Step 5. Look and frame rate
Stills and a short film at the owner's address: the owner's camera, the ride camera and side on, at midday.

## Base and address

- **Branch:** `codex/canyon-pocket` from `origin/claude/ride-look-legs` (c885add4), the owner's game. Main doesn't have its
  surfer or its look switches. Merge `origin/claude/ride-look-legs` again before you finish if it has moved.
- **The owner's full address.** Add `&canyonPocket=on` to test. *Changed 2026-12-15, 18:50 UTC, at the owner's word
  (Claude, the orchestration):* `deepen=on` is out and `bothHeld=deeper` is in. His build is now b4a0dd21. Rides that don't
  hold the crouch button are the same as before, so the measurements made with the old address stand:

```
?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&fastRail=on&bothHeld=deeper
```

## Rules of the project

- **The Canyon's water look.** On 2026-12-15 the owner had two pieces taken out of the game and main: the feathered, see-through
  breaking lip (bfd1f99f) and the see-through shallows with their sand tint (part of efeb9b45). Don't bring them back. The
  foam, the spray, the sand and the wetness stay.
- **Physics:** gravity is 9.81 m/s², and any extra force is named and has its reaction. No push on the board, and no slope
  that is felt but not drawn.
- **Out of scope:** the surfer's code, the pool, the reef, the Classic waves, the beach, and the sandbars the owner
  chose (`shifted`), unless option D is needed, and then only behind the switch.
- **Uniforms:** a material whose compile adds uniforms under a condition must be wrapped with `keepCompiledUniforms`
  (`src/scene/water/keptUniforms.ts`).
- **Ports:** 5193 is the owner's game; don't touch it. Use 5271 to 5279, and 9451 to 9459 for browser debugging. Serve the finished
  build for the owner's ride on 5195.
- **The machine is shared.** Claude's surfer benches run up to 8 processes. Run long jobs with `nice -n 15`, two at a time.
  Time the frame rate only when no bench is running and no browser is on 5193, and note the load.
- **Committed text:** no local paths, no names, nothing personal, no downloaded footage.
- **Git:** never `git add -A`. Push the branch and confirm it with `git ls-remote`.
- **Questions for Claude:** write them in `docs/research/canyon-pocket/README.md` under "Questions" and push.

## Done means

1. `codex/canyon-pocket` pushed, with the latest of the owner's game merged in.
2. Step 2's comparison, with the reason for the choice.
3. **The table of all 23 objectives,** each with its number, seeds and sample, misses included.
4. Pictures: the face beside the foam, off and on, from the side at true scale; the owner's camera and the ride camera, off
   and on; a short film of a surfer riding in the pocket.
5. `tsc` clean, the touched tests passing, the byte check and the stability report.
6. The record in `docs/research/canyon-pocket/README.md`.
7. The build served on 5195 for the owner's ride, with the full address.

Make the decisions this file leaves open and record them. Merging into the owner's game or into main waits for the owner's
word, after that ride.
