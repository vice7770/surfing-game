# Codex (gpt-6.3-astra, effort high) on the smaller rule of `claude/lost-board`, 31 December 2026, 13:50 to 13:55 UTC

The order: `orders/lost-board-2.md`. It read 96c7e5341 against e6502380d. Below, its answer word for word. What became of each point (Claude, the M1):

| Point | Checked | What was done |
|---|---|---|
| 1. The same bits for a slow, a held and an attached board | By my own programs: 104 of 104 dives on still water end the same, 25 of 25 falls whose board stays under 10 rad/s | Nothing |
| 2. The spin is still fed below the limit, within bounds | `lost-board/limit.ts`, 300 directions at each rate, 10 s in the air: at most five times the energy (from 8 rad/s), and never faster than 14.8 rad/s from a start at 11. In 406b0ef93 121 of 300 boards thrown at 12 rad/s are no number by then, here none | Nothing |
| 3. A held board could still lose its number (shown for a made-up grab of a board at 140 rad/s) | `lost-board/monkey.ts`, five hours of the game under random hands: 1,607 dives with the board at 58.5 rad/s at most, 2,772 grabs by a swimmer with 33.1 at most, no number lost | Nothing: the new ride of e6502380d stands behind it |
| 4. The test would pass if the ride told the board too late | Yes: with the line moved behind the board's step it passed | The test now looks as the board's own step begins, and fails with the line moved (ee35c9848) |

---

1. **Bit identity holds for identical incoming states.** `BoardBody.ts:1850–1852` preserves every multiply and subtraction in order. Run `lost-96c7e-parity.cjs` against `406b0ef93`, zero differing substeps across 360 slow and 240 fast held. Starting at exactly 10 rad/s, the first difference came on substep two, at 10.00445.

   Read `BoardBody.ts:621–624,1025,1264–1272` and `RideSession.ts:627–665,735–796,834–883,950–970`. Reset, placement, mid-step separation, grab, release, remount and all three dive endings select correctly. `held` can be stale between steps but is overwritten before use. No bypass callers found. Standalone boards default loose. Remote boards use transmitted poses (`RemoteSurferViews.ts:26`).

2. **Repeated feeding is real but bounded.** `BoardBody.ts:1852,2743–2758`. Run `lost-96c7e-air.cjs`, 64 Fibonacci-sphere directions at each integer speed 8–14 rad/s, 10 seconds airborne, 60 Hz, four substeps.

   Of 448 throws, 207 crossed upward repeatedly, 204 still gained energy after nine seconds. Worst energy gain was **4.81×**, starting at world ω = (−1.785, 1.635, 7.625) rad/s. Fastest gaining board reached 13.44 rad/s. Overall maximum was 18.79 without gain.

   The reference inertia bounds energy immediately after any slow substep below 22.50 J, hence subsequent torque-free speed below 41.61 rad/s. The fast rule preserves that energy.

3. **Held overflow remains possible.** `BoardRecovery.ts:138–150,296–309` checks nearest-point relative velocity and caps braking torque. Run `lost-96c7e-check.cjs`, synthetic 140 rad/s grab with matched point velocity, swimmer contact and still water, snapped leash. Still holding at 3,007 rad/s on frame eight, NaN on nine. Midpoint control survived. No evidence ordinary play supplies that initial spin. Dive grip loss depends on sustained pull (`duckingBody.ts:166,191`). Read `RideSession.ts:607` and `SurfZoneRunner.ts:947–973` confirms replacement catches it.

4. **Coverage gap.** `RideSession.test.ts:411–425` passes if assignment moves immediately after `board.step`. Assert at entry. `BoardBody.test.ts:151–162` misses regressions shared by both paths. The spin tests can fail. Both files passed, 66 tests.

into the game as it is
