# The movements the game is missing

*Claude (Opus 5.5), coordinator, 2026-12-16, 22:07 UTC; the owner's first answers added at 22:35; the pump's press and the movement score on 2026-12-17, 00:02. The owner agreed to
all of the requirements (section 5) on 2026-12-17, at about 00:06. The first step, G1, is built as a switch and reviewed since 06:47 that day. The legs that wait for the feet (G9) are built
as a switch since 02:41. The press itself (G2) is built as a switch since 08:34, with the nose rule since 12:26: it starts a turn sooner, and it isn't a Snap or a stall yet. The first build threw the surfer in Crouch and standing tall when a turn down the wave started with it. The second (order 8c) does so only on a few fast boards, and waits for the owner's eye (17:36 UTC). G1 and G9's legs are in the owner's game since 2026-12-17, about 10:41 ("Yes, both"); the press isn't. On 2026-12-23 (Opus 5.6) G0 was added, the first turn and the way to the top, G5 got Codex's new Snap, ridden again, and G11 was added after G0: why most rides end on a slow board, with a cure being checked here. G12, the roundhouse of clip 51, came at 13:22 UTC that day.*

This is a living page. It says what a real surfer does, what the game does today, and what is missing between the two. Update it when a gap is closed,
when a number is measured again or when the owner decides something new.

## 1. What the owner decided

On 2026-12-16, at about 21:35 UTC, after two lessons (clips 48 and 49):

> "I think from this 2 videos we conclude our previous discussion. That the previous snap controller stance needs to be replaces by a action. I
> think it should be called weight on the foot and this angle and speed will result in different movements.
> in the previous video it was not well mapped, he applys presure on the fin(back side) and slides across the lip but never turns back, even tho
> you mapped as turn back.
> This precise movements are the gaps I want you to fin and capture for late work."

At about 21:42 UTC came a third lesson (clip 50): "here is other video for you to process after. Still very good for our topic".

So Snap (R1, Q) stops being a held stance. It becomes an action, **weight on the back foot**, and the board's angle and speed at the press decide which
movement comes out. The three held stances stay: normal, Crouch, Compress. The action works in any of them.

## 2. What the three lessons show

They teach one chain with one press in the middle. What differs is how hard and how long the weight stays on the back foot.

| Lesson | The press | The nose comes round | The surfer's own way over the water | How it ends |
| --- | --- | --- | --- | --- |
| **Top turn** (clip 50) | edge set first, then the back leg pushes the tail away | about 90° in the push, a rest along the wave, about 145° in all | on along the wave, slowest at the top | the front leg is pushed long, the nose goes down the face |
| **Snap** (clip 49) | short and hard, shoulders thrown | 132° in 0.33 to 0.42 s | turns 60 to 75°, 4 to 5 m/s at the lip, 1 to 2 at the end | nose 45° down toward the beach, they drop with the lip and land low |
| **Slide across the lip** (clip 48) | the weight stays back | about 225° in about a second, tail first at the end | on along the wave, about 3 m/s falling to 1.5 | low; weight to the front foot; the nose swings back about 135° |

**In none of them does the surfer's own way turn back.** My first map of clip 48 called its top move a "turn back"; the owner found the mistake and the
measurement agrees with them. Clips 46 and 47 were checked again: those two are true turns back, on the edge.

How sure: the angles are read in the picture, about 10° either way. The times rest on the count of new pictures (clip 49) or on a guessed
slow motion of 3.5 to 4 times (clip 48). Clip 50's slow motion is unknown. The documents: `claude/video-ref-48` 18490d8cf, `claude/video-ref-49` a64617548 and
`claude/video-ref-50` 7524489bf, each with my review at the end.

