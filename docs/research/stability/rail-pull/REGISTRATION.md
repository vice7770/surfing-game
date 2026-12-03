# 3.8x registration: the turn's pull on a deep rail at 4–6 m/s

*The builder (Claude Opus 5.5), surfer track, 2026-12-03, written from 16:33 UTC and pushed before any row of the judged
lab cells (4, 5 and 6 m/s) or any bench row of this round. Brief: `BRIEF.md` (`d783a66a`). Branch `claude/rail-pull` from
`claude/quick-lean` `1c0c0691`.*

## 0. What had been read and run when this was written

- **Read:** the brief; the advisor's 3.8w answer (consult log `49071a59`, last row) and `board-roll-stiffness.md`; 3.8m's
  README §1–§3 and its lab (`claude/rail-wet` `8ab92260`); `hullForces.ts` (the support, `HULL_BUOYANCY`) and the
  `BoardBody` wetting path; the project's `CLAUDE.md`.
- **Ported and run (not judged rows):**
  - 3.8m's `?railWet=on` board code (`hullForces.ts` `RAIL_WET`/`railWetShare`, `BoardBody`'s `railWet` option, `lifting`,
    `liftWetting`, `railWetRiderless`), applied as 3.8m's diff from `426bdc0e` (an ancestor here, and both files unchanged
    since). Only the board's code: the game's plumbing of the switch (PhysicalMode, main, RideSession, the rider's
    `railPlant`) is not on this branch.
  - 3.8m's lab (`lab/plant.ts`, `lab/rollwet.probe.ts`) copied. **Port check:** 7 and 9 m/s × 20 and 40°, off and on, 8
    rows **byte-identical** to 3.8m's saved `rollwet-{off,on}.jsonl` (`<scratch>/38x/port/`).
  - The split probe `lab/railpull.probe.ts` on the same four published off cells (7|20, 7|40, 9|20, 9|40): G reproduces
    3.8m's; the groups' lateral sum over W·tan(rail) is G within 0.003 on the steady cells (0.027 on the ringing 9|40); the
    vertical sum is W within 0.4 %. Read there: the planing pressure carries 0.78–0.84 W vertical with a tilt ratio of
    0.97–0.99 (it lies along the rolled normal); the slab's buoyancy carries 0.06–0.13 W vertical and nothing lateral; the
    water-inertia row carries 0.08–0.15 W vertical and nothing lateral. So at 7–9 m/s the gap 1 − G (0.15–0.24) is about
    the two vertical rows together. **These are 3.8m's cells, outside the judged grid; no 3–6 m/s row has been run.**
- **Added (probes only):** `WOBBLE.buoyUngated` (`wobbleKnobs.ts`): 1 drops 3.3d's dry-deck gate `(1 − deck)` from
  `buoyFrame: 'hull'`, keeping the planing share. Identity 0; read only where `buoyFrame: 'hull'` is on.

## 1. The lab arms (the real `BoardBody`, the 73 kg point rider, flat water, 3.8m's procedure: speed held, the rail reached at 80°/s and held 8 s with yaw and slip free, the last 2 s read)

| arm | env | what |
| --- | --- | --- |
| off | — | today |
| wet | `RAILWET=on` | 3.8m's `?railWet=on` |
| hull | `BUOYFRAME=hull` | 3.3d's `?buoyFrame=hull` (its dry-deck and planing gates) |
| free | `BUOYFRAME=hull BUOYGATE=none` | the direction alone: the support on the hull's normal by the planing share, no dry-deck gate (a diagnostic) |
| freewet | `RAILWET=on BUOYFRAME=hull BUOYGATE=none` | the two together (a diagnostic) |

