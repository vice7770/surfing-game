# Independent review — `f2fdb8a84`

**Verdict: hold the merge.** I found two drawing-program faults and four problems with the water's response to changes during play.

All **241 tests across six suites passed**. `tsc -b --force` also passed here, including the file with the four known faults. I ran the additional numerical checks through `quiet.mjs`. The worktree remains clean.

## Findings, worst first

### 1. The Canyon's Fast simulation can produce an invalid water shader

**`src/scene/water/paddleWaterGlsl.ts:93,139–144` · `src/scene/WaterSurface.ts:689–690,823`**

Choose Fast water simulation, Rich water look and Water round the board. The fine patch's vertex program refers to `wallAt` and `vSteepNormal`, neither of which exists without the steep-face program.

The Fast solver does not build that face (`src/wave/SurfZoneSimulation.ts:2284–2299`). The player risks missing water around the board, including when standing and cutting a groove.

**Confirmed by generating the actual shader text.** Both declarations were absent, and both references were present. The Accurate Canyon program had the declarations. The existing fine-patch test actually generates the broken variant and passes because it checks strings without compiling GLSL.

**Smallest cure:** use `waterXZ` and the cubic slope alone when the finished vertex program has no wall. Test both solver variants.

### 2. Turning the pool's water reaction off and back on loses its uniforms

**`src/scene/water/paddleWaterGlsl.ts:155–162` · `src/scene/WaterSurface.ts:734,824–826`**

Paddle in the Peeling tube, turn Water round the board off, let that program compile, then turn it back on. The returning cached program can draw with stale values or the wrong texture.

**Confirmed in the material callbacks and Three.js cache code.** The returning key matched the original key, but the intervening compile lost all five uniforms, including `paddleCells` and `paddleShare`. Three.js uses that last uniforms object on a cache hit (`WebGLRenderer.js:2223–2257`).

The project already has a cure for precisely this problem. The new wrapper runs outside it. The fine material has the same ordering defect if it compiles a variant without the paddle uniforms.

**Smallest cure:** put `keepCompiledUniforms` outside the final paddle wrapper, or supply the five shared uniform objects on every compile while keeping the shader text conditional. Add an on–off–on test using the project's existing uniform-retention check.

### 3. Hands can make splashes in mid-air at the foot of a Canyon wave

**`src/scene/water/paddleWaterView.ts:149–152` · `src/game/PhysicalMode.ts:3209` · `src/scene/water/paddleDrops.ts:25`**

The Canyon reads the original cubic surface even where the steep-face map has moved that water. The hands, hull and drops consequently use a different surface from the one drawn.

**Reproduced with the existing `grooveOnWall.test.ts:58–76` wave shape**, using the real steep map, snapshot sampler and paddle view.

| At world z | Drawn height | Paddle contact height | Difference |
|---|---:|---:|---:|
| 3.562 m | −0.319 m | +0.953 m | 1.272 m |
| 6.638 m | −0.500 m | −0.147 m | 0.353 m |

At the second place, where the drawn surface was level, a hand remaining more than 30 cm above it triggered 16 drops. The first was born at −0.144 m.

**Smallest cure:** use the Canyon's mapped surface lookup wherever the steep face moves the water, retaining the cubic lookup elsewhere. Use that same height for the hull, hands and drops.

### 4. A restart can bring back the high-speed pattern

**`src/scene/water/paddleWaterView.ts:94–126` · `src/wave/paddleWater.ts:149–173` · `src/game/PhysicalMode.ts:2898–2911,3013–3023`**

The field clears after a jump, but the view keeps its previous visibility and speed fades. A new sea or lesson can also reuse the old clock and position. The zero-time return then preserves the previous water entirely.

**Reproduced at 30 Hz**, starting with an already visible wake, using the existing high-speed test's measure of maximum height multiplied by drawing share.

