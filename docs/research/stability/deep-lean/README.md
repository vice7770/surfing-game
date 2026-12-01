# 3.8c: why does the deep stance lean less into the turn?

*Builder: Claude Opus 5.5, xhigh effort, 2026-12-01, about 16:45–19:40 UTC. Branch `claude/deep-lean`, from the brief
`fe5dacfe` (on `claude/agile-compress` `63f2979a`). Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (`9c32c45d`,
before any counterfactual; addendum 1 `32179667` after CF-A, before any fix ride; addendum 2 `34e756e7` after the fix's
bench, before any full report).*

**The answer, in five lines.**
- **The deep body leans as far, in angle; it is lower, so the same lean puts less weight over the inside rail.** The
  board answers the rider's roll moment (the load times the centre of mass's offset inside the felt vertical) the same
  in every stance, with a step near 55–60 N·m. Compress and the tuck lean as far as tall or further inside the felt
  vertical but move their weight 0.007–0.027 m less far in, so their moment is 6–20 N·m short, the board stays under
  the step, and the rail (11–14°) and the turn (13° by tS 2.5) follow. The "bank" deficit is the board's roll.
- **Standing tall also drops into the turn**, and the drop's catch loads its feet (70–110 N more) just as its weight is
  inside. A dip into the turn (Compress let go before the steer, pressed again 0.2 s into it) gives Compress tall's
  moment and rail through tS 2.0, +1.9° of turn and 7 balance falls instead of 9. The tuck cannot dip.
- **The ankle's spring is 2.07 m g L in Compress and 2.86 in the tuck** (1.32 tall), which no source supports. At tall's
  ratio and the balance not told (`?ankleLever=body`), every stance turns 6–8° more and falls more (15 / 11 / 15): a
  trade. With the balance told (`?ankleLever=on`, the leading fix), it holds the same angle with a smaller command: the
  steadiest Big turns measured (10 / 6 / 4 balance falls, tall / Compress / Crouch) and braced's turn, but more falls at
  the slow end of a ride (Medium his way 3 against 0).
- **No arm passes rule 9.** `on`: line 1 met (6), line 2 missed (−0.74°), line 3 missed (one whitewater fall at
  4.70 s), line 4 missed (Medium 17 / 14, three his-way rides at the slow end). `body`: lines 1, 3 and 4 missed.
