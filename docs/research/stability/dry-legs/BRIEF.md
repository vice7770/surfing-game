# 3.8j brief: dry standing legs over a planing board (his rule 12)

*From the Claude coordinator (Opus 5.5), surfer track, 2026-12-02, about 09:59 UTC. Planned under rule 8 after Vicente's
words at about 09:56 UTC. It runs beside 3.8i (`claude/long-exit`).*

> **Status:** a physics change behind an off-by-default switch, then measured. Nothing is served until his ride. His ride,
> defaults, baseline, merges, widened bounds and new motors stay his.

## Why

- **His words** (rule 12 in the handoff, `claude/ride-everything` `ab20d230`): *"I recommend maintaining a low, compressed
  athletic stance with knees bent and weight centered—and yes, keeping your legs elevated and mostly dry above the water's
  surface is essential for speed, stability, and control."*
- **The water advisor's answer** (`claude/after-turn` `docs/research/stability/after-turn/advisor-drag.md` §1, with the
  coordinator's check):
  - A real crouched surfer at 45–55° of bank and 6–8 m/s meets the water with the trailing hand only, about 20–45 N. The
    legs are in air, because the deck behind the planing board's entry is in a ventilated hollow.
  - In the game the standing legs meet water a real surfer's would not. On 3.8h's slow-end rides, in the half second after
    the release, it is about 215 N along the track in the tuck and about 40 N in Compress (pooled frames, without the
    roll-over's last 0.25 s).
  - **The cause:** each leg is one sphere of radius 0.12 m, centred 0.125 m (tuck) or 0.20 m (Compress) above the stance.
    It is tested against the solver's undisturbed surface. The standing body gets no deck exclusion, and the board's hollow
    is off on his address. The hollow that exists (`?deckHollow=on`) vents a station only while its low rail is under and
    its high rail is out. On the slow, nose-high, nearly level board both rails are under at the rear stations, so the legs
    stay wet there.
  - **The proposed fix** (the rule's form is the advisor's): while the tail's bottom edge is under and the transom Froude
    number V/√(g·d_T) is at least 2.5, vent the stations whose rails are both under, from the tail forward to the hollow's
    entry. Keep the 1.5 Froude cut and the seal clock. The sources: Haase et al. 2016 and its review (a transom runs dry
    above about 2–2.5), and D'Ambrosio 2020's CFD (the surface about 0.17 m below the tail at 6 m/s).
  - **Not the fix:** shrinking the leg spheres or their drag. That water is real once the board bogs (below about 2.5
    m/s) or he falls.
- **What 3.8h's D-dry showed** (a diagnostic that took all the water off the standing body): the board kept about 0.5–0.7
  m/s more half a second after a long turn's release, and every slow-end fall stayed. So this round is about speed and
  control. It is not expected to remove falls alone.
- **The objective is his:** more stability and agility. Report both; never trade one silently.

## The question

**With the advisor's tail air path added to the board's hollow, do the standing legs stay mostly dry while the board
planes, and what does that do to the speed, the turn and the falls?**

## Read first

- **Rules 2, 3, 5, 9, 10 and 12** in the handoff (`docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md` on
  `claude/ride-everything`). Under rule 9, since 2026-12-02 about 09:35 UTC, "today" means his address with the braced
  legs: "braced is normal".
- **The hollow:** `docs/research/deck-hollow-2026-11-10/README.md` (its rule, its caveats, "the tail late in the turn"),
  `src/physics/deckHollow.ts` (`HOLLOW`, `hollowWetShare`, `railDepth`) and its test, `BoardBody.placeHollow`,
  `hollowWetAt` and `deckDepth`, and `AttachedRider.overHollow` and `waterForces`. Find every reader of `hollowOpen` and
  `hollowWetAt`, including the deck's own skin friction and buoyancy (`hullForces.ts`).
- **The advisor's answer and readers:** `advisor-drag.md` and `advisor/` on `claude/after-turn`, and the water advisor's
  consult log row of 2026-12-02 and `sources.md` (`docs/research/water-physics/` on `claude/ride-everything`). The
  advisor also flags the board's own buoyancy over a dry deck as a separate question (its consult of 2026-11-14). Say what
  your change does to it.
- **3.8h** (`docs/research/stability/after-turn/` on `claude/after-turn`): README §3 and §7 (D-dry), and its probe
  `turn-probe.ts` (the `b` row's `Frw`, the forces by part, the wave frame).

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The branch:** `claude/dry-legs`, from `claude/braced-baseline` `638ff522`. That is `claude/after-turn` `fa4e516e`
  plus the stability report's new default build (`&cueLater=on&plantFloor=6&legTwist=braced`) and the old baseline kept as
  `baseline-*-2026-11-25.json`. The worktree is `.claude/worktrees/dry-legs` (its `node_modules` links to the main
  checkout's).
- **The new baseline JSON** lands on `claude/braced-baseline` later today. The coordinator will send its commit. Merge it
  before your full report. Until then, read lines 3 and 4 against 3.8a's braced full report (`<old scratch>/38a/full-on/`).
- **The address:** his address with the braced legs,
  `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`.

### Q2, the change

- **A new value of the existing switch**, for example `?deckHollow=dry`: today's hollow plus the tail air path.
  - Off by default and pinned off online, like `on`.
  - `?deckHollow=on` stays exactly as it is.
- **The rule:** the advisor's, as above. Write its exact form, with the advisor's numbers, before any run. If the code
  shows that the rule needs a different form to do what the advisor intends, register the change and the reason.
- **Physics only (rule 2).** No change to any motor, gain, weight, sense, bound or default. The rider's parts keep their
  sizes and drag.
- **Unit tests:** with the switch off, frame for frame as today. With `on`, frame for frame as today's `on`. With `dry`,
  a nose-high, nearly level planing board above the Froude bar vents its rear stations, and below the bar or the 1.5 cut it
  does not.

### Q3, the arms and the benches

- **Arms:** braced (the normal); braced with `deckHollow=on`; braced with `deckHollow=dry`.
- **The benches:**
  - 3.8h's 2 s turn (`bl`'s drive, the release at tS 3.0);
  - the 1 s turn (`b1`'s drive);
  - his-way rides on Medium held to 8 s (3.8f's drive), where the board slows at the end of a ride.
- **Measure per arm:**
  - the water's force on the standing body (`Frw`) by stance and phase: the turn, the half second after the release, and
    below 4 m/s;
  - the deck's share in the hollow;
  - the board's speed kept (vS at REL + 0.5 and at REL + 1.5);
  - the turn (H by tS 2.5 on the 1 s turn and by 3.0 on the 2 s turn, and the run-on);
  - the falls by stance (inside and after the steer), and the slow-end falls as 3.8h defines them.
- **Rule 9's four lines** against braced on the 1 s bench, with line 3 on every ride.
- **The full stability report** for `dry`, with lines 3 and 4 against braced (and the old normal beside it). Run the
  quick report after each `src` change.

### Q4, what to report

- **The README sections:**
  - the question;
  - the rule as built, and the registration;
  - each arm's numbers on each bench;
  - rule 9's lines;
  - the full report;
  - the controls;
  - prior attempts and what is new;
  - "For Vicente", in plain, short sentences;
  - predictions against results;
  - the edits How the Surfer Moves needs;
  - what is his to decide (his ride; whether `dry` becomes the default);
  - what is not done;
  - where everything is.
- **Every physical result** carries its input, sample, time and reference frame.

### Q5, the controls

- The switch off equals braced row for row (3.8a's `fix-braced`, or 3.8h's `bl` and `b1`).
- `deckHollow=on` equals today's `on` row for row. Run it from the base before your change, or from its unit test.
- The switch-off quick report gives 26 of 26 and the full report 227 of 227 against the baseline the branch carries; say
  which.
- The Canyon byte check stays at the reference.
- `tsc -b` is clean. The gain lock, `deckHollow.test.ts` and the touched suites pass, run by path.

## Logistics

- **Processes:** at most 8 game processes machine-wide (rule 8). 3.8i runs beside you, and a baseline run uses 2 until
  about 11:00 UTC. Start a process only while fewer than 8 run. Ports 5184 and 5185 serve him; never stop them.
- **Work only in `.claude/worktrees/dry-legs`.** Never write in the main checkout or any other worktree.
- **Background work:** use the harness's tracked background commands, not `nohup`.
- **Raw rows** go in `<new scratch>/38j/`, where `<new scratch>` is
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`.
- **Usage:** stop new work near 99 % of the weekly window, and commit and push with notes.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/dry-legs"` and verify with `git ls-remote`.
  - Open no PR.
  - Stage only your own paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
  - Commit and push work in progress at each milestone.
- **Tests:** run vitest by file path. Run benchmarks as bundled Node.
- **Effort: high.** It is an implementation with open causes (`CLAUDE.md`).
- **Times:** check `date -u` before writing any time.
