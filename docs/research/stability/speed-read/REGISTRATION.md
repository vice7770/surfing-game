# 3.9a registration: the surfer's speed (the screen, the take-off, the losses after a turn, his place)

*The builder (Claude Opus 5.5), surfer track, 2026-12-03, written from 21:31 UTC, before any game process, lab run or test
run, and before any row this round judges exists. Branch `claude/speed-read` from `472bfeeb` + the brief `3bc99bbe`.*

**What I read before writing this.** The brief and the coordinator's reader (`coordinator/hud_vs_water.py`, its code only;
I did not run it). 3.8h's, 3.8j's, 3.8l's, 3.8x's and 3.8y's READMEs, 3.8h's `advisor-drag.md` and budget tools, the
knowledge base's consult-log rows for 3.8h and 3.8l and `sources.md`, the code named in §1. **Rows seen:** the first
1,500 bytes of 3.8y's `lab/off.jsonl` while checking its format (one proof row and three cells at z −0.35, 5 m/s), and
the 3.8l glide table and 3.8h tables as published in their READMEs. No row of this round exists yet.

## 1. The speeds (definitions; all level, m/s; km/h = × 3.6)

| name | what | where it comes from |
| --- | --- | --- |
| `vG` | the board's speed over the ground | the HUD's number: `ride.speed` = hypot(v.x, v.z) (`SurfZoneRunner.ts:1232`, shown by `RideHud.ts:285` through `units.ts` × 3.6) |
| `vW` | \|v − w\| with w the water's flow at the board's centre as the physics samples it | the f row's `vW`; the planing latch's speed. w is the solver's depth-averaged current × the linear-wave vertical profile at the board's height (`PhysicalSurfWater.sampleAt`, `horizontal`), or the lens's in a bore |
| `vH` | (v − w)·heading | the ride analyzer's `throughWater` (`SurfZoneRunner.ts:1032`) |
| `vU` | \|v − ū\| with ū the depth-averaged current (Σ weight·qx/h over the same four cells, no profile) | **what the drawn water moves with**: the ripples and the foam lace are carried by the flow map, which is ū (`SurfZoneSimulation.writeUniformFields`: `qx/h`; `rippleTexture.ts` `waterRippleSlopeAt`, `foamPattern.ts`), period 2 s. The follow camera rides with the board (`SpectatorCamera.ts`), so the drawn surface streams past the board at v − ū |

