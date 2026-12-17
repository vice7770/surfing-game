"""pressplace.py <copies of src/physics/waterPicture.ts, src/physics/predictiveBalance.ts>, after presshook.py: the picture can know where along the board his body is, for `press.ts`; the bench only, put the files back.
 The model has one number for it, `feetStation`: how far before the board's centre of mass (− behind) his push to the side works on it. The game reads it at the middle of his feet, -0.244 m, wherever his body is. With
 `WaterBalance.station` under 0 (m from the middle of his feet, + toward the nose; `press.ts` sets it) the designs are made twice, there and PLACE_BACK further back, and each tick reads between the two."""
import sys
w,m=sys.argv[1:3]; s=''
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
s=open(m).read()
r("feetForward: ((opts.feetScale ?? 1) * FEET_FORWARD_AT_7 * drag) / DRAG_AT_7, feetStation: -0.244,","feetForward: ((opts.feetScale ?? 1) * FEET_FORWARD_AT_7 * drag) / DRAG_AT_7, feetStation: PUSH_STATION.z,")
r("export function plantAt(","/** A press on trial (press.ts): where along the board, from its centre of mass, his push to the side works on it, m. */\nexport const PUSH_STATION = { z: -0.244 };\nexport function plantAt(")
r("  let d = designCache.get(key);","  const cacheKey = PUSH_STATION.z === -0.244 ? key : `${key}|station${PUSH_STATION.z}`;\n  let d = designCache.get(cacheKey);")
r("    designCache.set(key, d);","    designCache.set(cacheKey, d);")
open(m,'w').write(s)
s=open(w).read()
r("} from './predictiveBalance';","  PUSH_STATION,\n} from './predictiveBalance';")
r("interface Table { made: (Float64Array | undefined)[];","const PLACE_BACK = 0.3;\ninterface Table { back: number; made: (Float64Array | undefined)[];")
r("  /** A press on trial (press.ts): what the prices on the ten states are multiplied by on this tick. */\n","  /** A press on trial (press.ts): his middle's place along the board from the middle of his feet, m (+ toward the nose). */\n  station = 0;\n  /** A press on trial (press.ts): what the prices on the ten states are multiplied by on this tick. */\n")
r("  private table(): Table {\n    const key = WOBBLE.designDelay < 0 ? this.key : `${this.key}|${WOBBLE.designDelay}`;","  private table(back = 0): Table {\n    const key = (WOBBLE.designDelay < 0 ? this.key : `${this.key}|${WOBBLE.designDelay}`) + (back ? `|back${back}` : '');")
r("      t = { made: [], gains: [],","      t = { back, made: [], gains: [],")
r("      const d = scheduledDesign(speed, SCHEDULE_DEPTHS_DEEP[depth], SCHEDULE_RAILS[rail], this.weights);","      PUSH_STATION.z = -0.244 - t.back;\n      const d = scheduledDesign(speed, SCHEDULE_DEPTHS_DEEP[depth], SCHEDULE_RAILS[rail], this.weights);\n      PUSH_STATION.z = -0.244;")
r("    const t = this.table();\n    const one = gains ? oneGains : oneDesign;\n    out.fill(0);\n    let read = Number.NaN;\n    for (let n = 0; n < NEAR.length; n += 1) {\n      const v = Math.min(READ_TOP, speed + NEAR[n]);\n      if (v !== read) this.blend(t, v, depth, rail, one, gains);\n      read = v;\n      const w = NEAR_WEIGHT[n];\n      for (let i = 0; i < out.length; i += 1) out[i] += w * one[i];\n    }\n",
"    const one = gains ? oneGains : oneDesign;\n    out.fill(0);\n    const far = Math.max(0, Math.min(1.2, -this.station / PLACE_BACK));\n    for (const [back, share] of far > 0 ? [[0, 1 - far], [PLACE_BACK, far]] : [[0, 1]]) {\n      const t = this.table(back);\n      let read = Number.NaN;\n      for (let n = 0; n < NEAR.length; n += 1) {\n        const v = Math.min(READ_TOP, speed + NEAR[n]);\n        if (v !== read) this.blend(t, v, depth, rail, one, gains);\n        read = v;\n        const w = NEAR_WEIGHT[n] * share;\n        for (let i = 0; i < out.length; i += 1) out[i] += w * one[i];\n      }\n    }\n")
open(w,'w').write(s)
