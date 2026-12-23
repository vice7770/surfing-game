# Landing low in Crouch, and both cures with surfers that push the water

*Claude (Opus 5.6), the orchestration, night of 2026-12-22 to 23. The owner: "can you continue with movement work after the snap recording". It follows [why the first turn falls](../first-turn-2026-12-23/README.md).
Nothing here is in the game. The tests are bench rides: a script presses the buttons on fresh waves of the owner's usual kind (Big, Codex's swell), and every arm gets the same surfers.*

## The short answer

- **Where it counts most: L2 already held as the surfer stands up.** If the turn then starts at once, 45 of 54 surfers on caught waves are down after 2.5 s today, 40 of them within the first second. Landing low, 10 of 54 are down, as many as when L2 is pressed 0.2 s later. This was found last, by order 11's builder; section 4.
- **With the owner's pump (L2 held, R2 pulsed) the first form failed, and a changed one doesn't.** As first built the body followed R2 down too slowly, and what was left of the way came down as the turn began: with the turn a second after the stand, 45 of 210 are up after five seconds where today it is 71. With a path that knows Crouch only it is 83, and 149 against 117 when the turn starts at once. Section 5.
- **What happens today.** The pop-up ends in a landing crouch, 0.57 m over the deck. The game then lifts the body 0.28 m to the riding stance, while the stance the player already holds folds the legs again. Up and down at once. The push under the feet swings with it, and a light moment in the middle of the turn is when surfers go over.
- **The trial.** While Crouch is held, the body goes straight from the landing crouch to Crouch.
- **Crouch: it helps, and the turn stays the same.** On twelve seas (146 turns, 35 waves) 128 surfers are still up 2.5 s after they stood, against 116 today; 12 saved, none lost, on nine waves. After 4 s it is 113 against 99, 14 saved, none lost. With the wetter board as well: 131, and 3° further round.
- **Compress: nothing.** 12 saved and 7 lost; with the wetter board it takes away part of what that board gives (130 up against 135). In Compress the rise is already the smooth one.
- **With surfers that push the water, as in the game:** the same in Crouch, on four seas (54 turns): 4 saved, none lost; with the wetter board 8 saved, none lost.
- **The wetter board alone in Compress, with the push, on eight seas (108 turns, 28 waves): the turn is real, the safety isn't.** 98 up after 2.5 s against 94 (5 saved, 1 lost), 82 against 83 after 4 s, and the nose 4° further round. Without the push the same eight seas gave 109 against 98 of 120.
- **Built as a switch by order 11, for Crouch only:** `?standRise=low` on `claude/low-landing`, off by default. With L2 pressed 0.2 s after the stand the stability report doesn't see it (30 turns on Big: 11 falls and 11), and turns begun earlier hardly do.

## 1. What the trial does

`AttachedRider.keepLow`, bench only (`stayLow: { only: 'path', pace: 3 }`), in place of the rise while a stance is held:

- **The path.** `y`, the body's height over the landing crouch, goes to the stance's height (`0.28 − held × 0.30` m: 0.085 in Crouch, −0.02 in Compress), critically damped at 3 per second, from the height and the speed it has when the stance is first held. Since the pump failed (section 5) it goes no deeper than Crouch.
- **The pose follows the leg, not the other way round.** The leg is a spring with a damper. `P' = y' + (k·(y − rest − P) + m·a) / c` moves the pose so that this spring and this damper carry the body along `y`. The legs fold as they do today.
- **The end.** Over the last quarter of the rise's 1.2 s what is left comes in on a smooth step, so the rise ends where it ends today.
- **The balance** is told what it is told today: the legs' own fold.

**Two versions that fail:**

- My first one set the pose straight from the fold. The spring then threw the body up as the fold ended: 0 of 6 up. A try on 16 December, "a rise straight to the held stance", also failed (17 of 30 down before 2 s in Crouch, "not looked into"; SEARCH.md section 46 (b) on `claude/recorded-sea`). Whether that was the same fault I don't know.
- Telling the balance how low the body really is, on top of the path: in Crouch no better than the path alone, in Compress it loses 7 of 26 turns when everything is held from the first instant (`out/four-seas.txt`).

## 2. Surfers that don't push the water

Every arm sees the same sea to the last digit. Caught waves only (7 m/s or more, a metre or more in front of the crest, 0.2 s after the stand), the stance and the full stick from 0.2 s after the stand to 45°, then centred. Twelve seas, 35 waves, 73 surfers, each turning left and right. Four of the seas (6, 11, 12, 4) are those the trial was made on, the other eight it had never seen (`out/twelve-seas.txt`):

