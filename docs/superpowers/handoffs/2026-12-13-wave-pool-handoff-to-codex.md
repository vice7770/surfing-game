# Handoff to Codex: the Wave Pool's waves (2026-12-13)

*Written by the Claude coordinator (Opus 5.5), 2026-12-13, 02:30 UTC.*

*Corrected 02:34 UTC: the first version missed Codex's own pool trial of 2026-12-12 on `codex/pool-clearance`. It is pushed but not merged; see "Codex's trial, not merged" below.*

**The work to do is in the [work order](2026-12-13-work-order-pool-tube-codex.md), written at 02:51 UTC.** It asks for a rideable pool tube that looks like the Canyon, and an investigation of whether the Thrown lip is the best option. This file is the history behind it.

## The owner's word

On 2026-12-13 the owner asked what is being done for the waves in the Wave Pool, and said he wants to pass this work to Codex. This document hands it over.

**Where the pool's waves stand:**
- No Claude builder or advisor works on them now.
- Claude's last change to them landed in main on 2026-12-03.
- That day he paused Claude's wave track with "no wave work only movement". Claude's wave rounds since then were all at the Canyon, not the pool. His later word, 2026-12-09, keeps the reef tube for the last stage.
- **Codex's own trial** of 2026-12-12 is on `codex/pool-clearance`, pushed but merged into neither main nor his game. See below.

## What main has (your base)

**The Wave Pool's Waves row** (`spot=pool`) offers Training, Barrel and **Thrown lip**.
- The Thrown lip is experimental and solo only. Online rooms neither offer it nor run it.
- It is set through `poolWaves` and `poolLip: 'thrown'`, with `THROWN_LIP_CHOICE` in `src/game/PhysicalMode.ts`.

**How the Thrown lip works.** It is prototype D, a lip thrown live on the pool's sea; test T6 in the wave-strategy ranking.
- **The face:** for the last 1.6 s before the throw, the Basilisk case gives the face and the root (his "hybrid").
- **The rows** leave the root at the case's measured time, place, speed and rise, Froude-scaled. This is his "measured" launch rule, about 1.0–1.2 C.
- **Their flight** is under g = 9.81. They take their water and momentum out of the sea, so the ledger is exact and nothing is created.
- **Landing:** they land on the drawn surface and turn white only there.
- **The rider** collides with the same sheet and takes the lip's strike, an inelastic exchange in `src/physics/AttachedRider.ts`.
- **Code:**
  - `src/wave/thrownLip/ThrownLip.ts`;
  - the case frame (`CrashCurve.caseFrame`);
  - the sheet, `src/scene/LipSheetMesh.ts`;
  - its shading, `src/scene/water/richLip.ts`.

**Switches,** all off by default:

| Switch | What it does | In main since |
| --- | --- | --- |
| `?thrownSheet=smooth` | Look round 1: a smoother sheet (folds 11.1 → 2.5 %, 264 → 79 triangles) | `62510505`, 2026-12-02 |
| `?lipShade=slab` | The dark-wedge fix: the sheet drawn as a slab of the pool's water, so the wave behind shows through, instead of near-opaque deep navy | `ef78cb8f`, 2026-12-03, the last change |
| `?thrownLip=on` with `?poolSize=ref`, `?wave=library`, `?tubeForm=` | The research switches T6 ran on | before 2026-12-02 |

**To look at it:** open the game with `?thrownSheet=smooth&lipShade=slab`, then go to Wave Pool > Waves > Thrown lip.

**To film it:** use the dev recorder (`src/dev/rideRecorder.ts`, since `4619499b`) with `?inpage&record&spot=pool&size=big&waves=thrown&watch=15&side=12&shoreward=8&lift=4`. The receiver is `node scripts/ride-video-receiver.mjs <dir>`, on port 5199. Two cautions:
- Ride films fail, because main's surfer falls within 0.6–1.4 s from the pool's starts.
- The default low camera hides the lip, so keep `lift`.

## Codex's trial, not merged (`codex/pool-clearance`, 2026-12-12)

**The branch:** `c3e5e89a`, two commits on main `1a4404f1`, 18 files. Its notes are `docs/research/thrown-lip/pool-join.md`. Both switches act only in solo Wave Pool > Thrown lip.

**`?poolJoin=lead`** is a diagnostic. It places the face profile 0.55 × the local foot depth further along the wave ray before the anchor is smoothed.
- At 1.8 m, the toe difference at touchdown goes from +0.69 m to −0.06 m.
- The median intrusion goes from 35 % of H to 0 %.

**`?poolJoin=ride`** is a gameplay trial. It keeps the lead placement and adds 0.24 √(g h₀) of launch speed along the ray; the momentum is taken from the solver. It also sets the smooth sheet, the slab shade and the roller after the tube, and lets a crouch take cover under the lip.
- At 1.8 m, the median reach goes from 0.57 to 1.05 m and the gap from 0.43 to 0.95 m.
- The area at stage 0.8 is 0.184 H². That is above the 0.109–0.159 H² reference.
- **To try it:** `npm run dev:pool` opens `?poolJoin=ride&graphics=high`; then Surf > Wave Pool > Thrown lip > 1.8 m.

**Before it could merge:**
- **His ride** is needed. Codex's own notes say a wider opening does not yet make a stable ride.
- **The extra launch speed is his call.** On 2026-12-01 he chose the measured launch rule, and this goes beyond the measured release table.
- **It touches `src/physics/PhysicalSurfWater.ts`.** That is rider physics, so a merge into his game needs the stability report as well as the pool's byte probe.

## What was done, in order

