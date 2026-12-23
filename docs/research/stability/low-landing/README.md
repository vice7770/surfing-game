# `?standRise=low`: the surfer who holds Crouch lands low and stays low

*The builder (Claude Opus 5.6), 2026-12-23, for the orchestration's order 11 (`BRIEF.md`). The lines were written down before any switched-on ride was read (`REGISTRATION.md`, `6812b790e`; what was added later is dated there, each time before its rides were read). The switch is `70d66c2d5`, its law as it stands now `3af582123`. Off by default. Nothing is merged and nothing is served.*

## The answer in five lines

1. **It is for one thing: L2 already held as the surfer stands up, and a turn begun within about half a second.** There it works: with the stick from 0.2 s after the stand 20 of 30 lose their balance today and 5 with `low`; from 0.3 s, 13 and 4.
2. **Nothing changes in the stability report's own turns:** no regression and no gain. Its surfers press L2 0.2 s after the stand, and `low` gives them next to nothing at any delay of the stick.
3. **It costs turn where it saves rides:** 2° to 4° less in the first 1.5 s of a turn begun at once with L2 held.
4. **The owner's pump over L2: 164 of 360 are down by 5 s today, 128 with `low`. The registered line is missed by one ride in two of twelve rows,** both with the stick at 0.2 s and R2 pressed at once. The orchestration has seen that and keeps the law as it is.
5. **Two more lines are missed by the letter:** one ride on the test wave, which is the same fall counted sooner (M2), and the push's swing with the report's hands, by 0.007 of the weight (M5). The whole suite has not run yet.

## When it helps, and when it doesn't

**It is for one thing: L2 already held as the surfer stands up.** Three Big seas, 15 waves, both sides, one second of full stick, counted by the stability report's own rule to 5 s; today -> `low`. In every row 4 more of the 30 fall to the wave itself, in both.

| Stick from | L2 held at the stand: balance falls | Lost / saved | L2 pressed at the stand by a key (0.2 s): balance falls | Lost / saved | L2 from 0.2 s: balance falls | Lost / saved |
| --- | --- | --- | --- | --- | --- | --- |
| 0.2 s | **20 -> 5** | 1 / 16 | **18 -> 4** | 0 / 14 | 5 -> 4 | 0 / 1 |
| 0.3 s | **13 -> 4** | 1 / 10 | 9 -> 4 | 0 / 5 | 4 -> 3 | 0 / 1 |
| 0.5 s | 7 -> 3 | 0 / 4 | 5 -> 3 | 0 / 2 | 3 -> 3 | 0 / 0 |
| 0.7 s | 6 -> 5 | 1 / 2 | 6 -> 4 | 0 / 2 | 5 -> 4 | 0 / 1 |
| 1.0 s | 5 -> 5 | 0 / 0 | 5 -> 5 | 0 / 0 | 5 -> 5 | 0 / 0 |

- **How late may a turn start and still gain?** With L2 by the stand, up to about 0.5 s after it. At 1.0 s nothing is left.
- **L2 0.2 s after the stand gains next to nothing.** The three saved rides are one surfer on one wave (sea 3, wave 3, to the right).
- **By wave:** the 16 saved with the stick at 0.2 s are on 8 of the 15 waves, the 10 at 0.3 s on 6. All three lost rides are on one wave, sea 3 wave 3.
- **Can a player do it?** Yes. The game lets L2 through on the first standing step, and a trigger held through the pop-up is at its full travel then. How often the owner holds it like that I don't know.
- **Why it helps, measured in the two rides I opened:** with L2 held at the stand, today's rise takes the body up while the legs fold under it. The push under the feet goes to 0.42 of the weight 0.7 s after the stand (sea 1 wave 6 left, sea 2 wave 15 right), and in the first of them to 0.13 at 0.8 s and nothing at 0.9 s, just when the lean
  is on its way. With `low` it stays between 0.84 and 1.12 from 0.2 to 1.2 s.

**A correction to section 6 of the registration.** Before these rides the orchestration and I read the report's zero as "the stick comes too late, at 1.0 s both rises are at one height". That was half right. The delay does take the gain away, but only for a surfer who has L2 by the stand. The report's surfers press it 0.2 s later, when the
body has already gone up part of the way. `low` starts from the height and the speed it has then, and there is next to no gain for the delay to take.

## The lines

