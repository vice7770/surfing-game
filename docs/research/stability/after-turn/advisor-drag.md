# 3.8h §9: the water on the deep body, and the hull's drag after the turn (water-physics advisor)

*Water-physics advisor, Claude Opus 5.5, high effort, 2026-12-02. Read: `claude/after-turn` `a8ea4116` (the src the runs
used: `ddab4c43` plus the `bodyWater` knob `9514542b`), the round's `bl` rows, README §3, §7 and §9, and the knowledge base.
No game process was run. Readers: `advisor/` (`body_geom.py`, `hull_trace.py`, `hull_groups.py`, `savitsky.py`), run on
`<scratch>/38h/runs/bl`. Labels: [G] the game's rows, [L] laboratory, [S] CFD, [Mo] Savitsky's equations, [I] inferred.*

## 1. The water on the deep body

**Answer: no.** At 45–55° of bank and 6–8 m/s a real crouched surfer touches the water with the trailing hand only:
about **20–45 N** along the track. A fully buried hand takes 260–470 N, but that is a stall, not a carve. The shins,
knees and hips are in air, because the stance deck sits in the board's own ventilated hollow while the board planes.
The game's few hundred newtons come from **the depth the parts are tested against**. Their areas and drag
coefficients are not the problem. On the slow end Compress averages 39 N, about what a touching hand makes, though in
the game it is mostly the legs; the tuck averages 217 N, five to ten times a hand.

**What carries the force in the game.**
- **Measured [G]:** in the half second after the release, the mean drag along the track is 217 N on the slow-end
  Crouch rides (155 frames) and 39 N on the slow-end Compress rides (161 frames). On the rides that keep their speed
  it is 0.3 N and 0.0 N.
- **Rebuilt from the rows [I]** (`body_geom.py`; correlation 0.57 with the measured force over all deep frames):
  - The legs carry it: 181 of the 217 N on Crouch, and 30 of the 39 N on Compress, where the reaching hand adds 5 N.
  - The tuck does not reach the hand: the reach is keyed to Compress (`compressAsked`, `AttachedRider.ts:6912`).
  - The pelvis meets the water only above about 55° of bank.
- **Why the legs** (the code):
  - Each leg is one sphere of 7.5 kg at 950 kg/m³, so r = 0.1235 m (`riderPosture.ts:10-12`, `AttachedRider.ts:5360`).
  - In the posture it sits 0.35 m above the deck (`riderPosture.ts:100`). It folds by half the leg's compression
    (`legFold`, `AttachedRider.ts:3963`).
  - So its centre sits 0.20 m above the stance in Compress (extension −0.30) and 0.125 m in the tuck (−0.45). Its
    lowest 12 cm reaches the deck in the tuck, and comes within 8 cm of it in Compress.
- **The test has no deck and no hollow:**
  - Standing parts are judged wet against the solver's undisturbed surface.
  - The deck is excluded only when the rider is lying down (`onDeck`, `AttachedRider.ts:5365`).
  - The hollow applies only with `deckHollow: 'on'` (`:5369`, `BoardBody.ts:1173`). It is off in 3.8h's address.
- **On the slow end the stance deck reaches the solver's surface:**
  - The board runs 13–16° nose-up (§2). The stance middle is 0.22 m behind the board's centre of mass, so at that
    pitch the stance's deck sits about 2.5 cm below the board's centre. The rear foot's deck is about 6 cm lower again.
  - Medians, from the rows: the stance deck sits 2.3 cm under the surface on the slow-end Crouch frames, and 5–6 cm
    above it on the rides that keep their speed. The lower leg sphere reaches 4–9 cm under the surface, depending on
    how the body's frame is pitched.
  - Standing tall, the legs sit 0.35 m up and stay dry.

**What a real board does there.**
- **The geometry is physical [Mo]:**
  - Savitsky's plate is the board's beam (0.464 m) carrying 740 N with the load at the stance middle (0.615 m from
    the tail).
  - At 5.5–6 m/s it runs at τ 7.4–8.2° with about 0.92 m wetted. Its tail edge is therefore about 0.12–0.13 m below
    the undisturbed level, and the stance deck is about at that level.
