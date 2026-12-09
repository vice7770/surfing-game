# Front-pump round brief: the front pump on a button, behind `?frontPump=on`

*The coordinator (wave track and graphics) wrote this for the surfer track on 2026-12-09, from about 19:33 UTC,
because Vicente asked for it ("yes write it").*

- **Dispatch:** the surfer track dispatches it after 3.9n and gives it a number (3.9o if free).
- **Model and effort:** opus, at **high** effort. The round adds a new player action across the controls, the rider
  and the drawn body, and its tuning is open. CLAUDE.md gives high for "an implementation with open causes".

`<scratch>` below is the session's scratch folder. The dispatch message gives its path. Never write that path into a
committed file.

## 1. His words, in order (2026-12-09)

- "here is what I want from that front pump. It should be a action, like button pressing X and derives that power from
  the current stance. Example if in compress the suffer wont be able to generate as much forward pump and the normal
  stance. That is how i see this working, do you have other option?"
- Then, correcting the coordinator: "you confuse things, pump while surfing is a passive event. The event is gain from
  timing and moving the right way to gain speed. this is front pumping it has a naming which i dont know but you should
  know, it is not related to pumping mechanics its a fast move up and down on straight line and can be maped to a
  button"
- Then: "yes write it, but probably not X button because it is already taken."
- And: "i want to keep x to return the surfer to laying doen the board"

**What he means:**
- **Pumping through turns** is passive: the speed comes from timing and the line, by physics only. It stays as the
  movement-flow spec agreed it on 2026-09-30 (`docs/superpowers/specs/2026-09-30-movement-flow-wave-pool.md`, "Pumping",
  `:59`). This round does not touch it.
- **The front pump** is a separate move: a fast down-and-up of the body on a straight line, on a button. Its forward push
  comes from the current stance, and is less in Compress than in the normal stance.
- **Its name:** surfers have no single word for it. "Bouncing", or weighting and unweighting, are the usual ones. The
  footage series calls it the "trim pump".
- **X stays as it is:** it pops the rider up when lying down, and lies him back down when standing (`RideSession.ts:575`
  and `AttachedRider.lieDown`, `:3709`, at `d8013089`).

**The footage he was looking at:**
- **Where:** clip 30, 10–12 s. It is on `claude/video-ref-30` `36d11e73`, in the coordinator's review, "10–12 s".
- **What it shows:** a steady line, with a down-and-up about every half second and the arms taking turns.
- **How sure:** eyeballed from tiles 0.1 s apart. Slow motion is not excluded.

## 2. What the record already says

- **No button move like this was ever built or ridden.** All the pump work so far is passive physics:
  - P9 Task 8 (`docs/superpowers/plans/2026-09-26-p9-riding.md`);
  - the autopilot's pump study (`src/dev/Autopilot.ts:244–263`);
  - round 3.5's leg rate (`claude/the-record`, `docs/research/new-rider/3.5/pump-rate.md`).
- **Today's physics makes a straight-line up-and-down cost speed.** Crouching twice a second on a held line, the legs did
  87 W and the board ran 0.74 m/s slower (`Autopilot.ts:259–260`). So the push has to be a set rule. His words allow
  that: "not related to pumping mechanics".
- **The legs can move this fast, but not this deep.**
  - Round 3.5 measured a 0.217 s half-cycle at 40 % of the crouch rung, and half the rung at 0.27 s (`pump-rate.md` §1).
  - That was before the braced legs of 2026-12-02, and it has not been measured again.

## 3. Where to start

- **Branch:** `claude/front-pump`, new, from this brief's commit.
  - That commit sits on `claude/hip-lead` `d8013089`, so its `src` is 3.9n's base, and `?hipLead` stays off.
  - If 3.9n changes what he rides, the surfer track moves the base at dispatch and says so.
- **Worktree:** `<scratch>/wt/front-pump`, detached at the brief's commit, with `node_modules` linked.
  - The link shows as untracked. Never stage it.
  - Commit there and push with `git push origin "HEAD:refs/heads/claude/front-pump"`. Check the push with
    `git ls-remote`.
- **Never write in the main checkout,** and never inside its `.claude/worktrees/`, by any route. If a write or commit is
  refused, stop and report it.
