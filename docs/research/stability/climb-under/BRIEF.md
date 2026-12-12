# 3.9k part 7: board under, then climb (the climb fix he chose)

The work order for the round's builder, from the surfer track's coordinator (Claude, Opus 5.5), 2026-12-11.

## 0. Model, effort and why

**Opus at high.**
- CLAUDE.md dispatches physics builders on `opus`, and asks for high on an implementation with open causes.
- **Why high:**
  - The cause is read: part 5 found the board rolls over when the rider climbs on from beside it.
  - The fix is chosen. Its details are open: the hands' target, the gate, the wait and the Canyon's timing.
- **Why Opus:** Vicente accepted Opus for this fix (relayed at about 17:35 UTC). Fable is kept for round 3.9r.

**Budget:** run nothing twice. If you delegate reading to a subagent, use `model: "sonnet"`.

## 1. The owner's words and standing decisions

- **His choice,** at about 17:35 UTC on 2026-12-11, to "How should the rider climb back on?": **"Board under, then climb"**.
  - He saw part 5's picture of the climbs that rolled over: 14 of 54 from beside the board, 2 of 26 from over the deck.
  - The option as put to him: the hands pull the board under the chest before the climb, judged on 30 or more climbs per water, because one case flips with 0.07 s of timing.
- **His order:** the duck dive measurement (part 6), then this fix. Part 6's phase 2 waits until this round ends.
- **His main objective:** stability and agility. Never trade one silently. If the fix keeps him on but makes him lie down later, say so plainly.
- **Rule 16:** every test on the Canyon. Flat water is the contrast and the control.
- **Not yours to change. Each is his call:**
  - the plate law for falls, holds and climbs (duck-two-body open item 5);
  - the climb's scripted path itself, or a two-body climb (part 5's options 2 and 3);
  - the swimmer's water law (his fix 4);
  - the duck dive (part 6 owns it).

## 2. The question

After a fall, the rider grabs the board and climbs back on from where his body is.
- From beside the board, the climb rolls the board over in a fair share of climbs, and he comes off again.
- Make the hands bring the board under his chest first, so the climb starts from over the deck.
- Judge it on enough climbs to read a share, not a case.

## 3. What is known (verify; do not trust)

Part 5: `claude/climb-hold` 5ab6d687, this branch's base. Read its `README.md` in full, its `REGISTRATION.md` and its `out/`. My review is in the consult log on `claude/the-record` (2fcf58de).

1. **The re-fall is a roll-over.**
   - Through the scripted 1.2 s climb (`CLIMB_TIME`, `AttachedRider.ts:2295`) the pair is one rigid body. The hands' couple ends at the join (`RideSession.climbOn`, `RideSession.ts:747–769`).
   - Only the prone balance levels the board: a 0.10 m shift, full at 14° of roll (`AttachedRider.ts:7952`, `:286`, `:308–309`).
   - Past about 28° (inferred) his weight is on the low side. No climb that peaked past 42° stayed up, and every roll-over passed 110°.
   - The release that follows is right for that body: the lying grip (`:7712`), then the posture test (`:7395`) as `lost board`.
2. **Where the climb starts decides it.**
   - Over the 80 distinct climbs: from beside the deck 54, of which 14 went over; from over the deck (inside the rails) 26, of which 2 went over.
   - The largest lift moment is 9–21 N·m in the climbs that started above the deck, and 32–97 N·m from beside (`out/lift.txt`).
3. **Today's hold and gate** (`BoardRecovery.ts` at d1a8471f; this branch's `src` is the same):
   - The hands turn the board through a servo couple capped at 40 N·m (`align` :186, `turn` :210).
   - The chest is held 0.35 m from the board's nearest point (`HOLD_GAP` :53, `hold` :278), pulled in only from further out.
   - The climb starts at the first step the gate passes (:146): the deck up within about 32° (`CLIMB_UP` :42), the board under 1.5 rad/s, the chest in reach (`inReach` :110, within 1 m).
   - The duck dive's hand-back already asks for more: the chest above the deck and within the rails, the deck within 0.45 m of the surface (`RideSession.backOver` :698).
