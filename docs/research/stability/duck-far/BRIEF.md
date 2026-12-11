# 3.9k part 6: the far-out duck dive on the big wave (his fix 2)

The work order for the round's builder, from the surfer track's coordinator (Claude, Opus 5.5), 2026-12-11.

## 0. Model, effort and why

**Opus at xhigh.**
- CLAUDE.md dispatches physics builders on `opus`, and asks for xhigh on a hard root-cause investigation.
- **Why this one is hard:**
  - Three earlier rounds left the Canyon dive's failures open: September's rigid rider, then duck-dive-l3 and duck-two-body on 2026-10-31.
  - The cause here is open, and the physics is coupled: two bodies, the submerged plate and a big wave's flow.
- **Why not Fable:** rule 19 (the surfer and wave handoff, 1aa1edee) puts only the balance, stability and turn designs on Fable, and Fable is kept for round 3.9r, which runs beside you.

**Budget:** run nothing twice. If you delegate reading to a subagent, use `model: "sonnet"`.

## 1. The owner's words and standing decisions

- **His order for the ocean fixes,** typed at about 14:17 UTC today: "1 first, then 2".
  - **Fix 1** (coming off right after climbing back on) ran as part 5. Its cause is read, and the climb fix is his pending choice.
  - **Fix 2 is this round:** "the far-out big-wave duck dive, measured properly first".
- **His words on the duck dive** (duck-dive-l3): "press down the wave, the mechanics of going below a wave".
- **His main objective:** stability and agility. Never trade one silently. If a dive keeps the board but costs the paddle out or makes the lie less stable, say so.
- **Rule 16:** every test on the Canyon. Flat water is the contrast and the control.
- **Not yours to change. Each is his call:**
  - Fix 3, the dive's rattle, sinking and bump (duck-two-body open items 1–3).
  - Fix 4, the swimmer's own water law.
  - The plate law for falls, holds and climbs (open item 5).
  - The climb after a hand-back (state 6). The climb fix is his pending question, from part 5.

## 2. The question

On the Canyon's big wave (Big, `&barBreak=vb`, his rider and address), a duck dive far out pitches 43–48° nose-up 0.3 s into the press. On flat water every dive pitches 1–5° nose-down. None of the four far-out dives that were measured ended in a hand-back. Each of those rows is a single meeting.

- **Phase 1:** measure the far-out dive with enough meetings to read, on T and K. Say what pitches it nose-up and what ends it.
- **Phase 2:** fix it physically, behind an off-by-default switch, if a small fix follows. Otherwise hand back the options.

## 3. What is known (verify; do not trust)

1. **Part 4's rows** (`claude/ocean-states` d1a8471f; `docs/research/stability/ocean-states/README.md` §5, "D2 Canyon", and `out/duck-canyon.out`):

   | water | far-out way | pitch at 0.3 s | nose / tail deepest, m | deck deepest, m | end |
   | --- | --- | --- | --- | --- | --- |
   | T | dive on time (2.5 m) | +47.4° | 0.00 / 1.40 | 0.62 | grip lost |
   | T | dive early (9 m) | +47.9° | 0.90 / 1.42 | 0.61 | time-out |
   | K | dive on time (2.5 m) | +43.4° | 0.00 / 1.50 | 0.67 | time-out |
   | K | dive early (9 m) | +46.1° | 0.75 / 1.47 | 0.66 | time-out |

   - The dives 15 m further inside pitched +25–28°. Of their 8 dives, 2 handed back, both on K.
   - The far-out "on top" paddlers were set back 50.3 m (T) and 38.7 m (K).
   - On each water the episodes were [0, 0, 1] and the abandoned [4, 4, 4] across seeds 1–3.
   - Part 4's C4 failed: October's Canyon result no longer reproduces. So these rows are today's game. They do not compare with October's.
2. **Why so few (my reading of the code, not a finding).** H3 (`docs/research/stability/ocean-states/duck-ocean.ts`) is a copy of `scripts/duck-dive-report.ts`.
   - Six ghost paddlers spawn together, 25 m inside the break point (`inside`), two of them 15 m further in. They feel the water and the lip, and push back on neither.
   - Each is measured 4 s after broken water reaches it: breaking ≥ 0.3, looked for up to 20 m seaward.
   - An episode waits for all six, and is abandoned after 40 s (`GIVE_UP`). Finished paddlers' results are kept.
   - In 3 min of the Big sea per seed, the far-out paddlers met broken water about once per water. Why so rarely on Big is not read:
     - the paddlers drifting;
     - the big waves breaking elsewhere;
     - unbroken faces passing them.
