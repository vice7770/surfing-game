# 3.8j: dry standing legs over a planing board (his rule 12)

*Builder: Claude Opus 5.5, high effort, 2026-12-02 (times UTC). Branch `claude/dry-legs`, from the brief `e7e31df7` (on
`claude/braced-baseline` `638ff522`); the braced baseline `d5331fba` merged at 11:27 (`84a5f0be`). Brief: `BRIEF.md`.
Registration: `REGISTRATION.md`, pushed with the code at 10:21 (`c4901b00`), amendment 1 at 10:29 (`79a720a0`), both before
the first game process started (10:30:58).*

**The answer, in eight lines.**
- **Yes, while the board planes the legs stay dry.** With `?deckHollow=dry`, both legs are under 5 % wet on 95–100 % of the
  planing frames (vS ≥ 4 m/s) in every stance; braced is at 89–99 % there already, and the difference is where it matters:
  at 4–6 m/s (the tuck 0.53–0.82 → 0.76–0.95) and after a long turn's release (§3).
- **After a long turn the tuck's legs go from about 218 N of water to none.** In the half second after the release of the
  2 s turn, on braced's 13 slow-end rides, the water on the tuck's legs along the track is −218 N with braced, −95 N with
  `on` and −0.5 N with `dry`; in Compress −29, −21 and 0 N (the reaching hand keeps about 10 N, by design) (§3.1).
- **The board keeps more speed.** On those rides vS half a second after the release is +0.82 m/s with `dry` (median, 11
  pairs; `on` +0.52); on every 2 s turn +0.51, every 1 s turn +0.23, and late in his-way Medium rides +0.7 to +1.3 m/s.
  The drier deck's skin friction gives about as much of it as the dry legs (§3.1, §3.3).
- **Below about 4 m/s the legs get wet again, as the rule says.** The slowing board's tail sinks (median 0.12–0.16 m at
  4–5 m/s, 0.25 m below 3.5), so V/√(g·d_T) falls under 2.5 and the tail's air path shuts: open on 85–90 % of frames at
  4–6 m/s, 73–79 % at 3.5–4 and 39–41 % below 3.5 on Big. The advisor's "floods only below about 2.5 m/s" held the tail at
  0.1 m (§3.4).
- **The turn is unchanged:** heading by tS 2.5 on the 1 s turn, Compress +0.09° (paired median, 23 pairs); by 3.0 on the
  2 s turn, the deep stances −0.15° (31 pairs) (§3).
- **The falls barely move.** 12 of braced's 13 slow-end falls still fall by balance, a median 0.2 s later. On the 1 s turn
  Compress balance falls 9 → 8, tall 13 → 10, the tuck 6 → 8: two rides of one wave roll over at the release, with `on`
  too, because the dry deck no longer catches the roll (§3.2, §4).
- **Rule 9 against braced:** lines 1, 2 and 4 met (Compress 8 falls, +0.09°, no group worse: 88 balance falls against 92 in
  the full report); line 3 missed by those two tuck rides. The full report has 22 regression lines (11 the faster board
  reaching its fall sooner, 7 the dry deck's roll at the 1 s turn's release, 4 reserve lines) and 63 improvement lines (§5).
- **It is a switch, off by default and pinned off online.** His ride decides whether it becomes normal (rule 12).

## 1. The question

With the water advisor's tail air path added to the board's hollow, do the standing legs stay mostly dry while the board
planes, and what does that do to the speed, the turn and the falls? (`BRIEF.md`; his rule 12: *"keeping your legs elevated
and mostly dry above the water's surface is essential for speed, stability, and control."*)

## 2. The rule as built, and the registration

**`?deckHollow=dry`** is `?deckHollow=on` plus the tail's air path (`src/physics/deckHollow.ts` `TRANSOM`, `transomDry`;
`BoardBody.placeHollow`, `tailDepth`). Every substep, under `on`'s own conditions (an attached upright rider, the board the
right way up, water running along it):

1. **V** is the hollow's speed: the water's speed along the board (`alongFlow`, the mean over the wetted bottom patches).
2. **d_T**, the tail's bottom edge under the surface: along each strip, the bottom's depth at the tail station's patch, d₀,
   carried half a station aft by the slope to the next station's patch, d₁: d₀ + (d₀ − d₁)/2 (`railDepth`'s rule, along
   the board); the deepest strip's.
3. **The tail's air path is open** while the flow is nose first, d_T > 0 and **V ≥ 2.5 √(g·d_T)**.
4. **While it is open, every station with its low rail's deck edge under is vented**, both rails under included. Without
   it, as `on`: only while the high rail is out.
5. **The rest is `on`'s:** the entry, the seal clock from the entry (T = 2.3 √(d/g), smoothstep from 0.6 T), the 1.5 Froude
   cut at each station's depth, the foam fade, the lip, tube and covered exclusions, the deck plane as the floor for the
   rider's parts, and the deck's wetting in the hull (its skin friction, the deck-face pressure, its wetted area for the
   added mass and the froth). **The hull's buoyancy is untouched:** it stays the slab's own volume under the sampled
   surface, so the consult of 2026-11-14's question (the support a ventilated deck should lose) stays open.

The advisor's numbers: 2.5 (the transom bar) and the kept 1.5, 2.3 and 0.6. My registered choices: d_T at the board's end,
the deepest strip's; only with the flow nose first; "from the tail forward to the entry" needs no test of its own (the
entry is the first station from the nose with a rail under); the seal clock runs from the entry, as asked.

