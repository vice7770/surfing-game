# Work order for Codex: a steep pocket on the Canyon (2026-12-15)

*Written by the Claude coordinator (Opus 5.5), 2026-12-15, at the owner's request. Codex owns this work from here. No
Claude builder is on the waves; Claude's side works on the rider.*

## The owner's objective

His words, 2026-12-15, about a short video of a surfer on a small wave (<https://www.youtube.com/shorts/AOn516uOrTY>):

> "the video I posted the wave is rather short but the surfer is able pull all tricks in the simple wave, the game right
> now no wave can generate that type of acceleration."

> "we have to code Canyon to support this"

In the video the foam stays right behind the board. The surfer rides the few metres of steep face just ahead of it, goes up
and down it about once a second to gain speed, then turns. Those few metres are **the pocket**. So:

1. **The Canyon's waves get a pocket:** a few metres of steep face just ahead of the foam, moving along the wave with it.
2. **Riding there gives speed,** from the slope alone. No hidden push.
3. **The rest stays:** the take-off, the foam, the colour, the sandbars he chose. No tube and no thrown lip.

## Why a steep face gives speed

A surfer riding along the wave, 45 to 60° off straight down, gains speed only if the slope beats the water's drag on the
board. A flat board loses about 6.25 km/h each second.

| Slope of the face | Speed gained each second |
| --- | --- |
| 20° | −0.2 to +2.3 km/h |
| 30° | +2.6 to +6.2 km/h |
| 40° | +5.1 to +9.8 km/h |

## What the Canyon does today

Measured 2026-12-15 on his game and address, on the processor's sea (`docs/research/canyon-pocket/`: the probe, the two
readers and their output). Two seeds at Practice, one each at Medium and Big, 120 s of sea each.

**There is no pocket.** The face beside the foam is as gentle as the face 12 m away. The slope half-way up, median:

| Metres along the wave, ahead of the foam | 0 | 2 | 4 | 6 | 8 | 12 |
| --- | --- | --- | --- | --- | --- | --- |
| Practice (what he rides) | 20.0° | 19.5° | 19.1° | 18.7° | 18.3° | 17.4° |
| Medium | 20.7° | 20.0° | 19.5° | 19.0° | 18.6° | 18.2° |
| Big | 20.3° | 19.8° | 19.3° | 18.9° | 18.4° | 17.8° |

**On some arms the foam already moves at a speed a surfer can follow; on others it races.** Medians; "too fast" is over
7.5 m/s along the wave, about 32 to 35 km/h over the ground.

| Arm | Foam's speed over the ground (Practice / Medium / Big) | Its run on Practice | Seconds too fast (Practice) |
| --- | --- | --- | --- |
| Middle peak, +x | 24 / 27 / 31 km/h | 40 m in 12 s | 7 % |
| Upcoast peak, −x | 28 / 23 / 27 km/h | 47 m in 13 s | 10 % |
| The bowl | 24 / 27 / 28 km/h | 34 m in 13 s | 0 % (but it stalls 27 % of the time) |
| Middle peak, −x | 27 / 30 / 35 km/h | 35 m in 7.5 s | 25 % |
| Upcoast peak, +x | 45 / 38 / 41 km/h | 43 m in 3.7 s | 84 % |
| Right-hand peak, +x | 28 / 30 / 49 km/h | 17 m in 2.8 s | 31 % |

- Each crest's foam starts in 3 to 8 separate pieces that join up. `chain.py` links them by its own rule, so read these
  speeds as rough.
- **Start with the middle peak's +x arm.** Its foam is the steadiest, and moves at 24 to 27 km/h on
  Practice and Medium.

**Why the water has no pocket** (W5, `claude/wave-top`, `docs/research/water-physics/notes/w5-top-of-wave/answer.md`):
- The sea is a grid with one height per cell. Its equations (Madsen–Sørensen, `src/wave/BoussinesqSolver.ts`) make a round
  crest and a face of about 20° on their own. Finer cells, the breaking rule and the wind don't change that.
- The steepest wave any sandbar and breaking rule has given on this water is about 25 to 26°.

**The pool has one, by formula** (`src/wave/pool/PoolWave.ts`, your Peeling tube). On the 1.5 m wave, half-way up the face,
it reads 52° at 2 m from the curl, 42° at 4 m, 33° at 6 m and 22 to 26° at 8 to 10 m. The curl moves at about 24 km/h over
the ground. That is worth about +13, +7, +3 and under +1 km/h each second (worked out from the water, not ridden). It is a
good pattern for the slopes.

## What was tried, and why it failed

