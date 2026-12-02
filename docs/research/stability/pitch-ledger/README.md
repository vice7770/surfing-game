# 3.8l: why the board rides nose-up (the board's pitch ledger)

*The builder (Claude Opus 5.5), surfer track, 2026-12-02. Branch `claude/pitch-ledger` from `claude/dry-legs`
`09213553`. Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (19:39–19:40 UTC, before any Canyon row). A measurement
round: nothing changes in the game by default, nothing is served.*

<<STATUS>>

## 1. The question

What sets the board's pitch while it planes, and which term makes it run nose-higher than a Savitsky plate or a CFD
surfboard at the same load and speed? Is that term physical?

**The premise changed before any row.** The brief's "1.3–1.8× nose-higher than Savitsky" and "the load 0.2–0.37 m from
the tail" came from the water-physics advisor's 3.8h answer. At about 19:40 UTC the advisor withdrew both
(`38l/advisor/answer.md` §0): it had compared the game's attack from the board's axis with a flat plate as wide as the
board's widest point (0.464 m). The tail rocker (the rear 0.6 m of the bottom runs 3–4° flatter than the axis: +1.2–1.9°
of trim) and the narrow wetted tail (about 0.36 m: +1.4–2.3°) put the game's law at the top of the physical band. The
round's first question therefore became: **is the game's trim above the real band at all, and where?** (My own Savitsky
check at 0.35 m before its answer gave the same: 4.7° against 3.3° at 10 m/s; `REGISTRATION.md` §0.)

## 2. The instrument

The roll ledger's sibling about the board's lateral axis, in three parts. Off by default; the default game pays one
branch per substep; with it on the ride is the same to the bit (§7).

- **The board-alone moments** (`BoardBody.pitch`, commit `6ce4b66b`): N·m, the step's mean, about the board's own lateral
  axis through its centre of mass (the world vector −board x), **positive lifting the nose**. The water's entries are
  booked at the roll ledger's own sites and with its split (explicit totals at assembly, the implicit pressure, radiation
  and added mass in the settle loop, the foils' implicit halves, ruling 3's wall push, the bed outside the solve):
  buoyancy, pressure, suction, friction, fins, rails, froth, added mass, radiation, bed, gyro; `total` is the board's own
  I·Δω/dt. `rider` is the residual. **`feet` is measured**: `−arm × J` of the rider's contact impulse after the solve
  (`AttachedRider.finish`), the push along the line of force through the body's centre of mass, which meets the deck at
  the feet's centre of pressure. `hip` is the pitch hip's couple; `couples = rider − feet − hip` is the rest (swing,
  twist, hand and yaw coupling about this axis, and the solved-apart substeps).
- **The centres** (`BoardBody.pitchCentres`), m from the tail (the board is 1.778 m; the feet at 0.30 and 0.93 m, the
  stance middle 0.615 m), load-weighted over the step: the hull pressure's normal load and centre (explicit + implicit),
  the buoyancy's, the feet's normal load and centre of pressure (`Nz`) and shear, the body's centre of mass along the
  deck's normal (`Cz`) and its weight line along the effective gravity (`Gz`: g less the body's acceleration, the
  advisor's datum, `−(J/h + water)/m` from the centre of mass to the deck), the stance point (`Sz`), the wetted area,
  the strip wetted length and span, the pressure-weighted local attack of the wetted bottom (`at`).
- **The pair view** (`bankLedger.pitch`): the same partition of the solve's right-hand side `b` that the bank ledger
  makes, read about the board's lateral axis: each source's moment on the pair's rows (N·m) and the board's pitch
  acceleration per source through `A⁻¹` (rad/s²), exact. Rows 3–5 are the pair's angular momentum, so the rider's weight
  enters as its own moment about the board's centre of mass (`gravity`, the body's weight line), its motion over the carry
  as `carry`, the pitch ankle and hip as `pitch`; the feet's push is internal and has no entry.
- **Datums** (registered): the attack is the advisor's (the velocity through the water against the board's axis plane,
  + with the bottom meeting the flow; the chord 2.9° steeper); the pitch is the board's axis to the local surface.
- **The probe:** `pitch-probe.ts`, 3.8j's `dry-probe.ts` with a read-only `p` row after each `b` row. **The glide
  bench:** `glide.ts` (§4.1). **The game law:** the advisor's 2D steady copy of the hull law,
  `38l/advisor/game_hull_2d.py`, solved at the measured load point, load and speed.

## 3. The closure

<<CLOSURE>>

## 4. The benches

### 4.1 The glide

<<GLIDE>>

### 4.2 Canyon Big, the 1 s and 2 s turns

<<BIG>>

### 4.3 Canyon Medium, his way held to 8 s

<<MED>>

## 5. Which term sets the level, and is it physical

<<TERM>>

## 6. The what-ifs

<<WHATIF>>

## 7. The controls

<<CONTROLS>>

## 8. Prior attempts and what is new

<<PRIOR>>

## 9. For Vicente

<<VICENTE>>

## 10. Predictions against results

<<PREDICTIONS>>

## 11. The edits How the Surfer Moves needs

<<HTSM>>

## 12. What is his to decide

<<HIS>>

## 13. What is not done

<<NOTDONE>>

## 14. Where everything is

<<WHERE>>
