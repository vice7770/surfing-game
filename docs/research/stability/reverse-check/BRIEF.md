# 3.8s brief: checking the reverse-turn candidate (V2) before and while he rides it

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 06:59 UTC, under rule 8 and his "continue with all the work
dont wait for my feedback". Builder: Opus at medium effort (a specified measurement on a built switch, with a small port).
Branch `claude/reverse-check`, from `claude/reverse-dip` `d6679ffd`.*

## Why

3.8r's V2 (`?reverseDip=sink-pace`) is the first design that makes the reverse turn quick without more falls. At the stick's
reversal it sinks half a rung and doubles the lean's pace. With the dry legs (`&deckHollow=dry`), in Compress, it gives
+15–21° the new way one second after the reversal, with no more falls and no lasting ride lost, on both turn lengths (README §15,
reviewed). It goes to Vicente's feel ride. Three things are unchecked:

1. **Held-out seeds.** V2 has no parameter fitted to seeds 1–3, but its lines were read on them only.
2. **His own way reversed.** He rides Compress with the trim release, and rule 5 says Compress must not fall at low speed. 3.8r
   did not ride `hisway:rev`.
3. **With the entry dip.** Rule 13's dip at a turn's start is still being designed. 3.8d's D1 (`?turnDip=on`) is the best
   entry dip so far (3.8q, reviewed). V2 must not fight it.

## Scope

- **Measurement only, plus one port:** bring 3.8d's `turnDip=on` (D1) onto this branch (from `claude/dip-order` `84c53895`), so V2
  and D1 can run together.
  - Off by default; the switch-off identity must hold.
  - No new design, and no change to V2 or D1.
- **Arms, all on his address,** `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`:
  - A0 braced;
  - A0d `&deckHollow=dry`;
  - V2 braced `&reverseDip=sink-pace`;
  - V2d `&deckHollow=dry&reverseDip=sink-pace`;
  - V2d+D1 `&deckHollow=dry&reverseDip=sink-pace&turnDip=on`.
- **Benches:**
  1. **Held-out:** the reversal bench (`<stance>:rev` and `:revR` for tall, Compress and Crouch; b1 and b2) on Canyon Big seeds
     4–5, for A0, A0d, V2 and V2d.
  2. **His way reversed:** `hisway:rev` and `hisway:revR` on Canyon B Medium (Hs 1.4 m, Tp 11 s) seeds 1–3, and on Big seeds 1–3,
     for A0d and V2d. Read the falls at low speed (under 5 m/s) and any fall 0.25 s or more sooner than A0d's.
  3. **Together:** V2d+D1 on 3.8r's reversal bench (Big seeds 1–3, b1 and b2), and on 3.8q's b1 (single turns, seeds 1–3), against
     V2d and A0d.
- **Lines** (3.8r's, per stance; Compress first; paired with the matching base):
  - the new-way heading at +1.0 s gains;
  - the old-way gain at +0.5 s shrinks;
  - no more balance falls over the hold;
  - no lasting ride lost.
  - For his way: no sooner fall at low speed (rule 5).
  - For V2d+D1 on single turns: rule 9's four lines against A0d.

## Controls

- With every switch off: the quick report 26 of 26 identical to the braced baseline (`claude/braced-baseline` `d5331fba`).
- The ported D1 reproduces 3.8q's D1 rows (seed 1, b1).
- V2's rows on seeds 1–3 equal 3.8r's.
- The Canyon byte check, if `src` changes.

## Logistics

- **Worktree:** `.claude/worktrees/reverse-check`, with `node_modules` symlinked to the main checkout's.
- **Registration:** write `REGISTRATION.md` and push it before any Canyon row.
- **Processes:**
  - At most 4 game processes of your own. Start none while 8 or more node processes with `--max-old-space-size` run
    machine-wide.
  - **Vicente may wake and play.** When the coordinator messages a lower cap, follow it at once: start nothing new and let
    running jobs finish.
- **Git:**
  - Never edit a script while it runs.
  - Stage only your own paths; never `git add -A`.
  - Push with `git push origin "HEAD:refs/heads/claude/reverse-check"` and check it with `git ls-remote`.
  - No pull request, no merge.
  - Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **README:** carries a "For Vicente" section in plain, short sentences, and the edits How the Surfer Moves needs.

## Hand-back (at most 40 lines)

- The branch and the head; the registration's time.
- Each bench's lines per arm.
- The controls.
- What is not done.
