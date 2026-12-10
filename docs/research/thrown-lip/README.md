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

## Runs 3 and 4: the case's frame from the throw (his ruling, option 2)

**What changed.** His ruling (about 22:40 UTC) on the advisor's addendum ("T6's frame", in the consult): after the
throw the drawn tube moves at the case's own pace. Built under `?thrownLip=on` only (`7afc84bd`):
`CrashCurve.caseFrame`, set by `SweptCrash` with the thrown lip. From the throw until `jetUntil`, a point's kept shift
is its shift at the throw plus its case's crest travel since then, less the paced point's travel along its ray. It is
written to `anchorShift`, so the slices, the drawing, the contact and the records all read it. The join bar and both
runs' predictions were registered first (`3fb903b2`, 22:43 UTC).

**Run 4 fixes three bugs that run 3 showed** (registered `8443d276`, before the run). No constant changed.
- **The landing surface (the build).** It read the case's own jet as ground once the touchdown frame's landmarks were
  reassigned.
- **The place's origin (the probe).** The place was read from the sea's crest point, not the drawn (case's) crest at
  the throw, which stands 3.5 case-m ahead of it.
- **The tube's thickness (the probe).** Per-row thicknesses over centimetre spacings zigzagged the underside.

Run 4 is the reading below. Run 3's numbers differ only where those fixes reach: its place re-read from the drawn
crest was 6.58 m; its tube at stages 0.6 and 0.8 was 0.0079 and 0.0143 H².

**Input**: run 2's exactly, from `8443d276`:
- the probe, seed 1, Big, mid tide, calm, CPU stage 2;
- `?poolSize=ref&wallBody=stream&tubeLook=merge&lipLook=fray&afterTube=roller&poolReach=long&tubeForm=early&thrownLip=on`;
- 21.0–90.0 s, 4141 steps;
- 1923 stations, h0 3.36 m median, Froude-scaled to h0 4.5 m;
- times from each station's throw; places along its ray from the drawn crest at the throw;
- run 22:53–22:56 UTC; output `runs/t6-run4.txt`.

| Bar | Run 4 | Pass |
|---|---|---|
| The frame | drawn crest 5.46 m/s against the case's 5.38 (1.02×; run 2: 1.36×) | done |
| Lip path, time | first landing 0.952 s (0.760–0.967); 1707 of 1888 (90.4 %) within 0.1 s. **But 1648 of 1888 come within 0.03 s of 0.95 s:** they land when the drawing switches to the case's touchdown frame. That frame has no open cavity, so every row still under the case's outer surface is then below the drawn ground. The time is the drawing's, not the rows' flight | pass as registered, not a test of the flight |
| Lip path, place | 6.56 m (5.11–7.01) from the drawn crest at the throw; 1 of 1888 in. Bo 4000: 8.03 ± 0.3 m; Bo 1000: 7.87–8.21 m | **FAIL** |
| Face | ≥ 60° for 0.96 s (0.76–1.01); 1849 of 1911 at least 0.5 s | pass |
| Tube, the rows' mid-line (upper bound) | A/H²: 0.4 → 0.0234 (1868 of 1877 in); 0.6 → 0.0818 (1766 of 1865); 0.8 → 0.1286 (1716 of 1841) | in band |
| Tube, one sheet thickness off the mid-line (the registered reading) | A/H²: 0.4 → 0.0080 (1877 of 1886 in); 0.6 → 0.0039 (42 of 1881); 0.8 → 0.0406 (4 of 1863). W/L and tilt at 0.4: 61 and 37 in | **FAIL** |
| Jet water | 1.04 of the case's overhang (0.43–1.06); 1686 of 1878 (89.8 %) within ±20 % | **FAIL**, just under 90 % |
| Neighbours | landing line 0.055 m, 698 of 1533 ≤ 0.05 m; release time 0.0095 s, 46 476 of 52 512 (88.5 %) ≤ 0.02 s | **FAIL** |
| Join (provisional) | the drawn minus sea 0.3 H crossing: −0.55 m at the throw (−5.46 to −0.23), −1.78 at touchdown; its change 1.10 m median (0.32–3.52; bar 0.25) | **FAIL** |
| The crossings' pace, throw to 0.8 case-s | sea 6.02 m/s (3.24–8.74); drawn 4.67 (4.30–5.10). The advisor's lip-off sea: 4.82 against the case's 4.76 (his reader; mine was not run with the switch off) | the sea runs ahead |
| The seam (the advisor's named risk) | at touchdown the sea stands 0.74 m (0.44–1.12) above the drawn surface at the drawn toe; the advisor estimated up to about 0.2 m | **FAIL** |
| Ledger | starved 0 %; 0 clamps; 0 unplaced; worst 1.8e-15 m³ and 2.9e-15 m⁴/s. Rows a new station had passed: 718 (1.21 m³). Rows landing with no station: 11 143 of 77 283 | pass |
| Energy | launches +2868 kJ; landings −3296 kJ; **26 of 77 283 landings added energy** (registered: none) | **FAIL** |
| Cost | 0.271 ms a step (the crash 0.727) | reported |
| Flight, clear water | code checks unchanged | pass |
| Default byte-identical | the frame build with the switch off: Canyon, default pool and ref pool hashes equal to the base's (`runs/bytes.txt`) | pass |

### Why run 4 fails

1. **The sea still runs ahead of the drawn case.** The advisor named this risk, and it is about four times his size.
   - The drawn frame now holds the case's pace (1.02×). But the sea's 0.3 H crossing moves at 6.02 m/s against the
     drawn 4.67, and the advisor's 4.82 with the lip off.
   - So the gap opens by 1.10 m from the throw to touchdown, and the sea stands 0.74 m above the drawn toe there.
   - Where T6's water comes back: the rows land on the drawn face, which lies inside the sea's water. At touchdown,
     1648 of 1888 stations' rows come down together (point 2), returning the jet's water and forward momentum to the
     sea's face 1–2 m behind its crossing. 14 % of the rows land on the sea with no station.
   - The mechanism is inferred, not isolated. My reader was not run with the switch off. A run that releases no rows,
     or one with the held jet instead, would separate T6's push from the frame.
   - The 26 landings that add energy are rows that met the drawn face below the sea's surface and were deposited into
     it.
2. **The drawing's touchdown frame swallows the rows.**
   - The drawn case holds its touchdown frame from touchdown on (`hold: 'drawing'`). That frame's cavity is a separate
     loop, not in the profile.
   - So at τ = touchdown the drawn ground jumps over the whole jet, and the rows still in flight there come down
     together. That sets the lip path's time (pass) and place (the root rows' place, 6.56 m).
   - The rows' own tip, the first row, is the held bulge's centroid. In phase 1 it trails the case's tip by 0.31 m at
     the last clean frame. A station trace (throwaway) shows it 0.3–0.4 m behind the drawn tip throughout.
3. **The tube depends on how the sheet's underside is read.**
   - The rows' mid-line encloses a void inside the band at every stage (93–99 %).
   - One sheet thickness off it does not (0.6 and 0.8 fail).
   - The rows sit inside the case's sheet, bunched within about 0.4 m of the root, with the first row's centroid as the
     tip. So the void hangs on that representation:
     - the first row carries 23 % of the jet as a single point;
     - the case's tip lies 0.3–0.4 m beyond it.
   - Spreading the first row over the bulge's own shape is a design choice, not a constant; it needs the advisor.

### For Vicente

- **His ruling did what it said.** The drawn tube moves at the Basilisk wave's own pace (1.02×), and the rows keep
  their measured speeds.
- **But the join does not hold.** The sea's face pulls away from the drawn one by about a metre between the throw and
  touchdown, and stands about 0.7 m above it at the foot. He would see and ride a step there.
- **T6 stops here again; Phase 3 was not started.** Two questions need the advisor before any run 5:
  - What pushes the sea's face? A no-rows control would answer it.
  - How should the rows meet the drawing's touchdown frame and the bulge row?

## The two controls (diagnostic; no design change)

Asked by the coordinator after run 4; registered first (`5ab0400c`).
- **Input:** run 4's, with the probe's own `--control` override of `ThrownLip.release`, set before spin-up and
  unreachable from a URL.
- **Sample:** 21.0–90.0 s, about 1900 stations each, run 23:05–23:12 UTC.
- **Reader:** the same join reader. Paces run from the throw to 0.8 case-s; the gap and the seam are read at each
  station's drawn touchdown.
- **(a), the switch off:** today's swept barrel, read through a detached station reader on the crash's own slices.
- **(b), the switch on, no rows:** the case's frame and no held jet, with no row ever released.
- **Run 4 again:** the same build and input, plus a landing split. It repeated run 4's numbers exactly.

| m/s and m | (a) switch off (today) | (b) case's frame, no rows | Run 4 (case's frame, rows) |
|---|---|---|---|
| Sea's 0.3 H crossing, pace | 5.07 (2.83–7.42) | 5.34 (3.01–7.76) | 6.02 (3.24–8.74) |
| Drawn crossing, pace | 5.79 (4.88–7.00) | 4.66 (4.31–5.03) | 4.67 (4.30–5.10) |
| Drawn crest against the case's | 1.22× | 1.02× | 1.02× |
| Gap at the throw (drawn minus sea) | −0.68 | −0.58 | −0.55 |
| Gap at touchdown | +0.20 | −1.22 | −1.78 |
| Its change, median \|Δ\| (bar 0.25) | 0.98 (0.13–2.49) | 0.62 (0.05–2.38) | 1.10 (0.32–3.52) |
| Seam at touchdown (sea above the drawn toe) | 0.06 (−0.19–0.78) | 0.52 (0.19–1.04) | 0.74 (0.44–1.12) |
| Face, ≥ 60° for at least 0.5 s | 1833 of 1904 | 1836 of 1904 | 1849 of 1911 |

