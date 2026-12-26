# Surfer-worn sensors and kinematics: body lean vs board in turns and pop-ups

Scope note: search was limited (about 8 searches, 6 fetches). Several full texts were blocked (bot checks, paywall, binary PDF). The main finding is a negative one: I found no published study that reports trunk, pelvis or whole-body lean angles or lean rates (deg/s) in surf turns, or body lean relative to board roll. Board-only roll data and a pop-up duration are the numbers that exist.

## Which studies put IMUs on surfers in real waves, and what lean or rate numbers did they report in turns?

### Takeaway
Found only one body-worn IMU study (sprint paddling, trunk and sacrum), with no turn data. Turn data come from board-mounted sensors. Those give board roll, yaw and pitch, not body lean.

### Cited Findings
- Board-only, real waves: a TraceUp tracker (9 inertial sensors plus GPS, 10 Hz) on the board bow. 2,060 cutbacks on 1,920 waves, 146 sessions, 4 surfers, fieldwork 2015-2019. Rider levels: P1 intermediate (age 17), P2 and P3 expert, P4 WCT top-44. Turn definitions: the bottom turn (BT) is the first turn, rolling the board onto its back side; the cutback (CB, also called top turn in the app) rolls the board onto its front side. Values are mean +/- 95% CI, Tables 3-4 as relayed by the fetch tool (PLOS ONE 2020, PMC7173857). These are the board's angles, not the body's. — [PLOS ONE 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7173857/)
  - BT roll angle (rad): P1 0.6, P2 0.7, P3 0.7, P4 0.8 (about 34, 40, 40, 46 deg; my conversion).
  - BT roll rate (rad/s): P1 0.9, P2 0.8, P3 0.9, P4 1.06 (about 52, 46, 52, 61 deg/s; my conversion).
  - BT yaw angle (rad): 1.2, 1.6, 1.5, 1.6; BT yaw rate (rad/s): 1.7, 1.7, 1.9, 1.9 (about 97-109 deg/s).
  - BT duration (s): 0.8, 0.9, 0.8, 0.8. BT initial speed (m/s): 6.2, 8.8, 7.7, 7.4.
  - CB roll angle (rad): 0.8, 1.1, 1.1, 1.3; CB roll rate (rad/s): 0.9, 1.3, 1.3, 1.4 (about 52-80 deg/s; my conversion).
  - CB yaw angle (rad): 2.1, 2.6, 2.7, 3.1; CB yaw rate (rad/s): 2.2, 2.8, 3.0, 3.2; CB duration (s): 1.1, 1.0, 1.0, 1.1. CB speed (m/s): 5.7, 7.4, 6.8, 6.9.
