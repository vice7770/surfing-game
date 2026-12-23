# Ways to give the surfer real human motion: comparison and recommendation

*Claude (Opus 5.6), research for the human-movement track, 23 December 2026, about 11:09 UTC; checked for wording by the coordinator, the numbers are the
researcher's own reading of the sources named at the end.* Research only: nothing was installed, run or downloaded except web pages and open papers.

**Marks.** [V] = the maker's own claim. [S] = seen only in a search extract or abstract, not on the full page. [E] = my estimate or inference. No mark = I read it in the source. Licence notes are a reading, not legal advice.

## Answer first

**Build A: target poses and timings from the hand-read clips, with a different delay and spring for each body part, drawn over the physics.** Use video models as a ruler that checks poses, not as the source of the motion. Use one real surf data set (48.8 MB, free for commercial use) to check the legs.

The most useful finding is that **people move in two different orders, depending on the cause.** A figure that uses one order for everything looks like a machine.

| Cause | Order | In the game |
| --- | --- | --- |
| The surfer decides to turn | eyes and head, then chest, then hips | starts on the button, before the board has turned |
| The water or board moves the surfer | board, legs, hips, trunk, head last; arms answer about 0.1 s later | driven by the physics |
| A forceful swing | hips, then chest, then arm | Snap and the hard press of the back foot |