3. **Flat water** (part 4's D2 flat, which equals 2026-10-31's to the centimetre):
   - The pitch goes +9.0° → −4.5° at 0.3 s from rest, and +11.4° → −1.1° from cruising.
   - The deck goes 0.61–0.79 m deep.
   - Every dive hands back, 1.6–4.1 s after letting go.
   - The roll rate changes sign 17–26 times a second through the press: the rattle, which is fix 3.
4. **The dive's code** at d1a8471f (this branch's `src` is the same):
   - **Start:** lying, not climbing, the duck input over 0.3 (`RideSession.ts:588–589`) → `beginDucking` :643. The board gets `plateAllowed` (:595).
   - **Step:** `stepDucking` :661. It ends three ways:
     - grip lost → `release('balance')`;
     - the hand-back `backOver` :698 → `climbOn(true)`, which needs the deck within `DUCK_BACK_DEPTH` of the surface, deck up, turning slowly, and the chest over the deck;
     - time-out after `DUCK_SURFACE_WAIT` 6 s (:333) → a release and `tryGrab`.
   - **The ducking body** (`duckingBody.ts`, `DUCK_BODY` :43, `step` :126):
     - grips 0.3 m ahead of the board's middle;
     - a 250 N press along the arms over 0.35 s;
     - a 150 N knee 0.55 m behind the middle, from 0.3 s, over 0.25 s;
     - a balance shift of up to 200 N;
     - the release over 1 s.

     These are internal forces, applied as impulses after the board's step.
   - **The submerged plate** (`hullForces.ts`, `SUBMERGED`), from 15–50 cm under:
     - cross-flow drag, C_D90 1.18;
     - two-sided added mass;
     - radiation fading as e^(−2kd).
   - **A rough lever check** (mine, not a finding): the press gives about 75 N·m nose-down, and the knee about 83 N·m tail-down once it is on.
5. **The October rounds:**
   - **duck-dive-l3** (`docs/research/duck-dive-2026-10-31/README.md`):
     - The rigid-rider dive capsized.
     - September's attempts at posture, momentum, an upward-dog press and a low knee failed.
     - Its Canyon run used the practice swell (Hs 1.4 m).
   - **duck-two-body** (`docs/research/duck-two-body-2026-10-31/README.md`): today's default.
     - On the Canyon's practice swell, timed dives kept the board every time (on top: 20 %).
     - Their setback was 4.6 m against 15.5 m on top, at 0.93 m deep.
     - Its "Open (the owner's calls)" list matters most. Item 1: the hold-down is drag on post-step jolts, not the press. Its likely fix is to solve the grips, press and balance inside the board's substeps.
   - **So the far-out failure is first seen on Big:** part 4 was the first duck-dive measurement on Big with his rider.
