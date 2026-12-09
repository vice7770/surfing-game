# 3.9m registration: a bigger board for the right water's catch (probe-only volume knobs)

*The builder (Claude Opus 5.5), surfer track, 2026-12-09, written from 13:57 UTC, before any dosed row. Branch
`claude/board-volume` from `claude/one-physics` `68d9ab0c`. The brief is `BRIEF.md` in this folder.*

[M] measured from code or rows, [I] inferred. Heights are on still water (the surface at 0), pitch nose up +.

## 1. The knobs (`04394899`) [M]

Three fields of `WOBBLE` (`src/physics/wobbleKnobs.ts`), each in `wobbleOff()`, identity by default, read by no address,
option or saved setting. The probes set them through `KNOBS=…`.

| knob | off | what it does | where |
| --- | --- | --- | --- |
| `boardVolume` | −1 | the board every `BoardBody` builds by default is `buildBoardShape(volumeBoard(litres, split))`: r = litres / 25.75, width × r^split, thickness × r^(1 − split), volume × both. Length, outline, rocker, fins, section and the shell's 2.54 kg are today's. A shape passed in (`options.shape`) is untouched | `BoardBody.ts:652–655`; `volumeBoard` in `boardShape.ts` |
| `boardSplit` | 0 | 0 is thickness only (arm V), 0.5 is width and thickness each × √r (arm W). Read only with `boardVolume` on | the same |
| `proneShift` | 0 | m toward the nose: the prone case of `riderPose` moves every part's z and the support's zMin/zMax by it; each part keeps its height over the deck, so it follows the deck's rise. The push, landing and standing postures and the stance `base` are unchanged | `riderPosture.ts`, the `'prone'` case of `regularPlaces` |

- **Unit checks** (`boardShape.test.ts`, `riderPosture.test.ts`, 34 of 34 with `BoardBody.test.ts`; `tsc` clean):
  - at 25.75 L, with either split, `volumeBoard` returns the reference's numbers and the shape equals today's in every field
    and curve;
  - V (split 0) at 28, 30 and 32 L: every bottom patch's position, normal and area equal today's **to the bit** (`toEqual`
    and `toBe`), the taper equals today's to 12 digits, the volume is the asked one, the thickness scales by r;
  - W32: the patches' y, z and normals are today's to the bit, the areas and the width scale by √r;
  - `proneShift` 0.04 m moves the prone parts and support by 4 cm with the heights over the deck kept, and leaves the
    standing and push postures and the base equal; back at 0 the prone posture equals today's.
- **The shapes:** stringer thickness 6.67 cm × kt and width 46.4 cm × kw:

| board | stringer thickness cm | width cm | volume L |
| --- | --- | --- | --- |
| today | 6.67 | 46.4 | 25.75 |
| V28 / V30 / V32 | 7.25 / 7.77 / 8.29 | 46.4 | 28 / 30 / 32 |
| W28 / W30 / W32 | 6.95 / 7.20 / 7.44 | 48.4 / 50.1 / 51.7 | 28 / 30 / 32 |

### 1.1 Every user of the board's shape the probes' rows can reach [M]