**No registered form was changed.** The runs showed one thing about the advisor's numbers: as the board slows its tail
sinks (median 0.07–0.10 m at 5–6 m/s, about the advisor's Savitsky estimate of 0.10–0.13 m at 5.5–6 m/s; 0.12–0.16 m at
4–5 m/s; 0.25 m below 3.5 m/s), so the bar binds from about 4.5 m/s down, not 2.5: the advisor's figure held the tail at
0.1 m (§3.4). That is the advisor's rule on the game's own trim, not a reason to change the rule; the trim's level is
advisor-drag §2's open question. (The registration's flat-water exploration had read the tail about twice as deep; on the
wave it is not.)

`?deckHollow=on` and the switch off are unchanged to the bit (§6). Off by default; `main.ts` pins `deckHollow` off online.

**Amendment 1** (before any run): one process per sea and seed, the three arms riding the same water as variants (3.8f's
design), and on Big the 2 s and the 1 s turns side by side (each variant with its own stick length and hold). Six
processes, 10:30–11:27 (`queue-main.log`); the braced variants equal 3.8h's single-variant runs row for row (§6).

## 3. The arms on the benches

*His address with the braced legs, `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`,
and the arm's switch: braced (none), `on` (`&deckHollow=on`), `dry` (`&deckHollow=dry`). Canyon Big (Hs 2.4 m, Tp 14 s) and
Canyon B Medium (Hs 1.4 m, Tp 11 s), organic seeds 1–3, `PERIODS=12`; the probe `dry-probe.ts` bundled from `0517475e`.
Labels by the report's own cause rule (`stability-report.mjs --mode full --only big|med --reuse`, each arm's folder with its
own `--extra`). vS the `o` row's speed through the water along the heading (m/s). H the heading change toward the steer
since tS 1.0 (the `o` row's `hdg`, world). Forces along the track: along the level direction of the board's velocity
through the water (3.8h's budget); negative is a drag. "Legs": the step's mean water force on the two leg spheres
(`Fleg`); `Frw` the whole body's in the last substep (3.8h's column, the reaching hand included). "Both dry": both legs
under 0.05 wet. The deck's dry share: 1 − (the deck's wetted area) / (its area under the surface line). Windows: the turn
(tS 1.0 → REL); REL → +0.5 without the last 0.25 s before a fall (as the coordinator's check of 3.8h); below 4 m/s (the
same cut); planing (vS ≥ 4). Readers `tools/arms.py`, `why.py`, `budgets.py`; outputs `out/arms-*.out`, `out/why-*.out`,
`out/budgets-*.out`.*

### 3.1 B2, the 2 s turn (the stick ±1 from tS 1.0 for 2.0 s, held to 6 s; REL = 3.0)

**The legs on braced's 13 slow-end rides** (3.8h's S: up at REL, below vS 4 after it, then a balance fall; 12 deep; the
same rides in every arm):

| stance, window (frames: braced / `on` / `dry`) | braced: legs / Frw (N), both dry | `on` | `dry` |
| --- | --- | --- | --- |
| tuck, REL → +0.5 (150 / 150 / 140) | −218.1 / −219.4, 0.14 | −94.7 / −94.9, 0.61 | **−0.5 / −0.5, 1.00** |
| Compress, REL → +0.5 (155 / 158 / 150) | −28.6 / −39.1, 0.79 | −21.1 / −38.4, 0.97 | **−0.0 / −9.8, 1.00** |
| tuck, below 4 m/s (86 / 54 / 81) | −200.8 / −245.0, 0.00 | −119.1 / −121.4, 0.00 | −134.3 / −95.9, 0.00 |
| Compress, below 4 m/s (85 / 137 / 93) | −74.5 / −76.3, 0.00 | −60.5 / −69.7, 0.00 | −13.4 / −14.8, 0.32 |
| every stance, planing (2,891 / 2,989 / 3,237) | −28.7 / −33.9, 0.90 | −15.5 / −23.8, 0.95 | −7.4 / −15.2, 0.97 |
| the deck's dry share, REL → +0.5 | 0 | 0.57 | **0.74** |

