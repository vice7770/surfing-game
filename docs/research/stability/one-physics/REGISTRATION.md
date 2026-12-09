# 3.9k phase 1: the lying body's design, and why no arm is registered

*The builder (Claude Opus 5.5), surfer track, 2026-12-09, written from 08:56 UTC. Branch `claude/one-physics` from `2fb1697f`
(3.9j's final `285206e0` plus `claude/prone-probe` merged as `356e1ba1`, plus the brief). The brief is `BRIEF.md` in this folder.*

[M] measured from code or rows, [I] inferred, [S] sourced. All heights are on still water (the world's vertical, the surface at
0), the board at rest, no paddling. Pitch is the board frame's, nose up +. "Nose" is the bottom at the nose tip.

## 0. The result

**No arm can meet F1, so none is registered, no `src` line changed and no game process ran.** The brief says to stop and report
in that case.

- F1 asks for the board level (±1.5°) with the nose 2–5 cm out, lying still.
- That cannot be done with a 73 kg rider on a 25.75 L board while the body lies on the deck. The reason is the volume, not the
  place [M, §3]:
  - With the board level and the nose 2–5 cm out, the board and the body together can displace at most 51–69 L.
  - Floating 75.54 kg needs 73.7 L.
  - That upper bound is generous. It counts a slab of body over the whole planform, from the deck up to the surface, plus both
    legs fully wet.
- None of the brief's four levers adds volume at the waterline:
  - the place along the board;
  - how deep the board and the body float, through physical numbers only;
  - the paddle's line;
  - the shift into the catch.
- So none of them can lift the level board's nose out.
- Measured with today's parts on the game's own geometry, the level board falls 378 N short of floating with the nose 2.5 cm
  out. That is 38.5 kg of support.
- What the volume allows [M, §3]:
  - At today's place the nose is just out (+1.6 cm in 3.9i's rows), but the board is 6.3° nose-up with the tail 26 cm under.
  - Level is reached by lying 2.9 cm further forward. The nose is then 10.4 cm under.
  - No place gives both.
- The source does not mention the board's volume or the rider's weight. Its picture needs a board that floats the rider higher
  than a 0.35 L/kg shortboard can [I].

## 1. The lying body's code (`2fb1697f`) [M]

**The places.**
- `riderPosture.ts:119–124` holds the prone places, "lying far enough back that the nose just clears the water". Each part is
  given as (x, height over the deck, z from mid-length):
  - pelvis (0, 0.10, −0.52); torso (0, 0.18, −0.08); head (0, 0.32, 0.25);
  - arms (±0.28, 0.05, −0.10); legs (±0.08, 0.05, −1.05), past the tail at −0.889.
- The support is z −0.65 to 0.55.
- The heights are "illustrative, not measured" (`:88–92`). `riderPose` builds them (`:191–205`).
- The pop-up's `push` place is at `:114–118`. The duck dive's places are at `:154–176`; it reads the prone `base` at `:174`.
- The constructor derives the prone height and the duck dive's shifts from the prone place (`AttachedRider.ts:3549–3562`). So a
  new prone place moves all three.
- The climb-on blends from the swimmer's parts to the prone place (`:3639–3651`, `updatePosture` `:7362–7414`).

**Masses and volumes.**
- The split is 20/23/5/5/5/7.5/7.5 kg, scaled to 73 kg (`riderPosture.ts:10`).
- The density is one value for every part, 950 kg/m³ (`:12`). Each part's volume is its mass over that density (`:44–46`).
- Each part is a sphere of that volume (`AttachedRider.ts:6083`).

**The body's water.**
- `waterForces` is at `AttachedRider.ts:6067–6116`.
- A part counts as on the deck when it is not upright and |z| < L/2 (`:6089`). Its sphere below the deck is "board, not wet body"
  (`:6085`, the cut at `applyWater` `:6178–6181`).
- Along the body the drag is sheltered: `ALONG_BODY_SHELTER` 0.1 (`:65`), and `WAKE_SHELTER` 0.5 for the legs past the tail
  (`:267`, `:6091`).
- Buoyancy and drag are taken at each part's own point (`wetForce` `:6201–6301`). The sum goes into the rider's external force
  (`:4507`).

**The paddle.**
- The hand's path is `handLocal` (`:4165–4189`): it pulls from z +0.485 to −0.485 about the board's middle (`REACH`, `HIP`,
  `:144–145`), 0.25 m below the deck (0.32 m sprinting, `:146`, `:4200–4202`), 0.08 m outside the rail.
- The cadence is 50 strokes a minute a side, 70 sprinting, with a pull share of 0.28 (0.43 sprinting) (`:84–85`, `:139–141`).
- The force cap is 0.4 body weights (0.8 sprinting) (`:208`, `:142`, `:6281–6285`).
- The hand's force acts at the hand's point (`:6294–6296`). That is the nose-up moment 3.9i measured.
- The stroke's line is fixed to the board's middle, not to the body's shoulders.