Speeds 3, 4, 5, 6, 7, 8, 9 m/s × rails 20, 30, 40, 45°. **Judged cells: 4, 5, 6 m/s × 30, 40, 45° (the deep target cells,
nine).** 3 and 7–9 m/s and the 20° rail are context (and the correction's "no new loss" check).

**States** (3.8m's): *lost* = the slip past 30° (or non-finite, or the draft past 1 m) during the hold; *steady* = yaw rate peak
to peak under 0.1 rad/s over the last 2 s; else *ringing*.

**The target.** G = 1: the force line along the rail, what a board whose whole support lay along its rolled bottom would
carry (the advisor's "about 1"). The field data (Shormann & in het Panhuis 2020, as the advisor computed: force lines 48° and
43.5° at 5.7 and 6.2 m/s) is reported beside it, not used as the bar.

## 2. The lab's decision rule (whether to build)

**Low-or-lost deep cells:** the judged cells where the off arm is lost or has G ≤ 0.85.

**The direction is the main cause** on a low-or-lost cell when:
- **held off:** (i) static: the off arm's vertical hydrostatic row `v_buoyancy` ≥ 0.5 × (1 − G_off), **and** (ii) dynamic:
  the free arm is not lost and G_free − G_off ≥ 0.5 × (1 − G_off);
- **lost off:** the free arm holds it (not lost).

**Build** only if there are at least 3 low-or-lost deep cells **and** the direction is the main cause on at least two thirds
of them (rounded up). Otherwise stop, and report what the split names instead (the rows below).

**Also reported, not deciding:** every cell's split (each group's vertical and lateral share, its yaw moment, the buoyancy
along the hull's up, the pressure's tilt ratio); the water-inertia row's share of the gap beside the buoyancy's; the hull
arm (3.3d) beside the free arm, which says whether 3.3d's gate is what withdraws it; the wet arm and freewet.

**Why a lost run is lost** (reported [I], from the last 1 s before the loss): *support* if the vertical sum falls under
0.9 W or the draft runs past 0.25 m before the slip passes 15°; otherwise *yaw* if the yaw rate runs ahead of the path's
turn rate (the slip grows nose-in) and *path* if the path's turn lags the yaw rate's sense (the slip grows because the
lateral force is short); in either, the group with the largest yaw moment in the slip-growing sense is named (fins, hull
pressure, buoyancy, friction, rails).

## 3. The correction, if built (its form, registered now)

A new switch `?railPull=on`, off by default, pinned off online, carried by `stability-ride.ts`: the hydrostatic support
turned onto the hull's normal by the planing share, with a **station** gate in place of 3.3d's patch gate: the support of a
station's patches stays on the hull's normal while any part of that station's deck is dry (the station is not closed above),
and goes back to the water's normal only as the whole station's deck goes under (gate = 1 − the station's least-wetted deck
share). So the buried low rail of a rolled station keeps it, which is where 3.3d's gate withdrew it (its share fell to 6–8 %
past 60°). Gated, like 3.8m's switch, to the standing rider (`attached && upright`; the lab's riderless flag). If the lab
shows that the free arm's form is needed instead (the station gate withdraws it on the judged cells), the form may change to
the planing share alone, recorded before its lab rows are read.

**Its lab pass**, in the same lab, before any bench:
1. On the low-or-lost deep cells, the gain G − G_off ≥ 0.5 × (1 − G_off) (or a lost cell held) on at least two thirds;
2. no cell held off (3–9 m/s × 20–45°) is lost with the switch;
3. reported: steady → ringing changes and the yaw rate's peak to peak on every cell.

## 4. The bench lines (only if the lab passes)

Arms on his address with the braced legs (3.8v's `A0`): **A0** (braced), **C** (A0 + `&railPull=on`), **CW** (C +
`&railWet=on`, which needs 3.8m's game plumbing ported first). Benches: b1, b2 and m8, seeds 1–3, with 3.8v's tools
(`../quick-lean/tools/`), the exact job list added to this file before any bench row.

Rule 9 against A0, per arm:
1. at most 9 balance falls on the 36 Big Compress turns (b1);
2. Compress H by tS 2.5 ≥ 0, with the run-on counted;
3. no lasting ride lost;
4. no report group worse (the full stability report against the braced baseline).

Held-out seeds 4–5 (b1, b2) and the full report for any arm meeting lines 1–3. **Also reported:** rule 5 on m8 (falls 0.25 s
or more sooner, each with its speed); the Compress body's bank at +0.5 and +1.0 s and at the steer's peak; the roll-over
after a turn on m8 (how many, when, at what speed).