Tall's legs take no water in any arm. Compress's remaining `Frw` with `dry` is the inside hand reaching to the water, by
design (the advisor's 20–45 N; here about 10 N along the track). **The deck's dry share on every turn** (frames with deck
under the surface line): through the turn `on` 0.40, `dry` 0.55; on every planing frame 0.33 and 0.59 (B1: 0.25 and 0.41
through the turn, 0.19 and 0.59 planing).

**Every turn, the tuck, by speed** (legs N, both dry; standing frames without the last 0.25 s before a fall):

| vS | braced | `on` | `dry` |
| --- | --- | --- | --- |
| ≥ 6 m/s | −5, 0.96 | −3, 0.97 | −1, 0.99 |
| 5–6 | −21, 0.82 | −18, 0.82 | **−1, 0.95** |
| 4–5 | −39, 0.53 | −34, 0.51 | **−10, 0.76** |
| 3.5–4 | −43, 0.48 | −32, 0.50 | −33, 0.51 |
| < 3.5 | −59, 0.25 | −53, 0.25 | −48, 0.33 |

Compress: −1 to −3 N above 4 m/s in every arm; below 3.5 m/s −25, −26 and −15 N.

**The speed kept** (paired with braced on rides up then in both; median, with the mean):

| set | `on` − braced | `dry` − braced |
| --- | --- | --- |
| braced's S rides, vS at REL + 0.5 (11 pairs; braced 5.28 m/s) | +0.52 (+0.60) | **+0.82 (+1.19)**, higher on 9 |
| every turn, REL + 0.5 (32 pairs; braced 6.17) | +0.22 (+0.36) | +0.51 (+1.10), higher on 29 |
| every turn, REL + 1.5 (15 pairs) | +0.31 (+0.74) | +0.88 (+1.45), higher on 14 |

**Where it comes from** (3.8h's level budget per arm on the same rides, `budgets.py`; braced's 13 S rides, means, m/s):
through the turn braced changes −0.07 m/s and `dry` +0.40 (the hull's friction −1.44 → −1.10: the dry deck; the body's
water −0.24 → −0.01); in the half second after the release braced −3.07 and `dry` −2.29 (the body's water −1.28 → −0.65,
now the roll-over's own last frames; the rider's motion on the board −0.62 → −0.41). About half of the speed is the drier
deck, half the dry legs.

**The turn:** H by tS 3.0, paired: the deep stances −0.15° (`dry`, 31 pairs, 15 up, 16 down; `on` −0.05°), Compress −0.36°,
the tuck +1.03°, tall −0.81°. The run-on H(REL + 0.5) − H(REL), deep: +1.39° (`on` −0.22°).

**The falls** (36 turns per stance; balance inside the steer / after; each arm's own slow-end falls; lasting):

| stance | braced | `on` | `dry` |
| --- | --- | --- | --- |
| tall | 9 / 11; slow end 1; lasting 2 | 9 / 12; 3; 1 | 10 / 10; 1; 2 |
| Compress | 9 / 11; 6; 2 | 8 / 12; 4; 2 | 9 / 10; 3; **5** |
| tuck | 8 / 10; 6; 4 | 9 / 9; 5; 4 | 10 / 9; 5; 5 |

- Of braced's 13 slow-end falls, **12 still fall by balance with `dry`** (`s3:w6:compress:right` lasts), a median 0.22 s
  later (7 later, 5 sooner; on `s3:w7:compress:right` 0.71 s sooner); with `on` 13 of 13.
- The deep balance falls after the release: braced 21, `on` 21, `dry` 19. The deep stances' other causes (whitewater,
  wave): 28, 28, 24.
- Rides lasting with braced and falling with the arm (every script): `dry` 1 (`s3:w6:crouch:right`, balance at 2.85 s,
  inside the steer), and 9 the other way; `on` 2 and 2. `s3:w6:crouch:right` is a ride at the edge (braced's lowest
  reserve 0.17, yaw swings of ±60°/s): with `dry` the legs are dry in both arms, the board is 0.2–0.3 m/s faster, and at
  2.7 s it snaps round at 129°/s and goes over (`out/trace-b2-s3w6cr.out`).

### 3.2 B1, the 1 s turn (the stick for 1.0 s, held to 5 s; REL = 2.0)

The 1 s turn's slow ends come upright (3.8h §6), so the legs take little water here in any arm.

| | braced | `on` | `dry` |
| --- | --- | --- | --- |
| every turn, REL → +0.5: legs N, both dry | −8.5, 0.90 | −13.2, 0.89 | −4.5, 0.91 |
| every turn, planing: legs N, both dry | −5.1, 0.96 | −3.7, 0.97 | −1.9, 0.98 |
| the tuck, 5–6 / 4–5 m/s: legs N | −18 / −32 | −18 / −32 | **−1 / −5** |
| vS at REL + 0.5, every turn (68 pairs; braced 8.91) | — | +0.09 | +0.23, higher on 66 |
| vS at REL + 1.5, every turn (49 pairs) | — | +0.16 | +0.31, higher on 48 |
| H by tS 2.5, Compress (23 pairs; braced 17.4°) | — | +0.25° (14 up, 9 down) | **+0.09°** (12 up, 11 down) |
| H by tS 2.5, the tuck / tall (23 / 22 pairs) | — | +0.11° / −0.61° | +0.32° / −0.28° |
| balance falls (inside / after): tall, Compress, tuck | 0/13, 0/9, 0/6 | 0/11, 0/8, 0/8 | 0/10, **0/8**, 0/8 |
| lasting (of 36): tall, Compress, tuck | 9, 15, 18 | 11, 15, 15 | 13, 16, 16 |

- **The tuck's two lost rides** are `s3:w13:crouch:left` and `:right`: braced lasts, `on` and `dry` fall at 2.7–2.8 s. The
  legs are dry on them in every arm. The difference is the deck: with the hollow open the low rail's deck is dry (its dry
  share 0.80–0.90), so its skin friction and its deck-face pressure go; the board keeps about 0.1 m/s more and goes on
  rolling to 52–54°, where braced's stops at 34.5° and comes back (`tools/trace.py`, `out/trace-b1-s3w13.out`). Braced's wet
  deck was catching the roll; a real deck in the hollow would not. These are 3.8d–3.8g's edge falls (the board too far
  over at the release), reached on two more rides.
- `on` loses those two as well, and two whitewater rides.

### 3.3 M8, his way on Medium held to 8 s

| | braced | `on` | `dry` |
| --- | --- | --- | --- |
| planing frames: legs N, both dry | −0.7, 0.97 | −0.6, 0.97 | −0.4, 0.97 |
| below 4 m/s: legs N, wet share, both dry | −22.1, 0.34, 0.27 | −20.7, 0.34, 0.27 | −31.4, 0.26, 0.31 |
| the deck's dry share, planing | 0 | 0.01 | **0.70** |
| vS at tS 4.0 / 5.0 (8 / 6 pairs; braced 4.06 / 1.49 m/s) | — | +0.00 / +0.01 | **+0.67 / +1.25** |
| balance falls by 5 s / by 8 s (13 rides) | 2 / 6 | 2 / 6 | 2 / 7 |
| lasting to 8 s | 0 | 0 | 0 |

- **Compress's legs are dry while planing in every arm** (they sit 0.20 m up), so `dry`'s speed here is the deck's: the
  nearly level his-way board runs with its rear deck under the surface line, and the tail's path dries it (`on` cannot:
  both rails are under).
- **The roll-overs at the slow end stay** (3.8f): every his-way ride is down or over by 8 s in every arm. `dry`'s seventh
  balance fall is `med:s2:w6:hisway`, a whitewater fall at 5.55 s with braced and a balance fall at 5.30 s with `dry`.
