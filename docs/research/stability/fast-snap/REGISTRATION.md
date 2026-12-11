# 3.9r registration: the fast snap, phase 1 (today's Snap measured and taken apart)

*The builder (Claude Fable 5.2, xhigh), surfer track, 2026-12-11. Branch `claude/fast-snap` from `de4d8baa` (the brief, on
`claude/held-line` `31718979`). Written 17:18 UTC, before any registered row. Phase 1 only: probes, no `src` change, no
arm built. The smoke runs made before this file are disclosed in §9. `<scratch>` is the round's scratch folder; nothing
here names a local path.*

## 1. What is registered

- **Four drives** (§2): D1 flat water, D2 the face from C2b's held start, D3 from a real catch, D4 the stability
  report's Snap rides read from 3.9q's saved rows.
- **Two arms** (§3): A0, his address; A1, A0 with `&reverseDip=sink-pace-compress`.
- **The what-ifs on flat water** (§2.1, set `x`): probe-only writes, diagnostics and not designs.
- **The tap, the measures and the yaw ledger about the composite centre** (§4).
- **The lines** as phase 1 reads them (§5), **the controls** (§6), **the predictions** (§7), **the prior attempts** (§8).
- Anything further is a dated amendment, committed before its rows.

## 2. The drives

His address everywhere: `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on` plus
`&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb` (as `held-line/REGISTRATION.md` §2.1).

**His way around Snap** (an assumption, stated here because the pad's Snap and Compress share a finger; `Controls.ts`
:182–196 says "hold Compress, press Snap on top, let Compress go"): Compress is held before the press; Snap goes to 1 on
the press; Compress is let go 0.1 s after it; on the release Snap goes to 0 and Compress is pressed again 0.2 s later. D1
also rides "Compress held throughout" as a side mode, so the hand-over's share can be read.

### 2.1 D1: flat still water (`snap-probe.ts`, `MODE=flat`)

