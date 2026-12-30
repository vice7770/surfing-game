# Sitting down on the beach

`?beachSit=on`, off by default. A trial, with `beachWalk=run&walkGait=human`. The sand's prints come with `beachSand=deep` (`claude/beach-sand`); the movement also works without them.

The owner's words: "can you do like a sitting down animation and putting the board down and have the sand react as well", and "the board also needs some marks on the sand".

## What it does

On the beach, press the button that stands you up on the board (Enter, or A on the pad).

1. The surfer comes to a stand with the walk's own steps and faces the sea (within 30 degrees).
2. The free hand comes across to the board. They squat and lay it on the sand beside them, bottom down and nose to the sea. Both palms go onto the deck, and with the weight of the shoulders behind them they shove it 8 cm toward the sea, into its bed.
3. Half up again, hips back and down, one hand to the sand beside the hip, the other on its knee. The seat lands behind the heels, the back comes up, the forearms go to the knees.
4. They look at the sea: breathing, a turn of the head now and then, rarely a small shift or a hand that moves. The times are drawn by chance, so no stretch comes twice.
5. Press again, or push the stick: the feet come in, one hand pushes, up through a deep squat over the feet, straight into the reach for the board, up with it under the arm, its nose first and the fins last out of their cuts, and the walk goes on. The sand keeps the board's bed with a low rim and the cuts of its fins, the seat, the heels and the hand, until a wave washes over them.

What happens in between:

| | |
|---|---|
| The stick or the button while they go down, up to 2.3 s | the movement turns round where it is and runs back |
| A third quick press, while they turn back | nothing |
| The same, later than 2.3 s (the hips are on their way to the sand) | they sit down first, then get up at once (walking 9.6 s after the press) |
| The press in water, on sand a wave has left less than about 3 s ago, on steep or uneven sand, within 1.2 m of the bar | nothing, as today |
| A wave's wash reaches the feet, the seat or the board, or stands 12 mm deep 1.4 m toward the sea, or 5 cm deep 3.5 m toward it | they get up with the board (before 2.3 s: they turn back) |

The beach is a mode for one, so rooms need no override for the switch.

## Where it is

| File | |
|---|---|
| `src/scene/beachSit/BeachSit.ts` | when: the button, the stick, the wash; hands the body over from the walk and back; what is on the sand |
| `src/scene/beachSit/sitPlan.ts` | the movement: `SIT` holds its figures |
| `src/scene/beachSit/SitBody.ts` | draws the body from hips, trunk, feet and hands |
| `src/scene/beachSit/boardOnSand.ts` | how the board comes to the sand and lies on it |
| `src/scene/beachSit/sitPlace.ts` | where it may happen, and when the wash comes |
| `src/scene/beachSit/sitRest.ts` | sitting still |
| `src/scene/beachSit/sitLab.ts` | measures it (tests and tables only) |
| `src/scene/BeachWalker.ts`, `src/main.ts` | one hook each |

Without the switch none of `beachSit/` but the switch itself is loaded, and the walk is the same to the last digit (test).

## Numbers

Bench, flat dry sand, a press at 0 s and one at 6 s, all five surfers, 120 pictures a second (`sitLab.ts`). Times are from the start of the way down.

| Part | Here | Real people (clips, stills by eye) |
|---|---|---|
| First bend to the board down | 1.25 s | 0.8 to 1.1 s |
| Hands on the board after that | 0.5 s, pressing | 0.2 to 0.8 s, not pressing |
| First bend of the sitting to the seat down | 1.6 s | 1.5 to 2.4 s |
| Arms on the knees after the seat | 1.0 s | 0.6 to 1.4 s |
| Getting up to the reach for the board | 2.45 s | about 3 s to stand without a board (1.6 to 6) |
| Board from the sand to under the arm | 1.75 s | not readable (slowed clips) |

| Joint | Range, degrees | Fastest, degrees a second |
|---|---|---|
| Back (pelvis to chest) | 1 to 59 | 110 |
| Neck | 1 to 67 | 164 |
| Hip | 3 to 129 | 224 |
| Knee | 12 to 149 | 186 |
| Ankle | -42 to 41 | 189 |
| Shoulder | 14 to 130 | 335 |
| Elbow | 13 to 134 | 770 |
| Wrist | 1 to 122 | 657 |

