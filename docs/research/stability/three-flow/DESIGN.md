# 3.6z Part C: the movement (his flow 1), designed

*Builder: Claude Opus 5.5, 2026-11-29. Lines are on `e0947722` (the branch's `src` base) unless named otherwise.
Vicente's rule 10 (21:20 UTC): the stick says where and how hard to turn, and a planner may decide how the body leans and
twists to make that turn. So both forms may shape the asked lean and twist. His rule 9 gives the four lines a new design
must meet before his ride.*

## His flow 1, mapped onto the code

| his box | the code | what it does today |
| --- | --- | --- |
| **the stick** | `AttachedRider.steer`; `prepareBank` :3958 | `wantRef = steer × railRange + …` (:3985), within the lean cap `most`, is eased into `bankReference` and `leanAsked` (REFERENCE_TIME, REFERENCE_RATE; :3986–3988) |
| **the picture's plan** | `planTick` :4247 (3.6x's hook; under `?flows=three`, the planner `flowChoose` chooses it) | adds the plan's lean and twist to the asked lean and twist (`leanIn`, `twistIn`), and its two commands to `PredictiveController.planned`. With no plan, nothing |
| **the feedback** | `PredictiveController.tick` (`predictiveBalance.ts` :2081) | the filter (:2129–2154) and the prediction over the 0.1 s delay (:2156–2172); **the reference**, `steadyTurn` (:1631, the "aim"), solved for the lean asked in the tan form (:2207–2222); the feedback `u = ref.u − K (x̂ − ref.x)` (:2236–2256); the plan's commands added (:2259); the controller's clamps (:2262–2264) |
| **the clamps and the actuation** | `predictiveBank` :4222–4235 | the ankle's rest within its range and the rail's bite (:4225–4226); what it asks past HIP_SHARE goes to the hip across (:4229–4232); the motor lag (`lagRest`, :4233); the ankle's spring (`setAnkle`, :4234); the twist's torque through its lag (:4235) |
| **the body and board** | `StandingBody`, `BoardBody.step` | the nine-unknown solve: the body free on its feet, the board on the water |
| **the water and fins** | `hullForces`, `finForces` | the hull, rails and fins |
| **the new position back to the picture** | `human.sense` (the delayed line) → `sense` (:4169–4180) | the bank, its rate, the twist, the load and the pitch rate, 0.1 s late |
| **(flow 2, apart) the judge** | `endStep` :5672–5675, `balanceReserve` :3359 | README Part A: it reads the physical state and feeds no command, reference or gain |

**Where the turn comes from today.** The aim is the steady turn that balances the lean asked. Its yaw rate, slip and
roll, together with its feed-forward commands, become the reference the feedback drives the body to. With the aim taken
out (3.6j), the board turned 16–55° less. So today the turn is the aim's, and the stick reaches it only through the asked
lean.

## C1: the plan rides on today's aim (option D; what 3.6x and 3.6y test)

- **What changes in `tick()`:** nothing. `bankAsked` and `twistAsked` arrive with the plan's parts in them (`leanIn`,
  `twistIn`), and `planned` adds the plan's commands before the clamps. Every clamp binds the total. This is 3.6x's hook,
  and it is what `?flows=three` now builds.
- **What changes in `steadyTurn()`:** nothing. It solves the aim for the lean asked, which now includes the plan's lean.
- **What the record predicts:**
  - **3.6x:** a plan per case exists in 6 of 6 falling Compress cases. One fixed plan per side gives 19 → 10 balance
    falls, −3.56° median heading and 2 lasting rides lost. That misses rule 9's lines 1–3.
  - **3.6y** (running) asks whether a plan can be chosen from what the controller has at the stick. If yes, C1 with its
    library is the test.
  - **3.6l:** the aim goes to the finished lean at once and brakes its own lean. C1 keeps that brake. 3.6x's plans work
    around it: they take the twist out early and hold the lean through the release (3.6x §3.5).
  - **3.6i E2:** a fixed planned lean on today's picture added falls. The searched plans differ from E2 in shape and
    sign from wave to wave. So E2 predicts that a fixed shape fails, which 3.6x Part 2 confirmed, not that a chosen one
    does.
  - **Margin:** the coordinator's review of 3.6x notes the lowest reserve is 0 on 3 of 6 Compress plans. A chosen plan
    meets noise its search never saw. Expect some of 3.6y's oracle gains to be lost on the game's own one try.
- **What it needs:**
  - **Plans:** 3.6y's library (36 cases, one plan each), its registered feature list, means and standard deviations.
    Its JSON drops into `threeFlowLibrary.json` with no code change (`PlanLibrary`: `features`, `mean`, `sd`,
    `entries[{id, side, at, plan}]`). One check is needed: 3.6y's estimate is read after the latch tick, as here (Q6:
    "nothing later than that tick").
  - **Runs (Part D):** the full stability report (rule 9 line 4); 3.6x Part 2's three lines on the 36 Big Compress turns
    (rule 9 lines 1–3); and the test wave. Each costs about what 3.6x Part 2's ride did: three Canyon Big processes and
    one quick report.

