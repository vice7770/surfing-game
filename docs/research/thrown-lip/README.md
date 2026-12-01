# T6: the thrown lip on the live pool sea (the builder's record)

*Builder: Claude Opus 5.5, high effort, branch `claude/thrown-lip`. Brief: [BRIEF.md](BRIEF.md). Design: the advisor's
[consult](../water-physics/thrown-lip-consult.md).*

Marks: [M] measured here, [C] read in the code, [R] reasoned, [P] provisional.

## Phase 1: the release table (offline, no game code)

**Files.**
- `tools/release_table.py` builds the table and runs the check. Standard-library Python, from the repository root:
  `python3 docs/research/thrown-lip/tools/release_table.py --json=docs/research/thrown-lip/release-table.json --ts=src/wave/thrownLip/releaseTable.ts`.
- `release-table.txt` is its printed output, `release-table.json` the four cases' tables, and
  `src/wave/thrownLip/releaseTable.ts` the `big` table the game reads (generated; not edited by hand).

**The rule, all of it measured on the case** [M]:
- **The root** is the case pipeline's own: the vertical through the throat (`tools/basilisk/analysis/interface.py`,
  `jet_polygon`). Water beyond it has air on both faces.
- **The water a row carries** is the growth of the jet beyond its root, frame by frame (0.025 √(h0/g) apart). Water
  counts only once the overhang never holds less afterwards (the lower envelope from the future), so a bulge the crest
  takes back is never thrown.
- **The hold.** An overhang shorter (its underside, tip to throat) than its root section is thick is a bulge of the
  crest, not a sheet; the crest's pressure still carries it (consult §1). Its water waits and leaves as the first row
  once the overhang is a sheet, from the overhang's centroid at the mean velocity of its surface samples. On `big` the
  hold ends at **0.356 s**, the consult's 0.36 s from its own re-flights.
- **Each later row** leaves from the middle of the root section. Its rise w is the velocity file's mean at the root
  section's two ends (all five depths). Its speed along the ray is the mean speed through the root that carries its
  water: the throat's own speed plus the overhang's growth over the root's height (Reynolds transport through the
  vertical at the throat). The velocity file's samples at the root's two ends read 0.85–1.0 m/s slower on `big`
  (6.0–6.4 against 7.0–7.2 m/s): they miss the section's fast core. Flown at the sampled speed, the rows fall onto the
  back of the cavity (93 % inside the case's sheet, 0.38 m out at most); at the flux speed they stay in it (96 %,
  0.125 m at most). `--speed=samples` gives the other table.
- **The window** runs from the face going vertical to the last clean frame: it ends where the jet first touches the
  face (its tip within 3 cells of the lower face, `plunge_measure.py`'s rule), where the throat jumps more than 0.1 h0
  in a frame, or where the overhang changes faster than water can cross its root (a landmark artefact: on `big` at
  0.948 s the overhang reads 1.50 m² against 0.65 m² a frame earlier).
- **Froude scaling.** The table is stored in the case's units (lengths in h0, times in √(h0/g), speeds in √(g h0),
  water in h0²). A station of scale h0' multiplies them by h0', √(h0'/g), √(g h0') and h0'². No other constant.
- **Surface tension** is not added to the flight. The cases' Bo 1000 holds their lips up (the tip's water falls at
  0.64–0.69 g in the case, the sheet's middle at 0.9–1.1 g, from the advisor's tracers); the bars read the place
  against the Bo 4000 rerun instead.

**The check: the rows re-flown at g = 9.81 against the case's own frames** [M] (the case's h0 4.5 m; times from the
face going vertical; places along the ray from the crest at the throw):

