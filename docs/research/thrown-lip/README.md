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
