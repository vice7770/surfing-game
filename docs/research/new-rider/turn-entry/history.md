# History: what has been tried for the turn's first half second and the rail's depth

*Read-only research for the "turn's entry" memo. Compiled 2026-12-09 from `origin/claude/ride-everything` (13c3028a),
`origin/claude/the-record` (76f2d49c, the consult log), round branches named below, and the worktree
`scratch/wt/turn-round` (branch `claude/turn-round`, HEAD 5f52d85d; line numbers below are from that tree).
Abbreviations: CL = consult log `docs/research/new-rider/3.5/consult-codex-2026-11-18.md` (line numbers as fetched at 76f2d49c);
WO = `docs/superpowers/handoffs/2026-12-09-work-order-turn-round.md`; HSM = `docs/research/new-rider/how-the-surfer-moves.html`
(text section); HO = `docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md`; PU = `2026-11-24-cross-machine-pickup.md`;
AR = `src/physics/AttachedRider.ts`. "Sept" = the old rider's September studies (`docs/research/*-study.md`); their results are
on a different rider and balance, so they bear on physics/plant claims more than on the predictive balance. [I] = my inference.*

Bench unless stated: Canyon Big seeds 1–3, his address (braced legs since 12-02, dry legs since 12-04), full stick ±1 at tS 1.0
for 1 s; H = heading toward the steer; "falls" = balance falls of 36 Compress turns; rule 9 = his four pass lines.

---

## 0. The two figures to re-check (exact sources and definitions)

### 0.1 3.6l: "the feet use at most 0.44 of their bound through +0.5 s, and the pace is the balance's own aim"
- **Source:** `origin/claude/lean-speed` `docs/research/stability/lean-speed/README.md` (builder 47d60a57, review §12 at 7c1f4198):
  §1 item 2 (README l.233: "the feet are far from their edge while it comes in (≤ 0.44 of their bound through +0.5 s)");
  §3 table, column "|T| / bound at +0.5 s" = 0.05–0.44 (tall 0.21/0.39/0.40/0.44; Compress 0.11/0.32/0.35/0.42; tuck
  0.05/0.28/0.30/0.40 at 6/7/8/9.5 m/s). CL l.5471–5548 summary: "The feet use at most 0.44 of their bound through +0.5 s,
  and the raw ankle command at most 0.21 of its 0.25 rad."
- **Field / normalisation** (README §0.1, l.58–61): T = k_a (θ − φ − δ) + c_a (θ̇ − φ̇), k_a 800 N·m/rad, c_a 80 N·m·s/rad
  (the torque row of `rollModel.yawRows`); bound = m d √(g² + (v r)²) = 73 kg × 0.13 m × turn's load (93.1 N·m straight),
  r from the plan's own yaw rate (three passes, l.508). "Largest |T| / bound over ticks 0–30".
- **IMPORTANT [M from README]: this is on the balance's own linear picture, not the game.** The controller closed on its own
  model, rail 0, the bench's ask ramped at 1.4 rad/s, 12 points (tall 0 m, Compress 0.30 m, tuck 0.45 m × 6, 7, 8, 9.5 m/s).
  README "Still unverified": "Everything here is on the balance's own picture… None of the candidates was run in the game."
  The picture has no rail bite, no capsize, no heave. The feet reach ≥ 0.9 of the bound only at 0.98–1.00 s (4 of 12 points).
- "The pace is the balance's own aim": the reference is a finished steady turn with no rates in it; giving it its own rates
  leans 1.9–3.2× faster, a stepped ask 1.9–2.5×, the bank weight × 0.5 1.23–1.39×; the matched 0.1 s delay changes the lean
  by "exactly nothing"; muscle lag ±8–13 %; hips 1–9 % (README §1 item 1).
- **Game-side companions (not the same quantity):** 3.6l review (CL l.5393ff): in the game's 1 s bench the ankle is at its range
  on 2–4 % of steer ticks; 3.8c (§0.2 source) ankle torque / soles' moment (load × 0.13 m), tS 1.0–2.5, braced: median 0.40 /
  0.34 / 0.32, p90 0.82 / 0.67 / 0.69 (tall / Compress / tuck); range or bite binds on 8.5 / 6.3 / 7.7 % of frames. 3.6k (CL
  l.5346ff): on his address `setAnkle` has no strength bound (∞) unless `ankleLimit: 'feet'`; the 93 N·m is a derivation.

### 0.2 3.8c: "the Compress roll moment is 6–20 N·m short of the board's 55–60 N·m step"
- **Source:** `origin/claude/deep-lean` `docs/research/stability/deep-lean/README.md` (builder bb4b4f55; review §14 66a0da05);
  CL l.6929–6976.
