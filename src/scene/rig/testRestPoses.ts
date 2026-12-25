import { afterAll, beforeAll, describe } from 'vitest';
import { POSES, type BodyPose } from './bodyMoves';
import { RIG_SWITCHES } from './stanceBlend';

/**
 * A `describe` run twice: with the shape the surfer rests in (`POSES.rest`), and with the older one, tall (`?restPose=tall`, `POSES.normal`).
 * `tests` gets the shape; the switch is set while they are collected and while they run, and put back after.
 */
export function inBothRests(name: string, tests: (REST: BodyPose) => void): void {
  for (const restPose of [undefined, 'tall'] as const) {
    describe(restPose ? `${name} (\`?restPose=tall\`)` : name, () => {
      const was = RIG_SWITCHES.restPose;
      beforeAll(() => { RIG_SWITCHES.restPose = restPose; });
      afterAll(() => { RIG_SWITCHES.restPose = was; });
      RIG_SWITCHES.restPose = restPose;
      try {
        tests(restPose ? POSES.normal : POSES.rest);
      } finally {
        RIG_SWITCHES.restPose = was;
      }
    });
  }
}
