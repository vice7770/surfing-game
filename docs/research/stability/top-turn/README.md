# The turn at the top: does the surfer turn as the surfers in the clips do?

**State of 29 December, 19:20 UTC: steps 0 and 1 under way, nothing in the game, no film yet. All numbers here are from the bench unless a line says otherwise.**

1. The way **up** is there: with a second low turn a player's hand brings the nose 28 to 51 degrees up as seen from the beach, at nine tenths of the face, as in the clips (30 to 58).
2. The way **back** is missing, with the stick alone, with the Snap button and with the new turning rule: no ride so far comes from 30 degrees up to below level on the water; the clips need 0.21 to 0.28 s for 60 degrees, ours turn 1 to 5 degrees in 0.3 s.
3. The first thing that stops it is **bringing the body from the wave's side to the beach's side**: 0.90 s in today's game, 0.3 to 0.4 s in the clips; the ankles stand at their stop (14 degrees) meanwhile, and nothing but the lean turns the board.
4. There is no time for that: the crest comes to the surfer, not the surfer to the crest, half of the face goes by in 0.35 s, and the feet are empty 0.3 s later. **The crossing must be done by about half of the face.**
5. The game's own quick come-up, carried through a thrown stick, halves the crossing (0.42 to 0.47 s) on one trunk of one wave. It is the likely start of a switch, not proven: the board still turns back only 15 degrees in 0.3 s.

## How it is measured

- Places: the Canyon, today's game (address in the recorded sea's head), seas by swell and seed. Recorded seas are the same water without the surfer's own push on it.
- **Seen**: the nose as the beach sees it, degrees up from along the wave. **Above**: the nose from above against the crest line, 0 along the wave, + up the wave. A board that tips over the crest looks "level" from the beach while it still points up the wave: a turn back counts only if "above" comes back too, and **only while the board is on the water** (`cross.py`: off for 0.1 s and the ride is over from there on).
- **Trunk G** (Big 2, wave 6): R2 and full stick from the stand, let go 56 degrees before along the wave; at 6.38 s after the stand full stick again with L2 (Crouch), held until the stick goes straight over to the beach's side.
- **The pull is the board's way, not its nose.** Speed times the turning rate of the nose is right in the low turn. On the wall the nose goes from 13 to 35 degrees while the way over the ground goes from -2 to +5: the wave turns the board under a body that gets no more push from it (0.55 to 0.63 g, not the 0.6 to 1.0 of the nose).

## Step 0: the Snap button and the stick from the first low turn

