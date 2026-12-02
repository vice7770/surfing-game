# 3.8l registration: the pitch ledger's datums and my predictions

*The builder (Claude Opus 5.5), round 3.8l, 2026-12-02, written 19:39–19:40 UTC, before any Canyon row and before the
glide bench's registered runs. Branch `claude/pitch-ledger`; the instrument is `6ce4b66b` plus the weight-line datum
(this commit).*

## 0. What I had seen before writing this (disclosed, so the predictions are read for what they are)

- **The unit test's cell** (`src/physics/pitchLedger.test.ts`): Compress on flat water, placed at 8 m/s and slowing
  unpushed. The feet's centre of pressure read 0.60–0.85 m from the tail, the hull's pressure centre 0.64–1.03 m, the
  local attack 6–19°.
- **The glide bench's development runs**, Compress only, braced, 10, 8, 6, 5 and 4 m/s (`explore/glide-smoke.test.ts`,
  three versions of the speed hold). The last version read, over 5–10 s: at 10 m/s the axis attack 5.7°, the feet's
  centre 0.614 m, the hull's 0.655 m; at 8 m/s 7.4°, 0.614 m and 0.659 m; at 6 m/s 12.6° ± 2.3°, 0.613 m and 0.654 m;
  5 and 4 m/s could not be held (the speed collapsed into the hump; §4.1 of the README will say how the bench treats it).
- **My own Savitsky check** at the narrow tail's beam (0.35 m) before the advisor's answer: 4.7° at 10 m/s against 3.3°
  at 0.464 m. **The advisor's answer** (`38l/advisor/answer.md`, about 19:40), forwarded by the coordinator at about
  19:38, which withdraws the brief's premise (§3 here).

## 1. The instrument's datums and signs

- **Moments** (`BoardBody.pitch`, `bankLedger.pitchMoment`): N·m, the step's mean, about **the board's own lateral axis
  through its centre of mass**, the world vector −(board +x), **positive lifting the nose** (forward × up).
- **Accelerations** (`bankLedger.pitchAccel`): the board's pitch acceleration about the same axis, rad/s², the step's
  mean, exact through `A⁻¹`; the sources partition `b`.
- **Along the board:** m **from the tail**, the board frame's z + 0.889 (the board is 1.778 m). The feet are at 0.30 and
  0.93 m, the stance middle 0.615 m. Centres are load-weighted means over the step.
