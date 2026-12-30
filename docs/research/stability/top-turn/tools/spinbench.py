# spinbench.py bundled-bench.mjs out.mjs: the board's roll account read about the deck's upright instead of its long axis (for `LEDGER=1`, rows.ts): one line of the bundle, nothing of the game's own files
import re,sys
s=open(sys.argv[1]).read(); s,n=re.subn(r"return tx \* this\.rotation\[2\] \+ ty \* this\.rotation\[5\] \+ tz \* this\.rotation\[8\];","return tx * this.rotation[1] + ty * this.rotation[4] + tz * this.rotation[7];",s)
assert n==1,n; open(sys.argv[2],'w').write("process.env.LEDGER='1';\n"+s); print('axis set')
