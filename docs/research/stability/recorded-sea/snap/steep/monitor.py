"""Consume closed windows, with optional (separate) retirement after review."""
import json,sys,time
from wave import b, label, discovery
def wait_for(seed):
    while True:
        folder=b/'sea'/f'allon16_s{seed}'
        found=False
        for p in sorted(folder.glob('w*.json'),key=lambda p:int(p.stem[1:])):
            wave=int(p.stem[1:])
            flag=b/'logs'/label(seed,wave,'complete')
            if flag.exists() or not p.with_suffix('.bin').exists():continue
            try: json.loads(p.read_bytes())
            except ValueError: continue
            print('Reading',seed,wave,flush=True)
            discovery(seed,wave)
            flag.touch()
            found=True
        live=b/'runs/live/plain/V'/f'big_s{seed}.jsonl'
        if not found and live.exists() and b'{"kind":"done"' in live.read_bytes()[-256:]:
            if all((b/'logs'/f'complete-{seed}-{int(p.stem[1:])}').exists() for p in folder.glob('w*.json')): return
        time.sleep(3)
if __name__=='__main__':wait_for(int(sys.argv[1]))
