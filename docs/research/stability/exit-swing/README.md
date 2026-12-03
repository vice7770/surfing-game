# 3.8w: the swing back after a faster turn, logic or physics

*The builder (Claude Opus 5.5), surfer track, 2026-12-03, written from about 16:07 UTC. Branch `claude/exit-swing` from
`claude/quick-lean` `1c0c0691` plus the brief `ad783c36`. Registration: `REGISTRATION.md`, pushed at 15:55 UTC (`78e11ee6`),
before any ledger value was read. A read round: saved rows only, no game process, no rerun, nothing in the game changed. Every
claim is marked **[M]** measured or **[I]** inferred. Parts marked "not registered" were added after the registered read.*

> **Status:** done. By the registered rule the answer is LOGIC (11 of 16 pairs), but the rule fails its own sanity check: the
> rides that do not fall sooner class the same way (62 of 88). Read by phase, the ledgers say the swing back is the water's
> (the fins), it starts before the release, and the falls are decided later, in the return at 2–6 m/s, by the hull and the
> pair's weight. No different decision in the code makes the faster entry's swing. One exception, on the dry legs' flip ride:
> there the release sets off the balance's own 3 Hz wobble at 7 m/s, which is a matter of the balance's design (3.6e's ring).

## 0. The answers

1. **What drives the harder swing back?** [M; the class I]
   - **By the registered rule (W1, REL to REL + 0.5 s): LOGIC on 11 of 16 primary pairs** (PHYSICS 2, MIXED 2, no window 1).
     That meets the 2/3 bar. **I do not stand behind it** (§3):
     - the comparison pairs, which do not fall sooner, class LOGIC at the same rate (62 of 88);
     - its roll test splits the ankle into a commanded and a passive part, and those two parts are large and opposite (the
       joint follows its command), so the split is not a cause;
     - its yaw test is met by the hips' active torque, which mostly turns the upper body, not the board.
   - **What the ledgers show instead** (§4–§6, not registered):
     - **The yaw swing is the fins.** From the release to the board's least rail, the fins give −10.4 to −13.0 N·m·s
       toward the outside of the turn on the four Medium rides where the board crosses its rail. The rails give −0.5, the
       hull's pressure −0.4 to −5.6. The rider's coupling holds the board the other way (+13 to +17). The hips command
       −27 to −32 N·m·s, but the whole twist torque on the board is +5 to +7: the upper body takes it. Base and arm alike.
     - **The ask after the release is today's.** The lean asked differs by at most 0.58° between arm and base on the
       braced Medium pairs (0.00 to 0.78° on the others but one).
     - **The faster entry's board starts leaving its rail before the release.** On the 7 braced Medium pairs its roll drops
       3.3° more over tS 1.8–2.0 (7 of 7) and it rolls off 12.5 deg/s faster at REL (6 of 7). On the comparison pairs, the
       other way (+10.6 deg/s, 3 of 13).
     - **The swing is only a little larger; the return is much larger.** The least rail is 1.9° lower (5 of 7) and the
       least yaw rate 8 deg/s lower. But the board then rolls back onto the old rail 29.1° further (comparison −11.5°).
     - **The falls go over the inside of the turn just made**, 25 of 30 arm falls across all sets and checks, with the stick
       centred. On the braced Medium rides the body is 7 to 16° ahead of the force line in the last second (base −0.4 to
       +7), at 2.2–5.6 m/s.
   - **So: mostly physics.** The fins swing the board as it leaves its rail. The slow board then cannot carry the leaned
     pair back over its rail. The release that starts it is the same code as today's.

2. **Does the state at the release predict it?** [M]
   - **3.8d's rule (M ≥ 70 N·m and roll ≥ 25° at tS 2.0, outcome a balance fall in (2.0, 3.5)):** 7 hits, 17 misses, 6 false
     alarms, 175 correct rejections over the five sets. To the hold: 8 hits and 73 misses. It catches none of the Medium
     his-way falls (0 of 54).
   - **The best single rule on the braced rows** is vS ≥ 11.63 m/s (fit J 0.66). On the test rows (the dry and the held-out
     together) it scores 8 hits, 6 misses, 2 false alarms (3.8d's: 3, 11, 5). But on the held-out seeds it catches none of 3 (3.8d's: 1). By the registered test it
     is **not better**. [I] It is a wave's identity: the dry rows share seeds 1–3 and the fast waves `s2:w10` and `s3:w13`.
   - [M, a post-hoc look only] Of the candidates, the balance's own predicted moment pM ≥ 84 N·m scores best on the test rows
     (12 hits, 2 misses, 10 false alarms). It was not the registered choice.

3. **The dry legs' flip on `big:s3:w6:compress:left`** [M; the reading I] (§7):
   - All four ride at about 7 m/s. A0 falls at 2.55 s, U3 lasts (lowest reserve 0.39), Ad lasts (0.16), Pd falls at 2.35 s
     (0.04). These are falls at the release itself, not in the slow return.
   - The faster entries reach the release turning faster: U3 +40 against A0 +28 deg/s; Pd +76 against Ad +52.
   - **Here the swing back is the first half of a wobble.** The yaw rate and the hips' command change sign every 0.1–0.2 s
     (about 3 Hz). Ad: −30, +33, −5, −115, +51, +75, −98 deg/s from tS 2.2 to 2.9, and it lasts. Pd: +28, −116, −73, and it
     falls. A0: +66, −15, −130, and it falls. U3 never passes −33 and lasts.
   - **The dry legs start it sooner.** Their ankle command acts at once at the release: the rest −9.1° (Ad) and −12.0° (Pd)
     toward the turn at tS 2.0–2.1, against +0.6° and −1.1° braced. Their first swing comes 0.2 s sooner (tS 2.2–2.3 against
     2.4–2.5).
   - The two pairs' differences first part in sign on the commanded deck roll at tS 1.9–2.0 (Pd − Ad −39.6 rad/s²,
     U3 − A0 +15.7), then on the water's roll at 2.1–2.2, then on yaw, moment and rest at 2.3–2.4.
   - [I] So the flip is in whether the release sets off the balance's wobble, and how soon. On the dry legs the faster entry
     wobbles harder; on the braced legs it wobbles less than the base. This is the ring 3.6e found (the shipped design closed
     on the fitted board rings at 2.5–2.7 Hz), a design–plant matter, not the slow return.