- **Read first:**
  - the movement-flow spec's "Pumping" (`:59`) and "No move recognition" (`:63`);
  - `src/game/Bindings.ts`: `ACTION_CONTEXT`, `overlap`, `DEFAULT_BINDINGS` and the Steam layout;
  - `src/game/Controls.ts`: `rideRequest`;
  - `src/physics/RideSession.ts` around `:575`;
  - the rider's crouch channel in `src/physics/AttachedRider.ts`;
  - `pump-rate.md` §1–3;
  - the consult log on `claude/the-record`, and recent owner feedback in the pickup, before any movement work
    (CLAUDE.md).

## 4. The build, behind `?frontPump=on`

The switch is off by default and pinned off online, like the other switches. With it off, nothing he can feel changes
and the stability report is identical.

| Part | Start value (provisional; his feel decides) |
| --- | --- |
| Action | `frontPump`, context `standing`. |
| Pad button | **L3**, the left-stick click (button 10). It duck-dives when lying down and is free when standing: the same one-button, two-postures pattern as X and RT. Rebindable. |
| Key | **F**, which is free. Rebindable. |
| One press | One front pump: the legs drop, then extend, about 0.5 s in all (0.25 s down, 0.25 s up). It goes through the physical legs, not a drawn-only pose ("(a) physical body", the three-flow model). A press during a pump is ignored, so there are at most two pumps a second. |
| The push | At the extension, a forward push along the board's heading. It is spread over the up half as a force on the board, never a set speed: an impulse worth 0.3 m/s of rider and board together, in the normal stance. |
| By stance | Normal 100 %, Crouch 65 %, Compress 35 %, Snap 0, using the stance held when the press comes. A deeper stance has less room to drop: his rule. |
| Where | Only standing on the board, on the water: attached, and not in the air. |
| Speed fade | The full push below 6 m/s, none at 10 m/s, linear between. Report the speeds the Canyon gives, so he can judge the two numbers. |
| Drawn | The knees drop and push, and the arms swing with each pump (in clip 30 they take turns). No HUD label: the game names no moves (the spec's "No move recognition"). |

- **Unchanged:** pumping through turns, X's two jobs, the turn, the balance and its fall test, defaults, the baseline
  and online.
- **The balance only judges** (the three-flow model). The pump's legs go through the same balance as any other leg
  move. If pumps make him fall, report it, and do not soften the balance for it.

## 5. The order of work

1. **Build** the action, the binding and the switch, with unit tests for:
   - no clash with another binding (`overlap`), on both the standard and the Steam layouts;
   - the action works only when standing, and X still pops up and lies down;
   - the push per stance, the 0.5 s cadence and the speed fade;
   - with the switch off, the rider unchanged byte for byte (name the probe you use).
2. **Register before any game process.** Commit `REGISTRATION.md` with the benches, the lines of §6 and your
   predictions.
3. **Stop at the gate.** Before you start any game process, end your turn with the commits, the build and the jobs
   file. The surfer track resumes you when the machine is free.
4. **Bench on the Canyon (rule 16):** Big, `vb`, his address, seeds 1–3, then seeds 4–5 if the lines pass.
   - A bot rides his way through the stand, as the surfer track's benches do, then holds the stance under test on a
     straight line.
   - It presses the front pump every 0.5 s for 3 s, from 1.0 s after the stand.
   - Run it in the normal stance, Crouch and Compress, each against the same ride with no presses.
5. **Stability:** `npm run report:stability`, quick after each change and full before review, with the switch off (it
   must be identical) and on. Report every regression under CLAUDE.md's rules.

## 6. What to return

- **For Vicente, three lines first:** what the button does, how much speed a pump gives in each stance, and whether it
  costs falls.
- **The speed:** for each stance, the net speed a pump gives on the Canyon [M], with the seeds and the time window. Net
  means the push minus what the legs' up-and-down costs the hull. Also give the push actually applied, and the fade.
- **Falls and balance:** the falls and the lowest balance reserve, with and without presses.
- **Agility:** the turn speed with the switch on and no presses, which must be unchanged. His main objective is
  stability and agility, and every round reports both.
- **A film for his eye:** the three stances, seen from the side camera on the Canyon, with the switch on.
- **The tests,** the commits, the pushed head and the stability reports.
- **The docs:** the edits "How the Surfer Moves" needs to describe the switch. That doc lives on
  `claude/ride-everything`, so list the edits in the hand-back.

## 7. Not in scope

- the pumping physics;
- the turn and the catch;
- the board and the water;
- any default, the baseline, or a merge;
- a HUD label or a score for the move.
