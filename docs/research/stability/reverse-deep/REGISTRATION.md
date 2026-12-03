# 3.8t registration: the reverse-turn candidate, in Compress only

*The builder (Claude Opus 5.5), surfer track, 2026-12-03, written from 08:54 UTC and pushed before any Canyon row of this
round (the push's time and commit are in the README's header). Brief: `BRIEF.md` (`ce7c9ec9`). Branch `claude/reverse-deep`
from `claude/reverse-check` `6c26edca`. Switch commit: `56a08e54`.*

## 0. What had been read when this was written

The brief; the project's `CLAUDE.md` and `AGENTS.md`; 3.8r's README (§15) and 3.8s's README (§15), their registrations,
queues, jobs and readers; 3.8r's switch (`AttachedRider.reverseDipStick`, `prepareLeg`'s sink) and its unit test. No Canyon
row of this round exists yet.

## 1. The design

- **`?reverseDip=sink-pace-compress`**, off by default, pinned off online (`main.ts` already sets `reverseDip: undefined` in
  the online overrides), carried by `scripts/stability-ride.ts` (`RIDER_KEYS` already holds `reverseDip`).
- **What it does:** 3.8r's V2 (`sink-pace`) exactly, firing only when Compress is held and the crouch is not
  (`compress > 0 && crouch <= 0`, the condition 3.8r's `up-pace` already uses) on the reversal's frame. Any other reversal is
  counted in the read-out (`rv.n`) and does nothing else: no sink, no doubled pace. The trigger and its state are V2's.
- **No other change.** The code: one flag (`rdCompressOnly`) and one branch in `reverseDipStick`, the value in the option
  and switch types (`AttachedRider`, `RideSession`, `SurfZoneSimulation`, `PhysicalMode`).
- **Unit test** (`src/physics/reverseDip.test.ts`, the 3.8t block), on flat water at 10 m/s: the value parses and is pinned
  off online; straight, single-turn and Snap rides equal today's frame for frame; a Compress reversal equals `sink-pace`
  frame for frame (and its read-out), and differs from today; a tall or crouch reversal equals today frame for frame, with no
  sink and no doubled pace on any frame. Passing at `56a08e54` (9 of 9 in the file); `tsc -b` clean.

## 2. The arms and the benches (`jobs.txt`, one queue, `tools/queue.py`: at most 3 of my game processes, none started at 8 or more machine-wide; caps re-read from `<scratch>/38t/caps`)

His address with the braced legs (`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`).
C: `&reverseDip=sink-pace-compress`; Cd: `&deckHollow=dry&reverseDip=sink-pace-compress`. Probe: 3.8r's
`../reverse-dip/dip-probe.ts` (bundle `<scratch>/38t/bin/dip-probe.mjs`, built from `56a08e54`), organic, `PERIODS=12`.

1. **The reversal bench** (`runs/r/`): `none|compress|crouch` × `:rev|:revR`, `compress:left`, `twin`; Canyon Big seeds 1–5;
   b1 (the stick 1 s each way, hold 5) and b2 (2 s, hold 6); C and Cd.
2. **His way reversed** (`runs/w/`): `hisway:rev`, `hisway:revR` and the twin, Cd, the stick 1 s (hw1) and 2 s (hw2), hold 8;
   Canyon B Medium and Canyon Big, seeds 1–3.
3. **The Canyon byte check** at the reference (bundle from `56a08e54`), the quick report with the switch off, and the quick
   report with C on.

## 3. The references (existing rows, not re-run)

- Seeds 1–3: V2 `38r/runs/b{1,2}/sink-pace`, V2d `38r/runs/b{1,2}/dry-sink-pace`; base A0 `38o/runs/b{1,2}/braced`, A0d
  `38o/runs/b{1,2}/dry`.
- Seeds 4–5: `38s/runs/h/b{1,2}/{V2,V2d,A0,A0d}`.
- His way: `38s/runs/w/{hw1,hw2}/V2d`.

## 4. The checks and what passes (`tools/compose.py`, every f, o, w, b and r row on every field but the read-outs `rv`, `bf`)

1. **Composition, row for row:** on every seed, bench and legs, the Compress reversal rides (`compress:rev|revR`) equal V2's
   (C against V2, Cd against V2d); every other ride (tall and Crouch reversals, `compress:left`, the twin) equals the base's
   (A0, A0d). The gate is read as acted (`rv.pc` 1 or `rv.sh` > 0) on Compress reversal rows only.
2. **His way reversed:** Cd equals V2d on every row (his way is Compress). Stated as composition.
3. **C1, the switch off:** the quick report 26 of 26 identical to the braced baseline (`claude/braced-baseline` `d5331fba`).
4. **C2, the switch on:** the quick report 26 of 26 identical to the same baseline. b1, b2 and m8 (single turns, straight
   rides, his way unreversed) are identical by construction (no reversal, the unit test's straight and single-turn rows), and
   3.8r showed V2 itself is identical there; not re-run.
5. **C3, the Canyon byte check** at the reference: snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`.
6. **C0, the touched suites by path:** `stabilityGains`, `AttachedRider`, `AttachedRider.deepCrouch`, `RideSession`,
   `predictiveBalance`, `PhysicalMode`, `boardFirst`, `reverseDip`; `SurfZoneRunner`, `SurfZoneSimulation`.

Any row that differs is a failure of the composition, reported with its first differing fields, and explained before review.

## 5. The lines

Read by composition, per stance: Compress as V2's (3.8r's and 3.8s's tables, reported, not recomputed); tall and Crouch as
the base's (no change). If every composition row is equal, no line is re-read from these rows.