| Case | Rows (window) | Jet water released | Row speed | Inside the case's sheet while flying | The first row at the last clean frame |
|---|---|---|---|---|---|
| `big`, L13 (the game's case at `?poolSize=ref`) | 35 (0.356–0.931 s) | 0.681 m²/m (0.104 H²) | 0.86–0.91 C, w +0.35 to +1.6 m/s | **96 %** of 595 samples; median 0, most 0.125 m out | at 0.931 s: x +7.30 m, y 0.35 m; the case's tip +7.61 m, 0.32 m (0.31 m behind) |
| knee big, L14 | 3 (to 1.185 s) | 0.043 m²/m | 1.21–1.46 C | 100 % of 4 | 0.17 m behind |
| straight small, L13 | none | — | — | — | the root holds until the jet first meets the face (0.83 s) |
| knee-face big, L14 | none | — | — | — | the same, to 0.90 s |

- **`big`: the rows follow the case.** They stay inside its sheet until the last clean frame, 0.05 s before its
  touchdown (0.982 s); the tip row is 0.31 m behind the case's tip there. Landings after that frame cannot be read on
  the case: at its touchdown its landmarks are reassigned (the throat drops to the trough), so the script's landing
  times there (0.948 s for the root rows, 1.134 s for the tip row) are artefacts of that frame, not the consult's
  0.0–0.22 s test. The honest reading is: the sheet is where the case's is 0.05 s before touchdown, so it lands with it
  to within about the time it takes to fall the last 0.3 m (about 0.05–0.1 s).
- **The weak beds do not give a sheet before the jet first meets the face.** On straight small and knee-face the
  overhang never becomes longer than its root is thick before its tip touches the face (0.83 and 0.90 s). That is the
  consult's long hold, seen from the other side. The cases' late rows (ruling 3's 1.2–1.6 C) come after that contact,
  when the first lip has run down the face and a second one forms; the landmarks there jump every few frames, so this
  table does not cover them. The knee case's three rows are 1.21–1.46 C. **Not done:** a weak-bed table past first
  contact. It does not block T6, which runs on `big`.
- **Two corrections to the yardsticks** [M]:
  - The jet-water bar's 0.185 H² (L13) is read at the last open frame (0.965 s), where the throat has dropped to the
    trough; the jet polygon there takes in the face. One frame earlier (0.931 s) the same polygon is 0.135 H².
    L14's 0.158 H² is read the same way. The jet-water bar below is read at matched clean frames for that reason.
  - The Bo 4000 rerun's tip first meets the face at 0.948 s, 8.03 m ahead of the crest at the throw (Bo 1000: 7.87 m
    at 0.965 s). Its pipeline touchdown is 0.999 s (Bo 1000: 0.982 s).

## Phase 2: T6, headless, behind `?thrownLip=on`

**What was built** (off by default; built only at `?poolSize=ref`; pinned off online in `main.ts`):
- `src/wave/thrownLip/ThrownLip.ts`, stepped by `SweptCrash.update` after its slices. With it on, a swept throw holds
  no jet and pours nothing; the rows carry the jet. Without it, `SweptCrash` runs exactly as before.
- **Stations**: three per pair of neighbouring live, drawn front points, on the points' smoothed clocks and on the
  sub-cell crest line (`?tubeForm=early` sets `crestLine=top`).
- **Rows**: phase 1's `big` table, Froude-scaled by each station's h0, leave the drawn root (the first row the drawn
  overhang's centroid) at the table's speed along the station's ray and its rise.
- **Flight**: `vy -= GRAVITY * dt` (9.81) is the only change to a flying point's velocity (code check, `fly`; the
  launch sets it, slot compaction copies it, nothing else writes it).
- **Landing**: on the drawn lower face at the station's clock (behind the drawn throat, its outer surface), or on the
  sea where no station draws one. Water and horizontal momentum go bilinearly into the four cells under it, then
  `PlungingLip.onLand` (the foam, the air, the plunge zone). A row carries no white of its own: the only white it makes
  is `onLand`'s foam at its landing (code check, `land`). No splash-up (not built).
- **Ledger** (`take`, `thrust`): water from the station's strip within ±2 H along its ray, at most 20 % of a cell's
  water above the trough; horizontal momentum first from the crest rings' forward flow, then the jet thrust's reaction
  on the column within ±H by depth (widened by H to 2 H), never reversing a cell. Vertical momentum to the bed.
- **Probe**: `t6-probe.ts` (one process), the game's config path,
  `?poolSize=ref&wallBody=stream&tubeLook=merge&lipLook=fray&afterTube=roller&poolReach=long&tubeForm=early&thrownLip=on`,
  Big swell, mid tide, calm, CPU stage 2, seed 1, spun up to 21.0 s, stepped at 1/60 s to 90.0 s (4141 steps).
  Outputs: `runs/t6-run1.txt`, `runs/t6-run2.txt`.

**Two runs, and why the second.** Run 1 (21:00 UTC) showed two bugs, neither a constant:
- `ThrownLip.thrust` placed the thrust's reaction only on cells flowing along the jet's component. On the pool's
  oblique rays (x part about −0.4) the crest water rarely flows in −x, so 2465 launches left 8.73 m⁴/s unplaced.
  The consult's rule is by depth on the column, never reversing a cell; a cell flowing against the component may be
  pushed further against it. Fixed in `19a218c9`.
- The probe grouped neighbours by σ at first sight, which shifts as a front grows. Run 2 groups them by their crests
  at the throw.
Run 2 (21:08 UTC) is the reading below. Every other number moved by under 1 % between the two runs.

### The bars (run 2)

Input: the probe above. Sample: 1922 stations thrown between 21.0 and 90.0 s of sea; each station's numbers are
Froude-scaled to the case's h0 of 4.5 m from its own drawn h0 (3.37 m median, 3.06–3.61). Time: from the station's own
throw (its clock passing 0). Frame: along the station's ray at its throw, from its crest at the throw.

| Bar | Result | Pass |
|---|---|---|
| Lip path | first landing 0.539 s after the throw (5–95 % 0.441–0.631) against the case's 0.982 (Bo 1000) / 0.999 s (Bo 4000): 13 of 1889 within 0.1 s. Place 8.43 m (7.11–9.16) against 8.03 ± 0.3 / 7.87–8.21 m: 580 of 1889 within | **FAIL** |
| Face | the steepest drawn point ≥ 60° for 0.96 s (0.75–1.01) unbroken; 1839 of 1909 stations (96 %) at least 0.5 s; 90° at the throw, 43° at τ −0.5 s | pass |
| Tube, stage 0.4 | reached at τ 0.35 s; A/H² 0.0046 (0.0031–0.0077), 1883 of 1885 in the band; W/L 0.72 (231 in); tilt 14° (493 in) | area pass, shape **FAIL** |
| Tube, stage 0.6 | reached at τ 0.40 s (the case at 0.68 s at its own size); A/H² 0.0039 against 0.0549–0.0903: 14 of 1881 in | **FAIL** |
| Tube, stage 0.8 | reached at τ 0.46 s (case 0.81 s); A/H² 0.0053 against 0.1086–0.1590: 10 of 1872 in | **FAIL** |
| Jet water | at the case's last clean frame (0.931 s scaled), the sheet in flight is 0.18 (0.14–0.21) of the case's overhang; 2 of 1887 within ±20 %. (Phase 1: lip_lib's "last open frame" reads the face after the throat's jump.) | **FAIL** |
| Neighbours | the middle of three off its neighbours' landing line 0.046 m (0.005–0.190), 810 of 1505 ≤ 0.05 m; release time off the line 0.0104 s (0.0011–0.0265), 44 872 of 51 844 (87 %) ≤ 0.02 s; the peel's own step 0.067 s | **FAIL** (at 54 % and 87 % of the 90 % registered) |
| Ledger | water asked 280.955 m³, taken 280.955, starved 0 %; rows a new station had passed 452 (1.04 m³). Momentum: rings 2160.93, thrust's reaction 8.91 m⁴/s; 0 clamps, 0 unplaced. Worst \|Δsea + Δsheet\|: 1.7e-15 m³, 2.6e-15 m⁴/s. Vertical momentum to the bed 286.4 m⁴/s, to the turbulence −142.7 | pass |
| Cost | 0.261 ms a step for the thrown lip (the whole crash 0.781 ms); this machine, shared, one process | reported |
| Flight | g only (code check above) | pass |
| Clear water | no white before landing (code check above) | pass |
| Energy | launches +3028 kJ over the run (+39 J a row, sea + jet); landings −4290 kJ; 0 of 77 361 landings added energy | reported |

### Why it fails: the drawn frame runs 1.36 × faster than the case it draws

- **Measured** (run 2, diagnostic; `runs/t6-run2.txt`, "THE DRAWN FRAME"): from the throw to 0.8 case-seconds, along
  each station's ray, the drawn crest moves at **7.29 m/s** (6.05–8.21). The case's own crest, Froude-scaled, moves at
  5.39 m/s (6.23 m/s at h0 4.5). Drawn over case: **1.36** (1.15–1.51). The sea's crest point gives 5.93 m/s of that;
  the face anchor's growing shift (the swept barrel puts the case's face on the sea's face) gives the rest.
- **What it does to the rows.** The table's speeds are the case's own, in its fixed frame (0.86–0.91 C). The drawn
  root rides on the drawn frame, so it overtakes the rows by about 2 m/s. A focused trace of six stations (throwaway,
  not committed) shows the rows clustered within 0.3 m behind the drawn throat for the whole open phase, while the case's
  drawn lip runs about 1 m ahead of them (at τ 0.79 s: throat 4.70 m, rows 4.46–4.65 m, drawn tip 5.71 m along the
  ray from the anchor). The sheet never forms ahead of the root. The first rows come down on the drawn crest
  and the back of the cavity about 0.1–0.25 s after release, which is the early touchdown (0.54 s), the void of 0.004 H² at
  every stage, and the 18 % jet water. The landing place is past the case's (8.43 m) because the drawn frame has
  carried the landing surface forward.
- **Not a constant.** In phase 1 the same rows, flown in the case's own frame, stayed inside the case's sheet (96 % of
  samples). The failure is the hybrid's two frames: the measured release lives in the case's frame, the drawn face and
  root in the swept barrel's. Nothing was tuned.
- **The consult's three suspects** (§7): starvation is not it (0 % starved; the sea's crest stands 1.22 m above still
  water at the throw against the drawn case's 1.55 m, but the 20 % cap was never reached). The release table is not it
  by itself (phase 1). The double-counted breaking is real but separate: over the run the eddy viscosity dissipated
  2621 kJ in the open stations' crest strips (±4 m along their rays) while the jet carried 5010 kJ of kinetic energy
  away from the same crests.

### What would fix it (for Vicente, with the advisor)

All three are frame choices, not tuning. None is built.
1. **Release in the drawn frame.** Each row leaves at the drawn root's own velocity plus the case's velocity relative
   to the case's root (measured). The sheet then keeps the case's shape on the drawn root. The rows' ground speed rises
   by the frame's excess (about +2 m/s, to about 1.2 C), so the sea gives more momentum (the thrust's reaction grows).
   The question is whether "the speed the case measured" (rule 11, ruling 3) means the ground speed or the speed
   relative to the root.
