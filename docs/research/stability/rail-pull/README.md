# 3.8x: the turn's pull on a deep rail at 4–6 m/s

*The builder (Claude Opus 5.5), surfer track, 2026-12-03. Branch `claude/rail-pull` from `claude/quick-lean` `1c0c0691` and
the brief `d783a66a`. Registration: `REGISTRATION.md`, pushed 16:34:00 UTC as `5d07a926` before any judged lab row;
amendment A (descriptive diagnostics, after the registered rows) pushed 16:38 UTC as `02b49527`. A lab measurement: nothing
changes in the game, nothing is served, no bench was run.*

> **Status (16:56 UTC):** done; measured. **The registered decision reads STOP.** The support's direction is not the main cause of a weak
> pull in the lab: turning the hydrostatic support fully onto the hull's normal (no gate at all) adds 0.01–0.09 to G on the
> cells that hold (4–49 % of the gap, mostly 10–20 %) and holds none of the 7 deep cells that are lost. No correction was
> built and no bench was run, as the brief says. What the lab names instead is below (§4).

## 1. What is on the branch

- **3.8m's `?railWet=on` board code**, ported as 3.8m's diff from `426bdc0e` (`hullForces.ts` `RAIL_WET`/`railWetShare`;
  `BoardBody`'s `railWet` option, `lifting`, `liftWetting`, `railWetRiderless`). Both files were unchanged here since that
  base. Only the board's code: the game's plumbing of the switch (PhysicalMode, main, RideSession, the rider's `railPlant`) is
  not on this branch, so the game cannot reach it [M: grep].
- **`WOBBLE.buoyUngated`** (`wobbleKnobs.ts`, read in `hullForces.ts`'s 3.3d block only): probes only, identity 0; 1 drops
  3.3d's dry-deck gate so the support turns onto the hull's normal by the planing share alone.
- **The lab** (`lab/`): 3.8m's `plant.ts` copied with two additions (`BUOYFRAME=hull`; `Hold.rollTorque` for amendment C),
  3.8m's `rollwet.probe.ts` unchanged, the split probe `railpull.probe.ts`, the debug probe `debug.probe.ts`. Reducers in
  `tools/` (`table.py`, `amendA.py`). Rows and tables in `out/`.
- **Checks** [M]: the port reproduces 3.8m's saved lab rows byte for byte on 8 cells (7 and 9 m/s × 20° and 40°, off and on);
  the amendment's runs equal the registered runs on every shared column (84 of 84 rows); `tsc -b` clean;
  `hullForces.test.ts` + `BoardBody.test.ts` 37/37; the quick stability report 26 of 26 rides identical to the braced
  baseline (§6).

## 2. The lab (3.8m's procedure)

The real `BoardBody` with a rigid 73 kg point rider 0.915 m up and 0.30 m behind mid-length (75.54 kg in all), on flat water,
towed at a held speed. After a 2.5 s straight settle the rail is reached at 80°/s and held by a constraint for 8 s with yaw and
slip free; the last 2 s are read. G = v·r / (g·tan rail). *Lost* = the slip past 30°; *steady* = the yaw rate's peak to peak
under 0.1 rad/s; else *ringing*. The split books every water force the solver applied by group, as vertical (over W) and
toward the turn's centre (over W·tan rail, so the groups' lateral shares sum to G: 0.003 on steady cells, ≤ 0.03 on ringing
ones) [M].

## 3. The lab table (`out/table.out`)

G, state (s steady, r ringing), slip (deg); "lost@t" = lost t s into the hold (0 = before it). Arms: **off** today; **wet**
`railWet=on`; **hull** 3.3d's `buoyFrame=hull` (its dry-deck gate); **free** the support on the hull's normal with no deck
gate (the direction alone).

| v, rail | off | wet | hull | free |
| --- | --- | --- | --- | --- |
| 3 m/s, 20–45° | lost@0 | lost@0 | lost@0 | lost@0 |
| 4 m/s, 20–45° | lost@0 | lost@0 | lost@0 | lost@0.4–1.5 |
| 5, 20° | 0.823 r −7.2 | 0.870 r −7.1 | 0.836 r −7.3 | 0.909 r −5.4 |
| 5, 30° | lost@2.40 | lost@1.63 | lost@2.38 | lost@2.38 |
| 5, 40° | lost@0.32 | lost@0.30 | lost@0.32 | lost@0.38 |
| 5, 45° | lost@0.27 | lost@0.25 | lost@0.27 | lost@0.30 |
| 6, 20° | 0.861 r −4.5 | 0.877 r −4.5 | 0.870 r −4.3 | 0.881 r −3.4 |
| 6, 30° | 0.866 r −7.3 | 0.865 r −7.2 | 0.887 r −7.2 | 0.916 r −5.9 |
| 6, 40° | lost@2.40 | lost@1.72 | lost@2.43 | lost@2.38 |
| 6, 45° | lost@1.80 | lost@0.93 | lost@1.03 | lost@1.82 |
| 7, 20 / 30 / 40 / 45° | 0.845 / 0.839 / 0.824 / 0.846 | 0.877 / 0.858 / 0.835 / 0.848 | 0.855 / 0.842 / 0.833 / 0.826 | 0.871 / 0.861 / 0.861 / 0.874 |
| 8, 20 / 30 / 40 / 45° | 0.824 / 0.802 / 0.774 / 0.772 | 0.870 / 0.825 / 0.840 / 0.803 | 0.833 / 0.829 / 0.817 / 0.794 | 0.845 / 0.822 / 0.788 / 0.801 |
| 9, 20 / 30 / 40 / 45° | 0.805 / 0.789 / 0.756 / 0.756 | 0.842 / 0.821 / 0.778 / 0.773 | 0.815 / 0.794 / 0.754 / 0.767 | 0.823 / 0.798 / 0.781 / 0.784 |

All [M]. At 7–9 m/s the off and wet columns are 3.8m's rows (the port check). freewet (both) is in `out/table.out`: G
0.929 / 0.897 at 6 m/s 20° / 30°, and the same lost cells.

**The support split, off** (held cells; vertical share of W, and the lateral share of G) [M]:

| v, rail | G | pressure (vertical, G share, tilt) | buoyancy (vertical, G share) | water inertia (vertical) | fins (G share) |
| --- | --- | --- | --- | --- | --- |
| 5, 20° | 0.823 | 0.871, 0.814, 0.935 | 0.146, 0 | −0.002 | 0.040 |
| 6, 20° | 0.861 | 0.842, 0.822, 0.976 | 0.136, 0 | 0.034 | 0.053 |
| 6, 30° | 0.866 | 0.858, 0.832, 0.970 | 0.136, 0 | 0.011 | 0.034 |
| 7, 40° | 0.824 | 0.839, 0.816, 0.972 | 0.105, 0 | 0.081 | 0.024 |
| 8, 40° | 0.774 | 0.811, 0.790, 0.975 | 0.081, 0 | 0.120 | 0.016 |
| 9, 45° | 0.756 | 0.768, 0.742, 0.967 | 0.061, 0 | 0.097 | 0.008 |

- **The planing pressure (the dynamic lift) lies along the rolled bottom:** its lateral over its vertical is 0.93–0.99 of
  tan(rail) on every held cell [M]. Rails and friction are ≤ 0.01 of G.
- **Two rows are vertical and carry nothing sideways:** the slab's buoyancy, 0.06–0.15 W (largest at 5–6 m/s), and the water
  inertia (added mass, entry and radiation, booked on the surface's normal), −0.00 to 0.16 W (largest at 8–9 m/s) [M].
  Statically the gap 1 − G is about their sum: 65–133 % of it on the held cells [M].
- **The direction alone does not close it.** In the free arm the buoyancy's whole vertical share goes sideways (its G share
  0.05–0.14, equal to its vertical one) [M], but G rises only 0.009–0.086 (4–49 % of the gap; 10–20 % on most cells),
  because the water-inertia row grows by about as much and the pressure's share falls (6 m/s 20°: water inertia 0.034 →
  0.093 W, pressure 0.822 → 0.768 of G) [M]. Something vertical takes the buoyancy's place.
- **3.3d's gated version** adds −0.02 to +0.04 [M]: its dry-deck gate withdraws most of it, as 3.3d found.

## 4. The decision against the registered rule, and what the lab names instead

**The registered rule** (§2 of the registration): low-or-lost deep cells (4–6 m/s × 30–45°) = 8 (seven lost, plus none low:
6 m/s 30° holds at G 0.866, above 0.85). The free arm holds none of the 7 lost cells. The direction is the main cause on 0 of
8, against the 6 needed. **STOP** [M against the registered rule]. The amendment's descriptive runs do not change it (§5).

**Why the deep cells are lost** (the registered rule on a per-frame trace, amendment A) [M for the trace; the rule's naming is
[I]]:
- **4 m/s (and 3 m/s):** no turn exists in this lab. With the rider 0.30 m behind mid-length the board does not plane in the
  straight settle: it rides up to 42.5° nose-up and 0.48 m deep at 4 m/s (19° and 0.22 m at 5 m/s), then spins 66° during the
  ramp to 30° [M, `out/debug-4-5.out`]. This is the lab's fixed rider, not a turn result [I].
- **5 m/s, 30–45°:** "support" by the rule: the low rail digs past 0.25 m deep 0.08–0.17 s after the rail is reached, 0.03–0.08
  s before the slip passes 15°; then the yaw runs ahead of the path. The vertical sum stays at or above W, so the board is not
  short of support: it buries the rail as it spins in [I].
- **6 m/s, 40–45°:** "yaw": the board turns its nose into the turn faster than its path turns (yaw 1.98–2.09 against path
  1.29–1.48 rad/s before the slip passes 15°). The largest into-turn yaw moment is the planing pressure's, +57 to +61 N·m,
  against friction −35 to −42, the fins −10 to −12 and the rails −8 [M]. The support's direction carries no yaw moment (0 off;
  2–13 N·m in the free arm, into the turn) [M].
