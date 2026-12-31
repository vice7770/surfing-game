# The second look at the two speed repairs (Codex, gpt-6.3-astra, xhigh; 31 December, 05:28 to 05:45 UTC)

Read: `git diff c67a515b1 c3cc7e4c5` (both cures joined). Its first look: [review-repairs-astra.md](review-repairs-astra.md); the order: [orders/cures-look.md](orders/cures-look.md). Its words, unchanged:

---

## Wrong water

**1. The board can still get the wrong wall.** `src/physics/SteepPatch.ts:292–315,351–373,1362–1393`.

The division responsible for the 31 m jump is gone. `hit.js` now misses by 0.0005 mm. All six `crest.js` comparisons agree exactly. But the new clearance check still admits substantial errors.

Using the builders’ `steepState` generator, 7 cm cells, body velocity `(8,0,−3)` m/s, first question at −1/60 s and second at zero, `seed.cjs` and `hull.cjs` found these errors in the board’s actual sampler.

| State | First and second positions, m | Error |
|---|---|---|
| 1633 | `(−.13233,.141,−91.861)` → `(.06467,.18662,−91.96175)` | **14.64°**, 43 mm vertically |
| 2289 | `(−.13233,1.401,−92.281)` → `(.06525,1.43367,−92.34954)` | **2.26 m/s** flow |

Both were exact on `72e86d935`. In 1633 the rear contact reaches the shoulder despite passing clearance. In 2289 the rear wave has 2% shape and its carried normal speed is 4.14 versus 6.16 m/s. Moving the final question 1 mm either way along each axis preserves both failures. At −1/960 s they still miss by 13.95° and 2.17 m/s. Three overlapping waves in state 263 gave 17.94° (`s263.cjs`).

On one 2 m wave at z −89.94, travelling at 6 m/s, a body travelling offshore at 6 m/s, ask at x .01, y .22, z −86.71 then −86.86. Both cell sizes give **1.176 versus 0.976 m** (`under2.js`). The contact’s share falls from .999 to .719 as the point travels 25 cm relative to the wave.

Confirmed on synthetic states. Reject carries beyond 10 cm of wave-relative travel for stacked, fading or mixed contacts. That temporary change cleared all these examples (`safety.cjs`).

**2. A newly growing wave can be missed altogether.** `PhysicalSurfWater.ts:813–827`, `SteepPatch.ts:996–1008`.

`bornWet.js` used the old crest pair, front share growing from zero to .015 in one step. Travel with the wave at 6 m/s, x .01, y .405, z −94.605 then −94.505. Both cell sizes put the point **14.2 mm above water** when exact puts it **14.6 mm under**. Asking the second point first agrees with exact.

Confirmed, also on the original baseline. The cell remembers the rear wave even after the front becomes active. Distance alone cannot catch this. Recheck wave ownership, including cached misses, where a lane enters or leaves during the step.

**3. The one-part limit still fails.** `src/wave/BoussinesqSolver.ts:645–654,685–711`.

`ripple.js` now correctly takes two parts. `trough.js` defeats the replacement rule in two steps, without injecting viscosity. Same 8 × 20 tank, 1 m cells, onset .65, still depth 4 m. Row 14 starts at 8.3 m between 9.5 m columns with discharges pointing away from it.

On step two the old rule asks for two parts. The switch chooses one. Estimated rise is **−5.57 m/s**, actual **+5.69 m/s**. Viscosity reaches 22.71 m²/s and the sum **1.0588**, dispersion off. Differences reach 5.37 mm and .028 m/s. Confirmed limit violation. No runaway established. Check the predicted fluxes or retain two parts wherever the depth bound cannot certify one.

**4. Older saves can still resume with too few parts.** `BoussinesqSolver.ts:594–600`, `SurfZoneSimulation.ts:2749–2752`.

`wire.cjs` exercised the actual encoder and importer. A 5.65 m outgoing boundary column produced viscosity 12.62 m²/s before relaxation lowered its depth. The older copy estimated 11.11. With the switch absent it took one part against two, diverging **59 mm and .207 m/s** immediately. Preserve a conservative allowance for boundary relaxation. Current saves matched exactly unpacked, within 0.0001 mm packed. The old `reload.js` bypasses both repairs.

**5. A push still leaves a stale pace with `steepPace=face`.** `SteepPatch.ts:595–616`. `faceCap.js`, 2.1 m depth, 8 m/s crest, 300 N·s at the foot. Even `steepCell=0` gives 5.257 versus 5.416 m/s shoreward and zero versus .073 weight support. Recompute the flow-dependent pace cap after pushes. `faceReset.js` confirms this works. Ordinary `push.js` now agrees exactly.

## Tests and other checks

- `mutate.cjs` ran copied test bodies. `PhysicalSurfWater.steep.test.ts:219–236` passed with **48,371 NaN buoyancy answers**. Assert finiteness before comparing maxima. `BoussinesqSolver.test.ts:1059–1074` passed with the rise estimate disabled, admitting the same 176 steps. The separate onset test caught it. Add the trough.
- `orderHalf.js` agrees exactly. Reversing 9,997 exact queries changed nothing. `slots.js` passed. `off.cjs` matched the baseline through 32 steps, 28 doubled. CPU and GPU share the chooser (`GpuBoussinesq.ts:501`), verified by reading only.
- The strip still misses by .327 m/s across a growing 1.8 m crease (`creaseCell.js`). Check the height regime across time too. The tighter clearance still avoided 2,563 of 7,453 two-wave calculations (`count.cjs`). No frame timings taken.

Temporary probes (kept on the M1). Checkout unchanged. macOS denied the requested priority change. I used background QoS for probes, serially. One interrupted search exceeded three minutes.

**Not yet — reconsider after these contact, step-limit and restore failures pass, with finite-answer assertions and the retained speedup measured.**
