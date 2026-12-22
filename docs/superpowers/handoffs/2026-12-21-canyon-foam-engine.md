# Canyon Beach foam engine

**Approved design handoff · 21 December 2026**

Vicente approved all 30 decisions across four rounds. This handoff contains the design and validation plan. The receiving machine will build the engine and Blender assets.

**Start here.** Run the [starting checks](#starting-checks) and follow [the pilot sequence](#q29--what-should-the-other-machine-build-first). Pick one spilling section in Canyon, record the current front, then drive one Blender-authored rolling head from the local breaking loss. Show Vicente matching ride and side views before producing the full asset library.

**Goal.** From the low ride camera, the player should see a breaking section throw, turn over and settle into drifting lace. Whitewater should respond to the power lost at that section of the wave. The same sea, inputs and rider must produce the same physical ride with either renderer.

| Item | Decision |
| --- | --- |
| Starting point | [`codex/snap` at `83de2afc7`](https://github.com/vice7770/surfing-game/commit/83de2afc750f292bd6253a5adf47e12465bebabd), including the latest Canyon rendering fixes |
| Handoff branch | `codex/foam-engine`, separate from ongoing Snap work |
| First scene | Canyon Beach, spilling breakers. The visible mass of whitewater is the main subject. |
| Later scene | Breaking tubes, including the burst of spray from the mouth. The tube can continue driving the effect where its water surface is hidden. |
| Deliverable | A Markdown work order for the other machine covering architecture, Blender production, milestones and validation. |

## Round 1 · Approved scope

**Q1 · Canyon spilling waves first.** Build for the low riding camera at Canyon Beach. Start with the visible body tumbling down a spilling wave. Reserve the closing barrel and the spray forced out of its mouth for the tube phase.

**Q2 · One engine, four connected effects.** Coordinate the rolling whitewater body, crest explosions, airborne spray and trailing surface residue. Follow one breaking section from lip to spent wash. The dense front needs a changing three-dimensional silhouette that remains convincing as the camera moves around it.

**Q3 · Power drives behaviour.** Read how much power the wave loses as it breaks. A weak section should crumble. A powerful section should throw a thicker, faster mass of water, break into fragments and leave a longer wake. Power should influence foam volume, thickness, forward momentum, turbulence, fragmentation, spray height and persistence.

**Q4 · Blender and real-time motion.** Author reusable simulated forms in Blender. Fit and deform them against the live wave in the game and use particles for detached material. The visible motion must follow the actual break, including sections of different strengths within the same crest.

**Q5 · Preserve rider physics.** The first version reads the simulation and changes the visible wave only. Preserve existing water forces, board response, balance, wipeout and fall rules. A later project may feed foam density, turbulence and momentum back into the rider simulation.

**Q6 · Two quality levels.** Provide a playable level targeting 60 FPS on the M4 Pro and a higher-detail cinematic level for recording. Check actual rendered resolution and sea time advanced per real second alongside frame timing. The existing stationary M5 Pro measurement does not establish M4 Pro performance during a ride.

**Q7 · Independent handoff.** Keep the foam work on `codex/foam-engine` separate from the Snap investigation. Use this plan to track the approved appearance, engine design, Blender workflow, integration sequence, validation scenes and open risks.

## Round 2 · Approved appearance and movement

**Q8 · The first white.** Thin, irregular white fingers begin on the rolling crest. They stretch with the falling lip. Where they hit the face, expand a much denser mass and throw droplets above it. A neighbouring section that has not landed yet can still show clear water below its fingers.

**Q9 · A rolling avalanche.** The head surges forward and folds underneath itself as fresh water boils up behind it. Large turning masses carry smaller eddies that move independently. In a slow side view, a spectator should be able to follow a ridge over the head, down the front and underneath it.

**Q10 · Coherence along the crest.** Allow neighbouring sections to surge, collapse, merge or disappear at different times. Maintain a connected breaking front where the water is continuously breaking. Preserve real gaps and the clean, unbroken shoulder. Avoid recognisable repeated shapes, evenly spaced plumes and synchronised loops.

**Q11 · Aerated seawater in sunlight.** Use bright sunlit ridges, blue-grey shadows in deep folds, self-shadowing between rolling masses and subtle turquoise translucency at the thin margins. Let light scatter through suspended droplets. Resolve fine bubbles close to the camera. The core must retain weight and depth against both a bright sky and a dark face.

**Q12 · Five stages of one continuous life.** Adjacent stretches of the crest can occupy different stages at the same instant.

| Stage | What the player sees | What carries into the next stage |
| --- | --- | --- |
| 1 · Formation | Fine white fingers develop at the lip | The lip's local movement, contact position and timing |
| 2 · Impact | The landing expands into a burst and ejects spray | Direction, strength and momentum of the impact |
| 3 · Rolling | A deep, turbulent head folds forward | Moving foam, local water velocity and remaining agitation |
| 4 · Collapse | The head flattens into swirling patches and streaks | The footprint and drift of the spent front |
| 5 · Residual lace | Openings grow between thin floating strands | The last remnants drift with the surface and fade away |

**Q13 · Visibility from the board.** Let the body obscure the board where it actually overtakes it. It may partially hide the surfer and surround the camera. Maintain enough visibility through airborne spray to read the next section. Use the low ride view to judge playability, then inspect the front from the side and rear for floating edges and holes.

**Q14 · Tube transition, later.** Leave the transparent barrel visible while open. Progressively replace the visibly collapsing portion with dense, hollow, exploding whitewater. Keep the underlying tube geometry available to guide motion and existing physical interactions, even where that water surface becomes invisible. Keep the remaining tunnel clear until the local collapse reaches it.

## What the receiving machine inherits

These observations are from the pinned revision. They describe the existing game. Round 3 records the approved design for extending it.

| Existing component | Relevant behaviour |
| --- | --- |
| [Canyon changes and comparison image](https://github.com/vice7770/surfing-game/blob/83de2afc7/docs/research/stability/recorded-sea/snap/steep/CANYON.md) | The current held Big Canyon B test has a narrower incoming swell. The rear view exposed a sand slit that was fixed by drawing the whitewater after the sea and its patch, before the curl. A separate fix keeps tube shadows bound when reusing cached water shaders. Preserve both fixes. |
| [FoamField](https://github.com/vice7770/surfing-game/blob/83de2afc7/src/wave/FoamField.ts) and [AerationField](https://github.com/vice7770/surfing-game/blob/83de2afc7/src/wave/AerationField.ts) | The solver estimates loss at breaking cells. The visible source, dense coverage and residual coverage have separate meanings. The latter two describe surface fractions. |
| [SpillingFront](https://github.com/vice7770/surfing-game/blob/83de2afc7/src/wave/SpillingFront.ts) and [SpillingCurl](https://github.com/vice7770/surfing-game/blob/83de2afc7/src/wave/SpillingCurl.ts) | The front identifies which wave owns a breaking cell and when a column is reached. The curl supplies local touchdown timing. Its authored splash drives a visual effect. |
| [Roller data](https://github.com/vice7770/surfing-game/blob/83de2afc7/src/wave/rollerTable.ts) and [drawn band](https://github.com/vice7770/surfing-game/blob/83de2afc7/src/wave/drawnBand.ts) | The roller carries crest position, extent, thickness, flow and roughness. The drawn band merges pieces, remembers landing age and clips at the wet edge. One crest can receive several onset IDs. Render slots are reused. |
| [SurfZoneSimulation](https://github.com/vice7770/surfing-game/blob/83de2afc7/src/wave/SurfZoneSimulation.ts) and [SurfZoneRunner](https://github.com/vice7770/surfing-game/blob/83de2afc7/src/wave/SurfZoneRunner.ts) | The band drawn by crest is separate from the roller felt by the rider. The renderer receives roller and appearance tables. A new association between local power and those moving features is needed. |
| [Visible front](https://github.com/vice7770/surfing-game/blob/83de2afc7/src/scene/RollerFrontMesh.ts), [whitewater clumps](https://github.com/vice7770/surfing-game/blob/83de2afc7/src/scene/water/canyonWhitewater.ts) and [surface foam](https://github.com/vice7770/surfing-game/blob/83de2afc7/src/scene/water/canyonFoam.ts) | The current front uses instanced geometry. Textured clumps and the water's own shading contribute separately. Check each layer when replacing the body to avoid two heads or a double burst at one landing. |
| [Blender export precedent](https://github.com/vice7770/surfing-game/blob/83de2afc7/public/assets/medao/README.md) and [profile playback](https://github.com/vice7770/surfing-game/blob/83de2afc7/src/wave/barrel/ProfileLibrary.ts) | There is a repeatable Blender-to-GLB workflow for the pavilion and a separate interpolated frame format for barrel profiles. The animated foam exporter and playback path still need to be proven. |

## Round 3 · Approved generation and playback design

Start with one playable section. The owner approved the approach below, including a pilot to prove the Blender export and playback path. The power-to-foam calibration and asset sizes still need measurement.

### Q15 · Which power should drive a section?

Use the local rate of energy lost in breaking as the main driver. Measure it along the moving crest. Use the existing curl clock to locate impact and the live wave shape to constrain the size of the body. Two equal-height sections can then crumble or explode differently.

**Unit check for the receiving engineer.** In `FoamField.boreDissipation`, gravity × discharge per unit width × head loss gives m⁴/s³. This agrees with `AerationField.addBore`. The m³/s³ comment in `FoamField` conflicts with the formula. The stored dissipation already includes breaking strength. For a representative jump in a model column, the proposed accounting is

```text
power per metre (W/m) = water density (kg/m³) × dissipation (m⁴/s³)
column power (W)      = power per metre × model column width (m)
step energy (J)       = column power × simulation step (s)
```

This is a breaking-loss estimate. Converting it to visible foam volume requires calibration. Read only the current `breakingCells` list up to `breakingCount`. Multiple cross-shore cells may sample the same jump. Compare one representative sample per owned front and column against the existing cell-based aeration total. Check the same wave at two grid resolutions before selecting the aggregation rule. Avoid counting overlapping owners, multiplying by cell area or applying breaking strength twice.

### Q16 · How should a sudden impact differ from a sustained break?

Use a fast response for the initial throw and a slower response for the rolling body. A short powerful impact should throw a high burst. The same energy spread over time should feed a longer rolling head. Keep adding to the body while breaking supplies energy. Let it lose agitation, settle and feed the drifting residue when that supply stops. Preserve clear water ahead of local touchdown except for the approved lip fingers.

Use simulation time for the energy calculation. Treat touchdown as a timing and direction cue for the spilling wave. Count each breaking contribution once. A later plunging-lip input may arrive as energy in joules, so define its ownership before combining it with a bore on the same section.

### Q17 · How tightly should foam follow the wave?

Keep the dense head attached to the live crest and its advancing foot. Orient it to the local wave direction and water surface. Allow rolling folds to surge within that moving region. Let ejected droplets continue along their own paths under gravity and wind. On re-entry, dissolve them into the surrounding foam. Let spent streaks follow the surface current independently of the original crest. End the dense body at the wet edge.

### Q18 · What should Blender produce first?

Start with a short, real-scale section that can be inspected from the riding camera, side and rear. Prove a single landing, overturning head and collapse in the game before authoring a large library. Then author several variations of each of the five forms below. Include torn ends so adjacent pieces can join or open naturally. Blend between strengths with live power. Collapse follows any strength when the supply falls away.

| Blender study | Motion to preserve in the game |
| --- | --- |
| Weak | Thin, uneven fingers crumble down a largely green face. |
| Medium | A continuous turbulent head rolls forward and turns underneath itself. |
| Heavy | A deep advancing mass carries slower large folds and fast small eddies. |
| Explosive | The landing throws a fast burst, tears off pieces and sheds droplets. |
| Collapse | A settling head spreads into swirling patches that feed the surface wake. |

Record the crest anchor, waterline, direction of travel, local axes, units in metres, source frame rate and event times with each asset. Use a common touchdown landmark for the transfer from falling lip to rolling head. Keep a reproducible path from the editable Blender source through the simulation and export settings to the game assets.

### Q19 · How should the game play Blender motion?

Prototype a reusable 3D mesh with stable vertex identities. Bake the changing shape and normals of the simulated foam onto that mesh for a short interval. Prototype GPU vertex animation textures that store the per-frame motion while the live wave bends and positions each instance. Let secondary particles and material detail carry the finest breakup.

A liquid surface can split, merge and change its vertex count. Fit a separate fixed-topology mesh to the simulated motion. Test whether it preserves the rolling silhouette, including undercuts, from all three views. If it loses too much detail, test shorter overlapping pieces before increasing mesh density. Validate vertex correspondence after export and compression. Record GPU memory, texture dimensions, per-stage texture usage and the cost of overlapping transparent spray. This pilot decides the asset format before mass production.

### Q20 · Should identical waves replay identically?

Yes. Use the same sea seed and simulation history to reproduce the same large forms and impact events. Vary neighbouring sections by physical location and their local stage of breaking. Maintain continuity across changes in wave ID, table slot, camera distance and moving grid position. Inherit the existing age when pieces join an already broken crest. On separation, let each part continue its motion without replaying touchdown. A camera move must never retrigger a burst.

### Q21 · Where should the rendering budget go?

Spend detail first on the rolling silhouette and contact with the water near the surfer. At middle distance simplify mesh detail and secondary spray. Far away use the existing lower-cost surface or band representation. Match the shape and timing during transitions. A failed asset load should leave a usable current renderer. Share timing, trajectory and gross foam extent across playable and cinematic quality. Increase mesh detail, shadows, droplets and close-up bubbles for recording.

### Q22 · What moves between machines?

Deliver editable Blender source or a reproducible script that regenerates it, the export tools and settings, a small reference scene, a manifest of dimensions and event times, optimised runtime assets and a known-good comparison capture. Keep large temporary simulation caches outside ordinary Git history. A clean checkout should run the game with the published assets without requiring a local Blender bake. Document how to regenerate a single source asset and verify the exported result. Include the runtime code, reference scenes, comparison captures and validation steps with the deliverable.

## Round 4 · Approved benchmarks and delivery plan

The limits below are approved targets for the pilot. The receiving machine still needs to run the build, record the rides, bake the Blender assets and measure performance on the M4 Pro.

### Q23 · Which footage sets the realism benchmark?

Use real spilling breakers for motion and the current game for a controlled before-and-after comparison. Review each proposed reference in motion before selecting the comparison frames. The external choices below come from their publishers' descriptions. They have not yet been assessed frame by frame.

| Reference | What to judge | Limit |
| --- | --- | --- |
| [Scott Douglass, video of spilling breakers](https://www.youtube.com/watch?v=P3l8PH6jrck) | Candidate field example for the crest beginning to crumble, progression down the face and gaps along the break | Identified by the publisher's description. Playback still needs confirmation. |
| [University of South Florida, Rolling Foam](https://etc.usf.edu/clipvideo/3407-rolling-foam) | A close approach to a rolling foamy front. Look for large folds, breakup at the toe and the time it takes openings to reappear. | Dim light. Use the motion as a reference and set daylight colour in Canyon. |
| [Liu, Diorio and Duncan, Spilling Breakers and Surfactants](https://ecommons.cornell.edu/entities/publication/241339ba-9098-4b87-afaf-44e8da627733) | Slow-motion laboratory footage. Inspect the clean-water onset of weak breaking. | The lab scale and surfactant trials cannot set Canyon's wave height or event duration. |
| [Owner's Abu Dhabi photograph](https://github.com/vice7770/surfing-game/blob/83de2afc7/docs/research/tube-spray-reference-2026-11-14/owner-abu-dhabi-side-on.webp) | Secondary check on spray against a dense core and the silhouette at impact | This is a plunging barrel in a pool. A still cannot define a spilling wave's motion. |

The receiving machine should record the selected source, timestamp range, playback speed, wave type, view and the feature being compared. Prefer any owner-supplied spilling footage at a comparable scale. Keep external footage as reference links. Use original Blender assets and game captures for delivery.

### Q24 · Which views must convince us?

Compare the existing renderer and the candidate on the same simulated wave from the same camera. Start with held Big Canyon B, seed 4, using the [B address under Play on the M4](https://github.com/vice7770/surfing-game/blob/83de2afc7/docs/research/stability/recorded-sea/snap/steep/RECOVERY.md#play-on-the-m4). Leave the current swell spread in place. Change only the foam renderer. The two A and B addresses in that earlier handoff change the water and cannot form this visual pair.

Repeat on seeds 6 and 11. Include a gentler Medium spilling section, a high-power landing and a spent shoreward front. Identify the actual breaking type on each shot. A Big preset alone does not identify a spilling section. Record the seed, query, sea tick, camera transform, field of view, lighting and input history. Match by simulation time, with impact as a visible sync mark. Match exposure and pixel dimensions across the pair.

| View | Evidence to bring back |
| --- | --- |
| Low ride view, primary | An uncut approach in real time, the foam catching the board, then the line opening up. Include a pass beside the clean shoulder. |
| Fixed side | A ridge travelling over and under the rolling head, impact, detached spray and collapse. Inspect once at full speed and again at quarter speed. |
| Rear, looking through the back of the front | Check the water under the fading edge against the [previous sand-gap comparison](https://github.com/vice7770/surfing-game/blob/83de2afc7/docs/research/stability/recorded-sea/snap/steep/canyon-foam.png). |
| Beach and overhead | Check the moving break along the crest, distinct neighbouring sections, the wet boundary and the wake. Include a camera move through all detail levels. |

The repo has useful examples of the [shoulder camera](https://github.com/vice7770/surfing-game/blob/83de2afc7/docs/research/canyon-pocket/second-pass/film/pocket-shoulder.mp4) and [fixed side motion](https://github.com/vice7770/surfing-game/blob/83de2afc7/docs/research/water-look-g11/phase0d/motion-side.jpg). Treat them as camera references. Capture a fresh pair for measurement.

### Q25 · What qualifies as a visual pass?

Present the same landing at full speed first. Use a slow replay to locate the cause of any defect. In the first pilot show one continuous event from the first fingers until the spent foam separates. Extend the shot if necessary to see the wake.

- **Weight and motion.** Follow at least one fold over the head and under its leading edge. A fresh mass takes its place. The side and rear views show depth, including when spray is temporarily hidden for inspection.
- **Timing.** Before local impact, only crest fingers occupy the unbroken face. The dense burst starts at local touchdown or within the following fixed 1/60 s simulation step. Inspect event timestamps separately from displayed frames.
- **Variation.** Show weak, sustained and explosive sections. Stronger input changes the throw, thickness or persistence in a controlled comparison. No visible tile seams, simultaneous resets, duplicate bursts, repeated silhouettes in adjacent pieces or sudden jumps when detail changes.
- **Contact.** No floating fronts, white strips on dry sand, rear sand slits, gaps across a continuously breaking section or dense foam ahead of the unbroken shoulder.
- **Readability.** The body hides the board on contact, droplets thin out and the rider can identify the open line again. Review in midday and low-angle light.
- **Owner judgement.** Vicente judges whether the motion has the weight of moving water from the normal ride view. Record any rejection with the shot, sea time and visible problem.

### Q26 · What performance must the M4 Pro sustain?

Use a production build on the M4 Pro in Chrome with GPU water. Record OS, browser, GPU, actual internal render dimensions, display refresh rate, game quality, sea configuration and power state. The [existing Canyon report](https://github.com/vice7770/surfing-game/blob/83de2afc7/docs/research/stability/recorded-sea/snap/steep/CANYON.md#performance) provides a stationary M5 Pro comparison only.

| Acceptance criterion | Playable | Cinematic |
| --- | --- | --- |
| Resolution and intent | High, 1280 × 720 internal pixels, 60 FPS cap | 1920 × 1080 output, 30 FPS recording |
| Sustained delivery | At least 59 rendered FPS averaged per run, 95th percentile frame interval ≤18 ms and 99th ≤33.4 ms | A 30-second clip contains 900 output frames at evenly spaced simulation times. Report real-time or offline capture and elapsed production time. |
| Sea time | 0.99–1.01 simulated seconds per real second over the measured run | Same event timing as playable mode. A slower offline export may advance a fixed number of sea ticks per frame. |

For the playable test, warm up for 5 seconds and measure the next 90 seconds. Run three matched pairs in alternating order on a quiet machine. Include both an idle water view and an active ride that passes through foam. Measure the main comparison without video encoding or intrusive GPU timer queries. Log the full resolution history. A run that falls below the specified resolution cannot pass this fixed-resolution check. Report each run separately and retain failures. If the current renderer misses the target, show its shortfall alongside the candidate's added cost and revisit the budget before rollout.

### Q27 · How large can the assets be?

Start with a **16 MiB compressed transfer and 96 MiB of resident GPU resources** for the playable foam assets. Treat these as pilot budgets to validate before multiplying the number of Blender variants. Load cinematic detail separately on request. For the first cinematic pilot use budgets of 64 MiB total transfer and 256 MiB total resident foam resources, inclusive of the shared playable assets.

Count delivered mesh, animation and texture bytes. Estimate resident allocations from buffer sizes, texture formats, mip levels, render targets, instance data and both levels during a transition. Keep the peak. Report unrelated game allocations separately. The JavaScript heap counter cannot establish GPU memory. If the pilot exceeds a budget, first reduce redundant frames, far detail and transparent overdraw. Keep the rolling silhouette under review.

### Q28 · What must stay identical, and what can change?

Require identical gameplay for the same initial conditions and tick-indexed inputs. Limit that exact comparison to paired runs of the same build on one machine with the same simulation backend. Compare across machines using the replay, event times and visible result. Keep visual buffers out of the physical comparison.

| Check to add | Pass condition |
| --- | --- |
| Water and rider | Run the same fixed steps with the renderer disabled and enabled. Compare water depth, discharge, breaking strength, felt roller, aeration and turbulence used by physics at each step. Compare board position, velocity, orientation, rider state, fall event and tick. Require exact equality. Include a landing with an upright rider and a wipeout. Capture the first differing tick and field on failure. |
| Power accounting | In a small controlled case, zero breaking loss adds no new foam energy. Doubling a constant loss doubles integrated input energy over the same time. Splitting the same physical crest width across twice as many identical columns preserves total watts. Reassigning an owner or drawing the frame twice cannot add energy. Also report resolution sensitivity on a live wave, where the solver itself may change. |
| Replay and continuity | Log local power, impact time, position, age and variant against sea ticks. Replay with a second display cadence. Cross a grid shift, a merge, a split and near-to-far transitions without restarting an impact. Compare event logs, then inspect the joins visually. |
| Rendering and isolation | Switch tube shading on, off and back on. Visit Canyon, the Wave Pool and another beach, then return. Check cached shader bindings, per-stage and combined texture limits, wet-edge clipping and draw order. Test missing assets, a rejected shader and WebGL context restoration. The current front must remain available, with no doubled body or splash. |

Start from the [existing spilling-lip test](https://github.com/vice7770/surfing-game/blob/83de2afc7/src/wave/SurfZoneSimulation.test.ts). It compares five seconds of Medium water after spin-up in 1/30 s steps. Extend coverage to the new renderer and the actual Big Canyon B ride. The old test alone cannot establish that the board or rider stays identical.

### Q29 · What should the other machine build first?

**First review milestone — one convincing landing in the game.** Before producing the full asset library, show the same short section with the current renderer and one animated Blender section. Show the real-time ride view and the fixed side view. Include the power trace, touchdown mark, approximate asset cost and the time spent drawing the new front. Record what the pilot loses compared with the Blender source.

1. **Establish the baseline.** Save the build revision, exact scene and input history. Capture the current front. Pick one verified spilling section. Trace which crest owns its breaking cells, when it touches down and how far the foot travels.
2. **Prove the motion.** Export one medium-strength Blender section and play it on the moving wave behind a switch. Connect its throw and thickness to measured local loss. Show the fold and its undercut with spray muted, then restore spray. Exercise a weaker and a stronger input on the same form to isolate the effect of power.
3. **Review the pilot.** Ask Vicente to judge the weight and turnover from the paired clips. Check the export, attachment, power accounting and resource cost. Resolve sliding, stretching or a flat silhouette here. If the motion fails, shorten the animated pieces or revisit the mesh fit before baking more assets.
4. **Fill the crest.** Build the remaining studies and variations. Join them along a whole peeling crest. Integrate the existing lip, spray and residual layers with one owner for each event. Add distance transitions, deterministic replay, failure handling and the physical comparisons.
5. **Validate playable mode.** Bring the M4 Pro results and a reproducible candidate to Vicente for a ride. Ask whether he can read the open line as the foam catches him and whether the body feels heavy enough. Keep any requests to change actual board forces separate.
6. **Finish cinematic mode.** Add recording detail after the playable front passes. Deliver a comparison capture, regeneration instructions and clean-checkout evidence. Reserve tube collapse and mouth spray for a separately approved follow-up.

### Q30 · How should the candidate reach Vicente?

Keep the current renderer as the default. Add a new opt-in query parameter, `foamEngine=on`, initially scoped to Canyon spilling waves. It does not exist in the pinned build. With the game running on the port in Q24, open the unchanged B link for the baseline. For the candidate append `&foamEngine=on` to that same B link, keeping `foamBody=band`, `bandReach=lens` and `flowW=pocket`. For another server port, change only the origin in both links. Remove the new parameter and reload to roll back.

While loading or on failure, keep the current renderer active. Switch ownership only when all required assets and shaders are ready. Hide the old body and any duplicate impact effect only where the new renderer has taken over. Preserve the underlying water, residual coverage and unconverted sections. Record the fallback reason so a comparison cannot silently show the old renderer twice.

**Return package for the owner**

- Short synchronised before-and-after clips in the ride and side views, with the rear and shore checks. Label the actual renderer, seed, sea time and playback speed. Provide clean footage as well as a diagnostic view.
- Exact commit, two working local links, launch commands, input replay and camera settings. Include a short list of known defects with timestamps and the rollback step.
- Per-run M4 Pro timing, resolution, sea rate, asset transfer and peak allocation records. Include pass or fail for each comparison and commands to reproduce it.
- A clean checkout that loads the published assets. Include the Blender version, source, exporter version, bake settings, manifest and one tested regeneration command. Identify where any external caches live and which ones are optional.

Keep the new renderer opt-in until Vicente has played the candidate and approved changing the default.

## Starting checks

From an existing clone on the other machine, use a clean checkout. If the branch is new to this clone, the following creates a separate working directory alongside it.

```sh
git fetch origin
git worktree add --track -b codex/foam-engine ../surfing-game-foam origin/codex/foam-engine
cd ../surfing-game-foam
```

If the local branch already exists, use its clean checkout and run `git pull --ff-only` there instead. Verify the pinned Snap revision is an ancestor and record the actual starting commit before adding implementation. From the repository root, the following commands exercise the inherited code.

```sh
git merge-base --is-ancestor 83de2afc750f292bd6253a5adf47e12465bebabd HEAD
git rev-parse HEAD
npm ci
npm run build
npm test -- src/wave/SurfZoneSimulation.test.ts -t 'everything felt is byte for byte the same'
npm test -- src/wave/drawnBand.test.ts src/wave/FoamField.test.ts \
  src/wave/SpillingCurl.test.ts src/physics/rollerFeel.test.ts \
  src/scene/RollerFrontMesh.test.ts src/scene/textureUnits.test.ts \
  src/scene/water/canyonFoam.test.ts src/scene/water/poolPatch.test.ts
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

For manual comparisons with this preview, replace port `5198` with `4173` in the Q24 links. For a preliminary passive survey in a second terminal, with Chrome available, use a fresh output directory.

```sh
out="$(mktemp -d)"
echo "$out"
npm run survey:fps -- "$out/canyon-high.json" \
  --url=http://127.0.0.1:4173/ --presets=high --spots=Canyon --swell=Medium \
  --width=1280 --height=720 --rideSeconds=90 --gpuTiming=false \
  --commit="$(git rev-parse HEAD)"
```

The [existing survey](https://github.com/vice7770/surfing-game/blob/83de2afc7/scripts/browser/fps-survey.mjs) drives the menus. Its `--baseline` comparison targets Padang. The viewport arguments alone cannot verify internal resolution. The receiving engineer still needs to add the paired Big Canyon B replay, full resolution logging, new renderer checks, power trace and Blender export commands. Record these in the delivery notes once tested. Stop the local preview when finished.