- **In every lost cell the pull is not short when it goes:** over the last second G is 0.86–1.11 [M]. It is the yaw and the
  digging rail, not a weak pull, that lose these cells [I].

**What moves G more than the support's direction: where the rider stands** (amendment D) [M]. With the point rider 0.15 m
further forward (−0.15 m instead of −0.30 m), the board trims 10–16° nose-up at 5–6 m/s instead of 12–19°, and with the support as today:

| v, rail | rider −0.30 (registered) | rider −0.15 | rider −0.15, free | rider 0.00 |
| --- | --- | --- | --- | --- |
| 4, 20° | lost | 0.853 s | 0.969 r | lost@2.25 |
| 5, 20° / 30° | 0.823 / lost | 0.912 / 0.956 | 0.985 / 0.995 | 0.965 / 1.024 |
| 5, 40° / 45° | lost / lost | lost / lost | lost / lost | lost / lost |
| 6, 20° / 30° | 0.861 / 0.866 | 0.895 / 0.937 | 0.969 / 0.964 | 0.956 / 1.010 |
| 6, 40° / 45° | lost / lost | **0.973 / 1.091** | 1.001 / 0.987 | lost / lost |

So with the rider a little further forward the lab's 6 m/s turn holds on 40–45° of rail with G about 1: a force line of 39–48°
at 6 m/s, which matches the field data's 48° at 5.7 m/s [M for the lab; I for the match]. 5 m/s at 40–45° and 4 m/s past 20°
are still lost, so there the rider's place alone does not do it [M].