**Read the board's own shape** (`BoardBody.shape`, which the knob sets), so they follow the knob:
- `BoardBody`: the hull's patches, buoyancy, mass, centre of mass, inertia, `halfExtents` (the contact box), the fins'
  foils (`buildFoils`, from the shape's centre and taper), the deck hollow (`placeHollow`, `hollowWetAt`, `deckHollow=dry`),
  the board's own spray (`hullSpraySheets` from its own stations), the pitch ledger and centres;
- `RideSession` (`:384–393`): the rider is built from `this.board.shape`; the leash plug (`:458`), the placing
  (`:521`), the duck-back check (`:687–693`);
- `AttachedRider`: `deckHeight`, `halfWidth`, the postures (`riderPose`), the support and stance feet (`stanceFeet`, from
  the length), the balance's reserve (from the support and stance), the body's water (`waterForces`: on the deck when
  |z| < L/2, the deck cut in `applyWater`, `overHollow`);
- `BoardRecovery` and `DetachedSurfer` (the board's `halfExtents`), `SurfZoneRunner` (`:1007`, the board's width), the
  take-off cue (`speedThroughWater(session.board, …)`);
- the stability report's rides (`scripts/stability-ride.ts`): `new RideSession(opts)` with no shape, so the default board.
  It does not read `KNOBS`; `tools/stability-ride-knobs.ts` sets them first (`tools/knobs-env.ts`).

**Build a default shape of their own** (`buildBoardShape()` with no argument), so they stay today's board:
- `src/game/holdReading.ts:12`: the page's reading of the board grab (the chest's gap to the board's box), drawn on the HUD.
  It is the page's, not the physics' (the physics' grab is `BoardRecovery`, which reads the board's own box). No probe
  constructs it;
- `src/game/PhysicalMode.ts:2109`: the board's mesh only (`createBoardMesh`);
- `src/net/remoteSpray.ts:33`, `src/scene/RemoteSurferViews.ts:16`: other players' boards (online, drawing);
- `src/scene/rig/posturePoints.ts:6`, `src/scene/rig/boardDeck.ts:10`, `src/scene/character/SurferPreview.ts:31`,
  `src/dev/characterSheet.ts:72`, `src/dev/stageFigures.ts:22`: drawing and dev pages.

None of these is physics, and no probe row reads them. So no physics user reads a default shape, and the knob is valid for
every row of this round [M]. A drawn board in a feel ride would show today's board; there is no feel ride this round.

**Constants tied to today's board:** `duckingBody.ts:22` quotes 234 N of net buoyancy in a comment; the press's `push` is a
modelling force, not derived from the shape. The duck dive does not happen in these runs.

## 2. The controls (brief §5 step 2), registered before they ran

- **C-off:** K, seed 1, knobs off, against K0's `<scratch>/39k/runs/b1/K/big_s1.jsonl`, row for row. Set aside: the control
  row's `knobs` (three new fields) and `spinUp` (wall time), and the `q` rows' three new fields `bB`, `bBp`, `bO`. Every other
  field of every row must be equal.
- **C-25.75:** K, seed 1, `boardVolume=25.75` (split 0), against C-off: equal row for row, the control row's `knobs` aside.
  Both splits give the same shape there (the unit check), so one run checks both.
- **C-quick:** the quick stability report with the knobs off, through `stability-ride-knobs.ts`, against the committed
  braced baseline (`baseline-quick.json`): no regressions, and the rides equal.
- If one fails, the round stops there.

## 3. The statics (`tools/statics.ts`, output `<scratch>/39m/out/statics.out`) [M, a static solve; not a game process]

3.9k's solve (the game's parts, prone places and wet law; it reproduced 3.9i's flat rows within 0.7 cm and 0.05°), with the
knob's own shapes and the `proneShift` knob itself.

| board | today's place: pitch, nose, tail (cm) | board / body support N | the board's support, centre from the tail | the place keeping today's nose (+2.3 cm): proneShift, pitch, tail | board / body there N |
| --- | --- | --- | --- | --- | --- |
| today 25.75 L | +6.36°, +2.3, −26.3 | 256 / 485 | 0.825 m | — | — |
| V28 | +7.98°, +5.9, −27.7 | 275 / 466 | 0.814 | 1.72 cm, +6.14°, −25.6 | 279 / 462 |
| V30 | +8.46°, +7.2, −27.9 | 291 / 450 | 0.804 | 3.03 cm, +5.97°, −25.1 | 299 / 442 |
| V32 | +8.75°, +8.0, −28.0 | 306 / 435 | 0.795 | **4.17 cm**, +5.81°, −24.6 | 318 / 423 |
| W28 | +7.88°, +6.0, −27.3 | 275 / 466 | 0.813 | 1.75 cm, +6.00°, −25.2 | 279 / 462 |
| W30 | +8.20°, +7.2, −27.1 | 291 / 450 | 0.804 | 3.07 cm, +5.69°, −24.2 | 299 / 442 |
| W32 | +8.39°, +8.1, −26.7 | 306 / 435 | 0.794 | **4.23 cm**, +5.38°, −23.3 | 318 / 423 |

- **The coordinator's §7 table is reproduced** to 0.1° and 0.1 cm in every cell, and the shifts to 0.1 cm.
- **One correction to §7's [I]:** the board's support does not act further forward. At today's place its centre moves
  **3 cm aft** (0.825 → 0.795 m from the tail at 32 L), because the bigger board rests more nose-up with its tail as deep.
- **The level board with the nose bottom at +2.5 cm** is short by 378 N today, 352 N on V32 and 333 N on W32 (§7: 352 at
  32 L). It is still far from level.

**The weight split at rest, today's place** (N; each group's own buoyancy against the weight it carries):