| Starting condition, then 8 m/s | Peak weighted height |
|---|---:|
| Fresh view | 0.021 mm |
| After a 5 m jump | 65.8 mm |
| After rewinding the clock | 65.8 mm |
| After a three-second gap | 51.7 mm |

The coordinator's test requires less than 5 mm. It passes for a fresh view. A replacement sea at the same clock reading also retained the previous field and stirred-water maximum exactly.

**Smallest cure:** reset the complete view on a new host, a change in the rider's reset counter, a detected jump or a discontinuous clock. Reset the fades and patch position alongside the field. Keep ordinary paused pictures untouched.

### 5. One invalid coordinate can permanently lose the fine patch

**`src/scene/water/paddleWaterView.ts:105–125,155–167`**

An invalid board coordinate during a visible wake gets into `passed`, the patch's accumulated position. All subsequent positions then remain invalid. An invalid clock similarly poisons the fades.

**Reproduced.** After one `NaN` board x, followed by three seconds of valid paddling, the field was finite and visibility was 1, but both patch coordinates remained `NaN`. They were still invalid after sleeping and waking the view. A single invalid time left visibility `NaN` after three seconds of valid updates.

The coordinator's deep-hand fix does keep the numerical field finite.

**Smallest cure:** reject non-finite times and poses before advancing the view or writing uniforms. Reset `passed`, `wasX`, `wasZ`, the clock and fades on that path.

### 6. A discontinuous hand movement can launch enormous drops

**`src/wave/paddleWater.ts:157,272,287–290` · `src/scene/water/paddleDrops.ts:22–29`**

A large wave crossing the hand, a model replacement or a delayed picture can give the hand an enormous apparent entry speed. The drop mass is limited, but its launch velocity is unlimited.

**Reproduced with the real drop generator and `fanPosition`.**

- A hand going from 10 cm above to 7 m below in one 30 Hz picture registered 213 m/s. One drop rose **22.47 m**.
- A 50 cm crossing over a half-second picture registered 5 m/s, although the actual mean speed was 1 m/s. The elapsed time used for velocity had been shortened to 0.1 s.
- The highest entry speed I found across the five saved movement fixtures was 5.79 m/s.

These are synthetic discontinuities. I have not established their frequency in ordinary play.

**Smallest cure:** discard entries across discontinuities, distinguish elapsed observation time from the capped simulation step, and bound the speed handed to the drop generator.

### 7. Waiting and pausing still cost work

**`src/scene/water/paddleWaterView.ts:116–126,155–158` · `src/wave/paddleWater.ts:149–188`**

After the wake disappears, a prone surfer still runs the entire small-wave calculation to detect the next disturbance.

**Measured:** during four seconds of settled waiting at 30 Hz, there were **120 field steps and zero texture updates**. Ten identical paused updates while the wake was visible marked the texture dirty ten times. Actual GPU uploads depend on whether the page redraws.

**Smallest cure:** skip the write on unchanged paused pictures. For waiting, measure the remaining CPU cost separately and correct the claim that waiting costs exactly what it did before. Preserve detection of waves moving an otherwise still board.

### 8. The field's cached coefficients ignore a change in viscosity

**`src/wave/paddleField.ts:125,154–159`**

**Reproduced:** changing viscosity from zero to 0.002 m²/s at unchanged depth and timestep gave a central impulse height of 0.89724 instead of 0.84999 on a freshly constructed field.

The shipped water uses constant viscosity, so I found no current player-facing consequence.

**Smallest cure:** include viscosity in the coefficient cache comparison.

## Where I found nothing wrong

**Small-wave physics.** I independently calculated seven simultaneous modes, including oblique waves, negative wave numbers, both Nyquist directions and the mean. I compared height and potential after eleven 0.037 s steps at depths of 0.25, 2.4 and 11 m, with viscosity enabled. Maximum absolute errors were below \(8\times10^{-16}\) in both fields.

I found no sign, normalization, packing, finite-depth frequency or mean-potential error.

