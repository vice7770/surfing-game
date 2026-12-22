# Canyon 93° turn · Video handoff

22 December 2026 · `codex/snap` · [Ride and measurements](CATCH90.md) · [Saved traces at 05bdc9f83](catch-pairs.jsonl.gz)

Vicente requested a video of the successful turn. The capture is in progress. The original measurements do not contain pixels or the board and rider's full transforms. Rebuild the recorded sea and replay the same inputs to obtain those. Keep the physics as in gameplay commit `3c9a1f056`.

- The reference is stage `crest`, seed 12, spread 600, placement 4, climb 0.2 s, release heading 45°, `rb37x15` at index 2 of `rides`. The control at the corresponding index of `base` fell. Use the catch. At 60 Hz the reversal is solver step 4877. The peak comes 117 ticks later. The recording ends at +306.
- Rebuild seed 12 only with the [recording commands](CATCH90.md#how-to-check-it). For the fresh replay, capture the board's position and orientation, `writeRiderSnapshot` and `rider.flowLook` immediately after each session step. Keep the parent through the reversal, then the matching RB fork. Verify the raw 60 Hz trace against the reference before labelling the shot.
- Use the in-page game recorder on the same Big Canyon water. Step by solver time, pass the recorded board and rider to the game's renderer and keep a fixed camera azimuth so that the heading change is visible. Inspect the water alignment and body in the frames. Deliver a normal-speed pass and a closer slow-motion replay. Distinguish the board's heading change from the rider's direction of travel.
- On the recording machine the temporary capture scripts, logs and images live in `/tmp/canyon-snap.KPPAHq/movie`. The pending steps are to verify the frame set, assemble the MP4 and inspect the encoded video. Temporary files are local. No gameplay or production preview changes are required.
