# Keep the exact support rows of the live comparison. Read the centre
# fin's forward and outward velocities after each standing step. The three
# signed lateral terms are translation, rotation, local flow correction.
patch('Number(h.frozen), pitch * DEG];', '''Number(h.frozen), pitch * DEG,
    c.speedAcross, c.omega, side * rd.twistBody.active, side * rd.ankleTorque];''')
patch('      ((press as Any).support??=[]).push(', '''      const k = fins[2];
      ((press as Any).tail??=[]).push([k[3], -press.side*k[4], -press.side*k[5], -press.side*k[6]]);
      ((press as Any).support??=[]).push(''')
patch('support:(rider.press as Any).support, fall:',
      'support:(rider.press as Any).support, tail:(rider.press as Any).tail, fall:')
patch('        replay.apply(i);', '''        replay.apply(i);
        if (i%120 === 0) console.log('replay', i, head.frames.length, (Date.now()-wall)/1000);''')
# Capture the actual command upstream of the limits. The probe is observational.
patch('import { HumanBalance }', """import { SnapCoil } from '../../../../src/physics/snapCoil';
import { HumanBalance }""")
patch('  const scan=process.env.SCAN;', '''  const scan=process.env.SCAN;
  const coilTick = SnapCoil.prototype.tick;
  SnapCoil.prototype.tick = function (...args) {
    const command = coilTick.apply(this, args);
    (this as Any).request = command ?? 0;
    (this as Any).yaw = args[5];
    return command;
  };''')
patch('      const k = fins[2];', '''      const k = fins[2];
      if (rd.snapCoil) ((press as Any).coil??=[]).push([rd.snapCoil.request, rd.waterUp.y, rd.twistBody.angle, rd.snapCoil.yaw]);''')
patch('tail:(rider.press as Any).tail, fall:', 'tail:(rider.press as Any).tail, coil:(rider.press as Any).coil, fall:')
