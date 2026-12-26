# The sea's own step in broken water, made cheaper

*Claude builder on the M1 (Opus 5.6), 26 December 2026. Branch `claude/sea-step-30`, from bcc747bd4. Nothing here changes the sea, the board or the rider: every byte is the same.*

**In short**
- **The sea runs faster in broken water, but not at full speed yet.** Medium at 30 on this M1: 0.64 to 0.69 of real time before, 0.76 to 0.77 after, with the same 29.7 pictures a second. That is three rides against four. A fourth ride after the change gave 0.67; the machine was disturbed in it (see "The rides").
- **Most of it comes from the order** (part 2): the next water goes to the card before the foam and the picture are worked out.
- **The processor's own work fell only from 15.1 to 14.2 ms a step.** The mark of 9 ms is missed by far. What is left sits in the kernels, and this Mac cannot build those.
- **One snapshot for two steps** (part 3) makes the sea faster still, 0.83 to 0.85, but a quarter of the pictures then come late. It is behind `?snapshotPace=picture`, off, and I would leave it off for now.

## 1. Less work, the same bits (in, no switch)

What was taken out is work whose answer was already known: whole-sea loops for a few breaking cells, and the same number worked out several times.

| Part of a step | What changed | Before, ms | After, ms |
|---|---|---|---|
| Breaking, front, starts of breaks | listed cells only, cleared and joined once | 1.6 | 0.7 |
| Roller and its sections | samples and slopes worked out once | 1.7 | 1.5 |
| Foam, the drawn white, its wander | only the rows and columns with white | 3.0 | 2.8 (now with the lip's columns, which counted with the roller before) |
| Snapshot | the lens tops tell their points | 3.8 | 3.1 |
| Air and its sources | dearer: it looks up its own way back (part 2) | 1.4 | 2.2 |
| Boards and rider, spray, bubbles, unpacking, summary | not touched | 2.9 | 3.1 |
| **All of it, added up step by step** (middles of parts do not add up exactly) | | **15.1** | **14.2** |

The numbers are middles over sea seconds 176 to 224 of wave 7232, in the real game's worker (Medium, 30 limit, riding). They are the middle of the rides' middles, four before (8,544 steps), three after (5,551 steps); the disturbed ride is left out here.

- **The front** (`SpillingFront.ts`): it goes through the breaking cells only (listed by the kernel that was there already), clears only what it wrote the step before, and joins the bands once per column and wave.
- **The drawn white's wander** (`drawnEdges.ts`): only the rows that carry white, and in a row only the white and what lies in reach of it. The noise is asked once.
- **The lens tops** (`SpillingRoller.eachRise`): the roller tells its points on the drawn grid. Before, each point of the grid asked every lens.
- **The roller's sections** (`SectionReader`): the tank's sample places are worked out once, and slopes only where they are asked.
- **Where a break starts** (`markBreakingOnsets`, `agePlunge`, the peak of the viscosity): a list of the cells above zero instead of the whole sea.

**The mark of 9 ms is not reached.** What is left sits mostly in the kernels: the foam's rows, the air's rows, the snapshot's nodes and cells. Those need new C, and this Mac cannot build it: Apple's compiler here has no WebAssembly target. I downloaded nothing. The M4 Pro can. Three ideas for there, each with the same bits:
1. `foam_row` and `air_row` only from the first to the last wet column of a row.
2. `air_row` writes down where its water came from, so the foam need not work it out again (since part 2 both do it, see below).
3. A `greatest` kernel for the peak of a field.

## 2. The next water goes to the card first (in, no switch)

After the water has come back, a step now does first what the ride and the next water read: the breaking, the front, the roller, the steep wall, the air, then the boards and the rider. Then the next water goes to the card. The rest is done while the card works: the lip's columns, the drawn white, the foam and its sections, the bubbles, the spray, the groove, the splash, the sounds, the snapshot.

- **The rider reads the air**, so the air stays before the boards. That is the part of the coordinator's trial that was not copied. The roller, the pocket and the steep wall are felt too, so they stay as well. Nothing more can move without another ride.
- **The foam reads the current from before the boards pushed it.** The few cells a board pushes are written down, put back while the foam is worked out, and then pushed again, bit for bit (`withKeptCurrents`).
- **Price:** the air looks up where its water came from by itself, about 0.6 ms more. The foam used to hand it over.
- It holds for a sea with a spilling front whose next water goes ahead: the Canyon, the menu, riding or not. The Pool, the swept barrel, the library's zone and rooms keep their old order.
- One line lies outside the folders of my order: `src/physics/PhysicalSurfWater.ts`, `solver.beforePush(i)` before a push.

## 3. One snapshot for two steps: `?snapshotPace=picture` (off)

It works, and gives the same sea and rider, but it is **not better as it stands**.

- The two steps take 31 to 32 ms (middle of two rides), and the snapshot 3 ms after that. That is a little more than the 33 ms of a picture. In a tenth of the pairs the two steps take 53 to 55 ms.
- So the sea gains (0.83 and 0.85 against 0.77), because it saves a snapshot. But 25 to 27 % of the pictures come more than 40 ms after the one before, against 1.6 to 2.0 %. The page draws 26.5 pictures a second in place of 29.7: when no new step has come it leaves the picture out (`pictureHold`).
- It becomes worth it when both steps and the snapshot fit in 33 ms with something to spare. I guess that needs about 5 ms less, from the card or from the kernels.

Who counts on a snapshot for each step was looked at one by one:
- `snapshotTrack.ts` goes by the sea's time and already gets one snapshot a picture. Nothing changes.
- Hits, knocks and the roar are kept until a snapshot takes them. Two steps in one give all of them. Today, when two snapshots fall between two pictures, the hits of the first are lost.
- The live foam steps itself from the sea's time (up to 30 steps), the splash rows hold 40 steps, the groove holds its own marks.
- The guard compares the sea's clock with the wall's. The picture hold does the same with the last drawn clock, so it leaves a picture out when both steps are late.
- A press goes with the first step of the two, once.
- Rooms, recorded seas and the Wave Lab keep their own way.
- The water sent ahead is kept: `advanceAsync` no longer drops it for two steps in one.

## The same bytes

`scripts/m1-cpu-ab.ts` runs the old tree (bcc747bd4) and this one side by side, on the sea of Medium (`--sea standard`, wave 7232, the owner's address), and compares every array of every snapshot and the whole state at the end. With `--early 1` this tree gets a stand-in for the card. It notes the water when it is sent and checks at the next step that nothing has changed it since.

| Tree | Sea second | Rider | Steps | Snapshots that differ | State at the end | Sent early | Water changed after sending |
|---|---|---|---|---|---|---|---|
| Part 1 | 178 | none | 65 | 0 | same | - | - |
| Part 1 | 178 | placed on the wave | 65 | 0 | same | - | - |
| Part 1 | 200 | none | 45 | 0 | same | - | - |
| Part 2 | 178 | none | 65 | 0 | same | 64 | 0 |
| Parts 1 to 3 as committed | 200 | standing 48 of 50 steps | 50 | 0 | same | 49 | 0 |
| Parts 1 to 3 as committed | 178 | standing 68 of 70 steps | 70 | 0 | same | 69 | 0 |

In short: 360 steps of Medium's sea at the Canyon, 175 without a rider and 185 with one placed on the wave, from two sea seconds (178 and 200). Big, Small and the other spots were not held against the old tree this way. For beach, point and reef a new test holds the new order against the order without the water sent ahead, 40 steps each, in this tree.

The rider's and the board's rows are in those snapshots. So the ride is the same, and `npm run report:stability` is not needed. The only thing left out of the comparison with `--early` is the word that says whether the card or the processor made the water.

Two steps in one are checked by a test against one and one: same state, same rider, board, surface, spray and roar (`SurfZoneWaterPrefetch.test.ts`).

## The rides

The real game, Chrome without a window, Medium, 30 limit, 1440 x 810 at full size, `?steadyMedium=on`, sea seconds 171 to 224, the night rides asleep. Before: `claude/m1-30fps` at 73a19759e. After: the same with this branch joined. In the order they were ridden.

| Ride | Tree | Sea (1.00 is real time) | Pictures a second | Worker, ms a step: all of it, middle (slowest tenth) | Processor alone, ms, middle (slowest tenth) | Pictures more than 40 ms apart |
|---|---|---|---|---|---|---|
| 1 | before | 0.642 | 29.7 | 22.6 (34.0) | 16.2 (18.7) | 1.7 % |
| 2 | after | 0.768 | 29.7 | 15.8 (29.1) | 14.2 (17.0) | 1.6 % |
| 3 | after, `snapshotPace=picture` | 0.826 | 26.7 | two steps in one | 13.5 (17.6) | 24.5 % |
| 4 | before | 0.677 | 29.6 | 20.6 (32.8) | 15.2 (16.5) | 1.5 % |
| 5 | after, **disturbed** | 0.673 | 29.6 | 20.0 (28.7) | 17.8 (22.0) | 2.3 % |
| 6 | after, `snapshotPace=picture` | 0.848 | 26.4 | two steps in one | 12.8 (14.5) | 27.0 % |
| 7 | after | 0.759 | 29.6 | 15.8 (29.6) | 14.4 (17.2) | 2.0 % |
| 8 | before | 0.681 | 29.7 | 20.1 (32.8) | 15.0 (17.1) | 1.7 % |
| 9 | before | 0.686 | 29.7 | 20.5 (32.6) | 15.0 (16.3) | 1.4 % |
| 10 | after | 0.769 | 29.7 | 15.3 (29.6) | 13.9 (16.4) | 1.6 % |

**Ride 5** ran beside Spotlight's indexing, a backup and a busy app window (the tool notes them). Parts nobody touched were a fifth to a third slower in it too: the boards 0.9 for 0.7 ms, the unpacking 1.7 for 1.2. With it, the middle of the four rides after is 0.76; without it 0.77.

**"All of it" and "Processor alone" do not say the same.** The first is the time from one start to the end of the snapshot, with the wait for the card. The second adds up the processor's parts. After part 2 much of the second runs during the wait.

**Why not full speed.** For each picture the sea needs two steps, and the picture itself keeps the card about 18 ms. Before the next water can go, 7 ms of the processor's work must be done (the same before and after: the front and the roller got cheaper, the air dearer). Two such pieces, two waters and a picture do not fit in 33 ms often enough: 55 % of the pictures now get two steps, 30 to 39 % before. A cheaper picture helps as much as a cheaper step.

Parts 1 and 2 were not ridden apart on this line. In the rides with part 3 the processor's numbers are those of the second step only. Only the Medium level on this M1 was ridden. Low, a slower processor and the M4 Pro were not.

## Tried, and not kept

- **A kernel for the greatest value of a field**: cannot be built here (see part 1). Lists with the old kernel do it instead.
- **Making the roller's band once for the foam and the snapshot** (it is written twice a step): the builder keeps state from call to call, and I could not show that the bytes stay.
- **`Math.hypot` by hand in the spray**: the last bit then depends on the browser.
- **The first two rides** were made on bcc747bd4, without the cheaper Medium water. The card held everything there (sea 0.374 before, 0.408 after part 1, one ride each), so they are not in the table.

## Tests

Run on this M1, beside four night rides, with `npx vitest run`. Types: no errors.

| Files | Ran | Result |
|---|---|---|
| The files round the change (14: breaking, front, roller, foam, snapshot, prefetch, worker) | 212 | 210 passed. The two others were mine and are mended: a rounding call the roller's file does not allow, and a count of dropped waters that part 3 lowers. The two files passed again after that |
| Prefetch and roller again, with three new tests (beach, point, reef: the same bytes over 40 steps) | 51 | all passed |
| `SurfZoneRunner` (three files), `SurfZoneHost`, `surfZoneState`, the foam engine | 122 | 121 passed, see below |
| `SurfZoneSimulation.test.ts`, the tests that touch this change | 21 | 20 passed, one ran out of time, see below |

- **The one of the 122** (`foamEngineSea.test.ts`, "the ride program, which has no row, gets both from the address") reads `docs/research/roller-toe-2026-12-25/pair.ts`. That file is tracked, but not on disk in our sparse worktrees (ENOENT, line 193). It is not from this change. The coordinator runs it again after the join, with the file on disk.
- **The one that ran out of time:** "grows lenses on the Canyon's waves, draws them only where their front has reached, and raises the node heights by their tops". It ran 1774 s against a limit of 900 s. No comparison failed in it: the test runs in one piece, and a failed one would have been reported in place of the time.
- **Not finished here**, stopped because they take half an hour each beside the rides; all of "the Canyon roller lens (S3)":
  - "draws the spilling lip as a look only: everything felt is byte for byte the same with it on and off"
  - "keeps the shoulder ahead of each front at the take-off clean green water" (each size)
  - "draws every other spot exactly as before: no spilling lip, its switch changes nothing"
  - "starts the Canyon's front and roller afresh in a sea taken over without them"
- The rest of `SurfZoneSimulation.test.ts` was not run on this branch, and neither was the whole suite.