**Why angle and speed really decide** (a sketch of the game's own fins and hull, `claude/snap-pivot` 545b1a5c, README section 4.2; not a ride): the most the
tail can slide under a surfer leaning 40° is 50° at 5 m/s, 36° at 6, 12° at 7, 8° at 8 and 6° at 9.4. So the same press slides the tail at the slow top of
the wave and can only tighten the carve at speed, lower down.

## 3. The chain on the controller

Drawn for a wave on the surfer's left; mirror the stick for the other way. L2 is Crouch, R2 Compress, and **BF** the new action's button (X; R5 and Q do the same, section 5).

| Step | Press | In the game today |
| --- | --- | --- |
| 1. Trim along the wave, or pump | L2 held, right stick a little up; pump: R2 pressed in pulses | the trim works; the pump gives no speed (G9) |
| 2. Fold low, look up the wave | R2 held | yes; the eyes go up only once the surfer climbs (G8) |
| 3. Deep bottom turn on the toe edge | left stick full toward the wave; the hand in the water | the turn: yes. **The hand: no (measured 2026-12-25).** L1 reaches for the side where the water stands higher and changes nothing in the first 1.5 s of a turn; in Compress the inside hand touches by itself with about 15 N (24 surfers on a Medium and a Big sea). The hand of clip 55 is in G13 |
| 4. Push the legs long and climb | let R2 and the stick go, together | yes, since 2026-12-17 (`?comeUp=quick`, G1) |
| 5. Nose straight up the wave at the lip | the turn itself brings the nose along the wave or a little above it; the rest comes with the press | along the wave with that switch (G1); **further up is missing (G4)** |
| 6. Turn the shoulders, set the heel edge | left stick the other way, L2 or R2 held | drawn and steered, yes |
| 7. **Weight on the back foot** | **BF**: short for a top turn or a Snap, longer for the slide | **short: built as a switch, a turn begins sooner (G2)**; the Snap, the top turn and the slide are **missing (G4 to G6)** |
| 8. Weight forward again | let BF go; right stick up for more | the trim is there, the catch is untested (G7) |
| 9. Look down the wave, fold, go on | R2 held, left stick toward the wave | yes |

## 4. The gaps

In the order I would close them. Code lines are the owner's game of 2026-12-16 (376a5dcdf) unless another is named. "Now" is that game, "next" is the next
balance, a switch on `claude/planned-lean` 6fa61c1fc. The owner's game of 2026-12-17 (43aae5e1 from 10:41 UTC) is that next balance with a quicker turn back, legs that wait for the feet and G1; since 18:52 UTC (3358c96f6) the lean into a turn is quicker too (`leanIn=quick`, under G2). Bench numbers are on the owner's straight, held Canyon wave at Big unless said otherwise.

### G0. The first turn and the way to the top (added 2026-12-23)

This one comes first: without it the surfer never gets to the place where the top turn, the Snap and the slide are made.

- **The game** (the owner's switches, Big, R2 held, full stick from 0.2 s after the stand until the nose is 45° round; four seas each; still up after 2.5 and 5.4 s):

  | Wave | Surfers | With the turn | Straight on |
  | --- | --- | --- | --- |
  | The owner's build (the swell before Codex's) | 39 | 68 %, 56 % | 82 %, 82 % |
  | `codex/snap`'s straighter swell | 35 | 66 %, 41 % | 83 %, 77 % |
  | The same with the steep part beside the foam | 33 | 58 %, 33 % | 79 %, 73 % |

  Of 420 climbs on the last one, 10 reached the steep part.
- **Why they fall:** 15 of the 24 who fall by 2.5 s on the straighter swell go over into the wave with the feet at the edge of the sole. At 10 to 12 m/s the feet have to press 10.5 to 11.5 cm out from the middle of the board to hold it over, and the sole ends at 13 cm. Any bump then needs
  more than the foot can give. On caught waves it is 24 of the 25 early falls in Compress (twelve seas), and 14 of 15 in Crouch. With a sole 2 cm longer (a test, not a cure) 48 of 54 are up in place of 37, and none is lost.
- **What a player can do now:** hold R2 all the way. Nine seconds after the stand 19 of 70 are still up, against 4 when R2 is let go after the turn (16 of the 19 fell with it let go, on 7 waves). When the wave comes up from behind, speed decides: under 6 m/s 23 of 72 are still up a second and a half later, over 7 m/s 143 of 185.
- **What turns further, but doesn't pass:** a board whose tilted bottom gets wet as a real one's does (`railWet`, built on 2 December, off). On the caught waves of twelve seas, R2 held and the stick 0.2 s after the stand, 135 of 146 are up after 2.5 s in place of 121 (better on 9 waves, worse on 1), 95 in place of 84 after 5.1 s, and the nose is 4° further round after a second and a half.
  In Crouch and standing tall it turns about 3° further and as many fall as today. With 2 cm more room kept under the feet as well, Crouch holds 81 of 88 in place of 73 and turns as far as today; standing tall that costs rides. Those counts are for surfers that don't push the water. With the push, Compress keeps no more of them up after 4 s (82 of 108 against 83, eight seas). In the stability report (order 10, `claude/wet-rail`) balance falls go from 72 to 75 of 203 rides, nine lasting rides are lost and six saved, most of the lost ones standing tall and straight on. It stays a switch, off, outside the owner's game.
- **Landing low helps in Crouch** (2026-12-23, twelve seas, 146 turns): today the body comes up 0.28 m after the landing while the held stance folds the legs again, and a light moment in the middle of the turn throws the surfer. Going straight from the landing crouch to Crouch keeps 128 up after 2.5 s in place of 116, and 113 after 4 s in place of 99, none lost, the turn the same. With surfers that push the water it is the same on four seas (4 saved, none lost). In Compress it gives nothing.
  - **It counts most when L2 is already held as the surfer stands up.** If the turn then starts at once, 45 of 54 surfers on caught waves are down after 2.5 s today, 40 of them within the first second; landing low it is 10 of 54, as many as when L2 is pressed 0.2 s later. R2 has no such trap, and it is over once the turn waits half a second. The rise before 17 December had it too.
  - **Built as the switch `?standRise=low`** (`claude/low-landing` 3af582123, order 11), off by default. With the owner's pump (L2 held from the stand, R2 pulsed; three Big seas of the owner's own waves, 360 turns) 128 are down by five seconds in place of 164: 42 saved and 6 lost. The turn is today's or a degree further.

    It misses its line by one ride in two of twelve rows: with R2 at 0.2 or 0.3 s and the stick over at once 9 and 8 of 30 are down in place of 7 and 6. There R2 folds the legs so fast that half the weight leaves the feet at 0.4 to 0.5 s, as the lean begins. (Its first form lost 19 of 180 with the stick at one second.)
  - The tables: [low-landing-2026-12-23](https://github.com/vice7770/surfing-game/tree/claude/snap-try/docs/research/stability/recorded-sea/snap/steep/low-landing-2026-12-23).
- **On the owner's new straight waves the first turn falls sooner on Medium, not on Big** (2026-12-24; six seas over both sizes didn't show it, nine seas on Medium do; [report](https://github.com/vice7770/surfing-game/tree/claude/stand-depth/docs/research/stability/first-turn-new-waves), six seas, 57 surfers on each map who turn along the wave): 12 are down within three seconds on the new map, 7 on the old one, which chance gives one time in five.
  - 39 of 66 early falls (three starts, both maps) aren't the turn's: a bad stand or white water. 19 are fast boards on Big with the feet at the edge of the sole, as above. 8 are slow boards that turn on past 90° and nearly stop. Of 17 surfers who stand up slower than 5.5 m/s, 16 are down.
  - **Medium, all nine seas, owner's start: 11 of 53 down early, none of 41 on the old map** (chance 0.001; seas 7 to 9 were ridden to check the lead of the first six). 32 of the 37 early falls come on a front under 16° at the stand. The sea floor is nearly level at that place. The wave's builder looks at the reef there next; letting the stick and R2 go together is no cure.
  - **A steeper sea floor at the stand does not cure it** (`?canyonFloor=climb`, `claude/canyon-floor` 0b72dc2dc, three Medium seas, all hands): down by 5 s 59 % today, 69 % with it, more than twice as many in white water. It stays off. **A lead:** 20 of the 37 early falls are surfers who missed their own wave and stood up on the next one (20 of 29 such surfers fall early, 17 of 136 on their own wave).
- **After the stand the balance doesn't know how low the body still is, and telling it doesn't help** (2026-12-24, [report](https://github.com/vice7770/surfing-game/tree/claude/stand-depth/docs/research/stability/stand-depth); `?standDepth=told`, ridden and closed: with L2 held at the stand 32 of 57 are down after 2.5 s, 30 today). The rise itself throws the surfer: it pushes with 1.4 times the weight, and when it ends, 0.8 s after the stand, 0.65 of the weight is left on feet that are already at the edge of the sole. It is told the legs' rest length only (`yawDepth`, `AttachedRider.ts:6322`), and the rise after the stand is a change of pose. So it takes the surfer for standing tall while the body is 21 to 22 cm lower at the stand, 12 cm at 0.4 s
  and 1 cm at 0.8 s. The living body in work had the same gap, larger, and turned late for it; for that body the true height did cure the late turn. Later in a ride the two agree within about 1 cm, and within 3 to 4 cm for 0.3 s after R2 or L2 is pressed.
  - **Ordered from this (order 15, 09:18 UTC, 24 December, the surfer track, built and ridden, see below): the rise after the stand as one path.** Today two motions lie over each other: the pose goes up 28 cm in 0.8 s while the held stance folds the legs by 19 or 30 cm. The first form of `standRise=low` let one path carry both and had the steadiest feet of all (0.84 to 1.20 of the weight with the pump, today 0.39 to 1.48), but its clock ended before the path did and dropped the body into the turn.
    The new form has a limit on the push and no end time, for every stance. Lines: no more than one more down in any row of hands, L2 held at the stand at most 15 of 57 down after 2.5 s (30 today), and the cost in turn named.
  - **Built, ridden on nine seas of each size, and with the owner since 25 December, 14:20 UTC** (`?standRise=path`, `claude/one-rise` 84bcecf1e, off by default; [the report](https://github.com/vice7770/surfing-game/blob/claude/one-rise/docs/research/stability/one-rise/SEAS.md), 89 waves of Medium and Big). It acts only when L2 is held as the surfer stands up. Down by 5 s, today and new: L2 held 219 and 174 of 356, the pump with the stick at 0.2 s 428 and 367 of 534, the pump with the stick at 1.0 s 385 and 391 of 534. Finished first turns 914 and 1,063 of 1,335. With the turn begun 1.1 to 1.6 s after the stand 322 and 283 of 648 on Big, 836 and 813 of 954 on Medium. **One weak spot, on Big:** R2 pressed slowly from 0.6 s, let go at 1.2 s, and the turn begun between 1.0 and 1.3 s, 78 and 93 of 144. R2 alone is today's ride in every number. Two forms before it are closed: one for every stance (R2 alone gained nothing) and one that ended by itself within the rise (it threw surfers on three fast Big waves).
- **The legs move too fast for a turn** (2026-12-23, bench, six seas, 44 surfers on 21 caught waves, 440 turns begun a second after the stand in Crouch, with R2 pressed, let go or pulsed around them). The body bounces on its legs, and the weight leaves the feet just as the lean comes in: with R2 let go as the stick goes over it is 0.74 of the weight 0.4 s later.
  - **With the legs at half their pace for as long as the stick is out** 276 are up after four seconds in place of 233, more on 11 waves and one fewer on 3. The pump gains most (34 of 54 in place of 22, four seas). The nose is about a degree further round and the speed is the same.
  - **When the turn starts at once it gives nothing by itself,** but it frees landing low of its weak spots (two seas, 80 turns: 48 up after four seconds with both, 45 with landing low alone, 45 today).
  - **Built as order 13** (`claude/turn-legs` e5394f282). Of its two forms `?legPace=rise` goes on: the legs rise at half their pace while the stick is out and fold as fast as today. On Big seas 1 to 3 251 of 630 surfers are down by five seconds in place of 280 (33 saved, 4 lost), on sea 13 133 of 252 in place of 158 (25 saved, none lost). **Not known yet: the same with the slow-board cure on, as the owner rides.** The numbers given here at first (97 of 300 in place of 108) were ridden with an older version of that cure than the one in their game (it acts from 7.5 m/s down and at once; theirs, eb309fe99, from 6 m/s down, and it waits after the stand and after a turn). **Ridden again on the owner's build (23:05 UTC), Big seas 1 to 3, 300 turns, down by five seconds:** today 133, `rise` 115 (by eight seconds 229 and 207; 38 better, 7 worse). The early stick with L2 held 58 -> 44 of 90, the owner's pump 15 -> 10 of 30, the pump with the front pump 12 -> 10, L2 held with R2 let go or pressed later 11 -> 11 each; **standing tall, R2 let go in the turn, 26 -> 29 of 90**, all three extra falls in the first turn while the legs are still coming up. The nose loses nothing (+2 to +3.5 degrees in the pump). **Decided:** every gain has L2 held, so the half pace is kept for that case only (the stance asked for is Crouch); every other ride is then today's to the last bit. That form is being built and goes on; `rise` stays for comparison. Then its film and the owner's word.
    In the owner's own pump with the stick from the first second 10 of 30 are down in place of 16, and the nose is 3.6° further round. One of ten rows misses its line by one ride: without L2, R2 let go together with the stick at one second (25 of 30 down by eight seconds in place of 23); kept as a known cost. Still to ride: the stick 0.2 s after the stand with the cure on, Medium, the whole suite. Then a film and the owner's word.
  - **The form being built now (23:47 UTC): `?legPace=crouch`,** the half pace only while the stick is out AND L2 is held; standing tall stays as today, number for number. The pace is chosen once, when the way up begins, and stays until the legs have arrived or are pressed down again: chosen anew at every moment, letting L2 go 0.1 to 0.3 s after R2 made the legs start upwards twice (least push on the feet 0.34 to 0.48 of the weight, today 0.35 to 0.60, `rise` 0.68 to 0.82). **Its price:** with L2 held a pulse of R2 in a turn lifts the body about 6 cm in place of 9. Two of the 210 rides with L2 held end sooner. Both are explained (below). It is not in the owner's game.
  - **The two rides that end sooner (00:35 UTC, 24 December):** sea 3 wave 13 left goes another way from the start (chance). Sea 3 wave 3 right (falls at 2.15 s, today 7.92 s) is a near miss: the slower legs were 3 cm lower at 1.5 s, that surfer leaned up to 3° further through the turn (33.4 against
    32.1° at 2.0 s), and the feet ran out at the sole's edge (128 against 126 mm of 130). The change of pace when the stick comes back is not the cause: a form that keeps the pace falls at the same moment and is out again. In 30 rides with 3 to 6 cm of the way left at that moment the least push
    afterwards is 0.87 of the weight, today 0.66. **So the form stays as built;** after the check that everything without L2 is the same to the bit it is counted on the new straight waves, then the film and the owner's word, with the price named.
  - **Counted to the end on the old waves (01:06 UTC, 24 December; `claude/turn-legs` e60ef1006):** Big seas 1 to 3, 300 turns, down by five seconds 133 today and 112 with `crouch` (the 210 with L2 held 107 -> 86; without L2 every ride is today's to the bit). Over eight seconds 44 of those 210 end
    at least 0.25 s later or not at all, and 8 end that much sooner; six of the 8 are falls on a slow board long after the turn that today has too, 0.3 to 1.9 s later. The board isn't slower for it: -0.04, +0.03 and +0.21 m/s at 4, 5 and 6 s (pairs still up in both). The count on the new straight waves decides.
  - **Counted on the owner's new straight waves, and closed (04:27 UTC, 24 December; counted again by the coordinator from the raw rides):** Big seas 1 to 3, 13 waves, L2 held, down by five seconds 99 today and 92 with `crouch` of 182 (5 lost, 12 saved); by eight seconds 146 and 139; 28 rides better
    and 11 worse by the project's rule. **The owner's own pump gains nothing (12 and 12 of 26)** and pays: its lift goes from 10.9 to 6.5 cm. With the front pump at 1.3 s it is 12 and 9. The boards are faster there (9.0 against 7.6 m/s as R2 is let go) and the first turn fails as often (46 and 44
    %). A rule that keeps today's legs at speed was checked on the finished rides only: it takes away losses, but saves no pump, so it was not built. `legPace=crouch` stays a switch on `claude/turn-legs`; it is not in the owner's build. **Open it again** when the first turn's falls have a cure of
    their own: both work on the same rides.
  - **What a player can do now:** press R2 together with the stick. Let go as the turn starts, or pressed 0.2 s before it, 26 of 54 are up after four seconds. With L2 alone it is 35, with R2 pressed together with the stick 38 (four seas).
- **The white water behind the surfer:** on about a third of the caught waves the wave has broken on both sides behind the surfer within three seconds of the stand. Turning away from the nearer white water is the better choice (78 of 100 up after 2.5 s, against 62 turning toward it).
- **More surfers reach the steep part by riding straight until the white water is near and then turning away from it:** 19 of 75, against 6 of 180. They arrive at 2.8 m/s and none is up two seconds later.
- **Not every stand is on a wave.** On 29 of 102 the board is slow, behind the crest or half out of the water as the surfer stands. When they then steer, 80 to 97 % are down within 2.5 s, whatever the board. December's live test found the same, and a later cue only swapped these falls for no stand (3.9y).
- **Ruled out** (the same tests): the hand in the water (it hardly touches), less lean at speed and less room asked of the feet (steadier, but about 10° less turn), the rounded rail (it swings), and the right stick held back or forward in the turn.
- **Where:** [`claude/snap-try`, first-turn-2026-12-23](https://github.com/vice7770/surfing-game/tree/claude/snap-try/docs/research/stability/recorded-sea/snap/steep/first-turn-2026-12-23).
- **The test:** on seas not used to build it, as many up five seconds after the stand with a turn as riding straight on, and no less turn than today.

### G11. The slow board after the turn (added 2026-12-23)

Out of order on purpose: after the first seconds this is what ends most rides.

- **The surfer:** a real one bogs too when the board runs out in front of the wave. But they stay on their feet until it stops, or until the wave picks them up again.
- **The game** (one turn to 45° on Big and Medium, the stick let go; the owner's switches, surfers that push the water): the board glides on the flat in front of the wave and loses 1.2 to 1.5 m/s each second. Of 261 such rides on 42 waves 46 in 100 are up after five seconds and 20 after ten.
- **Why:** the surfer goes over long before the board stops. It still does 3.7 to 4.2 m/s through the water (about 5 over the ground, 18 km/h on the screen). Two things meet:
  - **The board gets soft.** As it comes off the plane and sits on its tail it rolls three to four times as easily as a fast one, about 7° for each centimetre the feet press off the middle. Past about 7° of lean the feet can't bring the surfer back (order 12; the same in the orchestration's own rides).
  - **A smaller lean isn't answered** with the stick centred: the feet use 1 to 2.5 of their 13 cm, and the lean grows by 5 to 6° every 0.3 s. Both balances do it. December knew the end of it from the older balance (3.8f, 3.8h and 3.8i: "the board crawls") and left open whether a lean asked for could still save it.
- **The cure:** on a slow board (under 6 m/s through the water), with the stick centred and the turn over, the surfer stands square to the water and answers a small lean at once. On the same rides 60 in 100 are then up after five seconds and 29 after ten; 110 last longer, 5 shorter. The turn is today's.
- **What it cost at first:** the first version acted sooner and kept 63 in 100 up after five seconds and 33 after ten. But on small waves it stood the surfer up while the turn still ran on, and after 4 s the nose was 5 to 6° less far round. The owner wants balance and turn, so the gentler one was taken. *(Until 06:10 UTC this entry gave the first version's numbers and said that the turn was the same.)*
- **In the owner's game since 23 December, as a switch** (`?slowBoard=square`, order 12, law eb309fe99; their build `claude/ride-look-legs` 0e0ff70da): "yes put the slow board in the game", to be turned on and off. The row "Stand square on a slow board" in Settings > Gameplay does that from the next ride; without the switch in the address the game rides as before and has no row. It rides as the bench does, row for row.
- **The stability report (203 rides to five seconds, one second of turn begun a second after the stand):** balance falls 72 → 70, the wave's 20 → 20, still up 111 → 113, three saved and one lost. All of that gain is on Medium. On Big it comes later: 39 of 135 are up after eight seconds in place of 30. The turn is today's.
  - The one lost ride is on a test wave, in Crouch, straight. Both surfers go down at 4.85 s, as the board stops under them. Today's then lies on the board until 5.4 s, so the report counts five seconds as lasted.
  - With the owner's pump, the back foot, the front pump and Compress let up (290 rides on six seas, after a turn standing tall) 133 are down by five seconds in place of 136, and the turn is today's. The new Snap isn't ridden with it.
  - One more ends half a second sooner after the five seconds (Medium, 6.5 → 6.0 s). Of the 177 rides on the Canyon 82 last longer and 5 end sooner, to eight seconds.
- **What it can't do:** keep up a surfer whose board has stopped. With the cure the surfer hardly leans, and the board sinks from under them at about 3 m/s over the ground. The owner has ruled on that one ("Physics decides", 2026-12-02). The slope decides who is saved. Of the boards that slow to 4.5 m/s through the water on 6° of slope or more, 21 of 39 surfers are up two seconds later with the cure and 6 of 30 today. Under 4° it is 2 of 19 and 0 of 20 (Big, Compress, with the push).
- **What a player can do:**
  - Let the stick go when the nose is about 45° round. It runs on by itself, and past 60° it runs on into the wave and the speed is gone (mean time up 6.3 s let go at 45°, 5.7 at 55°, 4.6 at 65°, 3.7 at 75°). Then hold R2.
  - Today half a stick toward the beach on a slow board helps a little (6.4 → 7.0 s, 32 rides on 7 waves). With the cure it doesn't: leave the stick alone.
  - The right stick forward on a slow board does next to nothing (0.1 s).
- **It stays out of the take-off** (since 06:18 UTC): from the stand on it waits until the stick has been out once or the board has done 6 m/s. Before, it moved the lean by a degree while the board was still speeding up, and one turn of the stability report fell for it. Turns begun a second after the stand gain as well (Medium, 84 rides: 4.8 → 5.3 s, 24 longer, 1 shorter).
- **Tried and left out:** the weight 12 to 20 cm toward the nose while the board is slow. It gave 0.3 s a ride on top of the first version and gives nothing clear on top of this one (102 rides). And letting the balance read the slow board's own numbers in place of those at 6 m/s (`plantFloor` 5 and 4.5). By itself it helps a little on Medium (5.7 → 6.0 s) and with the cure it does harm (7.0 → 5.5 s; 36 rides on one sea).
- **Where:** [`claude/snap-try`, after-the-turn-2026-12-23](https://github.com/vice7770/surfing-game/tree/claude/snap-try/docs/research/stability/recorded-sea/snap/steep/after-the-turn-2026-12-23).
- **The test:** no more balance falls than today in any group of the stability report, no lasting ride lost, and the same turn. *(23 December: met on the Canyon's six seas; missed on the test wave by the one ride above.)*

### G1. Standing up out of the bottom turn, so that the nose points up the wave at the lip

- **The surfer:** all three lessons. They push both legs long while the hand is still in the water (clip 50, 12.4 to 14.8 s, "EXTEND") and stand nearly upright by the time
  the nose points up the face (15.9 s; clip 49, 14.4 to 16.1 s). At the press the nose is 145 to 180° round from straight in (180 is straight up the wave; worked out from the angle in the picture for a face of about 45°).
- **The game:** the rides that get through reach the top with the nose at 82 to 88°, along the wave, at 4.5 to 5.8 m/s (the line our bench steers: about 70°, held). Steered further up, the board does
  go: of 72 rides 54 pass 100° and 38 pass 140°. **None is still up a second after 140°.** As they pass 100° the surfer still leans 39° into the wave, though the stick
  is already the other way, and the board spins on by itself at 110 to 150° a second (next).
- Letting R2 go on the way up makes it worse: 15 → 7 of 36 rides then still come round to the other side at the top (next). Out of Compress the legs rise at 0.6 m/s at most, so half a second.
- **Standing up in the middle of a hard turn** is slower than the real thing: 0.55 s from Compress to tall (the movement score: 0.70 s), in the filmed turns 0.2 to 0.3 s, and late in the turn. With the legs' rule of G9 it is 0.72 s there, with a ride or two
  fewer lost to it. So the quick push has to come as the board climbs and the feet have load to spare, not earlier.
- **Why** (measured on 2026-12-17, `recorded-sea/measured/README.md`, section 31, on `claude/measured-answer`): with the stick and R2 let go, the legs come up while the body still leans 40°. The body gets half as long again, gravity pulls it down harder, and the push that should stand it up turns it less than half as fast.
- **Built on the bench, on top of the next balance and G9's legs:** letting the stick and the stance go together stands the surfer up. The lean comes back first, and the legs come up once it is 12° or less. Of 112 starts 83 get upright, after 0.4 to 0.6 s. With the next balance it is 30, after about 1.2 s, and in the game now 22.
  Let go with the nose 62° round, 18 of 25 are still up 1.1 s later, against 10. The thumbs may be 0.15 s apart. The stick may go the other way at once: 11 of 14 are then still up two seconds later, against 2 (next). With the stance held nothing changes.
- **The price in speed** (corrected on 2026-12-17; this page gave 0.9 to 1.5 m/s, which is what the *board* loses as it comes in under the surfer): the surfer is 0.2 m/s slower half a second after the let-go, level at 0.6 s and 1 m/s faster after a second (56 starts, `claude/recorded-sea` SEARCH.md section 52).
- **What it doesn't give:** the nose well up the wave. Upright with the nose past 80° in 21 of 25 starts (next 15 of 25, now 6 of 26), past 100° in 7 (next 6, now 4). This wave is 2.2 m high and 19 to 20° at its steepest. A board that only follows its rail can come back with it from about 120° at most, so the lessons' 145 to 180° have to come from a steeper face or a tail that lets go (G4 to G6): the press by itself doesn't give them (G2).
- **The test, restated on 2026-12-17:** with the stick and the stance let go when the nose is about 60° round, the surfer is within 15° of upright with the nose past 80°, at 4.5 m/s or more and 1.5 m or more ahead of the crest, within 1.2 s, in three of four starts. **Passed, on the bench and by the built switch, 21 of 25** (2 of 25 without it). The old test (nose past 140°, still up two seconds later) asked for the press as well.
- **Built as the switch `?comeUp=quick`** (`claude/come-up` 43aae5e1, off unless asked, only with the next balance), reviewed and accepted on 2026-12-17 (`claude/recorded-sea` SEARCH.md section 52). It rides as the bench does (384 of 384 rides). With the package of the next balance 72 of 100 starts are upright within 0.6 s (0 without it) and 65 still up after two seconds (28).
  It also ends the turn: let go at 46, 53, 62 or 70° the nose goes on to 62, 74, 94 or 119° and the board keeps that line; 23, 20, 17 and 5 of 25 are then up after two seconds with nobody steering. So the later the let-go, the sooner the next move has to come.
- **The movement score can't see it:** none of its moves lets go of the stick and the stance together in a turn. It needs a move for the lessons' fourth step.
- **Beside clip 52, picture by picture (2026-12-24, `claude/human-moves`):** 0.38 s after the deepest moment the clip's knees are open to 122/110 and 143/123° (front/rear), the hips stand 70 and 78 cm over the deck and the trunk is 26 and 22° from upright, while the board still comes round. Ours in the owner's game, on a Big reef wave: knees 70/63° with R2 and 93/81° with L2, hips
  52 and 62 cm, trunk 37 and 44°. Two turns of the clip, one ride a stance; knees ±15°. That is the ride's rule, not the drawing: the legs wait for the lean, and legs that open earlier pulled the body down (above). The drawing cures what is its own: the rear arm that should go to the tail, the head that should look up the wave, the rear shin that lies on the tail.

### G2. The press itself: weight on the back foot, as an action

- **The surfer:** the hips go back over the fins at once, the back knee bends, the front knee comes to the chest (clip 49, "WEIGHT ON BACK FOOT"; clip 50, "DRIVE THROUGH BACK FOOT").
- **The game:** R1 is a stance, and it does five things at once: it asks for 85 % of the weight on the back foot (`AttachedRider.ts:1053`, `:8002`), takes the crouch, Compress and the
  trim away (`:3775` to `:3788`), asks a tighter circle (`:4803`), turns the shoulders by itself toward straight up or down the face (`:6075`), and takes the new balance's hand off
  until half a second after it is let go (`waterPicture.ts:61`, `:526`).
- **And the weight comes late.** At the top of the wave (18 rides now, 20 next): 48 % on the back foot at the press, 50 % after 0.2 s, 60 % after 0.4 s, 70 % after 0.8 s. Only 10 of 18 and 7 of 20
  rides reach 80 % within a second and a half. The order waits 0.10 s and the muscle 0.05 s (`standingBody.ts:71`), and the body has to be carried back first.
- Inside a bottom turn R1 makes the board turn **less**: 8 / 21 / 23° after 1 / 1.5 / 2 s against 18 / 36 / 35° with R2 alone (32 matched pairs, next).
- **How long it is held decides who stays up** (counted by the surfer track, `claude/recorded-sea` SEARCH.md section 49, and again by me). Still up 4 s after the turn at the top begins: now, of 18 rides, 3 with R2 alone, 5 with R1 for 0.25 s, 4 for 0.5 s, 3 held until the
  nose is down; next, of 20: **13, 12, 6, 3**. So a short tap costs about nothing and a hold costs most rides. Today's R1 also gives the surfer back to the old balance until half a second after it is let go; whether that is what throws them isn't tested.
- **Built on the bench, on top of the next balance, G9's legs and G1** (2026-12-17, `recorded-sea/measured/README.md`, section 32, on `claude/measured-answer`): the weight goes 0.15 m back, wherever the stick is, as long as the button is held, in any stance. The balance stays in charge and is told half of the move. With it the trunk winds up and lets go by itself.
- **What it gives:** a turn that begins about 0.3 s sooner. In the first second the nose comes 28° round in Compress instead of 19, 34 in Crouch instead of 17 and 23 standing tall instead of 11. After a second and a half it is no further round. Of 831 starts 545 stay up for two seconds with the press and 545 without, three quarters of them on recordings it had never seen.
- **How long:** up to half a second it costs nothing. A whole second threw a quarter to a half of the rides: the nose comes up, the board rides on its tail and the balance loses it.
- **The cure is the surfer's own** (2026-12-17, 10:37 UTC; `measured/README.md`, section 33): the weight goes back only as far as the nose stays low, all of it with the nose 2° above the water and none from 8° on. A whole second is then as safe as no press: of 831 starts 550 are up after two seconds, 545 with nothing pressed and 387 before. The nose is 26° round after a second in Compress, 27 to 29 in Crouch and 21 to 22 standing tall, up to 4° less than before, and 20° round 0.20 to 0.25 s sooner than without the press.
- **At awkward moments** it cost rides as built, and doesn't with this rule (down three seconds after the stand, nothing pressed / as built / now): in each pulse of the owner's pump 8 / 36 / 8 of 36, right after the stand 24 / 41 / 24 of 108, five times a second 24 / 44 / 24 of 108. In the first 0.8 s after the stand the button does nothing yet; held on, it starts then. What is left: standing tall a press in the middle of a turn costs 5 to 7 of 54 rides, in Crouch one that begins 0.4 s before the stick 9 of 50.
- **The back leg's own push** was tried with it (the legs stretched for 0.35 s in the turn): no further round, and more falls in Compress. A push of each leg by itself isn't in the body's model, which has one leg force shared between the feet.
- **The test** (80 % on the back foot within 0.2 s of the press and back within 0.2 s of the release; the legs' depth unchanged by it; with the stick centred the board slows and does not turn): **partly passed.** The weight takes 0.3 to 0.5 s to get there (65 to 70 %) and 0.4 to 0.6 s to come home. Quicker moves threw the surfer. The depth is unchanged and the board doesn't turn. It hardly slows either (G3).
- **What was wrong, and the cure** (the surfer track, `claude/recorded-sea` SEARCH.md sections 55 and 56; the orchestration, `measured/README.md` section 34): all of the starts above are turns back after a climb. In a first turn, with the board straight down the wave, a press with the stick threw the surfer: Crouch 9 → 32 of 50 down within 2 s, standing tall 10 → 27 of 52. The plan's freed prices swung the board the wrong way first, and the weight at the back brought the nose round faster than the lean can hold at 9 to 11 m/s. Now the plan keeps its prices, and the weight goes back only as far as the nose and the speed allow: all of it up to 7 m/s, none from 9 on. Crouch 9 → 9, standing tall 10 → 11, Compress 16 → 16 of 100.
- **What it is worth now:** a turn begins about 0.15 s sooner, nearly all of it from the quick lean. The weight adds 3° after a second in Compress and 1° in the others. A whole second is as safe as half of one. In a first turn the weight hardly moves (under 2 cm in 61 of 72 presses), because those go at 8 to 11 m/s.
- **What it still costs:** the quick lean throws 7 of 102 surfers in a first turn when the board passes 11 m/s within 0.6 s of the stick (none of 118 at 8 to 11 m/s at that moment). As the stick goes over those boards do 9.4 to 10.8 m/s, so the speed at the press doesn't tell them apart. Compress on Practice keeps 17 to 18 of 46 turns back up instead of 22.
- **Its quick lean without a button** (2026-12-17; `measured/README.md` section 35 and `water-picture/BRIEF-9.md` on `claude/measured-answer`): the switch `?leanIn=quick` (`claude/lean-in` 4249ff4e1, built by Codex, checked by the orchestration) gives every turn in Compress twice the pace into the lean and every turn in Crouch one and a half times; standing tall stays as it is. The nose is 26° round after a second in Compress instead of 19, and 23° in Crouch instead of 19. Of 2084 test rides 389 are up after 8 s instead of 348. A two-second hold goes further round and stalls sooner. With it the press adds little in a fast first turn. **In the owner's game since 2026-12-17** ("Yes, put it in", about 18:51 UTC).
- **Next:** the switch `?backFoot=press` on X, R5 and Q is built and reviewed (`claude/back-foot` 635a2a962). The owner has it on film since 2026-12-17, beside the quicker lean. The Snap, the top turn and the slide (G4 to G6) need the nose up and a slower board, and start from this press.

### G3. The stall

- **The surfer:** weight back on a flat or slow board sinks the tail and brakes it. None of the three lessons shows it; it is what the press should do without an angle.
- **The game:** the tail's drag is there (`hullForces.ts`). On a face R1 alone also turns the shoulders, so it isn't straight.
- **On the bench** (corrected on 2026-12-17, 07:16 UTC; `claude/recorded-sea`, SEARCH.md section 53) the brake is there once the weight goes far enough back, but the surfer can't stand on it. After the climbs of 60 to 80°, held for a second, 0.30 m takes 0.9 to 1.5 m/s off the surfer in two seconds. But the board rolls into the wave and throws about half of those whose nose points along it (60° or more: 22, 20 and 16 of 63 stay up in Compress, Crouch and standing tall, against 44, 44 and 32 with nothing pressed).
  With 0.15 m, 38, 39 and 25 stay up, and the surfer is only 0.2 to 0.4 m/s slower. So the press takes 0.15 m. With the nose held low (section 33) 0.15 m slows the surfer by only 0.04 to 0.13 m/s, and 0.30 m by 0.1 to 0.3, but a press of 0.30 m that begins just before the stick goes over threw 21 of 54. Near straight in (10 to 30° round), 0.30 m is safe and hardly slows; at 55 to 60° it slows by 1.0 to 1.2 m/s and 11 to 12 of 14 stay up. Between 30 and 55° nobody has ridden it.
- **Missing:** a balance that holds the board's roll with the weight 0.30 m back. Its picture of the water was measured with the surfer in the middle.
- **The test:** a straight press slows the board and lets it run again, without a spin. **Not passed:** no spin, and hardly any slowing at the 0.15 m that is safe.

### G4. The top turn

- **The surfer:** clip 50. Edge first, then the back leg: the nose goes from straight up the wave to along it, rests there, then down the face.
- **The surfers of clips 53 and 54:** about 90° in 0.17 to 0.3 s in the quickest part, 210° in 0.6 s in all, on a wave about 60° steep beside the white.
- **The game:** at the top the nose comes round 50 to 80° in 2.5 s; 0.4 s after the stick it has turned 10 to 16°.
- **Why the press alone doesn't do it** (section 32): the surfer's own way turns only as fast as the lean allows, 59° a second at 35° of lean and 6.7 m/s, after 0.3 to 0.5 s to cross over. More lean or more weight back brings the way round at 80° a second in some rides, and those don't come up again. The order has to come about 5 m ahead of the crest: at 3.4 m an ordinary turn back already falls in 14 of 24.
- **What it needs:** a steeper face, such as the steep part beside the foam (the lessons' faces are about 45°, this one 19 to 20°), or a tail that lets go (G6).
- **The test:** 90° round with the surfer going on along the wave all the time, and still up four seconds later.

- **Where it stands since the night to 30 December 2026** (`claude/top-turn`, `claude/wall-glide`; in the test version, not in the owner's game): with the mended board, the hips back over the rear foot and light feet at the top the turn is as quick as in the quick half of the clips (highest nose to 45° below 0.4 to 0.7 s, clips 0.27 to 0.65), counted from above. **Seen from the beach it stays flat:** the nose rises 9 to 21°, in five turns of the clips 30 to 58°. The reason is the place. The turn happens where the water slopes 10 to 13° (second low turn) or some 24° (first one), while unbroken water over 30° stands 15 to 25 m further along the wave than the surfer gets in the same time. So the way to the steep part comes first (G0), then the turn on it.

### G5. The Snap

- **The surfer:** clip 49: 132° in 0.33 to 0.42 s, so 320 to 400° a second; their own way turns about half of it.
- **The game:** the quickest tenth of a second is 80 to 128° a second with R1. Holding R1 until the nose is down brings 12 of 20 rides round, against 18 with R2 alone (next). A second after the nose
  is down 5 of them are still up, against 13.
- **A thrown trunk isn't one** (section 32): the shoulders thrown round with all the strength turn the nose 37 to 65° by 0.6 to 0.8 s, and it swings back to 25 to 30°. The fins never let go and nearly all fall.
- **Why not yet** (2026-12-17, 19:35 UTC; `claude/snap-why`, [`recorded-sea/snap/CHECK.md`](https://github.com/vice7770/surfing-game/blob/claude/snap-why/docs/research/stability/recorded-sea/snap/CHECK.md); Codex's experiment, checked): the surfer's own way bends only as hard as the water pushes through the feet (push times the sine of the lean). At 5.5 m/s, 65° in 0.4 s takes a sideways pull of 1.6 times the weight. Near the lip a ride's best moment gives 0.2 to 0.3, the best tenth of the rides 0.55 to 0.65, because the feet get only about 0.8 of the weight there.
  With the fins taken away the nose does come 90° round, but the surfer doesn't follow and is down within two seconds. No arm of 26 gave a Snap, from mid-face (7.5 m/s) or from 2.3 to 3.4 m ahead of the crest.
- **Closer on the steep part beside the foam** (2026-12-22, Codex, [`codex/snap` CATCH90.md](https://github.com/vice7770/surfing-game/blob/codex/snap/docs/research/stability/recorded-sea/snap/steep/CATCH90.md), the main counts checked; switches there, off by default): from a face of 35° the shoulders lead for a moment after a short press of R1, then the weight goes forward as the stick is centred. In the best turn the nose comes 93° round and the surfer is up five seconds later, their own way 57° round when the nose passes 90°. It takes 0.70 s, the tail doesn't slide as a Snap's does, and it works on one approach of eleven, with four timings of the press.
- **Ridden again on the owner's machine** (2026-12-22, the orchestration; [`claude/snap-try` README](https://github.com/vice7770/surfing-game/blob/claude/snap-try/docs/research/stability/recorded-sea/snap/steep/try-2026-12-22/README.md)): the turn is real. On the processor's sea it comes out the same to the last digit (93.1°, up past five seconds), on the game's own sea 90.9°. On that wave no button gives 90° and a fall after 1.95 s, and today's Snap 85° and a fall after 1.97 s.
- **But the surfer hardly ever gets there.** On four seas nobody had tried, 70 surfers stood up and made 420 climbs. 10 climbs reached the steep part, and nobody but the surfer on the known wave was up five seconds after the turn back. So the climb comes before the Snap (G0).
- **What it needs, in this order:** a face near the lip as steep as in the lessons (about 45°, against 17 to 19° here) with the surfer on it, then a tail that lets go (G6), then a balance that catches the slide. On the steep part the turn is bigger and the surfer can stay up (above), but it is still too slow and the tail doesn't let go.
- **The test:** 120° inside half a second, the surfer's own way turning about half, and as many rides up four seconds later as with R2 alone.

- **The button since the night to 30 December 2026** (test version, `?snapMove=light`; `rhythm` is the calmer form): from the button on the legs come up and the hips go 18 cm toward the tail; from upright until 30° over the new side the feet carry about a third of the weight; then the legs take the drop. Numbers in `docs/research/stability/top-turn/README.md` on `claude/top-turn`; the place is what misses, see G4.

### G6. The slide across the lip

- **The surfer:** clip 48: the tail lets go and slides along the lip, the nose comes round about 225° and the surfer goes on the first way.
- **The game:** the tail never lets go. The largest slide in a turn at the top is 16 to 21° now and 7 to 16° next, and the fins let go at 18° (`finForces.ts:37`). It is past 18° for less than 0.1 s.
- It was had once, by accident, on flat water with the old surfer (2026-11-03): the board pivoted about the rider at 200° a second, stopped, swung back and threw them.
- The fins don't know about air in the water either: in foam they grip as in clean water (`finForces.ts` has no aeration).
- **With the fins taken away** (2026-12-17, on the bench only) the tail does slide, for about 0.2 s past 18°, but the nose runs ahead of the surfer. While it slides with the weight 0.30 m back, the hull's push sits 0.42 m from the tail, right under the surfer, so the hull doesn't turn the board by itself.
- **The test:** 180° or more round while the speed along the wave never passes zero, and up two seconds later.

### G7. The way out: the fins catch again

- **The surfer:** clip 48: low, then weight onto the front foot and long legs, and the nose swings back about 135°. Clip 50: "EXTEND FRONT LEG".
- **The game:** can't be tried until there is a slide. The fins' law has no memory, so they grip as soon as the angle falls under 18°.
- **The test:** from the slide, letting go brings the nose back to the first way with no dead stop and no whip.

### G8. What is drawn

Drawn only, no effect on the ride:
- **Eyes on the lip before the climb.** The drawn head leads a turn, but it looks up only as much as the surfer is already climbing (`HumanoidRig.ts:2770`). The lessons look up while still low in the bottom turn.
- **Two legs.** The physics has one leg for both (`AttachedRider.ts:6385`). In the lessons the back leg pushes while the front knee folds to the chest, then the front leg pushes long. In clip 48 the front foot leaves the deck for a moment; ours never does.
- **The back hand in the water** at the end of the bottom turn while the legs push long, and the back arm over the head through the turn at the top (this one is drawn already).

### G9. The pump

- **The surfer:** clip 48, "LITTLE PUMP FOR SPEED".
- **The game:** L2 held and R2 pulsed adds nothing: 0.0 to 0.12 m/s. And one quick pulse in the middle of a hard bottom turn throws the surfer, early in it most: 23 of 32 down within 1.2 s with the next balance, 7 of 32 now, 2 and 3 without the pulse.
- **The cause of the throws is known and cured on the bench** (`claude/measured-answer` 7b9d3316, measured/README.md section 30). The legs fold and rise faster than the feet can bear, so the board's edge is let go. **Built as a switch on 2026-12-17:** `?legPace=feet`
  (`claude/face-push` c951ecc1), the legs wait for the feet, off unless asked. Of the rides that stay up with R2 left alone, the pulse throws 1 of 24 with the next balance, where today's legs throw 15, and 1 of 29 now, where today's throw 4. The pump riding straight is as it was. Why the pump gives no speed is known since 26 December (`docs/research/stability/pump-books` on `claude/one-rise`): the legs take 60 to 80 J from the body as they bend and give 77 to 84 J back as they stretch, because the feet are about equally heavy both times. That leaves 2 to 15 J, 0.003 to 0.02 m/s a pump. The face curves too gently for our pace across it, and from L2 to R2 the legs move only 10.5 cm. In the first turn a pump costs no speed either, but on Big it costs twice the falls (85 of 159 down after five seconds, 43 with L2 alone). What brakes in Compress is the inside hand in the water (0.4 m/s in Medium’s first turn, on Big only where it touches); keeping it dry saves no ride.
- **The test:** faster at the same height on the wave after three pulses, without L3.

### G10. The foam's push

- **The surfer:** at the end of clip 48 they come round in the foam and go on with it.
- **The game:** in the rides of a steering surfer, strong foam from the side throws them in 18 of 21 hits. The wave's own roller pushes, the extra froth only brakes.
- **The test:** first measure which way the foam pushes a board lying across it, then decide.

### G12. The roundhouse with the turn at the breaking top (added 2026-12-23)

The owner's question of 12:24 UTC, about clip 51: "tell me if the game supports this round ouse top of the wave break, that its done in the video". **Not yet.**

- **The surfer:** clip 51 ([the reading](https://github.com/vice7770/surfing-game/blob/claude/video-ref-51/docs/research/new-rider/3.9/video-ref-51-roundhouse-cutback.md)). Out along the wave, then 180° back to the foam in 1.1 s, on edge all the way. Straight up into the breaking top, 180° round there in half a second, and down with the foam. The eyes, the arms and the shoulders go first, then the hips, then the board.
- **The game** ([`claude/canyon-above`, 144 rides](https://github.com/vice7770/surfing-game/tree/claude/canyon-above/docs/research/stability/roundhouse-2026-12-23); the owner's build and switches, Big, three seas, ten waves, 36 starts): 26 turned back, 15 got the nose 60° past straight toward the foam, 10 turned the stick again at the white water, and 1 came round and rode on. That one took 4.6 s for the turn back and 1.6 s for the turn at the foam.
- **Where it fails:** six of those ten were down within half a second of the second turn's start. The board lies across the wave, the surfer leans about 40° into the turn back, and the foam comes from the side. R1, L2 or standing tall at the top don't help.
- **What it needs, in this order:** a steep wave (the face is about 20° here, so the top is some 5 m behind the surfer; in the clip it is right above them), the climb into the top with the nose up (G4), the quick turn there with the tail letting go (G5, G6), and foam that carries the board down (G10). The first is on its way: the owner's order of 12:32 UTC for a straight wave with a bigger reef and a very steep part.
- **The test:** on three seas the nose goes from 60° one way to 60° the other in under 1.5 s, the board touches the white water in the upper half of the wave and is back at straight within a second. The surfer is still up two seconds later, in one start of three.

**Set aside by the owner on 2026-12-23, about 13:26 UTC:** "what i want from the video is not the turn into the foam". G13 comes first.

### G13. Straight up the wave with the board standing, then a sharp turn at the top (added 2026-12-23)

> **Where the owner's rides are (24 December, 11:03 UTC):** the Canyon's very steep part begins about 48 m along the wave from the owner's start. In stored rides, held along the wave from 1.0 s, 5 of 102 on Big get that far and none of 129 on Medium gets 30 m. The count on the steep part itself therefore has a second start at the reef's corner beside the owner's own. **What came of it (25 December): from that second start too our surfer comes too slowly; see the last point of this section.**

> **30 December, 05:16 UTC, with the mended board and the new Snap** (test version, nothing in the owner’s game). The turn at the top comes round only with speed: under 4 m/s through the water at the highest nose 1 of 48 throws, from 4 m/s up 38 of 90 (Canyon, four waves). In the Wave Pool the water stands at 53 degrees under the board, but the surfer passes there at 2 to 3 m/s: 1 of 125. At the reef’s corner the wall stands up from 10 to 39 degrees in 0.23 s under the surfer: 171 of 171 fall. With the nose held 28 to 40 degrees below the wave’s line the surfer runs 48 to 55 m along on Big and does get there. Still open: a wall that stands from the beginning (the steep test wave, being ridden), and the foot of the steady 30 degree faces.

The owner's question of 13:33 UTC, with a still of clip 51 at 16.90 s: "I need to know if we have a sharp enough wave and the movement of the surfer that allows for this trick to happen. See the image how the board is standing pointing up, and then the surfer quickly turns". **Not today, for both reasons.**

- **The surfer in the clip:** the board stands 65 to 90° up at the lip, about 80° in the still. From nose up to nose at the beach takes about half a second (some 360° a second). The surfer hangs over the drop, folded at the waist; the shoulders turn 110° in 0.28 s and the board follows about a quarter of a second later.
- **The wave in the clip:** 2.4 m high; beside the foam the low third 15 to 35° steep, the middle 50 to 75°, the top 85° and more (the middle and the low third are estimates, ± 20°).
- **Our waves:** the Canyon 22 to 26° at its steepest under a board (144 rides, Big, three seas); its steep part of December (`canyonPocket=on`, not in the owner's game) 34 to 41°; the Wave Pool's Peeling tube 48° in the last moment before the lip falls, 26° a second earlier.
- **Our surfer:** in those 144 rides the nose pointed 15° up at most, 0° in the middle one. A board on the water can't stand steeper than the water under it. The turn at the top: the quickest tenth of a second is 80 to 128° a second in the owner's game; Codex's new Snap turned 93° in 0.70 s on a 35° face.
- **Not known yet:** what our surfer does on a wave that is steep enough. Being tested on a test wave with the clip's shape at 22, 40, 60 and 80° (`claude/vertical-turn`).
- **Tested, 14:11 UTC** (`claude/vertical-turn` 598ed9251, a straight test wave 2.4 m high, equally steep all along; 1,340 searched rides a steepness, the owner's switches):

  | Top of the face | Nose up, most | Turned back | Still up on the face 1 s / 2 s later |
  | --- | --- | --- | --- |
  | 22° | 42° (near the crest) | 869 | 204 / 32 |
  | 40° | 21° | 693 | 11 / 3 |
  | 60° | 26° (at the foot) | 210 | 0 / 0 |
  | 80° | 32° (at the foot) | 211 | 0 / 0 |

  So a steep wave alone doesn't give the trick. On 80° two thirds fall low (half of those between 9 and 31 % of the height), where the slope under the board goes from 0 to 25° in a quarter of a second and the feet end at
  the sole's edge; in the other third the lean of the bottom turn runs on and the body ends in the wave. The balance takes its upright from the world, not from the wall that is coming.
- **Tested fairly, 15:13 UTC** (`claude/vertical-turn` d454388c8; the steep part only in a strip beside the foam, the surfer coming down with speed; searched rides on a 2.4 m wave, counted again at review):

  | Who rides | Rides | Board past 60° up in the upper half | Most | Turned and rode on |
  | --- | --- | --- | --- | --- |
  | today's surfer | 4,440 | 0 | 54° | 0 |
  | a surfer whose balance knows the wall 0.3 s ahead | 2,160 | 186 | 87° | 0 |
  | the board under a surfer who can't fall (test only) | 2,190 | 550 | 83° | 19 for 0.75 s |

  **So hull, fins and water can do it; today's surfer can't.** The surfer meets the wall with speed and keeps leaning toward it. With the balance's upright taken from the water a moment ahead the board stands as in the still, and half a second
  later the surfer falls: at the lip the feet carry almost nothing, and what turns the board there is still open. On an ordinary 22° test face the same change made 141 of 334 rides longer and 12 shorter. It is close to a road closed
  three times (the water's slope as a sense); the look ahead is new. Next: the same on the Canyon with the stability report (`claude/sees-wave`), and the light moment at the lip.
- **What turns the board at the top** (15:38 UTC, `claude/vertical-turn` aaa77a667; measured on 198 clean rides of the board alone, then worked out on paper for our surfer): the water does. Of 111° in half a second the fins give 86, because the
  board lies across its own way and swings round like a weathervane while that way turns down the face; 92 % of the fins are still in the water. A surfer's shoulders can add enough only if they are thrown into the turn BEFORE the board goes
  light, for 0.2 to 0.25 s with half the weight or more on the feet; a throw that begins in the light moment gives 20° and swings back. The clip does the same: shoulders 110° in 0.28 s, the board a quarter of a second later.
  Still open: just before the light the push comes from 52° beside the deck's up, and feet can hold 42 at most, so the surfer has to arrive in line with it.
- **Tried, 17:09 UTC** (`claude/vertical-turn` b9c6e6918, 9,807 rides with a surfer who sees the wall coming): none goes up, comes round and rides down. Three of four climbs are at the edge of the feet 0.3 s before the highest nose, the body a third of a metre beside them; the throw changes the board's swing by 2°. **Not shown any more** (corrected 18:26 UTC): the test told the surfer "flat" as soon as the look ahead passed the crest, a jump of 46° a quarter of a second before the top, and that threw them. The same holds for "falls half a second later" of the surfer who sees the wall 0.3 s ahead. Both are ridden again once the test's five faults are cured (item 38 of the handoff).
  What counts is arriving in line with the push (50° of swing in half a second against 7). Being looked for now: whether our body with its own limits can do it at all, with full knowledge of what comes.
- **The wave this needs:** an even bend of about 2 m or more at the foot. The Canyon's designed steep part has 1.7 to 2.1 m on Big (6 of 385 rides past 60°) and 1.4 m on Medium (none, 55° at most).
- **Clip 52 shows the whole chain four times** (the owner's newest measure, 16:39 UTC; [two reads](https://github.com/vice7770/surfing-game/blob/claude/video-ref-52/docs/research/new-rider/3.9/video-ref-52-one-surfer-close-up.md)): folded flat over the front knee with the rear hand at the water (corrected 19:50 UTC, the first read had the front one); legs long and arms wide 0.3 to 0.5 s later, the head already on the lip; the nose climbs under a
  long front leg with the hips back over the back foot; laid back with the front arm straight up while the board swings about 90° in 0.17 to 0.3 s; then the knees fold to 70 to 90°. From the lowest point to the top 0.8 to 1.1 s. The head leads, then arms and shoulders, then the legs, the board last.
- **Clips 53 and 54 show the trick whole, in slow motion** (19:33 and 19:46 UTC; three readers each, [53](https://github.com/vice7770/surfing-game/blob/claude/video-ref-53/docs/research/new-rider/3.9/video-ref-53-two-turns-in-slow-motion.md) with the chest to the wave, [54](https://github.com/vice7770/surfing-game/blob/claude/video-ref-54/docs/research/new-rider/3.9/video-ref-54-the-turn-with-the-back-to-the-wave.md) with the back to it):

  | | Clip 53 | Clip 54 | Our game |
  | --- | --- | --- | --- |
  | Board at its steepest | about 60° (57 to 69) | 60 to 75° (one reader 73 ± 12) | 15° in 144 rides of the old waves, 21° in 1,342 on today’s (25 December, below); 73 to 74° once on the steep test wave |
  | The turn at the top | 0.4 to 0.6 s, about 400° a second at its quickest | about 0.6 s for 210°, 400 to 600° a second | 80 to 128° a second at best |
  | How far ahead of the white | 2 to 4 m | about the same | the stiff surfer's whole turns lie 3.0 to 4.7 m ahead |
  | When the white water arrives | about 0.9 s after the top, the nose already down | at once, about 0.8 s inside mist and foam | not ridden yet |
  | Arms and body | rear arm straight up, front hand low | front arm thrown up in 0.05 s, then folded over until the head is below the hips, a hand on the deck | the arms hang, head and shoulders turn with the board |

  So the board need not pass 65°, and the white water catching up is part of the trick. Climbs are counted past 55° and past 65° side by side since then.
- **The test:** on the Canyon's own steep part, three seas: the board 65° up or more within the top quarter of the wave; from there to the nose 60° down in 0.7 s or less; still up two seconds later, in one start of three. The white water may pass the surfer from 0.6 s after the top on, if the nose is down by then and they stay on the front of the wave.
- **What our surfer's own body could do, worked out, 17:37 UTC** (169 climbs of a surfer who can't fall, looked at again; on paper, not ridden): with our feet's 13 cm, the grip, and the leg's own strength and pace, a body that knows the whole path stays on 163 of the 169 boards. About 0.3 s before the highest nose, while the water under it is only 30° steep, it
  presses the edge away from the wall, so that it already moves toward the wall when the wall comes; its legs grow from 0.60 to 0.79 m. It has to know the path 0.45 to 0.6 s ahead (0.3 s ahead: none of 12; 0.45 s: 6; 0.6 s: 10). A real surfer sees the wall and does the same. In the clip the front leg is long and the back leg folded; on paper one leg with a free place
  over two feet is enough. **With the game's own ankles** (18:18 UTC; the muscles shift the ankle's rest by 14.3° at most, so past about 14° of lean off the deck the feet press at the edge under the lean): 158 of the 169 stay on, leaning 7° toward the wall at the highest nose in the middle and 11° in nine of ten, and it has to know the wall about 0.6 s ahead (0 of 20 rides with 0.3 s, 2 with 0.45, 11 with 0.6). **Next:** the same in the simulation, on the test wave and on the Canyon's own recorded steep part.
- **Ridden, 00:26 UTC on 24 December:** the board can do the clips' climb on the kindest wall from two different starts, and just barely on the Canyon's own Medium wall with the slower water (8 of 1,398 real rides of a test surfer who cannot fall; the round is what misses). Our own surfer comes up
  to 60° and round by 93° of 120, and falls at the landing 1.4 to 1.5 s after the top. (Corrected at 00:47 UTC: not because the feet can't reach far enough back; the search had ordered the ankles to lean the body back.)
- **The first ride over the top that stays up, 01:12 UTC on 24 December** (`claude/vertical-turn` 5b0ab9c64, part E): our own surfer on the kindest wall, on a climb that is easy on the body, with the back to the wave. Led along the climb: nose 45°, 59° round in 0.6 s, at the foot of the wave 1.4 s after the
  highest nose, down 3.0 s after it, on the next climb. Looked for by what comes out: 90° round, on the board for 1.9 s. **Still missing:** the round (120° asked), and for it the swing of the upper body from one side to the other over the top; a wall with white water that pushes; the Canyon's own
  steep part; and a player's stick in place of a search. Numbers: item 38 of the handoff.
- **The other side too, 01:27 UTC** (`claude/vertical-turn` 1cb2af883): with the chest to the wave, led along the climb, the highest nose is 51° (46° under three quarters of the wave's height), the slide 10°, 76° round in the 0.6 s after it, and the surfer falls 3.65 s after the top. The two sides differ only by the hand on the water.
- **Why the round stays short** (measured on the kindest wall; first written at 03:06 UTC on 24 December, corrected at 03:20 UTC): **two throws are missing together, not one.** (1) The shoulders over the board turn it: the test surfer who can't fall keeps them wound up 50° toward the way up through the whole climb and takes them to 50° the other
  way from 0.25 s before the highest nose to 0.15 s after. (2) The lean from one side to the other tips the board onto its new edge: the test surfer's board goes from 17° to 72° of tilt between 0.1 s before and 0.1 s after the top. No ride of our surfer has both yet: led with the test surfer's shoulders, the back to the wave gives 48° of nose, 63° round in 0.6 s
  and 71° in all, up for 2.1 s, but the board's tilt stays at 15° and the surfer stays on the top of the wave; the chest to the wave gets worse (nose 41°, 45° round, down after 0.3 s). The ride with the chest to the wave from 01:27 UTC has the lean (tilt 52°) and is late with the shoulders. The board's own turning at the top and 0.1 s later: test surfer 147 and 239° a
  second, ours 7 to 24 and 74 to 118. A second cause is the legs: from 0.6 s before the top ours are folded to the end of Compress and take 2.0 to 2.1 body weights, on paper 1.5 on legs of 43 to 47 cm; then they stand almost weightless for 0.2 s just when the board should tip.
- **How much each half is worth** (test surfer, five climbs, 145 rides; round in 0.6 s): nothing with the shoulders 57 to 72°, only wound up 78 to 100°, only thrown over 90 to 104°, both 120 to 134°.
- **What a player's stick would have to say (a proposal, nothing built):** two words, "up" through the low turn (the shoulders wind up; on the wall it is too late) and then "round", while the board passes the middle of the wave: held toward the wave, then over. The throw may begin within 0.17 to 0.28 s and still gives 112° and more. Today the stick only asks for lean.
  In clip 54 the winding up on the way up can be seen, in clip 53 it can't (both by eye).
- **A second climb goes over and down** (the 30° family, chest to the wave): nose 45°, slide 22°, 75° round in 0.6 s and 109° in all, up for 3.65 s after the top.
- **The drawn surfer has both turns** (`claude/human-moves` 713ba8011, with the row "Move like a real surfer", not in the owner's game yet): the heel side after clip 53, the toe side after clip 54, drawn on the climb's own rides from the beach, the water and behind at 60, 30 and 20 pictures a second. That is the drawing only; the ride has to come from the surfer, see above.
  Being cured before its film: on the toe side the rear shin lies nearly flat on the tail and looks like kneeling (2.55 to 2.9 s, today too), the front hand passes through the front knee for 0.05 s, and with the stick held up the wave over the top the turn is only half drawn.
- **By a flick of the stick, 10:41 UTC, 24 December** (`claude/vertical-turn`, the kindest test wall, no white that pushes, 30 starts that no search saw): with starts that differ a tenth, a fifth, a third or as much as in play 23, 18, 13 and 1 of 30 come round, land and are up two seconds later. The landing can take only a narrow arrival, and the arrival is made before the foot of the wall. The test on the Canyon's own steep part comes next, with today's ordinary rides first.

- **Does our surfer get up the Canyon's own steep part? Not with today's riding** (25 December, 09:43 UTC, `claude/steep-rides` 08ea69153). At the foot of the wall about 6.5 m/s are needed, with the nose 50 to 70° off the beach and 3 to 7 m ahead of the white: 1 of 1,075 rides on Medium comes so and 0 of 924 on Big, with 24 ways of holding the hands, two nearer stands on Medium and a stand 0.3 to 0.9 s later on Big.
  With the speed scaled to each wall's own height (the 6.5 is from a 2.4 m wall) it is 3 of 634 on Medium and 0 of 218 on Big. The surfer runs out ahead of the wave, 6 to 9 m on Medium and 11 to 15 m on Big, loses the speed on the flat and is slow when the wall comes. **What closes this gap next: a first turn that ends close to the wave with its speed kept**, as in clips 51, 53 and 54, where the surfer is at the wall already when the turn begins (order 16, item 38 of the handoff). One hand for it is ridden and closed (order 18, 25 December): the stick held on until the wave is back and then thrown the other way. The board keeps its speed (5.7 to 6.1 m/s when the wave is back, where it has about 4.5 after letting go), but the held turn winds itself up: nobody is up at 5 s in any stance, with letting go 6 of 16 (three Medium seas). 14 of 36 surfers were going down before the throw could act.

- **Asked again by the owner, 25 December, 12:45 UTC**, with the same still ("is it possible to do this in game now? sharp turning on top of the wave", "does the game new movement allow to do this sharp upper body rotations to make the skill?"). **Not yet, and the upper body is not what is missing:**
  - **The nose on today's waves** (1,342 stored first turns of six seas and 30 waves, the hands of `claude/foam-felt`, `docs/research/roller-toe-2026-12-25/pair.ts`; none of them aims for the lip): in rides that go on for two more seconds it comes 21° up at most, and 3 of 1,103 reach 20°. 30° and more is seen in 19 rides that go on for one more second and in none that goes on for two, at 2 to 4 m/s: the beginning of a fall.
  - **The drawn body has the clip's turn of the shoulders** (110° before the board follows; `TOP` in `src/scene/rig/bodyMoves.ts`), in the owner's game since 24 December. It begins with the nose 30° up and is whole at 55°, so on today's waves it practically never shows.
  - **The body that moves the board can do it too:** the hips twist it up to 50° to either side with at most 100 N m (`TWIST_BODY_RANGE`, `TWIST_BODY_TORQUE`), and on the kindest test wall that throw, together with the lean going over, brought the board 126° round in 0.6 s. **But the player can hardly ask for it:** the stick asks for lean, only Snap winds the shoulders, by 45° (`snapAim`), and no device sends `rotate` (`Controls.ts`).
  - **The order stays:** the steep wall in the game, a first turn that reaches it with speed, then the stick's "up" and "round".
- **The same turn, begun lower, with the hand in the wave (clip 55, the owner, 25 December, about 12:55 UTC;** [the reading](https://github.com/vice7770/surfing-game/blob/claude/video-ref-55/docs/research/new-rider/3.9/video-ref-55-the-hand-in-the-wave.md)**):** "the sharp turns and puts the arm in the water to help sharp and reduce speed and probably to improve balance. This is that action with stance I wanted."
  - **The surfer:** out of a low turn, the edge goes over while the nose is still rising, about 37 degrees up in the picture at most; the rear hand goes into the wave 0.15 to 0.3 s after the edge, for half a second; the front arm is up, the trunk hangs down the face, the head below the board; the nose comes 165 to 185 degrees round in the picture in 1.1 s, about 95 of them in 0.3 s. The hand looks light; what it does can't be read.
  - **The game today:** the nose comes 21 degrees up on today's waves and 26 on the Canyon's own steep part, in rides that go on for two seconds (1,103 and 915 rides, none aimed at the top). No hand goes into the wave there.
  - **The hand, on paper (25 December, 14:03 UTC, `claude/hand-top` 1c656898f):** it takes 0.4 to 1.2 m/s, and it neither turns the board sharper nor holds the surfer up: the water pushes it back toward the board. Worked out beside stored rides, not ridden.
  - **Tested with the hands of a player, 25 December, 16:23 UTC: no** (order 19, part 2, on the kindest steep test wall, 2.4 m; `claude/hand-top` 0e3ba0243): 0 of 30 in all 276 rows, from 20 to 50 degrees of nose, both ways round, with X and without; the furthest 77 degrees in 0.8 s. The stick asks for a lean, and the lean comes too late: 12 to 14 degrees after 0.6 s, when the feet have been light for 0.2 s. A surfer who can't fall comes round 100 degrees or more in 340 of those early turns, so a body can do it.
  - **What closes it, in this order:** a lean that comes in time (order 20, on paper first; it probably also holds back the everyday first turn, G1); a movement of its own on X, in which shoulders and hips start the board round before the body leans; the steep part in the game and a surfer who reaches it with speed. A hand in the wave would be drawn, and a brake at most.
  - **The test:** on the Canyon, three seas: from 35 degrees of nose or more in the upper half of the wave to level and on, 110 degrees round in 0.8 s, still up two seconds later, one start of three.
- **The first film, and why it is a floater** (26 December). A search found a ride on the Canyon's own steep part that comes up, goes over and stays standing for two and a half seconds. The owner at 10:28 UTC: "this video is good, but is more of a Floater then a snap. THere is no fast turn on the top, just a flouting sliding movement". Measured beside clip 53, the nose's direction seen from the beach: from its highest to 45° below in 0.86 s, the clip under 0.30 s; the quickest quarter second 56°, the clip 117°.
- **How the owner says it is done** (10:41 UTC): "compressing and then pressing the back of the board with the foot then very fast turning the body, then fall on the right side". In the film's ride the back of the board is pressed only at the very top, with a quarter of the body's weight left on the feet, and the shoulders turn about 0.3 s too late.
- **The line for a snap, since 10:36 UTC:** 1. the nose 60° or more at its highest, in the wall's top quarter; 2. 45° below within 0.5 s; 3. from 30° above to 30° below within 0.25 s; 4. 90° or more in the quickest quarter second; 5. the tail in the water until the nose is level, the board's middle not over the crest for longer than 0.15 s; 6. still standing 2 s after the highest nose. The test named above stays the last one.
- **Each of the owner's steps is needed** (12:00 UTC, 26 December; one ride each on a 2.4 m test wall, one step left out at a time). Without the push of the legs at the top, or without the fall to the new side, the turn is a floater again: the nose never comes 45° below and the board lies 0.8 to 0.9 s over the crest. Without the throw of the shoulders it takes 0.57 s in place of 0.42. Without the weight on the tail the nose comes 50° up in place of 62° and the board spins on. Without compressing it comes 48° up and takes 0.50 s.
- **The fast turn on the Canyon's own steep part, its landing still missing** (12:00 UTC, 26 December; one ride of a search on a recorded Big wave, with the wall's water corrected, `?steepPace=face`, not in the game): 45° below after 0.37 s, from 30° above to 30° below in 0.17 s, 92° in the quickest quarter second. The surfer then stands for about a second. Lines 1 to 5 are kept, line 6 is open. (Corrected: in the first film's ride the shoulders are over too early, at the foot of the wall, not too late.)
- **The same day, 12:20 UTC: the running game, and the landing** (`claude/wall-turn` 61ff0c6c2, today's water). In the game's own running sea: 45° below after 0.45 s, from 30° above to 30° below in 0.20 s, 73° in the quickest quarter second, the highest nose 58°; the surfer falls 0.6 s after it. On the recorded wave the turn now lands: 45° below after 0.35 s, 95° in the quickest quarter second, still standing after 2.3 s; the highest nose is 59°, one short of line 1. A computer moves the body in both. Next: the landing in the running sea.
- **It lands in the running game, in one ride** (12:48 UTC, 26 December; Big, today's water; a computer that knows the wave moves the body): 45° below 0.39 s after the highest nose (59° up), from 30° above to 30° below in 0.19 s, 81° in the quickest quarter second, still standing 2.7 s after the highest nose. Lines 2, 3, 5 and 6 are kept, line 1 misses by one degree, line 4 by nine. The landing hangs on almost nothing yet (a start half a micrometre away is 32 cm away 1.4 s after the top), and the surfer then runs straight to the beach in place of back along the wave.
- **The drawn surfer hid the throw** (12:45 UTC, 26 December): the ride turns the shoulders 103°, the picture showed 23°, because the drawn trunk takes its twist from the clips' pose alone. It is corrected as a switch before a film is shot.
- **How firm it is** (15:15 UTC, 26 December; `claude/wall-turn` 16e11ba7f; the ride `c2` with a table that corrects it; a computer moves the body). With the start off by 1 % of the speed, 1°, 10 cm or one step, **the turn holds in 74 of 74 rides and the landing in 9.** Up to 1 cm aside the landing holds too (10 of 10 in the running game, 2.03 to 2.15 s). The turn there: 45° below 0.40 s after the highest nose (59°), from 30° above to 30° below in 0.17 s, 86 to 87° in the quickest quarter second.
- **Back along the wave: not yet.** A second landing (`r1`) carves along the wave at the very touch-down and rides 34 to 54° off the beach at about 5 m/s, on the wall's lower face. In the running game it falls 2.9 s after the highest nose, when the surfer has climbed back to 1.5 m in front of the crest. Clip 53 is back along the wave within 1.5 to 2 s and rides on.
- **The movement is settled: the owner's "Yes, this one"** (16:31 UTC, 26 December) to the short film of the fast turn (`fast-turn-at-the-top-2026-12-26`; one found ride, moved by the computer). Its measures: from the highest nose to 45 degrees below in 0.39 s, the clip 0.30, the film the owner called a floater 0.86. Open: standing after it from many starts, riding on along the wave, reaching the wall, the player's buttons.
- **Reaching the wall is a question of the start** (16:02 UTC, 26 December, corrected 16:25 UTC; six seas, 26 ways of steering). On waves with a standing wall while the surfer is up, somebody rides beside it fast enough, on the flat about 5 m in front of the crest, on 0 of 14 from today's start, on 10 of 13 from 35 m further along the reef and on 14 of 15 from 60 m. Only 2 of those surfers went up the wall; none of the steering tried was told to. In speed, direction and distance to the crest they stand where the turn's found ride starts, but not along the wave (corrected 16:50 UTC): the wall is really steep only in the first five metres beside the white, and there, at speed, somebody comes on 4 of 14 waves from 35 m, on none of 21 and 18 from 50 and 60 m, no single way of steering on more than 2. The surfer has to let the white come near first; that is tried next. The falls after the turn are the body's own and not the fall test's (74 starts, three ways of asking, 16:44 UTC). There 1.4 to 4 m/s of water runs over most crests. Moving the start is the owner's decision; it is asked together with a turn that works from there.
- **What comes next: a rule in place of a plan** (15:16 UTC, on the bench only). Press, drive, fall and catch, each begun by something the surfer feels; the player says when and to which side. First gate: on the home wall, 30 starts nobody has used, the turn in 24 and two seconds standing in 15. Only then other walls.
- **The first gate, 18:30 UTC, 26 December: the turn in 25 of 30 new starts, nobody standing two seconds later** (one wave, on the bench). All fall within 0.82 s of the highest nose, half because body and board come apart in the air, half by the balance. The rule had only been made for the turn. Next: the landing (what the body can still change in the air; or a turn whose release already lands), then the same line on 30 new starts.

**2026-12-26, about 21:34 UTC: too slow.** The owner on the film of the ride that goes on: the concept is right and a good direction, the snap has to be faster and more explosive, pressed with the back foot and turned fast at the right moment (section 5, 12 to 14). Both read alike, the nose as seen from the beach, from its highest:

| | highest | after 0.1 s | 0.2 s | 0.3 s | 0.4 s | 45 below after | 30 above to 30 below | quickest quarter second |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| our film (`r2`) | 59 | 49 | 20 | -17 | -50 | 0.40 s | 0.17 s | 81 degrees |
| clip 53 | 83 | 55 | 12 | -45 | -63 | under 0.30 s | 0.12 s | 117 degrees |

The clip's slow motion is taken as 4.5 times, a fifth either way. **The test that closes the speed:** 45 below in 0.30 s, 30 above to 30 below in 0.13 s, 110 degrees in the quickest quarter second, then standing for two seconds. What holds the turn back is being measured (order 24, third part).

### G14. Paddling, lying down and getting up (added 2026-12-23)

The owner, 15:02 UTC: "can we also work on the paddling needs to be more realistic and also needs more animation. I would also like the laying down to share the physics of the surf so it becomes more smoth."

| | A real paddler (two independent reads, [1](new-rider/paddling-2026-12-23/read-1.md) and [2](new-rider/paddling-2026-12-23/read-2.md), six clips and seven studies) | Our surfer today |
| --- | --- | --- |
| One stroke of an arm | 1.3 to 1.45 s cruising, 0.9 and then about 0.7 s just before the wave; 60 % in the water, no gliding | 1.2 s cruising with 28 % of it in the pull, 0.86 s sprinting with 43 % |
| Shoulders | the shoulder of the arm over the water 10 to 15° higher than the board says; reach forward as the hand goes in | no roll, no reach |
| Chest | propped 17 to 26° over the deck, highest half way through the pull | two fixed angles |
| Elbow in the pull | about 100° under the shoulder | about 152°, nearly straight |
| The arm coming forward | elbow first, then wide and low, 15 to 30 cm over the water (another surfer: high elbow, forearm hanging) | straight forward; on a face it passes in front of the eyes |
| Head | still, looks ahead; looks over the shoulder for the wave (0.4 s), not in the last strokes | tied to the board |
| Legs | still, straight, together; knees bend and heels come up as the wave takes the board (4 of 4) | straight, and under water |
| Board | nose at the water; rolls 5 to 10° cruising, 8 to 14° sprinting, TOWARD the arm over the water, 0.1 to 0.2 s before that hand goes in | nose 11° up, 15 to 19 cm out, the tail under; rolls 9° cruising and 4° sprinting, TOWARD the pulling arm: half a cycle off (a rule asks for it) |
| Getting up | hands on the rails 0.3 s after the last pull, chest first with the hips down, arms straight at 0.6 s, hands stay on the deck while the feet land; 1.2 s in all | 1.2 s in all; until 19:24 UTC drawn up on the knees with the hands already in the air, now as at left |

**Drawn, and in the owner's game since 19:24 UTC on 2026-12-23** (`?bodyMoves=clips`, build `claude/ride-look-legs` d3db6830c, at their "Yes, put them in"; drawing only, the ride is the same number for number). In the paddling: the shoulders' roll, the chest's lift, the arm coming round wide and low, a level head, heels up in the last strokes. Lying still: a look to sea
0.6 s after the arms stop and then every 4 to 7 s; before white water the hands take the rails and the chest presses down. Getting up, after clip 52 ([two reads](https://github.com/vice7770/surfing-game/blob/claude/video-ref-52/docs/research/new-rider/3.9/video-ref-52-one-surfer-close-up.md)): chest up on straight arms, a round back, both knees between the arms, the front foot landing by
the planted hand, both whole palms on the deck, a low crouch, the trunk up last. The first drawing of it was wrong (the owner, 16:28 and 16:37 UTC: "a messed up leg", "taking a look at this stances, they look wrong also"): the smoothing after the rig threw the front leg away at 30 pictures a second and slower, and the poses had the hips high on nearly straight legs.
**Not yet drawn:** lying down again (clip 52: one hand, the other 0.1 s later, a deep squat, the legs back, the chest last; 0.6 s in all); it waits for the living body. The board's own roll and the nose's height are the ride's.

**Why it is stiff:** the lying body is one block on the board, with a sideways shift of 10 cm at most; standing, the same surfer has legs, hips and a waist that give. **Being worked on:** the lying body's physics (`claude/lying-body`, `?lying=body`, getting up first).

**Where it is rough** (15:57 UTC, `claude/lying-body` 090ea458f, six Canyon seas; the change of the head's speed in a 60th of a second, the worst 1 in 100): lying still 0.06 m/s, paddling 0.11, white water 0.18, **pushing up 1.74, landing 0.99**, the first second
standing 0.25, riding 0.11. So lying itself is as smooth as riding; getting up is not. The stiff body comes loose from the deck in three pushes of four (24 of 32 in the coordinator's own count on four seas), and is then put back in its place in one step.
The nose stands high because of where the weight lies, not for lack of volume: from 28 to 40 L the angle changes by 0.4°; with a person's real leg weights and the body 10 cm forward it falls to 5°.

**The design** (accepted 16:01 UTC with changes, being built as `?lying=body`): one body of seven parts from lying to standing, each held by muscle, flesh and grip with a limit; nothing is ever placed; the arms carry weight in getting up; the board's roll has to come
out of the shoulders' turn, the arms' weight and the hands, with no rule. Weight and trim get a switch of their own, because a body 12 cm forward caught 29 of 60 waves against 21, but 8 of 21 rides then ended 0.3 to 0.8 s sooner.

**Built so far, switched off** (`claude/lying-body` 16d994e7a, 03:03 UTC on 24 December): getting up and holding on (step 1) and the stroke with a board that rolls under the shoulders (step 2). Paddling out, 80 starts on four seas: 9 boards over within 12 s, as today. The first turn came late because the balance took the surfer for tall while the body was
still coming up; told the true height it is level with today's or further in the middle of the pairs, and no surfer fell in the first two seconds of the 42 starts a stance ridden so far on three seas. **Open:** riding straight on, 4 of 21 fall in the first two seconds, today 1; the comparison over all four seas; then lying down again, climbing on, and being knocked off.

**The test:** the sudden moves of chest and head in getting up are at most 0.25 m/s by the same measure, with no jump where one phase ends; board and stroke inside the numbers above; at least as many waves caught, and the ride after the stand no worse by the stability report; and the owner's eye on a film.

**The living body's way up is settled as a look (the owner, 17:16 UTC, 24 December: "Yes, like this")**, `?lying=body`, off, `claude/lying-body` 02df8ae8e: the front knee is over the front foot from its landing until the back is up (at most 4.4 cm behind the ankle on 35 landings, the shin 69 degrees up or more, no change of side), the hands leave right after the front foot, the trunk rises last. On 84 starts on 21 waves of Medium and Big 34 surfers stand up with it, 28 today; a turn held from the stand: 16 of 180 down by 2 s, 34 today, by 5 s as many as today (119 and 117 of 126). **Ridden the owner's way since** (R2 held from 0.2 s, 14 seas of Medium and Big, copies from the pop on, `claude/lying-body` add139d31, 25 December): down by 5 s 98 of 232 with it, 82 today; on the six seas that hadn't helped to choose anything 45 and 43 of 106, the nose 2 to 3 degrees ahead. It stands up more often: of 640 tries 346 get to their feet, 234 today, and 175 still ride 5 s after the stand, 151 today; the gain is on Big (122 and 93 of 360), on Medium it may be a small loss (53 and 58 of 280), which six fresh seas decide. The switch meant to take the extra falls away (`lyingGains=legs`) missed two of its lines and is closed. **These counts no longer hold (25 December, 03:56 UTC):** between 0.1 and 0.5 s after the pop the body ran 4 cm lower over the deck than meant, in the physics too. The heights are being put right and every ride is ridden again (`lying.path.*`), with six more seas of Medium. **Open before it goes in the game:** the skin on the deck and not in it (belly and thighs lay 7 to 9 cm inside the board for half a second); the join with the round back and the resting shape; a film; then the stroke, the speed and lying down again.

**Where the living body stands** (16:12 UTC, 26 December): joined with the new rise (`claude/lying-body` 68a4a3f90, off; its own way up runs until the stand, then `standRise=path` takes over when L2 is held). Two tries to cure its early falls were ridden and taken out (`lyingGains`, the told height). Its last count, 16 new seas, is still in line on the other computer; the film of both bodies is ready. Lying down again at the end of a ride is still not drawn.


### G15. The legs pushed long at the end of the bottom turn (added 2026-12-29)

- **The clip:** 57, the owner’s own find: a coach explains the bottom turn in words (1:12 to 3:36) over three rides; two readers and the coordinator’s comparison are in `docs/research/new-rider/3.9/clip-57/` on `claude/the-record`. The lean is deepest with the legs BENT and a hand at the water, the weight 60 % on the front foot, half and half while the turn is held. Then the rear arm comes out and the legs go long in 0.2 to 0.35 s as the board leaves its edge, the weight 60 % on the back foot. A light moment follows, and the roll to the other edge happens in it. In the top turn the lean is deepest with LONG legs.
- **The game today** (six recorded seas, the coordinator’s counts): the weight at the start of the turn is right (51 to 57 % in front). Of 194 bottom turns held for 1.9 to 2.7 s the nose came level with the crest’s line in 30 and 20° above it in 4. A stance let go in the turn has the legs long after 0.55 s, but the weight runs to the FRONT foot (54 → 64 %; more than with the stance held in 390 of 392 pairs), the board gets hardly any lighter (least load 0.71 to 0.91, about 1 with the stance held) and no speed is won. The turned upper body is back in line after about 2 s, so nothing is wound up for the next move.
- **The code:** `StandingBody.prepare` (`src/physics/standingBody.ts`, 282 and 296) has no term for growing legs; `AttachedRider.ts` (~8886) puts the weight where the right stick says and never further back.
- **The test that closes it:** a stance let go while the stick stays out, at 5 to 9 m/s, in pairs with the same stance held: the lean stays until two thirds of the legs are out; half the weight in front at the end of the hold and 40 to 45 % in the push; load under 0.7 for 0.15 s or more after it; the board turned further after 2 s and no slower; no more falls within 2 s.
- **State:** in work on `claude/turn-force` behind `?turnForce=on` (off by default), handoff item 63.

### G16. Where the back foot stands (added 2026-12-29)

- **The source:** a guide the owner found (no measurement in it): the back foot over the middle of the pad in the drop, over the back fin in a fast bottom turn, against the raised tail in the top turn; the front foot stays near the middle of the board. After the top turn the knees take up the drop and the chest goes over the front foot.
- **The clips** (one reader, stills, 15 moments of clips 10, 52 and 57, error about 5 cm on a board of 1.78 m): the back foot 21 to 30 cm from the tail, the front foot about halfway, no clear step between trim, low turn and top turn. Only clip 52’s top turns read 12 to 18 cm.
- **The game today:** the back foot 30 cm from the tail, right over the side fins, the front foot 63 cm ahead of it, for the whole ride (`stanceFeet`, `src/physics/riderPosture.ts`). Only the weight moves between them.
- **The test that closes it:** the back foot at 22 cm for the whole ride against 30 cm, in pairs on the same waves: turned further after 2 s and at the top, no slower, no more falls within 2 s, the way of standing up unchanged.
- **State:** level water is done (`claude/back-foot-place` 39a21318b): the foot at 22 cm turns the board hardly further (+1 degree after 1 s, 1 to 4 % more pull in a held turn) and costs speed. Only the place of the push along the board counts, and the right stick moves that already: today’s foot with 40 % of the weight in front turns like the foot at 22 cm with half of it. The seas are still to be ridden, once. No moving foot is proposed. Handoff item 63.

### G17. Bent, long, bent again (added 2026-12-29)

- **The sources:** a guide the owner found (bent in the low turn, long on the climb, bent again as the board comes round at the lip); clip 58 (a glide as deep as Compress, legs nearly straight on the climb, a squat at the lip that becomes the next glide); clip 59 (33 to 43 s: entered about as deep as our Crouch, the legs lengthen slowly while the board turns, deep again as the turn back begins). The 57 turns at the top read before: deepest 0.60 s before the nose is highest, longest 0.14 s before it, deepest again about 1 s after it.
- **The game today:** the player can do it with the stance buttons, but isn't rewarded: over five waves the surfer who stays bent lasts longest (down 1.50 s after the throw, bent again 1.21, long 1.03), and the bend takes 2.9 s from the deepest point to the highest nose. The Snap button prevents it: legs folded as deep as Compress and 85 % of the weight on the tail while it is held (`SNAP_DEPTH`, `SNAP_PRESSURE` in `src/physics/AttachedRider.ts`).
- **The test that closes it:** the same turn at the top in pairs, bent all the way / long / long and bent again: the third keeps the speed of the second on the climb and is up at least as often after 2 s as the first; and a stance eased off slowly on the gamepad's trigger lengthens the legs in one smooth way.
- **State:** built behind a switch and in the test version of 30 December: the Snap button follows the three beats (`?snapMove=light`), and a stance let go quickly in the low turn pushes the board for half a second (`?turnForce=on`, not above 36 km/h). Whether they go into the game is the owner's word after the test. Handoff items 63 and 65.

### G18. The High stance: the release (added 2026-12-29)

- **The sources:** the owner's table of stances (High: climbing the face, knees nearly straight, 10 to 15° of bend, the body light); clip 58 (legs nearly straight on the climb); clip 57 (the legs pushed long at the end of the low turn). In 57 turns at the top the legs are longest about 0.46 s after the deepest crouch, 0.14 s before the nose is highest; in the low turns 0.50 s after it.
- **The game today:** no stance asks for more than Normal (knees 40 to 60° of bend). After Compress is let go the legs go 4 cm past it for a moment (`EXTENSION_TALL` in `src/physics/AttachedRider.ts`, about 24° at the knee by its own note). In 139 test turns with Compress let go, 76 reach Normal's length (middle 0.57 s after) and 47 go 2 cm past it (0.73 s); let go out of Crouch 96 and 28 of 130.
- **The test that closes it:** Compress let go on the climb: the legs pass Normal's length within 0.45 s and stand nearly straight (15° at the knee or less) in three climbs of four, before the nose is highest, with no more falls in pairs than today.
- **State:** built behind a switch (`?highStance=on`, `claude/high-stance`) and left out of the test version of 30 December: in none of 93 climbs do the legs get long before the nose is highest. Handoff item 69.

### G19. The slow moment at the top, then down and on (added 2026-12-30)

- **The owner, 30 December, about 16:09 UTC, verbatim:** “also for example, the low speed balance and stance is faulty because in some videos we have the surfer would top turn in such way and reduce speed to almost neutral and would be able to turn to the down section of the wave and continue surf. We are far away from that.” With clip 60 (https://www.youtube.com/shorts/KNDnZlTvVdE): “this is not a big wave but the surfer can pick up speed from a almost no speed position”.
- **The surfer** (two readers, each alone; body tracked against the far sea; motion toward the beach can't be seen in it, so the speed over the water may be higher): wave 1.5 to 2 m. Into the turn with 5.4 to 6.9 m/s across the picture, up onto the white water at the top, nose straight up, then swung 80 to 90° to level within 0.2 s. After it 1.6 to 2.4 m/s for about 1.5 s on top of the white water, the board buried, slowest 1.6 to 1.7. Then off the white and down the green face: 2.9 m/s after 0.4 s, 4.1 after 1.0, 6.5 after 1.5, over a drop of 0.8 to 1.5 m. The body: laid out on the way up, over the board with both arms flung wide while the nose swings; then a deep, quiet crouch on spread knees, trunk about 30° forward, arms in, head along the wave, front hand low; a slow lean forward; the legs lengthen only once the board is clear of the white. No step, no pumping. The second ride of the clip does the same at 24.9 to 26.5 s.
- **The game today** (bench, the board and the turning rule of the owner's game): a board that falls under 14 km/h through the water in the Snap tests keeps its surfer up in 63 of 100 cases half a second later, 25 after one second, 7 after two; 3 of 100 get back over 22 km/h (615 moments). At the reef's steep wall 29, 2 and 0 of 100 (1,724 moments). They are lost before they are slow: in the 0.2 s before, the rising wall brakes the board with 1 to 1.7 g under 1.8 body weights, and the balance is used up at the slow moment. So these rides don't yet say whether the balance itself can stand on a slow board. G11 is the same weakness on the flat.
- **The test that closes it:** a surfer who stands slow on the top of the wave (2 m/s along it, the clip's crouch) comes off it on their feet in most cases and is back over 6 m/s within two seconds, on waves not used to build it, with no more falls and no slower turns in ordinary riding.
- **State:** a builder works on it since 16:19 UTC (`claude/slow-top`), first with a placed surfer, then with a body that can't fall. Handoff item 77.
- **First measured cause, corrected (17:10 UTC, 30 December; counted twice):** put down properly, our surfer gets away from the green top nearly as often as a body that can’t fall (64 of 66 starts); a board slower than about 0.6 to 0.7 of the crest’s pace is left behind, whoever stands on it. On the white water, at the wave’s own pace, ours falls in 28 of 72 starts within 4 s, the perfect body in none: our white carries a board there, our surfer can’t yet stand on it. Handoff item 77.

### How far the whole game is from the real surfer

The movement score (`claude/move-score` 7a51321e, 2026-12-16) rides the real moves and compares 22 numbers: 1 matches in the game now, 2 with the next balance. Its largest gaps are the ones above: a full-stick bottom turn in Compress brings the nose to 25° now and 38° next (real 90°), the turn
back at the top takes 1.4 s (real 0.8), and the moves at the top still begin at the foot of the face.

A quicker turn back is built as a switch since 2026-12-17 (`?waterPicture=face`, `claude/face-push` 132d4163, off unless asked): on the same 20 starts the nose comes back 38° in the first second, with the next balance 29°. On 82 other starts it finishes 53 turns back, the next balance 42 and the game now 18 (`claude/recorded-sea`, SEARCH.md section 51). The score hasn't ridden it yet.

## 5. The owner's requirements

**Settled on 2026-12-16, at about 22:32 UTC**, the owner's answers to eight questions, in their words:

> "Q1: r1 is for stances probably a B or X is better. Because R1 is stance related, backfoot can be used at any stance
> Q2: recommended, but not R1
> Q3: recommended mentioned on Q1, we are in agremment here
> Q4: recommended [and the same for Q5 to Q8]"

**and on 2026-12-17, at about 00:06 UTC**, to the second round, seven answers of the coordinator's to agree with or not: "Yes, all".

1. **Button and name:** "Back foot", on **X, with R5 (the grip at the back) doing the same, and Q on the keyboard**; not on R1, which is for stances. The "Party wave!" call on X then works only while not standing.
2. **Tap or hold:** the weight stays back as long as the button is held, for one second at most. Still pressed after that, the weight comes back by itself; to press again, let go first.
3. **The stance:** the action works in any stance, and L2 and R2 keep doing what they do while it is pressed.
4. **The stick:** it picks the side and how hard. Without it the board only slows down.
5. **Letting go:** the weight returns to where the right stick has it. Pushing onto the front foot is the player's, with the right stick.
6. **Falls:** a short press near the lip should be safe. Pressed too fast or held too long it may throw the surfer. (On 2026-11-05: "If the sharper pivot can't be had without falls, don't force it.") **The game puts no stop on a slide:** water, speed and weight decide how far it goes.
7. **What comes first:** G1, then the press, the top turn and the Snap, then the slide.
8. **Until then** R1 stays as it is, and the new action is a switch the owner tries. **Once Snap is gone R1 does nothing** until the owner has a stance for it.
9. **The balance bar** shows only how close the surfer is to falling. A sliding tail alone doesn't turn it red.
10. **The back leg pushes on its own** (today one leg force serves both feet): built in the same step as the press. (Tried on the bench on 2026-12-17 as the legs stretching in the press: no gain, see G2.)
11. **The start:** G1 now, on the bench, as a switch on top of the next balance. The owner's game doesn't change by it.

**Added on 2026-12-26, at about 21:34 UTC**, the owner on the film of the turn at the top (`r2`, G13), in their words:

> "to work later, the video the snap on top is correct concept and a good direction right now. But the snap is faster and more explosive it is a result of the player perfect timing on the top of the wave the player might fall or leave the wave if not done. The player should press the back foot and do a fast turn to result in the snap. Its too slow right now"

12. **How the Snap at the top is done:** the back foot pressed (X, R5 or Q) and a fast turn of the stick. No button of its own, and nothing the game starts by itself.
13. **The timing is the player's.** At the right moment at the top it is a snap. At a wrong one the surfer may fall or leave the wave: that is wanted, not a fault. (Item 6 stays for a short press alone, without the fast turn.)
14. **It has to be faster and more explosive** than that film: 81 degrees in the quickest quarter second there, 117 in clip 53.

**What B and X do today** (`src/game/Bindings.ts`): B sends "Nice one!" and X "Party wave!", both online only; riding alone they do nothing. They are on or off, so a press can be short or long but not light. The right thumb leaves the
right stick to reach them; X is the nearer of the two. The owner's Steam Controller also has two grip buttons at the back that nothing uses (L5 and R5); R5 would leave the thumb on the stick.

**Nothing is open** in the requirements. New questions go to the owner as they come up.

## 6. What was tried before

Read these before building. Each was a sharper turn for Snap and each ended in a fall or a carve:
- the old surfer: `docs/research/snap-stance-2026-11-03`, `snap-quick-2026-11-05`, `snap-fan-2026-11-05`, `snap-carve-2026-11-08`, `snap-stamp-2026-11-08`, `snap-upturn-2026-11-08`, `snap-legs-2026-11-10`, `snap-rail-change-2026-11-10`;
- the new surfer: round 3.9r (today's Snap is a carve) and 3.9s, the pivot's design and its probe (`claude/snap-pivot` 545b1a5c), closed on 2026-12-12;
- the stance design's section 7, Snap both ways (`claude/stance-model` d69825c19).

**What is different now:**
- the owner asks for the action itself, with the moves coming from angle and speed, and not for one quarter turn at every speed;
- the Snap's split is measured: of 132° the surfer's own way takes 60 to 75, so about half is slide. The physics advisor had guessed half on 2026-12-11;
- rides now reach the top at 4.5 to 5.8 m/s, where a slide can be stood on. Last week's Snaps were pressed at 8.6 to 9.2 m/s, where it can't;
- G1 is new: nobody had looked at the nose's angle at the lip.

**What the balance has to learn** (the advisor, `claude/snap-pivot`, advisor-read.md section 3.4): that the slide is wanted; the side force that is coming with it; that the feet go out from under the body on purpose; that weight back opens the slide and
weight forward closes it; and that the force falls away at the end.

## 7. Codex

Codex read the three clips from frames, blind, and the code. Its answers stand word for word in the consult log (`claude/the-record`, 2026-12-16). It agrees on one back-foot action with the direction on the stick, the stance and the balance kept, and no
forced turn. After clip 49 it wanted every press the same; after clip 50 it recommends that holding keeps the weight back, for about a second at most. Its warning: a long hold can sink the tail and stall the board instead of sliding it. Its order of work: the rise, the
approach to the lip, the press, the stall, the top turn, the Snap, the slide, the way out, the drawing, the pump, the foam.