**The pull swings on a deep rail** (amendment B: G from the path's turn at fixed times after the rail is reached, off) [M]:

| v, rail | 0.1 s | 0.25 s | 0.5 s | 1 s | 2 s | steady |
| --- | --- | --- | --- | --- | --- | --- |
| 6, 30° | 1.06 | 1.23 | 0.55 | 0.76 | 0.99 | 0.866 |
| 6, 40° | 1.17 | 1.31 | 0.42 | 1.22 | lost | lost |
| 6, 45° | 1.21 | 1.30 | 0.40 | 1.57 | lost | lost |
| 7, 40° | 1.18 | 1.04 | 0.65 | 0.65 | 0.84 | 0.824 |
| 7, 45° | 1.21 | 1.08 | 0.56 | 0.59 | 1.04 | 0.846 |

The pull arrives at once (G 1.0–1.3 by 0.1–0.25 s) and then swings down to 0.40–0.65 at about 0.5 s on 30–45° rails, with
the board's yaw ringing [M]. With `railWet=on` the trough is deeper (0.23–0.26 at 6 m/s 40–45°) [M]. 3.8w's G at the falls,
0.28–0.53 (0.25 s before), is the size of this trough, not of the steady pull [I: the lab holds the rail and the rides do
not].

**The roll held by a torque** (amendment C): a PD couple at 3 Hz loses most cells that the constraint holds (5 m/s 20°, 6 m/s
30°, 7 m/s 30–45°, 8–9 m/s 40–45°), so it is not a cleaner lab, and the water-inertia row is larger there (0.04 W at 6 m/s 20°, 0.21–0.38 W from 7 m/s up), not
smaller [M]. My guess that the row is the constraint's artefact is not supported; both holds act outside the solver, so it may
still be the lab's [I]. Where both hold, the free arm adds +0.02 to +0.04 (6–9 m/s, 20°) and −0.07 to −0.01 at 30° [M]: the
same answer as the registered lab.

## 5. Against the field data and TN 4187 (the brief's question 2)

- **Is the model's G at 4–6 m/s on a deep rail too low?** In the lab as registered: on the cells it holds (5–6 m/s, 20–30°)
  G is 0.82–0.87, 0.13–0.18 short of 1; on 30–45° at 5 m/s and 40–45° at 6 m/s there is no steady turn [M]. With the rider
  0.15 m forward, 6 m/s at 40–45° holds with G 0.97–1.09, about the field's 48° force line [M/I]. So the board model can pull
  as hard as the field data says on a deep rail at 6 m/s; whether it does depends on the trim and the yaw, not the support's
  direction [I].
- **By how much does the support's direction account for it?** Statically the buoyancy's vertical row is 25–101 % of the gap
  (most at 5–7 m/s) [M]. Dynamically, turning it onto the hull's normal closes 4–49 % (mostly 10–20 %) and holds no lost cell
  [M]. The advisor's "G = 1 − (vertical share)" holds as a static identity, but in the model the water-inertia row takes the
  buoyancy's place when the buoyancy tilts [M], so the direction alone is not the lever [I].
- **TN 4187** is a flat plate at C_V 7–18 and roll ≤ 15° (`board-roll-stiffness.md`); it says nothing about G at C_V 2–3 and
  40° of roll, so nothing here is checked against it [I]. The 0.085 m draft the advisor cites is a straight-running figure;
  this lab's deepest-patch draft is a different measure (0.15–0.30 m rolled) and is not compared [I].

## 6. The controls

- The port: 8 of 8 of 3.8m's rows byte-identical [M]. The amendment's runs: 84 of 84 rows equal on every shared column [M].
- The game: the ported switch is not plumbed and the knob is at identity, so nothing reaches a ride [M: grep]. The quick
  stability report (16:42–16:55 UTC, braced build, `out/quick-report.md`): 0 regressions, and 26 of 26 rides identical to
  the braced baseline row for row [M].
- `tsc -b` clean; `hullForces.test.ts` and `BoardBody.test.ts` 37/37 [M].
- An incident: the first free and freewet runs were void (zsh passed two environment assignments as one word, so they ran the
  off arm; kept in `<scratch>/38x/lab/bad-zsh/`); both re-ran correctly before the decision was read [M].

## 7. For Vicente

- The water-physics advisor suspected the board's floating force points the wrong way, straight up, and that this makes the
  turn too weak at 4–6 m/s. I measured it on the board alone, holding it on its rail.
- Pointing that force along the tilted board helps a little: the turn pulls 1–10 % harder. It does not stop any of the lost
  turns. So I did not build it, as the plan said.
- At 5–6 m/s on a deep rail, the board in the test is lost because it spins its nose into the turn and digs its low rail, not
  because the pull is weak. When it goes, it is pulling as hard as a real board.
- Where the surfer stands matters more. With his weight 15 cm further forward, the board turns at 6 m/s on a 40–45° rail and
  pulls as hard as a real surfer's cutback. At 4–5 m/s on a deep rail it still cannot.
- On a deep rail the pull comes at once and then sags to about half for a moment, about half a second in. The weak pull the
  advisor read at your falls is about the size of that sag.
- Nothing in the game changed. Nothing is ready to ride.

## 8. The edits How the Surfer Moves needs

- **"What goes wrong in Compress and Crouch (measured)"**, after the 3.8w item, a new item **3.8x: the turn's pull on a deep
  rail** (a measurement on the board alone):
  - The advisor's suspect, the board's floating force pointing straight up, is a small part: pointed along the tilted board
    it adds 1–10 % to the pull and saves none of the lost turns.
  - At 5–6 m/s on 30–45° of rail the test board is lost by spinning its nose in and digging its rail, while it pulls as hard
    as a real board.
  - With the rider's weight 15 cm further forward it holds a 40–45° rail at 6 m/s with the pull of a real cutback.
  - On a deep rail the pull sags to about half for a moment, half a second after the rail is set; that is about the weak pull
    read at the falls.
- **"Where the turn comes from":** one line: the board's pull lies along its tilted bottom (the planing pressure), and the
  floating force and the water's inertia push straight up; together they are what keeps the pull at 0.76–0.87 of a full rail's
  in a held turn at 5–9 m/s.
- No function or line the page names moved: the only `src/` changes are 3.8m's switch code (not reachable here) and a probe
  knob.

## 9. What is his to decide

- Nothing is offered for a ride, and no default changes.
- Whether the next round looks at the rider's fore-aft place (the board's trim) in a turn at 4–6 m/s: how far forward the
  game's surfer stands in Compress at the falls, and what the board's nose-up angle is there. That is a measurement I did
  not run.
