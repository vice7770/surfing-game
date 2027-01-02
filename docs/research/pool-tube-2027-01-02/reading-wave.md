Not sound

I reviewed `2d4cfd529`. All numbered findings were reproduced with probes. Lanes are metres from the take-off, distances are shoreward from the crest, and times are relative to local release. The 2.0 m wave is a bench case.

## Findings, worst first

**1. The falling lip strikes with the wrong velocity.** `PoolCurtain.ts:217–235,357–365`

At 1.8 m, lane 0, +0.95 s, I followed parcel 28 across three samples with the same launch time. It travelled shoreward at 10.39 m/s and downward at 3.55 m/s. The collision offered the rider 5.89 and 0.09 m/s respectively. The code differentiates a geometric row while water flows through it. This substantially weakens the strike. Differentiate at constant launch time. Test 08 currently enforces the wrong velocity.

**2. The flow cannot account for the changing face.** `PoolWave.ts:340–347,378–381`

The discharge accounts for translation alone. At 1.8 m, lane 0, +1.55 s, 2.3 m ahead, the surface rises **1.69 m/s faster** than the discharge supplies. The board encounters a rising wall without the corresponding transport.

I measured the surface-height rate plus divergence of prescribed discharge at 129,015 matched points per wave, across 15 lanes, −3 to +4 s, every 0.05 s and 0.1 m from crest to 6 m.

Root-mean-square mismatch in m/s, **new / old**:

| Region | 1.5 m | 1.8 m | 2.0 m |
|---|---:|---:|---:|
| Crest | .031/.007 | .031/.107 | .031/.011 |
| Face, 0–3 m | .145/.731 | .173/1.192 | .189/1.258 |
| Foot, 3–6 m | .171/.302 | .171/.468 | .160/.436 |
| Taper | .126/.400 | .161/.594 | .184/.703 |
| Broken, +1–4 s | .369/.572 | .478/.923 | .548/.977 |
| Overall peak | 1.56/4.79 | 1.73/6.90 | 1.84/8.65 |

The separate vertical surface condition fares better. Peak errors were .094/.123, .084/.178 and .084/.221 m/s respectively, concentrated near the crest.

Integrate the missing transport along each section, accounting for sheet exchange, and use it in both discharge and the reconstructed current. Differentiate the moving profile directly at the crest.

**3. The sheet loses water during flight.** `TubeRun.ts:205–210,280–282`, `PoolWave.ts:451–460`

At 1.8 m, integrating a complete pour at 60 Hz, lane 0 launched 0.839 m³/m and landed 0.791. Lane −75.12 launched 0.400 and landed 0.148. The landing uses the diminished present lip height. Retain each parcel’s launch flux through landing and use that history for drawdown.

**4. Flat water can disable swimming.** `TubeRun.ts:280–285`, `PoolWave.ts:412–420`

At 1.8 m, lane −85, +1 s, 3.36 m ahead, height and velocity were zero but breaking was 1.0. `DetachedSurfer.ts:857` disables swimming above 0.7. Lane −100 actually releases 6.60 m inland. The shallow bar itself cannot throw a surfer there because the wave has already vanished. Fade breaking and rollers with the surviving wave.

**5. Save/load discards physical state.** `SurfZoneSimulation.ts:2789,2827–2829`, `PoolWave.ts:361,385–390`

At 1.8 m, lane 0, +1.55 s, 2.3 m ahead, after a 100 N·s reaction, restoring changed shoreward flow from 1.262 to 1.272 m/s and air fraction from 4.8% to 7.8%. Differences persisted next step. This also affects the old tube. Save reactions and turbulence, and rebuild geometry without reseeding transported fields.

**6. Camera and cover disagree with the rider.** `PhysicalMode.ts:2678,3631`, `PoolWave.ts:335`

At 1.8 m, lane 0, +0.8 s, 0.15 m ahead, the transferred snapshot’s camera lookup gave 1.000 m against 1.283 m analytically. At +0.9 s, 3.15 m ahead, half-step cover differed by 9 cm. Use the analytic camera lookup and sample the curtain at body time.

**7. The fixed depth materially changes board-relative flow.** `PoolWave.ts:340`

At 1.8 m, lane 0, release, 1 m ahead, using local depth changes shoreward flow from 1.23 to 1.62 m/s. Ten seconds earlier at the crest it changes 2.28 to 1.54. Use local depth. Ride consequences need playtesting.

**8. Minor discontinuity.** `TubeRun.ts:269–272`

At 1.8 m, lane 15, −0.01 s, the taper clock introduces a 0.087 mm height jump. Negligible riding effect. Ease the clock continuously across the boundary.

**9. Cost.** `PoolWave.ts:366–375`

Two warmed 1.8 m benchmarks showed 34–40% higher median update time. The faster run measured 14.28 versus 10.19 ms. Hoist pulse boundaries per lane and cache stationary flight calculations.

## Sound checks

- Switch-off matched main across 15,000 samples and solver, sheet and impact comparisons. Training and school configurations stayed unchanged. Rooms pin the switch off by inspection.
- Solver and analytic page heights agreed across 1,056,440 wet cells and half-step samples.
- Mean level repeated every ten seconds. Hour-later height differences stayed below 0.000001 m.
- Lane +30 retained 1.66 m at z −45, falling smoothly to zero at −25. No discontinuous push found.
- All 20 tests passed. Seven separate mutations triggered failures.

## Not examined

Rendering, foam rows, menus, live rooms or further rides. Repository unchanged. Probes and logs are in `(a temporary folder)`.