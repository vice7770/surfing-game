# How real surfers move: the sources on file

**What this is.** A list of every document in the repo that says how real surfers move their body, with what each one shows about a turn, where it comes from, and how sure it is. It ends with a short summary of what real surfers do in a bottom turn, and when.

**Made** 2026-11-29 on `claude/movement-sources`, from `claude/ride-everything` `3a7a2ff8`. It feeds the new diagram in "The balance loop" section of How the Surfer Moves.

**How.** Twenty readers read the files in full, or searched the long logs. I checked every claim in the summary (section 8) against its source lines. No new footage was read. Line numbers elsewhere come from the readers' notes and may be off by a line or two.

**Where the files are.** Most are on `claude/ride-everything`. Video reads 13 to 25 and some newer syntheses are only on `origin/claude/the-record`, and clips 26 to 29 are on their own branches. Those are open pull requests, not merged. Each entry names its branch when it is not `claude/ride-everything`.

**How to read it.**
- **Kind:** footage (a video read, made with the `surf-video-read` skill), paper, coaching, a synthesis of the footage, or a measurement on the game.
- **Sure:** high, medium or low, with the reason. Most footage is low or medium: one rider, a few turns, a camera above the rider.
- **Hip %** means hip height as a percentage of straight-legged standing hip height (0.88 m in the game).
- **Real s** and **media s**: real seconds, or the video's own clock when the slow-motion factor is unknown.
- **The rail bites** means the board goes onto its rail and the first spray appears.
- **Clip N** is video read N. The registry `origin/claude/the-record:docs/research/new-rider/CLIP-REGISTRY.md` lists them all; there is no clip 4.

---

## 1. Papers and measured data

Only one study measures real turns in the ocean, and it measures the board, not the body. A 2026 scoping review says body studies of bottom turns are "particularly rare" (`docs/research/new-rider/3.3/stance-depth.md` L93–98).

**Forsyth et al. 2024** (Sci Rep 14:8734)
- **Where:** `docs/research/surf-gameplay-research.md` L410–415; `docs/research/new-rider/3.2/README.md` L7171 (row S10, "primary, read by me"); `docs/research/snap-stance-2026-11-03/README.md` L228; `docs/research/angulation-study.md` L158–163.
- **From:** 6 accomplished male surfers, 214 waves, 835 turns. A GPS (10 Hz) and an IMU (200 Hz) in the board's deck.
- **Shows:** bottom turns 99 ± 4° in 0.96 ± 0.04 s, at 1.9 ± 0.1 rad/s and 7.3 ± 0.2 m/s, with 42 ± 3° of rail. Cutbacks and top turns 152 ± 3° in 0.96 ± 0.03 s, 3.0 rad/s, 75 ± 3° of rail. Means ± 95 % confidence. Nothing about the body: "no g-force and no body lean" (angulation-study L160).
- **Sure:** high for the board. Notes:
  - Two readings disagree. `docs/research/stance-map.md` L31 and `docs/research/body-animation-research.md` L54 give 101 ± 7°, 39 ± 4° of rail and 7.5 m/s. The primary reading gives 99 ± 4°, 42 ± 3° and 7.3 m/s. Not settled here; the paper was not re-read.
  - The "1.41 g" and "55° of lean over a 42° rail" are the project's own arithmetic, not the paper's (angulation-study L158–163).
  - The paper does not say how it finds a turn's start, so 0.96 s may leave out the lean-in (`docs/research/bottom-turn-entry-study.md` L18).

**Shormann, Oggiano and in het Panhuis 2020**
- **Where:** `docs/research/new-rider/3.5/stance-frame.md` L281–282; `docs/research/snap-stance-2026-11-03/README.md` L230.
- **From:** about 2,000 tracked waves, 4 riders, 2,060 cutbacks. Read through its abstract only.
- **Shows:** a cutback takes 0.8 ± 0.03 s. Yaw rates of 2.25, 2.75 and 3.25 rad/s for intermediate, expert and pro riders. Speed falls through a turn.
- **Sure:** medium; abstract only.

**Souza et al. 2012**
- **Where:** `docs/research/body-animation-research.md` L56.
- **Shows:** a bottom turn takes 1.05 ± 0.13 s; 4.7 per wave.
- **Sure:** medium; cited, not re-read.

**Moreira and Peixoto 2014; Moreira 2020**
- **Where:** `docs/research/stance-map.md` L32; `docs/research/surf-gameplay-research.md` L432.
- **Shows:** the trunk leans to the inside of a turn; in trim the front foot sits over the board's centre of buoyancy. Directions only, no angles. Manoeuvres last 2.45 ± 0.75 s.
- **Sure:** low to medium.

**Whitting et al. 2024**
- **Where:** `docs/research/board-surfer-physics-sources.md` L35.
- **From:** video of 199 frontside bottom turns in the finals of one pro event, with a 47-feature checklist.
- **Shows:** features at the turn's exit go with the next cutback or top turn. The doc reads this as "distinct turn phases and visible body preparation".
- **Sure:** medium; summary only, and it does not show that the cues cause the turn.

**Weiß et al. 2025** (and a 2024 pilot with one surfer)
- **Where:** `docs/research/stance-map.md` L29; `docs/research/surf-gameplay-research.md` L436–439; `docs/research/new-rider/3.3/stance-depth.md`.
- **From:** 7 surfers on a river wave, with 10 IMUs and video pose estimation.
- **Shows:** peak flexion from straight: hips 55.0° (rear) and 50.0° (front), knees 51.1° and 44.7°, ankles 21.1° and 18.3°. The two legs differ, but not significantly at n = 7. A river wave is less crouched than an ocean bottom turn.
- **Sure:** medium for a river wave; low as an ocean target.

**Borgonovo-Santos et al. 2021**
- **Where:** `docs/research/board-surfer-physics-sources.md` L9, L33; `docs/research/stance-map.md` L30.
- **From:** 23 men doing a pop-up in a lab, with motion capture and four force plates.
- **Shows:** the pop-up takes 1.20 s (0.71 s pushing, 0.48 s reaching the stance). Feet 0.63 m apart; 72 % of the weight on the front foot at the reach. Not a riding stance and not a turn.
- **Sure:** high for the lab pop-up; nothing for turns.
- **Note:** the "30–80° of knee flexion" often quoted with it is Everline 2007, a practitioner review with no data (`docs/research/new-rider/3.3/README.md` L2174–2186).