**The prone balance.** It works across the board only: `PRONE_SHIFT` {x 0.1, z 0} (`:285`, used at `:7493`), with
`PRONE_ROLL_SHIFT` and `PRONE_ROLL_DAMPING` (`:307–308`).

**The contact.** The deck friction is 0.7 (`:31`) and the grip 0.6 body weights (`:39`, used at `:7296–7321`).

**The board.**
- 1.778 × 0.464 × 0.0667 m, 25.75 L, 2.54 kg (`boardReference.ts:15–26`).
- Rocker 3.5 cm at the tail and 12.5 cm at the nose (`boardShape.ts:94`).
- Its mass is spread in proportion to the volume, so its centre of mass is its centroid: 0.833 m from the tail
  (`boardShape.ts:274–281`).
- 4 substeps a frame while lying (`BoardBody.ts:655`, `:965`).

## 2. The physical numbers against their sources

| number | code | source | verdict |
| --- | --- | --- | --- |
| rider 73 kg | `boardReference.ts:11` | Shormann & in het Panhuis 2020, Table 1 (cited there) | on its source |
| board 25.75 L, 2.54 kg, 1.778 m | `boardReference.ts:15–26` | Connellan et al. 2026, Table 1 (cited). 0.35 L/kg, the usual volume for a performance 5'10" | on its source |
| body density 950 kg/m³, every part | `riderPosture.ts:12`; `DetachedSurfer.ts:141` ("provisional") | none cited. Hydrostatic weighing puts lean adults near 1.06–1.08 g/cm³ at residual lung volume (the basis of Siri's and Brozek's equations). With about 5 L more air at full breath, a 73 kg body comes to about 0.99. 950 needs about 3–4 L beyond that, a wetsuit's foam or more fat [I] | **provisional, plausible only at full breath in a wetsuit**. It cannot help F1: the displacement is fixed by the weight, so a denser body sinks deeper (§3) |
| part masses: legs 10.3 % each, arms 6.8 %, head 6.8 %, trunk 58.9 % | `riderPosture.ts:10`; `DetachedSurfer.ts:118–124` | Dempster via Winter (2009, *Biomechanics and Motor Control of Human Movement*, Table 4.1): leg 16.1 %, arm 5.0 %, head and neck 8.1 %, trunk 49.7 %. de Leva 1996: leg 19.9 %, arm 4.9 % | **off its source**: the legs are about 6–10 % of body weight light, and the arms and trunk heavy. Heavier legs aft would raise the nose. They are shared with the standing body and the swimmer, so outside this round's limits. Reported for his decision |
| the water's density: rider 1025, swimmer 1000 | `AttachedRider.ts:12` (seawater); `DetachedSurfer.ts:138` | seawater about 1025 | **the swimmer's 1000 is off** (−2.4 % buoyancy). It is outside the lying body, so reported only |
| part spheres cut by the deck | `AttachedRider.ts:6085–6090`, `:6178–6181` | a body lying on a deck keeps its volume | **a geometric loss**: the pelvis's sphere reaches 7 cm into the board, losing 2.36 L. Each arm loses 0.93 L, although at x ±0.28 it lies outside the rail (half-width at most 0.232), where there is no deck. The whole loss is about 42 N, a tenth of F1's shortfall |
| pull length 0.97 m | `:84–85`, `:144–145` | Nessler et al. 2015, 970 ± 77 mm (cited) | on its source |
| hand depth 0.25 m (0.32 sprinting) | `:146`, `:141` | Nessler et al. 2015, the wrist's vertical range 424 ± 78 mm (cited at `:184–186`) | consistent with it |
| stroke rate 50 a side (70 sprinting) | `:84`, `:139` | Nessler et al. 2019, 36–54 a side. The sprint is the owner's figure, from Sheppard 2013, Nessler 2019 and Volschenk 2021 (cited) | on its source |
| paddling speed, 1.6 m/s cruising and 2.1 sprinting | `:66–83` | Nessler 2019, Sheppard: 1.5–2.1 m/s (the 3.9g advisor, via the code) | on its source |
| hand force caps, 0.4 and 0.8 body weights | `:208`, `:142` | modelling values. The sprint cap is backed by Sheppard 2012 (pull strength) | not sourced as numbers |
| prone heights, friction 0.7, grip 0.6 | `riderPosture.ts:88–92`; `AttachedRider.ts:31`, `:39` | "illustrative" or "modelling choices". The grip was calibrated in P4f | not sourced |
| F1's 2–3 cm, level (the brief) | — | [Rapture, prone positioning](https://www.rapturecamps.com/learn-to-surf/surf-fundamentals/prone-positioning): "about 2 to 3 centimeters of nose above the waterline" on shortboards, with the board "level". It does not mention volume or weight | coaching, with no volume attached (§3) |

## 3. Why F1 cannot be met: the float on still water [M]

**The tool.** `tools/statics.ts` is a static solve, not a game process. It finds the heave and pitch at which the weight equals
the buoyancy and the moments close. It uses the game's own parts:
- `buildBoardShape` and its patches;
- `riderPose('prone')`, `riderPartMasses` and `riderPartVolumes`;
- `deckHeight`;
- `applyWater`'s wet law: each sphere is wet between the surface and the deck.