4. **If it is logic: the code.** Not the answer here, but these are the two places a design would act (§8):
   - the ask's return, `AttachedRider.prepareBank`, `src/physics/AttachedRider.ts` lines 4519–4537 (`own` is 0 once the
     stick is centred, and `this.leanAsked += …` runs it there at `leanPace`, LEAN_IN_RATE 1.4 rad/s, line 701);
   - the balance's ankle and hips commands, lines 4888–4889 (`heldAnkleRaw`, `heldTwist`) and 4901 (`ankleRest`).
   - For the flip ride's wobble (question 3), the place is the balance's design itself (`PredictiveController`, 3.6e's ring),
     not a line of the release.
   - Two designs for a later round, not built: (a) start the ask's return when the board's turn ends (its rail starts
     coming off while the stick is still held), not when the stick is centred; (b) on the slow board after a turn, ask the
     balance to roll the board flat with the body, rather than counter-steer under a body that leans in.

5. **If it is physics: the term, and what to ask the advisor** (not asked here) (§9):
   - the fins' yaw moment as a carving board leaves its rail at 5–8 m/s;
   - the hull's roll righting and the turn's pull on a slow board (2–6 m/s) rolled 20–45° under a 73 kg rider leaning in.

## 1. The rows

| set | arm vs base | legs | rows | primary pairs | comparison pairs |
| --- | --- | --- | --- | --- | --- |
| U-m8 | U3 vs A0 | braced | Medium seeds 1–3, his way steered (`38v/ref/m8`) | 7 | 13 |
| V-m8 | Pd vs Ad | dry | the same waves (`38v/runs/m8/Pd`, `38v/ref/m8/Ad`) | 4 | 16 |
| U-b1 | U3 vs A0 | braced | Big seeds 1–3, Compress turns (`38v/ref/b1`) | 1 | 26 |
| V-b1 | Pd vs Ad | dry | the same (`38v/runs/b1/Pd`, `38v/ref/b1/Ad`) | 3 | 24 |
| H-b1 | P vs A0 | braced | Big seeds 4–5 (`38v/runs/h/b1`) | 1 | 9 |
| check D-b1 | 3.8d's M vs braced (3.8a) | braced | `38d/runs/{M,braced38a}` | 4 | 24 |
| check W-b1 | 3.8m's A1 vs A0 | braced | `38m/runs/b1/{A1,A0}` | 5 | 22 |
| check B-36u | 3.6u's B vs off | shipped Nov 29 | B: 3.6u's scratch; off: 3.6t's off rows (3.6t showed them equal to 3.6j's off) | 5 | 10 |

