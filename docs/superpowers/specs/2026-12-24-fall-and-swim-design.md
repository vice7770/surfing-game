# The fall, the swim and the climb back on: design

24 December 2026, for the Canyon. A design only; step 1 is being built in another round.

![The new fall, step by step](2026-12-24-fall-and-swim-sketch.png)

**In short.** The surfer keeps one body from ride to ride: every part carries its own place and speed through the fall and back. In the fall this body gets muscles: arms to the head, loose in the white water, then open and kicking up. The water it hits is thrown up. The camera follows the water between surfer and board. The first step cures the worst fault, lying under water.

**"Never under water again" means** head up, chest awash. At rest on this board the head is 0.22 m above the water and the tail 0.27 m under; almost two thirds of the body is in the water, for a real surfer too.

Numbers are measured, on the film of three falls (1 nose dive, 2 white water, 3 turn; build 447e33803) or on its recording, unless marked *goal*, *guess* or *calculated*. Why the surfer lies under water: `docs/research/wipeout-2026-12-24/SINK.md` (branch `claude/fall-sink`). No clip we have read shows a real fall, so "a real surfer" rests on coaches [C] and studies [S].

## The fall, phase by phase

Times are goals for a medium fall in white water: about 5 s in all without white water, longer under a big wave (September's spec: mostly 5–15 s under).

| Phase | Today | A real surfer | The new one: what does it | Test |
| --- | --- | --- | --- | --- |
| **1. Thrown off**, 0–0.4 s | Fall 1: stretched flat, hips 171–177° open; drawn hips jump 0.52 m | Gets away from the board [C2]; muscles answer a sudden fall after about 0.12 s [S1] | Each part flies on at its own speed. The riding posture lets go; arms out, then to the head by 0.45 s | No part jumps over 1 cm beyond its own motion; hips under 150° by 0.4 s (*goal*) |
| **2. Hits the water**, 0.4 s | Fall 1: the water takes 480 N·s in 0.4 s, 3,200 N at the most; almost no splash is seen | Lands folded, to soften it [C2] | Drag stops the body; knees and hips give way. The same push throws up about 120 litres at 4 m/s (*calculated*) | Push of the drawn water = push on the body, within 10 % |
| **3. Rolled**, to 2 s | Fall 2: the trunk turns only 36–50° a second (0.7–1 s). From 1.2 s the *drawn* trunk stands up, its head 0.45 m too high | Goes loose, lets the wave roll them; 3–8 s in small to medium surf [C1]. Eddies press down under a bore [S2] | Fast foam above slow water turns a body whose limbs hang at different depths. Tucked, it turns about 2.5 times as fast as stretched (*calculated*) | Trunk turns 180° or more between 0.5 and 2 s (*goal*); hold-downs still mostly 5–15 s |
| **4. Comes up**, by 3 s | Fall 2: under again from 2.4 s, head 1.2 m deep at 4 s; nothing to be seen | Arms overhead, head out, eyes open [C1] | When the water calms (today's measure for swimming), the body opens and the legs kick up | Head out by 3 s; surfer, or board with leash, visible in 9 of 10 pictures (*goals*) |
| **5. Finds the board**, 0.5 s | Fall 3: the board stands nose up alone from 0.1 to 1.2 s; the leash looks like a stiff stick | It is near, on the leash [C1] | Head and trunk turn to the board. A loose board floats flat; only a tight leash tips it. A slack leash lies on the water | Slack leash, no white water: board within 15° of the water (*goal*) |
| **6. Pulls it in**, about 1 s | Held by the tail with one hand; no pull to be seen | Hand over hand, no swimming to it [C1] | The hands pull in turn, at most 290 N as today, and both move toward each other. Leash snapped: they swim | What the board gains in momentum the surfer loses; drawn hands on leash or rail |
| **7. Climbs on**, about 1 s | Begins with the chest 0.9 m under; the climb takes away 535 of 773 N of lift; the tail drops to 1.2 m | From the side at the middle, both rails in the hands, kick, belly first [C1, C3] | Step 1's rule. Then arms pull, legs kick, the belly slides over | Tail never deeper than 0.5 m (*goal*, with step 5); no more roll-overs than today |
| **8. Lies and paddles**, from 6 s | Fall 2: head 0.2–0.3 m under until 7.5 s. The drawn head is 0.2 m lower than the physics' head | Nose up 12 ± 2° paddling [S3]; the game 11° | The living body (`?lying=body`) lies, paddles and gets up, as before the fall | Drawn head above the water, unless a wave breaks over it |

**To shorten it:** in phases 1–3 only **R** (a new ride, at any moment); from phase 4 on, hold the get-up button.

## One body from ride to ride

**The solver changes; the body does not.** Riding is worked out for a body that stands on a board, falling for one that is loose. One solver for both would change the ride, which must stay the same to the bit. So the exchange stays, but nothing is lost in it, in either direction:

- **Place, speed, turning:** each of the seven parts goes over with its own place *and its own speed*; the turning is in those speeds. Today a part gets the speed of one stiff body and is moved a little so that the centres of mass meet. `claude/lying-body` already carries part speeds (`rates`) both ways; every fall will use that path.
- **Limbs:** the joints start at the lengths and angles of that moment; muscles pull on from there, instead of the shape easing to a standard one in 0.25 s.
- **Same body, same water:** masses and volumes already agree (73 kg, 950 kg/m³). The step of the fall is shared: riding until the board lets go, falling for the rest.
- **The drawing follows the parts.** Today a hand point is the fingertips while riding and the middle of the arm in a fall, and the drawing adds its own standing-up and reaching. New: a point keeps its meaning, and the muscles do what the drawing added.

**To be looked at first:** at the start of fall 2 the physics' head was 0.1 m above the water, the drawn one 0.7 m. Whether the riding body already lay that low or the exchange put it there is not known.

## What the surfer does alone, and what the player presses

**The surfer alone:** each joint pulls toward a posture with limited strength, so strong water always wins. The posture follows what the body feels, not a clock: falling, hit, strong water (loose ball), calmer water (open, legs kick up gently), head out (look and turn to the board, tread water).

**The player** holds the **get-up button** for "back on the board": swim up hard, pull the board in, climb on. **Letting go is resting:** float and breathe. In water too strong to swim in, holding it early does nothing and costs no extra breath. Space, S and the arrows stay as today.

**Water on the limbs.** The falling body's drag area is 0.36 m² (*calculated* from the code); a real body side-on has about 0.7–0.8 (*guess*, from a drag coefficient of 1.0–1.3). Arms and legs get their real length in the water. That and the kicking change how long a surfer stays under (today's median on the practice swell: 10.9 s resting, 6.4 s swimming up), so the hold-down report is run again.

**What rolls the body** is the least certain part. At the start of fall 2 five of seven parts are in foam that is 90 % air and hardly pushes; after that the body moves with the foam at about 6 m/s, head, chest and hips all in one layer 0.15–0.35 m deep. Foam a metre thick and 5 m/s faster than the water below it (both *guesses*) should turn a body by about 140° a second (*calculated*). If the body does not feel this, `eddies.ts` gets one roll as large as the bore is high; today's eddies, 0.5–2 m, largely cancel out over a body. No turning is ever put in by hand. That is September's rule; its spec stays closed, since the film contradicts none of its rules.

**The camera**, from the fall on, looks at a point *on* the water between surfer and board, not at hips under water. Within 0.6 s it rises to look down at about 45° and comes nearer, never lower than 1.2 m above the water; it goes back when the surfer lies.

## Building steps

All switches are off by default. **Every step:** the ride up to the fall is the same to the bit, on and off, over the quick stability run; the same three falls are filmed again. Costs are *guesses* until measured; together at most 0.05 ms a step of the sea.

| Step and switch | What is built | Its own test | Cost | What the owner sees |
| --- | --- | --- | --- | --- |
| **1. Floats on** (being built: SINK.md, cure 1) | In the climb a part loses its water only where the board really is. On copies: head up for good after 5.8 instead of 8.1 s in fall 2, 5.6 instead of 6.6 s in fall 1 | Roll-overs counted again | near 0 | The surfer comes up with the board instead of sinking with it |
| **2. Head up**, `?fallUp=on` | The get-up button swims up too (on copies, without step 1: 5.9 and 4.8 s; with it, tried in fall 1 only, the same 4.8 s). The drawn head goes where the physics has it; drawing only, but it shows whenever the surfer lies, also before a fall | Rows 4 and 8 | near 0 | The head is out sooner, and looks it |
| **3. A real fall**, `?fallBody=muscles` | First record what the foam does to each part. Then part speeds, muscles, water on the limbs, the drawing following the parts; last the splash, as one more of the drawn splashes | Rows 1–4; hold-down report | about 0.03 ms, only in a fall | A body that is thrown, throws water up, and rolls with its arms over its head |
| **4. Never lost**, `?fallView=follow` | The camera, bubbles, the slack leash, and why the loose board stands up (not known yet) | Rows 4 and 5; camera above the water in every picture | about 0.01 ms | They can follow the surfer from fall to board |
| **5. Swims and climbs**, `?fallBack=living` (needs `?lying=body`) | Hand over hand on the leash, both rails, belly on; the living body takes over with every part's speed | Rows 6–8; nothing jumps at the hand-over | about 0.01 ms | Swimming, pulling and climbing on, one movement with the paddling |

### Step 5: what the climb waits for today

Measured on the Canyon, Medium and Big, get-up key alone: 65 grabs of the board in 62 falls. All of them, also with the swim key held: `docs/research/wipeout-2026-12-24/COUNT.md` (branch `claude/fall-sink`). Lines are in `src/physics/BoardRecovery.ts` unless another file is named.

**Getting back sooner is not the goal.** With step 1 our surfer lies ready 4.7 s after the fall on average (5.4 s today); a real one needs longer. The goal is that every part of it looks and works like a person in the water. So the waits below may stay as long as they are, or grow, once something a person does fills them.

| Today | For step 5 |
| --- | --- |
| **Hands on the board to the climb: 1.18 s, as long as the climb itself (1.22 s).** *Turning the board,* 0.60 s: the last thing to come true is mostly that it turns slower than 2 rad/s (46 of 65; line 287), else that its nose is within 25° of the surfer's heading (11). *Bringing it under the chest,* 0.58 s: mostly a fixed half second (40 of 65; line 177), else that it turns slower than 1.5 rad/s (19) or that body and board move less than 1.5 m/s apart (6; line 144) | These are the two movements to show, righting the board and getting the chest over the rail; the climb should begin when the second is done, not when a clock runs out |
| **The hands turn the board at up to 3 rad/s** (lines 28 and 29), **but the climb asks for under 2** (line 287) | Hands that slow the board down as it comes round, as a person's do, instead of turning fast and then waiting |
| **The pull under the chest is level** (line 238), **so the chest stays low:** still more than 5 cm under the deck in 61 of the 63 climbs that began on the half second, and only 2 of 65 began with the chest over the deck (`chestOver`, line 261) | The climb never begins the way a swimmer does it: here belong the legs' kick and the arms' push that lift the chest over the rail |
| **The board is upside down in 13 of 65 grabs;** turning it then takes 1.25 s on average, against 0.43 s | A movement of its own, one hand on each rail to roll it over, seen in one fall of five |
| **The climb asks for no depth:** one began with the board 1.2 m under | Nobody climbs onto a board that deep: surfer and board come up first, then the climb (asking for depth alone was tried and made it later, `SINK.md`, cure 2, so the coming up must be worked for) |
| **On the board the breath refills even under water** (`src/physics/RideSession.ts`, line 680; 683 on `claude/fall-sink`; read in the code) | Breath must follow the head, in the water or out of it, or a surfer lying under water breathes |

Step 4 is mostly camera and drawing, so it can run beside step 3. Step 5 waits until the living body is accepted. **Not in this plan:** the stiff sheets of white water, the see-through surfer in spray, the board showing through the water; they belong to the foam and water work.

## Two questions for the owner

1. **Under water, should only natural signs show where the surfer is (foam, bubbles, board, tight leash), or also a small marker?** Recommended: natural signs only, and a marker later if they still lose the surfer.
2. **Should the surfer fetch the board without being asked, or only while the button is held?** Recommended: they come up and turn to the board on their own; pulling it in and climbing on stay on the button, as today, so the player can let a wave pass first.

## Sources

Coaches: [C1] [Rapture, after a wipeout](https://www.rapturecamps.com/learn-to-surf/paddling/recovering-after-wipeout); [C2] [Ombe, the art of falling](https://www.ombe.co/guides/the-art-of-falling-how-should-a-surfer-wipe-out); [C3] [Rapture, board control](https://www.rapturecamps.com/learn-to-surf/surf-fundamentals/board-control-basics). Studies, as our own notes and code cite them, not read again here: [S1] Bisdorff 1999; [S2] Nadaoka, Hino and Koyano 1989; [S3] Nessler 2019.
