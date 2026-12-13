# Work order for Codex: a rideable Wave Pool tube that looks like the Canyon (2026-12-13)

*Written by the Claude coordinator (Opus 5.5), 2026-12-13, 02:51 UTC, at the owner's request. The history is in the [Wave Pool handoff](2026-12-13-wave-pool-handoff-to-codex.md); this file is the work to do.*

## The owner's objective

His words, 2026-12-13:

> "the wave should match canyon graphics and the wave should be able to ride and the surfer should be able to pick up from the tube area but he can fall in contact with the tube but the body of the wave should not thro the surfer off, it should be smooth. investigate if Thrown lip is the best option. Codex should pick up this objective and finish the work fully without question"

So:
1. **Look:** the Wave Pool's wave, tube and lip look like the Canyon's water in his game.
2. **Ride:** the wave can be ridden.
3. **Catch at the tube:** the surfer can catch the wave at the tube section, where the lip throws, and ride on from there.
4. **Tube contact may knock him off.** Touching the lip or the tube can make the surfer fall, as a real lip can.
5. **The wave's body never throws him off.** Riding the face and the open tube is smooth: no jolts, no ejections from the water itself.
6. **Choose the method:** investigate whether the Thrown lip is the best option, choose with evidence, and build the winner.
7. **Finish without questions.** Make the decisions this file leaves open, record them, and deliver finished work.

## How the pool's tube works today

**Basilisk** is an open-source research program that computes water and air together in fine detail. It is far too slow to run inside the game, so it was run ahead of time, on the owner's M4 Pro, to simulate real plunging waves over the pool's floor. It saved how each wave's face, lip and tube change moment by moment. Those saved runs are "the cases": a library of recorded breaking waves. For example, the pool's big case is `pool_straight_big`, at level 13.

**The pool's live water** is a grid of cells. Each cell holds one water height and one flow (a depth-averaged sea). That means:
- It can never fold over itself, so it cannot curl into a tube on its own.
- Its breaking rule (the Kennedy onset) holds the face at about 23°. A real plunging face reaches 60–90° just before the throw.
- Its crest water moves at only 0.3–0.55 of the wave's speed.

The pool offers three choices, under Surf > Wave Pool > Waves:

| | Barrel | Thrown lip |
| --- | --- | --- |
| **The idea** | The recorded tube placed on the wave | The tube made by throwing water |
| **The steep face** | Recorded, fitted to the live wave by a face anchor | Recorded, for the last 1.6 s before the throw |
| **The lip and tube** | The recorded tube shape, swept along the crest | Rows of water thrown and flown by gravity; the tube's shape comes out of the flight |
| **Its water** | A shape drawn on top of the sea; the surfer touches it | Taken out of the sea's cells at launch and given back where it lands |
| **What borrows from Basilisk** | Everything | The face, and when, where and how fast each row leaves |

Training is the third choice.

**The Thrown lip's calculation** is in `src/wave/thrownLip/ThrownLip.ts` and its release table, `releaseTable.ts`. Its steps:
1. **Stations:** the crest is cut into launch stations at most 0.5 m apart.
2. **Rows:** each station releases rows of water at the times, places, speeds, rises and amounts the Basilisk case measured, Froude-scaled by the local depth h₀: distances × h₀, times × √(h₀/g), speeds × √(g·h₀).
3. **Flight:** gravity only. x = x₀ + u·t, and y = y₀ + w·t − ½·g·t², with g = 9.81 m/s².
4. **The ledger:** a row's water and forward momentum leave the sea's crest cells at launch and return where it lands. Every launch and landing is checked to float64, so nothing is created.
5. **Landing:** a row lands on the drawn face or the sea. Foam and the plunge start there; until then it is clear water.
6. **The sheet:** triangles join neighbouring rows. The same triangles are drawn and strike the surfer, who takes the momentum of the water each body part intercepts.

**Scale on the big pool wave:** the water is about 3 m deep, so √(g·h₀) is about 5.5 m/s. Rows leave at about 0.9–1.1 times the wave's own speed, about 5–6 m/s.

**Why it is a hybrid.** On 2026-12-01 the pool's sea could not make the steep face itself, so the recorded face supplies it.

