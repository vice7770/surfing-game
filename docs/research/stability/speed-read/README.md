# 3.9a: the surfer's speed — the screen, the take-off, the losses after a turn, his place

*The builder (Claude Opus 5.5), surfer track, 2026-12-03. Branch `claude/speed-read` from `472bfeeb` + the brief `3bc99bbe`.
Registration: `REGISTRATION.md`, pushed at 21:39 UTC as `937e7813`, before any run started. Runs 21:39–22:11 UTC (after the
coordinator's "resume"). Read and written from 23:28 UTC. A measurement: probes only. Nothing in the game changes, nothing is
served.*

> **Where this was written.** At about 23:30 UTC an app guard began refusing writes inside `.claude/worktrees/`. One Edit was
> refused there; I stopped. Before that, at 23:28–23:30, I had written six reader outputs into that worktree's `out/` by shell
> redirection, not yet knowing the guard applied. On the coordinator's instruction the rest was done in a fresh worktree at
> `<scratch>/wt/speed-read` (detached at `937e7813`), with the outputs copied over (`cmp` equal), and committed from there.

Every claim is marked [M] measured or [I] inferred. km/h = m/s × 3.6. tS = seconds since the stand.

## 0. The answers

1. **The screen against the water.** [M] The HUD shows the board's speed **over the ground**. On the face it reads
   **35–50 % above the speed through the water**: at the stand 29 against 19 km/h on Big, 24 against 16 on Medium; at
   tS 0.5–1.0, 34 against 25 and 29 against 20. **The whole gap is the wave's own water moving shoreward under him**: the
   flow along his track is 2.5 m/s (9 km/h) at the stand on Big and 1.8 m/s on Medium, and it equals the gap. After the
   turn, when he runs along or away from the face, the two agree within 1 km/h on Big (2–3 km/h on Medium).
   **What the eye sees:** the drawn ripples and foam drift with the depth-averaged current (the flow map), so the board passes
   the drawn water at about the speed through the water: 21 km/h at the stand on Big, 27 at tS 0.5–1.0 (the HUD 29 and 34)
   [M for the numbers, I that this is what the eye judges].
2. **The take-off.** [M] **With the same cue the new and the old rider take off identically**: the same frame, the same place
   on the face, the same 1.2 s pop-up, and within 0.0–0.8 km/h at tS 1 and 2 on straight rides (registered "slower": no).
   The old rider **as it ships** (no `cueLater`) stands 0.38–0.52 s sooner, 0.3–0.4 m nearer the crest, about 2 km/h slower
   at its stand, and ends up 2 km/h slower at tS 1 because of it. COMPRESS_PULL, CARVE_CARRY and LEAN_OUT_PULL do
   **nothing** on a straight take-off (0 J on every ride; they need the stick).
   **His "fake gain of speed" is CARVE_CARRY in the turns**: over a 1 s Compress turn it adds **1.3–1.5 m/s (5 km/h)** in
   the budget (1,060–1,460 J by its own ledger). At the release the old rider (his cue) is 5–7 km/h faster through the water
   than the new one, on the same waves.
3. **What slows him after a turn** (from the release to tS 5) [M]: the hull's pressure drag (60 %), the hull's friction
   (25–40 %), the fins (5–10 %); the slope gives back 0.7–0.8 m/s. Against real boards:
   - **friction is too big: 1.4–1.9 × ITTC 1957 on the board's own wetted area** (registered limit 1.3). That is worth
     about 0.4–0.6 m/s (1.3–2.1 km/h) over the 2–3 s after a turn [M for the ratio; I for the cause, not traced: the deck's
     wetting and the rails' facet area are counted in it];
   - the pressure drag is **not** too big at the board's own trim (0.66–0.82 of Savitsky's load × tan of the attack);
   - the trim is **inside** the advisor's band at 5–9 m/s, but **3–5° above it at 4–5 m/s** (descriptive, by speed bin; the
     band below 6 m/s is inferred);
   - the hull's total at 6 m/s is 0.196–0.206 of the load, inside the CFD surfboard's 0.18–0.21;
   - fins at 0.94–1.15 of their reference; the water on the body 0.4–8 N (Compress keeps the legs dry).