**Corrected on 23 December, 11:50 UTC,** after twelve windows of the owner's clips were measured picture by picture ([TIMING.md](https://github.com/vice7770/surfing-game/blob/claude/human-movement-library/docs/research/new-rider/human-movement/TIMING.md)) and the sensors
of seven river surfers were read ([RIVER-DATA.md](https://github.com/vice7770/surfing-game/blob/claude/human-movement-library/docs/research/new-rider/human-movement/RIVER-DATA.md)). Way A stays, but not as first written: **trunk and arms are no followers of the legs.** A
spring driven by the hips doesn't foretell them. Each part makes single moves with its own start, goal and length; springs are only for shaking from the water.
The numbers in section 5 are the measured ones now.

## 1. Motion from video

Errors are mean joint position errors in mm on two public tests (EMDB: outdoors, moving camera; RICH). Lower is better. The first five rows come from the DuoMo paper [V for DuoMo]; the last two are their makers' own figures [V].

| Method | EMDB | RICH | Licence | Fit for a product? |
| --- | --- | --- | --- | --- |
| WHAM | 81.6 | 80.0 | code MIT; needs the SMPL body model | not without an SMPL licence |
| GVHMR | 74.2 | 66.0 | own licence: entertainment animation is not licensed | no |
| PromptHMR | 71.7 | 56.6 | non-commercial | no |
| DuoMo (March 2026) | 67.1 | 51.4 | no code licence found | unknown |
| TRAM | 74.4 | – | none stated; needs SMPL | no |
| **SAM 3D Body** (Meta; one picture at a time) | 61.7 | – | SAM License: royalty-free, no ban on commercial use, no military use; its body model's repository (MHR) is Apache 2.0 | **yes, on my reading** |
| **GEM-X** (NVIDIA; video, moving camera) | 67.8 | – | code Apache 2.0; weights NVIDIA Open Model License, "commercially usable"; body model SOMA | **yes, on my reading** |

4DHumans was not checked. Multi-HMR now has a version on the free-standing Anny body model; I could not open its licence.

**SMPL, SMPL-X and AMASS are non-commercial** unless a licence is bought. That rules out most of the older field.

**How good on sport?**
- Untrained models do badly on fast sport: 214 to 237 mm, falling to about 65 mm after training on that sport (AthletePose3D: running, throwing, skating jumps). Angles held up better than speeds.
- Best case, when trained for it: knee error 4.8° from the side, 7.2° from front or back. Small figures are about 28 % worse than large ones (AthleticsPose, athletics).
- Alpine skiing from one camera, six racers, method fitted to skiing: knee within about 7°, lean within about 4°.
- SAM 3D Body puts more points right on back and side views than its rivals (76.3 against 59.7 and 61.9 on its own test [V]). It treats each frame alone, so it jitters.
- **Nobody publishes an accuracy figure for surfing in the sea.** The one surf study trained its model on its own surf footage from cameras fixed beside a river wave.

**Delays are harder than poses [E].** At 60 pictures a second one frame is 17 ms; at 24 it is 42 ms. The hips-to-chest delay is 30 to 80 ms. In a slow turn of 100°/s, a 7° error alone shifts the timing by 70 ms. So a video model can check how far a part goes. It can't be trusted for the small delays, except on fast moves in 60-picture clips.

**On this Mac.** SAM 3D Body: a community version runs on Apple graphics at 0.35 s a picture (0.22 s in batches), chip not named, model step only. Meta's own repository has an Apple change still waiting to be merged. A 10 s clip at 60 pictures a second is then roughly 2 to 4 minutes [E]. GEM-X: the model card lists macOS, but it was validated on an A100 card, and its moving-camera part (ViPE) needs an NVIDIA card and contains one non-commercial piece.

**The smallest honest test.** SAM 3D Body on the clip that beat the earlier model (clip 11). Fix the rules first.
1. **Pictures:** the same 33 trunk frames (one is a duplicate, so 32), plus the 25 in a row at 7.20 to 7.60 s where the surfer turns.
2. **New truth:** two people read shoulder-middle to hip-joint-middle without seeing the model. The old test mixed waistband and hip joint (about 10° apart), and four of its hand values were wrong.
3. **Pass:** trunk within 8° on at least 80 % of the frames; left and right never swapped in the 25; no knee jump over 30° between neighbours in at least 20 of 25; the rear arm passes the shoulder within 2 frames of the fresh hand read.
4. **All four pass:** try three more clips. **Trunk only:** keep it as a pose ruler. **Trunk fails:** stop.

**Rights.** YouTube's terms forbid downloading without permission. A model run on saved pictures needs the owner's decision. The clean way round is a clip that the owner films of themself: a surfskate or balance board, a fixed camera, the whole body large in the picture. That also removes foam, distance and the moving camera.

## 2. Motion libraries

| Source | Board sports in it | Licence | Size and form |
| --- | --- | --- | --- |
| **River-wave surf data** (Erlangen, Zenodo 14359617) | **7 real surfers, front and back turns.** Averaged turns: knee, hip, shoulder, elbow, pelvis angles and 10 body sensors. No head, no trunk twist found | CC BY 4.0 | 48.8 MB; inner format not described, made for a MATLAB toolbox |
| **CMU, subject 134** | **15 skateboard clips:** go forward, lean turn left and right, push turns, pump jump, duck under, stop and go | "free for research"; free for all uses by second-hand accounts [S]. CMU's own page did not answer: check it | 120 Hz, C3D; size not found |
| 100STYLE | none; walking in 100 styles, one actor | CC BY 4.0 | 1.5 GB (BVH) |
| Bones SEED | none named; 142,220 motions | firms under US$1 M revenue; no passing on of raw data | 114 GB |
| AMASS | not checked; the licence rules it out | non-commercial | – |
| Bandai Namco | none seen | non-commercial, no changes [S] | – |
| Mixamo | no surfing found | free inside a game, not as loose files [S] | – |
| Motion Capture Orlando / ActorCore | 26 flat-ground skateboard tricks | royalty-free, paid; price not found | FBX, BVH |
| Surf packs on CGTrader and Unreal | 10 to 25 surf clips; not stated to be captured | paid; US$35 for one [S] | FBX |

I found no free snowboard, slackline or balance-board capture. No usable library of real sea surfing exists that I could find.

**Single parts can be used alone.** Arms, head and trunk twist can be stored as angles against the pelvis and added on top. The legs can't: the feet belong to the board. Skateboard arms are the best free stand-in for surf arms, but a skater's push is not a surfer's movement.

## 3. How games do it

| Game | What its makers say |
| --- | --- |
| Skate 1 and 2 | Captured motion is only "a target". Each joint follows it anywhere from fully to limp, and one arm can be limper than the other. Physics at 60 Hz, buttons read at 120 Hz |
| Shredders | Very few clips. The rider is nearly always between poses. Procedural layers on top; curves for single body parts; poses and timings changed while playing |
| Riders Republic | A physical layer on top of the animation, in real time [S] |
| True Skate, Skater XL | Real skaters' captured pieces blended live by the physics [V][S] |
| Grail (small skateboard game) | Close to this game: feet fixed to the board, legs by inverse kinematics, springs on hips, shoulders and hands so that they lag and overshoot |
| Barton Lynch Pro Surfing | Could not capture surfing. Everything animated by hand from footage |
| Overgrowth | 13 key poses in all, the rest by rule [S] |
| Kelly Slater's Pro Surfer, YouRiding, Virtual Surfing, SSX, Steep | No account of the body's movement found |

**What makes a figure look alive, by these accounts:** it is always on the way somewhere; the parts don't start or stop together; physics has the last word; each part has its own stiffness.

**One study backs the order.** 91 people rated walking and jumping figures. When limbs and body were pulled apart in time, limbs first looked more natural than body first (offsets of 0.5 and 1 s, so it proves the direction, not the milliseconds). So arms that follow the board in a chosen turn look wrong, and arms that go before it look right.

**No maker publishes delays or spring values.** The only spring advice found was a web tutorial: damping 0.5 to 0.8 for follow-through [S].

**Already in the game (from its code).** The drawn hips follow at 16 rad/s, the trunk's lean at 18 rad/s with damping 0.7, and pose jumps fade with a half-life of 0.05 s. So smoothing is not what is missing. My reading [E]: more smoothing would make it softer but not more human. Separate timing per part, uneven arms and a head that starts first would.

## 4. What a body really does

| Measure | Value | Sample and method |
| --- | --- | --- |
| Turning on the spot: head to chest | 30 to 40 ms | 21 young adults, body sensors at 100 Hz, 180° turns |
| Chest to hips | 20 to 80 ms (longest in slow turns) | same |
| Most the head gets ahead of the hips | 16° slow, 22° fast | same |
| Forceful swing: hips to chest at top speed | 42 ms men, 31 ms women; chest to arm 3 to 8 ms | skilled golfers, Neal 2007 |
| Arm muscles after a sudden tilt | start at about 100 ms | 36 people on a tilting plate, young group [S] |
| Standing sway | below 1 Hz trunk and legs lean together; above 1 Hz they go opposite ways | standing on floor and foam [S] |
| Head against trunk | below about 1 Hz it rides with the trunk; from 1 to 2 Hz it holds still in space | seated turns [S]; sources differ on where it changes |
| Slackline experts: arm from body | 88 ± 13°, and they use 30 ± 9° of travel | 6 professionals, 14 beginners, 150 Hz |
| Same: elbow; head tilt; knee travel | 36 ± 8°; -7 ± 4° (beginners -18°); only 5° | same |
| Shoulder travel, arms free, hard balance tasks | 72 to 125° | 25 young adults, sensors |
| River surfing: peak bend rear / front | hip 55 / 50°, knee 51 / 45°, ankle 21 / 18° | 7 surfers, sensors and video. The group's first report, on one surfer, had the front leg bending more |

**Not found on the web:** any measured order or delay of body parts in a surf, skateboard or snowboard turn (the river data has them, see TIMING.md and RIVER-DATA.md); head steadiness on a board in degrees; sway frequency on a moving board. The hand-read clips are the best evidence there is; their measured times are in section 5.

## 5. The comparison

| | A. Springs and delays, targets from the clips | B. Curves from a video model, played as layers | C. Pose matching or a small learned model |
| --- | --- | --- | --- |
| How human | Good, and tunable. Ceiling: small natural irregularity must be added | Best detail if the curves are clean; on these clips they are not proven | Best with rich data; there is no surf data to match |
| Answers the buttons | Directly: a button changes the target at once | Less: a curve has its own clock and must be stretched or cut | Less directly: it picks the nearest clip it has [E]. A learned controller would replace the balance the owner likes |
| Needs | Nothing new | 2 to 7 GB of models, cleaning by hand, rights to the pictures | The libraries above; for a learned body, about 20 h on an RTX 5080 in one skateboard-robot study |
| Risks | Rubbery look; too many knobs; wrong order for the cause | Jitter, swapped legs, one surfer's habits on every turn | Walking habits on a surfboard; feet sliding; months of work |
| Cost a frame | under 0.1 ms [E] | under 0.1 ms [E] | about 0.1 to 0.2 ms native on a fast PC, 5 to 11 MB; several times slower in a browser [E] |
| Step by step | Yes: something to see after the first movement | Only after the test passes | No: little to see until the data works |

### Recommendation: A, in this order

1. **Down and up** (Crouch and Compress), because its timing is the best measured. Film old beside new on the same recorded ride.
2. **Start of a turn:** head and hands on the button, chest next, hips from the physics.
3. **Holding still:** uneven arms, slow sink and rise.
4. **Saving balance:** arms from the balance reserve, about 0.1 s late.

**Rules.** The physics' hips, feet and board are never delayed. Only spine, neck, head and arms get layers. Early movement comes from the button, never from slowing the board's answer. Every layer has its own on and off switch.

### Numbers to start from

Seconds after the first part. "Measured" is TIMING.md (clips, two readers where they matter most) or RIVER-DATA.md (sensors).

| Part or movement | Start with | From |
| --- | --- | --- |
| **Start of a turn:** trunk, hips and head | together, within 0.1 s, on the button | measured, clips 35 and 42 |
| Hands down | 0.05 to 0.3 s before the board comes round, never the same twice | measured |
| Board | 0.3 s after the body (sensors, toward the toes: 0.37 s after the chest, 0.14 s after the hips) | measured |
| Chest's twist toward the toes | leads the hips by 0.2 s, runs up to 23° ahead of the board, then comes back | sensors, seven people |
| Chest's twist toward the heels | a first swing early, a wait, the main swing 0.26 s after the board | sensors |
| Trunk, hips, rear knee, rear arm open again | 0.6 to 0.7 s; the rear arm stretched out last, 0.84 to 1.0 s | measured |
| **Down** | hips and front hand together; 0.45 s long; the trunk's fold ends 0.25 s after the hips in a deep crouch; the rear arm swings out last, at 0.4 to 0.6 s | measured, clips 43 and 42 |
| **Up** | all together; hips 0.3 s long; the trunk is half way 0.1 s after them; the head rises with the hips | measured, clip 43 |
| Length of the trunk's fold | grows with its size: 0.3 s for 27°, 0.7 s for 50°, 1 s for 70° | measured |
| Going past the goal | none seen in hips, trunk or hands; only the chest's twist | measured |
| Head when the board shakes | follow the trunk below 1 Hz, hold still above it | [S] |
| Arms saving balance | start 0.1 s after the reserve drops; 30° of travel, up to 90° when nearly lost | studies; the mapping is [E] |
| Shaking from the water | springs: chest w 35, z 0.7; upper arm w 15, z 0.6; hand w 9, z 0.55 | [E], not tested |
| **At rest** | one slow drift of over a second, hands most, hips least, no part turning back; never both arms alike | measured, clip 7 |

**Judge it by three things:** start times per part within one frame of the target on a recorded ride; no change at all in falls or turn speed (the layers are only drawn); and old beside new, unlabelled, for the owner.

### What would change my mind

- The video test passes all four lines: take trunk and arm curves from video for the big moves (B on top of A).
- The owner films a surfskate session, or someone records a surfer in a sensor suit: then B's curves are clean and free of rights trouble.
- After two rounds of A the owner still says "stiff": the fault is then in the poses or in the physics body's path, not in the timing.

## Downloads that would need the owner's yes

| What | Source | Size | Licence |
| --- | --- | --- | --- |
| River-wave surf data (first choice) | Zenodo 14359617 | 48.8 MB | CC BY 4.0, name the authors |
| CMU skateboard, 15 clips | mocap.cs.cmu.edu, subject 134 | not found; small [E] | check CMU's page first |
| SAM 3D Body, for the test | Hugging Face, facebook/sam-3d-body-dinov3 | 2.1 GB, plus the MHR body, 0.7 GB in a mirror [S] | SAM License; needs an account and sharing contact details with Meta |
| GEM-X, only if the first passes | Hugging Face, nvidia/GEM-X | 3.5 + 3.4 + 0.2 GB | NVIDIA Open Model License |

## Sources

- Video: [SAM 3D Body](https://github.com/facebookresearch/sam-3d-body), [paper](https://arxiv.org/pdf/2602.15989), [licence](https://raw.githubusercontent.com/facebookresearch/sam-3d-body/main/LICENSE), [files](https://huggingface.co/facebook/sam-3d-body-dinov3/tree/main); [MHR](https://github.com/facebookresearch/MHR); Apple versions [fork](https://github.com/PoisedLabs/sam-3d-body/pull/3), [waiting change](https://github.com/facebookresearch/sam-3d-body/pull/125); [GEM-X code](https://github.com/NVlabs/gem-x), [card](https://huggingface.co/nvidia/GEM-X), [licence](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/); [ViPE](https://github.com/ashawkey/vipe) [S]; [DuoMo](https://arxiv.org/html/2603.03265); [GVHMR licence](https://raw.githubusercontent.com/zju3dv/GVHMR/main/LICENSE); [PromptHMR licence](https://raw.githubusercontent.com/yufu-wang/PromptHMR/main/LICENSE); [WHAM licence](https://raw.githubusercontent.com/yohanshin/WHAM/main/LICENSE); [TRAM](https://raw.githubusercontent.com/yufu-wang/tram/main/README.md); [Multi-HMR](https://github.com/naver/multi-hmr); [SMPL licence](https://smpl.is.tue.mpg.de/modellicense.html)
- Sport: [AthletePose3D](https://arxiv.org/html/2503.07499v2); [AthleticsPose](https://arxiv.org/html/2507.12905v1); [alpine skiing](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6806076/); [YouTube terms](https://www.youtube.com/static?template=terms)
- Libraries: [surf data](https://zenodo.org/records/14359617); [CMU 134 as listed by KIT](https://motion-database.humanoids.kit.edu/details/motions/1001/?listpage=1); [100STYLE](https://zenodo.org/records/8127870); [Bones SEED](https://huggingface.co/datasets/bones-studio/seed), [licence](https://bones.studio/info/seed-license); [AMASS licence](https://amass.is.tue.mpg.de/license.html); [skateboard pack](https://beforesandafters.com/2024/09/26/the-making-of-skateboard-capturing-the-dynamic-animation-of-skateboarding/); [Bandai Namco](https://www.cgchannel.com/2022/05/download-3000-free-mocap-moves-from-bandai-namco-research/) [S]; [Mixamo](https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775) [S]; [CGTrader pack](https://cgtrader.com/3d-models/sports/game/water-surfing-actions) [S]
- Games: [Skate](https://www.gamedeveloper.com/design/new-tricks-scott-blackwood-talks-i-skate-i-and-i-skate-2-i-); [Shredders](https://premortem.games/2022/03/21/shredders-shows-that-indie-developers-can-do-realistic-sports-games/); [Grail](https://upakai.itch.io/grail/devlog/734501/how-the-procedural-animation-of-the-skateboarder-works); [Barton Lynch](https://www.thexboxhub.com/exclusive-interview-how-to-bring-surfing-to-xbox-with-andrew-west-of-barton-lynch-pro-surfing/); [Riders Republic](https://www.redbull.com/us-en/levels-riders-republic-episode) [S]; [True Skate](https://store.steampowered.com/app/1958240) [S]; [Skater XL](https://blog.playstation.com/2020/03/03/skater-xl-is-a-new-take-on-skateboarding-games-coming-to-ps4/) [S]; [Overgrowth](https://discussions.unity.com/t/an-indie-approach-to-procedural-animation-gdc-video-talk/538228); [springs](https://theorangeduck.com/page/spring-roll-call); [learned motion matching](https://www.theorangeduck.com/media/uploads/other_stuff/Learned_Motion_Matching.pdf) (times read from a table whose columns were lost: treat as rough); [skateboard robot](https://arxiv.org/html/2602.03205v1)
- Bodies: [turning](https://mdpi.com/1424-8220/21/8/2827); [golf](https://people.stfx.ca/smackenz/Courses/DirectedStudy/Articles/Neal%202007%20Body%20Segment%20Sequencing%20and%20Timing%20in%20Golf.pdf); [arm reaction](https://pmc.ncbi.nlm.nih.gov/articles/PMC2290411) [S]; [sway](https://www.scilit.net/publications/14686378850343c650991107bbedac3a) [S]; [head and trunk](https://pmc.ncbi.nlm.nih.gov/articles/PMC4886158) [S]; [slackline](https://www.frontiersin.org/articles/10.3389/fspor.2022.831362/full); [free arms](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2025.1688698/full); [river surfing](https://d-nb.info/1369161786/34), [first report](https://cris.fau.de/publications/331306594?lang=en_GB); [limbs before body](https://escholarship.org/uc/item/7mj5q8bg)
