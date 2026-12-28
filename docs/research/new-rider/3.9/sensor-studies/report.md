# Real surfboards turn far faster than Breakline's

One open study gives per-turn sensor numbers for real surfing, and it shows a real board turns far more than Breakline's. In Shormann and in het Panhuis (PLOS ONE 2020), a bow-mounted tracker on shortboards recorded **bottom turns of 69 to 92 degrees of heading in about 0.8 s**. The mean yaw rate was **97 to 109 deg/s**. The mean board roll was **34 to 46 degrees**, at a mean roll rate of **46 to 61 deg/s** ([PLOS ONE 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7173857)). Breakline turns the board 4 degrees in 1.5 s at full stick, which is about 2.7 deg/s. That is roughly 20 times less heading than one real bottom turn gives, in about half the time. No published study measured body lean on a surfer in a turn, so Breakline's lean numbers (11 degrees at 1 s when 41 is asked) have no direct real-world match. Every real number here is a whole-turn mean. No study gives a peak roll rate, a time from flat to peak roll, or heading change in the first 0.5, 1 or 1.5 s.

## One study carries almost all the numbers

Only one open study gives usable per-turn values. Shormann and in het Panhuis used a TraceUp tracker with 9 inertial sensors and a 10 Hz GPS, mounted on the board bow. It logged roll, pitch and yaw of the board. The sample was 2,060 cutbacks on 1,920 waves in 146 sessions, from 2015 to 2019, mostly in Hawaii. Four surfers took part, at levels 6, 7, 8 and 9. Level 6 was an intermediate aged 17. Levels 7 and 8 were experts. Level 9 was a World Championship Tour pro. All boards were 178 to 198 cm shortboards with three fins ([PLOS ONE 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7173857)).

Two independent researchers read this same paper. Both report the same Table 3 and Table 4 values, listed below. This agreement matters because it rules out a copying slip by one reader. A third reader got only the paper's body text, not the table cells. So the agreement is between two readers, not three. The values are means with 95% confidence intervals. The conversion from radians to degrees (x57.3) is ours.

