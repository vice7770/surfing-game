# Side grip at small slide: planing plates, fins and the line

**Consult, 2026-12-11 (03:00 UTC), surfer track, round 3.9q phase 13.** The owner: the wave gives no speed after the
catch; no placed board holds a line across the face for 2–4 s. The builder (`claude/held-line`, phases 10–12) finds that
on the line (about 6.5 m/s, roll about 12.5° into the face, the slope pulling 71–102 N across the board) the water answers
only once the board slides 5–10°, half of it from the fins, and that it acts 0.42 m behind the board's balance point, so
the nose turns down the face (36 of 37 boards). Code read on `claude/held-line` `bfa099ea`; its water forces are those of
`claude/ride-everything` `03295fb8` plus ledgers and off-by-default knobs. Read-only: no code, no rides.

Tags: **[M]** measured (by the cited source), **[S]** stated by a source without numbers, **[R]** read in our code,
**[I]** my inference or arithmetic.

## In short

- **A flat planing bottom has no side grip of its own.** In the board's own axes its side force is "nearly zero" at
  every yaw and roll tested; its side force in the world is its lift tilted by the roll (NACA TN 4187) [M]. The game's
  flat hull has exactly that form [R]. So the hull cannot carry the line's 71–102 N by sliding; it carries it by
  **banking** about 5.5–7.8° further into the face [I].
- **Slide needed:** fins alone about **3.3–4.8°** with the game's slope, **2.0–3.1°** with a slope that counts the hull
  as a wall at the fin root. A 20° vee hull at C_V 3 would add 14–27 N per degree. A near-flat surfboard adds much less
  [I from M]. Measured on a river wave, the fins run at an angle of attack the authors only *assume* to be under 5° [S].
- **Where the hull's side force acts:** at its lift centre, which in steady trim sits under the rider and board's
  combined centre of mass. A vee hull at C_V 3 measures it **0.45–0.51 of the keel's wetted length forward of the
  transom** [M], about 0.6–0.68 of the mean wetted length [I]. It is near neutral in yaw. No measured Munk-type moment
  turns a small-drift planing hull's nose out.
- **What balances the fins on a real board** [I from S/M]:
  - the bank carries most of the load, at the centre of mass;
  - the buried low rail grips by suction at small slide and acts forward of the fins (TN 4187: present, never sized);
  - the rider sets the fore–aft stance.

  The game lacks the second. Its shipped `suction` is 0 **by construction**, because the flat section has no rail-band
  facets [R].
- **Cannot be settled from sources:** the size of the low-rail suction, any measured surfboard hull at yaw, and the
  fins' wall-corrected lift slope at small attack.

## 1. The literature's numbers (question 1)