4. **Why it shows with the reel:** the reel brings the board to his hand 0.3–1.0 s after a standing fall, still tumbling. Then he climbs from beside it as soon as the gate passes. This rests on two flat cases (part 5 §3.6).
5. **Known limits of this option** (part 5 §5):
   - **A stricter gate alone waits too long.** The 2026-10-29 gate (the deck within 18° of level, turning under 1 rad/s, the hands and chest at their places) took 2–16 s from the grab to lying on, and sometimes it never came (`docs/research/swim-back-2026-10-29/README.md`). So the hands must do the bringing, with their reaction on him.
   - **It does not answer the two roll-overs that started over the deck** (K seed 2 wave 11 under `world` and `water`).
   - **The time to the first lie has to be benched.**
6. **A real swimmer can do this.** The board weighs about 2.5 kg and he weighs 73 kg, so the hands can bring the board under the chest (part 5 §5). How the hands do it is yours to design and justify.

## 4. Prior attempts: read these first

- Part 5's README, §3–§5 (the climbs, the ledger, the lift, the holds, and the level gate `?climbLevel` that failed the Canyon).
- `docs/research/swim-back-2026-10-29/README.md`:
  - the climb from where the body is: across low first, because rising first capsized the board;
  - the stricter gate that waited 2–16 s.
- `docs/research/duck-two-body-2026-10-31/README.md`, "Open (the owner's calls)":
  - item 3, the hand-back's stop: the drawn climb's 3.4 m/s spike at a joint;
  - item 5, the plate law, which is not yours.
- `docs/research/new-rider/ocean-states/INVENTORY.md` on `claude/the-record`, states 5 and 6.

## 5. Scope

### Phase 1: the climb bench, today (registered; no `src` change)

- **Falls:** at least 30 falls from a ride per water, followed to the lie that holds, or to 20 s.
  - The waters: flat water (`PlaneWater`), and the Canyon, Big, `&barBreak=vb`, on T and K.
  - **The address:** `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`. K adds `&flowW=kinematic`.
  - Use more seeds or waves than part 5's six seas. On flat water, vary the fall: the tilt sweep, the scripts, `swim`/`reel`/`both`.
- **Rows:** keep part 5's climb rows and readers. For every climb record:
  - where the chest is at the join, across and along the board;
  - the deck's tilt toward him;
  - the largest roll;
  - whether it went over;
  - the first lie and the lie that holds;
  - any re-fall within 2 s of lying.
- **What phase 1 gives:** today's share of climbs that go over, per water, from beside the deck and from over it. That is the baseline the switch is judged against.

### Phase 2: the switch

- **The switch:** an off-by-default `src` option on the rider-switch pattern (through `surfZoneConfigFor` and `RIDER_KEYS`, like `?hipLead` or `?frontPump`). My suggested name is `?climbUnder=on`; name it in a dated registration amendment. Every default path stays byte-unchanged.
- **What it does:** with the board in hand, the hands bring it under the chest (the chest over the deck, within the rails) before the climb begins. Then today's climb runs from there.
  - **Through the existing hands:** the servo couple and the hold, capped as today, with every force's reaction on the body. No new force without a reaction, no teleport, no rule that holds him on.
  - **Register the gate and any wait:** what counts as "under", and what happens if the hands cannot bring the board under in a registered time.
  - **Any fallback to today's climb** must be counted in every line, with how often it fires.
- **Stop and hand back the options, each with its cost,** if the fix needs any of these. They are his calls:
  - the plate law;
  - a new climb path;
  - a two-body climb;
  - a change to the prone balance's design;
  - a force beyond the hands' caps.

## 6. Lines (the registration may tighten these, never loosen them)