- Whether "Physics decides" covers 5 m/s on a 40–45° rail: in this lab no rider place holds that turn.

## 10. What is not done

- No correction, no bench, no held-out seeds and no full report: the registered rule stopped the round.
- I did not measure the game's own rides' trim (the board's pitch and the rider's place) at 3.8w's falls; 3.8w's saved
  outputs do not carry the pitch.
- The water-inertia row's origin (the model or the lab's roll hold) is not settled; a hold inside the solver would settle it.
- I did not consult the advisor.

## 11. Where everything is

- `REGISTRATION.md` (§2 the rule, §5 amendment A), `lab/` (probes), `tools/table.py` (the table and the decision),
  `tools/amendA.py` (amendment A), `out/` (`table.out`, `amendA.out`, `debug-4-5.out`, rows `lab/`, `labA/`, `labC/`,
  `labD/`). Scratch: `<scratch>/38x/` (`port/`, `lab/`, `labA/`, `labC/`, `labD/`, `quick-38x/`).

## 12. The coordinator's review

*Claude Opus 5.5, coordinator, surfer track, 2026-12-03, written from 16:57 UTC.*

**Verdict: STOP, as registered.** The support's direction is not the main cause of the weak pull on a deep rail.
- The free arm holds none of the 8 low or lost deep cells.
- G moves by +0.01 to +0.09.
- Nothing was built. No default changes.