**The seam is the weak point.** Over those 1.6 s the live water's face runs ahead of the recorded face, about 1.5 m on the big wave by touchdown. So the lip landed 0.6–0.7 m off target, and water filled about a third of the tube. The tube was also too small for a surfer.

**Codex's own trial,** `codex/pool-clearance` (`c3e5e89a`, notes in `docs/research/thrown-lip/pool-join.md`; pushed, not merged):

| Switch | What it does | At 1.8 m |
| --- | --- | --- |
| `?poolJoin=lead` | Shifts the recorded face 0.55 × foot depth forward before the throw | Lands 6 cm off instead of 0.69 m; water in the tube 35 % → 0 % |
| `?poolJoin=ride` | `lead`, plus 0.24 √(g·h₀) more launch speed, tuck cover, and the pool's impact foam | Reach 0.57 → 1.05 m; gap 0.43 → 0.95 m |

Three things about the trial:
- It is untested in a ride.
- The extra launch speed goes beyond the measured table.
- It touches `src/physics/PhysicalSurfWater.ts`.

## Base: his game, not main

**The Canyon graphics he means live only in his game:** `claude/ride-look-legs`, `c70366fe` on 2026-12-13. Main has none of these look switches. His game also carries his surfer, the new rider; main's surfer falls within 0.6–1.4 s in the pool.

**Set up:**
- Branch `codex/pool-tube` from `origin/claude/ride-look-legs`. Merge `origin/claude/ride-look-legs` again before you finish if it has moved.
- Start by merging `codex/pool-clearance` into it. It was built on main `1a4404f1`, so expect conflicts in `PhysicalMode.ts`, `SurfZoneSimulation.ts`, `SweptBarrelMesh.ts` and the spray shader. Keep both sides.

**His full address.** Test with it, choosing Surf > Wave Pool in the menu:

```
?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday
```

**How he rides,** which every ride bench must copy: he holds Compress (R2) from 0.1–0.3 s after standing and trims forward at the stand. On the keyboard he turns tall.

## Step 1: compare the options on the same benches

Investigate before you build. Run every option at both pool sizes (1.5 m and 1.8 m), with his address and his way of riding:

| Option | What it is |
| --- | --- |
| **A. Barrel** | The recorded tube placed on the live wave, as main and his game have it |
| **B. Thrown lip** | As merged: `?thrownSheet=smooth&lipShade=slab` |
| **C. Thrown lip + `poolJoin=lead`** | Measured launch speeds kept |
| **D. Thrown lip + `poolJoin=ride`** | Codex's trial |
| **E. Any better option you find** | For example: the Barrel's fit and floor with a thrown leading edge only; a pool sea that makes its own steep face; or a parametric tube driven by the wave's state |

The Canyon reef tube is parked by his word. Don't build it, but a pool-only tube function is fair game.

**Measure each option on:**

| Measure | What to report |
| --- | --- |
| **Catch at the tube** | Catches out of tries from start points at the tube section, where the lip throws, and just ahead of it |
| **Ride** | Seconds ridden; reaching the end of the wave or the tube's exit |
| **Falls by cause** | Every fall attributed to lip or tube contact (allowed), the water body or face (must be zero), or the rider's own balance or control |
| **Smoothness on the body** | The board's vertical acceleration and the water's force step per frame on the face and the open tube's floor: peak and p99 |
| **The seam** | The step between the drawn face and the live water where the surfer touches it, in cm |
| **Tube** | Cover time; the open gap and reach against the surfer's crouched height, so a surfer must fit; the exit |
| **Look** | Stills against the Canyon at matched cameras: ride camera, side, under the lip |
| **Cost** | fps at High and Ultra on the M4 Pro, the frame-gap p95, the sea's speed |

Use or extend the repo's benches: `report:catch`, `report:ride`, `report:rideability`, `report:tubes`, `report:stability`, `report:fps` and `bots:record` in his game's `package.json`. Record the bench settings, seeds and sample counts. Choose the option that best meets the objective, write the comparison down, and build it.

## Step 2: build the chosen option until it passes

**Pass lines,** at both sizes, with his address and his way of riding:

