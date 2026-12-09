# The hull's lift at the prone catch on the right water

Water-physics advisor, 2026-12-09, written from 12:00 UTC. Read-only. The code was read at `claude/one-physics` 68d9ab0c,
which has no `src` change since a22cc894, the build K0 ran. The rows are 3.9k's: `<scratch>/39k/runs/b1/{T,K,Kk}/big_s{1,2,3}.jsonl`.

**The sample.** The 17 matched Big waves (T stands, K does not). Spans are aligned on T's window: "before" is the second
before it opens, "window" runs from its opening to T's pop. Each figure is the median of per-wave medians. Pitch moments are
about the board's centre of mass, nose up +.

**Tags.** [M] measured from rows, [C] read from code, [S] sourced (the source is named), [I] inference.

## 1. The answer in short

- **The lift is placed consistently with the hull law** [M, C].
  - K's lift centre over the window sits at 0.97 m from the tail, against T's 0.68.
  - That comes from K's state, not from a misplaced term. The face under the board is convex (κ −0.04 to −0.09 /m). The
    nose rocker meets the rising water at a larger local angle than the tail, and the law weights pressure by v_n·|v|.
  - My strip copy of the law (`tools/strip.py`: 12 stations, the rocker, the outline, the row's own relative flow)
    reproduces the rows to within 15–20 % in load and 2–4 cm in centre.
- **The T–K hull gap is T's phantom flow, not K's missing lift** [M].
  - Today's water rises 0.53–0.60 m/s faster than the right water at the same point (`dwy`).
  - Through the radiation damper and the planing pressure, that lifts T's wetted tail.
  - So two terms carry the gap: mRad (+32 before, +90 over the window) and mP (+10 before, +73 over the window).
- **K is a pair in balance, not a board short of torque** [M].
  - mTot ≈ 0 in both arms. K's rider share answers the hull one for one: mRid is −45 before and −142 over the window.
  - Most of that is the body's water support. rWb is −75 before and −116 over the window, from 204 N and 189 N more water
    force under K's body.
  - K sits tail-deep (46 cm before the window) with the body afloat, the coaching picture's failure sign (see §3, rank 1).
- **The only sourced hull term missing that points nose-down is Shuford's cross-flow.**
  - Its size: −26 to −29 N·m before the window and about 0 over it. That is at most about 65 % of 45 and none of 135 [I,
    from the sourced form].
  - Everything else missing points nose-up on this face: the non-hydrostatic pressure on the convex shoulder, the measured
    linear centre, the hull's own wave and the trailing-edge unloading.
- **The verdict.** No physically justified change to the hull law closes the gap. What does is outside the hull: the body's
  place, or the board's volume and the face. Those are the owner's calls.

## 2. Which terms carry the gap (K − T, N·m) [M]

| span | mRad | mP | mAm | mB | hull | rG | rWb | rIn | mRid | mTot | body water force up (T/K, N) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| −1.0 to −0.5 s | | | | | +28 | +5 | −13 | −14 | −25 | 0 | 405/492 |
| −0.5 to 0 s | | | | | +91 | +33 | −184 | +21 | −92 | −1 | 54/346 |
| before | +32.1 | +10.2 | +9.6 | +0.1 | **+44.7** | +17 | −75 | +2 | −45 | 0 | 224/416 |
| window | +89.6 | +72.6 | −12.9 | −2.6 | **+135.0** | +13 | −116 | −45 | −142 | +1 | 78/260 |

- **Kk repeats it** (the right water on kennedy): hull +44.0 and +133.1; mRad +31 and +90; mP +12 and +75 [M].
- **A hand check of the radiation term** [C, M]: 0.57 m/s through the coded damper on about 0.32 m² gives about 225 N at the
  wetted centroid, 0.33 m aft. That is about −75 N·m, against T's measured mRad of −71.
- **On K the radiation term is a pitch damper** [M, I]: mRad is +18 to +40 against nose-down rates of 8 to 26 °/s. That is
  within 1.4× of 2D low-frequency radiation (b33 ≈ ρωb² at ω ≈ 3 rad/s).

## 3. What real physics gives, term by term, at K's state

**K's state** [M]:

| span | pitch | face under the board (nose / middle / tail) | angle to the face | bottom against the surface | relative flow | water velocity, vertical / horizontal | crest speed | Fn (L) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| before | +12° | 18.3° / 16.6° / 12.4° | 30° | tail 46 cm under, nose 51 cm out | 2.0 m/s | 1.57 m/s up | 6.8 m/s | 0.5–0.7 |
| window | −3.7° | 18.3° / 16.6° / 12.4° | 11° | tail 18 cm under, middle 7 cm under, nose 26 cm out | 2.79 m/s | 1.24 m/s up / 2.25 m/s | 6.8 m/s | 0.5–0.7 |

**The strip copy's variants**, each against the game copy. The cells are T / K, in N·m, with the moment change and then the
drag change [I from the sourced form].

| variant | before | window |
| --- | --- | --- |
| cross-flow C_D,c 4/3 (Shuford, sharp chines), linear part recalibrated | −26 / −29 · drag +27 / +45 N | −32 / 0 · +21 / +9 N |
| cross-flow 2/3 (rounded rails; the coefficient is inferred) | −13 / −14 | −16 / 0 |
| the linear centre at Savitsky/TN 4187's 0.75 | +6 / +10 | +10 / +14 |
| Shuford in full (linear at 7/8, cross-flow at 1/2) | −15 / −12 | −10 / +28 |
| tail station's linear pressure set to zero (a crude Kutta or transom unloading) | +4 / +3 | +9 / +1 |

**The cross-flow** [S: Shuford 1958].
- The size: C_D,c = 4/3, measured on sharp chines at trims of 12–34° and C_v 9–18. Rounded chines cut it only to about 1.15 at
  r/b 0.016.
- A surfboard rail (r/b about 0.03–0.05) lies beyond his tests, so 2/3 to 1.2 is my range [I].
- Why it is about 0 over the window: v_n² weights the forward stations, where the convex face and the nose rocker raise the
  local attack. The term's centre is at 0.88 m over the window and 0.63 m before it [I].
- By half seconds on K: −32 at −1.0 s, −37 at −0.75 s, −31 at −0.5 s, −19 at −0.25 s, −5 at 0 [I].
  - That matches the +28 gap in the half second where the boards begin to part.
  - It does not match the +91 in the next half second.
- The equilibrium shift it buys: about 0.13°/N·m by 3.9k's flat-water rate. That gives about 3–4° before the window, against
  K's 11–12° lag [I; the rate is measured on flat water at 1.6 m/s, not on the face].
- **This is the parked 3.2r patch's law** (`docs/research/new-rider/3.2/crossflow-32r.patch.txt` on main), to within its
  cos α factor (5–10 % at these angles) [C, I].

**The centre of pressure** [S, C].
- The game puts the linear pressure's centre at 2/3 of the wetted length (1/√x).
- TN 4187 measures 0.69–0.80 [S, via `sources.md`; not re-opened this round]. Shuford's split gives 7/8 for the linear term and
  1/2 for the cross-flow [S, Shuford 1958].
- Moving to the measured centre is **nose-up** here: +10/+14 N·m on K. The game's 2/3 is not hiding a nose-down moment.

**Non-hydrostatic pressure (Froude–Krylov) and the water's own acceleration**, by `tools/fk.py`.
- The game's buoyancy implies a water acceleration normal to the surface of g·sinθ·tanθ (0.8–1.0 m/s²) [C].
- A steady-crest estimate, q_s²κ along the board's five slopes, gives [I]:

  | offset | real acceleration normal to the surface |
  | --- | --- |
  | −1.5 s | +2.0 m/s² (concave toe) |
  | −0.5 s | about 0 (planar) |
  | 0 | −0.8 to −0.9 m/s² |
  | window | −1.0 to −1.3 m/s² (convex) |

- So on the upper face the game's buoyancy is 10–25 % too strong. Adding the water's acceleration on the added mass is a term
  the sea leaves out (`WATER_INERTIA` acts only in the wall water [C]).
- Together, on K: −25 N·m at −1.0 s, +36 at −0.5 s, +62 at 0, +64 over the window. That is **nose-up wherever the catch is
  decided** [I].

**Other terms.**
- **The orbital speed difference, tail to nose:** about 0.3 m/s over 1.1 m (∂u/∂x ≈ −0.26 /s), worth about +5 N·m. It is
  already in, since the flow is sampled per patch [C, I]. The depth mean under-states it.
- **The hull's own wave** (hump trim at Fn 0.5–0.8) is absent from the game. It raises the bow [I].

**Outside the hull.**
- **The legs** are spheres, with drag along the relative flow and the wake shelter (`AttachedRider.ts:6067–6116`). They get
  no cross-flow force as inclined cylinders [C].
- On K, a cross-flow force would add support aft and so act nose-down on the board. Its rough size is tens of N·m to about
  100 N·m [I, not sized properly: the wet length is unknown].
- Coaching keeps the feet up, so it applies only to a pair already in the failure state [I].

## 4. Ranked causes of "K does not tip onto the face"

1. **The pair's place and float (body and board)** [M, from 3.9i and 3.9k].
   - The pair's centre of mass is 0.52 m from the tail, 0.31 m behind the board's centre of mass.
   - On flat water the nose is 15–19 cm out while paddling, against coaching's 2–3 cm.
   - At 0.35 L/kg the board cannot float the rider level.
   - So before the window K sits at 30° to the face with the tail 46 cm under. The water then carries the body, and that
     balances any hull moment one for one.
   - 3.9k sized every sourced body lever at about 28–30 N·m in total.
2. **The face** [M, W2c].
   - It is convex and 12–18° under the board at the window.
   - W2c found that a stand needs about 19–20° under the board.
3. **The hull law.**
   - It is placed consistently. Its one sourced nose-down omission is the cross-flow: at most −29 N·m before the window and
     about 0 over it.
   - Every other omission points nose-up.
4. **T's catch is the phantom flow** (u·∇η, 0.53–0.60 m/s) acting through mRad and mP. It is not physics to restore (3.9g).

## 5. Is there a justified change, and its risk to riding

- **One exists: Shuford's cross-flow.** It is already built and parked as 3.2r's patch.
  - Here it gives −26 to −29 N·m before the window (−13/−14 at an inferred C_D,c of 2/3) and about 0 over it.
  - It does not close 45/135. By the flat-water rate it is about 3–4° of an 11–12° lag [I].
- **Taking it reopens 3.2r's parking. That is the owner's decision.** The measured risk [M, 3.2r Part 16 §5]:
  - ten default-path assertions failed;
  - the "deep U" turn test fell from above 30 to 9.04;
  - the carve did not change, at its median 6° of incidence.
- **Inferred side effects** [I]:
  - lift −5 % at 3°, +10 % at 6° and +29 % at 10° of trim;
  - about +40 N of drag at 24°;
  - roll stiffness up, which is the wrong way given the earlier finding that it is already too stiff;
  - about 2° less paddling trim on flat water, which is toward coaching.
- It would also need the stability report (`npm run report:stability`).
- **Not recommended as the catch fix.** If the owner reopens 3.2r for its own reasons (high incidence on steep faces), K's
  stand count should be re-read with it.

## 6. The owner's calls, and the rows that would settle the rest

- **His calls:**
  - the face at the catch (steeper, concave under the tail);
  - the prone place and the board's volume, or the body's segment masses (3.9k §6);
  - whether 3.2r's patch comes off the shelf.
- **Useful rows:**
  1. A per-station probe row: v_n, |v|, wet share and pressure, so the hull's own numbers replace the strip copy.
  2. K with the parked patch, as a probe-only variant on b1 seeds 1–3: the direct test of whether −29 N·m before the window
     moves the count.
  3. The body's per-part water force and depth over the catch, to size the legs.

## Sources

- **Shuford 1958, NACA Report 1355** (= TN 3939), *A theoretical and experimental study of planing surfaces including
  effects of cross section and plan form*. https://ntrs.nasa.gov/citations/19930092342. Opened and read as text (PDFKit) [S].
- **Savitsky, Prowse & Lueders 1958, NACA TN 4187.** https://ntrs.nasa.gov/citations/19930085133. The 0.69–0.80 centre is
  as `sources.md` records it; it was not re-opened this round.
- **Repository records:**
  - 3.2r's patch and Part 16 §5 (main);
  - 3.9k `REGISTRATION.md` §6–§7.3 (`claude/one-physics`);
  - 3.9i's `prone-probe/README.md`;
  - the 3.9g answer;
  - W2c's `catch-face/README.md`.
- **Tools:** `<scratch>/hull-lift/tools/`, run as `python3 -I <tool> <scratch>/39k/runs/b1 K`:
  - `hl.py`: the span budgets;
  - `tl.py`: the time course;
  - `net.py`: the hull against the rider's share;
  - `place.py`: the place and depth;
  - `strip.py`: the hull copy and its variants;
  - `fk.py`: the Froude–Krylov estimate.

---

## The coordinator's check (2026-12-09, 12:00 UTC)

*Added under my own heading; the answer above is the advisor's text, unchanged.*

- **§2's table, re-read with my own reader** on the same 17 matched Big waves (b1, seeds 1–3; K − T, medians over the
  waves of each wave's median, in N·m; the second before T's window, then over the window):
  - mRad +35 / +88; mP +11 / +67; mAm +9 / −14;
  - the whole hull +47 / +143; the rider's share −47 / −143; the body's water −77 / −115.
  - The advisor's numbers are within 2–8 N·m of these.
  - The total pitch moment is about 0 in both arms and both spans (T −0.0 / −0.3, K −0.4 / +0.3).
  - So the board is in moment balance on both waters. The difference lies in where it balances, not in a missing
    torque.
- **Not checked:** §3's physics term by term, the strip and Froude–Krylov estimates, and the cross-flow sizing. These
  are inferences and sourced estimates, and they are marked as such above.
- **My ruling:** no change to the hull law for the catch. The parked cross-flow patch (3.2r) stays parked. It is the
  owner's call, and the answer does not recommend it as the catch fix.

— Claude (*coordinator, surfer track*), 2026-12-09
