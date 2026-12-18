# Run a second drive that reverses on reaching the measured face. The original
# drive still uses the archived tick. Keep the previous mode once the turn starts.
patch('    const trigger=scheduled ? index>=plan[rider.script.name] :',
      '''    const waitForFace=(rider as Rider).v.name.endsWith('/steep');
    const onFace=()=>{
      if (U.mode>=4) return true;
      if ((U.mode!==1 && U.mode!==3) || !(aoc>=0) || !(h*DEG>=45)) return false;
      const at=inspect(rider.session);
      return at.valid && at.zdeg>0 && at.slope>=35;
    };
    const trigger=waitForFace ? onFace() : scheduled ? index>=plan[rider.script.name] :''')
patch('    if (scan && rider.standAt!==undefined', '''    if (rider.v.name.endsWith('/steep') && rider.standAt!==undefined &&
        !rider.press && t-rider.standAt>=9) rider.done=true;
    if (scan && rider.standAt!==undefined''')
patch("  const shaped = PhysicalSurfWater.forSimulation(sim, undefined, 1);", '''
  const shaped = PhysicalSurfWater.forSimulation(sim, undefined, 1);
  if ((shaped as Any).options.flowW!=='pocket') throw Error('missing pocket flow');
''')
# On the independent wave, compare the ordinary release and steep search on
# both samplers. A drive waiting for 35 degrees retains its climb.
patch("(!scheduled || process.env.KEEP_DOWN==='on')", "(!waitForFace && (!scheduled || process.env.KEEP_DOWN==='on'))")
patch("  const view = (name:string) => name.startsWith('plain/') ? plain : shaped;", '''
  const original = PhysicalSurfWater.forSimulation(Object.create(sim,
    {config:{value:{...sim.config,flowW:undefined}}}), undefined, 1);
  const view = (name:string) => name.startsWith('plain/') ? plain : name.startsWith('original/') ? original : shaped;
''')
# Keep the release from the bottom turn separate from the later reversal.
# Timing trials can pin the release to a replay tick or defer the first crossing.
patch("  const ustates = new WeakMap<object, UState>();", """  const ustates = new WeakMap<object, UState>();
  const timings = JSON.parse(process.env.LINE_TIMING ?? '{}');
""")
patch("    const waitForFace=", """    const timing=timings[(rider as Rider).v.name] ?? {};
    const waitForFace=""")
patch("    else if (U.mode === 1 && soon >= P.th) U.mode = 3;", """
    else if (U.mode === 1 && (timing.release == null ? soon >= P.th : index >= timing.release)) {
      U.mode = 3;
      (U as Any).released = index;
    }""")
patch("      return at.valid && at.zdeg>0 && at.slope>=35;", """      if (!at.valid || !(at.zdeg>0) || !(at.slope>=35)) return false;
      (U as Any).crossed ??= index;
      return index === (U as Any).crossed + (timing.delay ?? 0);""")
patch("age:since,mode:U.mode,prevMode,order,theta:", """age:since,mode:U.mode,prevMode,order,released:(U as Any).released,crossed:(U as Any).crossed,theta:""")
# Keep the original three-column exposure for the archived comparisons.
# Long exits also need horizontal rider speed and the actual stick release.
patch("Math.hypot(g.x,g.z)*rd.mass*9.81)]);", """Math.hypot(g.x,g.z)*rd.mass*9.81),
        ...(AFTER_ORDER>3 ? [Math.hypot(g.x,g.z), press.stick ?? press.side] : [])]);""")
# The order step is common. Test a player's timed return to centre, counting
# that first step. No changes to the rider, filters or sea.
patch('      uStick = pressStick(rider.press, since, U.h * DEG, U.rate * DEG);', '''
      const holdFrames = (rider.press.press as Any).holdFrames;
      uStick = holdFrames == null ? pressStick(rider.press, since, U.h * DEG, U.rate * DEG)
        : (rider.press.stick = rider.press.trace.length < holdFrames ? rider.press.side : 0);''')