| | Line | Result | Numbers |
| --- | --- | --- | --- |
| M1 | `standRise=gentle` on this branch is today's game | **Met** | Ten rides of the quick report, every field of every row: 10 of 10 equal, 3,098 rows. On the three Big seas 30 more of 30, 10,718 rows |
| M2 | The report's rides: no group with more balance falls, no lasting ride falls; without Crouch the same | **Missed by one ride, which is the same fall counted sooner** | `low` alone, below. Big: 5 -> 5 balance falls, none lost, none saved (45 rides). Standing test wave: equal in every field, because the surfer is put there already risen. Test wave, lying: 2 -> 3, one lasting ride lost. Without Crouch: 92 of 92 rides equal in every field, and 15 of 15 on a sea with the switch in the address |
| M2, with `slowBoard=square` | The same | **Met on the Big seas** | 30 turns, 5 -> 5 balance falls, none lost, none saved |
| M3 | Every regression by the rule has a cause, or is said to have none found | **Met** | 19 rides, all opened: one in the report's rides, four in the early turns, 14 in the pump's twelve rows. In four of them nothing was found beyond the feet at their limit. Each is below |
| M4 | The report's turns: no median under −0.5° | **Met** | Way +0.1°, 0.0°, +0.1° and nose +0.1°, 0.0°, +0.1° after 1.0, 1.5, 2.0 s (28, 24, 23 pairs); left and right alike within 0.1° |
| M5 | The swing of the push, 0.3 to 1.5 s after the stand, smaller in the middle ride | **Missed by a hair with the report's hands; met with L2 at the stand** | L2 from 0.2 s: 0.386 -> 0.393 of the weight in the middle ride, though smaller in 31 of 45. L2 held at the stand, stick from 1.0 s: 1.04 -> 0.30, smaller in 30 of 30 |
| M6 | (a) The pump | **Missed by one ride in two of twelve rows** | Down by 5 s, all rows: 164 -> 128 of 360 (stick from 1.0 s 80 -> 79, from 0.2 s 84 -> 49). Two rows go up by 2 of 30, 7 -> 9 and 6 -> 8, and the line allows 1. Tables below |
| | (b) The press of the back foot, (c) the front pump | **Met, with L2 from 0.2 s only** | Down by 5 s: back foot 9 -> 9 of 30, front pump at 0.3 s 9 -> 9 and at 0.7 s 10 -> 10 of 30. None lost, none saved, no regression by the rule. Way and nose within 0.2° of today's. With L2 held at the stand, where `low` does most, neither was ridden |
| | The legs' range | **Met over all kinds of hands** | To 1.5 s after the stand. The pump: the leg from its joints' middle −0.314 to +0.024 m (today −0.541 to +0.024), the body over the feet 0.494 to 0.665 m (today 0.308 to 0.855). The two presses: −0.229 to +0.024 m (today −0.231), 0.565 to 0.664 m (today to 0.665). Taken row by row, a leg folds up to 3 mm further than today's in the same row |
| M7 | `tsc`, the touched suites, the whole suite | Met but for the whole suite, which is **open** | `tsc` clean; the seven touched suites and `field-fusion-report`, 304 of 304 pass. The whole suite has not run: it waits for the orchestration's word |

**Which law these are from.** All but M6 was ridden with the law's first form. The one that stands differs only with R2 (or Snap, or a pump) on top. Without them the two are the same: 60 of 60 rides of twelve kinds of hands equal in every field, 17,098 rows. The pump's `off` side was ridden once, with the first law, and stands beside both: the surfers here only read the water, so a pair may come from two runs of one sea.

### M2: the report's own turns

**No regression and no gain on the Big seas.** The report puts the stick out 1.0 s after the stand and L2 0.2 s after it. 45 rides on 15 waves (30 turning, 15 straight on): 5 -> 5 balance falls, 6 -> 6 to the wave, 34 -> 34 last 5 s, 13 -> 13 are still up after 8 s. No fall moves by more than 0.15 s.

**Medium** (one sea, three caught waves, added on the way because the report rides no Crouch there): 9 rides as in the report 3 -> 3 falls, 6 with the stick from 0.2 s 2 -> 2. No loss, no gain. The orchestration's four turns that ended 0.02 to 0.05 s sooner don't come back here: two of six change, both later, by 0.02 and 0.13 s.

**With `slowBoard=square` in both arms:** seas 1 and 3 with that switch's last law (`eb309fe99`), sea 2 with the one before it (`13385cd78`). Sea 1 was ridden with both: the same 20 surfers fall and last, none more than 0.15 s apart, so sea 2 stands. The turn is within 0.1° in the middle.