| Round | What it did | What happened |
| --- | --- | --- |
| Breaking rule (`docs/research/canyon-bar-break/`) | New start and stop of breaking on the bars | 20 to 26° at the start of the break, back to about 18 to 20° within 2 s. He chose `vb` |
| W3, the steepest wave (`claude/steep-takeoff`) | The steepest bar and breaking this sea allows | About 25°. 11 of 46 waves stood up against 2 of 39, and 10 of those 11 fell within 5 s |
| W5, a real wave's top (`claude/wave-top`, `?crestShape`) | A real crest's shape laid over the sea's, drawn and felt | One water, but it failed: 141 stability regressions, fewer stands, boards slower at the top |

**What W5 teaches.** Each of these has to be avoided:
1. **It switched on and off inside one step.** 946 crests lost more than 30 % of their shape in a single 1/60 s step, 386 of
   them because foam arrived. That kicked the water by 0.13 to 0.38 m at the crest.
2. **It raised the trough to keep the water's volume,** so the face got lower: 0.68 of the depth against 0.76.
3. **It changed the take-off.** Stands fell from 30 to 25, and boards lost in the pop-up rose from 2 to 5.
4. **The steeper top slowed the board.** The slope pushed harder, but the rider's body and legs in the water took more than
   that back (−10.8 km/h each second against −0.8).
5. **Boards riding along the wave hardly ever reached the top,** where the new shape was.

## The plan

### Step 1. Check the ground
Run `pocket-probe.ts` from the new branch and confirm the two tables above, on more seeds. Then watch the same waves in his
game and check that the foam's front in the numbers is the one the eye sees.

### Step 2. Choose the method
Compare these on the same waves, with numbers, then build the winner:

| Option | What it is | What I expect |
| --- | --- | --- |
| **A. Lean the wave's top forward** | Near the foam's front, move each level of the wave forward by an amount that grows with its height. The face steepens and the back flattens, as a real wave does before it breaks | **My recommendation.** Each level keeps its width, so the water's volume, the crest's height and the trough stay exactly as they are |
| B. A formula wave in the pocket | The pool's profile, blended into the sea near the foam | Full control of the shape. The joins in height, volume and flow are hard, and every Canyon wave is a different size |
| C. New sea equations | A fully nonlinear solver | Weeks of work, and not shown to give a pocket |
| D. A different sandbar | Arms at a wider angle, so the foam moves more slowly | Doesn't steepen the face. Worth adding to A only for the arms where the foam races |

**How A could work:**
- **The slopes decide the lean.** Give each level of the face its target slope and add up the shifts from the trough upward.
  Then the face can never fold over. On a 1.8 m face, about 3.1 m of lean at the crest gives 40°, and 3.4 m gives 45°.
- **One pocket per crest and arm,** not one per piece of foam. Give it its own position that follows the foam's front
  smoothly. The front is `SpillingFront.frontX` and `crestAt` (`src/wave/SpillingFront.ts`). On the beach peaks its speed
  cap is 20° (`CANYON_BEACH_LOOK`), so it follows the sea's own break.
- **Full at 1 to 3 m from the foam, gone by 10 to 12 m.** It grows over at least 1.5 s.
- **Nothing at the take-off.** Let it grow once the foam has run about 8 to 10 m from the peak, so the catch and the pop-up
  ride today's water.
- **If the foam races past it** (a section closing out), fade it smoothly.
- **One shape for the eye and the board.** Put it where W5 did: `PhysicalSurfWater.nodeHeight`, and
  `SurfZoneSimulation`'s `afterWater`, `heightAt`, `writeUniformSnapshot`, `writeLensTops` and `writeUniformFields`.
- **The water has to move with the shape.** Read the sea's flow where that water came from, and add the lean's own forward
  speed. At the surface the upward speed is the surface's own rise plus the flow along its slope. Today the Canyon uses only
  the sea's rise (`PhysicalSurfWater.ts:749`); the pool does it in full just above (from line 730), and `?flowW=kinematic`
  is the Canyon's own version, off today. On a steep face, leaving this out lifts the board toward the crest.
- **Whatever sits on the crest moves with it:** the roller (`SpillingRoller.ts`), the small curl (`SpillingCurl.ts`), the
  foam band (`drawnBand.ts`) and the spray.
- **Say how much speed the lean adds to the water,** since the sea's own equations don't supply it.

### Step 3. Build it behind a switch
`?canyonPocket=on`, off by default, and never on in online rooms. The middle peak's +x arm first, then the others.

