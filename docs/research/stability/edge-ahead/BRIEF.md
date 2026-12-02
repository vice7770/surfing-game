# 3.8g brief: act ahead of the board

*From the Claude coordinator (Opus 5.5), surfer track, 2026-12-02, about 02:35 UTC. Planned under rule 8 after the
reviews of 3.8e (`claude/roll-edge` README §14, `7ef99e1a`) and 3.8f (`claude/slow-end` README §14, `415f5579`).*

> **Status:** planned and dispatched by the coordinator under rule 8 while Vicente sleeps. His ride, defaults, baseline,
> merges, widened bounds and new motors stay his.

## Why

- **3.8d found** that the falls after a deep turn are decided at the release, by the board's state. On the 1 s bench,
  the deep rides with the rider's moment at least 70 N·m and the board's roll at least 25° at tS 2.0 (the edge cell)
  fall after the release 11 of 11 times with M's lean and 16 of 19 with H's. Below both, about 1 in 26 falls. This is
  a correlation.
- **3.8e put a limit on the lean while the stick is held** (`?rollEdge`). The limit was keyed on the board's state now,
  as the balance predicts it.
  - **It acted too late.** The board answers the lean sent about 0.2–0.25 s later. My own measure, with H's lean: the
    cut passes 5° at tS 1.75 (median); the body's bank falls 2° behind 0.20 s later and the board's roll 0.24 s later.
    At the release the roll is only 1.3° lower.
  - **On the 1 s bench** no arm moved a ride out of the edge cell. So the cell is still untested as a cause, and E-M is
    M.
  - **On the 2 s turn** the limit had time. With M's lean it gave back the turn (the first trap). With H's lean and
    `keep`, the falls equal braced-long's and the turn is about 5° more.
- **The objective is his:** more stability and agility. Every round reports both, and never trades one silently.

## The question

**If the balance sees the board's state about a quarter second ahead, by running its own model forward, can it keep the
board out of the edge cell at the release while the stick is held? And if it can, do those rides then last (the cell
as a cause), and what does it cost in turn?**

## Read first

- **Rules 2, 5, 9 and 10** in the handoff (`docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md` on
  `claude/ride-everything`).
- **3.8d** (`lean-metres/` on `claude/lean-metres`): README §7 and §16, the edge cell and line 3 on every ride.
- **3.8e** (`roll-edge/` on this branch): README §1–§5 and §14; REGISTRATION §0 and §0.1. §0.1 is the look-ahead on the
  roll's rate alone, which caught every fall but also 23–28 of M's 36 lasting rides.
- **3.8f** (`slow-end/` on `claude/slow-end`): README §14. Braced's own losses on five rides are real, so every design
  on the braced legs misses lines 3 and 4 there until Vicente rules on braced as a default.
- **Prior attempts**, in the consult log on `claude/the-record` (`docs/research/new-rider/3.5/consult-codex-2026-11-18.md`):
  - 3.7a chose an open-loop plan at the stick from the face ahead: "still not chosen";
  - 3.7b and 3.7c added a learned reflex on the body's commands: "not with this reflex" (it rescued early falls and
    slowed good rides).

  None keyed the lean on the balance's own model run forward. Name in the README what this round does differently.
  The branch name `claude/look-ahead` is 3.7a's; this one is `claude/edge-ahead`.
