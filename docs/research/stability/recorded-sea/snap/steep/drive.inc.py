# Instrument only the bench's surf script. A plan maps a script to a placement tick.
patch('  const ustates = new WeakMap<object, UState>();','''
  const ustates = new WeakMap<object, UState>();
  const plan = process.env.PLAN ? JSON.parse(readFileSync(process.env.PLAN,'utf8')) : null;
  const scan=process.env.SCAN;
  let index=0;
  const inspect=(session:RideSession)=>{
    const p=session.board.centerOfMass, rd=session.rider as Any, g=rd.velocity;
    const w=physical.sampleAt(p.x,p.y,p.z,createWaterSample());
    const slope=Math.atan(Math.hypot(w.slopeX,w.slopeZ))*DEG;
    const zdeg=Math.atan(-w.slopeZ)*DEG;
    const v=Math.hypot(g.x,g.z);
    const other=physical===plain?shaped:plain;
    other.setSampleTime(0);
    const c=other.sampleAt(p.x,p.y,p.z,createWaterSample());
    return {x:p.x,z:p.z,slope,zdeg,valid:w.wet&&!w.outsideDomain&&(!replay||replay.inside(p.x,p.z)),
      other:Math.atan(Math.hypot(c.slopeX,c.slopeZ))*DEG,speed:v,q:rd.balanceReserve,lean:rd.bank.angle*DEG,
      ground:Math.atan2(g.x,g.z)*DEG,heading:headingOfBoard(session.board)*DEG};
  };
''')
patch('        replay.apply(i);','''        index=i;
        replay.apply(i);''')
old=next(l for l in src.splitlines() if 'if (P.cut && (CLIP_CUT' in l)
patch(old,'''    const scheduled=plan && Object.hasOwn(plan,rider.script.name);
    const trigger=scheduled ? index>=plan[rider.script.name] : scan==='seek' ? false : '''+old.split('P.cut && ')[1].rsplit(') {',1)[0]+''';
    if (P.cut && trigger) {''')
patch('    else if (U.mode === 3 && caught)', '''    else if (U.mode === 3 && caught && (!scheduled || process.env.KEEP_DOWN==='on') && scan!=='seek')''')
patch('    let uStick = rider.script.surf ? surfStick(rider, since, standing, frame) : undefined;', '''
    const prevMode = ustates.get(session)?.mode ?? 0;
    let uStick = rider.script.surf ? surfStick(rider, since, standing, frame) : undefined;
    if ((scan || plan) && !rider.press && rider.script.surf && standing && since>=0) {
      const U=ustates.get(session);
      if (U && prevMode<4) {
        const order=U.mode>=4;
        if(scan || order) {
          const info={kind:'site',wave:trial.index,script:rider.script.name,tick:index,time:sim.solver.time,
            age:since,mode:U.mode,prevMode,order,theta:U.h*DEG,aoc:frame.valid?frame.aheadOfCrest:null,
            ...inspect(session)};
          emitTo(rider.v,info);
        }
      }
    }''')
patch('    if (rider.standAt !== undefined && t - rider.standAt >= rider.v.hold) rider.done = true;', '''
    if (rider.standAt !== undefined && t - rider.standAt >= rider.v.hold) rider.done = true;
    if (scan && rider.standAt!==undefined && (t-rider.standAt>=9 || (ustates.get(rider.session)?.mode??0)>=4)) rider.done=true;
''')
patch('      for (const press of PRESSES!) {','''      if (plan) emitTo(rider.v,{kind:'fork',wave:trial.index,script:rider.script.name,tick:index,
        time:sim.solver.time,...inspect(rider.session)});
      for (const press of PRESSES!) {''')
patch('    const fins = finRow(session, physical)!.f as number[][];', '''    const fins = finRow(session, physical)!.f as number[][];
    if (plan) {
      const rd=session.rider as Any, f=rd.contact.force, g=rd.velocity;
      ((press as Any).exposure??=[]).push([Math.atan(Math.hypot(w.slopeX,w.slopeZ))*DEG,
        Math.atan(-w.slopeZ)*DEG, press.side*(f.x*g.z-f.z*g.x)/(Math.hypot(g.x,g.z)*rd.mass*9.81)]);
    }''')
patch('trace: rider.press.trace, fall: rider.press.fall','trace: rider.press.trace, exposure:(rider.press as Any).exposure, fall: rider.press.fall')
# Read back every cell of the start arm that lies inside the retained water.
patch('    const lensFrom = process.env.LENS_FROM ?', '''
    const surveyRows = process.env.AUDIT ? new Map(readFileSync(process.env.AUDIT,'utf8').trim().split('\\n').map(l=>JSON.parse(l)).filter(o=>o.grid.length).map(o=>[o.tick,o])) : null;
    const lensFrom = process.env.LENS_FROM ?''')
patch('        const b = performance.now();\n        frameMs += b - a;', '''
        if (surveyRows?.has(i)) {
          const g=surveyRows.get(i) as Any;
          if (g.time!==sim.solver.time) throw Error('survey clock');
          let hits=0,changed=0,largest=0,highest=0,miss=0;
          for (const [id,d,...pair] of g.grid) {
            const f=g.fronts.find((a:any)=>a[0]===id);
            if(f[1]!==1) continue;
            const x=f[3]+d*f[2];
            for (let h=0;h<2;h++) {
              const [crest,top,edge,samples]=pair[h], water=survey[h];
              water.setSampleTime(0);
              for(let j=0;j<samples.length;j++) {
                const z=crest+j/4;
                if(!samples[j] || edge || !replay.inside(x,z)) { miss++;continue; }
                const p=water.sampleAt(x,water.surfaceAt(x,z)-0.05,z,site);
                const slope=Math.atan(Math.hypot(p.slopeX,p.slopeZ))*180/Math.PI;
                const sd=Math.atan(-p.slopeZ)*180/Math.PI;
                largest=Math.max(largest,Math.abs(slope-samples[j][0]),Math.abs(sd-samples[j][1]));
                if(h && sd>0) highest=Math.max(highest,slope);
                if(h && sd>0 && slope>=35) changed++;
                hits++;
              }
            }
          }
          emitTo(variants[0],{kind:'audit',index:i,hits,changed,largest,highest,miss});
        }
        const b = performance.now();
        frameMs += b - a;''')
patch('        if (trial.riders.every((rider) => rider.done)) break;', '        if (!surveyRows && trial.riders.every((rider) => rider.done)) break;')
# Optional paddle-in further in, still from rest and with the organic cue and stand.
patch('  const placeScouts = (index: number): Trial => {','''  const delay=Number(process.env.PLACE_TICK||0);
  const placeScouts = (index: number): Trial => {''')
# The replay call precedes the declaration of delay if added after rideRecorded, so keep it beside placeScouts.
patch('      const session = new RideSession(g[0].opts as ConstructorParameters<typeof RideSession>[0]);\n      session.place({ x: startX, z: startZ,', '''      const session = new RideSession(g[0].opts as ConstructorParameters<typeof RideSession>[0]);
      session.place({ x: startX+Number(process.env.EXTRA_X||0), z: startZ+Number(process.env.EXTRA_Z||0),''')
patch('          trial = FORK ? placeScouts(w) : place(w);','''          if (i<delay) continue;
          trial = FORK ? placeScouts(w) : place(w);''')
patch('          if (trial.placed !== head.placed) throw','          if (trial.placed !== head.frames[delay].t) throw')