All lines compare the switch on against the switch off on the same falls.

- **L1, roll-overs:**
  - per water, the share of climbs that go over is at most a third of the switch-off's;
  - none of part 5's five traced re-fall cases comes off within 2 s of lying.
- **L2, time:**
  - per water, the median time from the fall to the lie that holds is no later than the switch-off's;
  - per water, the median first lie is no more than 0.5 s later;
  - no fall's lie that holds comes more than 1.0 s later.
- **L3, nothing new fails:**
  - every fall that lies on with the switch off also lies on with it on, within 20 s;
  - no rescue, no snapped leash, no lost board, and no breath run out.
- **L4, the hands stay physical:**
  - the couple and the hold stay within today's caps;
  - every force on the board has its reaction on the body. Report the largest of each.

**Controls:**
- **C-off:** with the switch off, every row equals part 5's runs wherever a fall is shared, byte for byte.
- **C-on:** with the switch on, the lie, cruise, sprint and duck-dive rows (part 4's C1 and D2 flat) are unchanged. The duck dive's hand-back is its own path; if you touch it, report it.
- **C-catch:** if the change touches the prone body or its contact, rerun the catch rows (part 4's C3/C3b) and report any change.

**The stability report** (CLAUDE.md):
- Run `npm run report:stability` quick after the `src` change, and full before the hand-back.
- With the switch off, it must equal the baseline exactly.
- With it on, report and explain every regression.

## 7. Process and git

**The worktree:** `<scratch>/wt/climb-under`, made by the coordinator: branch `claude/climb-under` from `claude/climb-hold` 5ab6d687.
- `node_modules` is a symlink to the main checkout's, and it is never staged.
- Never write inside `.claude/worktrees/`.
- Never touch the main checkout's branch, and never switch or reset it.
- Runs and bundles go under `<scratch>/39k7/`. Part 5's `tools/` are templates.

**Game processes:** at most 3 at a time. Round 3.9r runs beside you with 2, and the machine total stays at most 8.
- Your queue reads `<scratch>/39k7/caps` ("MINE LIMIT") before each start.
- It starts nothing while `<scratch>/39k7/HOLD` exists. A running job finishes.
- I may also send HOLD and RESUME by message. Obey them at once.
- Start no server, and do not use the browser pane.

**Registration:**
- Commit `docs/research/stability/climb-under/REGISTRATION.md` before any registered run. It holds the predictions with probabilities, the falls, the measures, the lines and the controls.
- Smoke runs before it are allowed, and must be disclosed.
- Amendments are dated, and committed before the rows they govern.

**Docs:**
- The README, the tools and `out/` go in `docs/research/stability/climb-under/`.
- Committed text has no local paths (write `<scratch>`).

**Tests:** `npx vitest run src/`. Leave out `src/wave/SurfZoneSimulation.test.ts` unless the solver changes, because it takes 1–2 h.

**Git:**
- Never `git add -A`, never commit `node_modules`, never a bare `git stash`. Stage only your paths.
- Push with `git push origin "HEAD:refs/heads/claude/climb-under"`, and verify with `git ls-remote`.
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
2. **Phase 1:** today's share of roll-overs per water, from beside the deck and from over it, and the times to the first lie and to the lie that holds.
3. **Phase 2:**
   - either the switch: its name, the lines changed and the physical reason, L1–L4 per water, the controls, and the quick and full stability tables;
   - or the options, each with its cost.
4. **The registration's timing:** each commit's time against the first run of the batch it governs.
5. **The edits** needed in `INVENTORY.md` on `claude/the-record` (state 6, §2's row 6 and §4's row 6), as a list. How the Surfer Moves is concerned only if a function it names changes.
6. **For Vicente:**
   - a picture (PNG): the share of climbs that roll over per water, today against the switch, and the board's roll through one re-fall case, both ways;
   - four or five plain lines.

Put the branch head and the one-line outcome first.