- **The balance:** `src/physics/predictiveBalance.ts` (`PredictiveController.tick`, `predicted`, the design's matrices)
  and `AttachedRider.edgeLean`.

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The branch:** `claude/edge-ahead`, from `claude/roll-edge` `7ef99e1a`. The worktree is
  `.claude/worktrees/edge-ahead` (its `node_modules` links to the main checkout's).
- **The base address:** his address with the braced legs,
  `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`.
- **The switch:** a new value of `?rollEdge`, for example `ahead`, or a new switch. Your choice; document it.
  - Off by default and pinned off online, like 3.8e's.
  - After the release it behaves like `keep`: the lean sent never rises again.

### Q2, the key

- **What it reads:** the balance's own design at this tick (its one-step model and its law), run forward in closed loop
  from its predicted state now (`predicted`) by a horizon τ. The lean asked and the twist asked are held at their values
  now. The key is the board's roll and the rider's moment toward the steer at t + τ, computed as 3.8e computes them now.
  - **Rule 2:** nothing but the balance's own model and its own estimate. No other source and no oracle.
- **The horizon τ:** register it from 3.8e's measured lag (bank 0.20 s, roll 0.24 s) before any arm's row. One
  sensitivity value may be added, for example by a probe-only knob rather than an address.
- **A built-in control:** at τ = 0 the key is 3.8e's. So `ahead` at τ = 0 must equal 3.8e's `keep` row for row.
- **A read-out stage first.** Compute the key and log it without acting on it, on a switch-off control. Then register,
  before any arm's row:
  - **the key's accuracy:** the predicted roll and moment at t against the rows at t + τ (bias, q10–q90), on 3.8d's H and
    M benches or your own switch-off runs of them;
  - **its selectivity:** the falls after the release it catches, and the lasting rides it flags, against 3.8e's key now
    and §0.1's rate look-ahead;
  - **the levels,** chosen by a rule you state before the arms.

### Q3, the action

- **The same as 3.8e's.** The cut grows toward the lean less the body's own lean, at the lean's pace. It is never more
  than the lean and never on the other side. After the release, `keep`.
- **Deep stances only.** Tall is untouched.
- **No changes** to any motor, gain, weight, sense, bound or default.

### Q4, the arms

1. **A-H:** `&leanMetres=height` with the key ahead. This is the main arm: H's lean turns the most and has the most falls
   after the release to remove.
2. **A-M:** `&leanMetres=moment` with the key ahead.
3. **A-braced:** the key ahead alone, on the braced legs.
4. **A sensitivity arm** at the other horizon, if the process budget allows.
5. **A conditional diagnostic, never served,** only if A-H moves no ride out of the edge cell: a cut 0.25 s before the
   bench's known release. It is the causal test of the cell. It is not a design, because a real rider's release is not
   known.

### Q5, what to report

- **Rule 9's four lines,** with line 3 read on every ride as the handoff words it.
  - **Lines 3 and 4 twice:** against today, and against braced. The second reading counts only the losses beyond braced's
    own (3.8f's five rides), so that his ruling on braced can be applied later without rerunning anything.
- **The release table** as 3.8d's and 3.8e's (`p15d`, `p18d`). This is the causal reading: which rides left the cell,
  and whether they then last.
- **Both benches:** the 1 s bench and the long turn (2 s of stick, H by tS 3.0).
- **The turn on each arm:** the median and the mean against braced and against the same lean without the key (H, E-H-keep,
  M, E-M), and the fast rides by name. Say for each arm whether it falls into the first trap.
- **Both goals together** on every arm: the falls (inside and after the steer) and the turn.
- **"For Vicente,"** in plain, short sentences.

### Q6, the chosen arm

- **The rule:** the most of lines 1–3 on the 1 s bench; then the fewest Compress balance falls after the release; then the
  larger Compress H against braced. Write it into the registration.
- **The chosen arm gets a full report.** Run the quick report after each change, and the full switch-off report before
  the review.

### Q7, the controls

- Switch off equals braced row for row (3.8a's `fix-braced`).
- `ahead` at τ = 0 equals 3.8e's `keep` arm row for row (E-H-keep, E-M-keep).
- The switch-off quick report gives 26 of 26, and the switch-off full report 227 of 227.
- The Canyon byte check stays at the reference.
- `tsc -b` is clean, and the gain lock (`stabilityGains.test.ts`) and the touched suites pass, run by path.

## The evidence to return

- **The README,** with these sections:
  - the question;
  - the design, the key and its read-out stage;
  - the registration and its addenda;
  - the arms and rule 9's four lines;
  - the release table;
  - the long turn;
  - the full report and its regressions;
  - the controls;
  - "For Vicente";
  - findings;
  - predictions against results;
  - the edits How the Surfer Moves needs;
  - what is his to decide;
  - what is not done;
  - where everything is.
- **`REGISTRATION.md`,** committed and pushed before any arm's row.
- **Every physical result** carries its input, sample, time and reference frame.
- **Paths:**
  - `<old scratch>` is
    `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.
    It holds 3.8a's `38a/runs/fix-braced/` and `38a/full-on/` (read only). Its `36j` rows were cleaned. Today's Big
    rows with `flows=three` are in `36z/big-three/`, and their labels in `review36j/m/off/big/rides.jsonl`.
  - `<new scratch>` is
    `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`.
    It holds 3.8d's `38d/`, 3.8e's `38e/` and 3.8f's `38f/` (read only), and my readers in `review38d/` and `review38e/`.
    **This round's raw rows** go in `38g/`.

## Logistics

- **Processes:** at most 6 game processes. Start one only while fewer than 8 run machine-wide. Ports 5184 and 5185 serve
  him; never stop them.
- **Work only in `.claude/worktrees/edge-ahead`.** Never touch the main checkout or any other worktree.
- **Usage:** the weekly window was at 20 % at 02:23 UTC. Stop new work near 99 %, and commit and push with notes.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/edge-ahead"` and verify with `git ls-remote`.
  - Open no PR.
  - Stage only your own paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
  - Commit and push work in progress at each milestone.
- **Tests:** run vitest by file path. Run benchmarks as bundled Node.
- **Effort: high.** It is an implementation with open causes (`CLAUDE.md`).
- **Times:** check `date -u` before writing any time.