**Where run 4's rows come down** (all landings recorded from 21 s; water in m³, forward momentum along the ray in
m⁴/s):
- behind the sea's 0.3 H crossing, on its face and crest: **216.0 / 1325.7**;
- ahead of it: 0.0 / 0.1;
- with no station, on the sea: 28.6 m³.

**Reading** [M]:
- **(b)'s sea crossing, 5.34 m/s, is neither the advisor's 4.82 nor run 4's 6.0.** Both causes are there.
  - *The rows push the sea.* Run 4 minus (b) is +0.68 m/s on the sea's crossing, +0.48 m on the gap's change and
    +0.22 m on the seam. All of the jet's water and forward momentum comes back behind the sea's crossing, onto the
    sea's own face.
  - *The case's pace is slower than the undisturbed sea's face.* With no rows, the drawn crossing runs at 4.66 m/s
    against the sea's 5.34 (today's sea: 5.07). So the gap still opens by 0.62 m, failing the 0.25 m bar.
- **Today's barrel fails the join bar too** (0.98 m), the other way: its anchor catches up and overshoots. The drawn
  crossing runs at 5.79 against the sea's 5.07, and the gap goes from −0.68 to +0.20 m.
- **(b)'s sea is 0.27 m/s faster than today's,** with no water taken and none returned. Today holds the jet's water
  from the throw and pours it at the crash; (b) leaves it in the crest.
