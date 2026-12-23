/** What each clip's window needs beside its points: where the lens is, and what the reader's notes say that points can't. Mirrored to regular. */
import type { Setup } from './pose-solve';

export interface Clip extends Setup { movement: string; file: string; mirrored: boolean; from?: number; to?: number }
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
};