- Body-worn IMUs: a 2025 study put IMUs on the posterior trunk (thoracic, sacrum) and on the board nose. It covered sprint paddling in elite vs sub-elite surfers, and elite surfers showed greater thoracic yaw. No turn data. — [Springer 2025](https://link.springer.com/article/10.1007/s12283-025-00524-5) (via search snippet only; full text not read)
- A 2025 Multibody System Dynamics paper combines IMU data with video pose estimation and optimal control for a simulated surfer on a stationary river wave. It notes IMU-only data suffer drift and noise. Its abstract reports hip and knee flexion and adduction, and identifies the time frames in which the surfers turn. I could not read the numbers (PDF text not extractable). — [Multibody Syst Dyn 2025](https://link.springer.com/10.1007/s11044-025-10071-3)
- A Scientific Reports 2024 fin study uses board-sensor bottom-turn and cutback rail angle and cutback pitch angle as performance predictors; again board-only. — [Sci Rep 2024](https://www.nature.com/articles/s41598-024-58387-y)

### Inferences
- Board roll rates of about 45-80 deg/s over about 0.8 s are the best real-wave anchor for how fast the board edges (my reading of PMC7173857). They show the board's roll, not the body's lean, so they cannot answer the Breakline lean-rate question directly.
- Real BT yaw of about 1.2-1.6 rad (70-90 deg) in about 0.8 s implies an average yaw rate of about 100 deg/s. The study reports yaw rates of 1.7-1.9 rad/s. That is a whole-turn average, not the first 1.5 s heading change Breakline measures (my derivation).

### Gaps
- No body-worn IMU study of trunk or pelvis lean in turns found.
- Full texts of the Springer 2025 and Multibody 2025 papers were not read.

## Kinematic analyses (video / motion capture): trunk lean, knee and hip flexion, timing order

### Takeaway
I found no accessible numbers for trunk lean, hip or knee flexion at the entry, middle or exit of bottom or top turns, and no source reporting what leads (head, shoulders, hips, board).

### Cited Findings
- A TUM dissertation lists bottom turns, top turns and cutbacks with centre-of-mass, angle and muscle-activity sections. Its PDF was blocked by a bot check, so no numbers were read. — [TUM dissertation](https://mediatum.ub.tum.de/doc/603155/603155.pdf)
- A University of Lisbon master's dissertation develops an observation tool for the bottom turn, with trunk rotation as a variable. Observational, no angles read (blocked). — [Lisbon repository](https://repositorio.ulisboa.pt/bitstreams/21dcecbb-328b-4512-a911-d430ef954564/download)
- The 2025 Multibody paper says that increased lead-limb hip and knee flexion and ankle dorsiflexion range are kinematic characteristics linked to performance (search-result summary). — [Multibody 2025](https://link.springer.com/10.1007/s11044-025-10071-3)

### Inferences
- None can be drawn on the segment timing order from what I read.

### Gaps
- Entry/mid/exit trunk, hip and knee angles in turns: not found.
- Timing order of head, shoulders, hips and board: not found. Next step: read the TUM dissertation and the Multibody paper figures manually.

## Pop-up duration

### Takeaway
One peer-reviewed lab value: 1.20 +/- 0.19 s for a simulated pop-up on land by experienced surfers. No IMU in-water pop-up duration was found.

### Cited Findings
- 23 male surfers (mean age 28.4 y, mean 12.4 y of practice, at least 2 y of weekly surfing), simulated pop-up on a taped board outline on land, 12-camera mocap at 200 Hz and four force plates at 1000 Hz. Total 1.20 +/- 0.19 s; push-up 61 +/- 10% (0.71 +/- 0.08 s); transition about 0 s (flight-phase transitions 0.05 +/- 0.03 s); reaching 39 +/- 13% (0.48 +/- 0.22 s). Front knee 99 +/- 20 deg and rear knee 101 +/- 14 deg at peak reaching force. Hip and trunk not reported; surfers not grouped by level. — [Sensors 2021 / PMC7961430](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7961430/)
- Non-peer-reviewed coaching benchmarks (Rapture Surfcamps): beginner 2.0-3.0 s, intermediate 1.0-1.5 s, advanced 0.6-0.9 s. Not research. — [Rapture Camps](https://www.rapturecamps.com/learn-to-surf/take-off/pop-up-speed-training)

### Inferences
- Land simulation (proxy) of about 1.2 s is probably longer than an in-water pop-up by a good surfer; the coaching figure of 0.6-0.9 s is unsourced.

### Gaps
- No IMU or in-water video pop-up durations by rider level in peer-reviewed form. A Waikato thesis appeared in search results (researchcommons.waikato.ac.nz) but was not read.

## Body lean relative to board roll

### Takeaway
No published measurement found. The only 'numbers' that turned up were from the user's own project (not research), so I excluded them.

### Cited Findings
- None. Patent text describes a rider rolling the inside of the body down in a turn, qualitatively only — [US 5055075](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/5055075)

### Gaps
- Body lean minus board roll: not reported in anything found.

## Proxies (simulators, balance boards, surf-skate)

### Takeaway
Nothing usable on lean rates. Proxy literature found was training-effect studies on balance, not kinematics.

### Cited Findings
- PROXY: a TRX vs traditional balance training study in elite surfers used an Indo board lateral squat as a test; it reports balance scores, not trunk inclination or rates. — [PMC12642247](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12642247/)
- PROXY: swimming flip-turn studies surfaced in search are irrelevant to surfing.

### Gaps
- No surf-skate or simulator lean-rate studies found; skateboard and snowboard carving literature was not searched.