| board | board | pelvis | torso | head | arms | legs | body | the board carries of the body |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| today | 256 / 25 | 155 / 196 | 85 / 226 | 0 / 49 | 86 / 98 | 159 / 147 | 485 / 716 | 232 |
| V30 | 291 / 25 | 150 / 196 | 63 / 226 | 0 / 49 | 79 / 98 | 159 / 147 | 450 / 716 | 266 |
| V32 | 306 / 25 | 146 / 196 | 55 / 226 | 0 / 49 | 75 / 98 | 159 / 147 | 435 / 716 | 281 |
| W30 | 291 / 25 | 149 / 196 | 63 / 226 | 0 / 49 | 79 / 98 | 159 / 147 | 450 / 716 | 266 |
| W32 | 306 / 25 | 144 / 196 | 56 / 226 | 0 / 49 | 75 / 98 | 159 / 147 | 435 / 716 | 281 |

- The legs float more than their weight on every board (they lie past the tail, fully wet). The head is dry.
- What the bigger board adds is taken from the torso (−30 N at 32 L) and the arms (−11 N): the higher deck lifts the chest out.

**The Q4 what-if** (Dempster's masses via Winter 2009 Table 4.1: the trunk's 49.7 % split 20 : 23 into pelvis and torso, head
8.1 %, arms 5.0 % each, legs 16.1 % each; each part's volume ∝ its mass at 950 kg/m³; today's places):

| board | pitch, nose, tail | board | pelvis | torso | head | arms | legs | body |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| today, game masses | +6.36°, +2.3, −26.3 | 256 / 25 | 155 / 196 | 85 / 226 | 0 / 49 | 86 / 98 | 159 / 147 | 485 / 716 |
| today, Dempster | **+2.15°, −4.1, −19.7** | 259 / 25 | 110 / 166 | 63 / 190 | 0 / 58 | 65 / 72 | 244 / 231 | 482 / 716 |
| V32, Dempster | +5.97°, +5.3, −22.2 | 313 / 25 | 99 / 166 | 29 / 190 | 0 / 58 | 51 / 72 | 249 / 231 | 428 / 716 |
| W32, Dempster | +5.67°, +5.5, −21.0 | 313 / 25 | 98 / 166 | 30 / 190 | 0 / 58 | 51 / 72 | 249 / 231 | 428 / 716 |

- **Q4 moves the rest more than the volume does, and the other way** [M, static]: Dempster's masses take today's board
  4.2° nose-down (the nose 6.4 cm lower, the tail 6.6 cm shallower). 32 L at today's place takes it 2.0–2.4° nose-up.
- Why [I]: Dempster's heavy legs lie past the tail, fully wet, and nearly float themselves (244 against 231 N), so moving
  10 % of the mass from the trunk into them takes weight off the aft trunk on the deck without loading the tail.
- On V32 or W32 with Dempster's masses the board lies at +5.7 to +6.0° with the nose 5.3–5.5 cm out: about today's pitch,
  a nose 3 cm higher, and the tail 4.5–5.5 cm shallower.
- This is a calculation only. It runs no game process and changes nothing in the game.

## 4. The arms, doses and P's place

Every run: b1 (hold 5, stick 1 s), Big, seeds 1–3, `none:straight`; his address with the braced and dry legs and `vb`
(`&cueLater=on&plantFloor=6&flows=three&legTwist=braced&barBreak=vb&deckHollow=dry`); K adds `&flowW=kinematic`; the speed
probe from this branch with `PRONE=on`. Bundles from `04394899`.