- **My reader against the advisor's:** with the switch off I read the sea's crossing at 5.07 m/s; the advisor read
  4.82. The readers differ by about 0.25 m/s on the same sea.

## The Thrown lip choice (2026-12-02): the pool's third Waves choice, to ride and judge

*Builder: Claude Opus 5.5, high effort. Brief: [BRIEF-option.md](BRIEF-option.md). His request: "work overnight and
merge that work into a main. Add that wave as a option in the pools option for waves". Not a T6 rerun: it is not judged
on T6's bars, and the join is not fixed (the advisor found no design for it within rules 2 and 11).*

### What is built

- **The choice.** The Surf screen's Waves row reads Training, Barrel, **Thrown lip** (`'thrown'`, experimental). It rides
  the Barrel's two sizes (1.5 and 1.8 m, from the size row) and forecast.
  - `physicalSettingsFor` gives the Barrel's settings plus `poolLip: 'thrown'`.
  - `switchedConfigFor` then sets `THROWN_LIP_CHOICE` (`PhysicalMode.ts`), after the URL's switches, so none of them
    takes away what the lip needs:
    - `thrownLip: 'on'`;
    - `poolTubeCase: 'big'` and `heldRule: 'jet-step'`: the release table is the pool's 1.8 m Basilisk run's, so the
      tube is drawn and felt from that run, Froude-scaled per slice, with its own held frame (ruling 16). The default
      Barrel draws the Canyon's a38;
    - `tubeForm: 'early'`, `tubeSeam: 'blend'`, `crestLine: 'top'` (what `?tubeForm=early` turns on): the case's face and
      root, the seam blend, the crest line the stations stand on.
  - No look switch is set (`wallBody`, `tubeLook`, `lipLook`, `afterTube`, `poolReach`): the lip needs none.
  - `thrownLipOn` (`SurfZoneSimulation.ts`) builds the lip only on the pool's straight Barrel drawn from `big`, so
    `?thrownLip=on` alone still needs `?poolSize=ref`, as before.
