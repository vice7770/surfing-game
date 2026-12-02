# 3.8n brief: the surfer sinks into each turn on his own (rule 13)

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-02, about 22:30 UTC, under rule 8 and his rule 13. Builder: Opus at
high effort (an implementation with open causes). Branch `claude/turn-dip`, from `claude/pitch-ledger` `426bdc0e`, the same base
as 3.8m (`claude/rail-wet`), so the two can be combined later.*

## Why

- **His rule 13** (the handoff, `claude/ride-everything` `3df2a9d1`): asked "Should the surfer sink into each turn on his own when
  you steer?", he chose **"Yes, on its own"**. The dip fires automatically when a turn starts. What stays: Ruling C's held
  Compress and the deepen key; his stick sets the turn (rule 10); physics only (rule 2); the dip springs back to the stance he
  holds, never above it (rule 12).
- **His reference** (video read 31, `claude/video-ref-setup` `497de4f9`, `docs/research/new-rider/3.8/video-ref-31-setup.md`):
  - three tall-low-tall cycles in 2.5 s, a period of about 0.8–1.1 s;
  - the low at each turn's entry: hips about 45–55 % of straight-legged standing, the trunk folded about 45°, the board on its
    rail, the lean about 20–30° in the image;
  - tall to low in about 0.4 s, low to tall through the turn in about 0.8 s.
  - The handoff's earlier footage agrees: the low at turn entry, dips of 0.25–0.7 s.
- **His recording** (`<scratch>/rec38m/read.md`): Compress held throughout; the trunk folds forward, then straightens; no lean
  to the inside; a slow 90° turn.
- **Prior attempts (read them before designing):**
  - 3.8d's `?turnDip=on` (`claude/lean-metres`, README §5; the code in `AttachedRider.ts`, `compressAsked` and `prepareBank`,
    `TURN_DIP_RISE`). As the stick leaves its deadband with Compress held, Compress is let go for 0.25 s, then pressed again.
    Measured: +2.0° by tS 2.5 against braced (21 pairs), 5 balance falls of 36 against 9. One slow ride was lost in the foam at
    tS 1.5, inside the stance change.
  - His hand-made dip felt less stable: "the quick stance change".
  - 3.5b (the handoff, "STEP 3.5b"): `?deepen=on`, in his address, lets the crouch key reach the tuck's 0.45 m. "It
    self-releases for free" was refuted, so the dip's return must be designed.
  - Footage depth ladder: `docs/research/new-rider/3.5/stance-frame.md`. Tall 0, Crouch 0.195 m, Compress 0.30 m, tuck 0.45 m of
    leg depth; hips 55 % of straight-legged standing is Compress, 35–50 % the tuck.

## The question

Does a dip into each turn, fired by the stick and moved by the legs' own motors, let the surfer turn sharper and lean in while
passing rule 9 against braced? Report both goals for every arm: the falls and the turn.

## Scope

1. **At most three dip designs,** each behind its own value of one switch (`?turnDip=...`, extending 3.8d's). Off by default,
   pinned off online, carried by `scripts/stability-ride.ts`.
   - **D1:** 3.8d's design ported as it was: Compress let go 0.25 s at the steer's onset, then pressed again.
   - **D2: the clip's dip.**
     - At the steer's onset, the leg-depth target deepens from the held stance: tall to Compress's 0.30 m, Compress to the
       tuck's 0.45 m.
     - The descent takes about 0.25–0.4 s; the low holds up to about 0.4 s while the stick stays pushed.
     - Then a designed return over about 0.5–0.8 s to the stance he holds.
     - Snap is excluded.
     - State what Crouch does (with `deepen=on` it is already the tuck).
   - **D3:** your best-justified variant, for example D2 with a speed gate that protects rule 5's slow end, or D2 with the lean
     ask following the depth.
   - Register all three before any Canyon row.
2. **Physics only.** The dip moves the leg-depth target the legs' own motors already follow. No added force, no new motor, no
   bound or gain change. The balance's existing four-rung plant (`?stanceDeep`, if it is on his address; check it) designs the
   low.
3. **His way** (m8: Compress held, the steer, the trim release) now gets the dip too. It must not fall more at low speed (rule 5).

## Arms, benches and measures

- **Arms:** A0 braced (3.8l's rows may stand in once your control shows they are equal), then D1, D2 and D3. Use his address with
  the braced legs: `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`.
- **Benches:**
  - Canyon Big (Hs 2.4 m, Tp 14 s), organic seeds 1–3: b1, the 1 s turn (stick tS 1–2, REL 2.0, hold 5); and b2, the 2 s turn
    (REL 3.0, hold 6).
  - m8, Medium his way held to 8 s.
  - The full stability report for every arm that meets rule 9's lines 1 and 2 on b1, and for D2 in any case.
  - Run the quick report after each `src` change.
- **Measures, paired with braced (medians, with the pair count and up/down):**
  - balance falls by stance (on b2, the falls after the release);
  - the turn: H by tS 2.5 (b1; rule 9's line 2, the run-on counts) and by tS 3.0 (b2), and the run-on;
  - the dip itself, per stance: the leg depth against time (descent, low, return), where its low falls against the turn, and
    the hips' height as a share of straight-legged standing, set against the clip's;
  - the lean: the body's bank and the rail during the steer and from the release to +0.5 s;
  - the speed: vS at REL + 0.5 and + 1.5.
- **Rule 9 against braced:**
  1. at most 9 balance falls on the 36 Big Compress turns;
  2. the paired H by tS 2.5, median ≥ 0;
  3. no ride that lasts with braced falls;
  4. no report group worse.

## Controls

- **The switch off:**
  - the quick report 26 of 26 and the full report 227 of 227, identical to the braced baseline (`claude/braced-baseline` `d5331fba`);
  - the Canyon byte check at the reference (`a367d938f15fa934`, `9e5831f80e38abd9`);
  - `tsc -b` clean, and the touched suites by path, the gain lock among them.
- **D1** reproduces 3.8d's `turnDip` rows where the bases agree, or you explain why it cannot.
- **The dip's trigger** fires only from the stick's onset, never on a straight ride, and never in Snap.

## Logistics

- **Worktree:** `.claude/worktrees/turn-dip`, with `node_modules` symlinked to the main checkout's.
- **Registration:** write `REGISTRATION.md` and push it before any Canyon row.
- **Processes:** 3.8m runs beside you on the same machine. Run at most 4 game processes of your own, and start none while 7 or
  more node processes with `--max-old-space-size` run machine-wide. Vicente may be playing, and his game is the 8th.
- **Git:**
  - Stage only your own paths; never `git add -A`.
  - Push with `git push origin "HEAD:refs/heads/claude/turn-dip"` and check it with `git ls-remote`.
  - No pull request, no merge.
  - Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Living docs:** the README (`docs/research/stability/turn-dip/README.md`) carries a "For Vicente" section in plain, short
  sentences, and the edits How the Surfer Moves needs.
- **Regressions:** every regression line of any full report is explained before the hand-back.

## Hand-back (at most 40 lines)

- The branch and the head.
- The registration's time.
- Each arm's falls, turn, run-on, dip timeline, lean and speed against braced.
- Rule 9 per arm.
- The controls.
- The regressions explained.
- What is not done.
