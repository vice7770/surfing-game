/** What each clip's window needs beside its points: where the lens is, and what the reader's notes say that points can't. Mirrored to regular. */
import type { Setup } from './pose-solve';

export interface Clip extends Setup { movement: string; file: string; mirrored: boolean; from?: number; to?: number; /** Seconds from picture to picture, where the video does not run in real time. */ every?: number }
export const CLIPS: Record<string, Clip> = {
  // Goofy, going right, back to the lens; mirrored: regular, going left. The lens is low, a little above the surfer.
  '43': {
    movement: 'down-up-down', file: 'clip43-a.json', mirrored: true, tilt: [12, 8], yaw: [[-110, 35], [-75, 35]],
    hints: [
      { look: 'chest', way: [-0.35, 0, -1], sd: 35 }, { look: 'head', way: [-1, 0, -0.15], sd: 22 },
      // The rear forearm is hidden in front of the trunk; the front hand is planted on the deck.
      { from: 3.68, to: 4.56, near: 'spine1', far: 'wristR', by: 0.05, cover: 0.09, sd: 0.03 },
      { from: 5.0, onDeck: 'fingersF', sd: 0.015 },
      // Off the pictures: the back is seen from above in both crouches; the deck's width where no rail was read.
      { from: 3.98, to: 4.45, look: 'chest', way: [-0.5, -0.7, -1], sd: 25 }, { from: 4.98, look: 'chest', way: [-0.6, -0.5, -1], sd: 28 },
      // Up the face is away from the lens, down it is toward the lens: the points alone fit both.
      { from: 3.5, to: 3.8, heading: -103, sd: 12 }, { from: 4.1, to: 4.42, heading: -72, sd: 12 }, { from: 4.6, to: 4.83, heading: -100, sd: 14 },
      { from: 5.0, to: 5.03, open: 39, sd: 7 }, { from: 5.2, to: 5.23, open: 40, sd: 7 }, { from: 3.6, to: 3.63, open: 5, sd: 8 }, { from: 4.6, to: 4.63, open: -3, sd: 8 }, { from: 4.8, to: 4.83, open: 2, sd: 8 },
    ],
  },
  // Regular, going left; side-on and turned to the nose, then the back to the lens.
  '42': {
    movement: 'turn', file: 'clip42-a.json', mirrored: false, tilt: [12, 8], yaw: [[-80, 40], [-105, 40]],
    hints: [
      { to: 14.3, look: 'chest', way: [-1, -0.3, -0.1], sd: 28 }, { to: 14.5, look: 'head', way: [-1, 0, 0], sd: 22 },
      { to: 14.3, near: 'shoulderF', far: 'shoulderR', by: 0.1, sd: 0.05 },
      { from: 14.7, look: 'chest', way: [-0.2, 0, -1], sd: 35 }, { from: 14.9, look: 'head', way: [-1, 0, -0.4], sd: 30 },
    ],
  },
  // Regular, going left in a wave pool, lens low and far. A quick turn toward the heels (253.4 to 253.8) and back to the toes' side.
  '40b': {
    movement: 'heel-turn-quick', file: 'clip40-b.json', mirrored: false, tilt: [4, 6], yaw: [[-60, 45], [-30, 50]],
    hints: [
      { to: 253.4, look: 'chest', way: [-0.7, 0, 0.6], sd: 28 }, { from: 253.4, to: 253.66, look: 'chest', way: [-0.45, 0, 0.8], sd: 25 },
      { from: 253.7, to: 253.83, look: 'chest', way: [-1, -0.4, 0.1], sd: 28 }, { from: 253.95, to: 254.25, look: 'chest', way: [-0.6, -0.5, -0.7], sd: 28 },
      { from: 254.3, look: 'chest', way: [-0.8, -0.4, -0.45], sd: 28 }, { look: 'head', way: [-1, -0.1, 0.1], sd: 25 },
      // The board's underside shows, by its width between the two rails.
      { from: 254.05, to: 254.07, open: -25, sd: 7 }, { from: 254.13, to: 254.16, open: -29, sd: 7 }, { from: 254.22, to: 254.24, open: -12, sd: 7 },
    ],
  },
  // Regular, going left, then round to the right of the picture; a wide lens at water level, coming closer. The deep turn toward the heels.
  '38b': {
    movement: 'heel-turn-deep', file: 'clip38-b.json', mirrored: false, tilt: [0, 7], close: [0.2, 0.12], yaw: [[-75, 45], [-40, 50]],
    hints: [
      { to: 25.12, look: 'chest', way: [-0.8, 0, -0.5], sd: 30 }, { from: 25.2, to: 25.36, look: 'chest', way: [-0.85, 0, 0.35], sd: 28 },
      { from: 25.4, look: 'chest', way: [-0.45, 0, 0.85], sd: 28 }, { to: 25.2, look: 'head', way: [-0.9, 0, 0.3], sd: 28 }, { from: 25.25, look: 'head', way: [-0.35, 0, 1], sd: 28 },
    ],
  },
  // Regular, going left; a wide lens close behind, a little above. The turn toward the toes, then the top turn (71.2 on).
  '35a': {
    movement: 'turn-wide', file: 'clip35-a.json', mirrored: false, tilt: [15, 12], close: [0.2, 0.15], yaw: [[-125, 50], [-150, 50]],
    hints: [
      { to: 71.0, look: 'chest', way: [0.25, -0.3, -1], sd: 32 }, { from: 71.0, to: 71.4, look: 'chest', way: [0.2, 0, -1], sd: 32 }, { from: 71.42, look: 'chest', way: [-0.6, 0, -0.8], sd: 30 },
      { to: 70.15, look: 'head', way: [-0.3, -0.2, -1], sd: 30 }, { from: 70.25, to: 71.12, look: 'head', way: [0.8, 0, -0.6], sd: 28 }, { from: 71.4, look: 'head', way: [-1, 0, -0.1], sd: 28 },
    ],
  },
  // Regular, going left, up the face, round at the lip and down again; a wide lens in the water close behind.
  '39a': {
    movement: 'turn-and-top-turn', file: 'clip39-a.json', mirrored: false, tilt: [6, 9], close: [0.2, 0.15], yaw: [[-110, 55], [-130, 60]],
    hints: [
      { to: 301.6, look: 'chest', way: [0.1, -0.2, -1], sd: 35 }, { from: 301.62, look: 'chest', way: [-0.7, -0.4, -0.6], sd: 32 },
      { to: 300.35, look: 'head', way: [-0.2, 0, -1], sd: 32 }, { from: 300.45, to: 300.95, look: 'head', way: [0.8, 0, -0.6], sd: 28 }, { from: 301.2, look: 'head', way: [-0.9, 0, -0.5], sd: 30 },
      { from: 300.1, to: 300.4, heading: -105, sd: 18 }, { from: 301.05, to: 301.12, heading: -185, sd: 20 }, { from: 301.35, to: 301.55, heading: -92, sd: 18 }, { from: 301.7, heading: -90, sd: 30 },
    ],
  },
  // Regular, going left; the Snap at the lip, a raised far lens. The video is slowed and stopped: one picture is taken as 1/30 s (inferred).
  '49a': {
    movement: 'snap', file: 'clip49-a.json', mirrored: false, every: 1 / 30, tilt: [28, 12], yaw: [[-130, 55], [-100, 60]],
    hints: [
      { to: 0.24, look: 'chest', way: [-0.1, -0.2, -1], sd: 32 }, { from: 0.26, to: 0.45, look: 'chest', way: [-0.7, -0.2, -0.7], sd: 32 }, { from: 0.46, look: 'chest', way: [-0.9, -0.6, -0.2], sd: 30 },
      { to: 0.24, look: 'head', way: [-1, 0, -0.4], sd: 30 }, { from: 0.26, look: 'head', way: [-1, -0.2, 0.1], sd: 26 },
    ],
  },
  // Regular, going left; a turn toward the heels with the hips almost on the water, a far lens a little above.
  '41b': {
    movement: 'heel-turn-seat', file: 'clip41-b.json', mirrored: false, tilt: [9, 8], yaw: [[-90, 45], [-60, 55]],
    hints: [
      { to: 16.8, look: 'chest', way: [-0.05, -0.1, -1], sd: 30 }, { from: 16.84, to: 17.0, look: 'chest', way: [-1, 0, -0.35], sd: 32 }, { from: 17.01, to: 17.15, look: 'chest', way: [-1, 0, 0.2], sd: 32 }, { from: 17.18, look: 'chest', way: [-0.6, 0, 0.85], sd: 30 },
      { to: 16.8, look: 'head', way: [-0.8, 0, -0.6], sd: 34 }, { from: 16.84, to: 17.15, look: 'head', way: [-1, 0, 0.15], sd: 26 }, { from: 17.2, look: 'head', way: [-0.4, 0, 0.9], sd: 32 },
      { from: 16.0, to: 16.03, open: -12, sd: 9 },
    ],
  },
  // Regular; the wave pool's far lens. A deep turn toward the heels that comes round too far; the balance goes from about 260.2.
  '40c': {
    movement: 'heel-turn-lost', file: 'clip40-c.json', mirrored: false, tilt: [6, 7], yaw: [[-75, 45], [-45, 50]],
    hints: [
      { to: 259.63, look: 'chest', way: [-0.95, 0, -0.35], sd: 28 }, { from: 259.65, to: 259.8, look: 'chest', way: [-0.95, 0, 0.3], sd: 28 }, { from: 259.82, to: 260.28, look: 'chest', way: [-0.25, 0, 1], sd: 28 },
      { from: 260.3, look: 'chest', way: [-0.5, -0.7, 0.5], sd: 30 }, { to: 259.65, look: 'head', way: [-1, 0, 0], sd: 28 }, { from: 259.8, to: 260.12, look: 'head', way: [0.3, -0.1, 1], sd: 30 },
      { from: 260.15, look: 'head', way: [-0.1, -0.8, 0.8], sd: 32 },
    ],
  },
  // The same surfer and lens as 35a. Standing up; the feet are on the deck and in sight from about 68.67.
  '35b': {
    movement: 'up-from-standing-then-down', file: 'clip35-b.json', mirrored: false, from: 68.65, tilt: [10, 10], close: [0.2, 0.15], yaw: [[-130, 45], [-110, 45]],
    hints: [{ look: 'chest', way: [-0.1, -0.2, -1], sd: 32 }, { look: 'head', way: [-0.3, -0.1, -1], sd: 32 }],
  },
};