Big 2, waves 4, 5, 6, 8; the same 54 hands a wave and game (full and three-quarter stick, a pad's hand and keys, stick alone and Snap); 216 rides a game.

| | today | `turnForce=on` (6612de6bb) |
|---|---|---|
| fell in the low turn | 36 | 52 |
| nose not 40 up within 3.5 s | 58 | 42 |
| fell between the let-go and the throw | 90 | 70 |
| thrown at 30 up or more | 28 | 52 |
| of these back along the wave, or 45 below | 0 | 0 |

All thrown ones fall within a second. Snap, the size of the stick and keys make no difference. The faces are 12 to 33 degrees steep in the first 6 s; 40 degrees and more stand on 10 of 26 waves, from 7 to 9 s after the stand.

**What is lost after the let-go** (stick alone, middle of the rides; pull from the nose, which is right here):

| | rides | 0.2 s before: pull, lean, lean the pull needs | at the let-go | pull 0.1 and 0.2 s after | lean 0.1 s after | falls after |
|---|---|---|---|---|---|---|
| today | 53 | 1.02 g, 38, 49 | 1.25 g, 50, 55 | 0.78, 0.49 g | 59 | 0.11 s |
| `turnForce=on` | 55 | 0.92 g, 32, 46 | 0.99 g, 37, 48 | 0.84, 0.58 g | 44 | 0.20 s |

The lean is right while the board turns. The pull goes as the stick leaves, and the feet, already 95 mm (70 with the rule) toward the wave of the 130 there are, can't bring the body back up by then.

**Who reaches a face of 40 degrees** after one ordinary first turn and a second one let go, at 5 m/s or more (Big 2, four waves): 0 of 142 today, 3 of 133 with the rule. The place for the turn is the reef's corner.

## Step 1: where the turn back is lost

**The turn back alone** (surfers put down upright on the steep wall of Big 2, wave 6, nose 45 or 60 up the wave, 5 or 7 m/s, stick over at once; 70 to 72 rides a row; put down without the water's own flow): after 0.3 s the nose is back by 1 to 5 degrees in both games, quickest 41 to 55 degrees a second. With the fall test off 78 to 121, and still none at 45 below: the fall test is not the first limit.

**The crossing, moment by moment** (trunk G, one ride a cell; s from the stick going over until the body is upright / until the fall):

| stick over at | today | come-up carried through (`up`: 12 degrees) | asked lean as fast as the stick (`cross`) |
|---|---|---|---|
| 7.95 s | 0.90 / 2.25 | 0.42 / stays up | 0.40 / stays up |
| 8.05 | never / 1.67 | 0.43 / stays up | 0.42 / stays up |
| 8.15 | never / 1.38 | 0.47 / 2.32 | 0.47 / 2.05 |
| 8.25 | never / 0.83 | 0.73 / 1.35 | 0.65 / 1.35 |
| 8.35 to 8.65 | never / 0.67 to 0.32 | never / 0.85 to 0.33 | never / 0.87 to 0.33 |

The one that turns back on the water is `up` at 8.15 s: above 25, 21, 15, 10, 8, 7 at 0 to 0.5 s after the highest nose (23 seen, 0.60 of the face).

**The arms so far** (trunk G and one that starts its second low turn 0.07 s later, which falls to the inside at every moment; 16 or 18 rides an arm; upright = rides whose body comes upright, s after the stick):

| arm | upright | nose 20 up on the water | turned back 0.3 s after the highest nose |
|---|---|---|---|
| today | 1 of 16 (0.90) | 10 | board off the water by then in all |
| `up` | 4 of 18 (0.45) | 11 | 14 deg in the one still on the water |
| `cross` | 4 of 16 (0.44) | 9 | 9, 11 at best, of 2 |
| legs give 0.25 s to 0.4 body weights (`light`) | 0 | 9 | none left |
| `cross` + `light` | 4 (0.33) | 8 | 15, 29 at best, of 3 |
| legs push 0.12 s (2 body weights), then give | 0 of 18 | 8 | 13, one ride |
| `up` + push, then give | 3 (0.38) | 8 | none left |
| hips, 100 N m at most and the feet's grip, at once / 0.2 s after | 0 / 0 | 3 / 6 | none left |
| `up` + hips 0.2 / 0.4 s after | 2 (1.04) / 3 (0.43) | 8 / 9 | none left |
| readings `swing body roll` / `roll ankle` / `body` / `swing` | 1 / 2 / 1 / 1 (0.9 to 1.0) | 7 / 12 / 8 / 12 | none left |

One wave and two trunks: small numbers, no verdict on an arm. The readings are options of the surfer, off by default and without an address (`rollRead`, `ankleRead`, `swingAxis`, `bodyRead`, from `claude/wall-turn` 7832df50f).

## In the running sea

The same hand rides differently there, because the surfer pushes the water: the stand comes a step later (12.37 for 12.35 s after the paddle begins) and 5 cm higher, and four hands of trunk G fall in the first turn at 1.57 s, where the recorded sea lets them ride to the wall. **A hand for a film must be found in the running sea.**

`live.ts` does that without paddling anew each time: at the step where the hands part, the sea is written out whole (`exportState`) and read into a new surf zone, and the surfer is copied object by object (`forkOf`, the sea shared). Checked with one ride of 1.4 s: cut at 0.5 s and uncut, both end at the same place to six digits. A new surf zone costs 50 s and the sea and the surfer together 10 ms, so `REUSE=1` keeps one for every depth of branches: written, **not ridden yet**; check it against a new one first.

## Tools (`tools/`), hands (`plans/`)

- `ride.ts` rides a list of plans (`hand.ts`) on a recorded sea in several games at once, `live.ts` in the running sea, `settings.ts` lifts one limit on one surfer, `rows.ts` says what is written down. Built with `rolldown <file> -o <file>.mjs --format esm --platform node`; the env variables stand at the top of each.
- `cross.py TAG [each]`: the crossing arm by arm. `back.py`, `top.py`, `low.py`, `arrive.py`, `beside.py`, `each.py`, `tick.py`: the other tables, `TT` = the folder that holds `runs/`.
- `clips.json`: the clips' moments. `plans/plans*.py <folder>` write the hands (`s0d` is `plans0d.py` and so on), `live1.json` the first turns for the running sea.

## Where to go on

1. **Two film hands in the running sea** (stick alone; Snap at the throw): first `live1.json`, which first turns stand there (only R2 with full stick from the stand has ridden: falls at 1.62 s, let go late or early), then a second low turn and the throw from the best.
2. **The carried come-up on more trunks and on the seven Big waves that have the wall**, judged by one line: is the body across by half of the face?
3. Then legs that give after the push, then the hips with their own moment, then `steepPace=face` beside `half` on the best one or two. Trunk G with R2 held on through the throw (`s3C`, does `reverseDip` act?) was stopped before it wrote anything.
4. Count the low turn with every arm (`roll ankle` cost a held Snap 14 of 37 degrees on 23 December).

**Not checked yet:** `noseUp.test.ts` and the other tests of the surfer after the readings were brought over (types are clean), the stability report, and that today's rides are the same to the last digit with the readings off.
