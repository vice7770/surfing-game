# Drive the continuous-trim comparison straight from the solver. No dense
# recordings. Two paddles can overlap, so keep each scout with its own trial.
patch('    scouts.clear();', '')
patch('    for (const [scout, group] of scouts) {', '''    for (const [scout, group] of scouts) {
      if (!trial.riders.includes(scout)) continue;
      if (scout.done) { scouts.delete(scout); continue; }''')
patch('  const recordings: Recording[] = [];', '''
  const lastWave = Number(process.env.LAST_WAVE);
  const selectedWaves = JSON.parse(process.env.SELECT_WAVES!);
  if (!Number.isInteger(lastWave) || lastWave < 1 || REC_SEA || RIDE_SEA || !PRESSES || !plan)
    throw Error('missing live Snap experiment');
  if (config.spreading !== Number(process.env.EXPECT_SPREAD)) throw Error('unexpected spread ' + config.spreading);
  for (const v of variants) emitTo(v, {kind:'sea', spread:config.spreading, seed:SEED});
  const recordings: Recording[] = [];''')
patch('  while (!RIDE_SEA && (sim.solver.time < end',
      '  while ((waves < lastWave || active.length) && !RIDE_SEA && (sim.solver.time < end')
patch('    if (t < end) {', '    if (t < end && waves < lastWave) {')
# Skipping a new placement must not skip the water step of an older trial.
start = src.index('        const trial = place(waves);')
end = src.index('\n      }', start)
patch(src[start:end], """        console.log('placement', waves, t, (Date.now()-wall)/1000);
        if (selectedWaves.includes(waves)) {
          const trial = FORK ? placeScouts(waves) : place(waves);
          trials.push(trial);
          active.push(trial);
        }""")
patch('      const trial = active[k];', '''      const trial = active[k];
      index = Math.round((t - trial.placed) / STEP);''')
patch('      if (trial.riders.every((rider) => rider.done)) active.splice(k, 1);', '''
      if (FORK) forkScouts(trial);
      forkPresses(trial, t - trial.placed);
      if (trial.riders.every((rider) => rider.done)) active.splice(k, 1);''')

# Compare ankle/hip versus twist inputs from exactly the same start. The
# no-RB reference runs first on each tick. Substitute upstream of the limits,
# actuator lag and contact solve. Keep the unaltered tap and parent beside it.
patch('      const { crouch, snap, pump } = rider.press.press, past = since - rider.press.from;', '''
      const arm = rider.press.press as Any;
      const frameIndex = rider.press.trace.length;
      const controller = (session.rider as Any).predictor;
      if (arm.copy) {
        controller.held[0] = Number.NaN;
        if (frameIndex >= 25 && frameIndex < 29) {
          const other = trial.riders.find(a => a.script === rider.script && a.press?.press.id === 'tick80');
          if (!other || other.press!.trace.length !== frameIndex + 1) throw Error('missing paired input');
          const command = other.session.rider as Any;
          if (arm.copy.includes('ankle')) controller.held[0] = -command.heldAnkleRaw;
          if (arm.copy.includes('twist')) controller.held[1] = -command.heldTwist;
        }
      }
      if (arm.keepFace) controller.keepFace = true;
      const { crouch, snap, pump } = rider.press.press, past = since - rider.press.from;''')
# Keep the planner on the face during Snap. The stock knee mix reads the
# original Snap decay outside tick(), so preserve carve for that consumer.
patch('const base = Object.getPrototypeOf(WaterPictureController.prototype);', '''
const balance = WaterPictureController.prototype as Any;
const decide = balance.tick;
balance.tick = function(this: Any, ...args: Any[]) {
  if (!this.keepFace) return decide.apply(this, args);
  this.besideSnap();
  const actual = this.carve, input = this.snapping;
  this.carve = this.snapping = 0;
  try { return decide.apply(this, args); }
  finally { this.carve = actual; this.snapping = input; }
};
const base = Object.getPrototypeOf(WaterPictureController.prototype);''')
patch('Number(h.frozen), pitch * DEG];', '''Number(h.frozen), pitch * DEG,
    c.speedAcross, c.omega, side * rd.twistBody.active, side * rd.ankleTorque];''')