- **Field (README l.34–38):** M = "the board's roll ledger's `rider` residual (N·m about the board's long axis, the feet's push
  and the pair's inertia; + puts the inside rail down)". Per ride the median over a 0.25 s window, then the median over rides
  attached through the window's end. Rows: 3.8a's `fix-braced` rows (braced legs, not dry; today's wave, not `vb`), his address
  `&cueLater=on&plantFloor=6&flows=three`, Big Hs 2.4 m Tp 14 s, seeds 1–3, 36 turns per stance.
- **"6–20 N·m short" = §1.2 paired table** (deep minus tall, same wave and side, windows tS 1.25–2.5):
  Compress −9.8 / −6.4 / −11.1 / −15.5 / −7.3; tuck −9.9 / −14.7 / −11.9 / −19.9 / −14.8 N·m.
  **So Compress alone is 6.4–15.5 N·m short; the 20 is the tuck's** [M, from the table]. WO §2 attributes 6–20 to Compress.
- **"The step" = §1.3**, a binned table, not a fitted threshold: every attached standing frame tS 1.0–2.5 at 8.5–10.5 m/s through
  the water, median rail per 20 N·m bin of M: 40–60 N·m → 8.4 / 14.5 / 11.5° (braced tall / Compress / tuck); 60–80 → 24.5 /
  21.2 / 23.8°. "Below about 55–60 N·m the rail stays near 8–15°; past it the board goes over onto its rail (21–31°)."
  [I] The 55–60 location is read between bins 20 N·m wide.
- M ≈ load × cPA: regression slope 0.72–0.88, r 0.77–0.85 in every stance. Chain medians (braced, §1.1, tall/Compress/tuck):
  M at tS 1.5–1.75 52.6 / 50.2 / 37.1; at 1.75–2.0 68.5 / 55.2 / 52.2 N·m; rail 25.4 / 15.2 / 14.2°.
- Coordinator's correction (CL l.6955): at tS 1.75–2.0 the deep weight is as far in as tall's (cPA +0.015 / +0.001 m) but the
  feet carry 99–111 N less: "the lever and the drop are one mechanism in two phases".

---

## 1. The lean's pace (LEAN_IN_RATE, leanPace, entryPace, the doubled pace)

| Tried | Result [measured] | His verdict | Source |
|---|---|---|---|
| 3.2f: new rider's pace set (old REFERENCE_RATE was 5 rad/s) | — | — | AR:701–730 note |
| 3.2L: LEAN_IN_RATE 0.5 rad/s | 45° rail took 1.6 s; 2.55 s to 30° standing, never in Compress | "the surfer is no longer able to turn sharply. Even in compress and snap the surfer barely turn... Now its too stiff barely turn in compress." (mid-Nov, date not in note) | AR:707–711; WO §10 |
| LEAN_IN_RATE = 1.4 rad/s (current) | Derived twice: Forsyth 0.7 rad in 0.5 s; g d/h² = 2.76 rad/s² over 0.5 s → 1.38. 30° rail in 0.85 s tall, 0.97 s Compress; "faster values turn no better in Compress and fall sooner" (3.2 grid) | — | AR:701–730 |
| 3.6b `?leanPace=stance` (pace × (h_tall/h)²: 2.33 Compress, 4.41 tuck) | Big Compress +1.1° at +0.5 s (20/28 up), +3.4° at +1.0 s; full report 51 regressing rides (39 sooner falls); tuck falls before release 33/36 vs 20; swing grows | none recorded; coordinator: "moot unless the arm returns" re "no bound widened" | CL l.3613–3690; AR:2125–2134 |
| 3.6b `?turnGains=firm` (rho 10→5 while lean asked) | Compress course at +0.5 s −1.0° median (4/28 up); Big falls 77→80; 30 regressing rides | — | CL l.3640–3650; AR:2136–2144 |
| 3.6l (picture only) C3a/C3b: reference with its own rates (± feed-forward along it) | lean 1.89–3.76× faster, but 20–73 deg/s more wrong-way yaw; fail the feet/ankle lines; gate 0/24 | — | lean-speed README §2, §5; CL l.5480–5500 |
| 3.6l C4: 728 weight designs | none qualifies; fastest 1.42× | — | same |
| 3.6l LP: fastest lean the feet can make (picture) | 2.7–3.6× at +0.5 s (32–49°) with ankle at range + twist at its 100 N·m clamp holding the nose; ankle alone 1.08–1.82×; twist smoothed 2.5–3.5×; board has turned −6 to +2° | "a bound on the picture" (coordinator) | README §4; CL l.5490–5520 |
| 3.8o what-ifs at reversal: pace ×2 and a step | 1 s turn lasting Compress 15 → 12 → 3 of 36 | — | CL l.7892–7905 |
| 3.8r "pace alone" at reversal (dry legs) | −0.9° at +0.5 s (old way first); "the sink is what makes the faster lean safe" | — | CL l.8014–8035 |
| 3.8u U3 `pace` (×2 at the onset, no sink) | b1 Compress +4.28° by tS 2.5 (23/23 up), 7 falls vs 9; b2 +3.79°; ~8° more lean at +0.5 s; board first swings further the wrong way; tall falls more (17 vs 13), 25 of 28 sooner falls tall; Medium his way 5–7 sooner falls after the release, no faster turn | — | CL l.8120–8160; HSM 715–721 |
| 3.8u U1/U2 (half sink + ×2 pace at entry) | Compress turns less, left turns go over after release | "Not to be retried" (coordinator) | CL l.8127; WO §10 |
| 3.8v P = braced + `?entryPace=pace-compress` | b1 meets lines 1,2,4; held-out b1 +3.45° (9/10 up), falls 2→3, one lasting ride lost (base reserve 0.06); full report Big 50 vs 52; 3 Compress sooner falls | 12-03 ~21:00 (ride list incl. this as ride 3): "it is getting better, the turns are faster and no degradation of balance. It is still not good, and the turn is not faster enough." 12-04 ~16:25: "the 3. fast turn looks like there is a faster turn but reverse is responsive" | CL l.8169–8205; PU l.858–866, 706–708 |
| 3.8v Pd (dry legs + entryPace) | Compress 10 vs 8 falls, two w6 left turns lost; +2.82° | — | CL l.8155–8180 |
| 3.8w: pace scaled by speed | checked and dropped before any build | — | CL l.8207–8210 |
| 3.9j A2 `&entryPace=pace-compress` on `vb` Big | H(2.5) +10.2° (16/16 up), H(1.5) +1.5°, H(2.0) +4.6°; S1 19 vs 18; 7–14 sooner falls per bench; steer vW −0.1 to −0.8 m/s; G3 not faster | — (fails) | turn-round README §3; CL l.8725ff |
| Sept bottom-turn-entry: lower rate gain (3.6→2.8/2.2/1.8/1.4), global and entry-only | 2.2 turns 99° in 0.93 s from turn start, keeps no more speed; breaks rail changes, mid-turn wobble (15–24 test fails); ≤1.8 falls | — | `bottom-turn-entry-study.md` |
| Sept lean-in: LEAN_IN_FEED (rate fed forward), min-jerk 0.2–0.5 s, bang-bang 2–4 rad/s² | every full-feed shape falls (0.3–1.4 s); half/no feed turn slower than today | "don't-retry list" | `lean-in-study.md`; WO §10 "Fell. Do not retry" |
| Sept rail-control braking curve (A 1.5 rad/s², near 5–20°) | deep U crouched +10–15° by 1.0 s; breaks rail change/held-rider tests; on waves nothing measurable; "not built" | — | `rail-control-study.md` |

**Do-not-retry notes:** LEAN_IN_FEED (lean-in study; WO §10); half sink at entry U1/U2 (3.8u); faster return at release
(3.6p; 3.8i E-pace2/E-pace4: "cuts the run-on and saves no falls. Not to be retried", WO §10). 3.2q's felt-lean hold (AR:3054–3063,
"so nobody rebuilds it"). A body leaning faster than its pull "falls in" (Sept).

