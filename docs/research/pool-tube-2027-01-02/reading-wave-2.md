Not sound

Reviewed `400e614e8`. All findings below were reproduced with probes. Heights are for the 2.0 m wave unless stated otherwise. Lanes are metres from the take-off, distances are shoreward from the crest, and times are relative to local release. Velocities are in the pool frame.

## Findings, worst first

**1. The draining lip still strikes with the wrong velocity.** `PoolCurtain.ts:208–230,256–263,354–360`

At lane 0, +1.90 s, 2.354 m ahead, I followed water launched at +1.1434 s through three successive meshes. It travelled at **20.75 m/s shoreward and 1.17 m/s downward**. The collision offered **10.15 shoreward and 0.50 upward**.

After pouring stops, the interval of launch times shrinks, but the geometry still stretches back to the crest. Mass and velocity follow different clocks. Earlier finding 1 survives during closure.

Build contact positions, velocities and swept paths from the same launch time. Leave any extra closing strip massless. Correct test 08 accordingly.

**2. A board reaction can reverse the surface current abruptly.** `PhysicalSurfWater.ts:1025–1032`, `PoolWave.ts:355–357`

Lane −0.858, +1.310 s, 3.865 m ahead. Applying separate shoreward impulses of 130.69 and 130.70 N·s changed surface flow from **−0.896 to +0.085 m/s**. The grid mean changed by just 0.000005 m/s.

At the first impulse, integrating the column gave 0.02087 m/s against the grid’s 0.03433. The roller multiplier amplifies the retained reaction until its direction crosses a hard threshold.

Give the tube’s reaction a continuous vertical distribution with unit mean, independent of that multiplier.

**3. The moving crest and impact line introduce current steps.** `TubeRun.ts:639–644,660–662,711,831–843`

Lane 0, +1.08 s, 3.76023 m ahead. A fixed point sampled 0.01 ms either side of impact changed from 2.379 to 1.899 m/s shoreward. At +0.40 s the crest crossing changed 5.033 to 5.270 m/s.

The sheet exchanges its entire flux at a line. Spread the same integrated flux smoothly over a finite width in both solver and samples.

The crest also joins different curvatures. At +0.40 s the shoreward slope’s time derivative changed from 27.40 to 0.42 per second. Match curvature at the join.

**4. Switching off changes yesterday’s ride.** `SurfConditions.ts:75–90,195`, `SurfScreen.ts:40,56`

With `?without=newtube`, saved Small, Medium and Practice choices produce 1.8 m instead of main’s 1.5 m. The forecast says 2.0 m, the size row disappears, and Practice loses its aids.

Gate the fixed height, menu and practice rules on the resolved switch.

**5. The light reads a different wave between lanes.** `poolLight.ts:48–65,156–168`

Lane −21.858, +1.20 s, 5.1 m ahead, with the rider there. The ridden height was 0.824 m, the patch vertex 0.840 m and the interpolated shader formula **0.589 m**. Even the clean face differed by 4.1 cm at lane −8.858, −0.20 s, 1 m ahead.

Sample more closely across the crest. Test halfway between lanes. Test 10 checks exact lanes only.

**6. Camera clearance still uses the coarse sea.** `PhysicalMode.ts:3212`, `SpectatorCamera.ts:331,364,375`

Lowered Behind view, lane 0, +0.95 s, camera 0.145 m ahead. The snapshot read 1.664 m against 1.944 m. Clearance fell to 0.520 m against the intended 0.8 m. Pass the analytic lookup to the camera too. Earlier finding 6 is partly repaired.

**7. Foam follows a frozen shape.** `foamLanes.ts:57–65,79–80`

Lane −0.108, +1.060 s, 5.114 m ahead. The foam formula gave 0.115 m/s rise against 2.762, and cross-lane slope 0.003 against 0.693. Supply the changing profile’s derivatives.

**8. Two profile caches depend on call order.** `TubeRun.ts:416,528–547,726–745`

Lane 0. Reading strip volume at −3 s made the subsequent first half-second yield zero instead of 0.449 m³/m. At +1.02 s, calling `nearby(1/120)` changed the same parcel’s rise from −4.95 to −16.39 m/s. Both versions do this. No live caller found using those orders. Guard history creation and invalidate cached neighbours.

**9. Tests miss two mutations.** `tubeWater.test.ts:255–276,374–404`

All 131 passed after changing the release table’s crest entry from 0.307 to 0.507, adding 1.20 m/s, and separately shortening the foot fade from 4 to 1. Check independent reference values.

## Sound checks

- Earlier findings 2, 3, 4, 7 and 8 passed their principal checks.
- Across 1,238,834 samples without reactions, peak vertical mismatch was 0.00035 m/s. Discharge mismatch away from exchange lines peaked at 0.0051 m/s.
- Eight lanes returned their launched volume. No previous wave-border or hour-later height jump reproduced.
- Solver and page agreed within 0.00000006 m. No missing triangles in 180 camera/mesh combinations.
- The cheaper step matched its predecessor across 925 lane cases per height and randomized full updates.
- Warm medians over 600 steps, new/old, were 4.39/3.21 ms update, 2.98/2.63 ms draw and 2.57/1.04 μs surface sample.
- Trough-end, ownership-border and reef mutations failed. Training, school, logbook and hint checks passed. Rooms clear the switch by inspection.

## Not examined

GPU output, live rooms, independent rides, save/load, half-step cover or end-lane foam.

Repository unchanged. Probes and logs were kept outside the repository.