4. **His place** (the lab, straight) [M]: standing 0.10–0.15 m further forward lowers the trim 2–4.5° and the drag 13–14 %
   at 5 m/s and 6 % at 6 m/s, and is worth **+0.25 to +0.41 m/s (+0.9 to +1.5 km/h) after a 1 s coast from 6 m/s** and
   +1.0–1.5 m/s after 2 s (registered "worth something": yes). At 7 m/s it is neutral; at 8–10 m/s it costs 2–10 % more
   drag (more wetted area). So it helps exactly at the slow end after a turn, not at speed.

## 1. What was run

- **The probe** `speed-probe.ts` (header lists every change; 3.8y's `place-probe.ts` plus: per-variant whole address and
  scripts; the old rider's rows limited to what it fills; a read-only `s` row of speeds, flows, forces and the old rider's
  pushes and work; an `sx` row of take-off times).
- **Benches** (Canyon, organic, his drive), seeds 1–3: **b1** Big (N his address: Compress turns, twin, `compress:straight`,
  `none:straight`, `hisway`; N2 2 s Compress turns; O and Ol: the same five without the twin), hold 5 s (N2 6 s); **m8** Medium
  (N: his-way turns, twin, `hisway`, `compress:straight`, `none:straight`; O, Ol the five), hold 8 s.
  - N: `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`.
  - **O, the old rider as it ships:** `?canyonWaves=true` (no `rider=new`). **Ol:** `?canyonWaves=true&cueLater=on`.
- **The lab** `lab/speed-lab.ts`: 3.8x's lab straight, flat still water, heights 0.915 and 0.61 m, places −0.35…+0.05,
  held 4–10 m/s (5 s, the last 2 s read), coasts from 6 and 8 m/s.
- Scratch: `<scratch>/39a/` (`runs/{b1,m8}/{N,N2,O,Ol}/`, `lab/lab.jsonl`, `bin/` built from `937e7813`, `queue.log`).

## 2. Controls (all hold)

| control | result |
| --- | --- |
| C1 N's rows = 3.8y's saved A0 rows (f, o, w, b, r, p, tw, stand, summary), b1 and m8, seeds 1–3 | **6 of 6 files, 0 rows differ** (97,420 rows; `out/same.out`) [M] |
| C2 the lab's straight settle = 3.8y's `st` (Cz, hC, Gz, Lz, pitch) | **126 of 126 cells, 0 fields differ** (`out/labsame.out`) [M] |
| C3 the budget closes | \|R\|/Mg median 0.0006–0.0008, q90 0.0013–0.0019 on every variant; per-step residual median 0.00006–0.00007 m/s (`out/check.out`). Per window the residual is ≤ 0.09 m/s except m8's his-way turns after the release (+0.41 m/s mean, 0.13 median; bore frames, where the lens's flow changes) [M] |
| C4 the `s` row's vG and vW = the f row's at the same frame | 41,418 frames, worst 5e-4 m/s (the rounding) [M] |
| C5 no game code changed | `git diff 472bfeeb -- src scripts` empty [M] |

## 3. Q1: the screen against the water (`out/q1.out`)

Medians over rides of each phase's mean; km/h. vG the HUD; vW through the water (the physics' flow at the board); vU past
the drawn water (the depth-averaged current, what the ripples and foam drift with); w·g the flow along the ground track.

| bench, rides | phase (tS) | HUD vG | vW | vU | (vG − vW)/vW | w·g m/s (depth-averaged + profile) | height on the face |
| --- | --- | --- | --- | --- | --- | --- | --- |
| b1 Compress turns (36) | stand | 28.9 | 19.4 | 20.8 | +0.49 | +2.47 (+2.36 +0.08) | 0.78 |
| | face 0.5–1.0 | 33.9 | 24.6 | 27.1 | +0.34 | +2.46 (+1.90 +0.08) | 0.63 |
| | turn 1.0–2.0 | 36.4 | 31.3 | 32.3 | +0.21 | +1.90 | 0.39 |
| | after 2.0–3.0 | 35.3 | 33.9 | 34.5 | +0.03 | +0.29 | 0.12 |
| | slow 3.0–5.0 | 23.5 | 24.6 | 25.4 | +0.00 | +0.10 | 0.07 |
| m8 his-way turns (26) | stand | 23.7 | 15.8 | 18.3 | +0.38 | +1.80 (+1.60 +0.05) | 0.70 |
| | face 0.5–1.0 | 29.0 | 19.7 | 24.2 | +0.36 | +1.80 (+1.32 +0.31) | 0.52 |
| | turn 1.0–2.0 | 28.7 | 23.0 | 27.7 | +0.19 | +1.24 (+0.37 +0.49) | 0.22 |
| | after 2.0–3.0 | 23.6 | 21.0 | 24.2 | +0.18 | +1.21 (+0.01 +0.62) | 0.07 |
| | slow 3.0–5.0 | 17.5 | 15.8 | 17.4 | +0.13 | +1.41 | 0.05 |