**Seixas et al. 2023**
- **Where:** `docs/research/new-rider/3.3/stance-depth.md`.
- **Shows:** aerial landings by top-5 pro surfers, 97 landings: front knee at 113.78 ± 19.90°. Not a bottom turn.
- **Sure:** medium.

**de Sousa 2022** (a master's thesis)
- **Where:** `docs/research/stance-map.md` L33; `docs/research/snap-stance-2026-11-03/README.md` L233.
- **From:** a bottom-turn observation tool checked by 7 coaches. No surfers were measured (`docs/research/new-rider/3.3/README.md` L2174–2186).
- **Shows,** as three phases:
  - **Preparation:** the head toward the bottom, the knees at 90–110°.
  - **The base:** the head toward the lip, the knees and hips at 90° or less, the body leaning in until the inside hand nears the water.
  - **The finish:** the knees and hips extend, the weight goes to the back foot, the rail is released, the trunk rotates, and the chest and lead arm point at the lip.
- **Sure:** medium as a coaches' consensus; it is not a measurement.

**Human balance and reaction time (standing people, not surfers)**
- **Where:** `docs/research/new-rider/design.md` L50–60; `docs/research/new-rider/3.2/README.md` L219–233; `docs/research/surf-gameplay-research.md` L445–453; `docs/research/new-rider/ruling-29.md` L192–206.
- **Shows:**
  - **Nashner 1977:** leg postural responses start at 90–100 ms. This is the source of the game's 0.1 s delay. It was recalled, not re-read, and is tagged provisional.
  - **Horak and Nashner 1986:** automatic responses start 73–110 ms after the floor moves. They begin at the ankle and spread to the thigh and trunk: ankle, then hip, then a step.
  - **Slower responses:** functional responses take 120–180 ms. Visual reaction takes about 243 ms in elite athletes, against 274 ms in others (Barrett 2020).
  - **Vision (Paillard 2011):** better surfers rely less on vision for balance.
  - **Prediction (Kuo 2005, Gawthrop and Loram 2011, Miall 1993):** people balance by predicting their body over their own delay with an internal model. Recalled.
  - **Moving supports:**
    - On a balance board, turning body segments (counter-rotation) does more of the balancing than the pressure under the feet; on a firm floor the feet do most of it (van den Bogaart 2022).
    - On a slackline, the feet move faster than the body (Stein and Mombaur 2022).
    - Both come from a delegated search and were not re-verified (`docs/research/new-rider/3.2/README.md` L7171–7172).
- **Gap:** no source gives a surfer's own reaction time (surf-gameplay-research L600).
- **Sure:** medium for standing balance; none of it is about surfing.

**Borrowed from other sports**
- **Where:** `docs/research/new-rider/3.5/stance-frame.md` L284–292.
- **Shows:** expert skiers flex between turns and extend through the turn (Komissarov 2022). In a skateboard half-pipe the best pump is to stay crouched into the bottom and extend just after it (Kogelbauer 2024, 2 skaters).
- **Sure:** low for surfing. The doc warns that the ski pattern is the opposite of most surf footage.

**Not about the body:** fin forces (Kniesburges 2025, quoted as about 300 N in `docs/research/surfing-maneuver-forces.md` L16 and as up to about 800 N in `docs/research/bottom-turn-entry-study.md` L84); planing and hull papers (Savitsky 1964; Brown and Klosinski 1994) in `docs/research/angulation-study.md`.

---

## 2. Coaching (what to do, not what was measured)

**A coaching reel: Jesse Mendes, frontside top turn**
- **Where:** `docs/research/animation-realism-2026-10-22/phase2-video-check.md`.
- **Shows:**
  - "Compress down the face; start leaning toward the wave at the flat" (L17).
  - In the bottom turn: crouch lower, lean forward to dig the rail, back knee tucked inside (L18).
  - "The head is the steering wheel: the head first, then the shoulders, arms and hips" (L19).
  - Decompress on the climb (L20).
  - "At three quarters of the face, already look where you go next; chest and hips follow" (L21).
- **Sure:** medium as coaching. The reel's steps are paraphrased; the rider was not measured.

**Coaching pages and instructional videos**
- **Where:** `docs/research/stance-map.md` L34–43. The doc's own rule: coaching counts as medium, footage as low (L9).
- **Shows:**
  - **SurfDeeper:** eyes where you want to go.
  - **Cornish Wave:** the weight 70/30 onto the front foot into the bottom turn, and 40/60 onto the back foot in top turns.
  - **Rapture:** about one pump a second.
  - **Bali Surfing Camp:** compress low into the bottom turn while looking at the lip, decompress up the face, and guide the head, shoulders and hips through the turn.
  - **Hobgood:** a low, compact bottom turn, rotated with the hips; at the top, an arm up opens the shoulders.
  - **Knox:** a deep bottom turn, heavy on the back foot.
  - **Stills from two videos:**
    - Kerr at the drop: trunk at 50–65°, knees at 100–115°.
    - Gudauskas at the base of a bottom turn: trunk at 60–70°, knees at 80° or less, the lead hand at the water.
- **Sure:** medium for the coaching; low for the angles read off stills.

**Other coaching on file**
- **Where:** `docs/research/body-animation-research.md` L74 (unsourced, "not measured while riding", L65); `docs/research/snap-stance-2026-11-03/README.md` L231 (Rapture on the snap); `docs/research/new-rider/ruling-29.md` L120–124 (tagged "coaching, general").
- **Shows:**
  - The head leads, then the lead shoulder, the trailing shoulder, the hips, the board (body-animation-research).
  - In the snap, the head and shoulders rotate first, "as fast as possible", with 80–90 % of the weight on the back foot (snap-stance).
  - Surfers turn by leading with the head, shoulders and hips, and the board follows the feet (ruling-29).
- **Sure:** medium as coaching.

**Unsourced statements**
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/board-slips-away.md` L49–51.
- **Shows:** a real surfer banks the body with the deck, angles both feet, and carries a roll moment through the sole and the rail.
- **Sure:** low; no source is given.

---

## 3. The video reads, clip by clip

All are footage read from screenshots of the browser pane. In every clip, the leg-depth rulers fail on at least some frames (a camera above or beside the rider hides the knee's bend), and from clip 7 on no read names a depth rung. Arm and board timings on the clip's own frame grid are the most solid numbers.

**Clip 1: Kirra, a slowed-down session (Kelly Slater, from the title)**
- **Where:** `docs/research/new-rider/3.4/kirra-reference.md`, `docs/research/new-rider/3.4/kirra-reference-50-196s.md`.
- **From:** YouTube 3nfW6OLiyYw, 854×480, rider 25–110 px. A montage of at least 5 surfers. Slowed about 3–4×, not verified.
- **Shows:**
  - **Depth:** in turns the body goes tall, then low, then tall, with the low from the entry through the peak in 3 of 3 turns. Hips drop to 45–60 % and come back to 75–85 % (50-196 L11, L87–90).
  - **Fore-aft:** the hips sit back over the tail at the load (kirra-reference L31–34, L54).
  - **Twist:** the trunk is turned toward the wave ahead of the hips by "maybe 30–40°", seen from behind (50-196 L92).
  - **Arms:** at the deepest points the lead hand is near the front knee or rail and the other arm trails low (50-196 L9).
- **Sure:** low; small rider and slowed clock.

**Clip 2: Samuel Pupo, Kirra**
- **Where:** `docs/research/new-rider/3.4/video-ref-2.md`.
- **From:** Short JBgWB825c-g, 360×640, rider 100–190 px, probably real time, an edit of 2 or 3 rides.
- **Shows:**
  - **Depth:** the deepest frames come at the start of each section, with no rise before the load (L31), which disagrees with clip 1. Hips at 50–60 % at the lowest, held low for 3–4 s (L38).
  - **Twist:** the shoulders look rotated further than the hips; the order cannot be confirmed (L24, L57).
  - **Arms:** wide and level in carves, one arm overhead at the lip (L36).
- **Sure:** low.

**Clip 3: Nias (the owner's first clip)**
- **Where:** `docs/research/new-rider/3.4/video-ref-3.md`.
- **From:** Short GD8vS7_faSo, a drone, rider 55–95 px.
- **The owner's words:** "not compressing but more like crouching ... compress should be more down and sharper turn" (L3).
- **Shows:**
  - **Depth:** mostly upright (hips at 75–95 %). Short spikes to 35–50 % for 0.25–0.5 s at the start of turns, and no crouch held over 1 s (L37, L44). Tall, deep, tall in about 1–1.5 s (L77).
  - **Order:** the upper body seems to drop first and the board's edge after (L41).
  - **Twist:** the shoulders are ahead of the hips by an estimated 30–45° (L46).
  - **Arms:** low and drawn in at the deepest points (L53).
- **Sure:** low.

**Clip 4:** no document. The registry records it as a gap.

**Clip 5: Dave Rasta**
- **Where:** `docs/research/new-rider/3.5/video-ref-5-dave-rasta.md`.
- **From:** Short rNDI0GcDDYU, rider 80–120 px, probably real time.
- **Shows:**
  - **Depth:** three held lows of about 1.75 s, 2 s and at least 2.9 s, at hips 45–55 % (L19–23). This is the first rider to hold a low for seconds. The low comes at the entry and lasts through the peak in 3 of 3 turns (L34–42).
  - **Order and twist:** the chest and shoulders rotate toward the face before the board is on its rail, about 30–45° ahead of the hips (L72–74). The hands reach the board before the hips reach their lowest (L73).
  - **Arms:** at the load, the lead hand is down at the knee or rail and the rear arm is raised to head height, in 3 of 3 turns (L79–82).
- **Sure:** low to medium; one rider, three turns, real time not verified.

**Clip 6: Mason Ho**
- **Where:** `docs/research/new-rider/3.5/video-ref-6-mason-ho.md`.
- **From:** Short sjYBGrL1Q_U, rider 200–300 px, real time. One bottom turn straight after a take-off, about 0.40 s long.
- **Shows:**
  - **Depth:** the rider is lowest at the end of the drop, before the turn. He is "already extending" as the board comes round, and tallest at the peak: low, then tall (L156–166, L202–207). This is the one exception to "low at the entry" (1 of 9). The doc says it may be about take-offs.
  - **Twist:** the shoulders and hips come round together within ±15°, a weak "did not see" (L167–171).
- **Sure:** low to medium; one turn.

**Clip 7: Rip Curl, tube and trim**
- **Where:** `docs/research/new-rider/3.5/video-ref-7-ripcurl-tube-and-trim.md`.
- **From:** Short oCelSQ2iteU, 24 fps, rider about 620 px, from behind and above. No turn in 13 s (L45).
- **Shows:**
  - **Depth:** most "crouches" are the trunk folding over long legs (75–85 %) (L69–76).
  - **Order:** coming up from a tuck, the legs lead the trunk by about 0.5 s and the head comes last (L53–57). Going down, the knees and trunk fold together (L58–60).
  - **Fore-aft:** the hips move back and the shoulders forward over feet that never move: 0 steps in 13 s (L241–245, L282).
- **Sure:** medium for these body channels; no turn.

**Clip 8: Malibu montage**
- **Where:** `docs/research/new-rider/3.5/video-ref-8-malibu-montage.md`.
- **From:** Short Th2TMrOUx1E, 60 fps, a montage of at least 8 shots and 3 boards, mostly side-on.
- **Shows:** one bottom turn in four beats (L310–317):
  - **Entry (0.15 s):** the rear leg extends backward first.
  - **Load (0.30 s):** the body settles onto the rail at its lowest; the lead arm reaches forward and down past the rail.
  - **Peak (0.20 s):** the board is near vertical; the rear arm swings above the shoulder while the body is still low.
  - **Exit (0.25 s):** the body extends, then folds over the board at the top.
- **Also:**
  - **Timing:** bottom turn to top turn takes 1.00 s (L118–119).
  - **Arms:** in 3 of 4 direction changes the rear arm is overhead before or as the legs extend (L56–66).
  - **Legs:** the two legs are at different extensions, 97/86 % and 88/76 % (L72–77).
- **Sure:** low to medium; a montage, and the feet are hidden at the load.

**Clip 9: Ponta Preta**
- **Where:** `docs/research/new-rider/3.5/video-ref-9-ponta-preta.md`.
- **From:** YouTube qUm3eO2EFBc, first 30 s, 1440p, 30 fps, two riders, near side-on.
- **Shows:**
  - **Arms:** in a carve the rear arm is above the head 0.07–0.10 s before the board does anything, and held about 0.7 s; the other rider leads by about 0.3 s (L57–61). The roundhouse cutback uses the lead arm instead, with no overhead arm (L385–389).
  - **Trunk:** still folded 60–70° 0.4 s after the board has come round (L406).
  - **Fore-aft:** the hips go back and the shoulders forward over planted feet (L392–397).
  - **Timing:** the carve takes 0.70 s and the cutback 1.10 s (L158).
- **Sure:** medium for the arm lead (30 fps grid, 2 of 2 turns).

**Clip 10: Mentawai, drone**
- **Where:** `docs/research/new-rider/3.5/video-ref-10-mentawai-drone.md`.
- **From:** YouTube oRL0q5rDZWc, 1080p, 25 fps, a drone behind and above.
- **Shows** the clearest bottom-turn order on file (L201–206):
  - **Arm (0.08 s):** the lead hand leaves the body, then the rear arm goes out to head height. The board is flat, the legs long, the trunk still.
  - **Set (0.08 s):** both arms are wide and the weight goes back. Still no spray.
  - **Entry and load (0.12 s):** the rail bites and the body sinks onto it. The arms stay where they are.
  - **Exit (0.14 s):** the board comes round and climbs.
- **Also:**
  - **Timing:** the first arm movement comes 0.16 s before the board acts, and the rear arm 0.12 s before (L40). From the first spray to the board coming round takes 0.26 s; from the first arm movement to the top of the climb, 0.87 s (L112–129).
  - **Top turn:** no raised arm. The body does not change for 11 frames, and stays folded 0.4–0.5 s after the board has finished (L208–211).
- **Correction in the doc:** 0.87 s is below Forsyth's band, not inside it (L123–129).
- **Sure:** medium; one turn, and the drone cannot show a hand above the head.

**Clip 11: one ride at 60 fps**
- **Where:** `docs/research/new-rider/3.5/video-ref-11-one-ride-60fps.md`.
- **From:** Short Ew5j1uqExVA, 60 fps, one ride, near side-on.
- **Shows:**
  - **Arms:** the rear arm is above the head 0.07–0.10 s before the rail bites, and above the shoulder 0.10–0.13 s before. The rise itself takes 0.17–0.22 s, then the arm is held (L44). Turn 2 leads by 0.13–0.20 s (L46). Both direction changes into a climb take the raised arm; trim does not (L48).
  - **Legs and trunk:** the legs extend as the rail banks, and the trunk comes up to 15–20° in the climb (L93–94, L183). In 7 transitions the trunk and legs never move in opposite directions (L98–99).
- **Sure:** medium; 60 fps, two turns, one rider.

**Clip 12: Maldives montage**
- **Where:** `docs/research/new-rider/3.5/video-ref-12-maldives-montage.md`. A newer copy with corrections is on `origin/claude/the-record`.
- **From:** Short HhJo76wwkZc, 1440p, 24 fps, 8 shots of one surfer.
- **Shows:**
  - **Arms:** an arm rises while the trunk folds, in 3 of 3 timed turns, over 0.17–0.33 s (L106–112). It leads by 0.04–0.12 s (L134). 6 of 7 turns take an overhead arm; the bottom turn of shot 6 does not, and the lead arm reaches past the rail instead (L132–146).
  - **Fore-aft:** the hips are back and the shoulders forward, with the head thrust forward of the shoulders (L349–353).
  - **Gaze:** the first gaze reading in the series. The head is turned down the line, the gaze below horizontal at the water ahead, in 4 frames (L363–368).
- **Corrections (the-record copy, L2–4, L432–461):** the 80° trunk angle is withdrawn, and a "hands low" frame is contradicted by a sharper read.
- **Sure:** low to medium.

**Clip 13: Kandui, one ride**
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/video-ref-13-kandui-one-ride.md`, PR #410.
- **From:** Short 9k-MU6Q5Lhc, 30 fps, from near water level, rider 355–620 px. The author corrected the first version (L11–25).
- **Shows:**
  - **The arm in the open-face bottom turn** where he sets his line: the rear hand is above the head at 3.100 s, while the board stays flat until 3.266 s. The rail bites at 3.283 s, a lead of 0.18 ± 0.05 s (L190).
  - **The arm elsewhere:** the other three direction changes take no overhead arm, including a bottom turn into a climb. There the lead arm reaches forward and down past the rail, and the rear arm goes back and low (L191–197).
  - **Depth:** while he sets his line he compresses, extends and compresses again (2.4–3.8 s), and the rail bites near the extension (L37).
  - **Gaze:** below horizontal, at the water ahead of the nose (L243).
- **Sure:** medium; the native frame grid, but one rider.

**Clip 14: Erin Brooks**
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/video-ref-14-erin-brooks-last-wave.md`, PR #412.
- **From:** Short 8d_lrXoiRa4, 25 fps, from the beach, a small rider (head 20–31 px).
- **Shows:**
  - **Arms:** the arm leads in 2 of 6 direction changes, both off the top of the wave, by 0.14–0.16 s or more. The turns at the bottom take none (L86–99).
  - **The brace:** a foam impact is met "already folded, already compressed, arm high — not a reaction after contact" (L24, L373).
  - **Depth:** in a bottom turn the knees bend and the trunk folds (L196).
- **Later correction:** a 0.22 s leg pump read here was withdrawn (`origin/claude/the-record:docs/research/new-rider/3.5/pump-rate.md` L35–44).
- **Sure:** low to medium.

**Clip 15: Mikey February, "Shortyhead"**
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/video-ref-15-mikey-february-shortyhead.md`, PR #414.
- **From:** Short 3yxY-F_AEds, 25 fps, one 18.56 s ride with at least 10 turns.
- **Shows:**
  - **Arms:** a hand above the head leads the turn in 3 of 7 resolved turns, all at the top of the wave. All four clean misses are at the bottom (L102–120). Sometimes the leading hand is the lead hand, not the rear one (L120).
  - **The brace:** a floater landing is met already folded and compressed, 0.16 s before contact (L410).
- **Sure:** low to medium.

**Clip 16: a mid-length trim run**
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/video-ref-16-mid-length-trim-run.md`, PR #415.
- **From:** Short NQ6dkvD2gHU, 24 fps. No turn (L19–21).
- **Shows:**
  - **Pumping:** the head's height rises and falls on a 0.92 s cycle, 0.50 s down and 0.42 s up. The doc does not say whether the legs or the trunk drive it (L42–50).
  - **Arms:** no hand above the shoulder in 14 s (L72).
- **Sure:** low to medium; not a turn.

**Clip 17: Malibu, drive and re-entry**
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/video-ref-17-malibu-drive-and-reentry.md`, PR #417.
- **From:** Short nyABF8GNwrU, 60 fps, side-on. One turn, a vertical re-entry.
- **Shows:**
  - **Arms:** the rail is set by 6.60 s and the hand is above the head at 6.87 s, so the arm comes after the rail but 0.33 s before the redirect (L67–69, L233–238).
  - **Legs:** the knees are drawn up before the landing (L277).
  - **Feet:** they never slide (L21–25).
- **Sure:** low to medium; one turn.

**Clip 18: two turns in six seconds**
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/video-ref-18-two-turns-in-six-seconds.md`, PR #420.
- **From:** Short 2Z_wZFjKAOU, 60 fps, side-on. A cutback (about 0.80 s) and a re-entry (about 0.62 s), 1.58 s apart (L38–45).
- **Shows:**
  - **Arms:** in the re-entry the arm comes with the rail (0.00 ± 0.05 s), 0.29 s before the board is vertical. The cutback takes no raised hand (L42–46). A hand "above the head" can come from the head dropping, so the shoulder line is a better test (L52–54).
  - **Depth:** the knees come up and the trunk folds at least 0.33 s before landing (L298).
  - **Fore-aft:** the whole upper body moves back over unmoved feet before the cutback (L259–266).
- **Sure:** low to medium.

**Clip 19: the wipeout clip**
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/video-ref-19-the-wipeout-clip.md`, PR #422.
- **From:** Short V8SCdpuYnKM, "where the head goes, the body follows", 60 fps, one ride.
- **Shows:**
  - **In a re-entry:** a hand crosses the shoulder line with the rail set (0.04 ± 0.04 s), and 0.21 s before the redirect. He extends through it (L56–66).
  - **The wipeout:** the board is buried in foam, its nose pitches up, and it escapes over about 0.36 s. He answers with both arms up and goes taller, not lower, staying upright about 0.4 s after the board is past vertical. His feet are hidden (L21–38). There is no take-off, so it says nothing about the first second after standing (L40).
- **Sure:** medium for the sequence of the fall; low for the cause.

**Clip 20: the re-stand**
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/video-ref-20-the-re-stand.md`, PR #423.
- **From:** Short G1qplJLdOJM, about 30 fps. No turn.
- **Shows:**
  - **The recovery:** a lost stance and a recovery that looks like a pop-up. He folds forward, puts both hands on the deck with the hips above the shoulders, lifts the hands, and stands.
  - **Timing:** from the loss to standing tall takes 0.93 ± 0.06 s; from the lowest point, 0.48 ± 0.04 s (L261–271).
  - **Arms:** the hands never rise above the shoulder line (L49–57).
- **Sure:** medium.

**Clip 21: Margo, montage**
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/video-ref-21-margo-montage-recovery.md`, PR #428.
- **From:** Short JyuQD2apZHQ, 30 fps, a montage.
- **Shows:**
  - **Foam:** he meets it by folding the trunk hard forward, with the hands toward the deck and the feet kept (L253).
  - **A save:** from the fold to standing takes 1.20 s; from the lowest point, 0.73 s (L43–44).
  - **Arms:** "arms up" is his turn signature, not a fall signature (L61).
- **Sure:** medium for the clock; low for the meaning.

**Clip 22: Rifles, one ride**
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/video-ref-22-rifles-one-unbroken-ride.md`, PR #430.
- **From:** Short YybXum0o4YI, 60 fps, a small rider.
- **Shows:**
  - **A layback snap**, almost certainly on purpose: from the lowest point to standing takes 0.43 s (L43–59).
  - **Arms:** a hand is above the shoulder in 4 of 8 frames, all of them in turns (L80).
  - **Posture:** folded forward about 45 % of the time, with the head up in the deep folds (L271–277, L318).
- **Sure:** low to medium.

**Clip 23: Mikey February, CI**
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/video-ref-23-mikey-february-ci-surfboards.md`, PR #432.
- **From:** Short 4cd6S0rD9pE, 25 fps with slow-motion stretches inside (L29–34). Same rider and film as clip 15, a different ride.
- **Shows:**
  - **Arms:** a drive off the bottom with the board on its rail and a hand above the head (L130, L138). This goes against clip 15's "top of the wave only".
  - **Posture:** a folded trunk is the resting posture (L285).
- **Sure:** low.

**Clip 24: a roundhouse (Kelly Slater, from the title)**
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/video-ref-24-kelly-slater-roundhouse.md`, PR #433.
- **From:** Short jPOoZnxF3Sw, 24 fps, rider about 150 px.
- **Shows:**
  - **A laid-out passage:** the board's nose goes above his head and he folds over it, lies flat, and is standing again 1.83 s later. So "the nose above the head" does not predict a fall; "the board past vertical and leaving him" does (L29–45, L316).
  - **Posture:** the trunk is most upright in trim at speed and deepest in broken water (L108–120).
  - **Head:** up in turns (L294).
  - The arm's lead could not be timed (L169).
- **Sure:** low to medium.

**Clip 25: "Come on boys", Malibu**
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/video-ref-25-come-on-boys-malibu.md`, PR #434.
- **From:** Short wHMEeY29v9I, 60 fps, three riders, no turn. Its headline about the board leaving a rider is struck (L3–21).
- **Shows:** what stands: through 40 frames of broken water the trunk stays folded at about 30–32° and the hand stays at or below the shoulder (L18–19, L66). The head is up and turned down the line (L343).
- **Sure:** low; no turn.

**Clip 26: Steph, Lances Right**
- **Where:** `origin/claude/video-ref-26:docs/research/new-rider/3.5/video-ref-26-steph-lances-right.md`.
- **From:** Short uMfa7xmy53o, 24 fps, slow-motion factor unknown.
- **Shows:**
  - **Twist:** inside one turn the board turns about four times as far as the shoulder line (26° against 7 ± 13°). It is an angle in the picture, not a measured twist (L97–119).
  - **Arms:** split in 13 of 13 turn frames, and both low in 10 of 10 drive frames (L184–188).
  - **Legs:** the two legs are bent very differently in a pocket turn (L152–153, L174–180).
- **Sure:** low to medium.

**Clip 27: Jai Glindeman, down carve**
- **Where:** `origin/claude/video-ref-27:docs/research/new-rider/3.5/video-ref-27-jai-glindeman-down-carve.md`.
- **From:** Short OhZwR1dW_RQ, 24 fps, media seconds.
- **Shows:**
  - **Gaze:** ahead or into the turn in 8 of 8 frames, never at the board. The head does not follow the trunk (L344–348).
  - **Arms:** different from each other whenever anything happens, and the same when nothing does (L338–342).
  - **The bottom turn:** the board flattens, he comes upright as he drops, then the lead arm rises and reaches forward as he banks (L330).
- **Sure:** low to medium.

**Clip 28: Gabriel Medina, a take-off**
- **Where:** `origin/claude/clip-28-medina-takeoff:docs/research/new-rider/3.5/video-ref-28-medina-takeoff.md`.
- **From:** YouTube g3fe9BRoeaI, about 30 fps, slowed by a factor of 0.55 ± 0.06 measured from one jump (L125). Filmed from the front.
- **Shows,** in the take-off:
  - **Hands:** they are planted and loaded about 0.37 real s before the trunk rises (L187).
  - **Order:** the trunk rises, the head pauses for 0.11 s, the trunk rises again, a foot lands, and he stands. From the trunk rising to standing takes 0.44 ± 0.07 real s (L186–216).
- **No turn** was measured (L376).
- **Sure:** medium for the order; one take-off.

**Clip 29: Hughie Vaughan, Stab High**
- **Where:** `origin/claude/video-ref-29:docs/research/new-rider/3.5/video-ref-29-hughie-vaughan-stab-high.md`.
- **From:** Short tqEm0RSmz6I, 30 fps, media seconds. A wave pool. Corrected: the "first foot" at 0.69 s is a hand (L5–37).
- **Shows:**
  - **Gaze:** the head is up and ahead in 50 of 50 frames, never at the board. At the take-off it is aimed down the line while the chest is still flat on the deck (L494–506).
  - **Hands:** they stay planted while the chest rises (L240–241).
  - **Arms:** different from each other in turns (9 of 16), matched and low in trim (5 of 16) (L513–519).
  - **A loss:** the board leaves first; his knees tuck, his head stays up and one arm sweeps (L404–428).
- **Sure:** medium for the gaze counts; a pool, not the ocean.

**Independent reads.** Codex has made its own blind reads of clips 11–16 and 26–29 (`origin/codex/surf-motion-11-13`, `origin/codex/surf-motion-14-16`, `origin/codex/movement-clips-26-28`, `origin/codex/clip-29-setup`, `origin/codex/clip29-movement-followup`). The registry asks that they not be quoted into a reader's brief, so they are listed here and not summarised. The project's own comparisons are `origin/claude/the-record:docs/research/new-rider/3.5/independent-video-review-11-13.md` and `video-review-14-16.md`. They accept the corrections to clips 12 and 14, revise clip 13's arm count from 0 of 3 to 1 of 4, and agree only in part on clip 16's pump.

---

## 4. Syntheses and rulings that combine the reads

**The engine targets** (footage synthesis)
- **Where:** `docs/research/new-rider/3.5/engine-target.md`. A newer, longer copy is on `origin/claude/the-record`.
- **What:** the footage rows the engine should meet, each with its population.
- **The newest copy says:**
  - **The arm:** an arm leads the rail in 16 of 28 direction changes across 7 clips. "No separator may be built from this" (L217–225).
  - **The brace:** a brace taken before foam hits is anticipation, not a reaction (L227–231).
  - **Pumping:** the trunk pump at 0.55–0.60 s is now contested.
  - **The low:** "low at the entry in 8 of 9 turns" is still open against clip 6 (rows 13 and 18).
  - **The trunk:** every trunk angle from a raised camera is withdrawn (L376–379).
- **Sure:** medium; it labels each row as single or saturated.

**The stance frame** (footage synthesis)
- **Where:** `docs/research/new-rider/3.5/stance-frame.md`.
- **What:** turns footage hip % into the game's stances.
  - Resting stance 75–95 %; a holdable crouch 55–65 %; short dips to 35–50 % for 0.25–0.7 s.
  - The game's Tall is 89 %, Crouch 66 % (no clip shows a rider there), Compress 55 % and the tuck 38 %.
  - A dip is the loaded part of a turn of about 1 s (L279–293).
- **Sure:** medium for the bands, but the leg rulers were later found to fail in broadside footage.

**The body channels** (footage synthesis)
- **Where:** `docs/research/new-rider/3.5/body-channels.md`.
- **What:** there are at least three body channels (leg depth, trunk fold, arms), plus the hips moving fore and aft. The game moves the knees in 0.05 s and the arms in 0.15 s, the reverse of the footage's order (L236–243).
- **Sure:** medium to low.

**The trunk** (game, with a ruling on footage)
- **Where:** `docs/research/new-rider/3.5/trunk-mass.md`.
- **What:** no trunk angle from the footage may be quoted. In 13 clips no folded frame has passed the gate that checks it (L13–30). In 18 transitions the trunk and legs never moved in opposite directions (L144–146).

**Codex's movement review** (a ruling, 2026-11-18)
- **Where:** `docs/research/new-rider/3.5/canyon-movement-review.md`.
- **What:** in clip 10 the arm opens about 0.12 s before the tail spray. A universal arm lead "would bake one rider's choice" (L15, L41). Keep the timing differences between arms, legs, trunk and board, without fixed numbers (L26).

**The round log of 3.5**
- **Where:** `docs/research/new-rider/3.5/README.md`.
- **What:**
  - Four arm carriages from the footage: rest, reach, over and wide (L1685–1700).
  - The game's arm carriage is drawn only; it does not change the physics (L1889–1900).
  - The dip "at turn entry, as all five clips show" is left to the owner's word (L858–866).

**The consult log** (rulings)
- **Where:** `docs/research/new-rider/3.5/consult-codex-2026-11-18.md`; the full log is on `origin/claude/the-record`.
- **What:**
  - **Rulings:** the arm lead is conditional, and the trunk angles are withdrawn.
  - **Gaze:** early gaze is recorded for clips 27–29. For clip 28 it is only in the log, not in the clip's own read.
  - **On planning:** "A person, who also reacts in about 0.1 s, plans a turn before starting it" is Claude's own reading, not a source (L6368). "A real surfer also sees the face ahead" is an open question (L6512).

**Ruler calibration** (method)
- **Where:** `origin/claude/the-record:docs/research/new-rider/3.5/ruler-calibration.md`.
- **What:** tests the footage rulers on the game's own bodies.
  - A trunk angle from a raised camera bounds nothing.
  - The leg chain fails because of the direction the knees point.
  - The footage to ask for: a lens level with the rider, looking along the board from the nose or the tail (L25–36, L372–385).

**Stance depth** (paper review)
- **Where:** `docs/research/new-rider/3.3/stance-depth.md`.
- **What:**
  - No one has measured body depth in an ocean bottom turn (L93–98, L384–386).
  - Hof 2005's arithmetic: a lower stance takes more side force but reacts about 15 % slower.

**The rider's design** (design)
- **Where:** `docs/research/new-rider/design.md` L50–60, L183.
- **What:** Nashner 1977 and Horak and Nashner 1986 as above. The delay may be tuned between 80 and 150 ms.

**Ruling 29** (a ruling)
- **Where:** `docs/research/new-rider/ruling-29.md`.
- **What:** the coaching line about the head, shoulders and hips leading (L120–124), and the predictive balance models (L192–206).

**The board's roll plant** (game)
- **Where:** `docs/research/new-rider/roll-plant/README.md`.
- **What:** Forsyth only. An inference that a human's yaw inertia gives the board a 0.15–0.2 s yaw time constant (L209–212).

**The turn-body round** (game, with the owner's clip)
- **Where:** `docs/research/turn-body-2026-11-10/README.md`.
- **What:** the owner's own reference clip, never named. The surfer bends the knees more and "never stops moving", and leads with the head and chest where the game leads with the board (L46, L109, L151).
- **Sure:** low.

**The turn-pair round** (game, unsourced reference)
- **Where:** `docs/research/turn-pair-2026-11-10/README.md`.
- **What:** an unnamed "reference surfer" takes about 3.5 s per pair of turns and about 1.2 s from the bottom turn to the top turn (L6–7, L68–69).
- **Sure:** low; no source.

**The snap-carve round** (game, unnamed video)
- **Where:** `docs/research/snap-carve-2026-11-08/README.md` L65–67.
- **What:** an unnamed video in which the shoulders lead and the arms follow.
- **Sure:** low.

**The carve-flex and compress-exit rounds** (game)
- **Where:** `docs/research/carve-flex-2026-11-10/README.md`, `docs/research/compress-exit-2026-10-29/README.md`.
- **What:** "coaches read the bottom turn's extension as progressive", and knee figures whose source was later corrected (see section 6).
- **Sure:** low.

---

## 5. Read, with no real-surfer body evidence

These were read and hold only game measurements, or cite the sources above without anything new:

- **Studies on the old rider:** `lean-in-study.md`, `bottom-turn-entry-study.md`, `body-lean-study.md`, `rail-change-study.md`, `rail-control-study.md`, `carve-drag-study.md`, `carve-lab.md` and `reference-wave.md`. `angulation-study.md` is the same, apart from its Forsyth correction.
- **Other notes:** `surfing-maneuver-forces.md` (fin forces), `body-fluidity.md`, `surf-physics-calibration.md`, `ride-report.md`, `ride-report-practice.md`, `gameplay-video-reference.md` (footage of another game) and `tube-spray-reference-2026-11-14/` (spray).
- **New-rider docs:** `3.3/33i-stills/` (the game's fall), `3.5/body-banks.md`, `3.5/results/analyser-bottom-turn/`, `3.5/planing-latch-band.md`, `3.5/crouch-collision.md` (bands from the stance frame only), `3.5/playing-agent-scope.md` (it re-quotes the above; it holds nothing on planning by real surfers), `3.1/README.md` and `rail-dig/README.md`.
- **Dated rounds:**
  - Game only: `wall-body-2026-11-11/`, `board-in-water/ruling-27.md`, `turn-body-2026-11-10/drawn-fixes.md`, `leg-drive-2026-11-10/`, `face-hold-2026-11-10/`, `owner-decisions-2026-11-13.md`.
  - Citations only: `snap-fan-2026-11-05/`, `carve-carry-2026-11-10/`, `snap-upturn-2026-11-08/`.
  - Coaching quoted from the stance map: `snap-rail-change-2026-11-10/`.
  - The owner's words only: `rider-agile-2026-11-09/`.
- **On `origin/claude/the-record`:**
  - Game only: `3.5/discarded-quantities.md`, `3.5/trunk-drawn.md`, `3.5/px-pin.md`.
  - Nashner only: `3.5/bank-forward.md`.
  - A withdrawn footage rate: `3.5/pump-rate.md`.
  - The take-off studies, which cite Borgonovo-Santos's 1.20 s and measure the game: `take-off/README.md`, `take-off/stand.md`, `take-off/through-a-stand.md`.
- **The water advisor:** `.claude/agents/water-physics.md` and `docs/research/water-physics/`. The advisor's reading of Forsyth's Table 2 is about the board.

---

## 6. Corrections already on record

So that no one repeats them:

1. "1.41 g" and "55° of lean over a 42° rail" are the project's own arithmetic, not Forsyth's (`docs/research/angulation-study.md` L158–163).
2. Forsyth's 0.92 is the speed of a cutback over that of a bottom turn. It is not "88–95 % of the speed kept in a turn" (`docs/research/new-rider/3.2/README.md` L4429–4436).
3. Forsyth measured 6 surfers, not 10 (3.2 README L7171, against L4303).
4. Two readings of Forsyth's bottom turn disagree: 99 ± 4° and 42 ± 3° of rail, against 101 ± 7° and 39 ± 4° (`docs/research/stance-map.md` L31). Not settled.
5. The "30–80° of knee flexion" comes from Everline 2007, not from Borgonovo-Santos. De Sousa measured no surfers (`docs/research/new-rider/3.3/README.md` L2174–2186).
6. The early reads compared hip % with centre-of-mass heights (`docs/research/new-rider/3.5/stance-frame.md` L39–44).
7. Clip 10's 0.87 s is below Forsyth's band, and its 0.26 s is a part of the turn, not the whole (`video-ref-10-mentawai-drone.md` L117–129).
8. No trunk angle from the footage may be quoted. Every span from a raised camera is withdrawn (`docs/research/new-rider/3.5/trunk-mass.md` L13–30; engine-target on the-record L376–379).
9. "The low comes at the entry, 8 of 8" became 8 of 9 with clip 6 (`video-ref-6-mason-ho.md` L202–211).
10. The arm lead is not a rule: 16 of 28, and no condition separates the turns with and without it (engine-target on the-record L217–225). Clip 13's count changed from 0 of 3 to 1 of 4.
11. Clip 12's 80° headline is withdrawn (the-record copy, L2–4).
12. Clip 25's "the board leaves a standing rider" is struck (L3–21).
13. Clip 29's "first foot at 0.69 s" is a hand (L5–37).
14. Clip 14's 0.22 s leg pump is withdrawn (pump-rate on the-record, L35–44).
15. "Arms up means a fall" (from clip 19) is withdrawn. Arms up go with turns (`video-ref-21-margo-montage-recovery.md` L61).

---

## 7. Gaps that need footage

None of these was read for this review.

1. **The twist in a bottom turn:** the shoulders against the hips and the board. Nothing measures it. It needs a lens level with the rider, looking along the board (ruler-calibration on the-record, L382–385).
2. **Leg depth in a bottom turn:** every ruler fails in side-on footage from the beach. It needs the same camera.
3. **The whole order inside a bottom turn**, on the clip's own frames: head, shoulders, hips, knees, rail. Only the arm against the rail has been timed.
4. **Whether the low comes at the entry or before it** (8 of 9 against clip 6). It needs bottom turns that do not come straight off a take-off.
5. **The gaze against the rail.** The gaze has been seen (clips 12, 13, 27, 29) but never timed against a turn.
6. **A surfer's own reaction time.** No source gives it.

---

## 8. Summary: what real surfers do in a bottom turn, and when

Time zero is when the rail bites. Each line says how sure it is. I checked each against its source lines.

**Before the rail bites (about 0.05–0.3 s before)**
- **The head is already up and turned along the line.**
  - **Where:** clips 12, 13, 24, 25, 27 and 29.
  - **How much:** 50 of 50 frames in clip 29 and 8 of 8 in clip 27. In clip 29 it is aimed before the chest leaves the board, and in clip 27 it does not follow the trunk.
  - **Coaching:** the head leads.
  - **Sure:** low to medium; seen, but never timed against the rail.
- **An arm often rises first.**
  - **How much:** in 16 of 28 turns across clips 8–15, an arm rose 0.04–0.3 s before the rail bit (once 0.5 s), often while the board was still flat (clip 11 L44; clip 13 L190).
  - **Clip 10:** both arms then go wide and the weight goes back, 0.16 s before any spray (L40, L201–206).
  - **Not every turn:** some bottom turns take no raised arm (clips 12, 13, 14, 15). In clips 12 and 13 the lead arm reaches forward and down past the rail instead, and the rear arm goes back and low; clip 9's cutback does the same. In re-entries the arm came with the rail or after it (clips 17–19).
  - **Sure:** medium that an arm often moves first; low for any rule about when.

**At the entry**
- **The body is at its lowest at the entry in 8 of 9 readable turns.** The ninth, straight after a take-off, is lowest before the turn and extends through it (clip 6, L202–211).
- **How long:** the low lasts 0.25–0.7 s for some riders, and 1.75–2.9 s for one (clip 5).
- **Sure:** low to medium for "low at the entry"; the depth numbers cannot be trusted, because the rulers fail.

**The load (about 0–0.3 s)**
- **The body sinks onto the rail** (clips 8 and 10).
- **The hips stay back and the shoulders forward, over feet that never step or slide** (clips 7, 9–13, 17).
- **Sure:** medium for the direction; there is no size.
- **The board rolls to about 42° of rail** (Forsyth; the board's sensors). **Sure:** high.

**The board comes round and climbs (to about 1 s)**
- **The whole bottom turn takes about 0.96 s for about 99°** (Forsyth, 6 surfers). **Sure:** high.
- **Footage windows:**
  - 0.26 s from the first spray to the board coming round, and 0.87 s from the first arm movement to the top of the climb (clip 10).
  - 1.00 s from the bottom turn to the top turn (clip 8; its four beats add up to 0.90 s).

**After**
- **The legs extend, and they lead the trunk up by 0.3–0.5 s** (clips 7 and 8). In clip 13 the lead is 0.2 s or less; in clip 14 they rise together. **Sure:** low to medium.
- **The trunk can stay folded 0.4–0.5 s after the board has finished** (clips 9 and 10).
- **The raised arm is held 0.17–0.7 s.**

**All through the turn**
- **The trunk is folded much of the time,** but its angle cannot be measured.
- **The arms are different from each other in turns** (clips 26, 27, 29).
- **The two legs bend differently** (clips 8 and 26).
- **The twist is unknown.** The estimates disagree: the shoulders 30–45° ahead of the hips (clips 3 and 5), together within ±15° (clip 6), or turning far less than the board (clip 26).

**Reaction**
- **A person's postural reflex starts 73–110 ms after a push** (Horak and Nashner 1986), like the game's 0.1 s delay. Surfers' own reaction time is not measured.
- **What the sources do show** is a set-up before the event: the gaze, the arm and the brace come before the board turns or the foam hits.

**Plan or reaction?**
- **The footage gives timing, not intent.**
- **Coaching** says look where you are going and let the head lead.
- **One paper** finds visible body preparation in pro bottom turns (Whitting 2024).
- **So:** that real surfers plan the turn fits all of this, but no source proves it.

**What this means for the balance loop.** In the game nothing moves before the stick asks, and then the balance reacts to senses that arrive 0.1 s late, on its own picture of the board. Real surfers start moving (the gaze, an arm, the weight) before the board turns. Round 3.6x's planned turn adds a movement in time from the stick's first tick, which is the same kind of thing. But its plans were found offline, and it is round 3.6y's question whether a surfer can choose one from what it senses.
