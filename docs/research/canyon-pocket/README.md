# Canyon water · checkpoint for Claude · 15 December 2026

**Work paused at the owner's request. Claude takes the next pass.** Continue on `codex/canyon-pocket`, separate from the rider build. Keep the switch off by default. No merge. The owner limited verification to wave measurements and unit tests. Do not run automated rides or the stability bench without a new request. The earlier ride instructions and all 23 results below describe the previous water at `330b07509`.

[Watch the water before and after](film/Canyon-break.mp4) · [Approved side view](film/side-1-4.jpg) · [Original film, outward bulge at 11.00 s](film/Canyon-Practice.mp4)

The approved still is the first placed shot at +0.067 s. The unwanted shape is the second shot at 21.2 km/h and 40.3° on the HUD. Frame 330 of the original trace puts the board 12.76 m behind the front along x, while the nearest lane still had almost full strength. At that sea time the old shape pushed the half-height line about 2 m toward the beach. The new shape pivots near half height, draws the lower face inward and advances the top. It also retains adjacent raw heights for the cubic rise near the takeoff boundary. The lookup slope now measures the steepest shoreward descent of the cubic face.

The two pocket arms now limit the actual spilling front to 3.8 m/s along x, chosen to sit just below the alongshore component of 20 km/h at 45°. This does not change swell travel toward the beach or add rider force. The comparison shows the same rider-free CPU sea on both builds, Practice seed 1, 64 components, 60 Hz ticks 1470–1720, every other tick rendered, first real time then half speed. At 2.40 s in the comparison (tick 1614, sea time 26.90 s), front 1000008 is at x −159.33 m before and −131.27 m after. Its peak alongshore speed went from 13.70 to 3.80 m/s. The strongest measured shoreward slope among the active one-metre sections was 10.33 m behind the foam before and 3.73 m ahead after. This is one crest.

The four suites listed below passed 183 tests. No rider replay, stability result or feel verdict on this revision. Next check the visible join, persistence across different crests and fragment handoffs, and takeoff-edge rise. The earlier first-right fall remains unexplained. No change to rider code, the default game or port 5193.

## Questions for Claude

Please take over the wave pass. Keep the earlier contact questions to existing evidence and code only. The owner's judgement on keeping up with the break is pending.

---

# Canyon steep pocket · M4 handoff · 15 December 2026

**Continue on `codex/canyon-pocket`.** The latest code and evidence are in `aeb980ccb`. The branch starts at main `022807096`, as requested. No merge into main, no release, no change to surfer forces. The switch is off by default. Keep it experimental.

[Watch the work ride](film/Canyon-Practice.mp4) · [Watch original and pocket together at quarter speed](film/Comparison.mp4) · [Read the 363-frame trace](film/trace.csv) · [See the measured sections](film/sections.svg)

**Next on the M4** — Reproduce the first wave's uncompressed right turn. The revised pocket improves the slope locally but loses the rider one tick past the five-second mark. Fast foam also outruns the steepest section. Investigate both before increasing the lean. The first job is to make the steep water usable beside the foam.

## Start here

Use a clean checkout on the M4. If the branch already exists locally, switch to it and fast-forward with `git pull --ff-only origin codex/canyon-pocket`.

```sh
git fetch origin
git switch --track origin/codex/canyon-pocket
npm ci
node_modules/.bin/vite --host 127.0.0.1 --port 5195 --strictPort
```

