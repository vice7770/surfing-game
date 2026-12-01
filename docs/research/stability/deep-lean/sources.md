# 3.8c sources (Q4): the research agent's report

*One research agent (general-purpose, opus, default effort), 2026-12-01, about 17:00–17:20 UTC. Literature only; it
edited no files. Its report follows as it returned it, with the layout kept. Where it read only an abstract it says
so; "(inference)" marks its own arithmetic or reasoning. The builder checked its arithmetic on the game's numbers (§Q5)
against the game's own rows in the README, §3.*

## Summary, best-supported findings first

1. **The physics: the same lean angle gives a smaller centre-of-mass (CoM) offset in metres when the body is lower.** In
   a steady turn the moment the rider puts on the board equals the load times the CoM's horizontal offset, measured
   along the felt vertical. That offset is h·sin(lean).
   - At 10° of lean the offset is 0.146 m tall, 0.096 m compressed and 0.070 m in the tuck: 0.65× and 0.48× of the
     tall offset (inference).
   - To match the tall stance's 10° offset, the compressed stance needs about 15.4° and the tuck about 21.4°
     (inference).
   - Koolen et al. 2016 and Komissarov 2022 state the underlying pendulum mechanics; applying them to the board is the
     agent's reasoning.
   - Human balance is described in metres of centre-of-pressure and CoM offset relative to the feet (Hof 2005, Sugama
     2020, Kitamura 2019), not in a body angle.
2. **Intrinsic ankle stiffness is well measured, but only in upright stances (small samples).**
   - Standing upright it stays below the toppling stiffness m·g·h.
   - It rises with ankle torque, by about 30 % from vertical to forward lean.
   - It rises with ankle dorsiflexion, by about 29 % for an 18.7° toes-up tilt.
   - It falls as the measuring perturbation gets larger.
   - With the knee bent, passive ankle stiffness is lower, because the gastrocnemius goes slack.
   - **No source measured intrinsic ankle stiffness in a knee-flexed stance.**
3. **Nothing supports a crouch being stiffer, relative to m·g·h, against CoM fore-aft movement.** The evidence points
   the other way, though it is moderate (small samples and models):
   - in quiet stance, front-back CoM sway amplitude rises from 0° to 65° of knee flexion (Jiang 2023);
   - in a deep squat, the forward (toe-side) stability limit shrinks (Sugama 2020);
   - in a model, letting the knee and hip rotate raises the stiffness needed at every joint (Edwards 2007);
   - in quiet stance, all leg joints move and contribute (Günther 2009);
   - the game's constant 800 N·m/rad spring goes from 1.33× m·g·h tall to 2.8× in the tuck; no source supports that
     rise.