**Reading (registered):** the eye's speed past the water is `vU` [I, from the code; no pixel was measured]. The wave's
face itself moves with the crest, and the shore with the ground; both are reported beside it (the crest's speed `cs`).

**The gap and its source.** gap = vG − vW. Along the ground track ĝ = v_level/|v_level|: the flow along the track
w·ĝ (m/s), split into the depth-averaged current's ū·ĝ and the profile's (w − ū)·ĝ; the wave frame (`ff` the height on
the face, `aoc` metres ahead of the crest), the regime.

## 2. The runs (after the coordinator's "resume" only)

**The probe** `speed-probe.ts` (its header lists every change): 3.8y's `place-probe.ts`, plus (1) a variant may carry its own
whole address (`!…`) and its own scripts (`#a+b`), with `cueLater` allowed to differ (the drive's cue reads only it);
(2) the old rider gets only the rows it can fill; (3) a read-only `s` row on every variant from the cue; (4) an `sx` row of
the take-off's times. Built with rolldown from the committed state; `PITCH=on`, `PLACE=on` as 3.8y.

**Addresses.**
- **N, his address** (= 3.8u's and 3.8y's A0): `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`.
- **O, the old rider, the pre-refactor default:** `?canyonWaves=true` (no `rider=new`, so `AttachedRider.newRider` is false and
  `compressAssist` runs; the cue as it ships, no `cueLater`). The Canyon B bed is the same sea.
- **Ol, the old rider with his cue:** `?canyonWaves=true&cueLater=on`. N against Ol is the rider at the same cue rule;
  O against Ol is the cue's own share.
- **N2 (b1 only):** his address with the 2 s stick (`@2,6`), Compress turns only, nearer his recording's 2.3 s turn.

**Benches** (Canyon, organic, `PERIODS=12`, the stance from tS 0.2, the stick ±1 from tS 1.0):

| bench | sea | seeds | variants and scripts | hold |
| --- | --- | --- | --- | --- |
| b1 | Big | 1, 2, 3 | N: `compress:left`, `compress:right`, `twin`, `compress:straight`, `none:straight`, `hisway`; N2: `compress:left`, `compress:right`; O and Ol: `compress:left`, `compress:right`, `compress:straight`, `none:straight`, `hisway` | 5 s (N2 6 s) |
| m8 | Medium | 1, 2, 3 | N: `hisway:left`, `hisway:right`, `twin`, `hisway`, `compress:straight`, `none:straight`; O and Ol: `hisway:left`, `hisway:right`, `hisway`, `compress:straight`, `none:straight` | 8 s |

**The lab** (`lab/speed-lab.ts`): 3.8x's lab, straight, flat still water, the point rider at heights 0.915 m (3.8x's) and
0.61 m (the game's Compress height, 3.8y §2.3), places z −0.35 … +0.05 by 0.05, held speeds 4–10 m/s by 1. Settle as 3.8y
for 2.5 s, held on to 5 s, the last 2 s read; coasts from 6 and 8 m/s (the speed hold let go, the path held straight).

At most 4 of my processes, none started at 8 or more machine-wide (`tools/queue.py` reads the count before each start).

## 3. Controls (each must hold before its rows are read for a verdict)

- **C1, the reruns equal the saved rows.** N's f, o, w, b, r, p, tw, stand and summary rows of 3.8y's scripts
  (b1: `compress:left`, `compress:right`, `twin`; m8: `hisway:left`, `hisway:right`, `twin`) equal 3.8y's saved A0 rows
  (`<scratch>/38y/runs/{b1,m8}/A0/`) on every field and in order, all six files (`tools/same.py`). **If any file differs,
  I stop and report before reading anything else.**
- **C2, the lab equals 3.8y's.** Each cell's `st25` equals 3.8y's `st` (Cz, hC, Gz, Lz, pitch) on every shared (y, z, v)
  cell: 0.915 m from `off.jsonl` and `all.jsonl`, 0.61 m from `low-all.jsonl` (`tools/labsame.py`). Required to 1e-4.
- **C3, the budget closes.** 3.8h's level budget on the `s` rows: the residual (Δv less the terms) per window, median
  |·| ≤ 0.05 m/s on the windows read; reported with the closure of the pair's momentum (|R|/Mg median, q90).
- **C4, the s row agrees with the f row** on N: `vG` and `vW` equal the f row's at the same frame (to the rounding).
- **C5, no game code changed:** `git diff 472bfeeb -- src scripts` empty.

## 4. Q1: the screen against the water

**Groups.** b1: N's Compress turns (`compress:left|right`), N2's, and the straight rides (`compress:straight`, `hisway`,
`none:straight`); m8: N's his-way turns (`hisway:left|right`) and the straight rides. **Phases** (tS): the stand (0.0),
the face (0.5–1.0), the turn (1.0–2.0; N2 1.0–3.0), after the release (2.0–3.0; N2 3.0–4.0), the slow end (3.0–5.0;
N2 4.0–6.0). Per ride the phase's mean over standing frames, then the median over rides (n given), with the q25–q75.

**Registered reading:** in a phase where the median (vG − vW)/vW > 0.15, **the screen shows more than the speed through
the water**; the gap in km/h is the headline. The gap's source: the share of w·ĝ in it; the profile's share
(w − ū)·ĝ against ū·ĝ.

**His recording's pattern** (his HUD: 31 km/h at the stand, 36 at about tS 1.0, 35 at 2.0, 27 at 3.0, 22 at 4.3, 19 at 5.0,
17 at 5.3; `<scratch>/rec38m/read.md`): the b1 N and N2 Compress turns whose vG × 3.6 peaks at 32–40 km/h within tS 0.5–2.0
and is ≤ 24 km/h at tS 4.5 (up at 4.5). For them, vG, vW and vU at tS 0, 1, 2, 3, 4.5, 5 (medians, km/h). If no ride
matches, the nearest three by the summed squared km/h gap at those times instead (stated).

## 5. Q2: the take-off, the new rider against the old

**Pairs.** The same seed, wave and script, standing in both variants: N–O, N–Ol, Ol–O.
**Read.** At the stand: vG, vW, the height on the face `ff`, metres ahead of the crest `aoc`, the face's height `fh`, the
slope along the track. At tS 1.0 and 2.0 on the straight scripts (`compress:straight`, `none:straight`, `hisway`): vG,
vW. Times (s): `today` → stand (the catch: the take-off window first open, the game's `inTakeOffWindow`), cue → stand,
pop → stand. Medians of the paired differences, with how many pairs are negative.

**Registered reading:** **the new rider's take-off is slower** if, on the straight scripts, the median paired
N − Ol of vW at tS 1.0 is −0.5 m/s (−1.8 km/h) or less with at least two thirds of the pairs negative; the same read on
vG beside it, and at tS 2.0. N − O is read the same way and the cue's share is Ol − O.

**Why.** The level budget (§6's terms) from the stand to tS 1.0 and 1.0 to 2.0, paired. **The old rider's speed forces are
counted apart:** the work of COMPRESS_PULL, CARVE_CARRY and LEAN_OUT_PULL (`wk`, J) over each window and as speed,
ΔW/(M·v̄) (m/s), on every script; on the turns from tS 1.0 to 2.0 and 2.0 to 5.0 too (his "fake gain"). They explain a
gap if their speed is at least half of it.

## 6. Q3: what slows him after a turn, term by term

**The budget:** 3.8h's level budget (`after-turn/tools/budget.py`'s `h` terms), read from the `s` rows: Δ|v − w|_level
along its own level direction e, split exactly into the face's slope (gravity along the face, through the support), each
water part's push along the surface's track (hull pressure `Fp`, buoyancy `Fb`, friction `Ffr`, fins `Ffin`, rails `Frl`,
added mass `Fam`, radiation `Frad`, froth, bed, suction), the water on the body (`Fr`, the step's mean, all parts and hands,
in place of 3.8h's last-substep `Frw`), the rider's motion on the board, the water's own change along the path, and the
residual. Both as m/s over the window (means over rides, which sum) and as the mean force along the track (N).

**Windows:** b1 N Compress turns and m8 N his-way turns, from the release (tS 2.0) to tS 5.0 or 0.25 s before a fall,
standing frames only; split 2.0–2.5 and 2.5–5.0. **The straight contrast:** b1 N `compress:straight` + `hisway`, m8 N
`hisway` + `compress:straight`, tS 2.0–5.0, the same way. N2 descriptive (3.0–6.0).

**The real reference per term, at the same speed through the water (vW) and the game's own load and trim, per frame then
the window's mean:**

| term | reference | "too big" if the window's median game ÷ reference is above |
| --- | --- | --- |
| hull pressure + buoyancy along the surface | Savitsky's pressure drag at the game's own trim: load × tan(the local attack `atk`), load = `L` + `B` (the law at its own trim) | 1.15 |
| the trim behind it | the advisor's band for the axis attack asin(−û·bu) (3.8l): 9–12° at 6 m/s, 5–7.5° at 9 m/s, linear between; 11–12.5° at 5 m/s and 12–13° at 4.5 m/s from Savitsky at the wetted beam plus the rocker [I, 3.8l]; none outside 4.5–9 m/s; frames with load 0.85–1.15 W only | the band's top + 1° (then the excess pressure drag = load × (tan α_game − tan α_top), N and m/s) |
| friction | ITTC 1957 on the game's own wetted area `A`, Re on its wetted length `Lw` (the line the game itself uses, so this reads the area) | 1.3 |
| fins | their skin and form drag on the set's planform both sides, 0.5ρV²·(3 × 0.0095 m²)·2·1.2·C_F(ITTC, Re on 0.1 m) [I] (straight frames only; in a turn they carry lift, descriptive) | 2 |
| rails | 0 straight; descriptive in turns | (descriptive) |
| the water on the body | the advisor's 20–45 N for a crouched surfer's trailing hand at 6–8 m/s in a turn (3.8h §9), 10 N straight [I] | 45 N in a turn, 10 N straight |
| added mass + radiation (the water's inertia) and the water's own change | no separate reference; reported, and counted inside the hull's total below | (descriptive) |
| the hull's total (pressure, buoyancy, friction, added mass, radiation, fins, rails along the surface) ÷ load | D'Ambrosio 2020's CFD surfboard at 6 m/s: D/L 0.18–0.21 at its equilibria (frames at vW 5.5–6.5 m/s only) | 0.24 |
| gravity along the face | physical (the wave's) | (none) |

## 7. Q4: his place and the speed (the lab)

**Read** per (height, place, speed): the pitch, the axis attack and the local attack, the wetted area and length, the
drag D (what holds the speed) and its split, D/W, and the coasts. **His place** is z −0.25 (3.8y: −0.23 to −0.25), at
0.61 m. **Forward** is −0.15 and −0.10.

**Registered reading (descriptive, with one rule):** the worth of standing 0.10–0.15 m forward is ΔD (N) and ΔD/M (m/s per
s) at 4–10 m/s, and the coast's speed difference at +1 s and +2 s from 6 and 8 m/s. **It is worth something** if a 1 s
coast from 6 m/s ends at least 0.2 m/s (0.7 km/h) faster at −0.15 or −0.10 than at −0.25. Beside it (descriptive): on a
steady face whose slope holds 8 m/s at −0.25 (M g sin θ = D(8, −0.25)), the speed each place holds there, from D(v)
interpolated. D'Ambrosio's +1.4° of trim per 10 cm aft at 6 m/s is the sensitivity's check [S].

## 8. Predictions (p = my probability)

1. On the face (tS 0.5–1.0) the screen is 25–50 % over vW on b1 and m8 (0.7); after the release under 10 % (0.6).
2. The gap is mostly the flow along the track (w·ĝ ≥ 70 % of it) (0.7); the profile's share (w − ū)·ĝ is under 30 % of
   it (0.6).
3. vU lies between vW and vG, nearer vW (0.5).
4. On the straight scripts N − Ol at tS 1.0 is within ±0.5 m/s through the water (0.55): COMPRESS_PULL and its two
   siblings act only while steering (their gate). O stands sooner and higher on the face than Ol (0.6).
5. In the old rider's turns the carry's work is worth ≥ 0.5 m/s by tS 2.0 (0.6).
6. After the turn the hull's pressure is the largest loss on b1 (0.6); the trim is above the band's top below 6 m/s (0.7);
   friction is within 1.3× of ITTC on the game's own area (0.7); the body's water is under 45 N in Compress (0.6).
7. In the lab, 0.10–0.15 m forward lowers the trim by 1.5–3° and D by 10–25 % at 5–7 m/s (0.6), and a 1 s coast from
   6 m/s ends 0.15–0.4 m/s faster (0.5).

## 9. Stop rules

- C1 or C2 fails: stop, report, read nothing further.
- The old rider breaks the probe: report it; O and Ol move to a separate process (the same address and scripts); no N row
  changes.
- Any amendment after a judged row is written below with its time and marked descriptive.