| | still up 1.5 / 2.5 / 4 / 5.1 s after the stand, of 146 | against today at 2.5 s | at 4 s | the nose, 1 / 1.5 / 2 s after the stick |
| --- | --- | --- | --- | --- |
| **Crouch**, today | 125 / 116 / 99 / 73 | | | |
| lands low | 134 / 128 / 113 / 80 | +12, −0 (9 waves to 0, chance 0.4 %) | +14, −0 (11 to 0, 0.1 %) | +0.1 / −0.3 / −0.1° |
| wetter board | 120 / 118 / 103 / 77 | +5, −3 (3 to 2) | +8, −4 (5 to 2) | +2.3 / +3.0 / +3.3° |
| both | 135 / 131 / 113 / 84 | +16, −1 (7 to 0, 2 %) | +16, −2 (8 to 1, 4 %) | +2.0 / +3.1 / +3.0° |
| **Compress**, today | 127 / 121 / 105 / 84 | | | |
| lands low | 138 / 126 / 108 / 84 | +12, −7 (5 to 4) | +12, −9 (5 to 5) | +1.5 / +1.1 / 0.0° |
| wetter board | 136 / 135 / 120 / 95 | +15, −1 (9 to 1, 2 %) | +17, −2 (11 to 1, 0.6 %) | +2.7 / +4.0 / +3.8° |
| both | 139 / 130 / 113 / 88 | +16, −7 (7 to 4) | +18, −10 (8 to 4) | +3.8 / +5.0 / +3.3° |

On the eight unseen seas alone (88 turns, 21 waves) Crouch goes from 77 / 73 / 66 / 45 to 81 / 79 / 72 / 48 (+6, −0 at 2.5 s, 4 waves to 0, chance 12 %), and to 80 / 80 / 72 / 52 with both (+8, −1; 3 to 0).

"Waves" is how many waves had more surfers up with the trial, and how many fewer. "Chance" is how often as uneven a split would come up if the trial made no difference.

**The push under the feet** (`out/light.txt`, Crouch): the least push in the middle of the turn (0.8 to 1.8 s after the stand) goes from 0.89 to 0.94 body weights in the middle ride, and the feet come within 6 mm of the sole's edge in 43 turns, against 53 of 146. In Compress it is the other way round (1.02 to 0.92, and 53 turns against 43), which fits it not helping there.

## 3. Surfers that push the water

In the game the board also pushes the water it rides on. Then no surfer can be copied, because each one changes the sea: one arm to a run, and all surfers of a wave turn the same way (`"live": true`). The arms start alike and drift apart, so these pairs carry more chance than those of section 2.

Seas 6, 11, 12 and 4 (`out/pushing.txt`):

| | still up 1.5 / 2.5 / 4 / 5.1 s after the stand | against today at 2.5 s | at 4 s | the nose |
| --- | --- | --- | --- | --- |
| **Crouch**, today (54 turns, 14 waves) | 40 / 37 / 29 / 24 | | | |
| lands low | 46 / 41 / 35 / 27 | +4, −0 (2 waves to 0) | +6, −0 (4 to 0, 12 %) | 0.0 / −0.4 / −0.2° |
| both | 50 / 45 / 36 / 29 | +8, −0 (4 to 0, 12 %) | +7, −0 (5 to 0, 6 %) | +2.5 / +3.1 / +3.3° |
| **Compress**, today (55 turns, 14 waves) | 48 / 45 / 37 / 31 | | | |
| wetter board | 52 / 49 / 38 / 34 | +4, −0 (one wave) | +5, −4 (2 to 4) | +2.7 / +3.9 / +3.9° |

Four seas more, new to every test with the push (8, 1, 2 and 10), and the eight together (`out/pushing-compress-eight-seas.txt`):

| Compress | still up 1.5 / 2.5 / 4 / 5.1 s after the stand | against today at 2.5 s | at 4 s | the nose |
| --- | --- | --- | --- | --- |
| today, the four new seas (53 turns, 14 waves) | 50 / 49 / 46 / 30 | | | |
| wetter board | 50 / 49 / 44 / 29 | +1, −1 | +2, −4 (0 waves to 2) | +2.5 / +4.0 / +2.8° |
| today, all eight (108 turns, 28 waves) | 98 / 94 / 83 / 61 | | | |
| wetter board | 102 / 98 / 82 / 63 | +5, −1 (2 to 1) | +7, −8 (2 to 6, 29 %) | +2.6 / +4.0 / +3.7° |