The board's buoyancy is taken per patch column. The tool reproduces 3.9i's flat rows (`MODE=flat`, lying, the medians from
4 s to 8 s):

| body forward | statics: pitch, nose, tail | 3.9i rows: pitch, nose, tail | board / body buoyancy, statics against rows (N) |
| --- | --- | --- | --- |
| 0 | +6.36°, +2.3 cm, −26.3 cm | +6.35°, +1.6 cm, −26.2 cm | 256 / 485 against 255 / 484 |
| 5 cm | −1.45°, −13.5 cm, −18.0 | −1.47°, −14.0, −18.1 | 259 / 482 against 259 / 482 |
| 10 cm | −3.82°, −18.5, −15.6 | −3.84°, −18.9, −15.8 | |
| 15 cm | −5.76°, −22.3, −13.4 | −5.8°, −22.7, — | |

**The float's arithmetic** (the tool's output is `<scratch>/39k/statics.out`).
- The rider and board weigh 75.54 kg, so they must displace 73.7 L at 1025 kg/m³.
- The board gives at most 25.75 L. So at least 47.9 L must come from the body, which is 62 % of its 76.8 L.
- Today at rest it is 485 N, or 48.2 L.

**The level board with the nose out.**
- With the nose bottom at +2.5 cm, the deck at mid-length is 3.2 cm under the surface. With today's parts the body then floats
  110 N and the board 254 N, against 741 N of weight: **378 N short**.
- Moving the body anywhere from 0 to 20 cm forward does not change that (377–413 N short).
- The upper bound gives the body a slab over the board's whole planform, from the deck up to the surface, plus both legs fully
  wet. That is 69.2 L at a +2 cm nose and 51.2 L at +5 cm, against 73.7 L. **So no body lying on this deck can float the level
  board with its nose out.**

**What the volume allows.**
- Lying 2.9 cm further forward than today levels the board at rest: pitch +0.01°, the nose 10.4 cm under, the middle 22.8 cm
  under and the tail 19.4 cm under.
- Today's place keeps the nose just out by pitching 6.4° up with the tail 26 cm under.
- Between those two places the pitch moves about 2.2° per centimetre [M, statics]. That is far steeper than under way: 3.9i's A1
  gave 1.5° for the first 5 cm while cruising.

## 4. The levers against F1 [I, from §3]

- **The place along the board.** It trades the pitch against the nose and adds no volume. It is level with the nose 10 cm under,
  or the nose out at +6°.
- **How deep the board and the body float.**
  - The displacement is set by the weight alone. A density nearer the sources (about 0.99–1.04) gives less body volume, so the
    float is deeper.
  - Restoring the deck-cut volume (about 4 L, 42 N) and lowering the parts within the body's own size change the shortfall by at
    most about a tenth.
  - Changing the masses or the board's volume would change the standing body or the board, which the brief does not allow.
- **The paddle's line, and the shift into the catch.** They act only under way, or move the place (above). At rest they cannot
  reach F1.

So every arm fails F1, and by the brief's rule it is dropped. F2 and F3 were not run.

## 5. What departs from the brief, and why

- **No switch, no arm, no `src` change, no game process.** §3's bound fails F1 for every lever before any run. The static tool
  matches 3.9i's game rows within 0.7 cm and 0.05°, so I did not spend runs to confirm it.
- The registration therefore has no fixed numbers, no phase 2 lines, no benches and no predictions. Phase 2 cannot start from
  it.
- Committed: this file and `tools/statics.ts` (a static solve, no stepping).

## 6. Options for the coordinator (not acted on; the scope is his and yours)

1. **Replace F1 with targets this volume can meet.**
   - Read the source's two failure signs as the bounds:
     - not "the nose pointing up at the sky with the tail submerged";
     - not the nose dipping "after you stop paddling".
   - For example, F1′: lying still, the nose between 0 and +5 cm, and the board as level as that allows. Today already gives
     +1.6 cm at +6.3°.
   - The source's 2–3 cm forward shift into the catch levels the board at rest (§3: +2.9 cm). On this board that would make it
     a real, sourced trim between the two signs, not a cheat.
   - The flat-water departure that remains is the paddling attitude (+11°, the nose 15–19 cm out). Its levers are the paddle's
     line, which should follow the shoulders when the body moves, and the shift into the catch as a movement of the body's own
     parts.
2. **The body's segment masses** (§2: the legs light against Dempster and de Leva), and the swimmer's 1000 kg/m³ water. Both are
   off their sources. Both change the standing body or the swimmer, so they are his call.
3. **A board with more volume** meets the source's picture by physics alone [I]. Which board he rides is his decision.

## 7. Where things are

- This folder: `BRIEF.md`, this file, `tools/statics.ts`.
- Scratch: `<scratch>/39k/statics/`, holding the working copy and `statics.out`.