- **The shove**: while the board goes 8.0 cm forward and 1.9 cm down (dry sand), the head goes 3.9 cm forward and 2.6 cm down. The wrists keep their place over the deck to 7 mm (women) and under 1 mm (men) until the board rests at 1.9 s.
- **The board's bed**, from `boardBed` and `BEDDING` in `sandStamps.ts`: from 1.7 degrees nose down on dry sand (4.3 on damp) to 0.8, its middle 1.9 cm deep (0.9 on damp).
- **Feet**: 0.3 to 0.8 mm of slip while they stand. The hand on the sand slides 6 to 18 mm as it takes the weight and at most 10 mm as it gives it back.
- **Arm and leg**: by plain round limbs (a thigh 12 cm thick, an upper arm 8) an arm is at most 3 to 5 cm inside a knee: the longest, half a second and 5 cm, on one woman whose upper arm lies on the far knee as she shoves. The near knee goes 9 degrees out for a moment to let the arm past; more would turn the thigh further than a person's goes.
- **Leg and board**: 4 to 7 mm apart at the closest, on one man they touch (1 mm). The arm that carries the board is in it as deep as in today's walk.
- **Head**: at least 6 cm over the knees while they get up.
- **Weight**: over the feet, or over the feet and the hands that push, but for 0.6 to 1.1 s in all: about a tenth of a second (7 cm) as the hands go from the rails to the deck, 0.2 to 0.5 s (7 to 9 cm) as the hips go back toward the sand, 0.25 s (20 cm) as the seat drops, and 0.1 to 0.25 s (4 to 11 cm) as it leaves the sand.
- **Seat**: the skin's lowest point under the hip joints, 7.5 cm for the women and 6.5 cm for the men, held to 3 mm by a test on the real bodies.

| Start or interruption (woman and man, 0 s = the press) | |
|---|---|
| Out of standing, a walk, a run, a run away from the sea | seated after 5.4, 6.3, 6.8 and 8.1 s |
| The stick at 0.5, 1, 1.6, 2.2 s | walks again at 1.1, 2.1, 3.3, 4.5 s |
| The button twice, 0.3 or 1.5 s apart | walks again at 0.7 or 3.1 s |

## Price

In the game, on the owner's M4 Pro with the machine kept free, midday, Medium waves, 1512 by 945 at two dots a point. The same steps at the same spot and hour; "today" is this build without `beachSand` and `beachSit`, "with" has both. Milliseconds a whole picture, the middle and the 95th part, each measured twice in opposite order. 60 pictures a second leave 16.7.

| | High, today | High, with | Medium, today | Medium, with |
|---|---|---|---|---|
| Walks | 11.3, 11.5 / 13.0, 13.1 | 11.5, 11.3 / 13.3, 12.9 | 10.5, 10.2 / 12.3, 12.3 | 10.7, 10.3 / 12.4, 11.9 |
| Goes down with the board and sits (today: stands) | 12.0, 11.9 / 13.4, 13.4 | 12.7, 12.7 / 14.2, 14.4 | 10.2, 10.0 / 12.0, 11.6 | 10.0, 10.2 / 12.1, 12.3 |
| Sits still (today: stands) | 12.4, 12.5 / 13.9, 14.2 | 12.9, 13.0 / 14.5, 14.8 | 9.0, 8.9 / 11.9, 11.6 | 9.6, 10.3 / 12.3, 11.7 |
| Gets up (today: stands) | 11.7, 11.7 / 13.4, 13.3 | 12.4, 12.4 / 14.2, 14.2 | 9.8, 10.0 / 11.7, 11.8 | 10.5, 10.0 / 12.3, 12.2 |

