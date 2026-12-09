# 3.9b brief: the stance further forward on the board — judged on the turn, the balance and the speed

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 23:30 UTC. Written under rule 8, and his "do you have all work
for the night or you need my feedback? I dont want wave work" (relayed, about 22:10 UTC). The orchestration session told him tonight
includes this follow-up.*

*Builder: Opus at high effort, because this is an implementation with open causes.*

*Branch `claude/stance-forward`, from `claude/rider-place` `472bfeeb`. That branch carries 3.8x's lab, 3.8y's place probe and reader,
3.8v's bench tools, and `?entryPace` and `?reverseDip`.*

## Why

- **His verdict on today's rides** (relayed, about 21:00 UTC, verbatim in the pickup `f682b4dd` on `claude/ride-everything`):
  - "the turns are faster and no degradation of balance", "the turn is not faster enough";
  - "the surfer positioning is still not realistic";
  - "the surfer seems a bit slow and loses speed to fast".
- **3.8y** (`claude/rider-place`, my review §13): in every turn and every fall, the game's surfer stands about 0.21–0.25 m behind the
  board's middle, over his feet's middle.
  - `riderPosture.stanceFeet` puts the rear foot at −L/2 + 0.30 and the front foot 0.63 m ahead of it, so their middle is −0.274 m.
  - The trim is 0 on every bench ride, and it reaches only about 6 cm.
- **3.8x and 3.8y's lab:** a deep rail holds a real cutback's pull only with the rider's place in a band that moves forward with speed:
  about −0.20 to 0.00 m at 5–6 m/s, −0.15 to +0.05 m at 7 m/s, and around 0 to +0.05 m at 8–10 m/s. Behind it, the pull sags about
  0.5 s after a deep rail is set.
  - At 20° of rail, moving forward from −0.30 to −0.15 to 0.00 raises G from 0.82–0.86 to 0.90–0.97.
  - The board trims nose-up, 12–19° at 5–6 m/s with the lab rider at −0.30. 3.8l put the hull law at the top of the real band.
- **3.8z** (`claude/carve-forward`):
  - Moving the weight forward only while he steers lagged by about 1 s. It reached its place after the release, and the board then held
    its rail and fell.
  - On his way it kept 1.2 m/s more speed and turned 6.4° further.
  - [I] A stance placed forward from the start has no lag.
- **Never tried:** the stance's place has not changed since the rider was first coupled to the board (`de94c00e`). The September
  angulation study (`docs/research/angulation-study.md`) moved it aft only (0.1 and 0.2 m).
- **3.9a** (`claude/speed-read`, finishing beside you) measures the speed's sources and the lab's straight-running worth of the rider's
  place. Read its README when it lands; do not repeat its lab.

## The question

Does moving the whole stance forward along the board do these things?
- Put his weight where a carve holds.
- Turn further, without more falls.
- Keep more speed, through the water and on the screen, with the board trimming flatter.
- Leave the stand-up, the straight ride and the reverse turn no worse.

## Scope: one switch, `?stanceFwd=5|10|15`

- **What it does:** the feet, and with them the stance point and the pressure target, sit 5, 10 or 15 cm further forward. The front
  foot stays on the deck.
- **Defaults:** off by default, pinned off online, and carried by `stability-ride`.
- **Coverage:** every place the code reads `stanceFeet` (`AttachedRider.ts:3448`, `riderPosture.ts:94` and `:186`, and the tests that
  use it) moves together, and nothing else changes.
- **Rule 2:** this is a geometric change. No actuator limit is widened. State it as such.
- **Defaults are his:** the stance's place is a default only he can change.

## Benches and lines

### Arms

All on his address with the braced legs:
- the base;
- `stanceFwd=5`, `10` and `15`;
- `stanceFwd=10` with `&deckHollow=dry`.
- Add `&reverseDip=sink-pace-compress` on the dry arm only on the reversal bench.

### Benches

- b1 and b2 (Canyon Big seeds 1–3), including the straight rides.
- m8, his way, steered and unsteered.
- The reversal bench, Compress.
- Held-out Big seeds 4–5 for any arm that meets rule 9's lines 1–3 on b1.
- The full report for each such arm.

### Rule 9, against braced

1. At most 9 balance falls on the 36 Big Compress turns.
2. Compress H by tS 2.5 ≥ 0, paired, with the run-on counted.
3. No lasting ride lost.
4. No report group worse.

### The speed, as he sees it and as the water does

Read both the HUD's ground speed and the speed through the water:
- at the stand;
- at tS 1, 2, 3, 4 and 5;
- the loss over the 3 s after a turn;
- on the straight rides, the speed held.

### Also report

- **Rule 5, his call:** on m8, falls 0.25 s or more sooner, with the speed at each.
- **The lean he asked for:** the Compress body's bank at +0.5 and +1.0 s and at the steer's peak.
- **The board's pitch,** straight and in the turn.
- **His place,** by 3.8y's reader: is it now in the band?
- **The stand-up:** time to stand, and falls before tS 0.
- **The reverse turn** on the dry arm, against 3.8t's.

### Controls

- The quick report with the switch off equals the braced baseline.
- Each arm equals its base where the stance plays no part. Name where it first differs.
- `tsc -b`, the touched suites, and the Canyon byte check.

## Rules

- **Registration.** Write REGISTRATION.md, and push it before any Canyon row.
- **Processes:**
  - at most 5 game processes, and the machine-wide count at or below 8, because 3.9a may rerun;
  - check before each launch;
  - if he plays, I pause yours;
  - do not start or stop any dev server.
- **zsh:** pass each environment setting as its own word.
- **Scratch:** `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39b/`.
  Read other rounds' folders only. Reuse earlier rows only where a control proves them equal.
- **Times:** run `date -u` before writing any time, and never write a time ahead of the clock.
- **Git:**
  - End every commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/stance-forward"`, and check it with `git ls-remote`.
  - Stage only your own paths. Never use `git add -A`, and never commit `node_modules`.
- **Hooks and guards.** If any tool call is refused by a hook or guard, do not work around it. Stop and tell me.

## Hand-back

Write a README that marks every claim [M] measured or [I] inferred. Include:
- "For Vicente", in plain short sentences, with km/h for speed;
- the edits How the Surfer Moves needs;
- what is his to decide.

When an arm meets lines 1–3 on b1, send me one line (SendMessage to "main"), so that it can join his morning ride list. Then carry on.