### 12.1 What I checked

**The registered lab.**
- The off arm's held cells at 6–9 m/s equal 3.8m's table (`claude/rail-wet` README §3): 6 m/s 20° 0.861, 6 m/s 30° 0.866, 7–9
  m/s 0.756–0.846.
- The 6 m/s 40–45° cells are lost in both.

**Amendment D, recomputed from the saved rows** (`<scratch>/38x/labD/off0.jsonl`, `off-0.15.jsonl`).
- My G and lean, atan(v × yaw / g) over tan(rail), equal the files' on every held cell.
- With the rider at −0.15 m, 6 m/s at 40° turns 76.5°/s (lean 39.2°, G 0.973), and at 45° 102.2°/s (lean 47.5°, G 1.091).
- [I] That is the field data's cutback, 2.1 rad in 1.1 s at 5.7 m/s, about a 48° lean.

**A correction to the summary's emphasis.** The band is narrow, and forward is not simply better. Amendment D's own table, at 6 m/s
on a 40–45° rail:
- the rider at −0.30 m (registered): lost;
- the rider at −0.15 m: holds;
- the rider at 0.00 m: lost again.

So a deep 6 m/s turn holds in a narrow band of the rider's place along the board. [M, on one lab: the point rider, a held rail,
flat water] At 5 m/s on 40–45°, and past 20° at 4 m/s, no place tried holds. [M]

### 12.2 What I take from it

1. **The board model can pull a real cutback.** It has G about 1 at 6 m/s on 40–45° of rail. But it does so only with the rider's
   weight in a narrow band along the board.
   - [I] Outside that band the planing pressure's into-turn yaw moment, +57 to +61 N·m, outruns the fins and the friction, and the
     board spins in or the low rail digs.
2. **The pull also swings after a deep rail is set** (amendment B): G 1.0–1.3 at 0.1–0.25 s, then 0.40–0.65 at about 0.5 s.
   - [I] That trough matches the G the advisor read at the bench's falls.
3. **The game's own surfer's place along the board in a deep turn was never measured against this band.**
   - 3.8i measured his load point at the release on the 2 s turn, 4 cm ahead of the stance's middle.
   - 3.8l read the pitch by source.
   - Neither mapped the rider onto the lab's coordinates.
   - **That is the next measurement:**
     - the game's load point, the board's pitch and the planing pressure's centre during deep Compress turns and at the falls,
       on the lab's axis;
     - the lab's band at finer steps.

— Claude (*coordinator, surfer track*), 2026-12-03