- On High sitting costs 0.5 ms, going down and getting up 0.7 ms; on the processor alone 0.1 and 0.6 to 0.9 ms. On Medium the readings spread by as much as the difference.
- The body's own part on the bench: 0.11 ms a picture going down and seated, 0.16 getting up, against 0.04 standing. The rest of the processor's part is most likely the sand under the moving board (not taken apart).
- Once, as the way down begins: 1.6 ms (the board's balance on the sand), 15 ms the very first time on a cold start of the bench.

## The clothes and the knees

The first pictures showed shorts torn open and a knee ending in a flat corner. The cause was one line of mine: the way the thigh's front points was taken as it came, 30 degrees off square to the thigh, and a thigh that points up was then drawn half a turn round inside its shorts, with the knee turned back by as much. The front is now made square to the leg first (`squareToLine` in `SitBody.ts`), and a test holds the turn of every thigh and shin.

| Largest over the five surfers, degrees | Board laid | Hand to the sand | Seat down | Seated | Rising | Reaching for the board | Riding, Low |
|---|---|---|---|---|---|---|---|
| Hip bend | 122 | 111 | 119 | 105 | 120 | 125 | 93 |
| Knee bend | 105 | 126 | 107 | 90 | 142 | 107 | 109 |
| Thigh turned about its length | 84 | 51 | 77 | 63 | 60 | 81 | 47 |
| Shin turned in the knee | 3 | 4 | 3 | 2 | 7 | 3 | 3 |

Before the cure the shin was 170 to 177 degrees round in the knee from the seat's coming down to the rising (measured on one surfer).

All five surfers are closed at the hip, the crotch and the waist from the near side, the far side and behind; so are the zip jacket, the long and the short wetsuit, on one surfer each.

## The wash

A rule on the wash as it stands, not on where it will be. Checked on two minutes of Medium and two of Big waves at seven places up the beach, on every wave that came to a place dry for at least 8 s: 26 cases.

| | Notice before the water is at the board's nose: least, middle, most | Missed | For nothing |
|---|---|---|---|
| The rule here | 0.6, 1.0, 2.9 s | 0 | 1 |
| On paper: how far off the edge of the wash is and how fast it comes, the beach slowing it by 0.45 m/s² | 0.1, 1.3, 2.6 s | 3 (thin films) | 1 |
| On paper: whichever of the two speaks first | 0.7, 1.7, 2.9 s | 0 | not counted |

The seat leaves the sand about 1.2 s after they notice, so the quickest waves are there as they get up. The rule on paper is not built.

## Where the figures come from

| Figure | Source |
|---|---|
| The order and the pace of every part | eleven public clips of people who lay a board down, sit and get up, read from stills |
| Hands reach with a minimum of jerk; a changed mind adds a second reach on top | Flash and Hogan 1985; Flash and Henis 1991 |
| Hip held near 126 degrees (130 at most) | squatting with the heels flat takes 95 ± 27 (Hemmerich and others 2006, abstract) |
| The parts of a body's weight | de Leva 1996 |
| Weight may be outside its support for a moment while it moves | Hof, Gazendam and Sinke 2005 |
| One hand helps down and up | the sitting-rising test counts each hand or knee used (Brito and others 2012); one hand is common |
| Up through a deep squat over both feet | a usual way for adults to rise from the floor (VanSant 1988, by later papers that cite it) |

My choices, without a source: both palms shove the board into the sand (no clip shows it; without it the board stands on its fins and leaves almost no mark), the 1.2 m from the bar, the steepest sand (9 degrees), damp sand from about 3 s after a wave has left it (the order said not in water; on the sand a wave has only just left, a seat would sit in water), how often the head turns.

## What is not clean

- On the men, most on the one with the longest shorts, the calf comes through the hem behind the knee in the deepest squats (knee past 120 degrees). Seen from close by, hardly from the game's camera. It needs work on the cloth.
- From the board's side the men's loose shorts stand open at the leg and show their grey lining.
- One woman's upper arm is pressed 5 cm into her far knee during the shove (see above).
- Turned round during the shove, the board comes up out of its bed under flat palms for a quarter of a second.
- The board doesn't float: a wave that comes over it before the surfer has it in hand runs 17 to 20 cm deep over a board that lies still, for about a second and a half.

Seen from the game's own camera, by a player who looks for it: the board that doesn't float under a wave, and the board that rises under flat palms when the movement is turned round during the shove. The hem, the lining and the arm on the knee show only from close by or from the board's side.

## To join it

- `index.html`, the page's own list (`breakline-switches`): `beachSit=on`, beside `beachSand=deep`. It does something only with `beachWalk=run`, which is there.
- `src/devTools.ts`, `PIECES`: `sit: { beachSit: undefined },` so that `?without=sit` leaves it out.
- `scripts/stability-address.ts`, `PAGE_ONLY`: `beachSit: 'src/scene/beachSit/beachSitSwitch.ts',` (and `beachSand: 'src/scene/beachSandSwitch.ts',`), or the stability report refuses an address that names them.
- `src/main.ts`, just before `this.beachWalker.update` in the beach's step: the comment and the one line with `sitting?.press`. `src/scene/BeachWalker.ts` comes with the branch.
- Nothing for the rooms, nothing in the menus.

## How to repeat

The movement alone, stills on a plain ground: `sheet.mjs` and `sheet.ts` in this folder (their first lines say how). In the game: the beach, `?beachWalk=run&walkGait=human&beachSand=deep&beachSit=on`, Enter. Tests: `src/scene/beachSit/beachSit.test.ts`.