For the long check I repeated 36 recorded cruising pictures with continuous translation, at 30 Hz for one simulated hour, on level water 3 m deep. That was 108,000 advances of the actual 64 × 64 field, including the hull, hands, damping and rim.

| Measurement | 10 minutes | 60 minutes |
|---|---:|---:|
| Peak absolute height in preceding interval | 8.193 cm | 8.193 cm |
| Mean height at interval end | 0.0916 mm | 0.0916 mm |
| Peak absolute potential sampled each second | 0.15734 m²/s | 0.15734 m²/s |

No progressive growth or accumulating mean appeared. The rim intentionally removes volume and energy, so conservation without the rim is a separate check.

**Ride isolation.** I found no path feeding these waves back into the board, sea solver, balance or hand controls. The view copies pose data. The drops use their own seeded generator. I exercised a full ring limited to 17 records with 64 writes. It wrapped correctly and stayed within its limit. A full ring can replace older board spray visually, as designed.

**Ordinary transitions.** The existing tests passed for stopping, standing, falling, ordinary pause, slow motion, fresh high-speed entry and deep hands. I found no separate camera-change or beach-walk defect. Rooms clear the configuration, and Low's Classic program excludes the paddle shader.

## Work that runs anyway

| Location | Remaining work |
|---|---|
| `paddleWaterGlsl.ts:29–45` | Module-level 64 KiB cell buffer, texture and uniforms, including on Low. |
| `PhysicalMode.ts:455,2411,2822` | Configuration, construction and sea selection. The field's typed arrays alone occupy 346,928 bytes, allocated even on Low with the page's default switch. |
| `main.ts:574,1674` | Graphics preference assignment and passing the view into water layout. |
| `PhysicalMode.ts:3209` | Update call and argument evaluation every physical picture. |
| `paddleWaterView.ts:93–96` | Phase and eligibility checks before the sleeping view returns. |
| `WaterSurface.ts:821–826,841` | Eligibility checks, program invalidation on changes, and line selection where the groove is enabled. |
| `paddleWaterGlsl.ts:74–90,98–119` | On enabled Rich materials, the extra varying, visibility branch and fragment operations remain even at zero share. The pool uses that material across its water. |

Once standing or fallen long enough, I found no continued field step or cell upload. The remaining shader cost needs GPU measurement. The README's claim at lines 10–11 that it then costs nothing is too strong.

## What the passing checks leave open

- `paddleWaterView.test.ts:20–25,57–140` generates shader strings. It neither links them nor exercises Three's cached uniform reuse.
- `textureUnits.test.ts` does not install the new paddle wrappers. I separately applied its sampler counter to composed Rich programs and obtained 7 vertex / 16 fragment samplers for the detailed Canyon and 7 / 14 for the pool. I found no sampler overflow in those combinations.
- The extra varying deserves a real link check. One detailed Canyon variant declared 73 varying components before Three's remaining chunks and compiler elimination. Declaration count alone cannot establish compatibility.
- The signed integer mask and nearest float texture reads look correct for WebGL 2, including negative cells. Safari and Firefox remain unverified.
- `paddleWaterGlsl.ts:124–135` correctly throws for a missing or duplicated required insertion point. I exercised both. `ReadyPrograms.ts:58–78` catches preparation failures and logs them, but there is no paddle-specific fallback during ordinary drawing. A broken insertion can interrupt rendering. The optional white-foam insertion can silently disappear.
- `paddleWaterView.test.ts:168,213,279` checks visibility, field values and a fresh high-speed start. It misses idle CPU work, repeated texture writes, previously active resets and the actual rendered patch boundary.
- The recorded fixtures are useful numerical evidence. They do not establish bit-for-bit equivalence of complete rides with the switch on and off.

No browser was opened, no automated ride was run, and no project files were changed.

## Merge decision

**Do not merge `f2fdb8a84` into `main` as it stands.** Cure findings 1–6 first, then verify the Fast Canyon, the returning pool program, wave-face hand contact and restart transitions before releasing it.