// Test the bench's actual trim latch and press copying in isolation. No board or sea step.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { runInNewContext } from 'node:vm';
import { forkOf } from '../../fork.ts';

const source = readFileSync(new URL('../../sea-probe.ts', import.meta.url), 'utf8');
const trim = source.match(/function trimOf\([\s\S]*?\n\}/)?.[0];
const fork = source.match(/const forkPresses = [\s\S]*?\n  \};/)?.[0];
assert.ok(trim && fork);
function check(alreadyReleased) {
  const script = { surf: {}, trim: 'release' };
  const parent = { board: { shape: {}, speed: alreadyReleased ? 4.5 : 3.9 }, rider: { attached: true } };
  const trial = { riders: [{ script, session: parent, standAt: 0, gauge: {} }] };
  const [trimOf, forkPresses] = runInNewContext(
    stripTypeScriptTypes(trim + '\n' + fork + '\n[trimOf, forkPresses]'),
    {
      forkOf, released: new WeakSet(), TRIM_SPEED: 4.4, speedThroughWater: board => board.speed,
      vSample: {}, ustates: new WeakMap([[parent, { mode: 4, dir: -1 }]]),
      water: {}, sim: { solver: {} }, config: {}, PRESSES: [{}, {}],
      pressRide: () => ({}), samplePress: () => {},
    },
  );
  const read = session => trimOf(script, true, 5, session, {});
  assert.equal(read(parent), alreadyReleased ? 0 : 1);
  parent.board.speed = 3.9;
  forkPresses(trial, 5);
  const [, a, b] = trial.riders;
  const result = [read(parent), read(a.session), read(b.session)];
  // Later release on one copy must not release its sibling.
  a.session.board.speed = 4.5;
  assert.equal(read(a.session), 0);
  assert.equal(read(b.session), result[2]);
  return result;
}

assert.deepEqual(check(true), [0, 0, 0]);
assert.deepEqual(check(false), [1, 1, 1]);
console.log('Press copies inherit the trim latch and release independently.');