## 4. L2 already held as the surfer stands up

Order 11's builder tried it on the owner's own waves (three Big seas, 30 turns on 15 waves, the stick for one second from 0.2 s after the stand, the stability report's rule to 5 s): with L2 from the stand itself 20 balance falls today, 5 landing low; with L2 from 0.2 s, 5 and 4. I had put the small gain in the report down to the stick coming late. That was wrong: what decides is when L2 is pressed.

**My own four seas** (6, 11, 1 and 3; Codex's swell; no push), 34 surfers on 17 waves, each turning left and right. Caught waves, 54 turns, still up 1 / 1.5 / 2.5 / 4 / 5 s after the stand (`out/when.txt`, `tools/when.py`):

| L2 pressed | stick from | today | landing low |
| --- | --- | --- | --- |
| at the stand | the stand | 14 / 10 / 9 / 9 / 7 | 50 / 48 / 44 / 37 / 24 |
| at the stand | 0.2 s | 22 / 12 / 11 / 9 / 9 | 53 / 43 / 36 / 29 / 18 |
| 0.2 s later | the stand | 48 / 47 / 44 / 39 / 25 | 50 / 47 / 43 / 39 / 24 |
| 0.2 s later | 0.2 s | 49 / 40 / 34 / 26 / 18 | 52 / 48 / 41 / 35 / 21 |

Against today at 2.5 s that is 36 saved and 1 lost in the first row, 27 and 2 in the second, 0 and 1 in the third, 8 and 1 in the fourth.

- **R2 has no such trap.** Compress from the stand or 0.2 s later, the stick at once or 0.2 s later: 45, 44, 36 and 40 of 54 up after 2.5 s.
- **It is over once the turn waits half a second** (one sea, `out/rises.txt`): L2 from the stand, the stick from 0.5 s: 12 of 12 are up after 1.5 s; going straight, all of them.
- **It is older than the gentle rise of 17 December.** With the rise as it was before, all 24 turns begun at once fall inside the first second too (one sea). The code says why: as Crouch comes in, `gentle` hands the rise over to the older, quicker one, and the body is thrown up while the legs fold. In the rides order 11's builder opened, the push under the feet goes to 0.42 of the weight 0.7 s after the stand, and in one of them to nothing at 0.9 s. Landing low it stays between 0.84 and 1.1.
- **What it costs:** in the 11 of the builder's pairs that stand in both, the nose is 3.2° less far round 1.5 s after the stick, and 1.1° after 3 s (7 pairs). With L2 from 0.2 s the turn is today's.
- **A film** of one such turn, with surfers that push the water (sea 6, wave 3, x 12, to the left, L2 and the stick from the stand): today the surfer falls after 0.85 s; landing low the surfer is still up after 8 s. I picked a wave where the second one rides on. The film stays out of the repo.

## 5. The owner's pump

L2 held from the stand, R2 pulsed over it: down at 0.2, 0.3 or 0.6 s, up at 1.2 s, then down for 1.0 s of every 1.3 from 1.5 s on. The stick for one second, from 0.2 or from 1.0 s after the stand. Five seas (6, 11, 1, 3 and 2; Codex's swell; no push), 35 surfers on 16 waves, caught waves (`out/pump.txt`, `tools/pumpread.py`):

| still up 1.5 / 2.5 / 4 / 5 s after the stand | today | landing low, as first built | **landing low, the path knows Crouch only** |
| --- | --- | --- | --- |
| stick from 0.2 s, 210 turns | 134 / 130 / 126 / 117 | 168 / 165 / 158 / 150 | 168 / 163 / 157 / **149** (+40 on 13 waves, −8 on 7) |
| – R2 from 0.2 s, 70 | 60 / 59 / 58 / 54 | 57 / 56 / 54 / 50 | 57 / 56 / 54 / 50 (+0, −4) |
| – R2 from 0.3 s, 70 | 58 / 57 / 56 / 53 | 58 / 57 / 53 / 51 | 57 / 56 / 54 / 52 (+2, −3) |
| – R2 from 0.6 s, 70 | 16 / 14 / 12 / 10 | 53 / 52 / 51 / 49 | 54 / 51 / 49 / 47 (+38, −1) |
| stick from 1.0 s, 210 turns | 190 / 97 / 87 / 71 | 192 / 69 / 60 / **45** (+6 on 4, −32 on 10) | 189 / 109 / 102 / **83** (+21 on 9 waves, −9 on 6) |
| – R2 from 0.2 s, 70 | 63 / 30 / 26 / 21 | 64 / 27 / 24 / 19 | 62 / 35 / 33 / 27 (+8, −2) |
| – R2 from 0.3 s, 70 | 63 / 30 / 27 / 22 | 64 / 26 / 23 / 18 | 63 / 35 / 33 / 26 (+6, −2) |
| – R2 from 0.6 s, 70 | 64 / 37 / 34 / 28 | 64 / 16 / 13 / 8 | 64 / 39 / 36 / 30 (+7, −5) |

Saved and lost are against today at 5 s. The nose with the changed path is where today's is with the stick from 1.0 s (within 0.3° from half a second to three after the stick) and 1 to 2° further round with the stick from 0.2 s.

- **Why the first form failed** (order 11's builder found it on the owner's own waves, 19 of 180 lost and none saved; the same here). With R2 down the path had 10 cm further to go, at 3 per second. The rise's last quarter, 0.9 to 1.2 s after the stand, then brought down what was left, just as the turn began.
- **What changed.** The path goes to Crouch and no further, and the pose counts the legs' fold down to Crouch only. What R2 folds beyond that goes through the leg's own spring, as in any ride. It is the bench's `crouch: true` and the switch's law since `claude/low-landing` 3af582123.
- **What it can't change: pumping through the first turn costs a lot,** today and with it. Only a third of today's turns with the stick at 1.0 s are up after five seconds.

**When to press R2 around a turn** (today's game, L2 from 0.2 s, the stick from 1.0 to 2.0 s; four seas, 54 turns on 13 waves; `out/press.txt`, `tools/pressread.py`), still up at 4 s:

| R2 | up of 54 | against L2 alone | the nose 1 s after the stick |
| --- | --- | --- | --- |
| never (L2 alone) | 35 | | |
| 0.3 to 0.8 s | 38 | +4, −1 | −0.6° |
| **0.3 to 1.0 s: let go as the turn starts** | **26** | +2, −11 (6 waves) | −4.2° |
| 0.3 to 1.2, to 1.6, to 2.0 s | 34, 32, 35 | +8 −9, +6 −9, +4 −4 | −1.1, +5.9, +3.9° |
| 0.3 s on, held | 33 | +4, −6 | +3.9° |
| **0.8 s on: pressed 0.2 s before the turn** | **26** | +5, −14 (8 waves) | +0.3° |
| 1.0 s on: pressed with the stick | 38 | +9, −6 | −0.3° |
| 1.2 s on | 29 | +3, −9 | +2.7° |

Letting go at 1.0 s puts more than the surfer's weight on the board at first (1.34 of it at 1.1 s) and takes it off just as the lean comes in (0.74 at 1.4 s, at 17° of lean). Pressing with the stick takes it off first (0.78 at 1.1 s, at 1° of lean), and the weight comes back into the turn (1.40 at 1.4 s).

## 6. What isn't settled

- **The table of section 2 promised more in Compress than the game would give.** With the push the surfers of the two arms ride seas that drift apart, so the pairs are looser, but on eight seas the count is level. The four more I had planned weren't ridden: the wetter board failed its own stability report first (order 10).
- **In Crouch the four seas with the push are those the trial was made on.**
- **Only the first turn, on Big waves.** Medium and small waves, a surfer who steers the whole ride, and the press of the back foot in the first 1.2 s: order 11 asks for the whole stability report and for these.
- **R2 0.2 s after L2 and the turn at once** is the one row that loses with the low landing (54 → 50 of 70, on four waves). Today that row is the best of all.
- **The pump with surfers that push the water** isn't ridden.
- **How it feels.** The body stays low instead of coming up and going down again, so the first second will look different.

## 7. To run it again

`tools/table.py`, `low.py`, `light.py`, `lost.py`, `rows.py` and `livecmp.py` read `rows/*.jsonl.gz` (unpack them first); the option files are beside them, and the bench and its runner are those of [the Snap's retry](../try-2026-12-22/README.md). File names: `low`, `lowc`: the first four seas; `lown`: the eight new ones, read together with the first-turn folder's
`new*`; `livenow`, `livewetter`: Compress with the push; `liveL…`: Crouch with it (`a` and `b` are the two sides); `whenL`, `whenR`: section 4; `trap6`, `trap6b`, `trap6c`: the same with the rise of today, of before and `slow` (`standRise` in the address); `pump…`, `press…`: section 5.