- **The water is not on it:**
  - A transom runs dry above a transom-draft Froude number V/√(g·d_T) of about **2.5** [L, S]:
    - the review in Haase et al. 2016 gives about 2.5 (Robards & Doctors 2003; Maki et al. 2006) and 2–2.5 for
      transom beam over draft of 1–3.5 (Hadler et al. 2007);
    - Haase's own catamaran ran dry at 2.5 in the tank, 2.4 in URANS and 2.2 at full-scale Reynolds number.
  - Below that the flow recirculates or sheds; above it the transom is dry, with a breaking roller behind (Maki's
    regimes, as Haase reviews them).
  - The game's tail is about 0.26 m wide and 0.1–0.13 m deep here (beam over draft 2–2.6), inside Hadler's range.
    V/√(g·d_T) ≈ 5, so the deck floods only below about 2.5 m/s at 0.1 m of tail depth.
- **CFD shows the hollow:** a surfboard in equilibrium under 70 kgf at 6 m/s (D'Ambrosio 2020, fig. 7b) has the free
  surface at the tail down to about −0.17 m, the bottom of the colour scale [S, read from the plot].
- **The knowledge base's seal rule agrees:** the hollow seals after T = 2.3√(d/g) (Bergmann et al. 2009, consult of
  2026-11-10). That keeps the whole deck open until about 3 m/s (consult of 2026-11-14).
- **The hand:**
  - Scanned swimmers' hands present 0.005–0.013 m² and take about 30 N at 2–2.75 m/s (Bilinauskaite et al. 2013)
    [S]. That puts C_d at 1.1–1.4 [I, back-computed], and the code's 1.1 × 0.013 m² (`AttachedRider.ts:1281`) is in
    that band.
  - The 3 cm dip (`REACH_DIP`, `:1306`) wets about 9 % of the hand's sphere: 24 N at 6 m/s and 42 N at 8 m/s, plus
    about the same as lift along the surface's normal.

**Areas and coefficients are not the cause.**
- The drag is ½ρ(0.9 πr²) × the wet share × v² (`:5370`, `:5537`), and the wet share is the sphere's submerged
  volume fraction (`:270`).
- For a shallow dip the immersed frontal share is larger than the volume share (0.14 against 0.10 at 0.4 r), so per
  immersed area the law is, if anything, low. 0.9 on the frontal disc is a bluff limb's order of magnitude [I].
- Above about 55° of bank in the tuck the pelvis meets the water too. A real hip can touch the face there (a
  layback), so part of the high-bank tail is real (q90 0.35–0.95 kN at 50–70°), but those frames are the roll-over
  itself.

**What to change.**
1. **Keep the standing legs dry while the board planes.**
   - The hollow already does this (`deckHollow.ts`, `BoardBody.placeHollow` `:1906`, `AttachedRider.overHollow`
     `:5482`), but only behind `?deckHollow=on`.
   - As built, it opens an air path only where one rail is out (`BoardBody.ts:1922`). That covers the turn itself
     (roll 40–50°, one rail out), where the tuck's legs already touch from about 45° of bank.
   - It misses the slow end. There the board is nose-high and nearly level (roll 6–30°), so both rails are under at
     the rear stations and the legs stay wet. The deck-hollow README's own caveat ("the tail late in the turn")
     describes this case.
   - **Add the transom's air path [I, the rule's form is mine]:** while the tail's bottom edge is under at
     V/√(g·d_T) ≥ 2.5, vent the stations whose rails are both under, from the tail forward to the hollow's entry.
     Keep the 1.5 Froude cut and the seal clock.
   - Cost: one more depth test per substep, nothing measurable on an M4 Pro.
   - Expected: after a long turn the body's water falls from 1.28 m/s to about the hand's share (a few hundredths to
     0.2 m/s). D-dry is the preview: the board keeps about 0.5 m/s more at REL + 0.5 and the falls stay.
   - The deck's skin friction, which also counts the deck wet (`hullForces.ts:310, 429`), drops with it.
2. **Do not shrink the leg spheres or their drag.** That water is real when the board bogs below about 2.5 m/s and in
   a fall.
3. **His call:** whether the hollow ships by default. It is a default-path change, and online parity applies, because
   online rooms pin it off. The board's own buoyancy over a dry deck (consult of 2026-11-14) is a separate question.

