# snapbench.py bench.mjs: lets a built bench take Snap's weight on the tail and the quick way over under Snap from the surfer it rides (`settings.ts`: press, roll); without them the rides stay the same to the last digit. Never in the game's code
import sys
p=sys.argv[1]; s=open(p).read()
for a,b in (('weighted * (-.7 * (this.feet.front - this.feet.rear)','weighted * (-(this.snapPress ?? .7) * (this.feet.front - this.feet.rear)'),('if (this.phase !== "standing" || !this.freeBody || this.snap > 0) {\n\t\t\tthis.stickSide = 0;','if (this.phase !== "standing" || !this.freeBody || this.snap > 0 && !this.rollsUnderSnap) {\n\t\t\tthis.stickSide = 0;')):
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
open(p,'w').write(s)
