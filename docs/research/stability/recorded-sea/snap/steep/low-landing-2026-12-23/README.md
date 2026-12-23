# Landing low in Crouch, and both cures with surfers that push the water

*Claude (Opus 5.6), the orchestration, night of 2026-12-22 to 23. The owner: "can you continue with movement work after the snap recording". It follows [why the first turn falls](../first-turn-2026-12-23/README.md).
Nothing here is in the game. The tests are bench rides: a script presses the buttons on fresh waves of the owner's usual kind (Big, Codex's swell), and every arm gets the same surfers.*

## The short answer

- **What happens today.** The pop-up ends in a landing crouch, 0.57 m over the deck. The game then lifts the body 0.28 m to the riding stance, while the stance the player already holds folds the legs again. Up and down at once. The push under the feet swings with it, and a light moment in the middle of the turn is when surfers go over.
- **The trial.** While Crouch is held, the body goes straight from the landing crouch to Crouch.
- **Crouch: it helps, and the turn stays the same.** On twelve seas (146 turns, 35 waves) 128 surfers are still up 2.5 s after they stood, against 116 today; 12 saved, none lost, on nine waves. After 4 s it is 113 against 99, 14 saved, none lost. With the wetter board as well: 131, and 3° further round.
- **Compress: nothing.** 12 saved and 7 lost; with the wetter board it takes away part of what that board gives (130 up against 135). In Compress the rise is already the smooth one.
- **With surfers that push the water, as in the game:** the same in Crouch, on four seas (54 turns): 4 saved, none lost; with the wetter board 8 saved, none lost.
- **The wetter board alone in Compress, with the push, on eight seas (108 turns, 28 waves): the turn is real, the safety isn't.** 98 up after 2.5 s against 94 (5 saved, 1 lost), 82 against 83 after 4 s, and the nose 4° further round. Without the push the same eight seas gave 109 against 98 of 120.
- **Next:** order 11 builds it as a switch, for Crouch only (`claude/low-landing`), if the numbers with the push hold up.

## 1. What the trial does

`AttachedRider.keepLow`, bench only (`stayLow: { only: 'path', pace: 3 }`), in place of the rise while a stance is held:

- **The path.** `y`, the body's height over the landing crouch, goes to the stance's height (`0.28 − held × 0.30` m: 0.085 in Crouch, −0.02 in Compress), critically damped at 3 per second, from the height and the speed it has when the stance is first held.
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

## 4. What isn't settled

- **The table of section 2 promised more in Compress than the game would give.** With the push the surfers of the two arms ride seas that drift apart, so the pairs are looser, but on eight seas the count is level. Four more are being ridden.
- **In Crouch the four seas with the push are those the trial was made on.**
- **Only the first turn, on Big waves.** Medium and small waves, a surfer who steers the whole ride, the pump and the press of the back foot in the first 1.2 s: order 11 asks for the whole stability report and for these.
- **Going from Crouch to Compress while still coming up** isn't tried. In Compress the trial must not act.
- **How it feels.** The body stays low instead of coming up and going down again, so the first second will look different.

## 5. To run it again

`tools/table.py`, `low.py`, `light.py`, `lost.py`, `rows.py` and `livecmp.py` read `rows/*.jsonl.gz` (unpack them first); the option files are beside them, and the bench and its runner are those of [the Snap's retry](../try-2026-12-22/README.md). File names: `low`, `lowc`: the first four seas; `lown`: the eight new ones, read together with the first-turn folder's
`new*`; `livenow`, `livewetter`: Compress with the push; `liveL…`: Crouch with it (`a` and `b` are the two sides).