## 2. The hull's pressure drag as the board comes off its rail

**Answer: the doubling is physical.** It is the front of the planing hump, not a fault in the hull law.
- **The ratio is physical:** at the same load and stance, Savitsky's trim and pressure drag double between 8.5 and
  5.5 m/s.
- **The law is right at its own angle:** the drag is the normal force times the tangent of the attack, as measured
  on real planing surfaces.
- **The level is high:** about 1.3–1.8 times a Savitsky plate, and 1.0–1.5 times a CFD surfboard at the same load and
  speed. The game's board runs nose-higher than either, at every speed, the rides that keep their speed included.
- So it is a uniform tax, not what makes the slow end. **Nothing to change in `hullForces.ts`.**

**The traced ride** (`big:s1:w11:compress:left`, `hull_trace.py`) [G]. The attack is the flow's angle into the
bottom, measured from the board's own axis. The reference board's tail-to-nose chord is 2.9° steeper.

| tS | vS m/s | roll | attack | hull normal force | /W | pressure drag along the track |
| --- | --- | --- | --- | --- | --- | --- |
| 2.70 (turn) | 8.6 | 35° | 8.3° | 806 N | 1.09 | 110 N |
| 3.00 (REL) | 8.1 | 45° | 10.0° | 962 N | 1.30 | 141 N |
| 3.30 | 6.3 | 24° | 12.9° | 1002 N | 1.35 | 229 N |
| 3.50 | 5.3 | 6° | 16.3° | 749 N | 1.01 | 212 N |
| 4.00 | 4.2 | −8° | 21.5° | 741 N | 1.00 | 244 N |

The drag is N tan(attack) to within about 15 %. It doubles because the attack rises 1.6–2× and the load
0.95–1.25×.

**Against Savitsky at the same load and speed** (`hull_groups.py`) [G vs Mo]:

| group, window | speed | game attack | Savitsky τ, load at the stance middle / 0.5 m from the tail | N/W | pressure drag | game ÷ N tan τ |
| --- | --- | --- | --- | --- | --- | --- |
| keeping, REL → +0.5 | 9–12 | 6.2° | 3.2° / 3.7° | 0.95 | 69 N | 1.75 |
| slow end, turn | 8–9 | 8.5° | 4.4° / 5.0° | 1.06 | 110 N | 1.71 |
| slow end, REL → +0.5 | 6–7 | 12.5° | 8.4° / 9.9° | 1.28 | 172 N | 1.26 |
| slow end, REL → +0.5 | 5–6 | 13.9° | 8.7° / 10.7° | 1.13 | 217 N | 1.71 |

- **Savitsky's own trend** (740 N, load at the stance middle):
  - From 8.5 to 5.5 m/s, τ goes from 4.4° to 8.2° and N tan τ from 57 to 107 N (×1.9). The game's is ×2.0–2.2.
  - The resistance-to-weight hump is at 3–3.5 m/s (C_V 1.4–1.6, volume Froude number 1.5–1.7): 0.21, or 0.33 with the
    load 0.5 m from the tail.
