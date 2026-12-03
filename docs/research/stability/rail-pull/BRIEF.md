# 3.8x brief: the turn's pull on a deep rail at 4–6 m/s — measure it, then correct it only if the lab says so

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 16:28 UTC. Written under rule 8 and his "continue with
all the work for movement" (relayed, about 11:53 UTC).*

*Builder: Opus at high effort, because this is model work with open causes.*

*Branch `claude/rail-pull`, from `claude/quick-lean` `1c0c0691`.*

## Why

- **His complaints.** "the surfer still keeps his back straight instead of leaning inside to cut the wave", and "the agility turn
  still an issue". His recording on 2 December showed a long Compress turn with the board near flat, no inward lean, 36 → 17 km/h,
  and a roll-over at 8.4 s.
- **3.8w** (`claude/exit-swing`, with my review §15): on Medium waves his way, after a turn, board and body roll back onto the inside
  rail together at 4.5–5.5 m/s and go over the inside. A faster lean-in brings that sooner.
- **The water-physics advisor**, answering 3.8w (consult log `49071a59` on `claude/ride-everything`;
  `docs/research/water-physics/consult-log.md`, last row), said:
  - **At 4.5–6 m/s on a 40–45° rail, the game's turn is too weak** [inferred from field data]:
    - G, the tan of the lean the turn holds over the tan of the rail, is 0.28–0.53 at the falls, against about 1.
    - Shormann & in het Panhuis 2020 (PLOS ONE) measured a 73 kg rider on the game's reference board: cutbacks of 2.1 rad in
      1.1 s at a mean 5.7 m/s. That is about 11 m/s² of pull, enough for a 48° lean.
  - **The suspect is the hydrostatic support's direction.** It always points straight up (`hullForces.ts`, the `else` branch
    after `buoyancyNormal`). On a planing bottom with a dry deck it should push along the bottom's own normal. The model also
    floats the board too deep: 0.085 m against Savitsky's 0.056 m at 7.5 m/s.
  - **Its cheapest next step:** measure G in the lab at 4, 5 and 6 m/s and 20–45° of rail, with the support split by direction.
  - **Falls below about 3–3.5 m/s are physical:** the board is sinking.
  - The fins' swing back after the release is physical. The fins' slope is about 0.69 of the measured one. Both are low priority.
- **3.8m's lab** (`claude/rail-wet` `8ab92260`, README §3, `lab/rollwet.probe.ts`, `lab/plant.ts`): a steady turn at a held rail.
  - At 7–9 m/s and 20–45°, G is 0.77–0.87.
  - At 6 m/s, 40° and 45° were "lost in both": past 30° of slip.
  - 4–5 m/s was never run.
- **Do not repeat what already failed:**
  - **3.3d's `?buoyFrame=hull`** (`b0cfa5f5`; `docs/research/new-rider/3.3/README.md` Part 28; the handoff's 3.3d line): its
    support follows the hull's normal only by the deck's dry share. That share is 49 % of the across force at 0–10° of roll, and
    6–8 % past 60°. It "prevented none" of the falls, which came at 20.9–63.0°.
  - **The 3.5 sweeps** found it inert: 12 of 12 falls across 36 cells.
  - Any correction here must say why it differs where the falls are.
- **Also note.** The handoff's §441–463 records Savitsky's buoyant share by wetted length, judged "physically right — and it will
  not stop the falls" on the old rider. Read it.

## The question

1. **In the game's own `BoardBody`, at 4, 5 and 6 m/s and at 20°, 30°, 40° and 45° of held rail:**
   - Does a steady turn exist, and what are its G and its slip?
   - Where it is lost, why: slip, the support, the fins, or the hull's yaw?
   - Split the support by direction: the vertical hydrostatic share, the share along the bottom's normal, the dynamic lift, the
     fins and the rails.
   - Do it with the switch off and with `?railWet=on` (3.8m).
2. **Against the field data and TN 4187:**
   - Is the model's G at 4–6 m/s on a deep rail too low?
   - By how much does the support's direction account for it?
3. **Only if the lab says the direction is the main cause:** design one correction behind a new switch, off by default.
   - It points the support where the physics says, with a gate that does not withdraw it on the deep rails where the falls are.
   - Measure it in the same lab first: G, steady or not, and no lost runs where today holds.
   - Then, if the lab passes, run it on the bench:
     - b1, b2 and m8, seeds 1–3, braced;
     - also with `&railWet=on`, which 3.8m found turns further but goes over after the release;
     - held-out seeds 4–5 and the full report for any arm that meets rule 9's lines 1–3.
4. **If the lab says the direction is not the cause:** stop there, and report what is.

## Lines

Register these before any lab or bench row is read.

- **The lab** decides whether to build. Write the decision rule down first, for example "the direction accounts for at least half of
  the gap between G and its target on the lost or low cells".
- **The bench** uses rule 9 against braced:
  1. at most 9 balance falls on the 36 Big Compress turns;
  2. Compress H by tS 2.5 ≥ 0, with the run-on counted;
  3. no lasting ride lost;
  4. no report group worse.
- **Also report:**
  - rule 5 on m8: falls 0.25 s or more sooner, with the speed of each;
  - the lean he asked for: the Compress body's bank at +0.5 and +1.0 s and at the steer's peak;
  - the roll-over after a turn on m8: how many, when, and at what speed.

## Rules

- **Processes:** at most 4 game processes, and the machine-wide count at or below 8. Lab probes count. Check before each launch. If
  he plays, I pause yours. Do not start or stop any dev server.
- **Scratch:** `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38x/`.
- **Times:** run `date -u` before writing any time, and never write a time ahead of the clock.
- **Git:**
  - End every commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/rail-pull"`, and check it with `git ls-remote`.
  - Stage only your own paths. Never use `git add -A`, and never commit `node_modules`.
- **The advisor.** If you need the water-physics advisor, ask me in one line; do not consult it yourself.
- **Defaults.** Nothing changes by default. Any default change is his.

## Hand-back

Write a README that marks every claim [M] measured or [I] inferred. Include:
- "For Vicente", in plain short sentences;
- the edits How the Surfer Moves needs;
- what is his to decide.

Then reply with:
- the lab table;
- the decision;
- the bench lines, if run;
- the commit hashes;
- anything you could not do.
