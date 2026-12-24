/** What each clip's window needs beside its points: where the lens is, and what the reader's notes say that points can't. Mirrored to regular. */
import type { Setup } from './pose-solve';

export interface Clip extends Setup { movement: string; file: string; mirrored: boolean; from?: number; to?: number; /** Seconds from picture to picture, where the video does not run in real time. */ every?: number; /** The clock is the points' own `ride`, not the video's second. */ ride?: boolean; /** That clock in words, where it is another. */ clock?: string;
  /** Front and rear changed over (the reader took the other stance), and marks left out. */ swap?: { of: string[]; from?: number; to?: number }[]; drop?: string[] }
const ARMS = ['shoulder', 'elbow', 'wrist', 'fingers'], LEGS = ['hip', 'knee', 'ankle', 'toes'];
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
  // Regular, seen from the beach; the roundhouse cutback. Going left, round to the right on the heels' rail. The reader took them for goofy: the arms
  // are changed over; the legs were named by which is nearer to the board's nose, and are right. Seconds are the ride's (pictures counted at 25 a second).
  '51a': {
    movement: 'cutback', file: 'clip51-a.json', mirrored: false, ride: true, swap: [{ of: ARMS }], drop: ['boardTail'], tilt: [10, 8], yaw: [[-75, 25], [95, 25]],
    hints: [
      { to: 3.56, look: 'chest', way: [-0.75, 0, 0.6], sd: 30 }, { from: 3.58, to: 3.95, look: 'chest', way: [-0.55, 0, 0.8], sd: 28 }, { from: 3.98, to: 4.3, look: 'chest', way: [-0.2, 0, 1], sd: 28 },
      { from: 4.32, to: 4.66, look: 'chest', way: [0.05, 0, 1], sd: 28 }, { from: 4.7, to: 4.78, look: 'chest', way: [0.4, 0, 0.9], sd: 30 }, { from: 4.82, to: 4.94, look: 'chest', way: [0.95, 0, 0], sd: 35 }, { from: 4.98, look: 'chest', way: [0.55, -0.1, -0.8], sd: 30 },
      { to: 3.95, look: 'head', way: [-0.1, 0, 1], sd: 25 }, { from: 3.98, to: 4.3, look: 'head', way: [0.3, -0.2, 1], sd: 25 }, { from: 4.32, to: 4.66, look: 'head', way: [0.7, -0.25, 0.7], sd: 25 },
      { from: 4.7, to: 4.94, look: 'head', way: [1, 0, 0], sd: 25 }, { from: 4.98, look: 'head', way: [0.75, 0, -0.65], sd: 30 },
      { to: 3.54, heading: -78, sd: 15 }, { from: 3.98, to: 4.02, heading: -10, sd: 30 }, { from: 4.34, to: 4.38, heading: 55, sd: 25 }, { from: 4.98, heading: 95, sd: 18 },
      // The deck shows until 4.0, the board is on its edge at 4.16, the underside shows from 4.28 on, by its width.
      { from: 3.7, to: 3.74, open: 24, sd: 8 }, { from: 3.9, to: 3.94, open: 22, sd: 8 }, { from: 4.14, to: 4.18, open: -4, sd: 8 },
      { from: 4.34, to: 4.38, open: -20, sd: 10 }, { from: 4.54, to: 4.58, open: -28, sd: 9 }, { from: 4.74, to: 4.78, open: -30, sd: 9 }, { from: 4.98, to: 5.02, open: -33, sd: 10 },
    ],
  },
  // The same ride: up into the breaking lip, round over the toes' rail, and down. Up to 5.75 the leg in sight wears the leash (rear), from 6.0 it is the front one.
  '51b': {
    movement: 'cutback-top-turn', file: 'clip51-b.json', mirrored: false, ride: true, swap: [{ of: ARMS }, { of: LEGS, from: 5.98 }], tilt: [10, 8], yaw: [[110, 40], [-15, 40]],
    hints: [
      { to: 5.34, look: 'chest', way: [0.35, -0.1, -1], sd: 28 }, { from: 5.38, to: 5.5, look: 'chest', way: [0.5, -0.2, -0.85], sd: 30 }, { from: 5.52, to: 5.62, look: 'chest', way: [0.3, -0.85, -0.45], sd: 28 },
      { from: 5.63, to: 5.77, look: 'chest', way: [0.05, -0.65, -0.75], sd: 28 }, { from: 5.79, to: 5.94, look: 'chest', way: [-0.3, -0.9, -0.2], sd: 28 }, { from: 5.95, to: 6.22, look: 'chest', way: [-0.6, -0.8, 0.2], sd: 28 }, { from: 6.25, look: 'chest', way: [-0.8, -0.45, 0.4], sd: 28 },
      { to: 5.34, look: 'head', way: [0.4, 0, -0.9], sd: 30 }, { from: 5.38, to: 5.5, look: 'head', way: [0.75, -0.2, -0.6], sd: 30 }, { from: 5.52, to: 5.77, look: 'head', way: [0.1, -1, 0], sd: 35 }, { from: 5.79, to: 5.94, look: 'head', way: [-0.3, -0.9, 0.2], sd: 30 },
      { from: 5.95, to: 6.3, look: 'head', way: [-0.35, -0.35, 0.85], sd: 28 }, { from: 6.32, look: 'head', way: [-0.6, -0.1, 0.8], sd: 28 },
      { to: 5.3, heading: 100, sd: 18 }, { from: 5.5, to: 5.62, heading: 178, sd: 18 }, { from: 5.66, to: 5.7, heading: 140, sd: 20 }, { from: 5.79, to: 5.85, heading: 95, sd: 22 }, // At 6.04 the board is seen under the front foot, running down toward the lens.
      { from: 5.87, to: 5.89, heading: 65, sd: 14 }, { from: 5.95, to: 5.97, heading: 35, sd: 14 }, { from: 6.03, to: 6.05, heading: 8, sd: 9 }, { from: 6.03, to: 6.05, open: 35, sd: 12 }, { from: 6.1, to: 6.4, heading: 0, sd: 14 }, { from: 6.5, heading: -15, sd: 25 },
      { from: 5.54, to: 5.58, open: 52, sd: 12 },
    ],
  },
  // Regular, seen from the beach side, back to the lens on the way up. The low turn toward the toes, up the face, round at the lip toward the
  // heels and down again. Points read off two readers' stills by one person; the pictures are cut close, so legs and head are out of some.
  '52a': {
    movement: 'top-turn', file: 'clip52-a.json', mirrored: false, error: 0.016, tilt: [4, 7], yaw: [[-75, 30], [10, 40]],
    hints: [
      { to: 3.55, look: 'chest', way: [-0.7, -0.5, 0.4], sd: 28 }, { from: 3.6, to: 3.8, look: 'chest', way: [-0.75, -0.65, 0], sd: 28 }, { from: 3.85, to: 3.9, look: 'chest', way: [-0.5, -0.75, -0.4], sd: 28 },
      { from: 3.95, to: 4.1, look: 'chest', way: [-0.3, -0.6, -0.75], sd: 28 }, { from: 4.15, to: 4.35, look: 'chest', way: [-0.1, -0.1, -1], sd: 25 }, { from: 4.4, to: 4.45, look: 'chest', way: [-0.45, 0, -0.9], sd: 25 },
      { from: 4.48, to: 4.6, look: 'chest', way: [-0.75, 0.1, -0.65], sd: 25 }, { from: 4.65, to: 4.85, look: 'chest', way: [-1, 0.25, 0.1], sd: 25 }, { from: 4.9, to: 5.1, look: 'chest', way: [-1, -0.05, -0.1], sd: 25 }, { from: 5.15, look: 'chest', way: [-0.9, -0.4, -0.05], sd: 25 },
      { to: 3.9, look: 'head', way: [-1, -0.05, 0.1], sd: 22 }, { from: 3.95, to: 4.35, look: 'head', way: [-0.95, -0.1, -0.3], sd: 25 }, { from: 4.4, look: 'head', way: [-1, -0.05, 0], sd: 25 },
      { to: 3.55, heading: -65, sd: 20 }, { from: 3.85, to: 4.05, heading: -90, sd: 15 }, { from: 4.2, to: 4.3, heading: -105, sd: 20 }, { from: 4.65, to: 4.68, heading: -90, sd: 18 }, { from: 4.98, heading: 15, sd: 22 },
      // The bottom shows in the low turn, the deck from 4.4 on, by its width.
      { from: 3.85, to: 3.9, open: -45, sd: 9 }, { from: 3.98, to: 4.02, open: -25, sd: 9 }, { from: 4.48, to: 4.52, open: 55, sd: 14 }, { from: 4.57, to: 4.6, open: 62, sd: 12 }, { from: 4.65, to: 4.68, open: 60, sd: 10 },
      { from: 4.74, to: 4.76, open: 28, sd: 12 }, { from: 4.82, to: 4.85, open: 20, sd: 12 }, { from: 4.98, to: 5.1, open: 48, sd: 10 }, { from: 5.15, open: 55, sd: 12 },
    ],
  },
  // The same surfer, the fourth ride: the low turn in sight as far as the shins, the turn at the lip flatter.
  '52b': {
    movement: 'low-turn-and-top-turn', file: 'clip52-b.json', mirrored: false, error: 0.016, tilt: [4, 7], yaw: [[-85, 30], [-80, 40]],
    hints: [
      { to: 28.55, look: 'chest', way: [-0.75, -0.6, 0], sd: 26 }, { from: 28.58, to: 28.65, look: 'chest', way: [-0.5, -0.7, -0.45], sd: 26 }, { from: 28.68, to: 28.75, look: 'chest', way: [-0.3, -0.55, -0.8], sd: 26 },
      { from: 28.78, to: 29.1, look: 'chest', way: [-0.12, -0.1, -1], sd: 25 }, { from: 29.12, to: 29.22, look: 'chest', way: [-0.35, 0, -0.95], sd: 25 }, { from: 29.25, to: 29.42, look: 'chest', way: [-0.7, 0, -0.7], sd: 25 }, { from: 29.45, look: 'chest', way: [-0.75, 0, -0.65], sd: 26 },
      { to: 28.55, look: 'head', way: [-1, -0.05, 0.1], sd: 22 }, { from: 28.58, to: 29.1, look: 'head', way: [-0.95, -0.05, -0.3], sd: 25 }, { from: 29.12, look: 'head', way: [-0.98, -0.1, -0.05], sd: 25 },
      { from: 28.2, to: 28.22, heading: -80, sd: 18 }, { from: 28.6, to: 28.72, heading: -95, sd: 15 }, { from: 29.13, to: 29.22, heading: -115, sd: 20 }, { from: 29.45, to: 29.5, heading: -90, sd: 18 },
      { from: 28.6, to: 28.72, open: -28, sd: 10 }, { from: 29.13, to: 29.16, open: 55, sd: 12 }, { from: 29.19, to: 29.42, open: 62, sd: 10 },
    ],
  },
  // Regular, seen from the beach side: up the face with the back to the lens, round at the lip toward the heels over folded legs, the rear arm up, and down toward
  // the lens. Points read off a reader's stills by one person. The video is about 4.5 times slowed: seconds are the ride's, the first picture 5.42 s of the video.
  '53a': {
    movement: 'folded-top-turn', file: 'clip53-a.json', mirrored: false, ride: true, clock: 's of the ride, taken 4.5 times as fast as the video (3.5 to 5, from falling drops); `video` is the video\'s own time', error: 0.014, tilt: [6, 6], yaw: [[-110, 45], [-60, 60]],
    hints: [
      { from: -0.011, to: 0.118, look: 'chest', way: [-0.3, -0.6, -0.75], sd: 24 }, { from: 0.131, to: 0.224, look: 'chest', way: [-0.3, -0.35, -0.9], sd: 24 },
      { from: 0.238, to: 0.296, look: 'chest', way: [-0.2, -0.1, -1], sd: 24 }, { from: 0.309, to: 0.367, look: 'chest', way: [-0.15, 0.05, -1], sd: 24 }, { from: 0.38, to: 0.402, look: 'chest', way: [-0.35, 0, -0.95], sd: 24 },
      { from: 0.416, to: 0.473, look: 'chest', way: [-0.6, 0, -0.8], sd: 24 }, { from: 0.487, to: 0.544, look: 'chest', way: [-0.85, -0.05, -0.55], sd: 24 },
      { from: 0.558, to: 0.616, look: 'chest', way: [-0.97, -0.15, -0.25], sd: 24 }, { from: 0.629, to: 0.687, look: 'chest', way: [-1, -0.25, 0], sd: 24 }, { from: 0.7, to: 0.829, look: 'chest', way: [-0.95, -0.35, 0.15], sd: 24 },
      { from: 0.904, to: 1.033, look: 'chest', way: [-0.88, -0.45, 0.25], sd: 24 }, { from: 1.118, to: 1.14, look: 'chest', way: [-0.8, -0.55, 0.35], sd: 24 },
      { from: 1.224, to: 1.3, look: 'chest', way: [-0.6, -0.45, 0.7], sd: 24 }, { from: 1.384, to: 1.407, look: 'chest', way: [-0.5, -0.25, 0.85], sd: 24 }, { from: -0.011, to: 0.296, look: 'head', way: [-0.3, 0.1, -0.95], sd: 20 },
      { from: 0.309, to: 0.367, look: 'head', way: [-0.6, -0.05, -0.8], sd: 20 }, { from: 0.38, to: 0.402, look: 'head', way: [-0.8, -0.2, -0.6], sd: 20 }, { from: 0.416, to: 0.438, look: 'head', way: [-0.9, -0.25, -0.35], sd: 20 },
      { from: 0.451, to: 0.509, look: 'head', way: [-0.93, -0.3, -0.2], sd: 20 }, { from: 0.522, to: 0.58, look: 'head', way: [-0.95, -0.3, 0.05], sd: 20 }, { from: 0.593, to: 0.651, look: 'head', way: [-0.88, -0.4, 0.25], sd: 20 },
      { from: 0.664, to: 0.722, look: 'head', way: [-0.78, -0.5, 0.4], sd: 20 }, { from: 0.736, to: 0.829, look: 'head', way: [-0.65, -0.6, 0.5], sd: 20 }, { from: 0.904, to: 1.033, look: 'head', way: [-0.5, -0.65, 0.55], sd: 20 },
      { from: 1.118, to: 1.14, look: 'head', way: [-0.35, -0.7, 0.6], sd: 20 }, { from: 1.224, to: 1.3, look: 'head', way: [-0.2, -0.6, 0.75], sd: 20 }, { from: 1.384, to: 1.407, look: 'head', way: [-0.4, -0.5, 0.75], sd: 20 },
      { from: -0.011, to: 0.011, heading: -100, sd: 20 }, { from: 0.096, to: 0.118, heading: -120, sd: 18 }, { from: 0.167, to: 0.189, heading: -150, sd: 18 }, { from: 0.238, to: 0.26, heading: -165, sd: 18 },
      { from: 0.309, to: 0.331, heading: -165, sd: 20 }, { from: 0.344, to: 0.367, heading: -155, sd: 20 }, { from: 0.416, to: 0.438, heading: -120, sd: 18 }, { from: 0.487, to: 0.509, heading: -92, sd: 14 },
      { from: 0.558, to: 0.58, heading: -75, sd: 14 }, { from: 0.629, to: 0.651, heading: -50, sd: 16 }, { from: 0.7, to: 0.722, heading: -28, sd: 16 }, { from: 0.807, to: 0.829, heading: -15, sd: 14 },
      { from: 0.904, to: 0.927, heading: -10, sd: 14 }, { from: 1.118, to: 1.14, heading: -8, sd: 12 }, { from: 1.278, to: 1.3, heading: -8, sd: 14 }, { from: 1.384, to: 1.407, heading: -15, sd: 16 },
      { from: 0.131, to: 0.153, open: 30, sd: 14 }, { from: 0.238, to: 0.26, open: 48, sd: 12 }, { from: 0.309, to: 0.331, open: 55, sd: 12 }, { from: 0.38, to: 0.402, open: 60, sd: 12 },
      { from: 0.451, to: 0.473, open: 60, sd: 12 }, { from: 0.522, to: 0.544, open: 65, sd: 12 }, { from: 0.593, to: 0.616, open: 62, sd: 12 }, { from: 0.664, to: 0.687, open: 60, sd: 10 },
      { from: 0.736, to: 0.758, open: 60, sd: 10 }, { from: 0.807, to: 0.829, open: 60, sd: 10 }, { from: 0.904, to: 0.927, open: 58, sd: 12 }, { from: 1.118, to: 1.14, open: 50, sd: 14 },
      { from: 0.629, to: 0.929, near: 'shoulderR', far: 'wristR', by: 0.12, sd: 0.08 }, { from: 0.573, to: 1.151, near: 'wristF', far: 'spine1', by: 0.1, sd: 0.08 },
    ],
  },
  // Regular, the back to the wave, seen from the beach: up out of the low turn on the heels, the front arm up, folded right over at the lip and round toward the toes, and
  // down to the picture's left. Points read off a reader's stills by one person. About 4.5 times slowed: seconds are the ride's, the first picture 3.146 s of the video.
  '54a': {
    movement: 'top-turn-toes', file: 'clip54-a.json', mirrored: false, ride: true, clock: 's of the ride, taken 4.5 times as fast as the video (4 to 5, by two readers from falling drops); `video` is the video\'s own time', error: 0.012, tilt: [4, 5], yaw: [[95, 30], [-45, 40]],
    hints: [
      { from: -0.011, to: 0.011, look: 'chest', way: [0.6, -0.1, 0.75], sd: 24 }, { from: 0.063, to: 0.085, look: 'chest', way: [0.85, -0.1, 0.35], sd: 24 },
      { from: 0.137, to: 0.196, look: 'chest', way: [0.95, -0.1, -0.2], sd: 24 }, { from: 0.211, to: 0.27, look: 'chest', way: [0.9, -0.1, -0.35], sd: 24 }, { from: 0.285, to: 0.307, look: 'chest', way: [0.9, -0.2, -0.35], sd: 24 },
      { from: 0.322, to: 0.344, look: 'chest', way: [0.85, -0.45, -0.2], sd: 24 }, { from: 0.359, to: 0.382, look: 'chest', way: [0.6, -0.75, -0.1], sd: 24 },
      { from: 0.396, to: 0.418, look: 'chest', way: [0.35, -0.9, -0.2], sd: 24 }, { from: 0.433, to: 0.456, look: 'chest', way: [0.25, -0.8, -0.5], sd: 24 }, { from: 0.47, to: 0.678, look: 'chest', way: [0.2, -0.6, -0.75], sd: 24 },
      { from: 0.711, to: 0.789, look: 'chest', way: [0.3, -0.7, -0.6], sd: 24 }, { from: 0.822, to: 0.844, look: 'chest', way: [0.3, -0.9, -0.3], sd: 24 }, { from: 0.933, to: 0.956, look: 'chest', way: [0.05, -1, -0.1], sd: 24 },
      { from: 1.044, to: 1.067, look: 'chest', way: [-0.2, -0.95, 0.1], sd: 24 }, { from: 1.156, to: 1.178, look: 'chest', way: [-0.35, -0.9, 0.2], sd: 24 }, { from: -0.011, to: 0.307, look: 'head', way: [0.95, 0, -0.15], sd: 22 },
      { from: 0.322, to: 0.344, look: 'head', way: [0.9, -0.35, 0], sd: 22 }, { from: 0.359, to: 0.382, look: 'head', way: [0.7, -0.65, 0.2], sd: 22 }, { from: 0.396, to: 0.418, look: 'head', way: [0.3, -0.9, 0.2], sd: 22 },
      { from: 0.433, to: 0.678, look: 'head', way: [0.2, -0.2, -0.95], sd: 22 }, { from: 0.711, to: 0.789, look: 'head', way: [0.35, -0.4, -0.8], sd: 22 }, { from: 0.822, to: 0.844, look: 'head', way: [0.5, -0.8, 0.3], sd: 22 },
      { from: 0.933, to: 0.956, look: 'head', way: [0.3, -0.85, 0.4], sd: 22 }, { from: 1.044, to: 1.067, look: 'head', way: [-0.3, -0.75, 0.55], sd: 22 }, { from: 1.156, to: 1.178, look: 'head', way: [-0.6, -0.5, 0.6], sd: 22 },
      { from: -0.011, to: 0.011, heading: 95, sd: 14 }, { from: 0.137, to: 0.159, heading: 95, sd: 14 }, { from: 0.248, to: 0.27, heading: 105, sd: 16 }, { from: 0.359, to: 0.382, heading: 105, sd: 20 },
      { from: 0.47, to: 0.493, heading: 95, sd: 20 }, { from: 0.582, to: 0.604, heading: 85, sd: 18 }, { from: 0.656, to: 0.678, heading: 55, sd: 18 }, { from: 0.711, to: 0.733, heading: 40, sd: 20 },
      { from: 0.767, to: 0.789, heading: 20, sd: 20 }, { from: 0.822, to: 0.844, heading: -5, sd: 20 }, { from: 0.933, to: 0.956, heading: -40, sd: 18 }, { from: 1.044, to: 1.067, heading: -55, sd: 16 },
      { from: 1.156, to: 1.178, heading: -60, sd: 16 }, { from: -0.011, to: 0.011, open: -22, sd: 12 }, { from: 0.063, to: 0.085, open: -8, sd: 12 }, { from: 0.137, to: 0.159, open: 3, sd: 10 },
      { from: 0.174, to: 0.196, open: 4, sd: 10 }, { from: 0.211, to: 0.233, open: 14, sd: 12 }, { from: 0.248, to: 0.27, open: 28, sd: 12 }, { from: 0.285, to: 0.307, open: 38, sd: 12 },
      { from: 0.322, to: 0.344, open: 45, sd: 12 }, { from: 0.359, to: 0.382, open: 52, sd: 12 }, { from: 0.396, to: 0.418, open: 58, sd: 12 }, { from: 0.433, to: 0.456, open: 62, sd: 12 },
      { from: 0.47, to: 0.493, open: 60, sd: 12 }, { from: 0.544, to: 0.567, open: 55, sd: 12 }, { from: 0.618, to: 0.641, open: 50, sd: 12 }, { from: 0.711, to: 0.733, open: 50, sd: 14 },
      { from: 0.822, to: 0.844, open: 50, sd: 14 }, { from: 0.933, to: 0.956, open: 45, sd: 14 }, { from: 1.044, to: 1.067, open: 40, sd: 14 }, { from: 1.156, to: 1.178, open: 38, sd: 14 },
      { from: 0.212, to: 0.345, near: 'shoulderR', far: 'wristF', by: 0.15, sd: 0.08 }, { from: -0.01, to: 0.279, near: 'wristR', far: 'hipF', by: 0.05, sd: 0.08 },
    ],
  },
};