- **The wetted area is physical:** it grows from 0.28 to 0.41 m² as the roll comes back. A rolled plate wets a narrow
  beam (TN 4187's rolled plate equals a deadrise wedge), and 0.41 m² is close to a flat plate's λb² at that speed
  (0.43 m²).
- **CFD** (D'Ambrosio 2020, figs. 3b, 4b and 7a; flat water at 6 m/s; the half-board values doubled, read from the
  plots) [S]:
  - 70 kgf (714 N with the board) sits in equilibrium at chord angles of 5–11°, depending on where the rider stands
    (0.73–1.16 m from the tail; fig. 7a). Drag is 127–152 N, D/L 0.18–0.21.
  - On the same maps, 1000 N sits at 6.5–14°, D/L 0.20–0.23.
  - The game at 5–7 m/s: chord 15.4–16.8°, steeper than any of those equilibria, and (pressure + friction)/N
    0.23–0.30.
- **The law is right:** NACA TN 2804 measured resistance equal to load × tan(trim) at high trims, with the centre of
  pressure at 0.67 of the mean wetted length [L]. The game reproduces the first within about 15 %. Its pressure
  coefficient is Savitsky's at 4° and λ 3 (`hullForces.ts:35`).
- **Where the level comes from [I]:**
  - In Savitsky's terms, the game's trim needs the load 0.2–0.37 m from the tail, at the rear foot, not at the stance
    middle's 0.615 m. That is the board's pitch equilibrium: where along the board the load acts, against the hull's
    pressure centre and wetted length.
  - The 2026-11-10 flat-water study found the same, 11–18° of attack in a Compress turn.
  - The slow end pays about 0.98 m/s to the hull in the half second, where a real board would pay about 0.6–0.75 m/s
    [I]. The keeping rides pay the same factor at 9–12 m/s (1.75 in the table), so it is a uniform tax.
  - The −0.53 m/s by which the hull separates the slow end from the keeping rides comes from the slow end being slower,
    more loaded and still turning.

**What to change.**
- **Nothing in `PRESSURE_COEFFICIENT`, `planingScales` or `patchForce`.**
- **If the level matters, a measurement first.** Book the board's pitch moments on keeping and slow-end frames: the
  feet's centre of pressure along the board, the hull's pressure centre and wetted length, buoyancy, the fins, and the
  rider's push at the deck. Then set the equilibrium against Savitsky at the measured load point. Candidates [I]:
  - the deep stance's load point with no trim input;
  - a wetted length shorter than Savitsky's for the same draft, because geometric wetting has no spray-root pile-up;
  - the 2/3 pressure-centre rule (`hullForces.ts:41-44`), against TN 4187's 0.69–0.80.
- **What the player would see:** a long turn that ends flat at the foot of the wave bogs, and that is real.
  - A real surfer re-planes by moving the weight forward. Oggiano & Pierella 2018 [S]: lowering the angle of attack
    lowers the drag, with the pressure peak fixed at 0.72 m from the tail.
  - That lever is the rider's (the trim input exists), not the water's. Fixing the level would give back about
    0.2–0.4 m/s in that half second [I]. It is not a fall lever.

## Sources opened this round

- [Haase, Binns, Thomas & Bose 2016, *Wave-piercing catamaran transom stern ventilation process*, author's final (UCL
  Discovery 1520219)](https://discovery.ucl.ac.uk/id/eprint/1520219/1/Thomas_str111HaaseTransomVentilation_final.pdf):
  a 1:22 model of a 98 m catamaran. The transom runs dry at Fr_T 2.5 in the tank, 2.4 in URANS and 2.2 at full-scale
  Reynolds number. Its review gives about 2.5 from Robards & Doctors and Maki, Oving's 1.95, and Hadler's 2–2.5 for
  beam over draft of 1–3.5, plus Maki's four regimes. Applying a ship's number to a surfboard's tail is my transfer
  [I].
- [D'Ambrosio 2020, *Proceedings* 49(1) 68](https://pdfs.semanticscholar.org/f0e6/f889c6dfd8d1398ed2bacb323ed53c02d196.pdf):
  STAR-CCM+ VOF, a 1.904 m board at 6 m/s. Read for its drag and lift maps (figs. 3b and 4b), its equilibria under 50
  and 70 kgf (fig. 7a) and the free surface at equilibrium (fig. 7b). The values are read off the plots.
- [Kapryan & Weinstein 1952, NACA TN 2804](https://ntrs.nasa.gov/api/citations/19930083524/downloads/19930083524.pdf):
  a planing surface with 20° deadrise at speed coefficients 3–25. Its characteristics depend only on the lift
  coefficient at a given trim. The centre of pressure is at 0.67 of the mean wetted length up to 18°, and resistance
  equals load × tan(trim) at 18° or more.
- [Bilinauskaite et al. 2013, *BioMed Res. Int.* 140487](https://pmc.ncbi.nlm.nih.gov/articles/PMC3638706/): CFD of
  scanned swimmers' hands, with their areas and forces (tables 2 and 3).
- [Oggiano & Pierella 2018, *Proceedings* 2(6) 309](https://mdpi-res.com/d_attachment/proceedings/proceedings-02-00309/article_deploy/proceedings-02-00309.pdf):
  three shortboards at 4 and 8 m/s; the bottom's pressure peak is fixed at 0.72 m from the tail.
- **Not re-opened:**
  - Savitsky 1964, in its equations as `hullForces.ts:15` and `compress-drag-2026-11-10/savitsky.py.txt` code them.
  - TN 4187 and Bergmann et al. 2009, through `sources.md` and the consults of 2026-11-10 and 2026-11-14.

## Limits

- **The body rebuild is rough.** It leaves out the trunk's fold, the sway, the flex and the posture's transition, so
  it attributes the force to the legs; it does not prove it. A one-line probe would settle it: print the rider's
  per-part `reaction` impulses (`AttachedRider.ts:5573`), which are already booked by slot.
- **Savitsky** is a flat prismatic plate, valid to τ 15°. The board has rocker and a narrow tail.
- **D'Ambrosio's** board is longer than ours, on flat water, and his numbers are read off plots.
- **Haase's** numbers are ships' transoms. The surfboard's tail sits inside Hadler's beam-over-draft range, but at a
  far smaller Reynolds number.

## A consult-log row for the coordinator

| 2026-12-02 | Surfer track, 3.8h §9 (`claude/after-turn` a8ea4116; read-only; `advisor-drag.md`) | (1) Is 100–300 N of water on a crouched surfer's low body at 45–55° of bank and 6–8 m/s physical, and which part of `waterForces` makes it? (2) Is the hull's pressure drag doubling (−100 → −220 N) as a slowing board comes off its rail physical? | (1) **No**: only the hand touches, 20–45 N (260–470 N buried, a stall). In the game it is the leg spheres (r 0.12 m, 0.125–0.20 m over the deck) tested against the undisturbed surface with no deck or hollow; the slow end's nose-high deck sits at that surface. A real deck there is dry: transom dry above Fr_T 2–2.5 (Haase et al. 2016 and its review), CFD surface −0.17 m at the tail (D'Ambrosio 2020). Fix: the hollow for standing legs plus a transom air path (V/√(g d_T) ≥ 2.5); not the areas or C_d. His call to ship. (2) **Physical**: the hump's front, Savitsky ×1.9 from 8.5 to 5.5 m/s; the law is N tan α (TN 2804). The level is 1.3–1.8× Savitsky and 1.0–1.5× CFD at every speed: the pitch equilibrium, nose-high. Nothing in `hullForces`; measure the pitch ledger if the level matters. **Outcome:** pending. |

## The coordinator's check

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-02, about 08:36 UTC. My readers: `review/r38h5.py` (the body's
water by stance) and a rerun of `advisor/hull_groups.py` (`review/adv_hull_groups.out`).*

- **The code facts hold.** Each leg is one sphere of 7.5 kg at 950 kg/m³ (r 0.1235 m; `riderPosture.ts`), placed 0.35 m
  above the deck and folded by half the leg's compression (`legFold`). A standing part has no deck exclusion (`onDeck`
  needs `!this.upright`). The hollow applies only with `board.hollowOpen` (`?deckHollow=on`), which his address does not
  carry.
- **The body's numbers hold, and they correct mine.** On `bl`'s slow-end rides, from the release to half a second later,
  pooled frames, the force along the board's level track:
  - without the last 0.25 s before the fall: the tuck −215 N (155 frames), Compress −38 N (161 frames): the advisor's 217
    and 39;
  - with those frames: the tuck −321 N, Compress −137 N.
  - My review's "about 300 N" (README §16.1 and §16.3) was the mean of per-ride means, with the roll-over's own frames
    in it. Outside the roll-over it is about 215 N in the tuck and 40 N in Compress. README §16 is corrected in the commit after this
    one.
- **The hull's table** reproduces from the advisor's own reader (`hull_groups.py`). Its Savitsky reference is the project's
  own implementation of his equations; I did not check Savitsky independently.
- **What follows.**
  - The water on the tuck's legs is mostly the model's: a real surfer's legs would stay dry over the ventilated deck while
    the board planes. D-dry already showed it decides no fall; it costs the board about 0.5–0.7 m/s after a long turn.
  - The fix the advisor proposes, the existing hollow for the standing legs plus a transom air path, changes the default
    physics. It is Vicente's call, with online parity in view.
  - The hull's extra drag as the board slows is physical, the front of the planing hump. Nothing changes in `hullForces`.