| # | Line | Target |
| --- | --- | --- |
| 1 | Catch at the tube section | ≥ 80 % of tries |
| 2 | Falls caused by the water body or face | Zero, across the whole bench |
| 3 | Smoothness | No frame-to-frame jump in the water's force on the board, or in the board's vertical acceleration, larger than on the Canyon's own face rides at the same speed. Measure the Canyon on the same bench as the reference. |
| 4 | The seam where the surfer can touch it | Within ±3 cm, with no step he can feel |
| 5 | Tube cover | The tube opens wide and tall enough for his crouched surfer. Riding inside without touching the lip holds for at least 1 s of cover, and the surfer can come out |
| 6 | Lip or tube contact | May knock the surfer off. Report how often, and from what |
| 7 | The look | Matches the Canyon in his game, as below |
| 8 | Frame rate | 60 fps at High and Ultra in the pool at his address (frame-gap p95 reported), with the sea's speed at 0.99 or more |
| 9 | The Canyon | Unchanged: byte-identical programs and states, and `npm run report:stability` with no regression by the project's rule (a ride that lasted its hold now falls; a balance fall 0.25 s or more sooner; a lowest balance reserve down by more than 0.10) |

**"Match the Canyon graphics" means:**
- His look switches work on the pool's water, tube and lip as they do at the Canyon: `waterGlow`, `faceLight=midday`, `faceStreaks`, `foamAlbedo`, `foamBody=band`, `waterLight=half`, `thinFoam`, `seeThrough=smooth`, `tubeShade`, `barEdge=soft`, `causticSun`, `bedDetail`.
- The lip reads as water: not a navy wedge, not faceted, with a torn, foamy edge like a real lip.
- The water's hue may stay the pool's own, by his ruling of 2026-09-29: each spot's colour follows its own water optics.
- Show pool against Canyon stills at matched cameras and light.

**His physics rules stand:**
- g = 9.81 m/s²;
- no water or energy is created;
- any extra push is a named force with its reaction.

If the chosen option needs more launch speed than the measured table, as `poolJoin=ride` does, say so plainly with the numbers. Keep the measured version behind a switch for comparison.

## Rules of the project

- **Off by default.** Changes go behind pool-only switches, or into the pool's Waves choice. Everything outside the pool stays byte-identical. `docs/research/thrown-lip/bytes-probe.ts` covers the pool and the Canyon.
- **The uniform cache bug.** three.js hands a cached program the uniforms of its material's last compile. Any material whose compile adds uniforms under a condition must be wrapped with `keepCompiledUniforms`, in `src/scene/water/keptUniforms.ts`.
- **Other tracks.** Rider physics belongs to Claude's surfer track; the surfer session is idle now. If you change the rider's contact or cover, do it for the pool only and prove the Canyon unchanged with the stability report.
- **Timing.** Time only when no Claude builder is timing: no Chrome with a remote-debugging port between 9421 and 9441 (`pgrep -fl remote-debugging-port=94`), and no browser on port 5193 (`lsof -nP -iTCP:5193 -sTCP:ESTABLISHED`). Note the load with each timing.
- **Ports.**
  - 5193 is his game. Don't touch it.
  - Use 5271–5279 and CDP 9451–9459 for your own work.
  - Serve the finished build for his ride on 5195.
- **Committed text.** No local paths, no notes on the owner's personal life, no other games' names. The owner's footage stays out of the repo.
- **Git.** Never `git add -A`. Push your branch and confirm it with `git ls-remote`.

## Done means

1. **Pushed:** `codex/pool-tube`, merged with the latest `claude/ride-look-legs`.
2. **The comparison:** Step 1's table for options A–E, and the choice with its reason.
3. **The pass table:** every line of Step 2, with numbers, seeds and samples.
4. **Pictures:** pool against Canyon stills, and a film of a ride that catches at the tube, rides through the tube and comes out. The dev recorder `src/dev/rideRecorder.ts` takes `&waves=` and `&lift=`. Also a film of a fall from lip contact.
5. **Checks:** `tsc` clean, the touched tests passing, and the byte probe and stability report as above.
6. **The record:** `docs/research/pool-tube/README.md`.
7. **For his ride:** the finished build served on 5195, with the full address and the menu path.

Merging into his game or into main follows his ride. When he says it is good, merge as he directs, or tell the Claude coordinator the commit.
