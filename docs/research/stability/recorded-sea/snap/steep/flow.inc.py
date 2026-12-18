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
