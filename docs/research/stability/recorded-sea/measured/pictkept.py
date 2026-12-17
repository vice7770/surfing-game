"""pictkept.py <copies of src/physics/AttachedRider.ts and src/physics/waterPicture.ts>: the picture of the planned balance, to be read from outside (seen.ts); the bench only, put both files back after bundling.
 `WaterBalance.pictureAt(x, u, quick)` the ten states one tick after `x` with the commands `u`, by the tick's picture, its law and the face's push; and, unless `quick`, the rows of the four accelerations by the ten and the two commands."""
import sys
w=sys.argv[2]; s=open(w).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("  /** The senses now, at a speed through the water, m/s, the leg's depth, m, and the schedule's rail, rad: the estimate brought up to them. */\n","""  /** The bench's (seen.ts): the picture's answer to a state and two commands. Scratch is used, and read again on the next tick. */
  pictureAt(x: ArrayLike<number>, u: ArrayLike<number>, quick = false): { next: number[]; rows: number[][] } {
    this.read(this.speed, this.depth, this.rail);
    this.left(x, this.speed);
    const next = new Array<number>(N).fill(0), rows: number[][] = [];
    for (let i = 0; i < N; i += 1) { let v = design[GAMMA + i * 2] * u[0] + design[GAMMA + i * 2 + 1] * u[1]; for (let j = 0; j < N; j += 1) v += design[PHI + i * N + j] * x[j]; next[i] = v; }
    for (let q = 0; q < 4; q += 1) next[LAW_STATES[q]] += miss[q];
    if (!quick) {
      const by = new Float64Array(slope.length), off = new Float64Array(miss.length);
      waterSlope(law, x as Float64Array, this.speed, by, off);
      if (this.tilt !== 0) by[N] += facePushSlope(x[0], this.tilt);
      for (let q = 0; q < 4; q += 1) { const i = LAW_STATES[q]; rows.push([...Array(N).keys()].map((j) => design[PHI + i * N + j] + by[q * N + j]).concat([design[GAMMA + i * 2], design[GAMMA + i * 2 + 1]])); }
    }
    return { next, rows };
  }
  /** The senses now, at a speed through the water, m/s, the leg's depth, m, and the schedule's rail, rad: the estimate brought up to them. */
""")
open(w,'w').write(s)
