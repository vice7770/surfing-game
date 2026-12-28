import { describe, expect, it } from 'vitest';
import { GameWay, SILENCE_MS, hold, needsGame, wake, type FirstFiles } from './gameWay';

function way(line = true) {
  const told: string[] = [], outside = {
    line, clock: 0, reloads: 0, asked: 0,
    answers: async () => { outside.asked += 1; return outside.line; },
    reload: () => { outside.reloads += 1; }, now: () => outside.clock, changed: () => { told.push(game.words); },
  };
  const game: GameWay = new GameWay(outside);
  return { game, outside, told };
}
const files = (done: number, total = 5.9, lost = false): FirstFiles => ({ done: done * 1e6, total: total * 1e6, lost });
const settled = () => new Promise((done) => setTimeout(done));

describe('the line under the menu while the game is coming', () => {
  it('says what is on its way, then how much of the first ride has come, and goes when all has', () => {
    const { game, told } = way();
    expect(game.words).toBe('Getting the game ready');
    game.hear(undefined);
    game.come();
    for (const done of [0, 0.4, 0.9, 1.2, 3.5, 5.8]) game.hear(files(done));
    expect(game.state).toBe('coming');
    game.hear(files(5.9));
    expect(told).toEqual(['Getting the sea ready, 0 of 6 MB', 'Getting the sea ready, 1 of 6 MB', 'Getting the sea ready, 3 of 6 MB', 'Getting the sea ready, 5 of 6 MB', '']);
    expect(game.state).toBe('ready');
    // Awake for good: another sky or surfer loads behind the card of its own ride.
    game.hear(files(0, 9));
    expect(game.state).toBe('ready');
  });

  it('never says more has come than there is', () => {
    const { game } = way();
    game.hear(files(6.1, 6.2));
    expect(game.words).toBe('Getting the sea ready, 6 of 6 MB');
  });
});

describe("a game that can't come", () => {
  it('says why and offers to try again', () => {
    for (const [why, words] of [
      ['line', 'No connection. The game could not be fetched.'], ['gone', 'There is a newer version of the game.'],
      ['graphics', 'The game needs WebGL 2, and this browser has none.'], ['broken', 'The game could not start.'],
    ] as const) {
      const { game, told } = way();
      game.fail(why);
      expect(told).toEqual([words]);
      expect(game.offersAgain).toBe(true);
    }
  });

  it('loads the page anew only once its place answers, and once for many presses', async () => {
    const { game, outside, told } = way(false);
    game.fail('line');
    await Promise.all([game.again(), game.again()]);
    expect(outside).toMatchObject({ asked: 1, reloads: 0 });
    expect(told.slice(1)).toEqual(['Asking again…', 'Still no connection.']);
    expect(game.offersAgain).toBe(true);
    outside.line = true;
    await game.again();
    expect(outside.reloads).toBe(1);
  });

  it('asks after a long silence: without a line it says so, with one it goes on waiting', async () => {
    for (const line of [true, false]) {
      const { game, outside } = way(line);
      game.hear(files(2));
      outside.clock = SILENCE_MS - 1;
      game.hear(files(2));
      expect(outside.asked).toBe(0);
      outside.clock = SILENCE_MS;
      game.hear(files(2));
      game.hear(files(2));
      await settled();
      expect(outside.asked).toBe(1);
      expect(game.state).toBe(line ? 'coming' : 'failed');
      game.hear(files(2));
      expect(outside.asked).toBe(1);
    }
  });

  it('offers retry after 60 silent seconds', async () => {
    const { game, outside } = way();
    game.hear(files(1));
    for (const second of [20, 40, 59, 60]) {
      outside.clock = second * 1000;
      game.hear(files(1));
      await settled();
      expect(game.offersAgain).toBe(second === 60);
    }
    await game.again();
    expect(outside.reloads).toBe(1);
  });

  it('plays with the stand-ins when only a file is missing, and waits for the line when that is gone', async () => {
    for (const line of [true, false]) {
      const { game } = way(line);
      game.hear(files(3, 5.9, true));
      expect(game.state).toBe('coming');
      game.hear(files(5.9, 5.9, true));
      await settled();
      expect(game).toMatchObject(line ? { state: 'ready' } : { state: 'failed', why: 'line' });
    }
  });

  it('wakes when the game comes after all', () => {
    const { game } = way();
    game.fail('line');
    game.come();
    game.hear(files(5.9));
    expect(game.state).toBe('ready');
  });
});

describe('the buttons that need the game', () => {
  const button = () => ({ disabled: false, dataset: {} as DOMStringMap });

  it('sleep until the game is ready, and are truly disabled meanwhile', () => {
    const paddle = needsGame(button());
    expect(paddle.disabled).toBe(true);
    const root = { querySelectorAll: () => [paddle] } as unknown as ParentNode;
    wake(root, true);
    expect(paddle.disabled).toBe(false);
  });

  it("keep their screen's own say: a room without a name can't be joined, whatever comes first", () => {
    const join = needsGame(button()), root = { querySelectorAll: () => [join] } as unknown as ParentNode;
    hold(join, true);
    wake(root, true);
    expect(join.disabled).toBe(true);
    hold(join, false);
    expect(join.disabled).toBe(false);
    wake(root, false);
    hold(join, false);
    expect(join.disabled).toBe(true);
  });
});