- [M] The primary pairs: the arm's balance fall comes after tS 2.0 and 0.25 s or more sooner than the base's (or the base
  lasts). On m8 this gives 3.8v §7's 7 (U3) and 4 (Pd) rides exactly.
- [M] The checks' probes have no `r` row (it came in 3.8o), so their deck roll by source is absent. Their yaw ledgers and
  states are read.
- Readers: `tools/` (`rows.py`, `sets.py`, `signs.py`, `swing.py`, `classes.py`, `phases.py`, `amps.py`, `before.py`,
  `modes.py`, `state.py`, `flip.py`, `series.py`). Outputs: `out/`. Raw rows are read only; a cache of the parsed rides is in
  `<scratch>/38w/cache/`.

## 2. The sign checks (`out/signs.out`, `big:s2:w10:compress:left`, A0) [M]

- **Yaw:** the ledger's total against 0.449 kg·m² times the change of the board's world yaw rate: correlation +0.956,
  slope +0.91. `f.yaw` is the board's yaw rate in deg/s (ratio 1.000). + is the nose to the board's left, so × sd is toward
  the turn.
- **The board-alone roll ledger:** its total / 0.026 against the change of the board's roll rate about its long axis:
  correlation +0.988, slope +0.97. + lifts the left rail, so × (−sd) is toward the turn. The probe's `roll` is −p (slope −1.005).
- **The deck's roll by source (`r.dk`):** the whole-ride correlation with −dp/dt was only −0.14. Frame by frame it matches
  to 0.1–0.5 rad/s² on frames solved whole (`apt` = 0) and departs on frames with substeps solved apart (for example tS 2.30:
  dkT −29.9 against −8.4). **Correction:** every deck read uses frames with `apt` = 0 only, as the registration's §5 says,
  and each table prints the share of frames solved apart.
- **The twist:** `w.twT` equals the twist's reaction impulse `jTw / sH` (−54.4 against −55.5 at tS 2.4). By `coupleYaw`
  (τ_b = τ_a + kθ + cθ̇ on the board) a + active torque turns the board's nose to its left, so × sd is toward the turn.
- **The ankle:** τ = 800 (bank − roll − rest) + damping (`setAnkle`, line 4908). The probe's `w.aRest` equals `o.aRest`.

## 3. The registered read (`out/swing-*.out`, `out/classes.out`) [M]

| | LOGIC | PHYSICS | MIXED | no window |
| --- | --- | --- | --- | --- |
| primary, W1 | **11** | 2 | 2 | 1 |
| primary, WF | 13 | 2 | 0 | 1 |
| comparison, W1 | **62** | 7 | 9 | 10 |
| comparison, WF | 65 | 2 | 11 | 10 |