1. **2026-11-30 to 12-01: T6 on the live pool sea.**
   - The launch rule, the hybrid and the release table were his calls.
   - Run 2 failed on the frame (the drawn crest ran at 7.29 against 5.39 m/s). After his "Basilisk's pace" the pace held (1.02×).
   - The join failed: the sea's face runs ahead of the case's (seam 0.52 m with no rows, 0.74 m with them). The advisor found no design within the rules.
2. **2026-12-02, about 00:10 UTC:** stopped at his call, keeping the parts.
3. **2026-12-02, about 03:05 UTC:** merged at his word as the pool's Thrown lip choice (`69d84f85`).
4. **2026-12-02, about 12:45 UTC: his first look,** from films: "the speed and consistency looks good. But the wave is really rough, can we work on the way it looks". His plan:
   - first a stable, good-looking tube in the Wave Pool;
   - later, the Canyon's reef section, where a tube function driven by the beach's conditions makes tubes that differ wave to wave.
5. **2026-12-02: the look consult.** The rows pleat, the cut stands the root up as a box, and old joins make long flat panels. Look round 1 followed and was merged at his word (`62510505`).
6. **2026-12-03: the dark-wedge round,** merged at his word (`ef78cb8f`). The wedge was the sheet drawn near-opaque in deep navy with no light through it from those views. It was not round 1's doing.
7. **2026-12-03, about 10:12 UTC: Claude's wave track paused** at his word.
8. **2026-12-12, 12:08–12:33 UTC: Codex's clearance trial** on `codex/pool-clearance`, described above. It is pushed and not merged.

## What is open

**Waiting on him:**
- **His look** at `?thrownSheet=smooth&lipShade=slab`, which he has not given. With the slab, the lip may read too faint: it has no refraction and no torn edge.
- **His ride of the strike.** Round 1 gives fewer, bigger hits for the same total: 6.0 → 14.2 N·s each, Δv 0.26 → 0.62 m/s.
- **His ride of Codex's `?poolJoin=ride` trial,** on the unmerged branch `codex/pool-clearance`.

**Not started:**
- **The torn edge** of the lip (thread E).
- **The slices.** Round 1 missed its 2 % fold bar at 2.5 %. The rest comes from the drawn tube's slices, which swing about 4° while the root jumps 0.11–0.21 m. Fixing that touches `CrashCurve.slice`, and the scope is his call.
- **A possible later round, his call:** port the exact ledger and thrust placement (`ThrownLip.take`, `thrust`) into `PlungingLip.drawFromCrest`, where the momentum the rings cannot give is only counted today.

**Known limits, as T6 measured:**
- The tube is small at both sizes; a rider does not fit.
- The seam, about 0.6 m, stays at the wave's foot. The join is not fixed.
- Do not retry the thrown lip on a sea that cannot make its own steep face. The pool's sea holds 13–18°, and the Kennedy onset holds it at about 23°.

**Parked by his word:** the Canyon reef tube (step 2 of his plan). He named it the last stage. Nothing starts on it until he reopens it.

## Where to read

- `docs/research/water-physics/ONBOARDING.md`, "Threads to pick up" (main). Branch `claude/lip-wedge` (`e33e8ab1`) adds only the wedge-merge note.
- `docs/research/thrown-lip/`:
  - `README.md`: T6's runs and the Thrown lip choice;
  - `look/README.md`: the look consult, round 1 and the wedge;
  - the briefs and `REGISTRATION.md`;
  - the probes: `t6-probe.ts`, `bytes-probe.ts` and `look/sheet-probe*.ts`.
- `docs/research/water-physics/thrown-lip-consult.md`: the advisor's consult and addenda.
- The cross-machine pickup on `claude/ride-everything` (2026-11-24 file): the 2026-12-02 and 12-03 entries.

## Main is not his game

**His game runs `claude/ride-look-legs`** (`c70366fe` today), served on port 5193, not main. It carries Claude's look and wave switches: waterGlow, faceStreaks, faceLight, tubeShade, barBreak, canyonMiddle, seaGuard, frameCap and others. None of them are in main. Two touch the pool:
- `?waterGlow=on` lights the pool's lip, on faces steeper than about 45°.
- `?faceStreaks=on` draws on the pool at about half strength.

**A bug main still has.** three.js reuses a cached program but hands it the uniforms of the material's last compile. In `WebGLRenderer.js`, `materialProperties.uniforms = parameters.uniforms` runs only on a new compile.
- **The effect:** a material whose compile adds uniforms under a condition (a switch, a look, a route) can draw with missing or stale uniforms after the condition changes.
- **His build's fix:** `keepCompiledUniforms` in `src/scene/water/keptUniforms.ts`, recorded in `docs/research/uniform-keep/README.md` on his build.
- **For you:** if you add conditional uniforms to the pool's lip materials, use the same pattern.

**Shader merges into his build** go through the Claude coordinator. `WaterSurface.ts`, `SpotSeabed.ts` and `PhysicalMode.ts` conflicted twice on 2026-12-13.

## His standing rules for this work

- **Switches:** put each change behind a URL switch, off by default, with the default byte-identical. `docs/research/thrown-lip/bytes-probe.ts` checks the pool's bytes.
- **His word:** no wave change ships without his look or ride. Merges, defaults and scope are his word.
- **Frame rate:** every setting holds 60 fps on his M4 Pro. Report the sea's speed with the frame rate.
- **Shared machine:** ports 5193–5195 are his. Claude's builders use 5241–5262 and CDP 9421–9441, and take a GPU-timing lock before timing. Ask the Claude coordinator for its path, so your timing and theirs don't overlap.
- **Pictures:** he wants pictures with every question.

## The question still open

What he wants first from Codex on the pool is his to say. The candidates:
- his ride of the `codex/pool-clearance` trial;
- his look at the slab lip;
- the torn edge;
- the slices;
- a pool sea that makes its own steep face.