### Step 4. Ride it on the bench
With his address and his way of riding: he holds Compress (R2) from 0.1 to 0.3 s after standing, and trims forward at the
stand. On the keyboard he turns tall. The ride bench and its job file are in `claude/wave-top`,
`docs/research/water-physics/notes/w5-top-of-wave/phase-c/jobs-r1.txt`, run by
`docs/research/stability/carve-falls/tools/queue.py`.

If the surfer falls in the pocket because of his own balance, report it with its numbers. That part is Claude's side.

### Step 5. Look and frame rate
Stills and a short film at his address: his camera, the ride camera and side on, at midday.

## Pass lines

On Practice, Medium and Big, at least 30 waves each:

| # | Line | Target |
| --- | --- | --- |
| 1 | Slope half-way up the face, felt, median | At 2 m from the foam ≥ 40°, at 4 m ≥ 35°, at 6 m ≥ 28°. Within 2° of today's by 12 m. Never over 55° |
| 2 | It stays beside the foam | Its steepest place is 1 to 4 m ahead of the foam for ≥ 80 % of the run, at 32 km/h over the ground or less |
| 3 | No jumps | Its strength changes by 2 % of full or less in one 1/60 s step, also when foam arrives |
| 4 | The water is kept | Volume of each section within 0.5 % of the sea's; crest and trough heights within 2 cm |
| 5 | One water | Drawn and felt within 1 mm. The felt water's upward speed at the surface matches the moving surface's within 0.1 m/s |
| 6 | It gives speed | A board 2 to 5 m ahead of the foam, 45 to 60° off straight down, at 20 km/h, gains ≥ 3 km/h each second. Today it gains about nothing. Show the drag too |
| 7 | The take-off | No worse than with the switch off: catches, stands, falls within 2 s, boards lost in the pop-up |
| 8 | Riding | `npm run report:stability` with the switch on against off: every regression explained, none caused by a kick from the water. A regression is a ride that lasted and now falls, a balance fall 0.25 s or more sooner, or a lowest balance reserve down by more than 0.10. Report the turn's speed beside the falls |
| 9 | Switch off | Byte-identical water and states on the Canyon, the pool and the reef |
| 10 | Frame rate | 60 fps at every graphics setting at his address on the M4 Pro, with the sea at 0.99 of real time or more |
| 11 | The look | No step where the pocket meets the foam, no tube, no thrown lip, the same colour |

If a line can't be met, keep the best version behind its switch and say which line and why. Don't move a line after seeing
the result.

## Base and address

- **Branch:** `codex/canyon-pocket` from `origin/claude/ride-look-legs` (c885add4), his game. Main doesn't have his rider or
  his look switches. Merge `origin/claude/ride-look-legs` again before you finish if it has moved.
- **His full address.** Add `&canyonPocket=on` to test:

```
?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&fastRail=on
```

## Rules of the project

- **The Canyon's water look.** On 2026-12-15 he had two pieces taken out of his game and main: the feathered, see-through
  breaking lip (bfd1f99f) and the see-through shallows with their sand tint (part of efeb9b45). Don't bring them back. The
  foam, the spray, the sand and the wetness stay.
- **Physics:** gravity is 9.81 m/s², and any extra force is named and has its reaction. No push on the board, and no slope
  that is felt but not drawn.
- **Out of scope:** the rider's code, the pool, the reef, the Classic waves, the beach, the sandbars he chose (`shifted`)
  unless option D is needed, and then only behind the switch.
- **Uniforms:** a material whose compile adds uniforms under a condition must be wrapped with `keepCompiledUniforms`
  (`src/scene/water/keptUniforms.ts`).
- **Ports:** 5193 is his game; don't touch it. Use 5271 to 5279, and 9451 to 9459 for browser debugging. Serve the finished
  build for his ride on 5195.
- **The machine is shared.** Claude's rider benches run up to 8 processes. Run long jobs with `nice -n 15`, two at a time.
  Time the frame rate only when no bench is running and no browser is on 5193, and note the load.
- **Committed text:** no local paths, no names, nothing personal, no downloaded footage.
- **Git:** never `git add -A`. Push the branch and confirm it with `git ls-remote`.

## Done means

1. `codex/canyon-pocket` pushed, with his game's latest merged in.
2. Step 2's comparison, with the reason for the choice.
3. The pass table, every line with its numbers, seeds and samples, misses included.
4. Pictures: the face beside the foam, off and on, from the side at true scale; his camera and the ride camera, off and on;
   a short film of a surfer riding in the pocket.
5. `tsc` clean, the touched tests passing, the byte check and the stability report.
6. The record in `docs/research/canyon-pocket/README.md`.
7. The build served on 5195 for his ride, with the full address.

Make the decisions this file leaves open and record them. Merging into his game or into main waits for his word, after his
ride.