- **No physics change closes the gap, because the balance holds the same angle whatever the body.** A deep body needs
  about 1.5× (Compress) and 2.1× (the tuck) tall's angle to put tall's moment on the board. That is what the balance
  asks (rule 10's ground), or the drop as a technique: both his and the coordinator's to choose.

## 1. The diagnosis (Q2): the lean's chain at depth, link by link

*Input: 3.8a's `fix-braced` rows (`?legTwist=braced`, reproduced by this branch's probe, §7) and 3.6z's switch-on rows
(today). Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, his address `&cueLater=on&plantFloor=6&flows=three`, the full
stick ±1 from tS 1.0 for 1.0 s; the 36 turns per stance. Frames 1/60 s, tS s after the stand. Every value is toward the
steer (+ the side the stick asks). Angles: the board's roll and the body's bank from the world's level about the
heading; the rail from the water's surface under the board; the lean inside the felt vertical e = atan(cPA / cH), in the
deck's frame, from `HumanBalance.capture`. The rider's roll moment M is the board's roll ledger's `rider` residual (N·m
about the board's long axis, the feet's push and the pair's inertia; + puts the inside rail down). For each ride the
median over a 0.25 s window, then the median over the rides attached through the window's end. Readers:
`tools/chain.py`, `tools/paired.py`, `tools/lever.py`, `tools/bounds.py`; outputs `out/chain-*.out`, `out/paired-*.out`,
`out/lever-*.out`, `out/bounds-*.out`.*

### 1.1 The chain standing tall, in Compress and in the tuck (braced)

| link | tS 1.25–1.5 tall / Compress / tuck | 1.5–1.75 | 1.75–2.0 | 2.0–2.25 |
| --- | --- | --- | --- | --- |
| 1. the aim's bank `rBank`, deg | 28.2 / 29.6 / 28.9 | 47.7 / 47.7 / 47.7 | 50.0 / 50.0 / 50.0 | 40.5 / 40.5 / 40.5 |
| 2. the ankle's rest `aRest`, deg (+ toward the turn) | −1.0 / 1.3 / 2.6 | 1.4 / 1.6 / 5.2 | −1.1 / 4.5 / 4.6 | 0.9 / 1.0 / 3.6 |
| 3. the body on the deck θ − φ, deg | 1.6 / 2.5 / 3.1 | 5.1 / 5.2 / 6.5 | 2.9 / 6.7 / 8.4 | 7.7 / 6.1 / 8.4 |
| 3. the lean inside the felt vertical e, deg | 2.5 / 3.3 / 3.8 | 6.2 / 6.4 / 7.4 | 5.1 / 7.9 / 8.9 | 7.0 / 7.5 / 10.1 |
| 3. … the same in metres, cPA | 0.037 / 0.031 / 0.026 | 0.081 / 0.061 / 0.053 | 0.056 / 0.074 / 0.060 | 0.080 / 0.070 / 0.070 |
| 3. the centre of mass's height cH, m | 0.84 / 0.54 / 0.40 | 0.74 / 0.54 / 0.39 | 0.67 / 0.53 / 0.39 | 0.59 / 0.53 / 0.39 |
| 4. the rider's roll moment M, N·m | 32.0 / 24.0 / 21.3 | 52.6 / 50.2 / 37.1 | 68.5 / 55.2 / 52.2 | 78.3 / 59.0 / 55.0 |
| 4. the body's bank, deg | 8.0 / 6.5 / 6.4 | 15.9 / 16.1 / 14.8 | 27.3 / 21.9 / 20.9 | 33.7 / 23.6 / 23.7 |
| 4. the board's rail, deg | 6.2 / 4.1 / 3.5 | 10.9 / 10.8 / 9.3 | 25.4 / 15.2 / 14.2 | 28.5 / 21.1 / 19.2 |
| 5. the board's yaw rate, deg/s | 15.6 / 9.6 / 5.1 | 7.9 / 20.8 / 15.2 | 55.3 / 22.6 / 19.6 | 22.8 / 27.1 / 32.5 |

*(Every cell is the median over both sides' rides, `out/chain-braced.out`. The e row is `out/lever-braced.out`'s, over every frame in the window.)*

### 1.2 Where the deep chain loses against tall: paired on the same wave and side

*Deep minus tall, per ride pair (the window median of each ride, then the median over pairs; pairs up through the
window's end), braced. `out/paired-braced.out`; today's rows give the same pattern (`out/paired-today.out`).*

| link | 1.25–1.5 Compress / tuck | 1.5–1.75 | 1.75–2.0 | 2.0–2.25 | 2.25–2.5 |
| --- | --- | --- | --- | --- | --- |
| the aim's bank | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| the ankle's rest, toward the turn, deg | +2.6 / +4.1 | −0.2 / +3.6 | +4.9 / +6.1 | +0.5 / +3.5 | +3.5 / +5.3 |
| the lean inside the felt vertical e, deg | +0.6 / +1.3 | −0.4 / +1.0 | +3.1 / +3.9 | −0.5 / +2.4 | +2.6 / +4.2 |
| … in metres, cPA | −0.007 / −0.012 | −0.024 / −0.027 | +0.015 / +0.001 | −0.013 / −0.009 | +0.017 / +0.011 |
| the load through the feet, N | −9 / +6 | +52 / +30 | −99 / −111 | −34 / −75 | −84 / −68 |
| the rider's roll moment M, N·m | −9.8 / −9.9 | −6.4 / −14.7 | −11.1 / −11.9 | −15.5 / −19.9 | −7.3 / −14.8 |
| the rail, deg | −2.1 / −2.9 | −0.5 / −2.6 | −11.3 / −12.8 | −4.6 / −6.6 | −13.3 / −14.5 |
| the heading since tS 1.0, deg | +1.6 / +2.0 | −0.3 / +0.9 | −2.2 / −3.9 | −6.6 / −8.3 | −8.3 / −11.5 |
| pairs | 26 / 28 | 26 / 26 | 26 / 26 | 22 / 22 | 22 / 22 |

- **The aim is the same; the commands differ.** The deep balance sets the ankle's rest 2.6–6.1° further toward the
  turn. With the body at a given angle on its deck, a rest further toward the turn means less ankle torque, so the soles'
  pressure sits further toward the outside rail: this is the coordinator's "the ankle command pushes further outward".
- **The body's lean.** Inside the felt vertical the deep body leans the same angle or more (up to +4°), but its centre of
  mass moves fewer metres until tS 1.75 (−0.007 to −0.027 m).
- **The moment and the rail.** The rider's moment on the board is 6–20 N·m short from tS 1.25 on, and the rail 11–14°
  short from tS 1.75. The heading's gap opens from tS 1.75 and is 8–12° by the end of the window.
- **Tall's load.** From tS 1.75 tall's feet carry 70–110 N more than the deep stances' on the same wave: its knee drop
  (0.27 m by tS 2.0) is caught, and its faster turn adds its own pull.

### 1.3 The board answers the same moment with the same rail in every stance

*Every attached standing frame of tS 1.0–2.5 at 8.5–10.5 m/s through the water; the rail (deg, median, frames in
brackets) for the rider's roll moment M binned. `out/lever-braced.out`, `out/lever-today.out`.*

| M, N·m | braced: tall / Compress / tuck | today: tall / Compress / tuck |
| --- | --- | --- |
| 20–40 | 8.1 / 3.7 / 6.1 (125 / 206 / 300) | 10.7 / 5.4 / 6.3 |
| 40–60 | 8.4 / 14.5 / 11.5 (247 / 384 / 327) | 8.2 / 14.2 / 14.6 |
| 60–80 | 24.5 / 21.2 / 23.8 (362 / 186 / 136) | 25.4 / 20.0 / 22.0 |
| 80–100 | 24.7 / 30.0 / 30.7 (129 / 29 / 23) | 31.8 / 27.0 / 32.6 |

- **No stance is consistently lower for the same moment.** Between 40–60 N·m the deep boards carry more rail than
  tall's; between 60–80, within 3°. So the hull, the water and the weight's place fore and aft (Compress's centre of
  mass is 0.025 m further toward the nose than tall's, median over the steer) are not where the deep rail goes.
- **The board answers in a step.** Below about 55–60 N·m the rail stays near 8–15°; past it the board goes over onto its
  rail (21–31°). A 10–20 N·m shortfall in the rider's moment is the difference between the two.
- **The moment is the load times the centre of mass's offset inside the felt vertical:** the regression of M on
  lL × cPA has slope 0.72–0.88 and r 0.77–0.85 in every stance (braced and today), as the contact's own geometry says
  (`project` puts the contact force on the line through the centre of mass).

### 1.4 No bound binds, and the toe side is the heel side

*tS 1.0–2.5, every attached standing frame of the 36 turns. `out/bounds-braced.out`, `out/bounds-today.out`,
`out/side-braced.out`, `out/side-today.out`.*

| braced | tall | Compress | tuck |
| --- | --- | --- | --- |
| the ankle's rest at its range or the rail's bite | 8.5 % | 6.3 % | 7.7 % |
| the wanted centre of pressure past the support | 5.5 % | 2.9 % | 5.8 % |
| the ankle torque / the soles' moment (load × 0.13 m), median and 90th percentile | 0.40, 0.82 | 0.34, 0.67 | 0.32, 0.69 |
| the hip across (the swing) used | 11.7 % | 11.2 % | 14.1 % |
| the knees' drop asked | 78.6 % | 45.6 % | 36.3 % |

- **The deep body has room it does not use.** Its ankle uses a third of the soles' moment at the median, less than
  tall's 40 %. The ankle's range (±0.25 rad of rest) binds on under a tenth of the frames, no more deep than tall.
- **Toe side and heel side are the same body.** The posture sits on the stringer and the ankle across is one symmetric
  spring with one range, so the game has no toe/heel difference at depth by construction. The rides agree (braced, tS
  1.75–2.0, toe / heel): Compress M 54.5 / 55.2 N·m, rail 14.2 / 16.5°, H by 2.5 16.4 / 18.9°; tuck 52.2 / 51.2 N·m,
  14.5 / 13.9°, 14.8 / 15.9°; tall 68.9 / 68.5 N·m, 26.6 / 24.4°, 36.4 / 33.9°. The sources' toe-side limit in a deep
  squat (Sugama 2020) is a physical asymmetry the game does not have (§3).

### 1.5 The ankle's spring against the weight's lever

*The game's numbers: m 73 kg, `HUMAN_ANKLE_STIFFNESS` 800 N·m/rad and `HUMAN_ANKLE_DAMPING` 80 N·m·s/rad at every depth;
L the centre of mass's height over the feet (0.846 m standing tall at the stand, 0.54 m Compress, 0.39 m the tuck over
the steer, `cH`).*

| | tall (0.846 m) | tall dropped (0.58 m) | Compress (0.54 m) | tuck (0.39 m) |
| --- | --- | --- | --- | --- |
| the ankle's stiffness / m g L | 1.32 | 1.93 | 2.07 | 2.86 |
| net of gravity, per metre of centre-of-mass offset across, (k − m g L) / L², N/m | 271 | 1,143 | 1,417 | 3,423 |
| one degree of ankle rest moves the centre of mass, statically, k L δ / (k − m g L), mm | 61 | 21 | 18 | 10 |
| … and puts into the board, statically (m g × that), N·m | 43.5 | 15.1 | 13.0 | 7.5 |

- **The body is a pendulum on a spring.** The ankle's spring holds the body square to its deck; its weight topples it.
  Standing tall the weight is 76 % of the spring, so a small change of the ankle's rest leans the body a long way. In
  Compress the weight is 48 % of the same spring, and in the tuck 35 %.
- **So the deep body is held square to its deck.** To move its centre of mass the same metres inside the turn, the deep
  balance must set the rest 3.3–5.8 times as far (the registration's §0 rounded these at 0.84 / 0.55 / 0.40 m: 59, 19 and 11 mm). It sets it 2.6–6° further toward the turn than tall (§1.2), which leans
  the body but also moves the soles' pressure outward, off the inside rail.
- **The sources** (§3): the measured intrinsic ankle stiffness is under m g h in every posture measured (0.08–0.97),
  all upright; no source measured it crouched; crouched humans sway more, not less (Jiang 2023); the game's 2.07 and
  2.86 have no source.

## 2. The counterfactuals (Q3): one factor at a time, on the braced legs

*Probe-only, labelled as diagnostics, never served. Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, `PERIODS=12`, his
address `&cueLater=on&plantFloor=6&flows=three&legTwist=braced`, the full stick ±1 from tS 1.0 for 1.0 s; the probe
`lean-probe.ts` (bundle `bin/probe.mjs` from `9c32c45d`, the registration's commit). Labels by the report's own cause
rule with the run's own address (`stability-report.mjs --mode full --only big --reuse`). H is the board's heading change
toward the steer, tS 1.0 → 2.5 (the `o` row's `hdg`, world frame), paired over the rides up at tS 2.5 in both. "vs tall,
run" is the run's own deep turn less its own tall turn on the same seed, wave and side (the registered gap); "vs tall,
braced" less braced's tall turn. Reader `tools/lines.py`; outputs `out/lines-*.out`. Each line and prediction was
registered first (`REGISTRATION.md`, `9c32c45d`).*

| run | tall: balance falls, H vs braced | Compress: balance (inside/after), lasts, lost vs today / braced | Compress H vs today / vs braced (pairs; up/down) | Compress vs tall: run / braced | Crouch: balance (in/after), lasts, lost vs today / braced | Crouch H vs today / vs braced | Crouch vs tall: run / braced |
| --- | --- | --- | --- | --- | --- | --- | --- |
| today | 15, +0.68 | 19 (12/7), 5, — | — / +0.78 | −14.01 / — | 20 (12/8), 4, — | — / +5.37 | −20.97 / — |
| braced (`ctl-braced`) | 13, — | 9 (0/9), 15, 0 / — | −0.78 (15; 7/8) / — | −13.19 / −13.19 | 6 (0/6), 18, 0 / — | −5.37 (10; 3/7) / — | −14.50 / −14.50 |
| **CF-A** the ankle at tall's ratio to m g L | 15, **+7.34** (21; 18/3) | 11 (0/11), 13, 1 / 3 | +3.17 (15; 10/5) / **+5.90** (22; 21/1) | −14.71 / **−5.76** | 15 (3/12), 8, 3 / 10 | +1.91 (10; 6/4) / **+7.80** (18; 15/3) | −10.60 / **−6.73** |
| **CF-B** tall's design row (`designDepth=0`) | 7, −11.15 (21; 2/19) | 16 (9/7), 8, 1 / 7 | −8.75 (13; 4/9) / −8.99 (14; 2/12) | −12.25 / −22.83 | 21 (13/8), 1, 4 / 17 | −2.28 (5) / +12.78 (5) | −20.0 (4) / −26.36 (4) |
| **CF-D** the dip (deep only; tall is braced's) | — | 7 (0/7), 15, 2 / 4 | +0.38 (14; 7/7) / +1.87 (22; 15/7) | — / −9.46 | 21 (20/1), 3, 4 / 15 | (1 pair) / +30.0 (4) | — / −0.24 (4) |

*Straight rides, balance falls tall / Compress / Crouch: braced 1 / 1 / 1; CF-A 1 / 1 / 1; CF-B 1 / 1 / 3; CF-D — / 1 / 10.
CF-D was ridden without the twin, so its labels were read with braced's twin rows added (`runs/cfD-dip-tw`): the twin is
the prone rider on the same wave and none of CF-D's keys reach it. Without them every fall reads `wave`.*

**Each against its registered line** (does it close the deep turn's gap to tall, and at what cost?):

| run | verdict, by the registered line (the same run's tall) | against braced's tall | the cost |
| --- | --- | --- | --- |
| CF-A | **does not** for Compress (−14.71 against −13.19); **partly** for Crouch (−10.60, 3.9° nearer) | Compress −13.2 → −5.8, Crouch −14.5 → −6.7 | falls 15 / 11 / 15 against 13 / 9 / 6; lasting rides lost against braced 2 / 3 / 10 |
| CF-B | **does not**, by falling (Compress 16, 9 inside; Crouch 21, 13 inside) | Compress −22.8, Crouch −26.4 | tall turns 11° less with its design held at 0 |
| CF-D | Compress **partly** (−9.46 against braced's tall: 3.7° nearer); Crouch: the tuck's dip falls | — | Compress 7 falls, 2 lasting rides lost against today; the tuck 21, 20 inside |

**What each one shows:**
- **CF-A, the ankle's spring against the weight's lever.** At tall's ratio k / (m g L) = 1.32 in every stance, the deep
  rider's moment matches tall's through tS 1.75 (Compress 54.0 N·m against tall's 51.8 at 1.5–1.75; braced's Compress
  50.2), and its rail leads tall's at 1.5–1.75 (13.1° against 10.4°). Every deep turn gains: Compress +5.9° on 21 of 22
  rides, Crouch +7.8° on 15 of 18. Paired with braced's tall, the deep chain becomes tall's within 1.6–3.5 N·m of moment
  and 1–7° of rail over tS 1.5–2.25 (`out/paired-cfA-vs-bracedtall.out`). **But tall gains as much (+7.3° on 18 of 21):**
  its knee drop takes it to 0.58 m by tS 2.0, where today's 800 is 1.93 m g L, and the law softens it too. So the ankle's
  spring is a lever on every stance's turn, the deep ones held back by it from the start and tall once it drops. **Its
  cost is stability**: Compress 9 → 11 balance falls, Crouch 6 → 15 (3 inside the steer), tall 13 → 15. Mechanism
  prediction held: the deep moment over tS 1.25–1.75 +17.5 % / +7.6 % (Compress), +23 % / +40 % (Crouch); the rail by
  tS 2.0 +3.9° / +7.3°.
- **CF-B, tall's design row.** With the balance designed for a tall body, the deep body falls inside the steer (Compress
  9, Crouch 13) and turns less on the rides left (Compress −9.0° against braced, on 14). **So the deep design is not what
  holds the deep turn back; the deep body needs it.** Tall, its design held at depth 0 through its own drop, turns 11.2°
  less (19 of 21 down) and falls less (7): the design following tall's drop is part of how tall turns.
- **CF-D, a drop into the turn from the deep stance** (the player's keys: Compress let go 0.4 s before the steer and
  pressed again 0.2 s into it). The legs rise to tall's height by tS 1.0 (`cH` 0.84) and drop back to Compress through tS
  1.2–1.75. On the drop's catch the feet carry 915 N at tS 1.75–2.0 (braced's Compress 789; tall 884), the moment is
  tall's (69.6 against 69.1 N·m, paired −1.9) and so is the rail (23.2°, paired −1.7). After tS 2.0 the moment falls back
  (55.9 N·m against tall's 78.5) and the turn with it. Compress: 7 balance falls (none inside), H +1.9° against braced (15
  of 22 up), −9.5° against braced's tall. **Tall's own mechanism, then: the drop's catch loads the feet when the weight is
  inside, and the board goes over onto its rail.** The tuck cannot do it: released at speed from 0.45 m it falls by the
  posture backstop before or as the turn starts (20 of 36 inside the steer; s1 w5: the reserve 0 from the release, the
  feet's load 1,314 N at tS 1.0, separated at 1.33 s), not traced further.

**Not run, with the reason** (registered): the ankle's range at depth (it binds on under a tenth of the frames, no more
deep than tall, §1.4); the weight's place fore and aft (the board answers the same moment with the same rail in every
stance, §1.3); the delay (3.8a's CF3).

## 3. The sources (Q4)

*One research agent (opus, default effort), 2026-12-01, literature only; its report with every reference is
`sources.md` beside this file. It read full texts for Koolen 2016, Komissarov 2022, Weiss 2025, Jiang 2023, Van Wouwe
2021 and Hirose and Doki 2010, and abstracts for the rest (it says which). "(inference)" marks arithmetic or reasoning.
The footage reads were not redone: clips 13–29 and video read 30 found the deep moments pulsed, not held, and no trunk
angle that passes the gate (the handoff; the brief).*

| question | what the sources say | what the game has |
| --- | --- | --- |
| **The moment a rider puts on the board** | Balance is set by the centre of mass's offset over the feet in metres, against the felt vertical (Hof 2005; Sugama 2020; Kitamura 2019; Komissarov's carving balance). **(inference)** At the same lean angle a body 0.55 m high moves its centre of mass 0.65× and one 0.40 m high 0.48× as far as one 0.84 m high. | The same: M = load × cPA (§1.3). The balance asks every stance for the same bank in degrees (`rBank` 49.9°). |
| **The ankle's passive stiffness against the body's toppling stiffness** | Intrinsic ankle stiffness is under m g h in every posture measured: 0.08–0.75 (Amiri and Kearney 2020; five upright postures, none crouched), 0.37–0.97 (Sakanaka et al. 2018). It rises with torque and with dorsiflexion; it is lower with the knee bent (the gastrocnemius slack; Riemann et al. 2001). **No source measured it crouched.** | 800 N·m/rad at every depth: 1.32 m g L tall, 2.07 Compress, 2.86 the tuck (§1.5). |
| **A crouch against moving the centre of mass fore and aft** | Front–back sway grows from 0° to 65° of knee flexion (Jiang et al. 2023, 19 adults: 1.09 → 1.61 % of height); the toe-side stability limit shrinks in a deep squat (Sugama 2020); with the knee and hip free a model needs more stiffness at every joint (Edwards 2007); all leg joints move in quiet stance (Günther 2009). **Nothing supports a crouch being stiffer relative to m g h.** | The deep body is held 5–13 times as hard per metre of offset as tall standing (§1.5). |
| **Getting the edge from a low stance** | Angulation lets the edge's inclination exceed the body's (Komissarov's carving model); giant slalom racers yield into flexion under the turn's load for about a second (Berg, Eiken and Tesch 1995); carving is more crouched than parallel turns (Debertin 2022); a snowboarder sets the toe edge by inclining the centre of mass toward the toes and the heel edge by flexing the hips with the ankle held (Hirose and Doki 2010, one rider). | One pendulum on the ankle: no angulation; the hip across (the swing) is a rotor that moves no mass. |
| **Dropping into the turn** | Dropping lowers the vertical and so the horizontal force; a lower hold diverges faster; the height's use is worth at most 39 % (a bound), about 6 % for a realistic path (Koolen, Posa and Tedrake 2016). A shorter leg makes shorter turns, and flexing at the transition shortens them (Komissarov 2022). | Tall's knee drop (0.27 m) is caught at tS 1.75–2.0 with 70–110 N more load than the deep stances carry (§1.2). |
| **Surfing** | Knee flexion peaks near 45–65° in river-wave turns, the rear leg more (Weiss et al. 2025, 7 surfers; Weiß 2024, one surfer); **no measured rail, centre of pressure or toe/heel data against stance depth.** | — |

**What the sources support most strongly:** the moment needs metres, not degrees (geometry, agreed by every source);
the passive ankle is under the toppling stiffness in every posture measured, and no source puts a crouched human's
above it. **What no source gives:** a crouched human's ankle stiffness, or the whole leg's stiffness against a
centre-of-mass shift at depth. So the size of the fix's spring is the owner's ruling (§4).

## 4. The cause and the fix (Q5)

### 4.1 The causes, ranked by the evidence

1. **The deep body leans as far in angle; at its height the same angle is fewer metres, so it puts less moment on the
   board.** The board's rail answers the rider's roll moment, and it answers it the same way in every stance (§1.3),
   with a step near 55–60 N·m. That moment is the load times the centre of mass's offset inside the felt vertical. The
   balance asks every stance for the same bank (49.9°) and holds the body at the same angle on its deck: inside the
   felt vertical the deep body leans as far as tall or further (+0.6° to +4°), and its centre of mass sits 0.007–0.027 m
   less far in through tS 1.75 (§1.2). So the deep moment is 6–20 N·m short from tS 1.25 on, the board stays under the
   step, and the rail (11–14°) and the heading (8–12° by tS 2.5) follow. The "bank" the brief measured is mostly the
   board's roll: the body stands 3–8° over its deck (θ − φ, tS 1.5–2.25), so a board that rolls less is a body that banks less.
   - **The fix test shows the angle is the balance's.** With the ankle's spring softened and the balance's picture told
     so (`?ankleLever=on`, §5), the balance holds the deep body at the same angle on its deck as braced does (Compress
     5.3 / 6.1 / 6.1° over tS 1.5–2.25 against 5.2 / 6.7 / 6.1°), with a smaller command, and the deep moment, rail and
     turn come out braced's (Compress H −1.6° against braced; §5.4). Only when the body is softer than the balance thinks
     (CF-A) does it lean further (Compress 6.1 / 7.2 / 6.9° against braced's 5.2 / 6.7 / 6.1°; the tuck 8.5 / 10.0 / 9.8°
     against 6.5 / 8.4 / 8.4°) and turn more (+5.9° and +7.8°).
   - **The sources agree on the physics:** the moment needs metres, not degrees; a body 0.55 m high must lean about 1.5×
     the angle, and one 0.40 m high about 2.1×, to put tall's moment on the board (§3).
2. **Tall's knee drop loads its feet while its weight is inside, and takes the board over the step.** Tall drops 0.27 m
   through tS 1.25–2.0 and its feet carry 70–110 N more than the deep stances' at tS 1.75–2.0, when its rail jumps from
   11° to 25° (§1.2). The deep stances have no drop left. A dip into the turn (CF-D: Compress let go before the steer,
   pressed again 0.2 s into it) gives Compress tall's moment (69.6 against 69.1 N·m) and rail (23.2°) at tS 1.75–2.0, and
   +1.9° of turn with 7 balance falls; after tS 2.0 the moment falls back. 3.8a's CF7 put tall's drop at 2.9° of tall's
   turn. So the drop is a real part of the gap (about 4° of Compress's 13° against braced's tall), not all of it.
3. **The ankle's spring is 2.07 m g L in Compress and 2.86 in the tuck** (1.32 tall), which no source supports (§3): it
   holds the deep body square to its deck 5–13× as hard per metre of offset as tall standing. It makes the deep balance
   set the ankle's rest 2.6–6° further toward the turn for the same body angle, which moves the soles' pressure outward
   (the coordinator's "the ankle pushes further outward"). It is a lever on the turn only through the balance's
   picture (CF-A against `on`); when the balance knows it, a softer ankle buys stability, not turn (§5).
4. **Not the cause:** the hull, the water and the weight's place fore and aft (the same rail for the same moment, §1.3);
   the ankle's range (it binds on under a tenth of the frames, no more deep, §1.4); the soles' moment (the deep ankle
   uses a third of it); toe side against heel side (the same body by construction and in the rides); the design itself
   (CF-B: tall's design on the deep body falls inside the steer and turns less, so the deep body needs its own); the
   twist and the aim (3.8b).

**In one line:** the balance asks every stance to lean the same angle, and a lower body leaning the same angle puts
less weight over the inside rail; standing tall also drops into the turn, which loads the rail at the right moment.
No change to the body's physics alone closes that, because the balance holds the angle whatever the body.

### 4.2 The proposed fix, and what needs his ruling

**What was built and tested: `?ankleLever=body|on`** (off by default, pinned off online, read only as `body` or `on`):
- **The body:** the across ankle's spring and damper × min(1, L / 0.846 m), L the leg's length now, so every stance keeps
  standing tall's ratio of the ankle's stiffness to the weight's toppling stiffness (1.32): 511 N·m/rad in Compress, 369
  in the tuck, and tall's own spring softens as its knees drop (548 at 0.58 m). Passive, in the same implicit solve,
  every torque with its reaction; no motor, no reference, no gain, no sense, no bound.
- **`on` also gives the balance's picture the same ankle** at each knot's height (800 / 619 / 524 / 381 N·m/rad at 0 /
  0.195 / 0.30 / 0.45 m), so its filter, prediction, gains and aim are built for the body it has. A model correction
  that follows the body (as 3.8b's `twistPicture`), no weight changed.

**What it does** (§5): `on` is the steadiest version this bench has measured (balance falls tall / Compress / Crouch 10 /
6 / 4 against braced's 13 / 9 / 6) and turns as braced does (Compress −1.6°); `body` turns every stance 6–8° more and
falls more (15 / 11 / 15): a trade. **Neither closes the deep turn's gap to tall** (§4.1, cause 1).

**His rulings:**
1. **Whether the ankle across may follow the body's height** (`on`): a default change of a physical constant's form,
   which touches the ankle's 800 that 3.4i ruled out as the cause of the falls. This is a different question (the deep
   lean, the 800 kept standing tall), and its size has no source: no study measured a crouched human's ankle; the
   upright ones are all under m g h (0.08–0.97). It is offered as a stability change, not as the agility fix.
2. **Whether to ride `on` or `body` for feel**, each labelled as not passing rule 9 (§5).
3. **The agility gap is the balance's, under rule 10.** To put tall's moment on the board a deep body must lean about
   1.5× (Compress) and 2.1× (the tuck) tall's angle inside the felt vertical. Asking the deep body for the lean in metres
   rather than degrees would be a change to what the balance asks and holds (rule 10: "a plan may shape the lean"); the
   record warns that a balance that leans the deep body further goes over after the release (3.6u's B, 3.6w). That is
   a controller round, the coordinator's to plan, not a physics fix.
4. **The drop is a technique** that the bench already shows: Compress pressed 0.2 s into the steer instead of held
   through it (CF-D) turned 1.9° more with 7 balance falls instead of 9 (two lasting rides lost, both on one slow wave in
   the foam, to whitewater). It needs no code. Whether to make a drop into
   the turn part of the stance (his "a spike, not a state") is a design question, his.

## 5. The fix's test: `?ankleLever=on` against rule 9 (and the trade arm, `body`)

*Canyon Big seeds 1–3, his address `&cueLater=on&plantFloor=6&flows=three&legTwist=braced` plus the switch, the full stick
from tS 1.0 for 1.0 s; the probe (`bin/probe2.mjs`, from `774891b9`, whose `src` is the final code's); every process
printed `ankleLever` asked `on`, built `on`, and the predictor's weights carried `ankleLever: true`. 36 turns per
stance, paired with today (3.6z's switch-on rows) and with braced; labels by the report's own cause rule. `body` is
CF-A's rows (the switch `body` is the knob frame for frame, `ankleLever.test.ts`). Reader `tools/lines.py`; outputs
`out/lines-fix-on.out`, `out/lines-cfA.out`.*

### 5.1 Rule 9, on the 36 Compress turns paired with today

| arm | line 1: balance falls ≤ 9 | line 2: paired H median ≥ 0 | line 3: no lasting ride lost | line 4: no report group worse | passes |
| --- | --- | --- | --- | --- | --- |
| `on` (the fix) | ✓ 6 (0 inside / 6 after) | ✗ −0.74° (16 pairs; 6 up / 10 down) | ✗ 1: s3 w3 left, whitewater at 4.70 s | ✗ Medium 17 / 14 (his way 3 / 0) | **no** |
| `body` (the trade arm, CF-A) | ✗ 11 (0 / 11) | ✓ +3.17° (15; 10 / 5) | ✗ 1: s3 w3 left, whitewater at 4.32 s | ✗ Medium 17 / 14 (his way 3 / 0) | **no** |

### 5.2 Beside the lines: per stance, against today and braced

| arm | stance | balance falls (in/after) | lasts | lost vs today / braced | H vs today (pairs) | H vs braced (pairs; up/down) | vs tall: run / braced | H all up at 2.5 (n) | swing vs braced |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| braced | tall | 13 (0/13) | 9 | 1 / — | −0.68 (19) | — | — | 36.4 (23) | 1 |
| braced | Compress | 9 (0/9) | 15 | 0 / — | −0.78 (15) | — | −13.2 / −13.2 | 17.4 (23) | 1 |
| braced | Crouch | 6 (0/6) | 18 | 0 / — | −5.37 (10) | — | −14.5 / −14.5 | 15.1 (23) | 1 |
| `on` | tall | 10 (0/10) | 12 | 1 / 0 | −7.54 (20) | −0.29 (22; 9/13) | — | 32.4 (25) | 0.99 |
| `on` | Compress | **6** (0/6) | 17 | 1 / 2 | −0.74 (16) | −1.62 (23; 7/16) | −13.2 / −15.9 | 19.2 (28) | 0.97 |
| `on` | Crouch | **4** (0/4) | 19 | 1 / 2 | −6.75 (11) | −3.68 (23; 6/17) | −17.4 / −20.7 | 14.1 (27) | 1.02 |
| `body` | tall | 15 (0/15) | 7 | 1 / 2 | −1.45 (20) | **+7.34** (21; 18/3) | — | 38.5 (24) | 1.01 |
| `body` | Compress | 11 (0/11) | 13 | 1 / 3 | +3.17 (15) | **+5.90** (22; 21/1) | −14.7 / −5.8 | 21.0 (22) | 0.86 |
| `body` | Crouch | 15 (3/12) | 8 | 3 / 10 | +1.91 (10) | **+7.80** (18; 15/3) | −10.6 / −6.7 | 21.9 (19) | 1.10 |

*Straight rides, balance falls tall / Compress / Crouch: 1 / 1 / 1 in every arm. "H all up" is the median heading by tS
2.5 over every ride up then, not paired.*

- **`on` is the steadiest version measured on this bench** (10 / 6 / 4 against braced's 13 / 9 / 6 and today's 15 / 19 /
  20; no fall inside the steer), and it turns as braced does: Compress −1.6° against braced, tall −0.3°, Crouch −3.7°.
  **It does not pass:** line 2 misses by −0.74°, line 3 by one whitewater fall at 4.70 s and line 4 on Medium (§6). By
  the brief's trap it keeps the falls down without turning more; it is a stability result at speed, not the agility
  fix, and at the slow end of a ride it falls more than braced (§6.2).
- **`body` turns every stance more and falls more: a trade.** Compress +5.9°, Crouch +7.8°, tall +7.3° against braced;
  balance falls 15 / 11 / 15. It misses lines 1, 3 and 4.
- **The gap to tall stays in both** (Compress −13.2° and −14.7° against the same run's tall; braced −13.2°).

### 5.3 Each arm, plainly: does it turn faster, steady, or both?

*Compress on the 36 Big turns (H by tS 2.5, paired); falls are balance falls, tall / Compress / Crouch; the report's
groups from §6. D1 is 3.8b's balance designed for the braced twist (`agile-compress` README §3), for reference.*

| arm | Compress H vs braced | Compress gap to tall: same run / braced's tall | Big balance falls | the full report's Medium | rule 9 | plainly |
| --- | --- | --- | --- | --- | --- | --- |
| braced | — | −13.2 / −13.2° | 13 / 9 / 6 | 16 / 14 | lines 2 and 4 miss | the base |
| 3.8b D1 (for reference) | +5.05° | −13.5° / — | 14 / 11 / 10 | 15 / 14 | lines 1, 2 and 4 miss | turns a little faster, less steady |
| `ankleLever=body` (CF-A) | **+5.90°** (21 of 22 up) | −14.7 / −5.8° | 15 / 11 / 15 | 17 / 14 | lines 1, 3 and 4 miss | **turns faster, less steady: a trade** |
| `ankleLever=on` (the fix) | −1.62° (7 of 23 up) | −13.2 / −15.9° | **10 / 6 / 4** | 17 / 14 | lines 2, 3 and 4 miss | **steadier in the turns, no faster; less steady at the slow end** |
| CF-D, the dip (a technique) | +1.87° (15 of 22 up) | — / −9.5° | — / 7 / (the tuck cannot) | not run | — | a little faster and steadier in Compress |
| CF-B, tall's design row | −8.99° (on 14 left) | −12.3 / −22.8° | 7 / 16 / 21 | not run | — | neither: the deep body falls |

- **No arm does both.** `body` turns about as much faster as D1 did (+5.9° against D1's +5.05°), with Crouch's falls
  more than doubled; `on` is the steadiest set of Big turns measured and is not faster. **The gap to tall stays in every
  arm** (−13 to −16° against its own tall). Against braced's tall `body` halves it (−5.8°), but its own tall gains as
  much (+7.3°).
- **His ride of D1** (19:25 UTC, through the coordinator: "the turn is still quite slow … on a bigger wave there was
  wobble once and the surfer fell") says +5° against braced does not read as agile. `body`'s +5.9° is the same size, so
  I would not expect it to read as agile either; that is for his ride to say.

### 5.4 Why the matched picture steadies and does not turn (the chain)

*Braced, `body` and `on`, Compress, medians over the rides up (`out/chain-*.out`), tS windows 1.5–1.75 / 1.75–2.0 /
2.0–2.25.*

| | the ankle's rest toward the turn, deg | the body on its deck θ − φ, deg | the rider's moment M, N·m | the rail, deg |
| --- | --- | --- | --- | --- |
| braced | 1.6 / 4.5 / 1.0 | 5.2 / 6.7 / 6.1 | 50.2 / 55.2 / 59.0 | 10.8 / 15.2 / 21.1 |
| `body` (the balance thinks 800) | −0.1 / 2.2 / −1.8 | 6.1 / 7.2 / 6.9 | 54.0 / 62.0 / 70.9 | 13.1 / 19.1 / 25.7 |
| `on` (the balance knows) | −0.7 / 1.9 / −1.1 | 5.3 / 6.1 / 6.1 | 50.8 / 52.9 / 57.9 | 10.3 / 16.1 / 20.7 |

- **The balance holds the angle.** Told that the deep ankle is softer, it sets a smaller rest toward the turn and holds
  the body at braced's angle on its deck, so the moment, the rail and the turn are braced's. Not told (`body`), its
  rests lean the softer body 0.8–2° further (the tuck 2°), the moment rises 4–12 N·m and the turn with it.
- **Why fewer falls with `on`:** not traced substep by substep. The deep yaw swing over the steer is lower (median std
  5.6 against 6.4 deg/s in Compress, 4.0 against 5.1 in the tuck; `body` 5.2 and 3.9), and the deep rest commands are
  smaller; that is as far as the rows were read.

## 6. The full report with the fix (line 4) and the regressions

*`npm run report:stability`'s two bundles built from `774891b9` (whose `src` is the final code's), `--mode full --jobs 3
--extra '&cueLater=on&plantFloor=6&legTwist=braced&ankleLever=on'`, 18:08–18:48 UTC, 40.0 min; every one of the 33
processes printed `ankleLever` asked `on`, built `on`; the report's own last line "Exit 1" (regressions). Against
`baseline-full.json`. Braced is 3.8a's switch-on full report (`<scratch>/38a/full-on/`). Readers `tools/report_on.py`;
the ride rows of `full-on/`, `38a/full-on/` and `38a/full-off/`; the two test-wave rides re-ridden with the probe
(`twprobe/catch_{crouch_straight,none_right}_{braced,on}`).*

### 6.1 Line 4: balance falls by group (today / braced / `on`)

| group | balance falls | lasting rides |
| --- | --- | --- |
| tw-catch | 11 / 11 / 11 | 2 / 2 / 2 |
| tw-ride | 13 / 13 / 12 | 0 / 0 / 1 |
| **med** | **14 / 16 / 17** | 8 / 6 / 4 |
| … of which his way | 0 / 2 / 3 | 8 / 6 / 4 |
| big | 77 / 52 / 42 | 27 / 53 / 61 |
| … tall / Compress / Crouch / Snap / his way | 15 / 19 / 20 / 22 / 1 → 10 / 6 / 4 / 21 / 1 | 7 / 5 / 4 / 0 / 11 → 12 / 17 / 19 / 2 / 11 |

**Line 4 misses on Medium, by three his-way rides** (braced misses it by two). Every other group is at today's or
better; Big Snap is 21 against 22 (braced 23).

### 6.2 The 22 rides of the 25 regression lines

| ride | today | braced | `on` | why |
| --- | --- | --- | --- | --- |
| `tw-ride:compress:straight`, `tw-ride:hisway` (the same ride), `tw-ride:crouch:straight`, `tw-ride:none:right` | +4.82, +4.82, +4.50, +4.57 | +2.57, +2.57, +1.53, +2.42 | +2.05, +2.05, +1.53, +2.30 | **Braced's.** The test wave's placed start: today the twist rides at its end stop; the braced legs keep it off the stop and the balance, designed for the soft twist, drives it to its bound (3.8a §5.1, 3.8b §5.2). The ankle does not reach it; 3.8b's picture of the twist fixed three of the four |
| `big:s1:w8:snap:right`, `big:s3:w6:snap:right`, `tw-catch:snap:right` | low 0.112; +2.37; low 0.192 | low 0; +2.05; low 0 | low 0; +2.05; low 0 | **Braced's.** Snap aims with the twist, which the braced legs stiffen (3.8a, 3.8b) |
| `big:s3:w6:none:left` | lasts, low 0.038 | +2.82 | +2.77 | **Braced's.** The ride on the edge today, tipped by every body change since 3.8a |
| `big:s2:w16:crouch:left` | wave, low 0.160 | wave, low 0 | wave, low 0 | **Braced's.** Thrown by the wave in every run; the reserve reaches 0 before the wave's fall |
| `med:s1:w6:hisway`, `med:s2:w11:hisway` | lasts, low 0.000 and 0.000 | +4.63, +4.78 | +4.52, +4.57 | **Braced's**, the slow end (below): his way straight at 1–3.5 m/s through the water at tS 4–4.6 s; the capture point ends them |
| `med:s1:w10:hisway` | low 0.377 | low 0.130 | low 0.000, lasts | **Braced's**, the same slow end, lower |
| `med:s3:w6:none:left` | +3.90 | +3.15 | +3.12 | **Braced's.** A tall steer on Medium that falls today too |
| `big:s3:w3:compress:left`, `big:s3:w3:crouch:left` | last (low 0.350, 0.236) | last (0.351, 0.242) | fall +4.70, +3.80 (whitewater) | **New: the slow end.** The same wave, ridden from foam at the stand (froth −0.14) to 1–2 m/s through the water after tS 3.25. With `on` the board drifts off its line (course −10° and −29° by the fall, against braced's +2° and +1°) and the rider goes over (lost board; balance). **Traced in the bench's rows** (Compress): from tS 2.5, at 1–3.6 m/s, the body and the board lean out together with the body square to its deck (θ − φ within 3°): the bank −7.5° by tS 2.75, −22.6° by 4.25, over by 4.68; braced holds within ±4° until 4.5 and leans out only after 4.75 (33° at 5.0). The slow topple, about 2 s sooner. Labelled whitewater by the report's rule because the ride was in foam earlier. These two are **line 3's loss**. |
| `med:s2:w6:hisway`, `med:s3:w12:hisway` | last (low 0.000, 0.363) | last (0.000, 0.367) | fall +4.03 (whitewater), +4.82 (balance) | **New: the slow end.** His way straight at 1.8–3.6 m/s from tS 3.5: the board drifts off its line (course +10° to +20° against braced's 0° to +9°), then a yaw spike (−41 / +37 deg/s) and the capture point. They are **line 4's extra Medium fall** and one more whitewater fall |
| `tw-catch:crouch:straight` | +4.18 | +4.40 | +3.77 | **New: the slow end, traced** (`twprobe/catch_crouch_straight_*`). As the board slows from 5.6 to 2.6 m/s (tS 2.5–3.5) the body and the board roll over together: with `on` the bank grows 2.5 → 9.7 → 19.8 → 50.8° (tS 2.5, 3.0, 3.25, 3.5), with braced it stays within −3 to +2° until tS 3.5 and goes over from 3.75 |
| `tw-catch:none:right` | +3.78 | +3.60 (0.18 s sooner) | +3.37 | **New: the slow end, traced** (`twprobe/catch_none_right_*`). After the steer, at 4.3 m/s (tS 3.0), `on` has the body at 18° and the board at 21° against braced's 6° and 8°; both go over as they slow, `on` 0.23 s sooner. Braced was already 0.18 s sooner than today |
| `big:s1:w9:snap:right` | +2.95 | +3.65 | +2.20 | **New**, Snap, **traced** (`twprobe/big_s1_snap_{braced,on}`, the probe on seed 1 with `snap:right`). Snap's rail change at tS 1.75–2.25 (the board's roll −20° → +14 to +17°, the twist command at its −100 N·m bound in both, the board's yaw rate −65 to −74 then +44 to +73 deg/s): with `on` the capture point passes the feet's edge at 2.20 s; braced's reaches 0.289 m at 2.25 and comes back, and that ride falls later (3.65 s). Snap at 0.30 m runs on the picture's softer ankle; not traced further |
| `big:s3:w3:snap:left`, `med:s3:w12:none:right` | +3.15 (whitewater), +4.02 | +2.92, +3.82 | +2.87, +3.75 | **New by the strict 0.25 s rule:** 0.28 and 0.27 s sooner than today; braced was 0.23 and 0.20 s sooner already. Not traced |

**What the new regressions share.** Six of the nine new rides fall at the slow end of a ride (1–4.7 m/s through the
water, after the wave has passed or as it slows), where the board drifts off its line and the body and the board roll
over together sooner than with braced. **(inference)** At those speeds the hull's own roll answer is small (the advisor's
step-ten figure: 0–65 N·m/rad below 3 m/s), so what holds the board under the body is the ankle; with `on` the deep
ankle is 524 N·m/rad in Compress and 381 in the tuck, and tall's 0.67–0.71 m leg puts its own at 630–670. **This is
the regime of his rule 5** ("in Compress the surfer should not fall in the lower speed of getting positioning"), so it is
a cost he must weigh. **Fixed by `on`** (braced's regressions that it removes): `big:s1:w9:none:right` (now lasts),
`big:s2:w12:crouch:left` (lowest reserve 0.070, within 0.10 of today's 0.128), `med:s2:w2:hisway` (0.158).

### 6.3 The trade arm's full report (`body`, addendum 2)

*The same bundles (`774891b9`), `--mode full --jobs 2 --extra '&cueLater=on&plantFloor=6&legTwist=braced&ankleLever=body'`,
18:35–19:32 UTC, 57.4 min; every one of the 33 processes printed `ankleLever` asked `body`, built `body`; the report's
"Exit 1". Registered in addendum 2 before any full report was read.*

| group | balance falls: today / braced / `on` / `body` | lasting: today / braced / `on` / `body` |
| --- | --- | --- |
| tw-catch | 11 / 11 / 11 / 11 | 2 / 2 / 2 / 2 |
| tw-ride | 13 / 13 / 12 / 13 | 0 / 0 / 1 / 0 |
| **med** | **14 / 16 / 17 / 17** (his way 0 / 2 / 3 / 3) | 8 / 6 / 4 / 5 |
| big | 77 / 52 / 42 / 64 | 27 / 53 / 61 / 40 |
| … tall / Compress / Crouch / Snap | 15 / 19 / 20 / 22 → `body` 15 / 11 / 15 / 22 | 7 / 5 / 4 / 0 → 7 / 13 / 8 / 1 |

**Line 4 misses on Medium (17 / 14, his way 3 / 0).** 28 regression lines on 26 rides:
- **12 are braced's** (the test wave's placed start, Snap, the edge ride, the Medium his-way slow end, the Medium tall
  steer: §6.2's reasons). `body` fixes four of braced's: `big:s1:w9:none:right`, `big:s2:w12:crouch:left`,
  `big:s2:w16:crouch:left` and `tw-ride:none:right`.
- **7 are `on`'s new ones as well** (the slow end on s3 w3 and Medium s3 w12 his way, the two test-wave slow ends, the two
  Snap rides): the softer deep ankle at the slow end and Snap's rail change, whether or not the balance knows (§6.2).
- **7 are `body`'s own:** four Big turns that fall after the steer (`big:s1:w6:crouch:left` +4.87 → +2.68 s,
  `big:s2:w6:crouch:right` and `big:s1:w11:crouch:left` lasted → +2.67 and +4.12 s, `big:s1:w6:none:right` +4.32 →
  +3.70 s), the trade's own falls: the balance's commands lean the softer body further than it expects (§5.4), the
  turn is sharper, and the over-lean ends the ride after the steer; and three that fall 0.28–0.60 s sooner
  (`med:s1:w6:none:left`, `tw-catch:crouch:right`, `tw-catch:snap:straight`; braced was already 0.15–0.22 s sooner on
  each), not traced.

## 7. Controls (Q6)

| control | result |
| --- | --- |
| `./node_modules/.bin/tsc -b` | clean (the final code) |
| The shipped gain lock, `vitest run src/physics/stabilityGains` | 5 of 5; `git diff fe5dacfe -- src/physics/stabilityGains.test.ts docs/research/stability/gains.json` empty |
| 3.8b's twist-picture lock (`twistPicture.test.ts`) | passes (in the run below) |
| The switch and the knob inert when off (`ankleLever.test.ts`, 6 of 6) | only `body` and `on` are read; absent, a flat-water Compress ride is frame-identical to the option left undefined; `body` changes a deep ride and is frame-identical to the knob at 0.846 m; the picture is today's without `on` and tall's plant is bit-identical with it; every knob at its identity by default |
| The touched suites (`stabilityGains`, `twistPicture`, `ankleLever`, `lowerStance`, `PhysicalMode*`, `RideSession*`, `threeFlow*`, `SurfZoneRunner`) | 12 files, 240 of 240 |
| The deletions against the brief (`git diff fe5dacfe HEAD -- src scripts`) | 12, each a line replaced in place: the two ankle lines wrapped in the guarded branch, the weights' spread and its two lists, the three `plantAt` lines that now take `...lever` (with its signature), `wobbleOff`'s last line, and one list each in `RIDER_KEYS`, the online pin and the runner |
| This branch's probe with `&legTwist=braced` and no knob (`ctl-braced`) against 3.8a's `fix-braced` | 106,189 of 106,189 f, o and w rows equal, in order, every field (the two new `w` fields left out) |
| The switches off: the full report (`--mode full --jobs 3`, bundles from `774891b9`) | the report's "Exit 0", 0 regressions, 0 improvements; **227 of 227 ride lines identical to `baseline-full.json` in every field** (`tools/same.py`); 17:54–18:35 UTC, 40.4 min |
| … its test-wave rides against `baseline-quick.json` | **26 of 26 identical** in every field |
| The Canyon byte check (`scripts/m1-cpu-bench.ts`, prelude `?canyonWaves=true`, `--spot canyon --steps 3600`, a fresh state, the final code) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: **at the reference** (18:35–18:40 UTC; `byte-check.txt`) |
| The online pin | `main.ts` carries `ankleLever: undefined` beside `legTwist`, `twistPicture` and `legTwistDamp` |

**The quick report** was read from the full reports (its 26 test-wave rides are the quick report's processes), as in
3.8a and 3.8b; between changes the braced control (106,189 rows equal) and the Big bench stood in for it.

## 8. For Vicente

- **What I looked for.** You ask every stance for the same lean. Standing tall, the board goes onto its rail and turns.
  In Compress and Crouch it does not, as much. I looked for why.
- **What I found.** The low body does lean as far, in angle. But it is lower, so the same angle moves its weight less
  far over the inside rail. The board rolls onto its rail only when enough weight is over that rail. The low body puts
  about 10–25 % less weight there, the board stays flatter, and it turns about 13° less by 2.5 s.
- **Standing tall also drops into the turn.** Its knees bend about 27 cm during the turn. When the drop stops, the feet
  press harder, just as the weight is over the inside rail, and the board goes over onto its rail. The low stances
  have no drop left.
- **A test you can ride today, with no change.** When the bots let go of Compress just before the turn and pressed it
  again a moment after starting to steer, Compress turned about 2° more and fell 7 times in 36 instead of 9 (two rides on
  one slow wave in the foam still fell at the end). Pressing Compress into the turn, not before it, is your "a spike, not
  a state". Crouch cannot do it: letting go of the deep tuck at speed throws the bots off.
- **The ankle.** In the game the ankle is the same stiff spring at every depth. For a low body it is much too stiff
  compared with a person's: it holds the body square to the board. I tested an ankle that softens as the body gets
  lower (`?ankleLever`).
  - If the balance knows about it (`on`), the turns are the steadiest I have measured: 10 / 6 / 4 falls (tall /
    Compress / Crouch) out of 36, against the braced legs' 13 / 9 / 6. But it turns as the braced legs do, and at the end
    of a ride, when the board slows below about 4 m/s, it falls more: three of your-way Medium rides against none today.
    That is the slow positioning you said Compress must never fall in.
  - If the balance does not know (`body`), every stance turns 6–8° more, but falls more: 15 / 11 / 15.
  - Neither passes your four tests.
- **Why no physics change closes the gap.** The balance holds the body at the same angle whatever the body is. A low
  body needs about one and a half times the angle (Compress) or twice (Crouch) to put tall's weight over the rail. That
  is a change to what the balance asks for, not to the physics.
- **Your decisions.** (1) Ride `?legTwist=braced&ankleLever=on` (steadier) or `…&ankleLever=body` (sharper, falls more)
  for feel; both labelled as not passing. (2) Whether the ankle may soften with depth at all (no study measured a
  crouched ankle). (3) Whether the next round asks the low stances for more lean, or makes Compress a drop into the
  turn rather than a held stance.

## 9. Findings

1. **The board answers the rider's roll moment, the same in every stance.** Binned by the moment, the rail is within
   3° between stances (or higher in the deep ones), with a step near 55–60 N·m (rail about 10° below, 21–31° above).
   So the hull, the water and the weight's place fore and aft are not where the deep rail goes (§1.3).
2. **The moment is the load times the centre of mass's offset inside the felt vertical** (slope 0.72–0.88, r 0.77–0.85
   per stance), as `project` puts the contact force on the line through the centre of mass (§1.3).
3. **The deep body leans as far in angle and fewer metres.** Inside the felt vertical it leans +0.6° to +4° more than
   tall on the same wave, and its centre of mass sits 0.007–0.027 m less far in through tS 1.75; the moment is 6–20 N·m
   short from tS 1.25 on, the rail 11–14° short from tS 1.75 (§1.2). The brief's bank deficit is mostly the board's roll:
   the body stands 3–8° over its deck (θ − φ, tS 1.5–2.25).
4. **No bound binds**, and the deep ankle uses a third of the soles' moment at the median (§1.4).
5. **Toe side and heel side are the same body** in the game, by construction and in the rides (§1.4).
6. **The ankle's spring is 2.07 m g L in Compress and 2.86 in the tuck** (1.32 tall), 5–13× tall's per metre of offset;
   the deep balance answers it by setting the ankle's rest 2.6–6° further toward the turn, which moves the soles'
   pressure outward (§1.5).
7. **With the ankle at tall's ratio and the balance not told (CF-A, `body`)**, every stance turns 6–8° more and falls
   more (15 / 11 / 15); the deep moment equals tall's through tS 1.75. The gap to tall stays, because tall's spring
   softens too as it drops (§2).
8. **With the balance told (`on`)**, it holds the same angle with a smaller command, and the ride is braced's turn with
   fewer falls: 10 / 6 / 4, the steadiest Big turns on this bench (§5).
9. **`on` costs the slow end.** Six of its nine new regressions fall at 1–4.7 m/s through the water, after the wave has
   passed or as it slows, the board drifting off its line and the pair rolling over sooner than with braced; Medium his
   way gets 3 balance falls against today's 0 (line 4) (§6).
10. **Tall's design row on the deep body (CF-B)** falls inside the steer (Compress 9, Crouch 13) and turns less; tall held
   at depth 0's design turns 11° less (§2).
11. **A dip into the turn (CF-D)** gives Compress tall's moment and rail through tS 2.0 and +1.9°, with 7 falls; the
   tuck cannot dip (it falls by the posture backstop on release, 20 of 36) (§2).
12. **The ratio is a reporting convention in the sources, not a law**, and no source measured a crouched ankle (§3).

## 10. Predictions against results (registered before each run was read)

| run | predicted | result | |
| --- | --- | --- | --- |
| `ctl-braced` | equal to 3.8a's `fix-braced` | 106,189 of 106,189 f, o and w rows equal | held |
| CF-A, Compress | H vs braced +3 to +8°; vs tall −5 to −10° (partly or closes); falls 8–14 | +5.90°; −14.71° (does not); 11 | turn held; **the gap refuted** (tall gained too) |
| CF-A, Crouch | H vs braced +3 to +10°; falls 5–12 | +7.80°; 15 | turn held; falls worse |
| CF-A, tall | H vs braced −2 to +4°; falls 10–16 | +7.34°; 15 | **turn refuted** (its drop softens its ankle) |
| CF-A, mechanism | deep moment +15 % or more over tS 1.25–1.75; rail by 2.0 +3° or more | Compress +17.5 % / +7.6 %, rail +3.9°; Crouch +23 % / +40 %, +7.3° | held (Compress's second window short) |
| CF-B | Compress ≥ 24 falls, Crouch ≥ 28; tall 9–17, H −4 to +4° | 16 (9 inside); 21 (13 inside); tall 7, −11.15° | direction held, sizes smaller; tall's turn refuted |
| CF-D, Compress | H vs braced −2 to +3°; falls 5–13; does not close | +1.87°; 7; partly (−9.46 against braced's tall) | held, and better than "does not" |
| CF-D, Crouch | H vs braced −2 to +5°; falls 2–10 | too few up (4); 21, 20 inside | **refuted** (the tuck's release falls) |
| `on`, Compress | falls 7–12; H vs today +1 to +5°; vs braced +3 to +7°; lost 0–1; gap −12 to −16° | 6; −0.74°; −1.62°; 1; −13.22° | falls better; **turn refuted**; lost and gap held |
| `on`, Crouch | falls 6–13; H vs today −1 to +6°; vs braced +3 to +9° | 4; −6.75°; −3.68° | falls better; turn refuted |
| `on`, tall | falls 12–17; H vs braced +4 to +9° | 10; −0.29° | both refuted |
| `on`, rule 9 | line 2 met, line 4 misses | line 2 misses (−0.74°); line 4 misses (Medium 17 / 14) | |
| `body`, full report | line 4 misses; more regressions than braced's 16 | line 4 misses (Medium 17 / 14); 28 lines on 26 rides against braced's 16 | |

**The prediction that failed most** was that the matched picture would keep most of CF-A's turn: it kept none of it.

## 11. The edits How the Surfer Moves needs (for the coordinator; the page lives on `claude/ride-everything`)

1. **"What goes wrong in Compress and Crouch (measured)", a new item (3.8c):** the board's rail answers the rider's roll
   moment (the load times the centre of mass's offset inside the felt vertical) the same in every stance, with a step
   near 55–60 N·m. The deep body leans as far in angle but, lower, moves its weight 0.007–0.027 m less far in, so its
   moment is 6–20 N·m short, its board stays under the step, and its rail is 11–14° and its turn 13° short. The body
   stands 3–8° over its deck (θ − φ, tS 1.5–2.25), so the deep "bank" deficit is the board's roll.
2. **5c (the stance's depth) and tall's drop:** tall's knee drop is caught at tS 1.75–2.0 with 70–110 N more on its feet,
   which takes its board over the step; Compress let go before the steer and pressed again 0.2 s into it gets the same
   moment and rail through tS 2.0 (+1.9°, 7 falls of 36).
3. **The ankle across (the balance's chain, the actuation):** 800 N·m/rad at every depth is 1.32 m g L tall, 2.07 in
   Compress and 2.86 in the tuck; the deep balance sets its rest 2.6–6° further toward the turn to hold the same angle,
   which moves the soles' pressure outward (the measured "ankle pushes outward").
4. **A switch note beside it:** "`?ankleLever=body|on` (3.8c, off by default): the ankle's spring and damper ×
   min(1, L / 0.846 m), every stance at tall's 1.32 m g L; `on` also builds the balance's picture on it. `on`: balance
   falls 10 / 6 / 4 (tall / Compress / Crouch) against braced's 13 / 9 / 6, the turn braced's, and more falls at the slow
   end of a ride (Medium his way 3 against today's 0). `body`: every stance turns
   6–8° more and falls 15 / 11 / 15." Described as a switch.
5. **"What to change", a new option line, "F. The lean asked in metres (3.8c)":** no physics change closes the deep
   gap while the balance holds the same angle in every stance; a deep body needs about 1.5× (Compress) and 2.1× (the
   tuck) tall's angle for tall's moment. Beside it, the drop as a technique.

## 12. What is not done

- **No arm passes rule 9.** `on` misses lines 2 and 3 on the bench (−0.74°, one whitewater fall at 4.70 s) and line 4 on Medium (17 / 14);
  `body` misses lines 1, 3 and 4. Nothing is served; serving is the coordinator's.
- **The deep turn's gap to tall is explained, not closed.** The remaining lever is what the balance asks and holds (the
  lean in degrees), which is controller work under rule 10, not this round's physics.
- **The legs' twist keeps the ankle's 800.** 3.8a's braced twist is built from the same ankle spring through the hips'
  lever; with the ankle following the body's height, a consistent body would soften that share too. One factor at a
  time, it was left as braced.
- **Why `on` falls less** is read only as far as the swing and the commands (§5.4), not traced substep by substep.
- **The tuck's dip** (its release at speed falls by the posture backstop) is seen, not traced.
- **The quick report was not run on its own after each change.** Its 26 test-wave rides were read from the full reports
  (they are the quick report's processes), as in 3.8a and 3.8b; the Big bench and the braced control (106,189 rows equal)
  stood in for it between changes.
- **The water-physics advisor was not consulted:** the board answers the same moment with the same rail in every stance
  (§1.3), so no new question about the board in the water came up.
- **How the Surfer Moves is not edited here** (§11 lists the edits).
- **The sources did not find** a crouched human's ankle stiffness, the leg's stiffness against a centre-of-mass shift
  at depth, or any measured surfing rail, centre of pressure or toe/heel data (§3).

## 13. Where everything is

- **This folder** (`docs/research/stability/deep-lean/`): `BRIEF.md`; `REGISTRATION.md` (`9c32c45d`, before any
  counterfactual; addendum 1 `32179667` after CF-A, before the fix; addendum 2 `34e756e7` after the fix's bench, before
  any full report; their times corrected in `774891b9` and `30d6daff`); this README; `sources.md` (the research agent's
  report); `lean-probe.ts` (3.8b's twist probe with `DIP`, `copX`, `lLen` and `ankleLever` in `RIDER_KEYS`); `tools/`
  (`chain.py`, `paired.py`, `lever.py`, `bounds.py`, `side.py`, `lines.py`, `compare.py`, `load.py`, `samerows.py`,
  `report_on.py`, `same.py`, `queue.py`, `controls.sh`, `full-on.sh`, `full-body.sh`); `byte-check.txt`.
- **The code:** `src/physics/AttachedRider.ts` (`ankleLever`, `ANKLE_LEVER_TALL`, `ankleLeverScale`, the two guarded
  uses in `predictiveBank` and `coupleStanding`, `leverWeights`), `src/physics/predictiveBalance.ts`
  (`DesignWeights.ankleLever`, `ankleLeverAt`, `ANKLE_LEVER_HEIGHT`, `plantAt`'s option, `scheduledDesign`'s `lever`),
  `src/physics/wobbleKnobs.ts` (the knob `ankleLever`), the plumbing (`RideSession.ts`, `SurfZoneSimulation.ts`,
  `SurfZoneRunner.ts`, `PhysicalMode.ankleLeverSwitch`, `main.ts`'s online pin, `scripts/stability-ride.ts`'s
  `RIDER_KEYS`), and `src/physics/ankleLever.test.ts`.
- **The raw rows** (`<scratch>/38c/`, `<scratch>` =
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`):
  - `runs/<run>/big_s{1,2,3}.jsonl` (+ `.log`, `rides.jsonl`, `report.md`) for `ctl-braced`, `cfA-lever`, `cfB-design0`,
    `cfD-dip` (and `cfD-dip-tw`, the same rows with braced's twin rows added for the labels), `fix-on`; `runs/today36z`,
    `runs/braced38a` and `runs/today` link 3.8a's;
  - `full-off/`, `full-on/`, `full-body/`: the full reports' rides, `rides.jsonl` and `report.md`; `byte.txt`;
  - `twprobe/`: the test wave's two new regressions re-ridden with the probe (`catch_{crouch_straight,none_right}_{braced,on}`)
    and seed 1's Snap right (`big_s1_snap_{braced,on}`), braced and `on`;
  - `out/` (every reader's output); `bin/` (`probe.mjs` from `9c32c45d` for the control and the counterfactuals,
    `probe2.mjs` from `774891b9` for the fix); `rep/` (the report's bundles, from `774891b9`).
- **Recompute:** `EXTRA='<the run's address>' python3 -I tools/lines.py runs/<run>`; `python3 -I tools/chain.py
  runs/<run>`; `python3 -I tools/paired.py runs/braced38a [runs/<deep run>]`; `python3 -I tools/report_on.py full-<arm>
  <baseline-full.json>`; `python3 -I tools/samerows.py runs/ctl-braced runs/braced38a`.

## 14. The coordinator's review (Claude Opus 5.5, 2026-12-01, about 19:45 UTC)

*Read with my own readers, written from the rows and not from `tools/`: `review/p7c.py` (the lines per stance and run),
`review/p10.py` (the chain, the pairs and the board's step), `review/p11.py` (the switch-off report, line 4 and the
regressions) and `review/p12.py` (the braced control).*

### 14.1 Reproduced

- **§2 and §5.2, every cell**, for braced, `on`, `body` (CF-A), CF-B and CF-D. That covers:
  - balance falls inside and after the steer;
  - lasting rides, and rides lost against today and against braced;
  - H against today and against braced, with pairs, up and down;
  - the H of every ride still up;
  - the gap to the run's own tall and to braced's tall.

  All are equal, and §5.1's rule 9 lines follow from them.
- **§1.1 and §1.2, from the rows.** In every window and pair count these are equal: the aim's bank, the ankle's rest, the
  body on its deck, cPA, the load, M, the bank, the rail, the yaw rate and the heading. e is within 0.3° (I take ride
  medians where §1.1 takes every frame), and cH is within 0.02 m.
- **§1.3.** The rail binned by M is within 0.4°, and a few frames, in every cell.
  - **The fit of M on lL·cPA**, on my frame set (tS 1.0–2.5, attached and standing, 8.5–10.5 m/s): slope 1.05 / 1.09 /
    1.12 and r 0.80 / 0.90 / 0.95 (tall / Compress / tuck).
  - The README has 0.72–0.88 and 0.77–0.85, on its own set. The claim holds on both.
- **§1.5's arithmetic checks:** the ratios to m g L, the net stiffness per metre and the static millimetres.
- **§6 and §7:**
  - The switch-off full report is identical to `baseline-full.json` in 227 of 227 rides, every field.
  - `ctl-braced` equals 3.8a's `fix-braced` in 106,189 of 106,189 f, o and w rows.
  - Line 4 by group equals §6.1 and §6.3: Medium 14 / 16 / 17 / 17, his way 0 / 2 / 3 / 3 (today / braced / `on` /
    `body`).
  - The regressions are 16 rides (braced), 22 rides on 25 lines (`on`) and 26 on 28 (`body`), by the report's own rule:
    a balance fall now, after a fall of any cause in the baseline. My first count used only balance falls in both, and
    missed `big:s3:w3:snap:left`.
- **The code** (`git diff fe5dacfe bb4b4f55 -- src`):
  - the ankle's spring and damper are scaled in the torque and in the solve's diagonal;
  - `on` adds the picture's ankle, by the same law, at each knot;
  - the switch is off by default and pinned off online, and the knob sits at its identity;
  - no motor, bound, gain weight or sense changes (rule 2).

### 14.2 Notes

- **The picture's law is close to the body's, not the same.** The body scales by the leg's length now over 0.846 m.
  The picture scales by the stance table's height over 0.84 m.
- **The strict 0.25 s rule, again.** Under `CLAUDE.md`'s "0.25 s or more", `on` has one more regression:
  `tw-catch:snap:straight` falls exactly 0.25 s sooner (3.42 against 3.67 s). No verdict changes. The reading is
  Vicente's, open since 3.8b.

### 14.3 One correction: the order of the first two causes

- **The rail's gap opens at tS 1.75–2.0**: Compress −11.3°, the tuck −12.8° (§1.2).
- **In that window the deep weight sits as far inside as tall's, or further:** cPA +0.015 / +0.001 m, e +3.1 / +3.9°.
  The deep feet carry 99–111 N less.
- **So, when tall's board goes over the step, the deep moment is short because of tall's load.** Tall's knee drop is
  being caught (cause 2). It is not short because the deep weight sits fewer metres in.
- **Fewer metres is the shortfall around that window:**
  - before it, at tS 1.5–1.75: −0.024 / −0.027 m, with the rails within 0.5–2.6°;
  - after it, at tS 2.0–2.25.
- **So the two causes are one mechanism in two phases,** and neither alone closes the gap.
  - The dip (CF-D) gives Compress tall's moment and rail through tS 2.0, and +1.9°.
  - A softer body (CF-A) gives the deep moment tall's through tS 1.75 and +5.9°, while tall gains +7.3°.

  I would rank them together.
- **The conclusion does not change.** The deep turn's gap is in what the balance asks and holds (the lean in degrees)
  and in the drop's timing. It is not in the body's physics.

### 14.4 The verdict

- **No arm passes rule 9.** `on` misses lines 2, 3 and 4. `body` misses lines 1, 3 and 4.
- **`on` gives the steadiest set of Big turns measured** (10 / 6 / 4). But it turns no faster, and it falls more at the
  slow end of a ride, which is his rule 5's regime. I do not offer it as a default.
- **`body` turns faster by about as much as D1 did** (+5.9° against D1's +5.05°). He felt D1's turn as still slow. I
  do not offer it for feel.
- **Nothing is served.**

### 14.5 What is his, and what is next

- **His rulings:**
  - whether the across ankle may follow the body's height (no source measured a crouched ankle);
  - the reading of the 0.25 s rule.
- **A technique he can try today, with no change:** let go of Compress just before steering, and press it again about
  0.2 s into the turn. CF-D: +1.9°, 7 balance falls against 9. It fits his Ruling C: Compress stays held, and a dip is
  an addition.
- **Next (rule 8, the coordinator's to plan):** what the balance asks the deep stances for.
  - Ask for the lean in metres, not degrees: about 1.5× the angle in Compress and 2.1× in the tuck.
  - Keep the drop's timing beside it.
  - Handle the return after the release, where 3.6u's B and 3.6w went over.
  - Judge it by rule 9 and his ride.

  The dispatch waits for the read of his recording of D1 (2026-12-01, 19:37 UTC).