- The rider standing on `PlaneWater`, placed straight (heading +z) at V; Compress from 0.2 s; his trim rule.
- **Set `d1`**: Snap and the stick pressed together at 0.6 s; V 8, 10 and 12 m/s placed, which the smoke (§9) showed is
  7.1, 9.4 and 11.3 m/s through the water at the press (the board slows on flat water; a rider placed above 12.5 m/s fell
  before any press). Each side (L, R); held 0.6 s and 1.0 s, then both let go; 2.5 s more or a fall. Per (V, side, hold):
  - `his`, stick 1, 0.8 and 0.5 (§2's hand-over);
  - `held`, stick 1 (Compress held throughout);
  - `carve`, stick 1 and 0.5 (no Snap: Compress and the stick alone, the reference turn).
  72 cells per arm.
- **Set `d1` again with the press at 1.0 s** (`D1b`, V 9, 11, 12 placed: 6.8, 9.0 and 9.8 m/s at the press in the smoke):
  the same cells from a more settled start. Descriptive; the bins come from the speed at the press.
- **Set `x`, the what-ifs** (press at 0.6 s, `his`, stick 1), A0 only. Each writes into the rider from the probe, inside
  its window only (`snap-probe.ts`'s header gives each line):
  - `couple25|50|100|200`: a constant yaw couple on the board, into the turn, added inside the board's own solve (the
    right-hand side of the solve, never `applyImpulse`), from the press + 0.3 s for 0.5 s; hold 1.0 s; side L at each V and
    R too at 10;
  - `pace2` (holds 0.6 and 1.0) and `pace8` (hold 0.6): the lean asked's pace times 2 or 8 while Snap is held; both sides;
  - `tail10`: the feet's pressure target 0.10 m further back while Snap is held; hold 0.6; both sides;
  - `notwist`: the twist asked held at 0; hold 0.6; both sides.
- Bins: the speed through the water on the last row before the press: 6–8, 8–10, 10–12 m/s.

### 2.2 D2: the face (`snap-face.ts`, `--snap 1`)

- The Canyon, Big, `vb`, 6 peak periods (the smoke's: eight crests with bots on seed 1, about 7 minutes a run), seeds 1–5,
  on today's water and on `&flowW=kinematic`.
- At each crest's held start (C2b's, unchanged: the first curl onset near the take-off, the face two columns ahead) the
  probe places, each standing with Compress from the first step and trim 0 (as C2b):
  - `sline`: C2b's S-line as it is, to 8 s (the reference turn back down);
  - `slinesnap`: the same with each turn back down as a snap (§2.4's rule), to 8 s;
  - `top` ×3: on the fall line through the held start where the face's share is nearest 0.3, heading ψ 100° from the fall
    line (past 90: up the face), at 8, 9.5 and 11 m/s over the water's own speed; C1's controller holds ψ 100° for 0.25 s;
    then the snap with the stick full down the face. The smoke put the press at a share of 0.50–0.53 and 7.0–10.7 m/s
    through the water;
  - `cut` ×3: C2b's held line (ψ 50°) at 6.5, 8 and 9.5 m/s over the water's own speed; held 0.5 s; then the snap with the
    stick full down the face, which turns the board back toward the curl. The smoke's press, at 8–11 placed, was at
    9.2–12.4 m/s, so the placed speeds are lowered to land in 8–11.
  `top` and `cut` ride 2.5 s past the release with the stick at 0.
- Bins: the speed at the press, and the share and ψ at the press.

### 2.3 D3: from a real catch (`snap-probe.ts`, organic mode)

- 3.9q's bench exactly (`held-line/REGISTRATION.md` §2: the Canyon, Big, `vb`, 12 peak periods, today's water, the real
  catch, hold 8 s), seeds 1–5, A0 and A1 in one process per seed so both ride the same waves.
- Scripts: `hisway:sline` (3.9q's drive unchanged: the control of §6 and the reference turn) and `hisway:slinesnap`, the
  same drive with each turn back down replaced by the snap (§2.4).
- The press falls where the S-line turns back: a share above 0.6, or 1.2 s after the up turn began. 3.9q's own rows (its
  `sl/A0` files, read for this registration) show that on these rides the turn back comes by the 1.2 s clock, at a share
  of 0.00–0.40: 17 turns back on 11 of 26 rides over seeds 1–5. A ride's first turn back came at 8.3–10.3 m/s with ψ
  between 12° and 70° on 7 of the 11 (the other four at −166°, −150°, −26° and 154°); its later ones at 1.7–6.4 m/s. D3's
  snap is therefore a snap at the wave's foot from an angled line, not one off the top. D2's `top` is the round's only
  start that heads up the face.

### 2.4 The snap rule on D2 and D3

On the step the turn back starts: Snap 1 and the stick full down the face (−`dir`). Both are held until the board's level
heading has turned 90° the stick's way since the press, or 1.0 s. Then both are let go. Compress follows §2.

### 2.5 D4: the stability report's Snap rides

Read from 3.9q phase 22's saved full report with the option off (its `snap:*` scripts: Snap held from 0.2 s after the
stand to the end, the stick ±1 from 1.0 s for 1.0 s). Nothing is rerun. The report rides its own build
(`&cueLater=on&plantFloor=6&legTwist=braced`, the baseline's), which is not his full address: these rows are the
report's reference and are not pooled with A0's. The heading is the integral of the `f` rows' yaw
rate from the stick's start; the measures are the heading at +0.5 and +1.0 s, the times to 45° and 90°, the peak rate and
the fall. The fins, the body and the ledger are not in those rows.

## 3. The arms

- **A0**: his address. **A1**: A0 + `&reverseDip=sink-pace-compress`.
- D1 and D3 ride both arms in full. On D2 A1 rides seed 1 on each water; if every snap bot's rows equal A0's byte for byte
  through its snap (`top`, `cut`: the whole ride; `slinesnap`: to its first release), A1's pace on D2 is A0's by identity
  and no further A1 seed is run. Otherwise A1 rides seeds 2–5 by amendment.

## 4. The tap, the measures and the ledger

- **The tap** (`snap-tap.ts`, read only: its header lists every key). One `sn` row per step. It switches on the board's
  booking-only yaw ledger and recomputes each fin's attack and force from the game's own `finForce` at the same state.
- **Per snap** (`tools/snapread.py`; every time from the press, `turned` the heading turned the stick's way):
  - the heading: time to 15°, 45°, 75° and 90°; the middle 60° (15° to 75°); `turned` at +0.25, +0.5, +1.0 and +1.5 s and at
    the release; the peak yaw rate (a 0.1 s window) and when; the furthest wrong-way swing in the first 0.5 s;
  - the path and the slip: the course through the water turned at +0.5 and +1.0 s; the centre's slip (heading less
    course), its extremes; each fin's peak attack and its seconds past `FIN_STALL` (18°);
  - the body: the lean and the lean asked at +0.25, +0.5 and +1.0 s and the lean's peak; when the lean first passes zero
    toward the turn; the rail; the twist asked, held at +0.5 s and at its peak, its mean reaction on the board about the
    world's up while Snap is held, the share of the hold with the twist's command at its 100 N m bound; the pressure's
    centre along the board before and its furthest back; the front foot's least share; the legs' load, most and least;
    the depth held;
  - the speed through the water before the press and at +0.5, +1 and +2 s; the speed lost per 90° turned, to the swing's
    end;
  - the end: the balance reserve's low; on at the window's end, or the fall's time from the press and its cause;
  - after the release: the swing back (the furthest turn less the least heading after it); the swing's end (the first
    time after the peak rate that the rate is under 20°/s) and from it the time until every fin is back under 18°.
