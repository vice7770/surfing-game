"""placeturn.py <copies of src/physics/AttachedRider.ts and src/physics/waterPicture.ts>: the picture told what a weight further back does to the board's turn (README.md, section 33); the bench only, put both files back after bundling.
 `WaterBalance.far` how far the middle of the body is behind the middle of the feet, m, as the picture is told it; 0: as it is. The picture's rows of the four accelerations get PLACE_TALL (standing tall) to PLACE_DEEP (0.3 m down)
 times that: what the ride's own one-tick answer changes by, a metre further back (seen.ts; 1/s2 and 1/s a metre, by the ten states and the two commands)."""
import sys
w=sys.argv[2]; s=open(w).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
#            roll  rollr lean leanr yawr slide twist trunk lagA lagT  uA  uT
DEEP=[[    0,   40,  240,   12,  -33,   0,   54,  13.5,   0,   0,   0,  0],
      [    0,   50,    0,    0,  -50,   0,   42,  11,     0,   0,   0,  0],
      [ -420,    0,  430,   19,    0,   0,    0,   0,  -110,   0, -34,  0],
      [   14,    0,  -22,   -2,    2,   0,    0,   0,    10,   0,   3,  0]]
TALL=[[    0,   17,  120,    8,  -24,   0,   19,   4,     0,   0,   0,  0],
      [    0,   23,    0,    0,  -27,   0,   15,   3.3,   0,   0,   0,  0],
      [ -325,    0,  330,   14,    0,   0,    0,   0,   -85,   0, -23,  0],
      [    8,    0,  -16,   -1,    2,   0,    0,   0,     6,   0,   2,  0]]
r("const tables = new Map<string, Table>();\n","const tables = new Map<string, Table>();\nconst PLACE_DEEP = "+str(DEEP)+";\nconst PLACE_TALL = "+str(TALL)+";\n")
r("    this.smoothed(speed, depth, rail, design);\n    this.speed = speed;","""    this.smoothed(speed, depth, rail, design);
    if (this.far > 0) {
      const deep = Math.max(0, Math.min(1, depth / 0.3));
      for (let q = 0; q < 4; q += 1) for (let j = 0; j < N + 2; j += 1) {
        const by = CONTROL_STEP * this.far * (PLACE_TALL[q][j] + deep * (PLACE_DEEP[q][j] - PLACE_TALL[q][j]));
        if (!this.farOnly || q === 2) design[j < N ? PHI + LAW_STATES[q] * N + j : GAMMA + LAW_STATES[q] * 2 + j - N] += by;
      }
    }
    this.speed = speed;""")
r("  readonly sent = new Float64Array(2);\n","  readonly sent = new Float64Array(2);\n  /** The bench's (placeturn.py): how far the weight is behind the middle of the feet, m, as the picture is told it; and whether only the turn's row is. */\n  far = 0;\n  farOnly = false;\n")
open(w,'w').write(s)
