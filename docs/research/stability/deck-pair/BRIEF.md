# 3.9c brief: the deck dry and the support on the hull — the physically consistent pair, measured in the game

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 23:51 UTC. Written under rule 8 and his "Yes, stop at 95%"
(run all night, nothing new past 95 % of the weekly limit; it was 86 % at 23:50).*

*Builder: Opus at high effort, because this is a measurement with open causes.*

*Branch `claude/deck-pair`, from `claude/speed-read` `63d3d1e1`. That is 3.9a with my review: its readers for the force budget (`tools/`) and
its probes. No new game code: both switches exist.*

## Why

- **His decision 3** (relayed, shortly before 23:46 UTC): the dry legs become normal "Not yet". He decides after tonight's 3.9b (stance
  forward) and friction results.
- **3.9a** (`claude/speed-read`, my review §13): after a turn, the game's friction is 1.4–1.9 × ITTC on the board's own wetted area.
- **The water-physics advisor's answer** (knowledge base `6e739c74` on `claude/ride-everything`,
  `docs/research/water-physics/consult-log.md`, last row; its lab at `<scratch>/advisor-fric/`):
  - **The excess is the deck counted wet** wherever it lies under the flat surface line.
    - Friction is taken over `(bottom + deck) × faceArea` (`hullForces.ts:472`).
    - `deckWet` is 1 unless the dry hollow is open (`BoardBody.ts:1522`). His address does not open it. I read both lines.
  - **The same wet deck keeps the support vertical.** The slab's buoyancy carries 12–18 % of the load and makes no drag, so pressure drag
    is too small by about the same amount: 0.84–0.88 of W tan α in its lab. Today's total drag is right only because the two errors
    cancel.
  - **Its lab, against Savitsky:**
    - the deck dry alone (`?deckHollow=dry`, 3.8j's dry legs) sits 9–15 % under Savitsky at 6–9 m/s;
    - the deck dry with the support on the hull's normal (`&buoyFrame=hull`, 3.3d, whose `(1 − deck)` gate the wet deck holds shut today)
      lands within 3 % at every speed;
    - the pair gains no speed after a turn, and costs a little at the slow end.
  - **Its risks:**
    - 3.8j's dry legs sent 7 rides over at the fast 1 s turn's release, because the deck's water had been catching the roll;
    - the tuck lost 2 lasting rides;
    - the hull-normal support moves the roll moment, and on rolled boards it acts for the first time.
- **His ruling 4,** now standing (handoff `4177bc23`): a fall below about 3.5–4 m/s is physics. Above it, rule 5 holds.

## The question

In the game, on his address with the braced legs, compare:
- **A0:** today;
- **D:** `&deckHollow=dry`;
- **DH:** `&deckHollow=dry&buoyFrame=hull`.

For each, answer:
1. **The forces:**
   - Is friction, on the bottom only, 1.0–1.15 × ITTC?
   - Is pressure plus buoyancy 0.95–1.05 × W tan α?
   - Read through and after the turn, and on the straight rides, with 3.9a's budget readers.
2. **The ride:**
   - rule 9's four lines against braced;
   - rule 5 under ruling 4, counting falls 0.25 s or more sooner with the board at 3.5 m/s or more (and also 4 m/s);
   - the speed, over the ground and through the water, at tS 1–5, and the loss after a turn;
   - the roll after the release, against 3.8j's 7 rides over;
   - the turn.
3. **Is DH a candidate to become normal in place of D,** or neither? Which rides does each lose, and why?

## Benches

- b1 and b2 (Canyon Big seeds 1–3), including the straight rides.
- m8, his way.
- The reversal bench, Compress.
- Held-out Big seeds 4–5 for any arm that meets lines 1–3 on b1.
- The full stability report for DH, and for D if time allows. A full report for D may already exist from 3.8j (`claude/dry-legs`). Reuse it
  only if a control proves the build equal.
- Reuse earlier rows only where a control proves them equal: A0 = 3.9a's N or 3.8y's A0; D = 3.8u/3.8v's A0d.

## Rules

- **Where you may write.** An app guard refuses writes inside `/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/`.
  - Write nothing there by any route. Reading is fine.
  - Make your worktree:
    `git -C /Users/vicentealmeida/Documents/Codex/surfing-game worktree add --detach /private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/wt/deck-pair origin/claude/speed-read`
  - Symlink `node_modules`, and never commit it.
  - Copy this brief to `docs/research/stability/deck-pair/BRIEF.md` and commit it first.
  - Push every commit with `git push origin "HEAD:refs/heads/claude/deck-pair"`.
  - If any tool call is refused by a hook or guard, stop and tell me. Do not work around it.
- **Registration.** Write REGISTRATION.md, and push it before any Canyon row.
- **Processes:** at most 3 game processes, because 3.9b runs 5. The machine-wide count stays at or below 8. Check before each launch. If he
  plays, I pause yours. Do not start or stop any dev server.
- **zsh:** pass each environment setting as its own word.
- **Scratch:** `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39c/`.
- **Times:** run `date -u` before writing any time, and never write a time ahead of the clock.
- **Git:**
  - End every commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Stage only your own paths. Never use `git add -A`, and never a bare `git stash`.

## Hand-back

Write a README that marks every claim [M] measured or [I] inferred. Include:
- "For Vicente", in plain short sentences, with km/h;
- the edits How the Surfer Moves needs;
- what is his to decide: D, DH or neither as normal.

When an arm meets lines 1–3 on b1, send me one line (SendMessage to "main"). Then carry on.