- By set (W1, primary): U-m8 7 LOGIC; V-m8 2 LOGIC, 1 MIXED, 1 none (`med:s3:w6:hisway:left` falls at 2.12 s); U-b1 1 MIXED;
  V-b1 2 LOGIC, 1 PHYSICS; H-b1 1 PHYSICS.
- On U-m8 the yaw test made all 7 LOGIC: the hips' active torque is 10.2 N·m further toward the outside in the arm (median,
  6 of 7), against a water difference of +2.9 N·m. The roll test agreed on 4 of 7.
- **The registered answer is LOGIC (11 of 16 ≥ 2/3).**
- **Why I do not stand behind it** [M for the numbers; I for the judgment]:
  1. **It does not separate.** The pairs that do not fall sooner class LOGIC at 62 of 88. A rule that marks most faster
     entries LOGIC whether or not they fall says the arm's commands differ, not that they cause the falls.
  2. **The ankle split is not causal.** Its commanded part (−800 × rest) and its passive part (800 × (bank − roll) and the
     damper) are large and opposite. On U-m8, from the release to the least rail, they move the deck's roll rate by −20 to −28
     and +24 to +31 rad/s, for a net of +0.1 to +0.6. On the flip ride's bins they are ±200 to ±750 rad/s². The joint follows
     its command. Which half is "the driver" is not something a static split can say.
  3. **The yaw test reads the wrong torque.** The hips' active torque is −27 to −32 N·m·s over the swing, but the whole twist
     torque the board receives is +5 to +7 (§4). The rest turns the upper body.
- The checks (D-b1, W-b1, B-36u) have no deck read, so the rule gives MIXED on every pair (yaw only).

## 4. The swing, read by phase (not registered; `out/phases-prim.out`, `out/before.out`, `out/amps.out`)

*Phase 1 is the release to the board's least rail within 1 s. Phase 2 is from there to 0.25 s before the arm's fall. "Toward
the turn" is +.*

**The yaw on the board, phase 1, the four braced Medium rides that cross their rail** (`med:s2:w11` and `med:s2:w2`, both
sides) [M]:

| | fins | rails | hull pressure | rider's total | hips' active | whole twist on the board |
| --- | --- | --- | --- | --- | --- | --- |
| A0 (N·m·s) | −10.4 to −11.7 | −0.5 to −0.6 | −3.0 to −5.6 | +13.6 to +17.3 | −29.3 to −31.5 | +4.7 to +5.4 |
| U3 (N·m·s) | −11.4 to −13.0 | −0.5 to −0.6 | −0.4 to −2.3 | +12.9 to +14.9 | −27.4 to −29.9 | +5.7 to +6.8 |

- [M] The fins carry the board's yaw out of the turn, the same size in both. Across U-m8's primaries the median fins
  impulse is −11.0 (A0) and −11.5 (U3).
- [I] The fins answer the board's slip and yaw rate as its rail lets go: that is the water.

**Before the release** [M]:
- U-m8 primaries: the roll falls 3.3° more over tS 1.8–2.0 (7 of 7) and the roll rate at REL is 12.5 deg/s further off the
  rail (6 of 7). The comparison pairs: −0.8° and +10.6 deg/s (3 of 13).
- At REL the arm also turns slower (−4.9 deg/s, 7 of 7), is slower (−0.28 m/s, 7 of 7), and its hips command 11.9 N·m more
  toward the outside (6 of 7).
- H-b1's lost ride (`big:s4:w3:compress:left`): with P the board is already flat at REL (rail −0.2° against 20.6°) and
  rolling off 86 deg/s faster.
- [I] The quicker lean-in makes the turn peak sooner. The board starts leaving its rail while the stick is still held, and the
  release finds it already on the way out. This agrees with 3.6p (the release state is set during the steer) and 3.8d (the
  limit is needed before the release).

**Swing and return, arm − base, U-m8** [M]:

