# Keep riding the original session under the no-button schedule. A separate
# wrapper leaves the ordinary pre-fork summary in the same position in the file.
patch('        trial.riders.push(copy);\n      }\n      rider.done = true;', '''
        trial.riders.push(copy);
      }
      const baseline = PRESSES![0];
      if (baseline.id !== 'tick80') throw Error('missing control');
      const parent = pressRide({ ...baseline, id: 'parent' }, t - rider.standAt, -U.dir);
      samplePress(parent, rider.session, t - rider.standAt, (rider.gauge as Any).frame);
      trial.riders.push({ ...rider, press: parent });
      rider.done = true;''')
# The session-keyed time limit starts one step later on copies. Stop both
# at the same sample, counting from the shared order as in the score.
patch('t - rider.standAt - orders.get(session)!.at >= AFTER_ORDER',
      't - rider.standAt - (rider.press?.from ?? orders.get(session)!.at) >= AFTER_ORDER - 1e-9')
patch('import { AttachedRider, EDGE_AHEAD_READ }', """import { WaterPictureController } from '../../../../src/physics/waterPicture';
import { HumanBalance } from '../../../../src/physics/humanBalance';
import { AttachedRider, EDGE_AHEAD_READ }""")
patch("  const scan=process.env.SCAN;", "  const scan=process.env.SCAN;\n"+(here/'continuity.ts').read_text())
patch('      ((press as Any).exposure??=[]).push(', '''      ((press as Any).support??=[]).push(supportAt(rd, press.side, session.board));
      ((press as Any).exposure??=[]).push(''')
patch('exposure:(rider.press as Any).exposure, fall:', 'exposure:(rider.press as Any).exposure, support:(rider.press as Any).support, fall:')
