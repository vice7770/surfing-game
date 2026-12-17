// In organicMode. One solver and lens sequence. Two physical samplers at each point.
const survey = [PhysicalSurfWater.forSimulation(Object.create(sim,{pocket:{value:undefined}}),undefined,1),
                PhysicalSurfWater.forSimulation(sim,undefined,1)];
const site = createWaterSample();
function mapStep(wave:number, tick:number, time:number) {
  const fronts = [], grid = [];
  for (const a of (sim.pocket as Any).runs) {
    if (a.absorbed) continue;
    const lanes = [...a.lanes.values()].filter(l=>Number.isFinite(l.crestZ));
    fronts.push([a.id,a.group,a.way,a.lead,a.front,a.z,a.strength,[...a.fragments],
      lanes.filter(l=>l.x%2===0).map(l=>[l.x,l.crestZ,l.k])]);
    if (tick%30) continue;
    for(let i=-22;i<=18;i++) {
      const x=a.lead+i*a.way;
      let seed=a.z, gap=Infinity;
      for(const l of lanes) if(Math.abs(l.x-x)<gap) {gap=Math.abs(l.x-x);seed=l.crestZ;}
      if(gap>1 && gap<Infinity) seed+=Math.sign(x-lanes.reduce((b,l)=>Math.abs(l.x-x)<Math.abs(b.x-x)?l:b).x)*a.way*0.3*gap;
      const row:any[]=[a.id,i];
      for (const water of survey) {
        water.setSampleTime(0);
        let top=-Infinity, crest=seed;
        for(let j=-20;j<=20;j++) {
          const z=seed+j*0.25, y=water.surfaceAt(x,z);
          if(y>top){top=y;crest=z;}
        }
        const sl=[];
        for(let j=0;j<=32;j++) {
          const z=crest+j/4;
          const p=water.sampleAt(x,water.surfaceAt(x,z)-0.05,z,site);
          sl.push(!p.wet||p.outsideDomain?null:[Math.atan(Math.hypot(p.slopeX,p.slopeZ))*180/Math.PI,Math.atan(-p.slopeZ)*180/Math.PI]);
        }
        row.push([crest,top,Math.abs(crest-seed)>4.99,sl]);
      }
      grid.push(row);
    }
  }
  appendFileSync(OUT_DIR+'/map-'+SEED+'-'+wave+'.jsonl',JSON.stringify({tick,time,fronts,grid})+'\n');
}