## 2. The counter-steer / wrong-way swing at the onset

| Tried / measured | Result | His verdict | Source |
|---|---|---|---|
| Game measure (3.6j off rows, read at 3.6l review) | heading first swings away: tall 20/20 by 4.6°, Compress 15/16 by 3.0°, Crouch 9/11 by 1.7°; back to ~0 at +0.5 s | — | CL l.5505–5512; HSM 632 |
| Braced baseline | H at +0.5 s between −1.8° and +0.7° in every stance | — | WO §2 (baseline-full.json) |
| Picture (3.6l): yaw at +0.25 s | −21/−17/−12/−7 deg/s; "every faster lean of the same kind swings the board further the wrong way" | — | CL l.5420–5425; lean-speed README §1.3 |
| Sept entry study: yaw torque on the board at entry 20–60 N·m (probe) | removes the wrong-way yaw, turn no quicker (45° vs 50° at 1 s); "The counter-steer helps the body fall in" | — | `bottom-turn-entry-study.md` "What the entry is" |
| Sept "rail first" (feet roll board past the body at entry, 0.25–1 of range) | yaw right way at 0.17 s, but board bogs (83→46 % speed), falls at 1.17 s / 0.6 s; "The rail-first redesign is refuted" | — | same |
| Sept rail-change rule: "feet never roll the board away from the lean asked" (upper body's swing throws the lean) | fixed rail changes/top turns on the old rider; hard turn 61→52° | user's direction "the upper body starts the new lean" | `rail-change-study.md`; AR:378–392. [I] For the new predictive rider the rule is "kept in form; with no gain on the bank's angle it never acts" (AR:4707–4708) |
| 3.6j `?turnFirst=on` (feet tilt board past body by steer × 0.25 rad) | 41 of 47 steer falls over the outside rail; ankle at range 57 % of steer frames | rode? no; the design was approved by him ("Yes, start 3.6j") | CL l.5228–5296 |
| 3.6r picture design | +1–11° by 1.5 s on picture with ≤0.9° more swing out first | — | HSM 833 |
| 3.6l gate held "no further the wrong way first" as a hard line; coordinator asked Codex whether to "price the swing against the turn it buys" | open question | — | CL l.5530–5535 |
| 3.8p boardFirst `hips` at reversal | board turns new way ~0.1 s then swings back harder; −5.1° at +0.5 s | — | CL l.7958–7975 |

## 3. The ankle roll (±0.25 rad, ankle bite, pushAnkle, ankleRange, ankleLever)

| Tried | Result | His verdict | Source |
|---|---|---|---|
| ANKLE_REST_RANGE 0.25 rad — derivation: the rest at which feet's CoP reaches 0.13 m under one body weight, hull ~730 N·m/rad | — | — | AR:521–532, 1581–1600 |
| 3.3k `?ankleRange=wide` (×2) / `load` | "tested against its stated prediction and innocent (72 of 72 still fall, median Δ 0.000 s)"; joint at bound in 1 of 72 | — | HO l.184–186; AR:1577–1600 |
| 3.3 series result | ankle and hull in series: 94–99 % of each ankle correction rolls the board; ±0.25 rad buys 3.0–12.6 N·m vs 316 N·m at 52.3° | "Ruled out here and not to be re-proposed: … the ankle's own 800 N·m/rad … and the clamp" | HO l.370–377 |
| Sept rail-change sweep: ankle rest range ×2 | "worse" | — | `rail-change-study.md` sweep table |
| 3.6h `?pushAnkle=0.75/0.5/0.35/0.25` (feedback ankle row scaled in deep stances) | fewest falls 21/39 at 0.35, but board comes round less at +1.0 s (−0.33 to −0.66°); straight swing 0.64/0.67 at 0.5 | — | CL l.4530–4600; AR:2146–2152 |
| 3.6i §6: ankle raw ask past 0.25 rad in 22/24 bench steer falls (12/12 his-way); only ~0.12 s before escape | "reads as the end of the fall, not its cause… a range is Vicente's to change… no case for it yet" | not put to him | CL l.4890–4900 |
| 3.6l picture: raw ankle ≤ 0.21 of its 0.25 rad; ankle alone reaches 1.5× lean at only 6/12 points | — | — | §0.1 above |
| 3.8c `?ankleLever=on` (ankle × min(1, L/0.846) with balance told) | falls 10/6/4 (steadiest Big turns measured), Compress −1.6° vs braced; Medium his way 3 vs 0 | — | CL l.6940–6950; AR:1749–1757 |
| 3.8c `?ankleLever=body` (balance not told) | every stance +6–8° turn; falls 15/11/15 | — | same |
| 3.8p `feet` (ankle rest at bound toward old side at reversal) | 32 falls, 4 lasting, over the outside rail "as in 3.6j" | — | CL l.7962–7970 |
| `ankleLimit: 'feet'` (bounds moment by the soles) exists as a switch; off on his address (ankle unbounded) | — | — | CL l.5370–5374; AR:4297 |

## 4. The hips' twist (100 N·m, pushTwist, legTwist, twistPicture, turnFirst, boardFirst)

| Tried | Result | His verdict | Source |
|---|---|---|---|
| TWIST_BODY_TORQUE = 100 N·m (McNabb 2024, ~50 N·m a leg), min with grip 0.9 × legLoad × 0.315 m (~200 N·m fully loaded) | twist end-stop (unsourced) peaks 132 median, 241 max N·m, over 100 in 32/54 rows (3.5j era) | — | AR:675–691; CL l.801–870 |
| Sept angulation: yaw couple 20–40 N·m through the feet (unreacted probe) | fins carry 16–31 % of pull, G 1.2–1.5; but "No steady twist through the feet" (body yaw momentum ~4 N·m·s per turn) | — | `angulation-study.md` |
| 3.6h `?pushTwist=…` | barely touches the swing (0.99–1.04 in Compress) | — | CL l.4585 |
| 3.6i named fall: twist sent hits ±100 N·m in 6 of 24 bench falls | — | — | CL l.4863, 4895 |
| 3.6i E1 `?turnAim=board` (tall's steady turn, held twist ×4: 24 vs 6 N·m) | Compress +1.5 s turn 22.9→13.2° | 11-27: "compress is back to have a nudge while turning stoping the surfer to fully turn at will. This system is not correctly implemented" (with c3x) | CL l.4990–5060; HSM 771–776 |
| 3.6x plans (picture-free, game physics) | "The good plans take some of the hips' twist out at the start and give it back after you let go" | — | HSM 873 |
| 3.6l LP: the 2.7–3.6× plan needs the twist at its ±100 N·m clamp holding the nose | picture only | — | §0.1 |
| 3.8a `?legTwist=chain` / `braced` (passive leg impedance on twist) | braced falls 13/9/6 vs 15/19/20, lasting 9/15/18; turn −0.68/−0.78/−5.37° | 11-30 ~23:45: "looks more stable, no wobble … next step should be make compress more agile for sharper turns"; 12-02 "Yes, braced is normal" | CL l.6770–6845; HO rule 9 |
| 3.8b D1 `?twistPicture=on` (balance designed for braced twist) | falls 14/11/10; Compress +5.05° vs braced; half-gains +6.35° with 12 falls; twist command rings ±100 N·m at ~2.5 Hz on a tw-catch ride | 12-01 ~19:25: "the turn is still quite slow its not as agile on the turn yet … on a bigger wave there was wobble once and the surfer fell" | CL l.6865–6960; PU l.1840–1846 |
| 3.8k `?hipsRelease=on` (hips stop pushing 0.3 s at release) | Compress 7 vs 9; board turns ~2° less after release | 12-02 ruling "Yes, it counts" (run-on is turn) → dropped (switch removed from code) | HSM 681–685; WO §10 |
| 3.8o reversal ledger: hips' twist held −17 to −40 N·m of ±100; 3.8p correction: command already pushes ~21 N·m the new way, wound spring holds the old way | — | — | CL l.7905–7990 |
| 3.8p `?boardFirst=hips` / `feet` / `pace` | 25/11 lasting, −5.1° at +0.5 s; 32/4; 34/2 (+19.7° on 6 up). "The board cannot lead while the old turn holds his lean" | — | CL l.7958–7980 |
| Snap: shoulders wind first (TWIST_TORQUE 120, rotor); at 16 rad/s the twist reaction "first turns the board away from the turn" and cut Snap's turn | old/Snap path | owner's snap research 11-05 | AR:1046–1058 |

## 5. Angulation or knee drive

| Tried | Result | His verdict | Source |
|---|---|---|---|
| Sept angulation study (option A) | "no angulation is missing"; planing hull pull per rail = 1 (Brown & Klosinski); Forsyth's 1.41 g / 55° lean were our arithmetic; "Don't build rail grip" | user took it on locally (09-30) | `angulation-study.md` |
| Sept body-lean study | body leans on its own force line (0–5° still water, 3° past on waves) | — | `body-lean-study.md` |
| 3.3e: Compress already deepest posture measured (114° flexion) — "Depth is the wrong axis" | — | — | HO l.168 |
| 3.8c: tall's knee drop 0.27 m into the turn presses the board over the step (catch adds 70–110 N); Compress has 0.05 m left, tuck none | — | — | deep-lean README §1.2; HSM 641, 647 |
| 3.8c CF-D (Compress let go before steer, pressed 0.2 s in) | Compress tall's moment (69.6 vs 69.1 N·m) and rail at 1.75–2.0, +1.9°, 7 falls vs 9; moment falls back after tS 2.0 | his own hand-dip 12-01: "it does increase but also makes it more unstable because of the quick stance change" | CL l.6950, 6985; HSM 904 |
| 3.8d `?leanMetres=moment` / `height` (lean asked ×1.12–1.57 Compress, ×1.26–2.2 tuck) | moment: +3.7° (21/22), falls 10 vs 9, Crouch 14 vs 6; height: +10.6°, 13 and 14 falls; late falls when moment ≥ 70 N·m and roll ≥ 25° at release | "Not now" to a feel ride of M (12-02 ~00:10) | CL l.6978–7037; PU l.1729 |
| 3.8e `?rollEdge` / 3.8g `ahead` (limit lean once board near edge) | 1 s: too late (board answers 0.2–0.25 s after); 2 s: holds board ~28°; `ahead` keeps 7.7° less roll, falls 15→7 on moved rides but −16.6° turn | — | CL l.7094–7230; AR:1786–1810 |
| 3.6i E2 / 3.6u / 3.6w over-lean after release (B′) | body leans to ~48° in 0.6 s after release (Compress) | B′ 11-30: "seems to be more stable, board does seem to drift but the surfer falls" | HSM 846–864; CL l.6695–6700 |
| 3.8i: 4,800 ways out searched | none keeps him up once the board turned 45–70° on the flat bottom | — | HSM 680 |

## 6. Weight fore and aft (trim, stanceFwd, exitEarly, carveRelease)

| Tried | Result | His verdict | Source |
|---|---|---|---|
| Sept angulation: trim back / stance aft | fins gain nothing steady; 0.2 m aft falls | — | `angulation-study.md` |
| 3.8i/3.8l: centring his weight | "changes nothing"; feet press at the stance middle or up to 8 cm ahead | — | HSM 677, 687 |
| 3.8x lab (board alone, held turn) | 40–45° rail at 6 m/s holds a real cutback's pull only with weight 15 cm further forward (band 0.05–0.25 m, moves forward with speed); pull sags to ~half ~0.5 s after rail set | — | HSM 723 |
| 3.8y: game's surfer stands ~0.24 m behind board's middle in every deep turn; trim moves ≤ ~6 cm | — | his 12-03 "the surfer positioning is still not realistic" read as this | HSM 724; PU l.858–870 |
| 3.8z weight forward during the carve (pressure target) | follows ~1 s late (passive pitch damping 0.3 s, 3.9d); f15-steer 10 vs 9 falls, H −0.22°, 5 lost; his way +6.0° but 5 sooner; reverse ~12° slower; 25° arms inert | — | CL l.8379–8400; WO §10 |
| 3.9b `?stanceFwd=5|10|15` | F10: +4.6° lean at +1.0 s, +5.56° by tS 2.5, more Medium speed; board keeps 29–55° rail after release: 15 vs 9 falls, 19 lasting lost | — | CL l.8445–8472; WO §2 |
| 3.9d `?carveRelease=r1|r2|r3` | R1 13 falls/17 lost; R2 15/8; R3 7 vs 9, +0.49°, costs on reversal (11 vs 9, 3 lost) and held-out; ankle push moves 10 cm in 0.32 s | — | CL l.8493–8513 |
| 3.9e/3.9j `?exitEarly=x2|x1` (rule 14) | X2 e1: +7.0° G1 but 17 lasting lost, 26 sooner, roll-overs 10→16; X1: +1.4° (not faster), 3 lost | — | turn-round README §4 |
| Memory: he holds R2 from 0.1–0.3 s after standing and trims forward at the stand | — | — | MEMORY.md "Owner rides with Compress" |

## 7. The dip (turnDip, reverseDip, DIP, sink)

| Tried | Result | His verdict | Source |
|---|---|---|---|
| Ruling C (11-17) held Compress + deepen key; rule 13 (12-02): "Yes, on its own" | — | see §R | HO rule 13 |
| 3.5b: no free self-release (kneeStrength bounds force, not length); leg needs 0.45–0.52 s for the last 0.15 m | a self-release would be "a clock or a new rule" needing his ruling | — | HO l.1146–1160, 1290 |
| 3.8d `?turnDip=on` (Compress let go 0.25 s at onset) | +2.0°, 5 falls vs 9, one slow ride lost in stance change; held-out seeds 4–5: 3 vs 4, +1.24°, 0 lost | 12-03 ~21:00 (ride 4): "for the 4. for now i cannot let go of the stance because causes to bunch inbalance so the surfer falls" → dropped | CL l.6985–7010, 8000; PU l.858–866 |
| 3.8n D1/D2/D3 | D1 5 falls +2.00°; D2 (deepen at onset, clip timing) 7 falls −7.03°; D3 −6.07°; low comes with the board flat (tuck moment 16–25 N·m lower) | — | CL l.7931–7956 |
| 3.8q E1 sink once rail set / E2 half-rung / E3 D1 ≥ 7.5 m/s | E1 −8.93°, 4 lost; E2 tall 7 vs 13, Compress 6 vs 9, −0.85°; E3 gate does not replicate on 4–5. "The depth decides the board's moment" | — | CL l.7992–8012 |
| 3.8u U1/U2 half sink at entry | sink "is not its safety at the entry" | "Not to be retried" | CL l.8127, 8140 |
| 3.8r `?reverseDip=sink|sink-pace|up-pace` | V2 dry: +15.1/+21.2° at +1.0 s, falls 21→18 / 33→32, none lost; V3 up: 7° old way first, 10 lost | — | CL l.8014–8040 |
| 3.8s/3.8t `sink-pace-compress` | held-out Compress +14.5° (8/8 up); tall triples falls → Compress only | 12-04: "reverse is responsive" | CL l.8040–8075; PU l.706–708 |
| 3.9j A1 on `vb` | turn-back −0.30 s (rb1), −0.20 s (rb2), −0.31 s held-out; +0.7° at +0.5 s, +16° at +1.0 s; 3 lasting lost vs 2 gained; V1 missed | to him for feel (12-09) | turn-round README §3; CL l.8725–8835 |
| Video read 31 (his "This is the agily im looking for"): tall→low ~0.4 s, low with board on its rail and body leaning in | — | 12-02 | CL l.7740–7765 |

## 8. An arm or gaze lead as a physical move

| Tried | Result | His verdict | Source |
|---|---|---|---|
| Footage: an arm rises 0.04–0.3 s before the rail bites in 16 of 28 turns (clips 8–15), not in every turn (often not in bottom turns); gaze up and along the line 50/50 (clip 29), 8/8 (clip 27); "What no source shows: that the arm or the gaze is a plan" | — | — | HSM 588–592 |
| Arm lead must be conditional (on the open-face turn, misses inside the slab) | — | — | CL l.198–200 |
| 3.6z Part B: arms, head-ahead, hand to wave, brace — **drawn only**, physics frame-identical | arm reach leads 5° roll by 0.08–0.10 s on flat water | his three-flow model puts reactions as drawn-only (§R) | `claude/three-flow` README Part B; CL l.6519–6560 |
| As a physical lever: never built as a force/torque path for the new rider. Old rider: upper-body swing rotor (SWING_TORQUE 200 N·m, ±1.2 rad) throws the lean (rail-change rule); 3.5h `?trunk mass` moves mass with fold | — | 11-30 ~19:20 (on the reflex/realism moves): "those moves are more for realism and physics help. Itself should not fix the big 'stability and agility issue'" | AR:635–651; CL l.6726 |
| Sept angulation: hand in water gives ≤10 N·m | — | — | `angulation-study.md` |
| Expressibility: game has one arm carriage scalar and no gaze channel (handoff era) | — | — | HO l.1619, 1833 |

[I] An arm/trunk move as a physical yaw/roll impulse at the onset is untried on the new rider; the twist channel (§4) is the only
upper-body yaw actuator in the balance, and its reaction "first turns the board away" (Snap note AR:1054–1057).

## 9. A planned lean (turnPlan, turnAim, rule 10)

| Tried | Result | His verdict | Source |
|---|---|---|---|
| 3.6i E2 `?turnPlan=0.25|0.5` (plan on own model, feed-forward) | 0.25: 49/80 bench, 23 regressions, −0.70/+5.36°; 0.5: 46/80, 12 reg, −0.18/+3.96°; Compress `turnPlan=0.5` +1.5 s 25.4→37.5° | — | CL l.4920–4940, 5040 |
| 3.6i E1 `turnAim=board`; E12; c3x | see §4 (withdrawn: holds turn back) | 11-27 "nudge" quote (§4) | CL l.5000–5060 |
| 3.6j `turnFirst=aim` (no yaw/slip aim) | straight rides fall 18/36 (unsensed slip FF); diagnostic: board 16–55° less by +1.5 s → "the turn as it ships is the balance's aim" | — | CL l.5228–5296 |
| 3.6l picture candidates (A2 ankle offset, rail lead C2a/C2b, rates C3) | 0/24 gate; A2 0.39–0.81×; C2b leans wrong way | — | §1, §2 |
| 3.6m/3.6n/3.6q/3.6r/3.6s/3.6t/3.6u/3.6w (option B, measured picture, slip aim) | 3.6u: Compress +26.5° by 1.5 s, steer falls 8/80, but falls after release 38/80; 3.6w shorter push 27/72 | B′/C rode 11-30 (quotes §5) | HSM 814–866 |
| 3.6x per-ride plans (CMA-ES, 4 channels) | 6/6 Compress plans: H 40–72° by 1.5 s; fixed plan 19→10 falls, −3.56°, 2 lost | — | CL l.6404–6470 |
| 3.6y library + NN chooser; 3.7a look-ahead vote | chooser 8 up/16 falls; oracle 1 fall; 3.7a 12 falls, +8.25°, 3 lost | — | CL l.6589–6660 |
| 3.7b/3.7c learned reflex | 3.7b refuses turn (−10.4°); 3.7c −5.19° | "realism and physics help" (11-30) | CL l.6714–6780 |
| Rule 10 (11-29): planner may shape lean and twist | — | "Yes, stick sets the turn" | HO rule 10 |

## 10. The rail's depth and authority (RAIL_RANGE, TURN_RADIUS, rollEdge, leanMetres, deepen, rails, carve drag)

| Tried | Result | His verdict | Source |
|---|---|---|---|
| RAIL_RANGE 50° "chosen with the user over 40–45°: a stronger turn, and a stall if it is held uphill" (old rider) | — | his choice (pre-Nov) | AR:372–374 |
| Sept carve-drag: cap 55/60°, radius 3.8 m | "Within a turn's first 1.5 s the cap hardly matters"; rail follows body past bite to 58–76° | — | `carve-drag-study.md` |
| 3.2m SCHEDULE_RAIL_CAP 12° (balance's picture trusted to 12° rail; 20° spins out) | — | — | AR:747–777 |
| 3.5a `?askCap` (R_min 1.5–9 m); Ruling A "Yes — cap the ask" (11-17) given on a wrong premise (42–52° "ask" was the bank at the fall); TURN_RADIUS 4.5 already tighter | 540/540 fell | his ruling; coordinator's "twenty-third error" | HO l.795–1000; AR:1628–1655 |
| 3.2u `?hull=rail`; rail-dig (grip lost past ~18°) | refuted in 3.3 | his 16-Nov default call never made | CL l.5310–5318 |
| 3.6k `?railHold` (advisor) | "No rail law that holds a 40–50° carve at 6–8 m/s can be designed from sources"; rail held in lab: 1.30–1.39 °/s per deg at 30–40°, 7 m/s; ~55°/s at 40° vs Compress 23; deep rail rings at 6/8 m/s (~1.4 Hz) | — | CL l.5346–5392 |
| 3.6l correction: rail does not "stop at 17–20°"; it comes in slowly (at +0.5 s rail 11.1/8.2/7.8°; at tS 2.0 27.6/19.5/19.2°; held 2 s tall 37° at +1.5 s) | — | — | CL l.5393–5420 |
| 3.8e: board answers the lean 0.2–0.25 s later | — | — | CL l.7094–7110 |
| 3.8l: tail buoyancy +0.25 m/s, deep turns −1–3°; wetting tilted bottom +7–20° with more falls | trades | — | HSM 689–690 |
| 3.8m `?railWet=on` (advisor's spray-root wetting; righting 16–39 % lower) | A1 +6.33° (1 s), +14.8° (2 s); falls 13/11/13 vs 13/9/6, 13 lost; A2 re-measured plant +16.95°, 22/15/15; extra lean comes after release; "the largest lever on the turn measured so far" | 12-03 ~00:30: "could not notice a difference between &railWet=on" | CL l.7790–7870; HSM 691–695 |
| 3.8x floating force along tilted board | +1–10 % pull, saves none | — | HSM 723 |
| Hull roll stiffness (step ten) and 3.4i list | "not to be proposed again" (3.8a brief) | — | CL l.6740 |
| Snap: SNAP_RAIL_RANGE 70°, SNAP_RADIUS 2.2 m (`snapPivot: 'lean'`, his pick 11-05): Snap peaks 90–101°/s on the braced bench vs Compress 45–47 | — | his pick | AR:1066–1075; WO §2 |
| Rail grip | Sept: "Don't build rail grip"; carve-drag: rails −5 W | — | `angulation-study.md`, `carve-drag-study.md` |

---

## Untried or only partly tried

- **A physical upper-body lead at the onset** (arm/trunk roll or yaw impulse with its reaction) on the new rider. Only drawn
  (3.6z B). The old rider's swing rotor threw the lean (rail-change rule), never ported as a design. [I]
- **A lean ask that spends the counter-steer on purpose** (pricing the wrong-way swing against the turn it buys): asked of
  Codex at 3.6l (CL l.5530), never registered as a line. Every pace round kept "no more wrong way".
- **The 3.6l LP plan in the game** (ankle at range + twist holding the nose): picture only; its "turn after +0.5 s" not solved.
  3.6x's game plans are the nearest, but searched with the wave's future.
- **The dip with the rail already set at the entry in the moment sense:** 3.8q E1 (sink once rail set) lost turn; no design keeps
  tall's knee-drop catch at tS 1.75–2.0 for Compress except CF-D/turnDip (rejected by feel).
- **entryPace on dry legs + `vb` with an exit that holds:** 3.8v (braced) nearly passed; dry flipped it; 3.9j on `vb` fails on
  falls. The exit (rule 14) failed via the forward stance (X2); X1 adds no turn.
- **A pace keyed to the reversal with a stance other than Compress**: costs tall (3.8s).
- **Partial stick:** bots always send full steer; a 45° stick gives ~2/3 of the steer (~33° ask) (WO §9). How far he pushes is
  unknown — ask him.
- **SCHEDULE_RAIL_CAP above 12° with the braced/dry legs**: last swept in 3.2m.
- **`ankleLimit: 'feet'`** (a physical sole bound) in a turn round: not tried since the predictive rider.

## Bounds that are his to widen (WO §9; HO rule 8 "a widened bound")

| Bound | Value | Defined (claude/turn-round 5f52d85d) | History of asking him |
|---|---|---|---|
| RAIL_RANGE | 50° | AR:597 (note AR:372–374) | "chosen with the user over 40–45°" (old rider). Never re-asked. Snap has its own 70° (AR:1075) |
| TURN_RADIUS | 4.5 m | AR:618 (note AR:603–617; askCap AR:1628–1655, 2937) | Ruling A 11-17 "Yes — cap the ask" on a wrong premise (HO l.795–1000); askCap R_min 1.5/2/4 would loosen it; not asked since |
| LEAN_IN_RATE | 1.4 rad/s | AR:730 (note AR:697–729) | He rejected 0.5 (3.2L); 1.4 derived. leanPace=stance (3.6b) and doubled paces (3.8r/u/v) are switches, not widenings; coordinator called leanPace vs "no bound widened" "moot unless the arm returns" (CL l.3680) |
| Ankle rest ±0.25 rad | ANKLE_REST_RANGE | AR:521 (derivation AR:522–532, 1581–1600; `ankleRange` wide/load AR:1577) | 3.3k found it innocent; 3.6i §6 "a range is Vicente's to change … no case yet" (not put to him); 3.6v/3.6w "A bound is Vicente's to widen, so this goes to him as a finding" (CL l.6307; HSM 866) |
| Twist 100 N·m | TWIST_BODY_TORQUE | AR:686 (note AR:675–685; used AR:4971–4978, min with grip) | Never asked. 3.8b: the twist's *damping* size "stays his ruling". 3.6l LP's 3× needs it at the clamp |

## His rules, verbatim (HO, `claude/ride-everything`)

- **Rule 2:** "**Physics only. No hidden motors** — motion from visible limbs, every force with its reaction. A *kinematic
  prescription realised by whatever force it takes* is a cheat (step 3.2y, on the old rider's counter-roll)."
- **Rule 9** (2026-11-29 ~21:15 UTC, "Half the falls"): "on the 36 Big Compress test turns of the bench, balance falls drop from
  19 to 9 or fewer; the turn is no slower: the paired heading change by tS 2.5 has a median ≥ 0; no ride that lasts today falls;
  no group of the stability report gets more balance falls than today." (12-02 notes: "Yes, braced is normal"; "Yes, it counts" —
  the run-on counts as turn.)
- **Rule 10** (2026-11-29, "Yes, stick sets the turn"): "His stick says where and how hard to turn, and a planner may decide how
  the body leans and twists to make that turn."
- **Rule 13** (2026-12-02 ~22:24 UTC): "Asked 'Should the surfer sink into each turn on his own when you steer?', he chose
  **'Yes, on its own'**." What stays: "Physics only (rule 2): the dip moves the legs through their own motors. The dip springs back
  to the stance he holds; it does not stand him up past it (rule 12)."
- **The three-flow model** (2026-11-29 ~20:40–20:58 UTC; HO only names it under rule 9 — the words are in CL l.6519–6545 and the
  memory note): "The balance should not be inside the movement flow, instead seperate from it calculating if the user is still in
  a valid value"; the reactions "will not interfere with the players movement and the balance function"; he chose "(a) Physical
  body" (the body stays physical; the feedback follows a planned lean with small corrections).
- Related: rule 14 (12-04, "Yes, start before": exit may begin as he eases the stick); rule 5 + 3.5–4 m/s boundary; rule 12
  (way out stays low, weight centred).

## Owner feel verdicts on the turn, in order (for the memo's "he already rode it")
- 11-14: 3.2q felt-lean hold — "the compress is still to slow and barely turns now, if turn a bit falls immediately" (removed).
- 11-27 ~11:25: c3x (turnAim + turnPlan 0.5 + notch) — "compress is back to have a nudge while turning stoping the surfer to fully
  turn at will. This system is not correctly implemented".
- 11-30 ~08:45: C "able to turn but not shaply if sharply the board slides from the feet"; B′ "drifts but the surfer falls".
- 11-30 ~23:45: braced — "fully able to Compress turn … next step should be make compress more agile for sharper turns".
- 12-01 ~19:25: D1 (twistPicture) — "the turn is still quite slow its not as agile on the turn yet".
- 12-02: dry legs — "the agility turn still an issue"; "still keeps his back straight instead of leaning inside to cut the wave".
- 12-03 ~00:30: railWet — no difference; "responds very slow to a reverse turn".
- 12-03 ~21:00: reverseDip / dry / entryPace(braced) — "the turns are faster and no degradation of balance … the turn is not faster
  enough"; turnDip — "cannot let go of the stance".
- 12-04 ~16:25: "faster turn but reverse is responsive"; drag complaint.
- 12-09 ~00:47: "turn is too slow, lacks agility … needs to turn faster in compress, and turn back".