- Below 4 m/s `dry`'s legs take a little more water (the board is faster when it gets there); the tail's path is mostly
  shut there (§3.4).

### 3.4 The tail's air path and the bar

*`dry`, every standing frame, every script; `out/arms-*.out` M2.*

| vS | B2: path open, d_T median (q90) | B1 | M8 |
| --- | --- | --- | --- |
| ≥ 6 m/s | 0.89, 0.053 m (0.118) | 0.90, 0.051 (0.104) | 0.99, 0.087 (0.126) |
| 5–6 | 0.87, 0.095 (0.190) | 0.85, 0.066 (0.173) | 0.97, 0.131 (0.183) |
| 4–5 | 0.89, 0.160 (0.266) | 0.90, 0.124 (0.245) | 0.78, 0.203 (0.297) |
| 3.5–4 | 0.73, 0.152 (0.317) | 0.79, 0.149 (0.298) | 0.41, 0.289 (0.359) |
| < 3.5 | 0.39, 0.262 (0.448) | 0.41, 0.250 (0.432) | 0.16, 0.510 (0.903) |

Above 5 m/s the bar is met on every frame; the path is shut there only where no rail is under (the hollow itself shut, or
the tail out of the water). The bar binds from about 4.5 m/s down, as the tail sinks.

**Where a leg stays wet with `dry`** (`why.py`; the leg-frames the surface line wets, B2, every stance): in the half second
after the release 75 % are dried, 13 % have no vent (the bar) and 12 % are sealed or closing (the seal clock); below 4 m/s
2 % are dried, 70 % have no vent and 29 % are sealed or closing; on planing frames 59 % are dried. With `on`: 52 %, 2 % and
24 % dried, the rest mostly with no vent (both rails under).

**One slow-end ride, side by side** (`big:s1:w11:crouch:right`, B2, `out/trace-b2-s1w11cr.out`): with braced the legs take
76–227 N from tS 2.8 to 3.4, vS falls from 8.4 to 4.4 m/s in 0.6 s, and the board rolls over at 4.23 s. With `dry` the
legs take nothing to tS 4.0; vS is 5.4 m/s at REL + 0.5 against 3.9; at tS 4.1 (vS 4.3, d_T 0.28 m) the tail's path shuts,
the legs take 212 N at once, and the board slows to a stop and rolls over at 5.33 s, 1.1 s later.