| | least rail | its time | least yaw rate | the return (greatest roll back onto the old rail) |
| --- | --- | --- | --- | --- |
| primary (7) | −1.9° (5 lower) | −0.10 s (4 sooner) | −8 deg/s (5 lower) | **+29.1°** |
| comparison (11) | +0.3° | 0.00 s | −2 deg/s | −11.5° |

V-m8: the return +9.9° (primary) against −0.9° (comparison).

## 5. How the falls go over (not registered; `out/modes.out`) [M]

*A: over the inside of the turn, the board never off its rail after REL. B: over the inside after the board came off its rail
(the swing, then the return). C: over the outside.*

| set | A | B | C |
| --- | --- | --- | --- |
| U-m8 (U3) | 2 | 4 | 1 |
| V-m8 (Pd) | 2 | 1 | 1 |
| U-b1, V-b1, H-b1 (U3, Pd, P) | 2 | 2 | 1 |
| **faster entries, all** | **6** | **7** | **3** |
| D-b1 (3.8d's M) | 3 | 1 | 0 |
| W-b1 (3.8m's A1) | 5 | 0 | 0 |
| B-36u (3.6u's B) | 3 | 0 | 2 |

- [M] Inside falls (A or B): 25 of 30; outside (C): 5.
- [M] The faster entry's B falls on Medium come 1.5–2.2 s after the release at 2.2–5.6 m/s. The Big A falls of the checks
  come either 0.5–0.9 s after the release at 7–12 m/s, with the board still on its rail (rail +24 to +42° at its least), or
  2.3–2.8 s after at 3–5 m/s.
- [I] So "the swing back" is not one path. The deeper leans of 3.8d, 3.8m and 3.6u mostly go over without the board ever
  leaving its rail. The quicker lean-in's Medium falls swing first and fall in the return.
- [I] 3.8m's A1 (the wetter rail, which rights the board less) never swings: 5 of 5 are A. That fits the hull's righting
  being what takes the board off its rail at the release.

## 6. The return (not registered; `out/phases-prim.out`, `out/series-U-m8-s2w11L.out`) [M]

- **The body against its pull, the last second before the fall** (U-m8, the six inside falls): U3 +7.4 to +16.3° ahead of the
  force line; A0 −0.4 to +7.1°.
- **The deck's roll, phase 2** (U-m8, the six inside falls, rad/s of roll rate): the ankle's commanded part +13 to +37 toward
  the turn (A0 −4 to +10), the water −19 to −41 (A0 −5 to +3).
- **The body's own lean by source** (one ride, U3 `med:s2:w11:hisway:left`, tS 2.9–3.45, rad/s²):
  - the leg load +103 to +191 and gravity +6 to +17 lean it in;
  - the hull's pressure −90 to −166 and the ankle −14 to −29 lean it out.
- [I] In the return the rider's ankle works in the right direction on the body, standing it up. Its reaction rolls the
  board further onto the old rail (the counter-steer that 3.6p's sign note describes). At 2–6 m/s the turn this makes cannot
  catch the body, and the pair rolls over together. This is 3.8h's slow end: "he falls when still leaning as it slows".

## 7. The flip ride (`out/flip.out`) [M]

| | A0 (braced) | U3 (braced, = P) | Ad (dry) | Pd (dry) |
| --- | --- | --- | --- | --- |
| fate | falls 2.55 s | lasts (lowest 0.39) | lasts (0.16) | falls 2.35 s (0.04) |
| yaw rate at tS 2.0–2.1 | +28 | +40 | +52 | +76 |
| ankle rest at tS 2.0–2.1 | +0.6° | −1.1° | −9.1° | −12.0° |
| ankle rest's peak toward the turn, tS 2.0–2.3 | −11.0° (2.2–2.3) | −4.8° (2.2–2.3) | −9.1° (2.0–2.1) | −12.0° (2.0–2.1) |
| yaw rate by 0.1 s bin from tS 2.2 (deg/s) | +66, −15, −130, falls | +44, +9, −30, −21, −25, −33, then −13 to −6 | −30, +33, −5, −115, +51, +75, −98, −65 | −116, −73, falls |
| hips' command over the same bins (N·m) | −17, −99, −25, +97 | −16, −47, −27, −14, −36, −31 | −24, +5, −88, −55, +75, −84, −89, +17 | −61, +85 |

- The speed is 7.0–7.5 m/s throughout. Pd's ankle torque reaches +249 N·m at tS 2.3–2.4, with its reserve at 0.08.
- [I] On this ride the fall comes at the release, not in the slow return. The swing back is the first half of a wobble at
  about 3 Hz, in which the yaw rate and the hips' command change sign every 0.1–0.2 s. The dry legs set it off 0.2 s sooner.
  Ad rides out two swings of −115 and −98 deg/s; Pd falls on its first. This is the balance's ring that 3.6e found (2.5–2.7 Hz
  with the shipped design on the fitted board), so on this ride the cause lies in the loop, a design matter. It is one ride.

## 8. The code (for question 4)

- **The ask's return:** `AttachedRider.prepareBank`, `src/physics/AttachedRider.ts` (this branch, `02611e6c`):
  - 4519: `const own = Math.max(-most, Math.min(most, wantOwn));` — 0 once the stick is centred;
  - 4524: `const towardOwn = (own - this.leanAsked) * (1 - Math.exp(-h / REFERENCE_TIME));`
  - 4537: `this.leanAsked += Math.max(-pace * h, Math.min(pace * h, towardOwn));` — the return at `leanPace`
    (LEAN_IN_RATE 1.4 rad/s, line 701).
- **The balance's commands:** 4888–4889 (`heldAnkleRaw = -predictor.raw[0]`, `heldTwist = -u[1]`) and 4901
  (`ankleRest = human.lagRest(h, lean, ankleRestRate)`), then `setAnkle` (4908).
- [M] The ask after the release is the same in arm and base (§0.1), so line 4537 makes the same return in both.
- **Designs for a later round** [I], not built:
  - (a) **The return starts when the turn ends.** Start the ask's return when the board's rail starts coming off while the
    stick is still held (or its yaw rate peaks), not when the stick is centred (lines 4519–4537). This acts on what §4 found:
    the faster entry's board leaves its rail before the release.
  - (b) **A flat return on a slow board.** After a turn, below about 6 m/s, have the balance roll the board flat with the
    body rather than counter-steer under a body that leans in (the ankle's command, lines 4888–4901). This acts on §6. It may
    fall foul of "Physics decides" for the slowest rides, which is his call.
  - 3.6p and 3.8i already showed that a faster or slower return of the ask alone saves no fall. Neither design is that.

## 9. For the water-physics advisor (not asked here)

1. **The fins' yaw as the rail lets go.** After a Compress carve at 5–8 m/s, as the board's rail comes off, the game's fins
   push the nose out of the turn by −10 to −13 N·m·s within 0.35–0.6 s (about −25 N·m mean). The rails give −0.5 and the hull
   −0.4 to −5.6. Is that the size and the share a thruster's fins give on a real rail release?
2. **The slow board's righting.** A board at 2–6 m/s, rolled 20–45° under a 73 kg rider leaning in, with the stick centred:
   the game's hull rights it by −19 to −41 rad/s of roll rate over 1–2 s, and the pair still rolls over. 3.8m's answer said the
   shipped hull rights 1.5–3 times too hard. Would a real board here right it even less, so that going over is physical? Or
   would the turn's pull at that speed catch the rider?
3. **The release with less righting.** 3.8m's A1 (`?railWet=on`) never swings back; its falls go over the inside with the
   board on its rail. Is that what the corrected righting should give?

## 10. For Vicente

- When the quicker lean-in makes you fall after a turn, it is not a new decision in the game.
- After a quick turn, the board starts to come off its rail before you let go.
- When it comes off, the fins swing the nose back out. That is the water. It happens on every turn; the quick one only a
  little more.
- The falls come later, 1.5 to 2 seconds after you let go. The slow board rolls back onto its old rail and he goes over the
  inside.
- At that speed he leans in further than the turn can hold. His ankles try to stand him up, but the board is too slow.
- The rule from 3.8d (a big lean when you let go) does not predict these later falls.
- On one big wave, letting go sets off a quick wobble. With the dry legs it starts sooner. Whether he falls depends on how
  big it gets.
- Nothing in the game changed.

## 11. The edits How the Surfer Moves needs (the page is on `claude/ride-everything`)

1. **`prepareBank`, the `?entryPace` item (line 437):** replace "when the board swings back harder, not at the start (3.8v)"
   with "after the board swings back and then rolls back onto its old rail at low speed; the swing itself is the fins'
   answer as the rail lets go, and the board starts leaving its rail before you let go (3.8v, 3.8w)".
2. **The 3.8u/3.8v item (line 1058):** add "3.8w: those sooner falls come in the return, 1.5–2 s after you let go, at 2–6 m/s,
   over the inside of the turn."
3. **"What goes wrong" / the release findings (near line 1271):** add "3.8w: falls after a turn go over the inside in 25 of 30
   cases. Deep leans (3.8d's M, 3.8m's A1, 3.6u's B) mostly go over with the board still on its rail; the quick lean-in's
   Medium falls swing back first and go over in the return. The swing back is the fins' yaw as the rail lets go; the rider's
   hips push goes into the upper body."
4. **3.8d's state-at-release rule, wherever the page quotes it:** add "On 3.8u–3.8v's rows it catches 7 of 24 falls within
   1.5 s of the release (6 false alarms in 181) and none of the later his-way falls (3.8w)."
5. **"What is open":** add "**3.8w**: the swing back after a faster turn is mostly physics (the fins, then the slow board's
   righting); the ask's return is today's. Two designs are named (the return starts when the turn ends; a flat return on a
   slow board) and three advisor questions."
- No function or line the page names moves. No number it quotes is measured again.

## 12. What is his to decide, and the coordinator's

- **Whether to try a design** from §8, (a) or (b), or to ask the advisor §9's questions first. Scope is his.
- **Rule 5 and "Physics decides".** The return falls come at 2.2–5.6 m/s. Those below 3 m/s fall under "Physics decides"; the
  rest are his to read under rule 5.
- **The registered answer.** By the rule I registered, the answer is LOGIC. I report it as registered, and I give my reasons
  for not standing behind it (§3). The coordinator decides which the record carries.

## 13. What is not done

- **No counterfactual.** No run with the ask, the ankle or the hips held at the base's after the release. That is the direct
  test of logic against physics. It needs a probe what-if (as 3.8o's amendment A1), which this brief did not allow.
- **No rerun:** every field was in the saved rows.
- **The checks have no deck read** (no `r` row in 3.8d's, 3.8m's or 3.6u's probes), so their roll attribution is absent.
- **3.6u's base** is 3.6t's off rows (3.6j's off has only its test-wave rows left). I did not re-verify 3.6t's equality.
- **The phase reads (§4–§7) were not registered.** They were written after the registered read and are labelled so.
- **The body's own lean by source (§6)** is read on one ride.

## 14. Where everything is

- **This folder:** `BRIEF.md`, `REGISTRATION.md`, `README.md`, `tools/`, `out/`.
- **Recompute:** `cd docs/research/stability/exit-swing`, then:
  - `python3 -I tools/swing.py <set>` (sets: U-m8 V-m8 U-b1 V-b1 H-b1 D-b1 W-b1 B-36u), `classes.py`, `phases.py`, `amps.py`,
    `before.py`, `modes.py` (the same set names);
  - `state.py`, `flip.py`, `signs.py` (no arguments).
- **Scratch:** `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38w/cache/`
  (parsed rides; rebuilt from the raw rows when absent).

— Claude (*builder, surfer track*), 2026-12-03

## 15. The coordinator's review

*Claude Opus 5.5, coordinator, surfer track, 2026-12-03, written from 16:13 UTC. My readers are `w_spot.py` and `w_own.py` in*
*`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38v-review/`.*

**Verdict: not settled.** The question was logic or physics, and this round does not answer it.
- **The registered rule does not separate.** It classes LOGIC on 11 of 16 primary pairs, and on 62 of 88 comparison pairs too.
- **The direct test was not run.** That test would hold the rider's commands at the base's values after the release.
- **What the round does show** (§15.2): on Medium waves his way, the faster entry mostly brings the base's own roll-over after
  the release sooner. It does not bring a new kind of fall.

### 15.1 What I checked

**`w_spot.py`: one ride, `med:s2:w11:hisway:left` (3.8u's m8), from the raw `o` rows.** The yaw impulse from REL 2.0 to the least
rail:

| Arm | Fins | Rails | Hull pressure | Rider's coupling | Least rail |
| --- | --- | --- | --- | --- | --- |
| A0 | −11.43 | −0.57 | −5.41 | +16.82 | −1.8° at +0.57 s |
| U3 | −12.47 | −0.57 | −2.08 | +14.56 | −5.3° at +0.45 s |

Impulses are in N·m·s.
- These reproduce §4's FOILS and HULL to within one frame. The builder's window is one frame longer.
- U3's state at its fall −0.25 s: roll 43.4°, bank 44.7°.

**A correction to §4 and §0's "body ahead of its force line".**
- **The bug:** `phases.py` reads the base over the arm's frames (`F = min(Fa, Fb)`), as its docstring says. So the base's "F−.25"
  line and its "last 1 s" sit before the base's own fall.
- **Read before its own fall** (`w_own.py`, the builder's helpers unchanged, U-m8's 7 primaries):
  - 5 of 7 base rides fall over the inside, just as U3's do: roll 30–50° at their own fall −0.25 s.
  - Their bodies are +2.9° to +9.4° ahead of the force line in their own last second, against U3's +7.4° to +16.3°. §0 has
    −0.4 to +7.1 for the base.
  - The other 2 base rides fall to the outside (roll −76° and −49°).
  - On one of those (`med:s3:w12:hisway:left`), U3 changes the side: U3 goes over the inside.
- **So the faster entry's falls on Medium are mostly the base's own fall,** 0.3–0.7 s sooner and a few degrees further in.
  [M on these 7]
- **The same caution applies** to §0's "+29.1° larger return". It is read over the same frames. I did not re-read it.

### 15.2 What I take from it

1. **No state-at-release rule predicts these falls on new waves** (§5). [M]
2. **The fins' swing after the release is about the same in the base and the faster entry.** [M on one ride; the builder's §4 on
   four] The rider's coupling holds against it in both.
3. **On Medium waves his way, the base already rolls over the inside after a turn**, at 4.5–5.5 m/s. The faster entry brings that
   sooner. [M]
   - [I] That is the slow end 3.6p and 3.8h described, and his "Physics decides" ruling (2 December) covers a board that crawls.
   - These falls come at 4.5–5.5 m/s, above a crawl. So rule 5 still counts them, and that remains his call.
4. **The dry legs' flip ride is a wobble at about 3 Hz** (§6), the balance's own ring that 3.6e found. [M on one ride] It is a
   balance-design matter on one ride, not a release mechanism.

### 15.3 What follows

- **The direct test** is a probe-only what-if, with no game change: after the release, hold the faster entry's ask, ankle and hips at
  the base's values. If the sooner falls go, the cause is logic. If they stay, the board's state decides, which is physics.
- **The advisor's three questions** (§9) are worth asking only if that test says physics.
- **Not dispatched yet.** Both candidates for his ride are ready, and his feel of them should come first.

— Claude (*coordinator, surfer track*), 2026-12-03