- **The weight line, two ways** (the advisor's §3 datum): `Cz` the body's centre of mass along the deck's normal; `Gz`
  the line from the centre of mass along the effective gravity, `−(J/h + water)/m` (g less the body's acceleration),
  where it meets the deck. In this model the contact force passes through the centre of mass (`AttachedRider.project`),
  so `Gz` differs from the feet's centre `Nz` only by the water on the body.
- **Angles:** the attack is the advisor's: the board's velocity through the water against the board's own axis plane,
  positive with the bottom meeting the flow (`asin(−u·up/|u|)`); the chord is 2.9° steeper. The pitch is the board's
  forward axis to the local surface. `at` is the pressure-weighted local attack of each wetted patch's own face.
- **Loads:** the hull's pressure (`L`) and buoyancy (`B`) along the board's up, N; the feet's normal load (`N`) along
  the board's up, N; their shear (`S`) along the board's forward, on the board.
- **The game law** (the reference, at the advisor's suggestion): its 2D steady copy of the hull law,
  `38l/advisor/game_hull_2d.py`, run at the measured load point and the measured load.

## 2. The benches as run

- **Glide:** a planar face of still water whose angle is a slow loop on the speed (gravity's share along the face acts
  at each body's centre of mass), started flat and tilted in over 1.5 s; read 5–10 s; Compress, crouch and tall; 10, 9,
  8, 7, 6, 5 and 4 m/s; braced and `&deckHollow=dry`. The hull meets the load `W cos θ`, 0.95–0.98 W.
- **Canyon Big:** 3.8j's `b1` (1 s turn, hold 5) and `b2` (2 s, hold 6) drives, seeds 1–3, braced and dry, as variants
  of one process per seed (`pitch-probe.ts`). **Canyon Medium:** `m8` (his way, hold 8), seeds 1–3, braced and dry.
- Phases on the Canyon: straight before the steer (tS 0.5–1.0), the turn (1.0 → REL), REL → REL + 0.5 (without the
  last 0.25 s before a fall), and below 4 m/s.

## 3. The premise, corrected before any row

The brief's "1.3–1.8× nose-higher than Savitsky" and "the load 0.2–0.37 m from the tail" came from the advisor's 3.8h
answer, which **it withdrew at 19:40**: it had compared the axis attack with a flat plate 0.464 m wide. The tail rocker
(+1.2–1.9°) and the narrow wetted tail (about 0.36 m, +1.4–2.3°) put the game's law at the top of the physical band;
3.8h's attacks invert through the game's law to loads at 0.55–0.70 m. The round's first question is therefore whether
the game's trim is **above the real band at all, and where**.

## 4. Predictions

**P1, the load point.** On every steady glide frame and in every stance, the feet's centre of pressure sits at the
stance point, 0.615 m ± 0.02 m. The new rider's pitch reference follows his own felt push (`StandingBody.prepare`), so
the line of force runs through the stance point. *Seen in Compress; predicted for crouch and tall.*

**P2, the weight line.** `Cz` (along the deck's normal) sits 0.03–0.08 m behind the feet on a nose-up glide; `Gz` (along
the effective gravity) sits within 0.01 m of `Nz` (the body's water is near nothing on a straight glide).

**P3, the hull's centre.** 0.02–0.06 m ahead of the feet's centre on the glide (the drag couple, nose-down, needs the
lift ahead); 0.68–0.76 of the wetted length from the tail.

**P4, against the game law and the band** (the advisor's numbers, registered as it asks; 741 N, flat water, axis trim):
- game law at 0.615 m: 12.0° at 6 m/s (wetted 0.89 m, tail 13.7 cm deep), 6.6° at 9 m/s (tail 5.7 cm);
- game law at 0.70 m: 10.0° and 5.4°;
- the real band at 0.615 m: 9–12° at 6 m/s, 5–7.5° at 9 m/s;
- **its reading rule:** a gap of more than 1.5° between the bench and the game law at the measured load point points to
  the load point, the ankle or the rider, not to the hull law.

My own: the bench sits within 1.0° of the game law at the measured load point and load at 8–10 m/s, within 1.5° at
6 m/s, in all three stances; so **inside the band at 8–10 m/s and at its top at 6 m/s**. Tall within ±1° of Compress at
the same speed. `dry` within 0.5° of braced on the glide (the legs are dry there anyway).

**P5, the Canyon.** On the straight and in the turn the feet's centre stays within ±0.05 m of 0.615 m, and through the
turn the hull's centre and the trim are those of the game law at that load once the roll's under-wetting is counted (the
trim higher than the upright law by 1–3° at 30–45° of roll). In REL → REL + 0.5 on the slow-end rides the feet's centre
moves aft by up to 0.10 m (the body's inertia as the board slows, against the 0.5 s felt reference), and the trim sits
1–3° above the band (the advisor's slow-end estimate); with `dry` the same within 1°.

**P6, the term.** The steady level is set by the feet's centre against the hull's lift and buoyancy; the other moments
(fins, friction, the gyro, the couples) are each under 10 N·m on the straight. In the pair view the two largest explicit
moments are the pressure's and the rider's weight (`gravity`), opposite. If the trim sits above the band anywhere it is
at the slow end, and the term is (largest first) the feet's centre aft of 0.65 m, the buoyancy cap, and in turns the
geometric wetting.

**P7, the size of the prize.** Small: what-ifs only if a phase sits above the band, as the coordinator directs.

## 5. What-ifs

*Registered 20:12 UTC, after the glide bench (version 2) and the Canyon rows of §2 were read and before any
what-if row.* What the rows showed (README §4): the feet's centre sits at or ahead of the stance middle everywhere
planing (0.59–0.69 m); the trim is within ±1° of the game law at that load point when upright, and inside the band at
6–13 m/s. It sits **above** the band in two places: **(a)** rolled and loaded right after the release (b2's
REL → REL + 0.5, roll 27°, N/W 1.25: 1.4–1.9° over the upright game law at the measured load, the advisor's rolled
under-wetting), and **(b)** below about 5.5 m/s (the glide: 15.2° at 5 m/s, 17.9° at 4.5 m/s against about 11.5–13°
for Savitsky at the wetted beam plus the rocker), where the tail drafts 17–26 cm under a slab 3–5 cm thick (the buoyancy
cap). So two what-ifs, one per place, each on a term the ledger books (the buoyancy's moment and centre; the wetted
length and area). Both are probe-only knobs in `src/physics/wobbleKnobs.ts`: identity by default, read by no address,
never served; each use guarded so the shipped expression runs unchanged at identity.

**W1, `buoyColumn` = 0.55: the water column under a ventilated deck.**
- **Mechanism:** in `patchForce`, a patch whose bottom lies deeper than its own slab (draft d = surface − bottom > the
  slab's thickness) is supported by ρ g A × max(t × submerged, 0.55 d) in place of the slab's ρ g A t: the column under
  the dry deck, at Savitsky's buoyant share of the full prism (the advisor's §3, a one-point inference). Its point of
  action is the slab's, as today. Both arms; a counterfactual, not a proposal.
- **Predicted:** the glide's trim at 6 m/s −1.0 to −1.5° (the advisor's law: 12.0 → 10.7°), at 5 m/s −1.5 to −3°, at
  9 m/s within 0.3°; the feet's centre unchanged (±0.02 m). On the Canyon: below 5.5 m/s −1.5 to −3°; REL → REL + 0.5
  on the 2 s turn −0.3 to −1°; the speed kept: vS at REL + 0.5 +0.05 to +0.15 m/s and at REL + 1.5 +0.1 to +0.3 m/s
  (paired medians); the straight ride's speed within 0.1 m/s; the turn (H by tS 2.5 on the 1 s turn, by 3.0 on the 2 s)
  within ±0.5°; the falls within ±2 per stance.
- **Reading rule:** the buoyancy cap is a term of the nose-up running at the slow end if the trim below 5.5 m/s drops by
  1.5° or more toward the band with the load point unchanged (±0.02 m). If it drops by less than 0.5°, it is not.

**W2, `rollWet` = 1 − 2/π (0.363): the rolled bottom's spray root.**
- **Mechanism:** per station, where the station's lowest patch (the low rail) is under the surface by d_low, every
  patch's depth for the **bottom's wetting only** is raised by 0.363 (d_low − d): the water climbs the rolled bottom as it
  does a wedge of deadrise equal to the roll (TN 4187; Savitsky's chine offset is 2/π of the geometric one, the
  advisor's §3). It enters `patchForce`'s bottom share (pressure, friction, the wetted area) and the strip shares of
  `placePressure` (the spray-root distribution), never the buoyancy's volume. Upright it is zero (d_low − d = 0 across a
  level station). Both arms; a counterfactual.
- **Predicted:** REL → REL + 0.5 on the 2 s turn (roll 27°): the trim −1 to −2° toward the upright law, the wetted area
  +20 to +35 %; the turn phase (roll 7–12°) −0.3 to −1°; the glide unchanged (±0.1°); vS at REL + 0.5 +0.1 to +0.25 m/s
  and at REL + 1.5 +0.1 to +0.3 m/s; the turn's H within ±1°; the falls within ±2 per stance.
- **Reading rule:** the rolled wetting is the term above the band after the release if the rolled phases' gap to the
  upright law falls by 1° or more with the load point unchanged (±0.02 m). Less than 0.3°: it is not.

**Rows:** each knob alone, his address with the braced legs, Canyon Big seeds 1–3 with b1 (1 s turn, hold 5) and b2 (2 s,
hold 6) as variants of one process per knob and seed (`KNOBS=buoyColumn=0.55` or `KNOBS=rollWet=0.363`), against this
round's braced rows of the same seeds; and the glide bench with each knob. **Control:** the switch-off quick report gives
26 of 26 against the braced baseline (the knobs are in `src`). No rule 9 verdict, no full report.

**Amendment W1s** (20:40 UTC, after W1's rows, before W1s's). W1 as registered applied the column to every patch
deeper than its slab in every phase, including a board lying under a paddling rider, whose deck is under water and not
ventilated. Its Canyon rows therefore caught different waves (243 rides stood against the base's 162 on the same seeds):
its speed, turn and fall comparisons pair different rides and are not read as W1's effect (README §6). The glide's W1 rows
stand (the rider stands from the first frame). **W1s** is W1 applied only while a rider stands on the board
(`BoardBody` passes the share to `patchForce` only then): the ventilated-deck regime the hypothesis is about. Its
mechanism, predictions and reading rule are W1's. Rows: the same Canyon jobs (b1 and b2 braced, seeds 1–3, one process
per seed). Because `src` changed again, the switch-off quick report is run again against the braced baseline.