6. **Part 5** (`claude/climb-hold` 5ab6d687, this branch's base):
   - After a fall, the climb rolls the board over when it starts beside the board.
   - The duck dive's hand-back needs the chest over the deck, so its climb starts from over the deck.
   - Part 5's queue and readers (`docs/research/stability/climb-hold/tools/`) are templates.
   - Do not change the climb.
7. **The unknowns the rows should settle.** Register a prediction for each, including "none of these":
   - **The 43–48°:** is it the face's slope, a board lying along a steep face before the press? Or does the press, the knee, the hanging body or the water rotate it? Part 4 recorded the world pitch only.
   - **What the water does at the meeting:** the breaking wave, fresh white water, or an unbroken face?
   - **Timing:** does any dive start keep the board and hand back today?
   - **The ending:** what ends the far-out dives, and which part of `backOver` fails through the 6 s?

## 4. Prior attempts: read these first

- `docs/research/duck-dive-2026-10-31/README.md` and its `two-body-plan.md`.
- `docs/research/duck-two-body-2026-10-31/README.md`, all of "Open (the owner's calls)".
- `docs/superpowers/specs/2026-09-27-wipeout-and-duck-dive.md` (the wipeout spec; the deck 0.5–1 m deep) and `docs/superpowers/specs/2026-09-27-duck-dive-press-momentum-design.md`.
- The duck-dive tests in `src/physics/` (September's failed attempts are recorded there).
- Part 4's README and REGISTRATION (H3), and part 5's README.
- `docs/research/new-rider/ocean-states/INVENTORY.md` on `claude/the-record`, state 7.

## 5. Scope

### Phase 1: the far-out dive, measured (registered)

**Drives:**
- **D1, the far-out meeting:**
  - The Canyon, Big, `&barBreak=vb`, his address, T and K, at least seeds 1–3.
  - Enough sea that each far-out way has at least 12 meetings per water: on top, on time (2.5 m), early (9 m) and late (0.3 m).
  - Fix the yield first. For example, spawn and measure each paddler on its own instead of waiting for all six, or run longer.
  - Keep part 4's two placements, so the rows compare. A new placement, such as the ride's lineup where he waits, is an addition.
- **D2, a timing sweep at the far-out place:** dives started at several distances from the broken water (for example 1, 2.5, 5, 9 and 15 m). It finds today's window, if there is one.
- **D3, flat water:** part 4's four flat cases (from rest and from cruising, 1.5 s and 3 s) as the contrast and the control.

**The address:**
- `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`
- K adds `&flowW=kinematic`.
- T and K run as separate processes on the same seeds, as in part 4.

**The measures, for every dive:**
- **The wave at the press:**
  - the broken water's distance;
  - the breaking strength under the board;
  - the local surface's slope along the board;
  - the water's velocity at the nose, the middle and the tail, vertical and along the travel.
- **The board:**
  - its pitch in the world AND against the local surface: before the press, and at 0.1, 0.2, 0.3, 0.5 and 1.0 s;
  - the pitch rate;
  - the roll and the roll rate's sign flips;
  - the nose's, deck's and tail's depth below the local surface.
- **A pitch-moment ledger** about the board's centre of mass through the first second:
  - the water's terms by kind: hull law, plate drag, added mass, radiation, buoyancy;
  - the press, the knee, the grips' ropes and the balance shift;
  - the closure against the measured angular acceleration, within a tolerance you register. Name any term the code does not expose.
- **The end:**
  - how it ended;
  - for a dive that does not hand back, which `backOver` test failed through the 6 s (depth, up, turn rate, chest);
  - the setback, the breath, the join speed, the lie after it, and any re-fall within 2 s of lying.

**What phase 1 must answer:**
- whether the nose-up comes from the face's slope or from the dive's forces, and which term;
- what ends the far-out dives;
- whether any timing keeps the board and hands back today.

### Phase 2: the fix, only on these conditions

- **Build a switch if a small physical fix follows from phase 1.** That means no hidden force, no rule that holds the board down, no teleport, and nothing that fixes 3 or 4 cover.
  - Put it behind an off-by-default `src` switch on the rider-switch pattern: through `surfZoneConfigFor` and `RIDER_KEYS`, like `?hipLead` or `?frontPump`.
  - Name it in a dated amendment to the registration.
  - Every default path stays byte-unchanged.
- **Stop after phase 1 and hand back the options, each with its cost, if the cause lies in any of these.** They are his calls:
  - the coupling's impulses after the board's step (fix 3);
  - the plate law;
  - the swimmer's water law (fix 4);
  - the climb;
  - a new design of the dive's muscle programme.
- **Stop if phase 1 shows the far-out dive is right for the physics:** for example, a real dive at that moment under that wave would also lose the board. Say so with the evidence.

## 6. Lines (the registration may tighten these, never loosen them)

**Phase 1:**
- **M1:** at least 12 far-out meetings per way per water, across at least 3 seeds. Report the yield.
- **M2:** every dive has the measures above. The ledger closes within its tolerance, or the gap is named.

**Phase 2** (the switch on, against the switch off on the same seeds):
- **F1:** far-out timed dives (2.5 m) end in a hand-back in at least two thirds of meetings per water.
- **F2:** they go under nose first. The nose goes below the surface before the tail, and the deck reaches at least 0.5 m deep (the wipeout spec's 0.5–1 m).
- **F3:** the timed dive's median setback is no worse than with the switch off, and smaller than on top's.
- **F4:** nothing else gets worse:
  - the flat dives keep their hand-backs, and their depth and pitch rows stay within your registered tolerance;
  - the dives 15 m inside lose no more boards;
  - no breath runs out;
  - the lie after a hand-back comes no more than 0.5 s later than with the switch off on the same meeting.

**Controls:**
- **C-off:** with the switch off, every row equals the base runs byte for byte (part 4's flat rows, your phase 1 Canyon rows).
- **C-on:** with the switch on, the lie, cruise and sprint rows (part 4's C1) are unchanged, and every row outside the dives is equal.
- **C-catch:** if the change touches the prone body or its contact, rerun the catch rows (part 4's C3/C3b) and report any change.

**The stability report** (CLAUDE.md):
- Run `npm run report:stability` quick after the `src` change, and full before the hand-back.
- With the switch off, it must equal the baseline exactly.
- With it on, report and explain every regression.

## 7. Process and git

**The worktree:** `<scratch>/wt/duck-far`, made by the coordinator: branch `claude/duck-far` from `claude/climb-hold` 5ab6d687, whose `src` and `scripts` equal d1a8471f's.
- `node_modules` is a symlink to the main checkout's, and it is never staged. `.gitignore`'s `node_modules/` does not match a link.
- Never write inside `.claude/worktrees/`.
- Never touch the main checkout's branch, and never switch or reset it.
- Runs and bundles go under `<scratch>/39k6/`.

**Game processes:** at most 3 at a time. Round 3.9r runs beside you with 2, and the machine total stays at most 8.
- Your queue reads `<scratch>/39k6/caps` ("MINE LIMIT") before each start.
- It starts nothing while `<scratch>/39k6/HOLD` exists. A running job finishes.
- I may also send HOLD and RESUME by message. Obey them at once.
- Start no server, and do not use the browser pane.

**Registration:**
- Commit `docs/research/stability/duck-far/REGISTRATION.md` before any registered run. It holds the predictions with probabilities, the drives, the measures, the lines and the controls.
- Smoke runs before it are allowed, and must be disclosed.
- Amendments are dated, and committed before the rows they govern.

**Docs:**
- The README, the tools and `out/` go in `docs/research/stability/duck-far/`.
- Committed text has no local paths (write `<scratch>`).

**Tests:** `npx vitest run src/`. In a worktree, `--dir src` finds no tests (part 5's note). Leave out `src/wave/SurfZoneSimulation.test.ts` unless the solver changes, because it takes 1–2 h.

**Git:**
- Never `git add -A`, never commit `node_modules`, never a bare `git stash`. Stage only your paths.
- Push with `git push origin "HEAD:refs/heads/claude/duck-far"`, and verify with `git ls-remote`.
- Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- No PRs, no merges, no default or baseline change, and no serving.

**Privacy:** before each push, grep the diff and the messages for `/Users/|@gmail|@1global|@1Global`. Vicente's email and personal details never go in a commit.

**Shell:**
- Run Python with `-I`.
- In zsh an unquoted `$var` does not word-split: use `${=var}` or Python.
- zsh reads `$R:src/...` as a modifier, so write `"${R}:src/..."`.
- Run `date -u` in its own call before writing any time.

**Read first:** CLAUDE.md, and the surfer and wave handoff (`docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md`), both on `claude/ride-everything`.

## 8. Hand-back (to the coordinator)

1. **The branch head,** confirmed with `git ls-remote`.
2. **Phase 1:**
   - the far-out rows per water and way, and the yield;
   - what pitches the board nose-up (the ledger) and what ends the dive;
   - today's timing window.
3. **Phase 2:**
   - either the switch: its name, the lines changed and the physical reason, F1–F4 per water, the controls, and the quick and full stability tables;
   - or the options, each with its cost.
4. **The registration's timing:** each commit's time against the first run of the batch it governs.
5. **The edits** needed in `INVENTORY.md` on `claude/the-record` (state 7, §2's row 7 and §4's row 7), as a list. How the Surfer Moves is concerned only if a function it names changes.
6. **For Vicente:**
   - a picture (PNG): the board's pitch and depth over time through a far-out dive, today against the switch or the options, with a flat-water dive beside it;
   - four or five plain lines.

Put the branch head and the one-line outcome first.
