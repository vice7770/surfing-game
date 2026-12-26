# Board-mounted sensor studies: surfboard roll (rail angle), yaw rate and turn timing in real surf

Scope note: effort was default web research (about 12 tool calls). Only two studies were read in full text (Shormann and in het Panhuis 2020; Lestrade et al. 2015). Others were seen only as search snippets or abstracts. No study found reports roll or heading as a time series with values, no heading change at 0.5/1/1.5 s, and no flat-to-peak-roll time.

## Which studies instrumented surfboards with IMUs/gyros in real waves

### Takeaway
Only one open study gives usable per-turn numbers: Shormann and in het Panhuis (PLOS ONE 2020), using a TraceUp nose-mounted 9-axis IMU+GPS on about 2,000 waves. Lestrade et al. (ISBS 2015) instrumented a board with gyro and accelerometer but reports no angular-rate numbers. The rest are classification, fin, or paddling studies.

### Cited Findings
- Shormann DE, in het Panhuis M. "Performance evaluation of humpback whale-inspired shortboard surfing fins based on ocean wave fieldwork." PLOS ONE 15(4): e0232035, 2020. Sensor: commercial TraceUp tracker with "9 inertial sensors and a GPS (10 Hz sampling rate)". It reports yaw, pitch, roll angles, linear and rotational speed, and a power score for characteristic manoeuvres (bottom turn BT, cutback CB). Placement: "mounted on the bow of the surfboard", logging roll, pitch and yaw of the board. Field work 2015-2019, Hawaii (Walter's West, Changes, Rocky Point, Gas Chambers named) and other breaks. 4 participants, skill levels 6, 7, 8, 9 on the Table 1 ranking (intermediate to a World Championship Tour pro). Shortboards 178-198 cm, thruster 3-fin setups. 2,060 cutbacks on 1,920 waves in 146 sessions. Mean wave power 10-25 kW/m by participant. [PLOS ONE via EuropePMC full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC7173857)
- Lestrade K, Guerard S, Lanusse P, Viot P. "Biomechanics of surfing: development and validation of an instrumented surfboard to measure surfboard kinetics." 33rd ISBS Conference, Poitiers, 2015. Sensors: ITG3200 3-axis gyroscope and ADXL345 3-axis accelerometer, in a waterproof case on top of the board, plus a 6-component force platform under the front foot. Logging at 50 Hz, board logged by Arduino Mega. Test: one professional surfer, "different waves" (number not stated). Reports plots (Fig 4) of angular velocities and longitudinal accelerations, but states no angular velocity values. Only quantitative result: integrated vertical position oscillated sinusoidally with 45 cm amplitude, versus about 50 cm seen on video, during a "speed generation" pumping sequence. [ISBS paper PDF](https://ojs.ub.uni-konstanz.de/cpa/article/view/6478/5845) (I decoded its text locally); [abstract page](https://ojs.ub.uni-konstanz.de/cpa/article/view/6478)
- Other items surfaced in search, NOT read in full, so no numbers taken:
  - Smartfin (UCSD, fin-mounted 9-axis IMU, aimed at wave height and period; report says board rotation is relative to start orientation) [report](https://kastner.ucsd.edu/ryan/wp-content/uploads/sites/5/2014/03/admin/Smartfin-Final-Report.pdf)
  - Smartphone-based manoeuvre detection, 172 annotated manoeuvres, over 95% recall, up to 80% precision (classification only, no roll/yaw numbers seen) [IFIP](https://dl.ifip.org/hal-04060647v1)
  - Sunshine Coast doctoral thesis on accelerometry in surfing (acceleration waveforms of five manoeuvres, lower body and board) [USC](https://research.usc.edu.au/esploro/outputs/doctoral/Accelerometry-in-Surfing-the-feasibility-of/99677298902621)
  - 2025 Springer sprint-paddling study with IMU on board nose (paddling, not turning) [Springer](https://link.springer.com/article/10.1007/s12283-025-00524-5)
  - Scientific Reports 2024 fin-comparison paper using a tracking device in instrumented boards and a power/inertia measure from the bottom-turn and cutback angular velocity difference (paywall/redirect blocked the fetch; likely follows the Shormann method, unverified) [Nature](https://www.nature.com/articles/s41598-024-58387-y.pdf)
  - Wollongong fin-flex work with GPS, accelerometers and gyroscope, fin flex about 10% up to 6 m/s (not roll/yaw) [UOW](https://ro.uow.edu.au/test2021/10731)

### Inferences
- Shormann 2020 cites Gately et al. for rotational power and moment of inertia, which is a further sensor-based source, but I did not locate it.

### Gaps
- Gately et al., the Sci Rep 2024 paper, the Sunshine Coast thesis and the manoeuvre-detection paper were not read; any roll/yaw numbers in them are unknown.
- No Google Scholar/ResearchGate access, so the search is not exhaustive.

## Roll (rail) angle and roll rate in bottom turns and cutbacks

### Takeaway
The one dataset (Shormann 2020, TraceUp on the nose) gives mean bottom-turn roll of about 0.6-0.8 rad (about 34-46 deg), mean roll rate about 0.9 rad/s (about 52 deg/s), and cutback roll about 1.0 rad (about 57 deg) at about 1.1 rad/s (about 63 deg/s). These are per-manoeuvre means (angle divided by duration), not peak instantaneous rates.

### Cited Findings
All from Tables 3 and 4 of [Shormann and in het Panhuis 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7173857). Values are means with 95% CI; rad converted to deg by me (x57.3, marked "conv."). Columns: P1 (level 6), P2 (7), P3 (8), P4 WCT (9), all-control, all-RW.
- BT roll angle (rad), Table 3: 0.6, 0.7, 0.7, 0.8, control 0.6, RW 0.6. Conv.: about 34, 40, 40, 46, 34, 34 deg.
- BT roll rate (rad/s), Table 4: 0.9, 0.8, 0.9, 1.06, control 0.9, RW 0.9. Conv.: about 52, 46, 52, 61, 52, 52 deg/s.
- BT duration (s), Table 3: 0.8, 0.9, 0.8, 0.8, control 0.8, RW 0.8.
- CB roll angle (rad), Table 3: 0.8, 1.1, 1.1, 1.3, control 1.0, RW 1.0. Conv.: about 46, 63, 63, 74, 57, 57 deg.
- CB roll rate (rad/s), Table 4: 0.9, 1.3, 1.3, 1.4, control 1.1, RW 1.1. Conv.: about 52, 74, 74, 80, 63, 63 deg/s.
- CB pitch angle (rad): 0.5, 0.6, 0.6, 0.8, control 0.6, RW 0.6; CB pitch rate (rad/s): 0.6, 0.8, 0.8, 0.9, 0.7, 0.7.
- Definitions (Table 2): "Bottom turn roll angle: Angle board rolls during bottom turn"; rates were "calculated from their angles divided by duration" (Methods). Raw per-turn data is in the paper's S3 File (not read).
- Outlier handling: values over 2 SD from the WCT surfer's mean were dropped, and a minimum CB yaw rate of 0.53 rad/s was set; under 4% of data removed.

### Inferences
- Because rate = angle / whole-turn duration, the roll rate of 0.9 rad/s over 0.8 s is a turn-average. Peak roll rate, and time from flat to peak roll, are not given. If roll builds fairly smoothly it would exceed this average; that is my assumption, not a study result.
- Roll angles here are the board's rolled angle during the manoeuvre as defined by the TraceUp algorithm; the reference frame (relative to horizontal or to the wave face) is not stated in the text I read.

### Gaps
- No peak roll rate in deg/s, no time from flat to peak roll, no top-turn-specific split beyond the CB class, no carve data.

## Yaw (heading) rate and turn durations; heading change in the first 0.5/1/1.5 s

### Takeaway
Bottom turns in Shormann 2020 change heading about 1.2-1.6 rad (69-92 deg) over about 0.8 s, mean yaw rate 1.7-1.9 rad/s (about 97-109 deg/s). Nothing in the studies gives heading change at 0.5, 1 or 1.5 s from the start of a turn.

### Cited Findings
From [Shormann and in het Panhuis 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7173857), Tables 3 and 4 (conv. = my conversion, x57.3):
- BT yaw angle (rad): 1.2, 1.6, 1.5, 1.6, control 1.4, RW 1.3. Conv.: about 69, 92, 86, 92, 80, 74 deg.
- BT yaw rate (rad/s): 1.7, 1.7, 1.9, 1.9, control 1.8, RW 1.8. Conv.: about 97, 97, 109, 109, 103, 103 deg/s.
- BT duration: 0.8-0.9 s for every group. BT initial speed (m/s): 6.2, 8.8, 7.7, 7.4, control 7.1, RW 7.1.
- CB yaw angle (rad): 2.1, 2.6, 2.7, 3.1, control 2.4, RW 2.4. Conv.: about 120, 149, 155, 178, 137, 137 deg.
- CB yaw rate (rad/s): 2.2, 2.8, 3.0, 3.2, control 2.6, RW 2.7. Conv.: about 126, 160, 172, 183, 149, 155 deg/s.
- CB duration: 1.0-1.1 s. CB speed (m/s): 5.7, 7.4, 6.8, 6.9, 6.4, 6.3.
- Cutback yaw rate rises with skill level and with mean session speed (Fig 5B, 5C; small positive Pearson correlation, p<0.001).
- Mean turn durations show no (CB) or low (BT) correlation with skill, but positive correlation with wave power ("Larger waves can allow more time to carve a turn").
- Worked example, Fig 2 of the same paper (a surfer dropping in, one turn, video and GPS): t=0 drop-in, speed 9.2 m/s; t=0.79 s bottom turn, speed 11.5 m/s, board "rolled onto the back side"; t=1.25 s transition to cutback, 10.1 m/s; t=2.21 s cutback/top turn, board "rolled onto the front side". Surfer and board not identified in the text I read beyond that it is Turn 23 of wave 17 in Fig 4.

### Inferences (derived, not study results)
- Comparison to Breakline's 4 deg in 1.5 s: the study's bottom-turn mean is about 69-92 deg in about 0.8 s (derived from Table 3 angles and durations), so the real board turns roughly 20 times the game's 4 deg over a shorter time. Even the lowest level-6 surfer's BT gives about 69 deg in 0.8 s.
- The mean yaw rate of about 100 deg/s means about 150 deg over 1.5 s if held, but a turn is not constant-rate and the algorithm's turn start is not the stick or pop-up moment, so first-1.5-s heading cannot be taken from these tables.
- Sanity check of yaw = v/R (derived): at 7.1 m/s and 1.8 rad/s, R = 7.1/1.8 = 3.9 m for the average bottom turn. This is mine, using Table 4 means that come from different data subsets.

### Gaps
- No heading change at 0.5, 1, 1.5 s; no first-turn-after-pop-up numbers; no instantaneous yaw rate trace.
- Lestrade 2015 measured yaw/roll/pitch angular velocity (Fig 4) but gave no values in text; the figure itself was not viewable in the decoded text.

## Time series of roll and yaw through a single turn, and order of events

### Takeaway
No figure with roll and yaw traces through one turn was found. The only sequencing information is the qualitative Fig 2 description in Shormann 2020, where the board is rolled onto the back side by 0.79 s, and the manoeuvre then flips to the front side at the cutback.

### Cited Findings
- Fig 2 caption: bottom turn at t=0.79 s with the surfer having "rolled board onto the back side"; transition to cutback at 1.25 s as the surfer "pitches board and climbs wave face"; cutback at 2.21 s with board "rolled onto the front side". "The transition from back side to front side delineates the bottom turn from the cutback." [PLOS ONE 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7173857)
- The same paper notes "Shortboard yaw is the most visible rotation to judges and spectators, although pitch and roll are also important", and that roll, pitch and yaw were measured, but its text does not state whether roll leads yaw within a turn.
- Lestrade 2015 Fig 4 plots angular velocities on each axis through one wave (50 Hz, high frequencies filtered), but values and the roll/yaw order are not described in the text. [ISBS PDF](https://ojs.ub.uni-konstanz.de/cpa/article/view/6478/5845)

### Inferences
- The mean roll angle (0.6-0.8 rad) being about half the yaw angle (1.2-1.6 rad) in a bottom turn, for 0.8 s duration, is consistent with the board rolling and heading changing within the same turn window. It does not show which starts first.

### Gaps
- Roll-before-heading ordering, lag between roll and yaw onset, and figure-read values: not found. The Fig 2 and Fig 4 images in both papers would need to be viewed directly (not done).

## Data quality and caveats for the report writer
- All numbers above are for experienced surfers on shortboards in real, mostly Hawaiian, waves with a commercial algorithm (TraceUp) that defines the turn start and end. Rates are angle / duration means. Sensor was on the bow, GPS 10 Hz; IMU rate not stated in the text I read.
- Participant 4's data came from the tracker's manufacturer, with board and fin details undisclosed.
- No beginner or pop-up-specific data; no longboard data besides context.
