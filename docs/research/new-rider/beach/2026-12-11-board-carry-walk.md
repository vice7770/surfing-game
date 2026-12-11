# Canyon board carry walk reference

| Footage | Visible motion |
| --- | --- |
| [Lachlan Ross, side view](https://www.pexels.com/video/a-surfer-walking-along-a-beach-8775689/), player 5.8–6.4 s | The incoming right foot reaches with its toes up and settles flat. The trailing left heel rises while its toes stay down briefly. The knee then folds into swing. |
| [Roman Odintsov, rear view](https://www.pexels.com/video/a-surfer-carrying-surfboard-while-walking-on-the-shore-9185705/), player 2.0–3.2 s | The left foot settles as the right heel rises. The board remains tucked under the right upper arm. The loose left arm moves modestly, while the cuff it holds swings farther. |

These views establish the order of the motions. Perspective, partial occlusion and unknown capture speed limit measurements of joint angles, loading and step cadence.

## Initial hand-tuned pass

The existing Mixamo upper leg and shin IK carry each ankle through the step. The foot bone pitches toes down just after lift and toes up on approach, then returns to its flat bind orientation at landing. The opposite foot keeps its world-space placement throughout. The hips shift slightly toward the support foot during swing, and the free left hand follows the actual right-leg step. The short board moves with the hips and the right hand stays constrained to its rail through turns and stops. All amplitudes are animation choices based on what is visible in the references.

## Frame-by-frame revision

Google MediaPipe Pose Landmarker Heavy ran offline on both downloads in video mode. It tracked all 176 decoded frames in the selected Odintsov window and all 157 in the Ross window. The captures use different crops and camera angles. Time in either player measures the edited video, so game cadence comes from the walk controls.

| Source | Full stride used | Tracks |
| --- | --- | --- |
| [Lachlan Ross](https://www.pexels.com/video/a-surfer-walking-along-a-beach-8775689/) | Source frames 143–213 at 29.97 fps, approximately 4.77–7.11 s. Left contact is followed by right contact around frame 182, then the next left contact. | The oblique angle separates forward travel better. Each moving ankle is measured relative to the opposite ankle for step progress and clearance. Heel and forefoot landmarks drive foot pitch. |
| [Roman Odintsov](https://www.pexels.com/video/a-surfer-carrying-surfboard-while-walking-on-the-shore-9185705/) | Source frames 81–237 at 30 fps, approximately 2.70–7.90 s. Right contact is around frame 159. | The rear angle exposes the hips, shoulders and loose left hand. Pelvis height and weight transfer, chest angles and left-wrist travel are aligned to the corresponding Ross steps. The black loop in the left hand moves independently. |

Contact frames are visual estimates. The left ankle in the Ross clip briefly jumps in estimated depth during leg overlap. The affected samples are interpolated between adjacent usable frames. Estimated depth and angle are approximate, especially around the board. The game smooths and scales tracks to fit each avatar, matches both clips at foot contact and eases the sole flat at each landing. It keeps existing terrain constraints, planted-foot turns, stops and right-hand rail IK. It plays 40 right-step samples and 32 left-step samples, counting the shared contact in both. The pose model and video files are used offline and are outside the game build.
