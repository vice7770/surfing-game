# Codex (gpt-6.3-astra, effort high) on `claude/lost-board`, 31 December 2026, 12:38 to 12:44 UTC

The order: `orders/lost-board.md`. It read the branch as it stood before its repairs. Below, its answer word for word. What became of each point (Claude, the M1):

| Point | Checked | What was done |
|---|---|---|
| 1 a lost number goes over the arms that hold the board into the lip's drops, before anyone looks | true | mended: the runner asks right after the bodies' step, before the lip strikes, and `sound` looks at the speeds of the board and of every part of the swimmer, not at the places only. A test that failed before |
| 2 `sound` does not see the head's swing and the upper body's turn, which are drawn | true | mended: it asks every drawn point of the surfer and the drawn turns. Ten tests, seven failed before. It costs 0.6 microseconds a step |
| 3 the axis of a whirling board wanders | true, and known: 7 degrees in a second and a half at 44 rad/s, up to 17 at 90 | said in the comment. Nobody sees the axis of a board that turns seven times a second; its energy stays right, and that was the fault |
| 3 beside other forces the twist does a little work | true: 0.29 J in 42 substeps at 90 rad/s, of some 900 J | left |
| read: the duck-dive, a free board, a board in the swimmer's hand change too, not only a board after a fall | true | the claim is put right: the same until the first fall OR the first duck-dive |
| read: a new surfer loses "slow board" and "quick moves" when the page says nothing in that very step | true (the page says them with every step) | mended: the runner keeps what was said last. A test that failed before |
| read: benches and film tools that hold `runner.session` in a variable keep the old surfer | true | left: the runner says "The ride lost a number at ..." in such a case; look for these words in a bench's output |

---

**1. A bad board can still poison the sea.** `SurfZoneRunner.ts:941–957` strikes the lip before checking `sound`. While holding a board, `BoardRecovery.ts:299–362` transfers invalid spin to the swimmer’s arms. `DetachedSurfer.ts:729–737` passes their invalid velocity into a nearby parcel. `PlungingLip.ts:1112,1161–1163` checks the query position only.

**Run, isolated Node `contact` probe.** After 75 swimmer steps, successful grab, injected NaN board spin, one recovery step and a real lip parcel at the hand. All seven node positions remained finite. Both arms and chest had NaN velocities. The parcel’s three velocities became NaN, then all three coordinates on its next step. Check motion before striking and reject invalid contact impulses.

**2. `sound` misses drawn quantities.** `RideSession.ts:603–606`, `AttachedRider.ts:4938–4966`, `SurfZoneRunner.ts:219–226`. Same probe, standing. Injecting NaN into `swing.angle` left `sound=true` and produced three NaNs at the head. Invalid `twist.angle` likewise passed into drawn twist. No spontaneous occurrence established. Check velocities and rendered pose inputs.

**3. The airborne turn loses direction.** `BoardBody.ts:2729–2742,2114–2117`. The quaternion advances with final spin while the torque uses midpoint spin.

**Run, isolated Node `drift` probe.** Identity orientation, world spin (64,0,63) rad/s, 60 airborne steps at 60 Hz, four substeps each. Relative rotational energy error stayed below 8×10⁻¹⁵, but world angular momentum deviated 16.57° at step 58. At (300,100,300), 78.73° after one step. Zero stayed zero. The same 90 rad/s case starting 1 cm above flat water booked +0.293 J of gyroscopic work over 42 substeps. The correction conserves energy only in isolation.

**Read only**

- Signs, current world tensors and all four gyro bookings agree (`BoardBody.ts:1465,1837–1912,2757–2758`). Detached swimmer uses constrained particles and capped drag (`DetachedSurfer.ts:807–855`).
- Attached pop-up, climb, pool and practice retain the old expression. Separation changes remaining substeps immediately. Duck, free, held and payload-only boards change (`RideSession.ts:728–737,828,942–954`). Remote reactions can change your sea before your fall (`SurfZoneRunner.ts:824–827`). Standalone benches bypass rescue.
- Worker snapshots, camera cuts, logbook resets, stance, pool line and normal page settings check out. Omitted requests lose slow-board/quick overrides (`SurfZoneRunner.ts:965`). Cached sessions survive replacement in `surferFilm.ts:50`, `duckDiveStrip.ts:144`, `ride-report.ts:223`, `stability-ride.ts:221`, `test-wave-probe.ts:391` and `jevSurf.ts:131`.

into the game after these repairs