4. **A shorter pendulum changes its lean faster and makes shorter turns** (skiing models and small field studies):
   Komissarov 2022 (a shorter skier makes shorter turns; flexing at the transition shortens them); Berg 1995 (the knee
   yields into flexion under the turn's load); hip and knee angulation lets the edge angle exceed the body's
   inclination (Komissarov preprint); in snowboarding the edge comes from hip flexion and extension, hip twist and
   ankle dorsi/plantarflexion (Hirose and Doki 2010, one rider).
5. **Varying the CoM height is a modest balance input** (robotics theory): dropping reduces the vertical and so the
   horizontal ground force; a lower hold diverges faster (g/z); the benefit is at most 39 % (a bound) and about 6 % for a
   realistic controller (Koolen 2016).
6. **Surfing-specific data is weak:** knee flexion peaks at about 45–65° in river-wave turns, the rear leg more flexed;
   no measurement of rail angle, centre of pressure or toe-versus-heel differences against stance depth was found.

## Q1. Resistance to fore-aft CoM movement versus posture

- **Amiri and Kearney 2020** ("across postures"; J Neurophysiol 123(2):743–754, doi:10.1152/jn.00558.2019; abstract
  only). Five postures: normal standing, toe-up, toe-down, forward lean, backward lean, **all upright, none crouched**.
  Intrinsic stiffness 0.08–0.75 of critical, always below it; highest in forward lean, lowest in backward lean; three
  patterns against the CoP, each with its own plantarflexor/dorsiflexor activation.
- **Sakanaka, Gill, Lakie and Reynolds 2018** (PLoS ONE 13(3):e0193850, doi:10.1371/journal.pone.0193850; full text,
  read through a summariser). Two studies of 10 adults; 140 ms perturbations of 0.1–0.7°. Across lean levels (ankle
  torque 4.9, 16.4, 31 N·m) stiffness 37–97 % of m·g·h, rising about 30 % (the Discussion also says 15 %: internally
  inconsistent). A 15° toes-up tilt (dorsiflexion +18.7°) raised it a mean 29 % with the torque barely changed (about
  50 → 77 % m·g·h at 0.7°; 77 → 109 % at 0.1°). Smaller perturbations, higher stiffness. Upshot: stiffness scales with
  load, torque and ankle angle; normalising by m·g·h is a reporting convention, not a physical scaling (inference).
- **Riemann et al. 2001** (J Athl Train 36(4):369–377; abstract only). 24 adults, passive ankle stiffness higher with
  the knee straight than bent; rises with dorsiflexion; the gastrocnemius contributes.
- **Edwards 2007** (Gait Posture 25(3):432–439, doi:10.1016/j.gaitpost.2006.05.009; abstract only). A four-link,
  three-joint sagittal model: the single inverted pendulum gives a less conservative minimum stiffness; with the knee
  and hip free, more stiffness is needed at each joint. No numbers in the abstract.
- **Günther et al. 2009** (J Biomech; abstract only). All three leg joints contribute to quiet stance; ankle and knee
  torques are coupled; the single inverted pendulum called "an invalid model".
- **Alexandrov et al. 2005** (Biol Cybern 93(5):309–322, doi:10.1007/s00422-005-0004-1; abstract only). Responses as
  feedback on ankle-, hip- and knee-dominated eigenmovements.
- **Not found:** a measured end-point (CoM) stiffness of the leg chain against crouch depth; intrinsic ankle stiffness
  measured knee-flexed.
- **For the game (inference):** measured intrinsic stiffness for this 73 kg rider standing is about 220–580 N·m/rad
  (Sakanaka) or 50–450 (Amiri). The game's 800 equals Peterka 2002's total, feedback-inclusive 1.33 m·g·h (not
  re-checked). In a real crouch, dorsiflexion raises ankle stiffness, the slack gastrocnemius lowers it, and the knee and
  hip add series compliance; the net is unmeasured, but crouched humans sway more (Q2).

## Q2. Sway, recovery and CoP limits in a crouch

- **Jiang et al. 2023** (Front Neurol 14:1290986, doi:10.3389/fneur.2023.1290986; full text). 19 young adults at 0°,
  15°, 65° of knee flexion; CoM height 51.6, 50.7, 41.5 % of body height; front-back CoM sway 1.09, 1.20, 1.61 % of
  height (only 0° v 65° significant); about 1.2° v 2.2° of angular sway (inference).
- **Jiang et al. 2024** (Hum Mov Sci 94:103184, doi:10.1016/j.humov.2024.103184; abstract only). 18 adults, **lateral**
  perturbations: at 65° slower reaction (low and mid speeds), faster CoM reversal, a smaller minimum margin at the
  fastest. Jiang's thesis (Hokkaido, hdl 2115/91881): at 15° and 65° a vertical knee ("suspensory") movement appears.
- **Sugama, Tonoike and Seo 2020** (Hum Factors Ergon Manuf 30(3):195–203, doi:10.1002/hfm.20833; abstract only). 11
  men at 11 squat depths: the stable area narrowed by up to 20 % of the base of support at the deepest, driven by the
  forward (toe-side) limit.
- **Kitamura et al. 2019** (J Sports Sci Med 18:248–252; abstract only). 10 men at 30°, 60°, 90° of knee flexion moved
  the CoP forward by at least 30 % of foot length at every angle, trading knee-extensor work for plantarflexor torque.
- **Yamasaki et al. 2010** (Rigakuryoho Kagaku 25(2):209–212, doi:10.1589/rika.25.209; abstract only). Front-back CoP
  in a squat correlated with dorsiflexion range (r = 0.718); under 10° of dorsiflexion no one could squat.
- **Van Wouwe, Ting and De Groote 2021** (J Neurophysiol 125:586–598, doi:10.1152/jn.00476.2020; full text). A more
  anterior CoM increases the hip strategy; effort-minimising gives ankle strategies, stability-prioritising hip ones.
  **Kuo and Zajac 1993** (secondary only): the hip strategy gives more CoM acceleration for less activation.
- **Toe side v heel side in a crouch (inference, not measured):** heel-side angulation needs more dorsiflexion, which a
  deep crouch has used; toe-side has room, but Sugama's toe-side CoP limit shrinks in a deep squat.

## Q3. Board and ski sports: the edge from a low stance

- **Komissarov, "Modelling of carving turns in alpine skiing"** (arXiv:1812.02539; preprint, partly read). Balance:
  effective gravity along the line from the CoM to the edge. Hip and knee angulation make the ski's inclination exceed
  the skier's; it breaks the rigid link between lean and edge. No measured angulation angles.
- **Berg, Eiken and Tesch 1995** (Med Sci Sports Exerc 27(12):1666–1670; abstract and secondary). Giant slalom: knee
  66–114°, slow near-maximal eccentric action into flexion under the turn's load.
- **Debertin et al. 2022** (Front Bioeng Biotechnol 10:1003619, doi:10.3389/fbioe.2022.1003619): carving more crouched
  than parallel turns (8 instructors).
- **Hirose and Doki 2010** (J Ski Sci 7(1):27–34; full text in Japanese; one regular rider). Toe side: the CoM inclines
  toward the toes to set the edge, lumbar and hip extension stabilise it, the rear ankle dorsiflexes. Heel side: lumbar
  and hip flexion lower the CoM, the ankle held nearly constant. Knees flexed throughout, the rear more.
- **Thelen et al. 2024** (ISBS Proc 42(1):87; abstract only; one athlete): back-knee flexion 29–64°; a toe-/heel-edge
  split seen only in a search snippet, not verified.
- **Klous, Müller and Schwameder 2014** (doi:10.1155/2014/340272): knee flexion moment to 6 N·m/kg in a carved turn.
- **Surfing.** Weiss et al. 2025 (Multibody Syst Dyn, doi:10.1007/s11044-025-10071-3; full text; 7 surfers, river
  wave): peaks rear/front hip flexion 55.0/50.0°, knee 51.1/44.7°, ankle dorsiflexion 21.1/18.3°; knee tracking RMSE
  12.5–15.6°. Weiß et al. 2024 (ECSS abstract; one surfer, 9 turns): knee 64.5/65.8°, hip 57.2/56.4°, the two turn
  directions similar. Whitting, Brinsmead, Forsyth et al. 2024 (Scand J Med Sci Sports 34(11):e14755,
  doi:10.1111/sms.14755; abstract only): a qualitative checklist; no body-position features in the abstract. No
  measured surfing rail angle, CoP, knee drive or toe-v-heel data found.

## Q4. The variable-height pendulum

- **Koolen, Posa and Tedrake 2016** (IEEE-RAS Humanoids 2016, pp. 8–15, doi:10.1109/HUMANOIDS.2016.7803247; full text).
  q̈ = g + q·u, u ≥ 0; horizontal force = (x/z) × vertical force, vertical = m(g + z̈) (inference from their eqs 1–3).
  Dropping (z̈ < 0) lowers both. Held low, u = g/z diverges faster. Height variation allows balance from horizontal
  velocities up to about 39 % lower (a bound), about 6 % for a realistic cubic path.
- **Newer work** (robotics, abstracts only): Caron and Mallein (arXiv:1709.06456); van Hofslot, Griffin, Bertrand and
  Pratt 2019 (doi:10.1109/LRA.2019.2925303); Garcia, Griffin and Pratt (arXiv:1912.06078); Liu, Chen, Wensing and Zhang
  (arXiv:2106.14741). None measures humans.
- **Komissarov 2022** ("Dynamics of carving runs in alpine skiing. II", Sports Biomech 21:912–939,
  doi:10.1080/14763141.2020.1788630; full text). d/dt(l²·dΨ/dt) = g·l·sinΨ − l·V²/R·sgnΨ; the period scales with √l;
  shortening the leg near the vertical shortens turns; leg action does not change the critical speed.
- **Held versus moving height (inference):** a held low posture keeps its faster dynamics; what it gives up is the
  transient drop, which needs a rise first.

## Q5. Should a crouched human be easier or harder to lean into a turn? (all inference)

- **In lean angle, easier and quicker:** √(h/g) is 0.29 / 0.24 / 0.20 s; per centimetre of CoP shift the CoM accelerates
  sideways at g/h.
- **In CoM metres per degree, less:** the offset per degree scales with h (0.65× and 0.48×).
- **The board's largest moment** (load × the CoP's limit) is set by the feet, not the height; unchanged, or smaller toward
  the toes in a deep squat.
- So a crouched rider holding the same angle as a tall one puts less moment into the rail, as the game measures.
  Human-like control would ask for the same metres (about 1.5× and 2.1× the angle) or would angulate.
- **The game's spring is the opposite of the evidence:** holding an offset d against it on a level board takes active
  torque (k − m·g·h)·d/h, about 237, 738 and 1,285 N·m per metre tall, compressed and tuck, so the tuck needs 5.4× the
  tall stance's torque per metre. Human data point to equal or greater compliance in a crouch.

## Could not find or verify

A measured end-point stiffness of the leg against crouch depth; ankle intrinsic stiffness measured in a crouch; any
front-back perturbation study in a deep squat; measured surfing rail, CoP or toe-v-heel data; the peer-reviewed
toe-/heel-edge knee numbers; Forsyth et al. 2024 turn kinematics. Peterka 2002, Loram and Lakie 2002 and Vlutters 2015
were not re-checked this round.
