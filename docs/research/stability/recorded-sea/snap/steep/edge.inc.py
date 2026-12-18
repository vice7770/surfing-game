# Keep the original pairs, seed 5 wave 1 and seed 3's first standing
# recording in waves 1–3. The recorder discards windows without a stand.
patch('if (REC_SEA) recordings.push(', '''if (REC_SEA && ((SEED === 4 && [1,8,11].includes(waves)) ||
          (SEED === 1 && waves === 9) || (SEED === 5 && waves === 1) || (SEED === 3 && waves <= 3))) recordings.push(''')
patch('    rec.close(last === undefined ? undefined : Math.min(...stands));',
      '''    rec.close(last === undefined ? undefined : Math.min(...stands));
    if (SEED === 3 ? (last !== undefined || trial.index === 3)
        : trial.index === (SEED === 4 ? 11 : SEED === 5 ? 1 : 9)) recordedLast = true;''')
patch('  while (!RIDE_SEA && (sim.solver.time < end', '''  let recordedLast = false;
  while (!recordedLast && !RIDE_SEA && (sim.solver.time < end''')
patch("import { AttachedRider, EDGE_AHEAD_READ }", """import { PlannedWaterBalance, WaterPictureController, plannedLeanLimit } from '../../../../src/physics/waterPicture';
import { HumanBalance } from '../../../../src/physics/humanBalance';
import { AttachedRider, EDGE_AHEAD_READ }""")
patch("  const scan=process.env.SCAN;", "  const scan=process.env.SCAN;\n"+(here/'edge.ts').read_text()+(here/'edge_shadow.ts').read_text())
patch('    if (rider.press) {\n      const p = rider.press;\n      const elapsed = Math.round((since - p.from) / STEP - 1) * STEP;\n      p.gain =',
      '''    if (plan && standing && session.rider.attached && Object.hasOwn(plan, rider.script.name)) {
      edge = {kind:'edge', script:rider.script.name, id:rider.press?.press.id ?? 'parent',
        tick:index, dt:index-plan[rider.script.name], mode:ustates.get(session)?.mode,
        steer:input.steer, compress:input.compress, sub:[]};
    }
    if (rider.press) {
      const p = rider.press;
      const elapsed = Math.round((since - p.from) / STEP - 1) * STEP;
      p.gain =''')
patch('    if (foot) footLook(foot, session);','''    if (edge) {
      endEdge(session);
      emitTo(rider.v,edge);
      edge = undefined;
    }
    if (foot) footLook(foot, session);''')