[Open Canyon Practice with the pocket](http://127.0.0.1:5195/?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&fastRail=on&canyonPocket=on&physical&spot=canyon) · [Open the control](http://127.0.0.1:5195/?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&fastRail=on&physical&spot=canyon)

The full address is below. The switch is `canyonPocket=on`. The direct local start needs `physical&spot=canyon`. Removing the pocket flag gives the control. Ordinary play draws a new seed, so use the recorder or bench for a matched sea.

```text
http://127.0.0.1:5195/?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&fastRail=on&canyonPocket=on&physical&spot=canyon
```

[Original work order](https://github.com/vice7770/surfing-game/blob/a5afb57504258c7d8dc412b261ca3388048b26d5/docs/superpowers/handoffs/2026-12-15-work-order-canyon-pocket-codex.md) · [Earlier branch measurements](TODAY.md)

The work order proposed a different starting branch. The explicit request to work from main took precedence. Main has two beach peaks and lacks several newer rider, art and synthetic wave switches. The link keeps the requested options for portability. Unsupported options have no effect. The historical numbers belong to the earlier rider branch. The pool, reef, sandbars and rider implementation are untouched. Removed transparent water treatments stay out.

## What happens in the film

The 12.10 s work film runs at normal simulation speed, 1280 × 720, 30 fps. It shows three separate attempts on Practice seed 1 at midday, mid tide, calm wind, high graphics, 64 components, CPU water and 60 physics steps per second. The paddle-in is first in the edit. The two standing shots were recorded earlier in the same sea. There are no mid-ride placements. Each shot includes its fall.

| Film time | Start | Observation |
| --- | --- | --- |
| 0–9.00 s | Paddle from the lineup, sprint, pop at the cue, steer right, compress | Stood for 3.78 s. Peak ground speed 31.7 km/h. Entered the tracked area at 7.10 s, 2.75 s after standing. Stayed there 1.03 s before a balance fall. At 7.67 s the board saw 23.5° at a point where the original water gave 6.6°. |
| 9.00–10.53 s | Standing shot 1, tick 1494, x −133 m, z −115.75 m | First measured angle 27.2°, peak 31.1° while standing. Lost balance at +0.65 s. The separate switch-off run fell at +1.03 s. |
| 10.53–12.10 s | Standing shot 2, tick 1585, x −145 m, z −103 m | Peaked at 42.9° under the board, behind the fast front. Lost balance at +0.68 s. This is the steepest filmed instant, well outside the target position ahead of the white. |

The lesson starts point 45° to the right at 5.6 m/s relative to the water. Actual initial speeds over ground differ. The HUD uses horizontal ground speed and the local gradient in both horizontal directions. The original angle in the trace samples the untreated water at the same board coordinates. The second movie instead runs the first placement twice from the same clock and world position. The trajectories diverge. Neither measurement proves a sustained speed gain. An independent frame read confirmed both short standing rides and visible separation. None of the shots completes a bottom turn and climb.

![One-metre grid with equal horizontal and vertical scales](film/sections.svg)

The dot marks the board in each shoreward section. The dashed curve includes the original roller. See the [front control](film/front-off.jpg), [front on](film/front-1-4.jpg), [side control](film/side-off.jpg), [side on](film/side-1-4.jpg) and [second side view](film/side-2-4.jpg). The stills are perspective views. Use the measured cross sections for true scale. The [failed start](film/failed-start.json) at tick 2372, x −127 m and z −97.75 m fell immediately on a 32° surface twice.

### Record it again

Run `npm run record:ride` alongside the dev server. Open the full address above in Chrome with `&record&inpage&components=64&graphics=high&source=practice&pocketRide=sequence` appended. WebGL and WebCodecs are required. The receiver writes MP4s, stills, profiles, JSON and a log under `recordings/`. Preserve those outputs before another run reuses the same names. The film concatenates shots 0, 1 and 2 in that order. Shot 2 is conditional on the first attempt falling early.

For the matched first placement use `&pocketRide=standing&pocketStart=1494,-133,-115.75` instead of `&pocketRide=sequence`, then repeat with the pocket flag removed. The three numbers specify the 60 Hz tick before placement and the two world coordinates. Use `&pocketRide=standing` alone with the switch on to seek an active right-hand face. The receiver logs the start it chose.

## Implementation and choices

- `src/wave/CanyonPocket.ts` tracks spilling groups 1 and 4, the start peak right and far peak left. A fragment can join a nearby track. The tracked x travels at up to 8.8 m/s. Strength changes by at most 1.15 per second per lane. The latest time ramp takes 1.4 s, shorter than the suggested 2 s. The first 11 m from each peak are protected at the nodes. Measure between nodes as well.
- Use option A, moving higher water farther shoreward. The inverse gradient limits the lean to 3 m per metre of elevation. A monotone map compresses the face, stretches the back and distributes the remaining integration error behind the crest. It leaves the underlying solver alone. The isolated section conserves its sum. Full live sections still need verification.
- `src/wave/SurfZoneSimulation.ts` applies the correction after the sea step, moves roller and curl records, resamples foam, and supplies the same height correction to render buffers and direct queries. `src/physics/PhysicalSurfWater.ts` uses that correction at render nodes, samples displaced flow and adds the slope term to the surface rise. The rise now uses cubic weights. The earlier linear version missed the synthetic moving surface by 0.39 m/s. No extra horizontal acceleration or explicit forward lean velocity was added. Check the latter against the work order.
- `simulation.pocket?.read(x, z, waveId?)` returns the nearest one-metre section. Any joined fragment ID can address the track. `frontX`, `pocketX`, `ahead`, and `crestZ` are metres. Positive ahead follows the peeling direction. Strength is 0–1. Slope is the steepest shoreward node difference in degrees. The reported pocket position is a tracking target. Measure the actual maximum separately. A returned row alone does not establish that the board is on that face.
- `src/game/PhysicalMode.ts` gates the switch to Canyon B. `src/main.ts` clears it in room overrides. `src/ui/App.ts` handles direct Canyon starts. `src/dev/rideRecorder.ts` and `src/dev/canyonPocketRecorder.ts` are the development recording path. The probe and paired scripts live here and in `scripts/stability-*.ts`.
- Option B, a formula profile, would have to match the changing sea at both edges. The historical pool reference gives 51° at 2 m and only 0.8 m bottom radius. Option C requires a new solver. Option D changes peel speed and the chosen sandbars. No like-for-like prototypes of B–D were run. The proposed same-wave comparison and alternate left-arm study remain open.

## Measurements and reproducibility

[Paired profiles and ride entries](results/practice-paired.md) · [Stability report](results/stability.md) · [Seed 3 control](results/practice-seed3.txt)

The paired run uses Practice seed 1, four detected waves and five pop-up drives per wave, each compared with the same inputs off. A prone twin never pops. The benchmark turns at +1 s for 1 s. The movie turns at +0.1 s for 1.55 s. The film and bench therefore sample different lines. A reported entry requires 2–5 m ahead, 0–5 m shoreward of the crest and strength at least 0.68. That is a diagnostic definition, not an acceptance target.

The original control, initial pocket and revised pocket are saved as [off](results/off.jsonl.gz), [on](results/on.jsonl.gz) and [revised](results/revised.jsonl.gz). The initial pass had no reported regression. The revised run used the code in `9c8ae956c` and the instruments in `70047d206`. Later changes added the fragment lookup, tightened gating on other beds, and saved the films. Rerun after changing any physics.

```sh
mkdir -p dist/canyon-review
gzip -dc docs/research/canyon-pocket/results/revised.jsonl.gz > dist/canyon-review/revised.jsonl
python3 -I docs/research/canyon-pocket/compare.py dist/canyon-review/revised.jsonl
nice -n 15 npm run report:stability -- --jobs 1 --out dist/off --baseline dist/control.json --update-baseline
nice -n 15 npm run report:stability -- --jobs 1 --out dist/on --baseline dist/control.json --extra '&plantFloor=6&canyonPocket=on'
python3 -I docs/research/canyon-pocket/compare.py dist/on/practice_s1.jsonl
```

**One regression remains.** The second bench command returned exit 1. For `practice:s1:w1:none:right` the switch-off board was attached through +5.0167 s. With the pocket on it separated at +5.0167 s. The report calls this a wave fall using the prone twin. The session itself says balance. Keep both readings. At +1.5 s the turn speeds were 29.70 off and 29.74 on in km/h. At +4.85 s they were 10.32 and 9.59, and balance reserves were 0.583 and 0.028. At +5.00 s speeds were 8.27 and 7.30 and both reserves were zero. The test recorded one extra step beyond its nominal five seconds. Do not remove that step to hide the failure. Inspect the water and contact history starting before +4.8 s. The fourth wave's two uncompressed turns fell later, +1.48 s against +1.07 s.

## All 23 objectives

Unless stated otherwise the sample is the seed 1 Practice bench above. Profiles are read every 0.2 s, counting moving fragments with paired faces at least 1 m high. The counts include repeated readings along each wave. The separate seed 3 control ran for 120 simulated seconds at 30 Hz. Its right-arm medians at 2, 4 and 6 m were 16.5°, 16.3° and 15.8°. The 30-wave requirement on each sea remains open.

| # | Target | Evidence and remaining work |
| --- | --- | --- |
| 1 | Half-height 40°, 35°, 28° at 2, 4, 6 m | Miss. Right off → on 13.4 → 16.0°, 13.1 → 15.0°, 12.4 → 14.1° across 119, 118, 118 pairs. Left on 14.9°, 13.0°, 13.3° across 53, 51, 49. |
| 2 | At least 30° through 25–80% height | Miss. Very low minima in both groups. Inspect crest choice and dry-edge samples. |
| 3 | Bottom radius at least 2 m | Smallest reported right 2.35 m, left 3.28 m. Limited moving sample only. |
| 4 | Steady fade after 6 m, within 2° by 12 m | Median at 12 m unchanged on each arm. Per-frame monotonicity remains open. |
| 5 | No fold or slope above 55° | Monotone node map. No breach seen in these samples. Check cubic interpolation, joins and larger seas. |
| 6 | Steepest point 1–4 m ahead for 80% of life | Open. Shot 2 already starts 7.7 m behind. Measure actual maxima separately from the target. |
| 7 | 18–32 km/h for 80%, no long stops or jumps | Cap 31.68 km/h along x. A seed 1 front ran about 13.7 m/s, outrunning the track. Full ground-speed and stall statistics missing. |
| 8 | Full by 5 s then 80% of run, median 6 s | Open. A time ramp alone cannot establish this. |
| 9 | At least 80% of breaking waves | Open. Count linked crests, not fragments. |
| 10 | Entry after takeoff | 0/20 bench stands entered by the proxy. The earlier turn in the movie entered once for 1.03 s. |
| 11 | Right and left | Both instrumented. Ride evidence is on the right. |
| 12 | Practice, Medium, Big, tide and wind | Practice, calm, mid tide only for this branch. |
| 13 | Gain 3 km/h per second at 20 km/h, 45–60° and 2–5 m ahead | Unproved. Measure speed over ground and through water separately. Add a drag breakdown. Neither placed start holds the specified line. |
| 14 | Keep up without pumping | Unproved. Both short standing starts lose balance. |
| 15 | Strength step ≤2%, moving height step ≤4 cm | Synthetic strength ramp passes at 60 Hz. Moving height and turnover between fragments need a live per-step bound. |
| 16 | Volume within 0.5%, extrema within 2 cm | Section sum passes in isolation. Live measurement flags crest/trough differences up to 37.43/1.47 cm right and 12.04/17.51 cm left. Recheck peak matching, particularly group 1 fragment 1000026 at sea time 72.2 s. These paired searches can choose different peaks. |
| 17 | Drawing within 1 mm, rise within 0.1 m/s | Passes the synthetic cubic test. Check through roller arrivals, dry nodes, currents and all graphics presets. |
| 18 | Preserve takeoff | 20 pops and stands per side, 10 falls within 2 s per side and no board lost in pop-up. Small sample. |
| 19 | Stability | One flagged regression above. Six lasted the report window against seven off. A water kick has not been ruled out. |
| 20 | Visual continuity | Front, side, film and paired sections saved. Check beach view, alternate ride views and spray alignment in motion. |
| 21 | M4 Pro 60 fps, sea ≥0.99× at every preset | Pending. Recorded on M1 offline. The video frame rate is unrelated to real-time performance. |
| 22 | Byte-identical off and online exclusion | Warm one-step checks compare absent and off, encoded state and rendered water for Canyon, pool and reef. Room override and wrong-bed tests pass. Multi-step comparison to clean main and a live room remain open. |
| 23 | Shared read-only lookup | Implemented and tested for both arms and joined fragment IDs. See the API notes above. |

## M4 continuation order

1. Reproduce the raw and revised runs from the saved evidence, then inspect the failing right turn at sea time 41.47–41.69 s near x −124 m. Log board height, vertical speed, water rise and contact loads. Check whether the loss starts before any crest or fragment transition.
2. Follow the same physical crest in the paired measurement. Record the actual strongest point and signed gap to the foam. Resolve the 72.2 s crest mismatch before treating it as real water gain. Check how to keep steep water beside a fast front while protecting takeoff and the 4 cm bound.
3. Add a sustained 45–60° drive using the lookup. Compare slope, water velocity, drag and speed without adding a rider force. Check the 2372 placement and whether `followSurface` counts advection twice on the corrected flow.
4. Expand the organic runs to at least 30 independent waves per size, both arms, then tides and wind. `--mode full` adds Medium and Big seeds 1–3. Increase the Practice seed and period coverage separately. Follow [the probe commands](TODAY.md) from this branch. Use at most two long jobs, with `nice -n 15`.
5. Check every graphics preset on the M4 Pro only with no bench running and no browser on 5193. Leave 5193 alone. The play link uses IPv4 port 5195. Use ports 5271–5279 and 9451–9459 for auxiliary servers and browser debugging. The final feel test remains three pumps, a bottom turn, a top turn and a cutback to the foam. Wait for the owner's decision before merging.

```sh
node_modules/.bin/tsc -b
node_modules/.bin/vitest run --maxWorkers=1 src/wave/CanyonPocket.test.ts src/wave/SpillingFront.test.ts src/physics/PhysicalSurfWater.test.ts src/game/PhysicalMode.test.ts
node_modules/.bin/vite build
```

The M1 run passed type checking and all 177 tests in those four suites. Production build passed with a large-chunk warning. Run the separate stability comparison above even when those checks pass.

## Questions

Can the rider-side trace expose contact loads and balance components for the first right turn from +4.6 s through +5.02 s? Which existing measurement best separates hull drag from the water's contribution to ground speed? No rider changes are required to reproduce this checkpoint.