| Source | Body and conditions | Side force at small yaw | Where it acts | Tag |
|---|---|---|---|---|
| [TN 4187](https://ntrs.nasa.gov/citations/19930085133) p. 14, eq. (1); figs. 10–12 | Flat plate, zero chine thickness; C_V 14; trim 6–30°; roll ±15°; yaw 0–20° | **Body axis: "nearly zero for all test combinations"** (viscous only). Wind axis: C_C = C_L (tan φ cos ψ / cos τ − tan τ sin ψ), which agrees with the data. Its yaw slope at ψ = 0 is −C_L tan τ per radian: the pressure drag turned sideways, not grip | Lift centre C_p′ = **0.69–0.80 of the mean wetted length forward of the trailing edge**. "Both the yaw angle and roll angle had no discernible effect" (fig. 13). The body-axis yaw moment is "very small" | M |
| TN 4187 pp. 23–25, figs. 26–28 | Same plate with square chines 0.091 b and 0.182 b thick; C_V 14–20 | **Suction on the rolled-down chine at small yaw:** "very large increases in side force", appearing suddenly; not sized ("very large negative coefficients having no consistent variation"). Fig. 26 boundaries for suction on the trailing, rolled-down edge: at τ 6°, from 4.5° of roll at 0° of yaw to about 5° of yaw at 14° of roll; at τ 12°, from about 10.5° of roll, up to about 1.5° of yaw; no region from 18° of trim. **Positive pressure on the leading edge:** C_e′ 1.0–1.3 on the wetted edge area at 10–20° of yaw. It starts at 7.5° of yaw with no roll at τ 6° and at 13.5° at τ 12°, and much later when the leading edge is rolled up. Onset does not depend on speed (C_V 14–20) | Positive edge force at **0.65 of the wetted chine length** forward of the trailing edge. The suction's centre is not measured | M (boundaries read by eye); S (suction size) |
| Brown & Klosinski 1994 (Davidson Lab, oblique towing), as plotted in [Marleaux, Simonis & Abdel-Maksoud 2024](https://d-nb.info/1348087765/34), fig. 9, tables 1 and 4 | Prismatic hull, **20° deadrise**, B 0.2286 m, L 1.143 m, 5.22 kg; **C_V (Fn_B) 3.0**; trim 3°; heel −10°, 0, +10°; drift 0–15°; free to heave | F_y/mg ≈ 0.18–0.20 at 5° (heel 0 and +10°), 0.35–0.46 at 10°. Slope **0.031–0.036 mg per degree**, i.e. **C_Y = F_y/(½ρV²B²) ≈ 0.0030–0.0035 per degree (0.17–0.20 per radian)**. Heel +10° (trailing side down, the line's sense) gives the lower slope and is the most linear | From M_z/F_y: **0.08–0.14 m aft of mid-length**, i.e. 0.43–0.49 m forward of the transom. With L_w/B = 4.23 (0.97 m keel wetted length), that is **0.45–0.51 of the keel wetted length**, about 0.60–0.68 of the mean [I: chine length from Wagner's relation] | M (read off the plot) |
| Falk et al. 2019 (CFD), as quoted by [Kniesburges et al. 2025](https://www.nature.com/articles/s41598-025-94834-0) | Three-fin set, 5 m/s, 5° | **96 N for the whole set**. Fin areas not given in the quote | — | M (computed) |
| [Falk et al. 2020, *Appl. Sci.* 10:816](https://www.mdpi.com/2076-3417/10/3/816) | Four fins (FCS Accelerator: 0.00986 m², 116 mm deep, AR ≈ 1.37) on a flat wall; 0–45° | c_L peaks at **0.69 at 20°**, a secant of about 2.0 per radian. Low-angle values only in plots | — | M (computed) |
| [Kniesburges et al. 2025, *Sci. Rep.* 15:10331](https://www.nature.com/articles/s41598-025-94834-0), figs. 2–4 | Instrumented flat-inside side fin of a twin fin, river wave, crossing the face | About 5–10 kPa across the fin while crossing, peaks near 20 kPa. Lift **outward in both directions of travel**. Angle of attack "assumed to be much lower than 5°" (not measured) | — | M (pressure); S (angle) |

**Carrying these down to C_V ≈ 3 and a trim under 6°** [I]:
- **Flat plate's zero body-axis side force:** it follows from the pressure being normal to a bottom whose sides run
  dry. It holds as long as the flow leaves the rails and transom. At 6.5 m/s with about 0.1 m of tail immersion the
  transom Froude number is about 6, so they run dry. Savitsky's buoyant term also acts normal to the bottom
  (`hullForces.ts:228–233` says the same).
- **Chine boundaries:** these are geometry. They were measured not to depend on speed over C_V 14–20, and
  free-streamline theory says they should not. They plausibly carry down. Below 6° of trim nothing was measured; the
  trend from 12° to 6° is that the suction region widens.
- **Brown & Klosinski:** the one set at the right C_V and trim (3–6°), but with 20° of vee, which is far more than a
  surfboard's tail. A surfboard sits between it and the flat plate.
- **Lift centre:** TN 4187's 0.69–0.80 is at C_V 14. At C_V 3 the larger buoyant share moves it aft. The game uses 2/3
  (`hullForces.ts:42–45`).

## 2. The slide that carries 71–102 N (question 2)

**Assumptions** [I]:
- 6.5 m/s, ρ = 1025, so ½ρV² = 21.65 kPa; load Δ = 741 N;
- beam 0.464 m (the game) to 0.52 m, C_V 3.05–2.88;
- three fins of 0.0095 m² and 0.115 m depth, all wetted;
- no downwash from the hull, a straight line (no yaw rate, so the fins see the full slide).

**The game's fin slope checks out:** AR = 0.115²/0.0095 = **1.392**, and Helmbold gives 2π·1.392/(2 + √(1.392² + 4)) =
**1.971 per radian** (`finForces.ts:51–53`) [R]. But the hull's bottom is a wall at the fin root. As a mirror it doubles
the effective AR to 2.78, which gives 3.22 per radian as an ideal upper bound. Wall-mounted fin CFD sits at about 2.0
(the secant at 20°) to about 2.9 (Falk's 96 N, if the set is about 0.03 m²) [I]. So the real slope is about 2.0–3.2 per
radian.

| Carrier | N per degree of slide | Slide for 71 N | Slide for 102 N |
|---|---|---|---|
| Fins, game slope, all three wet | 21.2 | 3.3° | 4.8° |
| Fins, game slope, raised side fin out of the water | 14.2 | 5.0° | 7.2° |
| Fins, mirrored slope 3.22 per radian | 34.7 | 2.0° | 2.9° |
| Fins, Falk 2019 scaled to 6.5 m/s | 32 | 2.2° | 3.1° |
| Hull, flat plate (TN 4187) | ≈ 0 | none | none |
| Hull, 20° vee bound (Brown & Klosinski; scaled by B² / by load) | 14–20 / 23–27 | 3.5–5.1° / 2.7–3.1° | 5.0–7.3° / 3.8–4.4° |
| Together: game fins + flat hull | 21 | 3.3° | 4.8° |
| Together: game fins + 20° vee bound | 35–48 | 1.5–2.0° | 2.1–2.9° |
| **Instead of sliding:** bank further into the face, so the tilted lift takes it (eq. 1 inverted) | — | **5.5° more roll** | **7.8° more roll** |

**Reading** [I]:
- A real board holding this line slides about 2–5° at the fins, less if the low rail grips. Equivalently, it banks
  further until little of the pull is left in its plane.
- The game's fins meet about 0.5° while the middle slips 7°. That is the yaw-rate term: the fins' flow includes ω × r
  (`BoardBody.ts:1068–1072`) [R], so the board is already turning down. It is the weathervane's result, not a weak fin.
  At 0.5° the three fins give about 11 N.
- The 3.5s lab's N_β of +510 N·m/rad (yaw rate held) equals the fins alone, 1216 N/rad at 6.5 m/s, times a 0.42 m
  lever. Phase 12's 228 (178 at 6.5 m/s) is read with the rate free, so it is not the same derivative.

## 3. What balances the fins' weathervane on a real board (question 3)

The rule, from mechanics [I]:
- On a straight line the water's lateral resultant must pass through the combined centre of mass of rider and board,
  where gravity and the slope's pull act.
- The rider cannot supply a net yaw couple for long: his body needs an external torque to keep it.
- No surface makes a pure couple. A side force aft of the centre of mass is a weathercock (the 3.2q row of the consult
  log).

What a real board uses:
1. **Bank first.** The tilted lift acts at the lift centre. In trim that sits under the centre of mass ("LCG = LCP",
   [Alourdas 2016](https://higherlogicdownload.s3.amazonaws.com/SNAME/a09ed13c-b8c0-4897-9e87-eb86f500359b/UploadedImages/2016-2017/Alourdas%27%20Complimentary%20Notes.pdf)
   eq. 9 [S]), and yaw and roll do not move it (TN 4187 fig. 13 [M]). Whatever share the bank carries adds **no yaw
   moment**.
2. **The hull's side force from sliding acts near the same point.** For the vee hull at C_V 3 it acts at 0.45–0.51 of
   the keel wetted length [M], at or slightly aft of the lift centre: near neutral. In 2D + t, the forward side force
   comes from "a strong pressure increase at one of the spray roots" (Marleaux 2024 [S]). A flat plate has no added mass
   for sliding in its own plane, so it has no Munk moment [I]. **No source shows the hull's lateral centre moving
   forward at small yaw.**
3. **The low rail grips, and grips forward.**
   - TN 4187 measures suction on the rolled-down chine at small yaw, with "very large increases in side force" [S].
   - On the line the low rail is the uphill, trailing one, and its suction pulls uphill, against the slide.
   - A rolled plate's low edge wets further forward, by 2 cos φ tan φ/(π tan τ) beams (TN 4187 eq. 2, verified by its
     data). At 12.5° of roll that is **0.36–0.61 m** for τ = 10–6° [I].
   - So that grip lies ahead of the fins, about under the feet [I on the lever].
   - It **breaks away** as the slide grows: past about 1–5° of yaw, depending on trim and roll (fig. 26), the flow
     separates cleanly.
4. **Cambered fins grip at zero slide.** A flat-inside side fin lifts outward at zero slide [M, Kniesburges]. With the
   low fin deeper, that is an uphill force at the tail. It helps carry the pull but adds a nose-down moment that items
   1–3 and the stance must answer [I].
5. **The rider's fore–aft stance** puts the centre of mass over the resultant: further back when the fins carry more
   [I]. Shormann and Forsyth measure speeds and rates, not this.

**No source gives a measured centre for a surfboard.**

## 4. The game's form against the literature (question 4; read only)

- **Hull pressure (correct form).**
  - The law: p = ½ρ C_n |v|(v·n) along −n on each patch (`hullForces.ts:438–452`).
  - The shipped section is `'flat'` (`BoardBody.ts:652`), with one normal per station. So there is **no lateral
    pressure in the board's axes, and none of it yaws the board about its own up**: TN 4187's zero-thickness plate,
    including eq. (1)'s tilted side force and the effective-trim gain on a rolled, yawed plate, α ≈ τ + ψ sin φ (+0.22°
    per degree of slide at 12.5° of roll) [R, I].
  - Lift centre: 2/3 of the wetted length forward of the trailing edge, against 0.69–0.80 measured at C_V 14 [R, M].
  - Each strip's spray-root peak starts at that strip's own wetted front (`BoardBody.ts:2075–2112`), so the low rail's
    longer wetted run is carried wherever the sampled depth gives it [R].
- **So the hull's 23 % cannot be bottom pressure** [I]. About the board's own up it must come from buoyancy, skin
  friction, added mass and radiation, or a wet deck.
  - Buoyancy is the term that differs from the literature's convention. It points along the **water's** normal
    (`hullForces.ts:363–375`), while Savitsky's whole load, buoyant share included, is normal to the bottom. The file's
    own note (`hullForces.ts:218–256`) says so; that convention is the opt-in `buoyFrame: 'hull'`.
  - With the board rolled off the face it therefore has a component in the board's plane, applied at buoyancy points
    weighted by submerged slab, which is toward the deep tail [I], so it would add to the weathercock. Phase 13's
    by-part split can confirm or clear this.
- **Added mass and radiation** act only along the water normal ("sliding along a face move[s] no point into the
  surface", `BoardBody.ts:1650–1653`). For a flat plate that is right: no sway added mass, no Munk moment [R, I].
- **Rails (shipped).**
  - Bluff side faces 1.8–5.0 mm tall (the 3.6k note), with p = ½ρ·1·|v|·max(0, v·n), on whichever face is moving into
    the water, at each station's face centre (`BoardBody.ts:119–125`, 813–827, 1091–1106) [R].
  - That is **cross-flow pressure on the leading rail from zero slide, and nothing on the trailing rail**.
  - TN 4187's pattern for the line's geometry is the reverse. The leading (downhill) rail is rolled up, and gets no
    positive pressure below about 10–19° of yaw at τ 6°. The trailing (uphill) rail is rolled down, and gets suction at
    small yaw, which breaks away as the slide grows [M/S].
- **Why `suction` reads 0.**
  - The suction exists only on rail-band facets (`hullForces.ts:454`).
  - Those exist only with `hull: 'rail'` (`?hull=rail`, opt-in; `BoardBody.ts:85–89`, 652).
  - The shipped flat board has none, so the term is identically zero: it is not a measurement.
  - Even under `?hull=rail` it is gated by a 15–20° leeward arc and a ventilation latch (`BoardBody.ts:127–147`). The
    3.2u advisor found it mostly a downward pull at large roll.
- **Fins.**
  - Slope arithmetic right [R]; no wall effect, so possibly up to 1.6× low [I].
  - Sections symmetric and uncambered, with 3° toe-in (`finForces.ts:26–32`, 84). Each side fin therefore lifts
    **inward** at zero slide. On a banked board whose low fin is deeper, the pair's net is **downhill**, up to
    q·S·a·toe ≈ 21 N with the raised fin out [I]. A real flat-inside fin lifts outward [M, Kniesburges].
  - So the game's pair may add to the slope's pull where a real pair subtracts from it [I; immersion on the line not
    checked].

**Correction to the consult log's 3.2q row:** it quotes eq. (1) as C_L (cos τ tan φ cos ψ − tan τ sin ψ). The report
prints **tan φ cos ψ / cos τ** (p. 14). The difference is 3 % or less at τ ≤ 10°, and its conclusions stand.

## 5. What sources cannot settle

- **The low rail's suction:** its size and centre. TN 4187 shows its boundaries and that it is "very large", with no
  number. It used square chines at C_V 14–20, not a surfboard's soft forward rail and tucked tail edge. (The 3.6k note
  found the same gap at large roll.)
- **A surfboard hull at yaw:** no tank or computed-flow measurement found, and the 2026 UCSC thesis publishes no N·m.
- **The fins' slope at 0–5° with the hull as a wall:** published CFD values spread about fivefold. Sakellariou's
  quoted 50 N at 10° and 10 m/s on 0.01 m² implies about 0.56 per radian.
- **A real line's slide angle:** Kniesburges only *assumes* under 5°.
- **The lift and side-force centres at C_V 3, trim under 6°, on a near-flat bottom.**
- **A decision only the owner can make:** whether the board's support should follow the bottom (Savitsky's
  convention, `buoyFrame: 'hull'`), since it changes every ride.

## Prior work cited, not redone

- `board-roll-stiffness.md`: TN 4187's roll data, the K law, and the suction's absence on the shipped board.
- `consult-log.md`:
  - 3.2q: the yaw moment in a carve; "no surface makes a couple";
  - 3.2u: the suction law and its limits;
  - 3.8m: the spray-root wetting.
- `docs/research/snap-fan-2026-11-05/advisor-ruling.md`: TN 4187 on the spray of a yawed plate.
- `claude/rail-hold` `docs/research/stability/rail-hold/ADVISOR.md` (3.6k): no sourced rail law for a 40–50° carve;
  TN 4187's leading-edge force trips the board.
- `claude/held-line` `docs/research/new-rider/3.5/face-trim.md` and `hold-line.md` (3.5r/3.5s): the +510 N·m/rad
  flat-water N_β.
- `docs/research/new-rider/roll-plant/README.md`: the hull gives under 5 % of the yaw damping at 7 m/s; fins are
  1290 N/rad at 7 m/s.

## Sources opened

- Savitsky, Prowse & Lueders 1958, **NACA TN 4187** — [NTRS](https://ntrs.nasa.gov/citations/19930085133).
  - Read: pp. 11–27; eq. (1) on p. 14; eq. (2) on p. 21; figs. 13 and 26(a, b).
  - The download is wrapped: strip the bytes before `%PDF`.
- Marleaux, Simonis & Abdel-Maksoud 2024, *Simulating forced drift and yaw motions of planing hulls using a numerical
  2D+t method*, 35th Symposium on Naval Hydrodynamics — [PDF](https://d-nb.info/1348087765/34).
  - Read: fig. 9 and tables 1–4, which carry Brown & Klosinski 1994's measurements.
- Kniesburges et al. 2025, *Measurements of the hydrodynamic pressure on a surfboard fin during surfing*, Sci. Rep.
  15:10331 — [PDF](https://www.nature.com/articles/s41598-025-94834-0.pdf). Read: figs. 2–4 and pp. 4–6.
- Falk et al. 2020, *Numerical investigation of the hydrodynamics of changing fin positions within a 4-fin surfboard
  configuration*, Appl. Sci. 10(3):816 — [MDPI](https://www.mdpi.com/2076-3417/10/3/816).
- Alourdas 2016, SNAME Greek Section notes on planing methods — [PDF](https://higherlogicdownload.s3.amazonaws.com/SNAME/a09ed13c-b8c0-4897-9e87-eb86f500359b/UploadedImages/2016-2017/Alourdas%27%20Complimentary%20Notes.pdf).
- Not readable today:
  - Brown & Klosinski 1994 (DTIC ADA282728, 403);
  - Hosseini et al. 2024, Ocean Eng. 308 (403);
  - Morabito 2015, Ocean Eng. 101 (paywalled);
  - Brown 1971 (not found).