- **The yaw ledger about the composite centre.** The board books each water part's mean yaw moment about its own centre
  of mass (`BoardBody.yaw`, with `yawLedgerClosed`). The reader moves each part to the composite centre of mass (board
  and rider, level) with the part's own mean force: M_C = M_B + ((r_B − r_C) × F)·ŷ. Terms: the hull's pressure (with its
  side force, so its lever can be read; an ahead and behind split would need a `src` booking and is not made), the
  rails, each fin, buoyancy, the water's inertia (added mass), friction, the rest; the rider's whole reaction on the
  board about the composite centre, and of it the twist's reaction (the tap's own sum). What is left of the rider's
  reaction is the body carried with the board's turn (the lean and the lower body's yaw inertia). Windows from the press:
  0–0.1, 0.1–0.3, 0.3–0.6, 0.6–1.0, 1.0–1.5 s.
- **The path's ledger**: the side force the turn needs (m V times the course's turn rate) against the hull's and the
  fins' side forces, and the lean that side force stands for (g tan(lean) / V).
- **The limit is named by rows**: which link of pad → lean asked → lean → side force → path → heading falls furthest
  behind what a quarter turn in half a second needs, per bin.

## 5. The lines, as phase 1 reads them

Phase 1 builds nothing, so no line can pass or fail an arm. It reports where A0 and A1 stand on each of the brief's lines
(G1, G2, R1, R2, V1 and S1's fall counts), per drive and bin, as the reference phase 2 is held to.

## 6. The controls

1. **The tap is read only.** D1's A0 `d1` set is run once more with the tap off; every `f`, `o` and `w` row equals the
   tap-on run's byte for byte.
2. **A0 equals 3.9q's A0 on the shared drive.** D3's `hisway:sline` rows for A0 and A1 (`f` and `s`) equal 3.9q's
   `sl/A0` and `sl/A1` rows for the same seed, script and wave, byte for byte, wherever both files hold the ride.
3. **The snap rides equal the plain rides until the press.** On D2 and D3 each `slinesnap` ride's rows equal its
   `sline` twin's until the first press.
4. **The what-ifs are shut outside their windows.** Each what-if cell's rows equal the plain cell's until its window
   opens.
5. **The couple is the couple.** With `couple<M>` on, the closed ledger's unbooked remainder about the board's centre
   changes by M (within 2 N m) against the same cell's rows just before the window.
6. **A1 where no reversal is ridden.** A1's D1 rows equal A0's byte for byte (no stick reversal under Compress without
   Snap comes before the press).

## 7. Predictions

Each with my probability. D1's `his`, stick 1, side L, hold 0.6 cells were seen in the smoke (§9), so P1, P2, P4 and P9
are not blind on those cells; everything else is.

| # | Prediction | P |
| --- | --- | --- |
| P1 | D1, full stick, `his`: no cell reaches 90° within 1.0 s of the press, and the median heading turned at +0.5 s is 10° or less | 0.9 |
| P2 | D1, hold 0.6: the peak yaw rate comes after the release in 80 % of cells or more, and stays under 130°/s in 90 % or more | 0.7 |
| P3 | D1, hold 1.0: the median heading turned at +1.0 s is between 20° and 60°, and under 20 % of cells reach 90° by 1.2 s | 0.7 |
| P4 | D1, full stick, `his`: half or more of the rides fall before the window's end (2.5 s past the release) | 0.8 |
| P5 | D1: L and R mirror (heading at +1.0 s within 5°, the same end) in 80 % of pairs or more | 0.5 |
| P6 | D1: the snap and the carve at the same stick differ by 15° or less at +1.0 s in 60 % of pairs or more (above 7 m/s the lean asked is the same 50°; Snap adds the twist and the weight back) | 0.5 |
| P7 | D1: the heading at +1.0 s is ordered 0.5 < 0.8 < 1.0 stick in 70 % of (V, side, hold) or more | 0.6 |
| P8 | D1, `his`: no fin passes 18° while Snap is held in 80 % of cells or more (the tail does not break loose; the board follows its path) | 0.75 |
| P9 | **The limit.** D1: at +0.5 s the lean is 20° or more behind the lean asked (median) while the centre's slip stays within 10° through the hold. The board follows its path, and the path is paced by how fast the body leans | 0.8 |
| P10 | The twist's reaction turns the board the wrong way first: the heading's low in the first 0.5 s is −1° or lower in 80 % of full-stick snap cells and −0.5° or higher in 80 % of carve cells; `notwist` takes it away | 0.7 |
| P11 | `couple50` adds 20° or more of heading by the press + 0.8 s; `couple200` puts a fin past 18° and the rider falls within 1.0 s of the couple's start at 2 of 3 speeds or more | 0.6 each |
| P12 | `pace2` raises the lean at +0.5 s by 5° or less; `pace8` by 10° or less (the body's own lean-in, not the ask's pace, is the slow link); neither has fewer falls | 0.55 |
| P13 | `tail10` raises the heading at +0.5 s by 5° or less and has no fewer falls | 0.6 |
| P14 | D2 `top`: 70 % or more are over the crest (share ≥ 0.95) or off the board within 1.0 s of the press, before 90°; none rides a 90° turn in 0.8 s | 0.7 |
| P15 | D2 `cut` and `slinesnap`, D3: 80 % or more of the snaps do not reach 90° in 1.0 s; the median heading turned at +0.5 s is 25° or less | 0.75 |
| P16 | D2 and D3 fall counts: half or more of the snaps end in a fall within 2 s of the release | 0.6 |
| P17 | The body crosses late (the face-hold study's failure): on `slinesnap` snaps that reverse an up turn, the lean passes zero toward the new side 0.4 s or more after the press (median) | 0.6 |
| P18 | Kinematic water against today's on D2: the median heading turned at +0.5 s within 8° of each other, per bot kind | 0.6 |
| P19 | A1 equals A0 byte for byte on D1 and on D2's `top` and `cut` (control 6 and §3) | 0.85 |
| P20 | D4: the report's Snap rides with a full stick turn 45° or less in the stick's 1.0 s (median) | 0.6 |

**What would change the phase-2 plan.** If P9 holds and the couples (P11) show the board swings freely until the rider
falls, the limit is rider-side (the lean's build-up and what the balance does with a board that turns under it) and a
rider-side switch is worth building. If the couples show the board and the water refuse the swing (the fins hold and the
hull resists), or every what-if trades the pivot for falls, the brief's stop conditions hold and phase 1 hands back
options.

## 8. Prior attempts (the brief's §4 and the coordinator's addendum)

- **Snap-fan (2026-11-05, old rider):** "the limit is the rider's lean, not the board's ability to pivot"; the board
  stores no spin; a bare 40 N m couple gave 218°/s and threw the rider at 1.07 s. This round's `couple` what-ifs repeat
  that poke inside the solve on the new rider.
- **Snap-stance rounds 1–2:** hips behind the back foot stalled and spun the board (about 200°/s, 0.2 m/s, a +100°
  weathervane, a fall); hips over the back foot was kept. **Snap-carve** (`snapDepth=deep`): 5 of 12 fell against 2 of 12.
  **Snap-upturn** (`snapPivot=lean`): falls turning up. **Snap-legs** (`snapLegs=drive`), **snap-rail-change**
  (`snapCross=on`: the twist's reaction came in the first 1/60 s, the body took about 0.5 s to cross, 47 of 48 fell),
  **snap-body-yaw** (`bodyYaw=on`, never merged). None tried an unweighting; none gives a fin re-grip time.
- **The reverse-turn rounds (3.8x–3.9j):** the lean asked's pace sets a reversal (the ask crosses zero at 0.63 s);
  `reverseDip=sink-pace-compress` is A1; 3.9j's Snap reversal `snap:rev` turned the board back at 0.40 s median with a
  peak yaw of +4°/s the new way and 28 of 38 balance falls.
- **The face-hold study (2026-11-10), its "do not retry" list and addendum:** every turn back down the face failed the
  same way: the board came back round before the body had crossed (the board yawed down the face at up to 108°/s while
  the body got to +2°; the board lost 0.85 s after the reversal; 47 of 48 fell at 8–12 m/s, 32 of 32 on a milder climb). A
  snap off the top is that turn back down. Phase 1 reads whether today's body crosses in time (P17, the `cross` measure);
  phase 2 must not let the board out-turn the body.
- **Unweighting's failed relatives:** 3.8r's V3 (an upward unloading at a stick reversal swung the board about 7° the old
  way first and lost lasting rides); Vicente on a quick dip (3.8d): "it does increase but also makes it more unstable
  because of the quick stance change". Any unweighting proposed in phase 2 says what differs.
- **`projectionCatch()`** (`AttachedRider.ts` :1271) caps how fast the legs can rise (about 0.6 m/s by 3.9h's builder,
  unchecked here).
- **How Snap reaches the new rider** (read from the code, to be confirmed by rows): `twistStep()` returns early for the
  free body, so Snap's twist is only the balance's twist reference (`snapAim()`, up to 45°) and SNAP_TWIST_FREQUENCY does
  not pace it; `balanceStep()` moves the pressure target back by SNAP_PRESSURE through the pitch ankle; `prepareBank()`
  asks stick × 50° of lean under SNAP_RADIUS's cap, paced at LEAN_IN_RATE 1.4 rad/s; the legs hold Compress's depth; the
  stamp's lean back and SNAP_SHIFT_TIME do not act. The brief's §3.1 describes the old rotor on these points.

## 9. Smoke runs before this file (disclosed; none is a registered row)

All on A0, from uncommitted bundles of the probes as they were being written:

- **Flat water, five runs**, `his`, stick 1, side L, hold 0.6, one cell per speed: placed 8/10/12 with the press at 1.0 s;
  9.5/11.5/13.5 at 1.5 s; 9/11/12.5/13 at 1.0 s; 8/10/12/13 at 0.6 s with Compress from 0 s and from 0.2 s. They set the
  placed speeds and the press time of §2.1 (the speed at the press; riders placed at 12.5 m/s and above fell before the
  press). What they showed of the answer: the heading at the release was within 2.5° of its start after a swing of about
  2° the wrong way; the lean reached 11–19° of the 46° asked by the release; the turn came after the release (12–40° at
  +1.0 s); 10 of the 14 rides that were standing at the press fell before the window's end (3.1 s after the press).
- **The face, one run** (seed 1, today's water, 6 periods, `top` and `cut` both at 8/9.5/11): 40 bots on 5 crests. It set
  `top`'s share and settle time and `cut`'s placed speeds (§2.2). What it showed: `top` bots turned 3–17° in the 1.0 s
  of Snap and went over the crest (two fell before the release); `cut` bots turned 16–25° in the 1.0 s; every `top` and
  `cut` bot fell within 3 s of its placement; one crest's bots fell on their first steps (as C2b's placed starts
  sometimes do). Its rows were read while it was still running (40 bots then; it ended with 64 on 8 crests, about 7 minutes).
- The reader was run on the flat smoke rows to check its columns.

## Amendment A (17:26 UTC, before any `x2` row): the lean leading a swing, and the rider's own twist as its source

**What was seen first** (D1's and set `x`'s rows, read 17:21–17:25; the D2 and D3 jobs were still running and none of
their rows had been read):

- Today's snap on flat water turns the board 0.7° at +0.5 s and 13–14° at +1.0 s (full stick, medians of 6 cells); the
  lean is 10° of the 40° asked at +0.5 s.
- A yaw couple on the board swings it freely: 100 N m turned it 18–27° by the press + 0.5 s (0.2 s after the couple
  began) and reached 45° at +0.61–0.64 s at 7.0 and 9.4 m/s; 200 N m reached 90° at +0.56 s at those two speeds. Every
  couple of 50 N m or more ended in a fall 0.2–0.8 s after it began, the rider's lean thrown to the outside of the turn
  (−1° to −44° at +0.5 s).
- The lean's pace doubled raised the lean at +0.5 s from 9–10° to 17–21° with no more falls (so P12's first half fails);
  `tail10` moved nothing; `notwist` left the wrong-way swing where it was (so P10's last part fails: the swing is the
  lean-in's own counter-steer; the carve has it too).

**Two questions decide phase 2's plan against options**, both on flat water, A0, side L, hold 1.0, `his`, stick 1, at
each of the three speeds (set `x2`, `snap-probe.ts`'s header; bundle `snap-probe-a.mjs`, the registered bundles untouched):

1. **Does a lean that leads keep the rider on through a swing?** `pace8+couple<M>@0.4/0.3` (the lean asked's pace times 8
   from the press; the couple M from the press + 0.4 s for 0.3 s), M 50, 100 and 150, each beside `couple<M>@0.4/0.3`
   without the lead.
2. **Can the rider's own twist make the swing?** The twist is the one yaw source the body has in the model: the board
   takes the twist's torque and the upper body its reaction. `tw100@0.3/0.2` (the active torque written to its 100 N m
   bound into the turn for 0.2 s), `tw50@0.3/0.4`, and `pace8+tw100@0.4/0.2`.

**Predictions.**

| # | Prediction | P |
| --- | --- | --- |
| PA1 | The lead does not save the swing: with `pace8+couple100` the fall comes less than 0.3 s later than with `couple100` alone at 2 of 3 speeds or more (a lean of about 25° carries a turn of about 30°/s at 9 m/s; the couple swings the board at 150°/s or more) | 0.7 |
| PA2 | `pace8+couple50` rides on (no fall within 1.0 s of the couple's start) at 1 of 3 speeds or more | 0.4 |
| PA3 | `tw100@0.3/0.2` adds 15° or less of heading at the press + 0.5 s against the plain cell, at every speed; the twist's angle passes 45° inside the window | 0.6 |
| PA4 | No fin passes 18° in any `tw` cell before the press + 0.6 s | 0.6 |
| PA5 | The `tw` cells fall no sooner than the plain cell at 2 of 3 speeds or more | 0.5 |

**Control.** Control 4, extended: each `x2` cell's rows equal the plain `d1` cell's until its first window opens.

**A correction to control 5.** As registered it is ill-posed and fails as written: on the couple's first step the
ledger's unbooked remainder moved by 0.37–0.45 M, because the remainder also holds the rider's own reaction to the
board's quicker turn. The check that holds: the first step's change of yaw rate against the plain cell is proportional
to M to four figures (0.1862, 0.3723, 0.7446, 1.4887 rad/s for 25, 50, 100, 200 N m at 9.4 m/s), an inertia of
2.18–2.40 kg m² (the board, the water's share and the rider's rigid share of 1.21–1.26).

**Control 6, read.** A1's D1 rows equal A0's byte for byte on every `f`, `w`, `sn`, `ev` and `summary` row; the `o` rows
differ only by A1's own probe column (`rv`, all zeros: the option never fired).

## Amendment B (17:43 UTC, before any `x3` row): the shoulders' wind released through the hips

**What was seen first** (set `x2`, read 17:30–17:40; D2's first run on today's water and D3's first seed had also been
read by then):

- A lean that leads does not save a swing: with `pace8` ahead of `couple100` the fall comes 0.05–0.15 s later (PA1 holds).
- The twist's torque at its bound into the turn (`tw100@0.3/0.2`) adds 11–17° of heading at the press + 0.5 s, the trunk
  thrown 27–33° the other way; the board then swings back 32–46° as the balance returns the trunk to the 45° asked, and
  the rider falls sooner than in the plain cell at every speed.

**The question.** The brief's own example of a rider-side move is "the shoulders' wind released through the hips at the
drive". `tw100` was a poor copy of it: it began with the shoulders hardly wound (10° at +0.3 s), and the twist asked
pulled the trunk back straight after. Set `x3` (flat water, A0, side L, hold 1.0, `his`, stick 1, the three speeds;
bundle `snap-probe-b.mjs`) lets today's Snap wind the shoulders first, then releases them: `rel100@<from>/0.26` writes
the twist's torque at its 100 N m bound into the turn for 0.26 s (the time two bodies of 1.97 and about 2.3 kg m² take to
swing 90° against each other at that torque), and from the window's start holds the twist asked at the range's other
end (−45°), so the trunk is left behind the board and not pulled back. Cells: `rel100@0.7/0.26` (the shoulders wound for
0.7 s), `rel100@0.4/0.26`, and `pace2+rel100@0.7/0.26` (the lean leading).

**Predictions.**

| # | Prediction | P |
| --- | --- | --- |
| PB1 | `rel100@0.7/0.26` adds 25° or more of heading by 0.3 s after its start against the plain cell, at 2 of 3 speeds or more | 0.55 |
| PB2 | The rider falls within 1.0 s of the release's start at 2 of 3 speeds or more, in each of the three what-ifs | 0.7 |
| PB3 | No `x3` cell reaches 90° of heading within 1.0 s of the press | 0.85 |
| PB4 | Where the rider is still on 1.0 s after the release's start, the board has swung back by half its gain or more | 0.5 |

**Control.** Control 4, extended to `x3`.