2. **Draw the case at its own pace from the throw.** The swept barrel's anchor would follow the case's crest speed
   after τ = 0, not the sea's crest plus the face anchor's shift. The rows stay as measured; the drawn face and root
   then drift ahead of or behind the sea's face, the join ruling 17 measured.
3. **Stop T6** as the hybrid stands.

### Seatbelts so far

- `tsc --noEmit`: clean.
- The default game byte-identical with the switch off: `bytes-probe.ts` bundled from this branch and from the base
  commit's `src` (`19d5ae6e`), run from the repository root, hashing h, qx, qz, the lip's handover state and the crash's
  tallies every second from spin-up to 45 s. Canyon (Medium, no switches) `942338c3a671d02f` both; default pool Barrel
  `f5e90cba363b11ff` both; the 2 m pool with the owner's switches and `tubeForm=early`, `thrownLip` off,
  `d74278bc3a3d2ded` both (`runs/bytes.txt`).
- The suites: the five covering the changed files (`PhysicalMode.test.ts`, `PhysicalMode.barrel.test.ts`,
  `SweptCrash.test.ts`, `PlungingLip.test.ts`, `poolTube.test.ts`) pass, 203 of 203. The whole suite did not finish
  inside 50 minutes on the shared machine (load about 10, two workers) and was stopped; it is not reported as passed.

## Not done

- Phase 3 (the drawn sheet as `LipSheetMesh` triangles with stable ids, the rider's strike inputs, the knee bed and the
  ledge floor side by side, the address and stills): T6 failed, so per the brief it was not started.
- Splash-up at landing, the trapped air (`setSweptVoid`) and the sea handover (`exportState`) for the thrown sheet.
- A weak-bed release table past the jet's first contact with the face (phase 1).