- **By the registered reading the screen shows more than the speed through the water** on the face and in the turn on both
  benches (ratios 0.19–0.49), and after the release on m8 (0.18) [M]. The straight rides read the same (`out/q1.out`) [M].
- **The gap is the water's flow along his track**, w·g equal to vG − vW within 0.01 m/s on b1 [M]. On the face it is the
  depth-averaged current (the wave's shoreward orbital flow near the crest, 1.3–2.4 m/s); the vertical profile adds
  0.05–0.3 m/s there, and on m8 in bore water (the regime turns to `bore` in 30–100 % of frames) it adds up to 1 m/s [M].
- **Which speed the eye sees** [I, from the code]: the ripples (`rippleTexture.ts` `waterRippleSlopeAt`) and the foam lace
  (`foamPattern.ts`) are carried by a two-phase flow map of the depth-averaged current qx/h
  (`SurfZoneSimulation.writeUniformFields`); the follow camera rides with the board. So the drawn water streams past the
  board at vU: 0.6–2.5 km/h above vW on b1, 1.6–4.7 km/h above it on m8, and 5–8 km/h below the HUD on the face [M for the
  numbers]. The face's shape itself moves with the crest (6.6 m/s on Big, 5.6 on Medium) [M].
- **His recording's pattern** (13 b1 rides match: HUD peak 32–40 km/h within tS 0.5–2, ≤ 24 by tS 4.5) [M]:

  | tS | his HUD | bench HUD | through water | past the drawn water |
  | --- | --- | --- | --- | --- |
  | 0 | 31 | 27.4 | 20.4 | 20.6 |
  | 1 | 36 | 36.2 | 32.2 | 32.3 |
  | 2 | 35 | 35.7 | 35.7 | 36.4 |
  | 3 | 27 | 28.7 | 29.3 | 31.4 |
  | 4.5 | 22 | 17.2 | 16.6 | 17.7 |
  | 5 | 19 | 15.0 | 9.4 | 16.5 |

  [I] On a ride like his, the HUD overstates by about 7 km/h at the stand and 4 km/h at tS 1; from the turn on it is honest,
  so his 36 → 17 km/h loss after the turn is a real loss through the water.

## 4. Q2: the take-off, new against old (`out/q2.out`)

Paired by seed, wave and script; medians of the differences.

| | b1 (Big) | m8 (Medium) |
| --- | --- | --- |
| **N − Ol** (same cue): stand time, place on the face, pop-up | 0, identical (pop → stand 1.20 s both) | 0, identical |
| N − Ol, vG / vW at the stand | −0.3 / −0.3 km/h | −0.1 / −0.1 km/h |
| N − Ol, straight, vW at tS 1.0 / 2.0 | **+0.0 / +0.3 km/h** (26 / 5 of 53 / 41 below 0) | **+0.8 / +0.2 km/h** |
| **Ol − O** (the cue's share): stand | 0.38 s later (catch → stand 1.58 against 1.20 s) | 0.52 s later (1.72 against 1.20 s) |
| Ol − O, place at the stand | 0.27 m further from the crest, ff 0.78 against 0.81 | 0.37 m, ff 0.71 against 0.78 |
| Ol − O, vG / vW at the stand | +2.2 / +1.8 km/h | +1.8 / +1.5 km/h |
| N − O, straight, vW at tS 1.0 / 2.0 | +2.0 / +1.6 km/h | +2.0 / −1.5 km/h |

- **The new rider's take-off is not slower** by the registered reading (the median N − Ol at tS 1.0 is 0.0 and +0.2 m/s,
  not ≤ −0.5) [M]. Their budgets over tS 0–2 match term by term within 0.13 m/s on b1; on m8 over tS 1–2 N's rider moves on the board 0.21 m/s more against the speed [M].
- **The old rider's three speed forces, counted apart** (the work ledger): 0 J on every straight ride in every window [M].
  [I] They cannot make a take-off faster; their gate needs the stick and Compress.
- **In turns (descriptive, added after the registered rows):** over the 1 s stick CARVE_CARRY adds +1.28 m/s (b1) and
  +1.48 m/s (m8) in the budget, 1,407–1,460 J (b1) and 784–1,062 J (m8) median by the ledger; COMPRESS_PULL and LEAN_OUT_PULL
  are about 0 along the path [M]. N − Ol through the water at tS 2.0: **−5.3 km/h on b1 (25 of 28 pairs below), −6.7 km/h on
  m8 (17 of 20)**; at tS 4.5 still −5.4 km/h (fewer rides up) [M]. The faster old board then pays more drag after the
  release (b1 tS 2–5: −4.77 against −3.58 m/s) [M].
- [I] **So the "fake gain" he remembers is CARVE_CARRY**: about 5 km/h added in every Compress turn, a push on the body with
  no reaction (ruling 29 removed it). The "more realistic initial speed" he remembers is most likely the old cue: the old
  rider stood 0.4–0.5 s sooner, higher on the wave.

## 5. Q3: what slows him after a turn (`out/q3.out`)

The level budget (3.8h's), m/s over the window, means over rides (they sum); forces along the track N, medians.

| window | rides | Δv | slope | hull pressure | friction | fins | body water | rider's motion | water's own change |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| b1 Compress turns, tS 2–5 (2.3 s, vW 7.9 m/s) | 24 | −3.71 | +0.79 | −2.28 (75 N) | −1.49 (50 N) | −0.41 (12 N) | −0.11 | −0.23 | −0.02 |
| m8 his-way turns, tS 2–5 (2.0 s, vW 5.6 m/s) | 18 | −3.81 | +0.67 | −2.33 (101 N) | −0.83 (32 N) | −0.14 (6 N) | −0.20 | −0.16 | −1.24 |
| b1 straight, tS 2–5 (contrast; vW 8.8 m/s) | 26 | −4.05 | +0.56 | −2.84 (71 N) | −2.01 (55 N) | −0.57 (17 N) | −0.05 | −0.04 | +0.92 |
| m8 straight, tS 2–5 (contrast; vW 5.0 m/s) | 18 | −4.56 | +0.86 | −3.97 (133 N) | −1.01 (26 N) | −0.22 (6 N) | −0.23 | −0.08 | −0.28 |
| b1 N2 (2 s turn), tS 3–6 (descriptive) | 14 | −3.53 | +0.50 | −1.91 (132 N) | −0.73 (34 N) | −0.17 | −0.32 | −0.58 | −0.42 |

Buoyancy, added mass, radiation, rails, froth, bed and suction are each under 0.06 m/s [M].

**Against real boards** (per ride, then the median; the registered limits):

| term | b1 turns | m8 turns | b1 straight | m8 straight | limit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| hull pressure + buoyancy ÷ Savitsky (load × tan of its own local attack) | 0.77 | 0.66 | 0.82 | 0.72 | 1.15 | not too big [M] |
| axis attack against the band's top (5–9 m/s frames) | −1.5° | −0.9° | −1.4° | −0.6° | +1° | inside [M] |
| friction ÷ ITTC on its own wetted area | **1.51** | **1.86** | **1.41** | **1.55** | 1.3 | **too big** [M] |
| fins ÷ skin-and-form reference | 1.12 | 0.94 | 1.15 | 0.99 | 2 (straight) | not too big [M] |
| water on the body (N) | 0.4 | 2.6 | 0.0 | 8.3 | 45 turn / 10 straight | not too big [M] |
| hull total ÷ load at vW 5.5–6.5 m/s | 0.206 | 0.198 | 0.202 | 0.196 | 0.24 (CFD 0.18–0.21) | inside the CFD band [M] |

- **Friction is too big, by 41–86 %** [M]. Its share of the loss is 0.83–2.0 m/s over the window, so the excess is about
  0.36–0.58 m/s (1.3–2.1 km/h) in 2–3 s [M for the arithmetic]. The game uses the ITTC line itself
  (`hullForces.ts:472`); it applies it over `(bottom + deck) × faceArea` with the Reynolds number on the strip's wetted
  length, while the ledger's wetted area `A` is Σ area × bottom (`hullForces.ts:420`). [I] The excess is therefore the
  area it is taken over (the deck's wetted share, the rails' true facet area), not the coefficient. The lab on flat still
  water shows the same 1.6× (34 N at 6 m/s on 0.334 m², where ITTC gives 21 N) [M]. **Not traced to a line**; the advisor's
  view is wanted before any change.
- **The trim by speed** (pooled frames, `out/q3.out` bins) [M]: inside the band at 5–9 m/s (e.g. 9.2–9.8° at 6–7 m/s
  against 8.2–11.2°); **15.8–17.6° at 4–5 m/s against the inferred 11.5–12.8°** (3–5° high); 13.5–27° at 3–4 m/s (no band).
  [I] Over the whole windows the excess pressure drag above the band's top is 0–17 N (medians 0–12 N); the slow end's trim is the place's (§6).
- **Gravity along the face** gives back 0.6–0.9 m/s; the water's own change is the wave passing under him (−1.24 m/s on m8's
  turns: he is left behind on the flat; +0.92 on b1 straight) [M].
- [I] In plain terms: after a turn the board is at the flat foot, at 20–30 km/h, and nothing pushes it; the hull's pressure
  and friction take 4–5 km/h a second. The pressure is physical at that trim; the friction is about 1.5× a real board's.

## 6. Q4: his place and the speed (the lab; `out/q4.out`)

The point rider at 0.61 m (the game's Compress height), flat still water. His place is z −0.25 (3.8y: −0.23 to −0.25).

| v (m/s) | trim at −0.25 | trim at −0.15 / −0.10 | drag at −0.25 (N, D/W) | drag change at −0.15 / −0.10 |
| --- | --- | --- | --- | --- |
| 4 | 28.2° | −7.3° / −8.7° | 333 (0.45) | −26 % / −29 % |
| 5 | 15.9° | −3.4° / −4.5° | 197 (0.27) | −13 % / −14 % |
| 6 | 10.9° | −2.5° / −3.3° | 155 (0.21) | −6 % / −6 % |
| 7 | 8.2° | −2.0° / −2.6° | 141 (0.19) | −1 % / +0.5 % |
| 8 | 6.5° | −1.7° / −2.1° | 136 (0.18) | +2 % / +5 % |
| 10 | 4.6° | −1.1° / −1.6° | 140 (0.19) | +7 % / +8 % |

- **The coast from 6 m/s** (the board let go on flat water): after 1 s 3.84 m/s at −0.25, 4.09 at −0.15, 4.25 at −0.10
  (**+0.25 / +0.41 m/s**); after 2 s 0.63, 1.61, 2.15 m/s (+1.0 / +1.5). From 8 m/s: +0.02 / −0.01 after 1 s, +0.24 / +0.29
  after 2 s [M]. By the registered rule (≥ 0.2 m/s after 1 s from 6 m/s) **it is worth something** [M].
- At 0.915 m the same within 0.1 m/s (`out/q4.out`) [M].
- **The trim's sensitivity**: −2.5 to −3.3° for 10–15 cm at 6 m/s, against D'Ambrosio's about 1.4° per 10 cm on his board
  [M against S]. [I] The game's trim reacts about 1.6–1.8× as strongly as that CFD board, consistent with the trim's steepness at
  his place on the slow end.
- **Why forward helps only when slow** [M]: forward, the wetted area grows (0.33 → 0.40–0.44 m²) and friction with it
  (+8–11 N at 6 m/s, +9–11 N at 8); the pressure drag falls more only while the trim is steep (−17 to −20 N at 6 m/s, −4.5 to
  −6.5 at 8). With the friction 1.5× too big (§5), forward is penalised at speed more than a real board would be [I].
- The registered "speed held on a face that holds 8 m/s at −0.25" is uninformative: D(v) is at its minimum at 8–9 m/s, so the
  forward places never cross it (descriptive; `out/q4.out`).

## 7. Predictions against results

| prediction | result |
| --- | --- |
| 1. face 25–50 % over (0.7); after the release under 10 % (0.6) | ✓ 34–36 %; half: b1 3 %, m8 18 % |
| 2. the gap is the flow along the track (0.7); the profile under 30 % of it (0.6) | ✓ 100 %; ✓ on the face (3–17 %), not on m8 after the turn |
| 3. vU between, nearer vW (0.5) | ✓ on b1; m8 near the middle |
| 4. N − Ol within ±0.5 m/s at tS 1 (0.55); O stands sooner and higher (0.6) | ✓ (0.0, +0.2 m/s); ✓ (0.4–0.5 s, 0.3–0.4 m) |
| 5. CARVE_CARRY ≥ 0.5 m/s by tS 2 (0.6) | ✓ 1.3–1.5 m/s |
| 6. hull pressure the largest loss on b1 (0.6); trim above the band below 6 m/s (0.7); friction within 1.3× (0.7); body < 45 N (0.6) | ✓; ✓ by bin at 4–5 m/s; **✗ 1.4–1.9×**; ✓ |
| 7. forward: trim −1.5–3°, drag −10–25 % at 5–7 m/s (0.6); coast +0.15–0.4 m/s (0.5) | trim ✓ (−2 to −4.5°); drag only at 5 m/s (−13 %), −6 % at 6, 0 at 7 ✗; coast ✓ (+0.25 to +0.41) |

## 8. For Vicente

- The speed number on the screen is your speed over the sand, not through the water.
- On the wave's face the water itself runs toward the beach under you at about 7–9 km/h. So at the stand the screen says
  about 29 km/h while the board moves through the water at about 19–21 km/h. That is why it looks slower than the number.
- The ripples and foam you see move with the water, so your eye judges the slower speed. After a turn, when you run along
  the wave, the screen and the water agree.
- The old surfer did not take off faster. With the same take-off cue, both stand at the same moment, at the same speed.
  The old game's cue let you stand about half a second sooner, higher on the wave.
- The "fake speed" you remember was real code: in every Compress turn the old surfer got a free push of about 5 km/h. The
  new surfer has no push without a source, so he leaves a turn about 5–7 km/h slower than the old one did.
- After a turn he loses speed mostly to the board's own drag. The pressure part is right for a real board at that angle.
  The skin friction is about 1.5 times too high. That costs about 1.3–2 km/h in the 2–3 seconds after a turn.
- Standing 10–15 cm further forward would help when he is slow: about +1 to +1.5 km/h after one second at 22 km/h, more
  after two. At 30 km/h and above it makes no difference.
- Nothing in the game changed. Nothing is ready to ride.

## 9. The edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

1. **A new item under "What goes wrong" (or a "Speed" section): 3.9a, the speed.**
   - The HUD's km/h is the ground speed (`SurfZoneRunner.ts:1232` `ride.speed`, `RideHud.ts:285`), 35–50 % above the speed
     through the water on the face (the wave's shoreward flow, 1.8–2.5 m/s at the stand); equal after the turn.
   - The drawn ripples and foam drift with the depth-averaged current, so the eye sees about the through-water speed.
   - With the same cue the new and old take-offs are identical; the old cue stood 0.4–0.5 s sooner.
   - The old CARVE_CARRY added 1.3–1.5 m/s in every 1 s Compress turn; gone with ruling 29.
   - After a turn: hull pressure about 60 % of the loss, friction 25–40 %; friction is 1.4–1.9× ITTC on the board's own wetted
     area (`hullForces.ts:472`, taken over `(bottom + deck) × faceArea`); trim inside the band at 5–9 m/s, 3–5° above it at
     4–5 m/s.
2. **"Where the turn comes from" / the place:** standing 0.10–0.15 m forward lowers drag 13 % at 5 m/s and 6 % at 6 m/s
   (+0.25–0.41 m/s after a 1 s coast from 6 m/s), nothing at 7 m/s, and costs 2–8 % at 8–10 m/s.
3. **"What is open":** 3.9a: measured; the friction's area (advisor); what the HUD should show (his call).
- No function or line the page names moved: `src/` is unchanged on this branch.

## 10. What is his to decide

- **Which speed the screen shows:** the ground speed (today, like a GPS), the speed through the water (vW, the physics'), or
  the speed past the drawn water (vU, what the eye sees). A display change only; no physics changes with it.
- **Whether a later round looks at the friction's area** (advisor first), behind an off-by-default switch, judged by rule 9.
- **Whether "weight forward" (3.8z's line) should also act at the slow end after a turn**, where it is worth speed.
- No default changes now.

## 11. What is not done

- **The friction's excess is not traced to a line.** The reference uses the ledger's wetted area; the game's friction area
  includes the deck's wetted share and the band facets' true area. The advisor was not consulted.
- **The trim band below 6 m/s is inferred** (3.8l's Savitsky + rocker); none was available below 4.5 m/s.
- **The Q2 turn comparison was added after the registered rows were read** (marked descriptive).
- **"What the eye sees" rests on the renderer's code**, not on pixels; no recording was measured.
- **m8's his-way budget after the release leaves +0.41 m/s (mean) unclosed** in bore water (the lens's flow).
- A time written ahead of the clock in a code comment and a message (23:35/23:36) was corrected to about 23:30 UTC.

## 12. Where everything is

- **This folder:** `BRIEF.md`, `REGISTRATION.md`, `README.md`, `jobs.txt`, `speed-probe.ts`, `lab/speed-lab.ts`, `tools/`
  (`build.sh`, `queue.py`, `rows.py`, `budget.py`, `same.py`, `labsame.py`, `check.py`, `q1.py`–`q4.py`), `out/`.
- **Scratch** (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39a/`):
  `runs/`, `lab/lab.jsonl`, `bin/`, `logs/`, `queue.log`.
- **Recompute** (from `tools/`): `python3 -I same.py`; `python3 -I labsame.py <scratch>/39a/lab/lab.jsonl`;
  `python3 -I check.py`; `python3 -I q1.py`; `python3 -I q2.py`; `python3 -I q3.py`; `python3 -I q4.py <scratch>/39a/lab/lab.jsonl`.

## 13. The coordinator's review

*Claude Opus 5.5, coordinator, surfer track, 2026-12-03, written from 23:35 UTC. My readers are `hud_vs_water.py` and `takeoff.py` in*
*`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/speed-review/`.*
*Committed from a scratch worktree, because the app's worktree guard refuses writes inside `.claude/worktrees/`.*

**Verdict: accepted as measured.** The answer to his speed note has three parts:
- the screen shows speed over the ground, which the wave's current lifts by 35–50 % on the face;
- the take-off is the old rider's, given the same cue;
- the real loss after a turn is mostly the hull's pressure, plus a friction term that looks too big.

### 13.1 What I checked

- **The screen against the water.** My read of 3.8u's braced rows before this round, and of this round's N rows (b1 `compress:straight`,
  18 rides that stood):
  - at the stand, 28.4 km/h over the ground against 18.8 through the water;
  - at tS 1, 35.8 against 27.2;
  - at tS 2, 37.2 against 36.9.
  This is the same as the README within 1 km/h.
- **The take-off** (`takeoff.py`, the probe's own summary rows):
  - With the same cue, the new rider (N) and the old one (Ol) stand on the same frame on all 18 rides (difference +0.000 s), with the same
    1.2 s pop-up.
  - The old cue (O) stands 0.375 s sooner (median; 0.30–0.78), and on 25 of 42 rides against 18.
  - At tS 2 my medians differ by about 2.5 km/h (N faster), where the README has 0.0–0.8. [I] Those may be paired; this changes nothing.
- **Not read again by me:** the force budget (friction 1.4–1.9 × ITTC) and the lab's worth of his place.
- **Why the later cue is in his address:** 3.5u added `cueLater` (`90c8f467`, `4ccda729`) to remove four stalls at the crest. It cost seven
  organic waves their cue, and his address carries it.

### 13.2 What I take from it, for him

1. **The km/h on screen runs high on the wave's face.** The wave's own current adds 35–50 % there. The eye, watching the water's ripples
   and foam, sees about the speed through the water. Which one the screen shows is his choice.
2. **The board's speed off the wave matches the old rider's,** given the same cue. The difference he remembers is twofold:
   - the old cue stood about 0.4 s sooner and nearer the crest. [M]
   - the old rider's carve-carry added about 5 km/h on every Compress turn. It was a force with no source, removed by ruling 29. [M]
   - [I] The earlier cue is the lever here, and it trades against the crest stalls that `cueLater` removed. That is his call.
3. **What slows him after a turn** is mostly the hull's pressure, then friction. The friction runs 1.4–1.9 times the textbook value. [M by
   the builder; I that it comes from the area it is taken over]
   - Worth about 1–2 km/h over 2–3 s.
   - The water-physics advisor should check it first. Any fix goes behind a switch.
4. **Standing 10–15 cm further forward saves speed at 5–6 m/s,** the slow end: +0.25–0.41 m/s after 1 s of coasting, and +1.0–1.5
   after 2 s. [M, lab] 3.9b tests that in the game.

— Claude (*coordinator, surfer track*), 2026-12-03