### The turn: a cost where it saves rides

`low` less today, the middle of the pairs in which both still stand, 1.5 s after the stick:

| Stick from | L2 held at the stand: way, nose | L2 by a key at the stand: way, nose | L2 from 0.2 s: way, nose |
| --- | --- | --- | --- |
| 0.2 s | −2.1°, −3.2° (11 pairs) | −1.8°, −3.6° (14) | −0.2°, −0.4° (27) |
| 0.3 s | −1.4°, −3.6° (18) | −1.6°, −2.1° (23) | −0.2°, −0.1° (28) |
| 0.5 s | −0.6°, −1.2° (23) | −0.2°, −0.6° (26) | −0.6°, −0.7° (27) |
| 0.7 s | −0.1°, −0.1° (24) | −0.1°, +0.1° (24) | −0.5°, −0.6° (25) |
| 1.0 s | 0.0°, 0.0° (24) | 0.0°, 0.0° (24) | 0.0°, 0.0° (24) |

**So a surfer who turns at once with L2 held turns 2° to 4° less in the first 1.5 s, and stays up.** The pairs are few there because most of today's surfers are down by then. 3 s after the stick 0.5° to 1.6° of it is left.

### M3: every ride that got worse without R2, and why

| Ride | What | Why |
| --- | --- | --- |
| Test wave, lying, Crouch, straight on | Lasted (it fell at 5.38 s), now falls at 4.88 s | **The same fall, counted sooner (measured).** Both boards have lost the wave and stand on their tails: at 4.85 s 0.64 and 0.66 m/s through the water, the nose 72° up, the surfer 39° over, no grip left. Until then the two rides are within 0.6° and 0.02 m/s. The fall test sees it at 4.88 s in one, and in the other only half a second later, with the surfer lying at 70° |
| Sea 3, wave 3, right; L2 at the stand, stick 0.2 s | Lasted, falls at 1.38 s | **The feet at the edge of their reach (measured).** At 10.6 m/s they are 0.13 m out from 1.2 s on, the push is 0.83 of the weight where today's is 1.78, and the board turns back under the surfer. That today's surfer presses harder just then I read as chance: it is the wave on which `low` saves the same side in three other rows |
| The same wave, left; stick 0.3 s | Lasted, falls at 1.40 s | **The same as the ride above (measured).** From 1.0 s on the surfer leans less (27° against today's 31° to 38°), the push goes from 1.32 to 0.69 of the weight while today's rises to 1.72, the board turns back and the feet reach 0.13 m |
| The same wave, right; stick 0.7 s | Lasted, falls at 1.40 s | None found beyond the feet at their limit from 1.2 s on, in both. The two rides are within 0.8° and 0.15 m/s until then; after it today's board goes on turning under the surfer (57° a second at 1.3 s) and this one doesn't (18°) |
| The same wave, right; stick 1.0 s | Falls in both, at 2.15 and 2.18 s; the lowest bar 0.127 -> 0.018 | The same fall. The lowest bar is only its last value before it |

These are 450 pairs. By the rule turned round, 116 of them are better.

## The pump, and why the law was changed for it

L2 held from the stand, R2 pulsed on top of it. Three Big seas, 30 rides a row, down by 5 s after the stand from any cause. "First law" is `70d66c2d5`, "now" is the law that stands, `3af582123`.

| R2 pressed | Stick 1.0 s: today | First law | **Now** | Stick 0.2 s: today | First law | **Now** |
| --- | --- | --- | --- | --- | --- | --- |
| at 0.2 s, at once | 15 | 16 | **15** | 7 | 7 | **9, over the line** |
| at 0.2 s, over 0.2 s | 12 | 15 | **12** | 6 | 6 | **6** |
| at 0.3 s, at once | 15 | 16 | **15** | 6 | 7 | **8, over the line** |
| at 0.3 s, over 0.2 s | 14 | 15 | **14** | 20 | 6 | **10** |
| at 0.6 s, at once | 12 | 18 | **12** | 25 | 9 | **8** |
| at 0.6 s, over 0.2 s | 12 | 19 | **11** | 20 | 11 | **8** |
| all, of 180 | 80 | 99 | **79** | 84 | 46 | **49** |

- **Lost and saved against today:** 1 and 2 with the stick at 1.0 s, 5 and 40 with the stick at 0.2 s.
- **The turn,** way and nose 1.5 s after the stick, in the middle: −0.2° and −0.1° with the stick at 1.0 s (118 pairs), +0.9° and +1.3° at 0.2 s (126).
- **The first law's fault, measured:** the path went down with R2 and had 6 to 8 cm to go as the rise ended. The rise's last quarter then dropped the body into the start of the turn: 19 of 180 lost, none saved.
- **What the law that stands does:** the path knows Crouch only, and what R2 folds beyond it goes through the leg's own spring. So R2 takes weight off the feet for a moment. Today the rise lifts the body while the legs fold, and the two cancel; with the low path nothing cancels it.
- **The orchestration finds the same in the middle ride** of its own rows (Codex's swell, five seas, 70 turns, R2 and stick at 0.2 s): the push at 0.4 and 0.5 s is 1.10 and 1.17 of the weight today, 0.53 and 0.79 with this law. There R2 at 0.2 s saves none and loses 4, R2 at 0.3 s saves 2 and loses 3.

### Every pump ride that got worse, and why

The first three rows of this table are the five lost rides with the early stick. The two rows over the line hold four of them.

| Ride | What | Why |
| --- | --- | --- |
| R2 at once at 0.2 s: sea 2 wave 10 right, sea 3 wave 3 left. R2 at once at 0.3 s: sea 2 wave 10 right | Lasted, fall at 1.17, 1.42 and 1.22 s | **Measured:** R2's fold takes the push down to 0.60, 0.38 and 0.48 of the weight at 0.4 to 0.5 s, where today's is 1.15, 0.92 and 1.04. From 0.9 to 1.2 s on the feet are at their limit, 0.13 m, until the fall. **Inferred:** that the one brings on the other. The first law had less of a drop, and all three stay up with it |
| R2 at once at 0.3 s: sea 3 wave 12 left | Lasted, falls at 1.70 s | Falls with the first law at the same moment. Today's surfer is close to it too: their bar is at 0.15 at 1.4 s |
| R2 at 0.3 s over 0.2 s: sea 2 wave 10 left | Lasted, falls at 1.43 s | None found beyond the feet at their limit from 1.1 s on. Today's push drops as low (0.43 at 0.6 s), and today's surfer stays up |
| Stick 1.0 s, R2 at 0.2 s over 0.2 s: sea 1 wave 9 left | Lasted, falls at 2.23 s | None found beyond the feet at their limit from 2.1 s on, where today's surfer has them too. The two are within 0.5° until 2.1 s. It is a wave on which three of today's four early pumps fall at the same moment (2.12 to 2.22 s) |
| Stick 1.0 s, R2 at once at 0.2 and at 0.3 s: sea 2 wave 16 left | Falls 4.22 -> 3.82 s and 4.18 -> 3.83 s | **The same fall, counted sooner (measured in both).** Both boards have lost the wave: 1.5 and 1.4 m/s at 3.8 s, the surfers 49° and 53° over with a third and a quarter of their weight on the feet. At 4.0 s today's lies at 70° with none, and is counted 0.2 s later |
| Stick 1.0 s, R2 at 0.6 s over 0.2 s: sea 3 wave 3 left | Falls 4.67 -> 2.28 s | None found beyond the feet at their limit, which both reach at 2.0 s. The two are within 0.2° until 2.1 s. At 2.2 s they are 41° and 42° over; today's goes on to 52° and comes back from there |
| Three on sea 3 in which only the bar is lower: wave 3 right (stick 1.0 s, R2 at 0.2 s over 0.2 s), wave 12 right (stick 1.0 s, R2 at once at 0.6 s), wave 3 right (stick 0.2 s, R2 at once at 0.6 s) | They fall in both, at 2.02 and 2.05 s, 1.75 and 1.82 s, 1.15 and 1.37 s | The same fall, a moment later. The lowest bar is only its last value before it |
| Two on sea 3 in which only the bar is lower: wave 3 left and wave 12 left, stick 0.2 s, R2 at 0.2 s over 0.2 s | They last in both; the lowest bar 0.242 -> 0.136 and 0.142 -> 0.022 | **Measured:** as the stick is let go the surfer leans 2° to 3° further than today's, comes up through upright faster, and the bar dips for a tenth of a second at 1.4 to 1.5 s. At 1.6 s it is level with today's or within 0.07 of it |

By the rule turned round, 63 of the 360 pairs are better.

### The front pump's dip still reaches the body

On flat water, Crouch held from the stand, one front pump at 0.3 s dips the body by 2.7 cm (today 3.0) and at 0.7 s by 3.0 cm (today 3.0). With Crouch from 0.2 s it is 1.5 cm at 0.3 s (today 2.9) and 3.0 cm at 0.7 s (today 3.0).

## The rule for R2, and why it isn't the brief's

The brief shared the path out by `riseDeep`: all of it while the stance held is Crouch or less, none of it in Compress. Built like that it fails the brief's own test, "no jump in height or speed". By the time R2 joins, the pose of the low path is up to 10 cm above `gentle`'s, and `riseDeep` goes from the one to the other in 0.1 s. The feet lose
nearly all their weight.

**The rule that stands** (both corrections are in `BRIEF.md`; the reason for the second is in `REGISTRATION.md`, section 8):
- The path begins only while L2 is held and Crouch is the deepest stance held. Once begun it lasts to the end of the rise.
- It knows Crouch only. R2, Snap or a pump on top goes through the leg's own spring.
- With both let go it goes on to the riding stance. Compress without L2 never starts it.
- R2 first, then let go with L2 still held: the path begins at that moment, from the height and the speed the body has then, less what the legs are folded beyond Crouch.

Flat water, 10 m/s, the push under the feet from 0.2 s after the stand on, least to greatest, in body weights:

| Pressed | `gentle` | The brief's share | The first law | **The law that stands** |
| --- | --- | --- | --- | --- |
| L2 from the stand, R2 at 0.2 s | 0.72 to 1.48 | **0.08** to 1.65 | 0.86 to 1.15 | 0.64 to 1.23 |
| L2 from the stand, R2 at 0.3 s | 0.75 to 1.40 | **0.05** to 1.28 | 0.91 to 1.15 | 0.77 to 1.17 |
| L2 from the stand, R2 at 0.6 s | 0.39 to 1.48 | 0.84 to 1.20 | 0.84 to 1.20 | 0.67 to 1.18 |
| R2 alone at 0.1 s, over 0.2 s | 0.68 to 1.27 | **0.46** to 1.21 | `gentle` to the last bit | `gentle` to the last bit |

The last row is why it has to be L2 that starts it: a real press takes a key's 0.2 s or a trigger's travel, and on its way passes through "Crouch or less". The ride scripts press at once and never show it.

## The orchestration's own check

The orchestration rode turns that begin 0.2 s after the stand on its bench's law and on the switch's first law, side by side on the same surfers (Big sea 10, Medium sea 1, surfers that don't push the water): **in Crouch 26 of 26 rides are equal in every field of every row (924 rows). In Compress 13 of 13 rides with the switch equal today's (529 rows).**

## What is drawn

**It needs nothing, as far as numbers show; I have not looked at pictures.** The drawn body follows the physics' own points, so it stays lower with it. On the test skeleton on flat water, Crouch held from the stand: the drawn hips are 0.58, 0.62, 0.64, 0.63 m over the deck at 0.2, 0.4, 0.6, 0.8 s (today 0.56, 0.54, 0.61, 0.64), so they rise
evenly instead of dipping first. The knees are never sharper than today (67° both), and the fastest joint goes 4.5 m/s (today 4.4).

## What isn't settled

- **R2 pressed at once in the first 0.3 s, with a turn begun at once.** That is what the two missed rows are. The orchestration has a cure for the legs' pace on its bench; if it holds it becomes order 13, a switch of its own.
- **The press of the back foot and the front pump with L2 held at the stand.** They were ridden with L2 from 0.2 s, as the stability report presses it.
- **How often the owner has L2 down as they stand up.** The gain without R2 hangs on it.
- **How it feels.** The body no longer rises and folds again. Nobody has played it.
- **One wave carries most of what is lost without R2:** sea 3 wave 3. Three seas are few for rides that are lost one at a time.
- **Surfers that push the water** weren't ridden here; the report's surfers only read it.

## The lines How the Surfer Moves needs, once the owner takes it

- **The rise after the pop-up:** with `?standRise=low` and L2 held, the body goes from the landing crouch straight to Crouch (critically damped, 3 per second) instead of up to the riding stance while the legs fold. `AttachedRider.lowRise`.
- **The push under the feet** with L2 held at the stand swings by 0.30 of the weight from 0.3 to 1.5 s, today by 1.04.
- **What it is worth and what it costs:** the first table and the turn's table above.
