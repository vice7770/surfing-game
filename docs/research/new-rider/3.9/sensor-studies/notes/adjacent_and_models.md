# Surfboard turn and roll rates: adjacent sources and models (Breakline cross-check)

Scope note: about 12 tool calls. The literature is thin. No peer-reviewed source found gives surfboard roll rate onto the rail, or heading change in the first 1-1.5 s of a turn. Fetched in full: the Shormann and in het Panhuis 2020 PLoS ONE paper (body text only; table cells were not in the extracted text) and the 2025 SCITEPRESS edging-velocity paper. The other items below come from search-result summaries and were not opened in full; they are marked.

## Surfboard models: how bank angle produces turning

### Takeaway
Published surfboard hydrodynamics (CFD of fins) says fin lift at an angle of attack makes a yaw moment that turns the board. I found no engineering study that gives rail lift, radius against bank angle, or a computed yaw rate for a surfboard. Treat the numbers in the physics-bounds section as modelled, not measured.

### Cited Findings
- A computational study of a commercial 3-fin set (Dollinger et al., 2019) covered angles of attack 0 to 45 degrees. Its stated conclusions: fin lift forces generate a turning moment that turns the board toward the shore, and drag coefficient rises with angle of attack. No yaw rates were seen in the summary. Search-result summary only, not read in full. — [catalogue record](https://katalog.lib.cas.cz/KNAV/EdsRecord/edsair,edsair.doi...........82620d1cc4a28f5ec5291ce9ae6c94f2)
- Tubercle-fin literature states that fins give lift because they sit at an angle of attack during turning manoeuvres. Search-result summary of the PMC page; the page itself did not load. — [PMC7173857](https://pmc.ncbi.nlm.nih.gov/articles/PMC7173857)
- Dynamic CFD of cutback turns driven by field data from surfers of differing skill; reports that board direction and rider direction (forces felt) can differ significantly during a turn, and that RW fins were last to stall. No numeric yaw rates seen. Search summary only. — [MDPI Proceedings 49/132](https://mdpi.com/2504-3900/49/1/132) and [49/158](https://mdpi.com/2504-3900/49/1/158)
- Patent text (not a measurement): a tilted fin presents less area to lateral loads on a carve, reducing its effectiveness. — [US 5664979](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/5664979)
- Forum and explainer sources disagree on whether fins create or resist turning. They give no numbers, so I did not use them. — [Physics Forums](https://www.physicsforums.com/threads/how-does-a-surfboard-turn.972679)

### Inferences
- The fin-lift picture agrees with Breakline's finding that a board needs forward speed and a sideslip angle before it turns hard. Fin yaw moment grows with angle of attack, so heading change starts slowly (inference, not sourced).

### Gaps
- No source on rail lift, bank angle against radius, or yaw rate against bank angle for a surfboard. The Dollinger and MDPI full texts should be read for fin force and moment values.

## Trackers: turn radius, speed, heading rate

### Takeaway
The one tracker study with turn data (Shormann 2020) reports yaw rate and speed but NOT turn radius. Its cutback yaw-rate threshold of 0.53 rad/s (about 30 deg/s) is the only surf heading-rate number found. The sample is four surfers on one tracker, so it sets a floor, not a typical value.

### Cited Findings
- Source: Shormann and in het Panhuis, PLoS ONE 2020, "humpback whale-inspired" RW fins vs control fins. Method: TraceUp tracker on the board bow, 9 inertial sensors plus 10 Hz GPS; output includes board roll, pitch and yaw and rotational speeds. Sample: 2,060 cutbacks, 1,920 waves, 146 sessions, 2015-2019, four surfers (skill levels 6, 7, 8 and WCT pro at 9). Equipment: 3-fin thruster, side fins canted 6 degrees, toe-in 2-3 degrees, Futures dolphin-style control fins vs 3D-printed tubercle fins. — [PLoS ONE](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0232035)
- Minimum cutback yaw-rate threshold used: 0.53 rad/s. About 30 deg/s is my conversion. Yaw rates were higher with the RW fins in all cases, not always significantly. Same source.
- Example wave, Fig 2 of the same paper: 9.2 m/s at drop-in, 11.5 m/s at the bottom turn, 10.1 m/s at the cutback transition. A single example, not a population figure.
- Scaled control-fin mean max speed 8.04 m/s. Same source.
- Cutback yaw power +23 W (+16.4%) with RW; roll power +28.6%; pitch power +45.2%. Same source (roll power is in watts per the paper's power metric; no roll rate in deg/s was seen in the extracted text).
- Turn radius: not reported. Turn durations: stated as not significantly different between fins; no values in the extracted text. Table 3 and Table 4 cells were not in the extracted text and may hold more.
- Competition GPS (a different study): average max speed 33.4 +/- 6.5 km/h, highest 45 km/h, which is about 9.3 and 12.5 m/s (my conversion). — [Workloads of Competitive Surfing, PubMed 29912078](https://pubmed.ncbi.nlm.nih.gov/29912078/)
- Windsurf and foil forum posts discuss GPS jibe radius but gave no usable numbers. Not used.

### Inferences (derived; inputs stated)
- Derived: yaw rate = v / R. At v = 10 m/s, the 30 deg/s (0.53 rad/s) cutback floor implies R about 19 m, or about 45 degrees of heading in 1.5 s if held at that rate from the start.
- Derived: Breakline's 4 degrees in 1.5 s is about 2.7 deg/s mean, or R about 210 m at 10 m/s. That is about 11 times slower than the floor of a real cutback and far below the 30 deg/s figure. The cutback floor is a mean over the whole manoeuvre, not the first 1.5 s, so it does not bound onset directly.

### Gaps
- No radius against speed data for surfing. No heading change in the first 1-1.5 s of a turn. No full text for the Smartfin or other surf IMU papers; those belong to other researchers.

## Snowboard and ski carving: edge-angle rates

### Takeaway
No snowboard IMU edge-rate study found. The best analogue is one expert skier: mean edging velocity 41 to 82 deg/s to 90% of max edge angle (analogue, ski on snow, not water).

### Cited Findings
- Edging Velocity paper, 2025 (SCITEPRESS). Sample: one expert skier (n = 1, exploratory), 32 turns per technique, long-radius turns on a uniform slope with soft snow. Equipment: Atomic Hawx 130 boots with a Suunto IMU per boot, Atomic Redster G7 ski 1.82 m, 19.6 m sidecut radius. Definition: EV = |EA90 - EA0| / dt, with EA90 the first point at 90% of max edge angle. Outside leg only. — [paper](https://www.scitepress.org/publishedPapers/2025/136651/pdf/index.html)

| Technique | EV (deg/s, mean +/- SD) | Max edge angle (deg) |
|---|---|---|
| Parallel steering | 41.4 +/- 16.4 | 34.8 +/- 3.8 |
| Moderate carving | 69.4 +/- 16.7 | 54.1 +/- 5.9 |
| Race carving | 81.5 +/- 20.4 | 62.4 +/- 5.1 |

- Time to 90% (dt) was not given. Implied by the formula (derived): about 0.9 x max / EV, so roughly 0.7 s (moderate: 0.9 x 54.1 / 69.4) and 0.7 s (race: 0.9 x 62.4 / 81.5) from flat to 90% of peak. Parallel: about 0.76 s. These are derived approximations from means, not stated.
- Slalom turns on a 19 degree slope: max edge angles 65.7 +/- 1.9 and 71.0 +/- 1.9 degrees for 10 m and 13 m gate spacing (from a search summary; exact source not opened; the pairing of values to spacings should be checked). — [search summary](https://pmc.ncbi.nlm.nih.gov/articles/PMC8199039)
- IMU edge-angle accuracy falls at high angular velocity; SD 0.57 degrees at +/-300 deg/s. Search summary of a 2024 validation abstract. — [DOAJ record](https://doaj.org/article/5eee6fd637cc4a8fbde28ac1abb2b53d)

### Inferences
- Analogue: a skier reaches 90% of a 54-62 degree edge angle in roughly 0.7 s. A surf rail roll to about 45-60 degrees in 0.5-1 s is a plausible human-leaning rate on a firm base. Water gives less grip than snow, so board response lags more.

### Gaps
- No snowboard-specific edge rate, no time-to-peak values, and no ski turn radius or speed from this paper. PMC7739568, PMC7435691 and the 2019 Frontiers paper (Martinez et al.) were not read; the 2019 PDF was unreadable to the fetch tool.

## Skateboard and surf-skate lean rates

### Takeaway
Nothing measured found.

### Cited Findings
- Surfskate sources found are manufacturer text, patents and a student report with no lean-rate data. Hamboards states that pivot angle sets how much turn each degree of lean gives; this is a manufacturer claim, not a measurement. — [Hamboards](https://hamboards.com/blogs/news/longboard_dynamics_carving_vs_surfskating_vs_ldp)

### Gaps
- No IMU or motion-capture lean-rate data for skateboard or surfskate.

## Windsurf, kitesurf and foil roll rates

### Takeaway
No measured roll rates found. Only forum claims of angle, which I rate as anecdotal.

### Cited Findings
- Forum claims, unsourced and contradictory: windsurf foil racers heel about 10-20 degrees; kiteboarding roll 70-80 degrees; keep board angle under about 20 degrees in a carve gybe. Anecdotal. — [Seabreeze foiling forum](https://www.seabreeze.com.au/forums/Windsurfing/Foiling/Wing-Fundamentals-)
- A UWA thesis on e-foil IMU sensing and a Tecnico Solar Boat project use roll angle and roll rate for foil control; neither summary gave rider roll rates. — [UWA thesis](https://robotics.ee.uwa.edu.au/theses/2020-REV-EfoilSensors-Xu.pdf)

### Gaps
- Instrumented gybe or foil-roll studies not found in this pass.

## Physics bounds: how fast can a rider lean (all modelled)

### Takeaway
A coordinated turn at 10 m/s needs lean of about 27 degrees at R = 20 m and 45 degrees at R = 10 m. A rider's free-lean time constant is about 0.33 s, so reaching those leans in under 1 s is physically easy for the body; the board's response is the slow part.

### Inferences (modelled; inputs g = 9.81 m/s2, v = 10 m/s unless stated; my calculations, no outside source)
- Coordinated turn: tan(lean) = v^2/(g R). R = 5 m: lean 64 deg, yaw rate 115 deg/s. R = 10 m: lean 45.5 deg, 57 deg/s. R = 20 m: 27 deg, 29 deg/s. R = 30 m: 18.8 deg, 19 deg/s. R = 50 m: 11.5 deg, 11 deg/s. R = 214 m (Breakline's 2.7 deg/s): 2.7 deg lean.
- Heading change in 1.5 s at 10 m/s if radius were held (modelled): R = 10 m gives 86 deg; R = 20 m gives 43 deg; R = 30 m gives 29 deg; R = 50 m gives 17 deg.
- Inverted pendulum, centre-of-mass height h = 1.0-1.1 m: time constant sqrt(h/g) = 0.32-0.33 s. A small lean grows by a factor e every 0.33 s unassisted; fall from 30 degrees lean takes under about 0.5 s of free fall. Leaning 30 degrees in 0.5 s is 60 deg/s, within the 41-82 deg/s skier range above. Modelled, rigid body, no balance control.
- Heading rate cannot appear before the board banks and sideslips. A model with a turn-onset lag (modelled, assumption): if bank rises at 60 deg/s and heading rate follows the coordinated value v*g*tan(lean)/v^2, after 0.5 s (30 deg lean) heading rate is about 33 deg/s and accumulated heading is only about 8 degrees; by 1.0 s (60 deg) heading rate about 100 deg/s. That is far above Breakline's 4 degrees at 1.5 s even at full lock, which suggests the game's board is much slower to turn than a coordinated-turn bound allows. Ideal case only; real boards have fin stall and spray.

### Gaps
- Needs measured roll-rate data from surf IMU papers (other researchers) to check the 60 deg/s rail-roll assumption.