- **Online: never.** The multiplayer screen does not offer it (`surfModel(..., { online: true })`), the protocol still
  refuses it, `startOnline` would run the Barrel were a room to carry it, and the online pins still clear `thrownLip`.
- **The cut** (`TubeFace.thrown`, `rootCut.ts`, `SweptLoft`). From a slice's first row's release, the loft lays the case's
  jet beyond its root on the vertical through the throat. The drawing and the swept contact both read the loft, so they
  keep only the root and the face, and nothing is drawn or struck twice.
- **The sheet** (`ThrownLip.sheet`). The rows of neighbouring stations are joined row to row into triangles.
  - Each triangle has a stable id (station number, row, half; fractional and negative, so it never meets a
    `PlungingLip` id).
  - Each point's water is spread over a third of its triangles' area. A triangle's thickness is its water over its area.
  - The same triangles go to the page (`writeSheet`, the snapshot's `thrownPoints` and `thrownTriangles`; drawn by
    `LipSheetMesh.showTriangles`, in both looks) and to the rider (`forEachContactNear`).
  - It is clear water: no foam attribute (`FOAM_AGE` never applies). The white is the lip's landing foam
    (`PlungingLip.onLand`), where and when a row lands.
- **The strike** (`ThrownLip.forEachContactNear`; `resolveLipContact` unchanged).
  - A triangle within reach is offered at its closest point to the body part, with its velocity there and its swept
    start (the points' places before the step's flight).
  - The struck mass is the water the part intercepts, ρ × the triangle's thickness × the part's projected area (a sphere
    of the part's own radius), capped by the triangle's water (`LipContactParcel.struckMass`, optional; absent, the 5 %
    as before).
  - The 8 m/s cap stands. The triangle's change of momentum goes back to its three points by the water each gave it, so
    Σ volume × Δv over them is the strike's reaction exactly (`ledger.worstStrike`).
- **The one-water landing** (the join addendum's (A)). `drawnSurface` follows the seam blend's floor rule (`seamY`: the
  case's share grows with its height over the sea and its slice's course; under the sea, the sea). A row lands where its
  flight crosses that surface within the step: the crossing is solved exactly for g alone, and the flight's position is
  now exact for g (it was the semi-implicit step). A row whose drawn root stands under the sea's surface is not thrown:
  its water stays in the sea (`submergedRows`).
- **The look switch, `?thrownSheet=smooth`** (off by default; online rooms pin it off; added 2026-12-02 by the look round
  1, [look/README.md](look/README.md)). Where the thrown lip runs: each row leaves at its own table time inside the step,
  the sheet is built on blocks of rows by release time, a join between stations whose throws stand over 2.5 station
  widths apart is not drawn, and the cut root's top corner is rounded inside the cut. Drawn and struck alike. Without the
  switch the choice is byte-identical to the above.
- **The shade switch, `?lipShade=slab`** (off by default; online rooms pin it off; added 2026-12-03 by the wedge round,
  [look/README.md](look/README.md)). Drawn only: the thrown sheet is shaded as a slab of the pool's own water, so what
  lies behind it shows through, as through a real lip of clear water. It takes away the dark navy wedge. It works with
  or without `?thrownSheet=smooth`, in Rich and in Classic. The sim, the rows and the triangles the rider meets are the
  same with it on or off.

### Headless, the choice per size

Input: `t6-probe.ts --waves thrown --swell big|small --search ''` (the choice's own config, no URL switch), seed 1, CPU
stage 2, spun up to 20.0 s, stepped at 1/60 s to 90.0 s (4201 steps). Times from each station's throw; places along its
ray from the drawn crest at the throw. The tube reads are T6's readers, Froude-scaled to h0 4.5 m. Run 00:55–01:10 UTC on
this shared machine (load about 12).

| | 1.8 m (Big) | 1.5 m (Small) |
|---|---|---|
| Stations thrown | 1264, h0 3.06 m (2.79–3.33) | 1182, h0 2.38 m (2.21–2.70) |
| Ledger | starved 0 %; 0 clamps; 0 unplaced; worst 1.7e-15 m³, 1.7e-15 m⁴/s | starved 0 %; 0 clamps; 0 unplaced; worst 1.5e-15 m³, 1.6e-15 m⁴/s |
| Landings adding energy | **0 of 49 601** | **0 of 45 575** |
| Landings under the sea | 0 | 0 |
| Rows held in the sea (root under it) | 1149, 1.4 % of the table's water | 364, 0.6 % |
| Tube, stage 0.6, one sheet thickness off the rows' mid-line (A/H²) | 0.0024 (case 0.055–0.090) | 0.0021 |
| Tube, stage 0.6, the rows' mid-line (upper bound) | 0.079 | 0.078 |
| Tube, stage 0.8, thickness off / mid-line | 0.031 / 0.110 (case 0.109–0.159) | 0.022 / 0.054 |
| The seam at touchdown (sea over the drawn toe) | 0.67 m (0.43–1.09) | 0.57 m (0.33–0.92) |
| First landing | 0.87 case-s, 6.7 m from the crest (case 0.98–1.0 s, 7.9–8.0 m) | 0.85 s, 6.6 m |
| Sheet | 264 triangles a step (most 727); edges 0.24 m (none over 1 m); thickness 0.59 m (0.23–1.43) | 232 (most 956); 0.24 m; 0.49 m (0.16–1.26) |
| Cost, one process | thrown lip 0.220 ms a step + sheet 0.043 (the crash in all 0.613) | 0.199 + 0.039 (0.542) |

- **The tube is small at both sizes.** The rows bunch within about half a metre of the root (the sheet's thickness, 0.5 to
  0.6 m at the median, says so), so one sheet thickness under their mid-line leaves almost no void. The mid-line's own
  void, its upper bound, is about 0.08 H² at stage 0.6: about 0.2 m² at the 1.8 m wave. A crouched rider does not fit.
- **The step at the foot** is the seam T6 measured: the sea's gentle face runs ahead of the drawn case and fills the
  bottom half-metre of the tube; the rows land on the sea's face behind its 0.3 H crossing (no water ahead of it).
- **The strike** (`--strike`, a still 23 kg, 0.33 m torso 0.3 m ahead of the drawn throat and 0.5 m above it, at
  every seventh station from 0.3 to 0.8 s past its throw; 1.8 m, to 60 s): 14 997 strikes; impulse 6.0 N·s a strike
  (0.3–18.3), struck mass 2.7 kg (0.2–9.3), Δv 0.26 m/s (0.01–0.80); the sheet's momentum they changed equals the
  impulses, worst residual 1.1e-17 m⁴/s.

### Seatbelts

- **The default game byte-identical** (`bytes-probe.ts`, bundled from base `1a29a6c7`'s `src` and from this branch,
  run from the repository root, seed 1, CPU, hashing h, qx, qz, the lip's handover state and the crash's tallies every
  second to 40 s; `runs/bytes-choice.txt`): Canyon (Medium) `95ca223f8a7388cb`, the default pool (Training, Medium)
  `05b08eae0bf4139d`, the Barrel at 1.8 m `30e04710469bc76d` and at 1.5 m `70d77f001cc3bc26`: each the same on both.
- **`tsc -b`**: clean.
- **The whole suite, in five parts, one worker each** (`vitest run --maxWorkers=1 <paths>`, 00:50–03:00 UTC on the
  shared machine), every part to completion:
  - `src/ui src/net src/audio src/devTools src/dev server scripts`: 64 files passed (545 tests, 2 expected fails);
  - `src/scene`: 96 files passed (800 tests);
  - `src/game`: 41 files passed (484 tests);
  - `src/physics`: 58 files passed (638 tests, 21 expected fails);
  - `src/wave`: 110 files passed, 37 skipped (1304 tests passed, 43 skipped). The 37 are the research probes gated on
    `PROBE`, `LOG` and the like, which skip unless asked.
  All 406 test files ran.
- **No unpaired force**: every launch, landing and strike is checked over what it touched (the ledger's worst residuals
  above, all at float64 round-off; 0 clamps, 0 unplaced).

### In the browser

- My own dev server (port 5191) and tab, 00:45–01:20 UTC, on this shared machine (load about 12, a test run beside it).
  Surf → Wave Pool → Waves: Thrown lip → 1.8 m → Paddle out, with no URL switch.
- The console had no errors.
- The page drew the sheet: 216–371 triangles from 216–238 points in flight at the samples read. Its build on the page
  was under the browser's 0.1 ms timer; the worker's thrown lip read 0.1–0.3 ms a step (`SurfZoneStatus.thrownLipMs`,
  kept as the one user-timing entry `breakline:thrown-lip`).
- Stills (not committed): the menu, a ride on the face, and the drawn sheet close up after a wipeout under it.

### For Vicente

- **How to choose it:** Surf → Wave Pool → Waves: **Thrown lip** → 1.5 m or 1.8 m → Paddle out. It is solo only;
  online rooms do not offer it.
- **What you will see:** the Barrel's wave, but once the lip leaves, the curl is live water thrown from the wave's root:
  a clear sheet that falls under gravity and turns white only where it lands. It strikes you if you are under it.
- **What to expect:** the tube is small at both sizes; you will not fit inside it, because the sheet stays bunched
  near the root. At the foot of the wave there is a step of about half a metre, where the pool's own water runs ahead of
  the drawn wave and fills the bottom of the tube.

## Not done

- The drawn sheet's look is the lip's own materials on the rows' triangles; no tuning, and no stills study beyond the
  browser check.
- Splash-up at landing, the trapped air (`setSweptVoid`) and the sea handover (`exportState`) for the thrown sheet: the
  choice is solo only.
- A weak-bed release table past the jet's first contact with the face (phase 1).

## The coordinator's check (2026-12-02, about 03:10 UTC)

*Claude Opus 5.5, coordinator. Against the branch at `1f9b2011` (its code is `d0ab5a3d`'s), before the merge into main.*

- **`tsc`:** clean on my own run, for the app (`tsconfig.json`) and the server (`server/tsconfig.json`).
- **The suite:** I read the five saved summaries. Together they cover all 406 test files that `vitest.config.ts` includes:
  every one passed, or is a probe gated off by its variable. Each run started after the last source change.
- **The byte check:**
  - The two bundles come from different code: the new one holds the choice's code and the base one does not.
  - The base copy matches main `1a29a6c7`, file for file.
  - The four hash pairs match.
- **What the byte check cannot see,** read in the code instead:
  - the loft's cut runs only where `TubeFace.thrown` is set, and only `thrownLipOn` sets it;
  - the rider's strike uses `struckMass` only where the source gives it, so the 5 % stands everywhere else;
  - the page draws the sheet only when the snapshot carries it.
- **The strike's reaction:**
  - `resolveLipContact` gives the water the opposite impulse, divided by the parcel's full mass.
  - The sheet hands that change back to its three points.
  - So the rider and the water stay paired.
- **Online:** four guards, each read in the code:
  - the room screen does not offer it;
  - the protocol's `POOL_WAVES` refuses it;
  - `startOnline` runs the Barrel instead;
  - the online pins clear `thrownLip`, `poolTubeCase`, `tubeForm`, `tubeSeam` and `crestLine`.
- **Verdict:** rule 1's seatbelts pass, so it goes into main on his word. The pickup on `claude/ride-everything` records the
  merge.