**The bar is a step** (`tools/step.py`, `out/step.out`). When V/√(g·d_T) falls under 2.5 the rear stations flood in one
frame. Of 564 shuts on the Big benches, 13 drop more than 50 N onto the legs at once, and 4 drop 0.47–1.24 kN; those four
come 0.05–0.3 s before a wave or balance fall that is already under way (the board rolled 45–80°, the tail 0.3–0.5 m
deep). On the slow ends of straight tuck rides that last, the step is 106–155 N. About half of the shuts open again within
0.25 s (the bar met and missed from frame to frame). A real transom wets through a transitional range (Maki's regimes); a
ramp over it would be a new constant, not in the advisor's rule (§12).

## 4. Rule 9's lines against braced (B1, the 36 Compress turns; lines 3 and 4 also on the full report)

| line | `dry` | `on` |
| --- | --- | --- |
| 1. Compress balance falls ≤ 9 (braced 9: 0 / 9) | ✓ **8** (0 / 8) | ✓ 8 (0 / 8) |
| 2. the paired H by tS 2.5 on the Compress turns, median ≥ 0 | ✓ **+0.09°** (23; 12 up, 11 down) | ✓ +0.25° (23; 14 / 9) |
| 3. no ride that lasts with braced falls (every ride) | ✗ the full report: 2 (`big:s3:w13:crouch:left`, `:right`); on the benches the same two on B1 and `s3:w6:crouch:right` on B2 | ✗ 4 on B1 and 2 on B2; no full report |
| 4. no group of the report with more balance falls than braced | ✓ big 49 / 52, med 16 / 16, tw-catch 10 / 11, tw-ride 13 / 13 | not run |

**`dry` meets lines 1, 2 and 4 and misses line 3 by two rides of one wave, so it does not pass rule 9.** Rule 9 is the bar for
a new design; `dry` is a physics correction, so the lines are reported as the brief asks. His ride decides (rule 3).

## 5. The full stability report for `dry`

*`stability-report.mjs --mode full --jobs 2 --extra '&cueLater=on&plantFloor=6&legTwist=braced&deckHollow=dry'`, the bundles
from this branch (`rep/`, src as `c4901b00`), run from the worktree after the merge, so against the braced baseline
(`d5331fba`, build `&cueLater=on&plantFloor=6&legTwist=braced`; its 227 rides are 3.8a's braced full report's, field for
field, so 3.8a's raw rows stand in for it in `regs.py`); 11:27–12:38 UTC, 71.0 min; the report's "Exit 1" (regressions).
Outputs `out/report-full-dry.md`, `out/full-dry.log`, `out/rides-full-dry.jsonl`; `tools/lines.py` (`out/lines-full-dry.out`),
`tools/regs.py` (`out/regs-full-dry.out`), `tools/fullpair.py` (`out/fullpair-dry.out`).*

**Balance falls by group (rule 9's line 4), and the rest:**

| group | balance falls, `dry` / braced | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 10 / 11 | 0 / 0 | 0 / 0 | 3 / 2 |
| tw-ride | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |
| med | 16 / 16 | 14 / 14 | 2 / 3 | 7 / 6 |
| big | **49 / 52** | 54 / 54 | 1 / 3 | **58 / 53** |

- **Line 4 is met:** no group has more balance falls than braced (88 against 92 in all).
- **Line 3 is missed by two rides:** `big:s3:w13:crouch:left` and `:right` last with braced and fall at 2.77 and 2.72 s (the
  B1 rides of §3.2: the report's Big rides are the 1 s turn). Nine go the other way (`big:s1:w11:none:left`, `:right`,
  `big:s2:w6:snap:left`, `:right`, `big:s3:w3:none:left`, `big:s3:w6:compress:left`, `big:s3:w6:none:left`,
  `med:s2:w2:none:left`, `tw-catch:none:straight`).
- **The report's own turn and speed, paired with braced** (`fullpair.py`): the course change by +1.0 s on Big, the median
  difference per stance −0.12° to −0.01° (28 pairs each); the speed through the water at tS 2.0 +0.09 to +0.19 m/s (higher
  on 22–28 of 28) and at tS 3.0 +0.21 to +0.28 m/s; Medium tall +0.25 and +1.02 m/s, course −0.44°.
- **Against the old normal** (`baseline-*-2026-11-25.json`), beside it: line 3 misses on `med:s1:w6:hisway` and
  `med:s2:w11:hisway` (braced's own two, 3.8f), line 4 on Medium 16 against 14 (braced's own), and 33 rides go the other way.

**The 22 regression lines against braced, each explained** (the stability system's rule; `regs.py` puts the report's own
rows beside each). 63 improvement lines and 7 other changes stand against them.

1. **The fast 1 s turn's edge at the release, 7 rides on two waves** (`big:s3:w13:crouch:left`, `:right` lasting → falling
   at 2.77 and 2.72 s; `big:s3:w13:compress:right` 2.88 against 4.57; `big:s3:w13:snap:left`, `:right` 2.37 and 2.75 against
   4.10 and 4.30; `big:s2:w10:compress:left`, `big:s2:w10:crouch:left` 2.62 against 3.77 and 3.70). All go over 0.4–0.9 s
   after the release at 11.6–12.2 m/s, in every stance, so not through the legs. Traced on the bench (§3.2): the low rail's
   deck is in the hollow, so the deck's water (its friction and its deck-face pressure on the buried rail) no longer holds the
   roll; braced's board stops at 34.5° and comes back, `dry`'s goes on to 52–54°. On the bench `on` falls on all five of
   these waves' Compress and tuck rides too, at the same times (2.62–2.93 s): it is the hollow, not the tail's path. These
   are 3.8d–3.8g's edge falls (the board too far over at the release) on two more waves: the lean's return is the balance's
   work, and the deck's water that caught it was not physical.
2. **A faster board reaching its fall sooner, 7 rides** (tall and Snap on Big: `big:s1:w6:none:left` 4.52 against 4.78,
   `big:s1:w9:snap:right` 3.07 against 3.65, `big:s3:w6:none:right` 2.45 against 2.82, `big:s3:w7:snap:right` 3.32 against
   4.35; tall turns on Medium: `med:s2:w11:none:left`, `:right` 3.32 and 3.25 against 3.75 and 4.02, `med:s3:w6:none:right`
   3.25 against 4.77). The legs take no water in these stances; the board is faster by 0.3–1.9 m/s at tS 2–3 (the drier deck),
   turns up to 5.6° less by tS 2.0 on Medium's tall turns, and goes over sooner further along the wave.
3. **The test wave standing and caught, 4 rides** (`tw-ride:compress:straight`, `tw-ride:hisway` 2.02 against 2.57,
   `tw-ride:none:straight` 2.18 against 2.57, `tw-catch:compress:right` 3.62 against 4.28). Every `tw-ride` ride falls in
   both builds; with `dry` the board accelerates faster down the face (9.4–9.8 against 8.4–8.6 m/s at tS 2.0) and reaches its
   fall sooner.
4. **The lowest reserve 0.10 lower, 4 rides:** `big:s1:w5:compress:right` (both fall by balance, 2.17 against 2.23 s; the
   minimum is the fall's own frame), `big:s2:w12:crouch:right` and `big:s2:w16:crouch:right` (both wave falls in both
   builds, the second 0.7 s later with `dry`), and `big:s3:w6:compress:right` (lasts in both; with `dry` the board snaps round
   at 160°/s at 2.55 s, as on the bench's `s3:w6:crouch:right`, §3.1).

So 11 of the 22 are the faster board reaching its fall sooner (groups 2 and 3), 7 are the dry deck's roll at the 1 s turn's
release (group 1), and the four reserve lines are falls in both builds or one ride at the edge. (The bench's `dry` rides on
B1 fall at the same times as the report's: 2.62–2.88 s on these five; the probe is the report's ride code.)

## 6. The controls

| control | result |
| --- | --- |
| C1. The switch off is braced: the braced variants against 3.8h's `bl` (B2) and `b1` (B1), f, o, w and b rows in order on every field the reference prints (`tools/samerows.py`, `KINDS=f,o,w,b`) | **138,578 of 138,578** (B2) and **141,556 of 141,556** (B1), seeds 1–3 (`out/samerows-b2.out`, `-b1.out`); the labels **162 of 162** identical in every field on each (`out/samelabels-*.out`). So the variants, the two benches on one sea, and the switch off leave every frame as 3.8h's single-variant runs had it |
| C2. `on` is today's `on` | the unit test's digests, recorded at `e7e31df7` before any line of this round's code (the switch off and `on`; the tuck's and Compress's 1 s turn and straight ride on flat water; every frame of the board and the rider): **8 of 8** reproduce (`deckHollow.test.ts`) |
| C3. M8's braced against 3.8f's braced (G1, Medium, his way) | **2,886 of 2,886** of 3.8f's f rows (cut at 5 s) equal on every field; labels by 5 s **13 of 13** (`out/samemed.out`) |
| C4. The twins | identical across the three arms in all nine files (`out/twins.out`) |
| C5. `tsc -b`; the probe alone with the repo's options | clean (10:15); the probe with the node and WebGPU types, clean |
| C5. The gain lock and the touched suites, `vitest run` by path | `deckHollow` 11/11, the gain lock 5/5, `PhysicalMode` 127/127, `BoardBody` 21/21, `RideSession` 28/28, `hullForces` 16/16, `duckDive` 13 + 4 expected fails, `lowerStance` 4/4, `bodyWater` 3/3 (10:21–10:22, `out/vitest-1.out`) |
| C6. The switch-off reports against the branch's baseline (the braced one, `d5331fba`, after the merge): `--mode full --jobs 2`, the default build (`&cueLater=on&plantFloor=6&legTwist=braced`), this branch's bundles | the report's "Exit 0", **0 regressions, 0 improvements**; **227 of 227 ride lines identical in every field to `baseline-full.json`**, and its test-wave rides **26 of 26 identical to `baseline-quick.json`** (`tools/lines.py`, `out/lines-full-off.out`); the raw ride files 33 of 33, **67,344 of 67,344 rows** (f, tw, stand, summary) identical in order to 3.8a's braced full report (`tools/sameraw.py`, `out/sameraw-off.out`); 12:43–13:52 UTC, 68.5 min (`out/report-full-off.md`, `out/after-dry.log`). The quick report's 26 rides ran inside this full run, not as a separate quick run right after the src change (the machine was full then) |
| C7. The Canyon byte check (`scripts/m1-cpu-bench.ts`, prelude `?canyonWaves=true`, `--spot canyon --steps 3600`, a fresh state, this branch's bundle) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: **at the reference** (12:38–12:43 UTC, `out/byte-check.out`) |
| Every arm's build | every `built` row printed the asked switches as built (`deckHollow` absent, `on`, `dry`); the report's labelling accepted each folder's printed build |

## 7. Prior attempts, and what is new here

- **The compress-drag what-if** (2026-11-10, `docs/research/compress-drag-2026-11-10`, scratch only): the legs and the deck
  kept dry whenever the board planes lifted the speed a flat-water Compress arc keeps at 90° from 0.59 to 0.72; every arc
  still fell.
- **`?deckHollow=on`** (deck-hollow, 2026-11-10): the advisor's rule with the rails only: 0.59 → 0.66, every arc still fell,
  and on the Canyon-matched wave no clear change in the pair counts. Its own caveat, "the tail late in the turn" (the rear
  stations with both rails under go wet again), is this round's case. No record shows it served for his ride.
- **3.8h's D-dry** (a diagnostic knob, `bodyWater` 0, never served): the whole standing body dry everywhere. The board kept
  +0.49 m/s at REL + 0.5 on the slow-end rides; all 13 slow-end falls stayed.
- **The consult of 2026-11-14** (the vertical-load ledger) named the board's buoyancy over a ventilated deck (up to about
  0.35 W of support a real board does not have); not built then, not built here.
- **3.8i** (running beside this round) has `?deckHollow=on` as one of its ways out of a long turn; it does not build the
  tail's path.
- **New here:** the tail's air path, so the slow, nose-high, nearly level board is vented; the legs' wet share and the
  deck's share in the hollow measured on the benches; `on` and `dry` on the same water as braced; the speed split between
  the deck and the legs (about half each); the tail's depth as the board slows, which puts the bar near 4.5 m/s rather than
  the advisor's 2.5; and the dry deck's own effect on the roll at the release (the edge falls on two waves).

## 8. For Vicente

- I built the board's dry hollow with an air path at the tail, as a test switch: `?deckHollow=dry`.
- While the board planes, the surfer's legs now stay dry. After a long turn, the water on the low legs goes from about
  220 N to almost nothing.
- The board keeps more speed: about 0.8 m/s more half a second after a long turn, and about 0.2–0.5 m/s after other turns.
  On Medium, your way, it keeps about 0.7–1.2 m/s more near the end of the ride.
- The turn is the same: the same heading, within about a degree.
- The falls barely change. At the slow end he still falls, a little later. Below about 4 m/s the board's tail sits deep,
  the air path closes and the legs get wet again. That water is real.
- Over the whole stability report: 88 balance falls against 92 now; 2 rides that lasted now fall, 9 that fell now last.
- One kind of fall gets worse: on two waves, a fast short turn rolls too far when you let go, because the dry deck no
  longer holds the roll. Two tuck rides that lasted now fall, and five other rides fall sooner. A real board's deck is dry
  there too, so this is the balance's work, not the water's.
- On some rides the faster board simply reaches its fall sooner.
- Nothing changed in the game you ride. To try it, add `&deckHollow=dry` to your address. Your ride decides if it becomes
  normal.

## 9. Predictions against results

| # | predicted | result | |
| --- | --- | --- | --- |
| P1 | REL → +0.5 on braced's S rides: `dry` under a quarter of braced's legs' water, tuck (~215 N) and Compress (~38 N); `on` between; both legs dry on ≥ 90 % of `dry`'s planing frames in every stance | tuck −218 → −0.5 N; Compress legs −29 → 0 N (`Frw` −39 → −10, the hand); `on` −95 and −21; both dry on planing frames 0.95–1.00 in every stance on B2, B1 and M8 | held |
| P2 | the path open on ≥ 80 % of frames at vS ≥ 5 m/s, ≤ 30 % below 3.5 | 0.85–0.99 at ≥ 5; below 3.5: B2 0.39, B1 0.41, M8 0.16 | the first held; the second **refuted** on Big (the tail is less deep on the wave than on my flat-water exploration) |
| P3 | S rides' vS at REL + 0.5: `dry` +0.3 to +0.7 m/s; `on` less | `dry` **+0.82** (mean +1.19); `on` +0.52 | **refuted** (more: the drier deck adds about as much as the legs, and the board reaches the release faster) |
| P4 | ≥ 75 % of braced's slow-end falls still fall; deep after-release balance falls ± 3, tall ± 2 | 12 of 13 (92 %); deep 21 → 19; tall 11 → 10 | held |
| P5 | H within ±1° (deep, paired), the run-on within ±2° | B2 −0.15°, B1 +0.13°; run-on +1.39° and +0.38° | held |
| P6 | rule 9 on B1: Compress 9 ± 2; line 2 a toss; line 3 not met; line 4 uncertain | 8; +0.09°; line 3 not met (two tuck rides of one wave, on the bench and in the full report); line 4 met (88 balance falls against 92, no group worse) | held |
| P7 | M8: the slow-end roll-overs stay; his-way balance falls by 8 s within ± 1; Compress's legs take little water | all stay; 6 → 7; the legs about 0 while planing, −22 to −31 N below 4 m/s | held |
| P8 | the deck's dry share REL → +0.5 on S: `dry` ≥ 0.6, `on` ≤ 0.3 | `dry` 0.74; `on` **0.57** | `dry` held; `on` **refuted** (just after the release the board is still rolled, one rail out, so `on` vents) |

**The prediction that failed most:** the speed. I expected D-dry's +0.5 m/s from the dry legs; the drier deck gives about
as much again, through the turn as well as after it.

## 10. The edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

1. **Step 3, "The water on the hull"** (`BoardBody.substep()`): add, as a switch: "With `?deckHollow=dry` (3.8j, a test
   switch, off by default), the dry hollow behind a planing board also opens from the tail while the board planes (the
   tail's Froude number at least 2.5), so the deck and the standing legs over it stay dry; it shuts as the board slows below
   about 4.5 m/s." Name `BoardBody.placeHollow`, `tailDepth` and `deckHollow.ts` (`TRANSOM`).
2. **The 3.8h item** ("The water on the low body is mostly not real … A fix exists … it is your call"): add "3.8j built it as
   a test switch (`?deckHollow=dry`): the legs stay dry while the board planes (about 220 N to nothing in the tuck after a
   long turn), the board keeps about 0.8 m/s more, the turn is the same, and the falls barely move (88 balance falls against
   92 in the stability report); on two waves a fast short turn now rolls too far at the release, because the dry deck no
   longer holds the roll."
3. **"What is open"**, the 3.8i line's "Also yours: whether the standing legs should stay dry over the board's hollow":
   replace with "Yours: whether `?deckHollow=dry` becomes normal (3.8j: dry legs while planing, more speed, the same turn,
   about the same falls; two tuck rides of one wave lost at the edge)."
4. Numbers measured again: braced's tuck −218 N and Compress −29 N on the legs (−39 N on the whole body) reproduce 3.8h's
   −215 N and −38 N; nothing on the page changes.

## 11. What is his to decide

1. **His ride** (rule 3): `?deckHollow=dry` on his address with the braced legs,
   `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry`.
2. **Whether `dry` becomes the default** (rule 12: "his ride decides the default"). It is a default-path physics change, and
   online rooms pin it off (`main.ts`), so online parity would need the pin lifted at the same time.
3. Unchanged by this round and still open: the board's own buoyancy over a dry deck (the consult of 2026-11-14), the
   board's nose-high trim (advisor-drag §2: a measurement first), and the lean's return after a long turn (3.8h; 3.8i).

## 12. What is not done

- **The quick report did not run on its own right after the src change** (10:21): the machine was full, and its 26
  test-wave rides ran inside the switch-off full report (C6) and inside the `dry` full report instead.
- **C2's in-game run** (the base bundle's `on` against the `on` variant on one seed) was not run: the unit test's digests
  cover it, as the brief allows, and the machine was full.
- **No reviewer has looked at the rule as built.** The coordinator asked Codex whether the tail's path or the sides of a
  nearly level board should vent it (`consult-codex-2026-11-18.md`, 3.8j's entry); no answer was in the log when this was
  written.
- **The legs' wet share is rebuilt at the step's end** with `waterForces`' own geometry; the forces (`Fleg`, `Fbod`) are the
  step's mean from the rider's own impulses. They agree in sign and pattern; they are not the same instant.
- **The seal clock** still closes a shallow deck sooner: it decides 12 % of the wet leg-frames after a long turn's release
  and 29 % below 4 m/s. It is the advisor's rule, kept as asked.
- **The bar is a step, not a ramp** (§3.4): the rear deck floods in one frame when V/√(g·d_T) crosses 2.5, and the path
  flickers near it. A ramp over the transitional range (Maki's regimes, as Haase et al. 2016 review them) would need its own
  sourced constant: a question for the water advisor, and his ride will tell whether the step is felt.

## 13. Where everything is

- **This folder** (`docs/research/stability/dry-legs/`): `BRIEF.md`; `REGISTRATION.md`; this README; `dry-probe.ts` (the
  probe); `explore/flat.ts` (the flat-water exploration); `tools/` (`queue.py`, `read-all.sh`, `early.sh`,
  `report-when-free.sh`, `after-dry.sh`; `arms.py` the arms on a bench, `why.py` where a leg stays wet, `budgets.py` the
  speed budget per arm, `trace.py` one ride side by side, `step.py` the bar's step, `lines.py` rule 9's lines 3 and 4 and the
  regression lines on a full report,
  `regs.py` each regression line with its rows, `fullpair.py` the report's turn and speed paired, `sameraw.py` raw ride
  files against a reference, `samemed.py`, `twins.py`, `peek.py`; 3.8h's `rows.py`, `budget.py`, `split.py`, `samerows.py`,
  `samelabels.py`, copied
  with the cache moved); `out/` (every reader's output).
- **The code:** `src/physics/deckHollow.ts` (`TRANSOM`, `transomDry`), `src/physics/BoardBody.ts` (`placeHollow`,
  `tailDepth`, `bottomDepth`, `hollowTailDepth`, `hollowTailOpen`), the switch in `src/game/PhysicalMode.ts`
  (`deckHollowSwitch`), the types in `RideSession.ts` and `SurfZoneSimulation.ts`; the tests in
  `src/physics/deckHollow.test.ts` and `src/game/PhysicalMode.test.ts`.
- **The raw rows** (`<scratch>/38j/`, `<scratch>` =
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`):
  `runs/b2/<arm>/`, `runs/b1/<arm>/`, `runs/m8/<arm>/` (`big_s{1,2,3}.jsonl` or `med_s{1,2,3}.jsonl`, `rides.jsonl`,
  `report.md`); `full-dry/` and `full-off/` (the full reports, `dry` and the switch off); `byte/` (the byte check);
  `bin/` (`dry-probe.mjs`, `stability-report.mjs`); `rep/` (the report's bundles from this branch); `logs/`,
  `queue-main.log`, `after-dry.log`, `out/`.
- **Recompute:** `zsh tools/read-all.sh`; `REL=3.0 python3 -I tools/budgets.py <scratch>/38j/runs/b2`;
  `STEP=6 FROM=0.9 TO=2.8 python3 -I tools/trace.py <scratch>/38j/runs/b1 big:s3:w13:crouch:left`.

## 14. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-02, 13:53–13:56 UTC. Every number here is from my own readers
(`review/`) on the builder's raw rows (`<scratch>/38j/`). Canyon Big seeds 1–3 and Medium his way, his address with the
braced legs; `b1` the 1 s turn (release at tS 2.0), `b2` the 2 s turn (tS 3.0); vS the `o` row's speed through the water;
headings and the body's water along the level track in the world frame.*

### 14.1 What I reproduced

- **The controls:** `b2`'s braced = 3.8h's `bl`, 103,965 of 103,965 f, o and w rows on the reference's fields; `b1`'s braced
  = 3.8h's `b1`, 106,189 of 106,189; the labels 162 of 162 on each. The switch-off full report against the braced baseline:
  227 of 227 ride lines identical, its test-wave rides 26 of 26. `tsc -b` clean; vitest by path (`deckHollow`, the gain lock,
  `bodyWater`) 19 of 19.
- **The code:** `dry` only adds `tail` to the vent test in `placeHollow`; with `on` the tail term is false, and with the
  switch off `placeHollow` does not run. The ventilation rule is the advisor's sourced inference (rule 2).
- **The 1 s turn** (`r38j.py`): balance falls tall/Compress/Crouch, braced 13/9/6, `on` 11/8/8, `dry` 10/8/8. Compress H by tS
  2.5 against braced +0.09° (23 pairs; 12 up, 11 down). No Compress turn that lasts with braced is lost.
- **The 2 s turn**, braced's 13 slow-end rides, from the release to half a second after it (pooled, without the last 0.25 s
  before a fall):
  - the water on the body along the track: braced Compress −37.8 N, tuck −215.0 N; `on` −37.2 and −91.0; `dry` −9.5 (the
    reaching hand) and −0.5;
  - the slow-end rides that still fall by balance: 13, 13 and 12;
  - balance falls after the release, deep and tall: 21 and 11, 21 and 12, 19 and 10;
  - deep H by tS 3.0 against braced: −0.15° (31 pairs).
- **The speed** (`r38j2.py`), `dry` against braced: on the slow-end rides at REL + 0.5, median +0.82 m/s (mean +1.19; 11
  pairs); on every turn +0.51 (mean +1.10; 32 pairs); at REL + 1.5 +0.88 (mean +1.45; 15 pairs). vW agrees. `on`: +0.52,
  +0.22 and +0.31.
- **Medium his way, held to 8 s** (`m8_j.out`): balance falls 6 → 7; vS at tS 4 +0.67 m/s and at tS 5 +1.25 (medians).
- **The full report** (`rule9_braced.py`): `dry` Big 49, Medium 16, test wave 10 and 13, against braced's 52, 16, 11 and 13,
  so line 4 is met. Line 3: two of braced's lasting rides fall, `big:s3:w13:crouch:left` and `:right`.

### 14.2 Readings

1. **The speed figures in the hand-back are medians.** The means are larger (+1.19, +1.10, +1.45 m/s), because a few rides
   keep much more speed.
2. **The rides lost or falling sooner on two waves** (s3 w13 and s2 w10) come from the hollow itself: `on` does the same.
   The builder reads that the deck's water that used to catch the roll "was not physical". That rests on the hollow's rule
   at about 50° of roll (the 2026-11-10 consult). I accept it as the hollow's consequence, but it is a reading of a model,
   not a measurement of a real board.
3. **At the slow end the legs get wet again.** Below about 4–4.5 m/s the tail sinks to 0.12–0.25 m and the air path shuts.
   So `dry` keeps the legs dry while the board planes, as rule 12 asks. It does not reach the slow end of rule 5.

### 14.3 Verdict

- **It does what rule 12 asks:** dry legs while the board planes, and the same turn. The board keeps about 0.5–0.8 m/s more
  (medians), most after a long turn.
- **The falls are about the same.** The full report has 88 balance falls against braced's 92. The slow-end falls stay.
- **Rule 9 against braced:** lines 1, 2 and 4 are met. Line 3 is missed by two Crouch rides on one wave. Rule 5 lets Crouch
  fall "if the turn is too sharp", but the line is the line: it does not pass. Nothing is served without his word.

### 14.4 His to decide

- **A feel ride** of `&deckHollow=dry` on his address with the braced legs. I can serve it when he wants to ride.
- **Whether it becomes normal** (rule 12: his ride decides). Online rooms pin it off, so online parity would need the pin
  lifted at the same time.