| arm | knobs | water |
| --- | --- | --- |
| V32, W32, then V30, W30 | `boardVolume=32` / `30`, `boardSplit=0` (V) or `0.5` (W) | K |
| V32, W32 | the same | T |
| P | the better of V32 and W32 by K's stands (W if tied), with `proneShift=0.0417` (V32) or `0.0423` (W32): the static place keeping today's resting nose | K |
| 28 L, the better arm | only if 30 or 32 passes C1, or 30 and 32 differ by 4 stands or more | K |
| flat water | last, and only if 3.9i's `MODE=flat` runs as it is with the knobs: V32, W32 and P | still water |

## 5. The lines (the brief's §6, restated)

- **C1, the catch:** on K, at least 12 stands of 42, with the median speed through the water at the stand in 15–19 km/h.
- **Reported for every arm and dose, on K and T:** windows of 42; the stands with each stand's speed through the water; the
  face under the board and the angle to the face over its own windows (`k0face.py`); the tail's depth and the nose's height
  in the second before the window (`cT`, `cN`); the speed through the water and over the ground in the 3 s before the window;
  the weight split over the 3 s and the 1 s before the window (the board's buoyancy `Fb`'s vertical part, the body's own
  buoyancy `bB` and by group `bBp`, the water's other forces on the body `bO`); the hull's pitch moment against T's window on
  matched waves (`k0chk.py`, each K arm against today's T).
- **T, the control:** its stands and their speeds against today's 19 of 42 (median 21.0 km/h). A loss of 3 stands or more is
  a cost.
- **The standing cost** (§5 step 7): the smallest dose and arm that passes C1; if none, the one with the most K stands if it
  has at least 7. Stability by CLAUDE.md's regression rule (the quick report); agility by H at +0.3, +0.5 and +0.75 s and the
  wrong-way minimum through +0.5 s, with the balance falls and the speed over the ground at +1 and +2 s, on 3.9j's b1 and rb1,
  seeds 1–3, today's water, that board against the knobs off. Judged together, never traded silently.

## 6. The predictions

**The coordinator's (§7), restated:** V and W at today's place catch no better than K0 (3 of 42), and may catch worse; P
gains a little at most; none passes C1. Why measure anyway: the rest is not the catch; on flat water the paddling board sat
at +11° with the nose 15 cm out, so the moving attitude may differ.

**Mine** (written 13:57–13:59 UTC, committed before any dosed row):
1. **No arm passes C1.** V32 and W32 on K stand 1–6 of 42 each; V30 and W30 0–5. Median stand speed through the water
   12–15.5 km/h, below 15–19 on every arm that stands at all.
2. **V against W:** within 3 stands of each other on K. If they differ, W stands more [I: its 11 % wider bottom carries
   more planing lift at the same speed; V's bottom is today's to the bit, so V changes only the buoyancy, the deck's height
   and the inertia].
3. **P** gains 0–3 stands over its arm, and does not pass.
4. **In the second before the window, on K:** the nose stands 1–6 cm higher than K0's and the tail no shallower (within
   ±3 cm of K0's). The angle to the face over the windows is within ±3° of K0's 11.0°.
5. **The weight split before the window (3 s), on K:** the board's buoyancy 25–60 N more than K0's, the body's own buoyancy
   25–60 N less, at 32 L; the body's other water forces within ±20 N.
6. **The paddling speed** in the 3 s before the window: within ±0.15 m/s of K0's through the water. Less wet body means less
   drag, but the board rides more nose-up.
7. **The hull's moment gap against T's window** (k0chk): stays at least 30 N·m before the window and 90 N·m over it (K0:
   45 and 135).
8. **T:** V32 and W32 lose 0–3 stands against 19; the median stand speed stays within 1.5 km/h of 21.0. A loss of 3 or more
   would be reported as a cost.
9. **28 L** is not run (no pass, and 30 and 32 within 4 stands of each other). The standing cost is skipped unless an arm
   reaches 7 K stands, which I do not expect.

## 7. Where things are

- This folder: `BRIEF.md`, this file, `tools/` (`statics.ts`, `knobs-env.ts`, `stability-ride-knobs.ts`, `build.sh`,
  `queue.py`).
- Scratch: `<scratch>/39m/` (`bin/`, `rep/`, `runs/`, `logs/`, `out/`, the jobs files and queue logs).