## C2: the aim out of the command path; the plan gives the reference

- **What changes in `tick()`:** while a plan runs (its window, τ in (0, 2.0) s), the reference is the plan's, not
  `steadyTurn`'s. Concretely:
  - `ref.x` takes the plan's lean and twist at τ, a **planned trajectory** (`x[2]` the bank, `x[6]` the twist). The
    board's yaw rate and slip are left free, as 3.6j's `freeReference` (:2288) leaves them: `x[4]` and `x[5]` are the
    prediction's own, so the feedback does not fight the board's turn.
  - `ref.u` takes the plan's commands as the feed-forward, in place of the aim's.
  - The feedback `−K (x̂ − ref.x)` stays. It is his "small corrections under" the planned lean.
  - Outside a plan's window, `steadyTurn` stays as it ships. 3.6j measured that taking it out of straight riding broke
    18 of 36 deep straight rides (against 2), through the slip term the balance never senses.
- **What changes in `steadyTurn()`:** nothing. It stops being read while a plan runs. A slot like 3.6j's `free` in `tick`
  (`free ? freeReference : steadyTurn`) is the place: one more branch, `plan ? planReference(τ) : …`.
- **What the record predicts:**
  - **3.6j:** with the aim out and nothing in its place, the turn is 16–55° smaller, and on the model's own picture the
    full version turned outward (41 of 47 falls in the steer went over the outside rail). So C2 turns only if the plan
    carries the turn. The plan must be a whole turn, not a correction.
  - **3.6l:** C2 removes the aim's brake on its own lean, the cause 3.6l found for the slow lean. That is C2's case
    over C1.
  - **3.6i E2 and 3.6m/n:** E2's planned lean on today's picture added falls, and 3.6m/n found no fitted picture that
    holds on the rail. C2 leans harder on the picture, because the feedback holds the body to a planned trajectory
    through the model's K and prediction, with no aim to absorb the model's error. Expect more model error to show as
    falls than in C1.
- **What it needs:**
  - **New plans.** 3.6x's were found with the aim in place, as corrections to it, so none transfers. A C2 plan is a
    whole turn: a lean and twist trajectory, plus its feed-forward commands.
  - **A search:** 3.6x's machinery (the restore, CMA-ES, λ 16) in C2's slot. By 3.6x's cost (8,000 planned rides in
    3 h 03 m at 6 processes), one 400-ride search per case on 36 cases is 14,400 rides, about 5.5 h; two per case is
    about 11 h.
  - **Then 3.6y's question again** (can the plan be chosen at the stick), and Part D's runs.

## The comparison

| | C1 (plan on the aim) | C2 (aim out, the plan's reference) |
| --- | --- | --- |
| `tick()` | unchanged (built) | a plan-reference slot during the plan's window |
| `steadyTurn()` | unchanged, always read | unchanged, not read during a plan |
| plans needed | 3.6y's library, as is | new; none of 3.6x's transfer |
| search cost | none beyond 3.6y | about 5.5–11 h at 6 processes, then a new 3.6y |
| what the record says | per-case plans exist (3.6x); choosability is 3.6y's verdict | the aim's brake goes (3.6l); the turn must come from the plan (3.6j); the picture's error is exposed (3.6i E2, 3.6m/n) |
| his model | the judge is already apart (Part A); the feedback follows the asked lean, plus a planned part | literally "the feedback follows a lean planned for the turn" |
| rule 10 | may shape the asked lean and twist | may shape them |

## My recommendation

**C1 first, with 3.6y's library; C2 only if C1 misses rule 9 and 3.6y shows a plan can be chosen.**

1. C1 is built, and it needs no new search. Its library is 3.6y's output, which drops into the JSON. Part D can then
   read rule 9's four lines directly.
2. C1 already has his three flows apart. The judge feeds no command (Part A), the reactions are drawn only (Part B),
   and the movement is the stick, then the plan, then the feedback, then the body. C2 changes only where the turn's
   reference comes from: the plan's trajectory in place of the aim's equilibrium.
3. C2's costs are known, and its main risk is the picture, which three rounds could not fix (3.6i E2, 3.6m, 3.6n).
   It is worth building once C1 shows where it falls short. For example, if C1's chosen plans lose the turn to the
   aim's brake (3.6l), C2 is the fix.

**By 3.6y's verdict:**
- **"Predictable":** load the library into C1 and run Part D.
- **"Transfers, not chosen":** C1 with that library still needs a better chooser, so Part D would test the chooser, not
  the form. I would ask the coordinator before running.
- **"Does not transfer":** neither form is ready. C2's new plans would face the same question, so the next step is a
  planner that plans inside the game, which needs a fast model of the board on the rail (the coordinator's 3.6x review,
  point 2).