Other sensor studies exist, but they give no usable turn numbers. Lestrade and colleagues (ISBS 2015) put a gyroscope (ITG3200), an accelerometer (ADXL345) and a force platform on one board, sampled at 50 Hz. One professional surfer rode "different waves". They plot angular velocities but give no values in the text ([ISBS 2015](https://ojs.ub.uni-konstanz.de/cpa/article/view/6478/5845)). Several other papers were seen only as search snippets and were not read in full. They include a 2024 Scientific Reports fin study, a Sunshine Coast accelerometry thesis and a smartphone manoeuvre-detection paper.

## Whole-turn means: the board rolls 34 to 46 degrees in 0.8 s

Keep one rule in mind. The paper calculated each rate as the angle divided by the turn duration. So every rate below is a **whole-turn mean**. It is not a peak rate and not an early-turn rate. The turn start and end come from the tracker's own algorithm. They are not the moment of the pop-up or the stick input.

| Measure (board, bow IMU) | Level 6 | Level 7 | Level 8 | Level 9 (WCT) | All, control fins |
|---|---|---|---|---|---|
| Bottom turn roll angle | 0.6 rad (34 deg) | 0.7 (40) | 0.7 (40) | 0.8 (46) | 0.6 (34) |
| Bottom turn roll rate, whole-turn mean | 0.9 rad/s (52 deg/s) | 0.8 (46) | 0.9 (52) | 1.06 (61) | 0.9 (52) |
| Bottom turn yaw angle | 1.2 rad (69 deg) | 1.6 (92) | 1.5 (86) | 1.6 (92) | 1.4 (80) |
| Bottom turn yaw rate, whole-turn mean | 1.7 rad/s (97 deg/s) | 1.7 (97) | 1.9 (109) | 1.9 (109) | 1.8 (103) |
| Bottom turn duration | 0.8 s | 0.9 | 0.8 | 0.8 | 0.8 |
| Bottom turn initial speed | 6.2 m/s | 8.8 | 7.7 | 7.4 | 7.1 |
| Cutback roll angle | 0.8 rad (46 deg) | 1.1 (63) | 1.1 (63) | 1.3 (74) | 1.0 (57) |
| Cutback roll rate, whole-turn mean | 0.9 rad/s (52 deg/s) | 1.3 (74) | 1.3 (74) | 1.4 (80) | 1.1 (63) |
| Cutback yaw angle | 2.1 rad (120 deg) | 2.6 (149) | 2.7 (155) | 3.1 (178) | 2.4 (137) |
| Cutback yaw rate, whole-turn mean | 2.2 rad/s (126 deg/s) | 2.8 (160) | 3.0 (172) | 3.2 (183) | 2.6 (149) |
| Cutback duration | 1.0 to 1.1 s | 1.0 to 1.1 | 1.0 to 1.1 | 1.0 to 1.1 | 1.0 to 1.1 |

The turn types are the paper's own. A bottom turn is the first turn, with the board rolled onto its back side. A cutback follows it, with the board rolled onto its front side ([PLOS ONE 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7173857)). The cutback yaw rate rises with skill and with session speed. Turn duration does not rise with skill, but it does rise with wave power.

Peak roll rate is unknown. If roll builds smoothly, the peak would be above these means. That is our assumption, not a study result. The time from flat to peak roll is also unknown. For a bottom turn, the whole turn takes only 0.8 s, so flat to peak must be shorter than that or about equal to it. The paper does not say which of roll or heading starts first. Its mean roll angle is about half its mean yaw angle, so both change in the same window.

One more caveat. The reference frame of the roll angle (to the horizon or to the wave face) is not stated in the text the researchers read. The tracker's turn definition is also commercial. Level 9's data came from the tracker's maker, and its board and fin details were not disclosed.

## The first second of a turn is not measured anywhere

Breakline's key number is heading change in the first 1.5 s after the pop-up. No study reports it. The best the literature gives is the whole-turn mean. A mean of about 100 deg/s over 0.8 s gives 69 to 92 degrees. Even the lowest-level surfer turned 69 degrees. Held at the same rate, 100 deg/s would give about 150 degrees in 1.5 s. That is a derived figure and should not be read as a measurement, because a turn does not run at a constant rate.

The paper's one worked example is a single wave (its Fig 2). The surfer dropped in at 9.2 m/s at t = 0. The bottom turn came at 0.79 s, at 11.5 m/s, with the board rolled onto its back side. The cutback began at 1.25 s at 10.1 m/s. The board was rolled onto its front side at 2.21 s ([PLOS ONE 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7173857)). So a real surfer completes a bottom turn within the first second after the drop-in. The rider and board in that example are not named in the text read.

The paper also set a minimum cutback yaw rate of **0.53 rad/s (about 30 deg/s)** to filter data. This is a data filter, not a typical value and not a physical floor. Do not use it as a "slowest real turn". A speed check gives some context. At 7.1 m/s and 1.8 rad/s, the mean bottom turn radius would be about 3.9 m. This uses means from different subsets, so it is a rough guide only.

Breakline's 4 degrees in 1.5 s is a mean of about 2.7 deg/s. At 10 m/s that is a radius near 210 m. That is a nearly straight line, and it is far from any real turn in these data.

## Body lean has no measurement; only analogues and physics

The researchers found **no published study** of trunk, pelvis or whole-body lean angle or lean rate in surf turns. They also found none of body lean compared with board roll. The one body-worn IMU study is a 2025 sprint-paddling paper. It used sensors on the thorax, the sacrum and the board nose. It has no turn data ([Springer 2025](https://link.springer.com/article/10.1007/s12283-025-00524-5)). This was seen only as a search snippet. A 2025 Multibody System Dynamics paper (IMU plus video, on a river wave) reports hip and knee flexion, but its numbers could not be read ([Multibody 2025](https://link.springer.com/10.1007/s11044-025-10071-3)). Two dissertations on bottom-turn body kinematics (TUM and Lisbon) were blocked, so no numbers were read.

Breakline's lean is 11 degrees at 1 s when 41 is asked. That is about 11 deg/s. Two kinds of evidence give a sense of scale. Neither is a surfing measurement of body lean.

The first is a ski analogue. In one expert skier (n = 1, 32 turns per technique, boot IMUs), the mean edging velocity was **41.4 deg/s for parallel steering, 69.4 deg/s for moderate carving and 81.5 deg/s for race carving**. Max edge angles were 34.8, 54.1 and 62.4 degrees ([SCITEPRESS 2025](https://www.scitepress.org/publishedPapers/2025/136651/pdf/index.html)). The time to 90% of peak edge angle, which we derived from the formula, is about 0.7 to 0.76 s. This is snow, not water, and it is the edge angle of a ski, not body lean. Still, it shows that a skilled human can edge at four to eight times Breakline's 11 deg/s.

The second is physics, modelled by the researchers with no outside source. A coordinated turn at 10 m/s needs about 27 degrees of lean at a 20 m radius, and 45 degrees at a 10 m radius. A rider's free-lean time constant is about 0.33 s. So leaning 30 degrees in 0.5 s (60 deg/s) is within human range. In this model, the board's response, not the body, is the slow part. The model also gives heading rates. With a lean that builds at 60 deg/s, the heading rate would be about 33 deg/s at 0.5 s and about 100 deg/s at 1.0 s. About 8 degrees of heading would build by 0.5 s. These are idealised values with no fin stall or spray.

Fin hydrodynamics fit this picture only in a weak way. CFD of a three-fin set says fin lift at an angle of attack makes a yaw moment that turns the board ([catalogue record](https://katalog.lib.cas.cz/KNAV/EdsRecord/edsair,edsair.doi...........82620d1cc4a28f5ec5291ce9ae6c94f2)). That was read from a search summary only. It gives no yaw rates.

## What this means for Breakline

The comparison below keeps whole-turn means apart from game numbers measured at fixed times.

| Quantity | Real surfing (Shormann 2020, shortboard, bow IMU) | Breakline |
|---|---|---|
| Board heading change | 69 to 92 deg in about 0.8 s, bottom turn mean | 4 deg in 1.5 s at full stick |
| Heading rate | 97 to 109 deg/s, whole-turn mean | about 2.7 deg/s, mean over 1.5 s |
| Board roll | 34 to 46 deg, 46 to 61 deg/s, whole-turn mean | not given in this brief |
| Body lean | not measured in any study | 11 deg at 1 s when 41 deg is asked (about 11 deg/s) |

First, the game's heading is far too slow. The gap is about 20 times in angle, and the real turn takes about half the time. Even if the real onset is slow at first, the modelled values suggest a board turns 8 degrees by 0.5 s and far more by 1 s. That is the researchers' model, not a measurement.

Second, the body lean cannot be judged against real data. The best we can say is that an 11 deg/s lean is far below the 41 to 82 deg/s a skier achieves, and far below the 60 deg/s the rider model allows.

Third, a fair test would need an early-turn measurement. The whole-turn means here cannot tell us whether Breakline's first 1.5 s is too slow or whether only its later turn is too weak. The tracker's turn start is not the pop-up moment either. The pop-up itself takes about 1.20 +/- 0.19 s on land for 23 experienced male surfers, in a lab with 12 cameras at 200 Hz ([Sensors 2021](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7961430/)). An in-water pop-up is probably shorter, but no peer-reviewed in-water value was found. Therefore a "first 1.5 s after pop-up" in real surfing is not a defined, measured thing.

## Conclusion

The sensor literature supports one firm claim and leaves three gaps. The firm claim is that a real shortboard bottom turn changes heading by about 70 to 90 degrees and rolls the board about 34 to 46 degrees in about 0.8 s, even for an intermediate rider. Two independent readings of the same paper agree on those figures. Breakline's board is far slower. The gaps are peak roll rate, the time from flat to peak roll, and heading in the first 0.5 to 1.5 s. Body lean is also unmeasured.

To close those gaps, someone should read the figures of the Shormann paper (Fig 2 and the raw S3 file) and the Lestrade angular-velocity plot, because the raw data may hold the time traces the tables hide. Until then, tune Breakline's heading toward the whole-turn means. Do not tune it to a peak or early-turn value. Treat the lean rate as a design choice, not a measured target.
