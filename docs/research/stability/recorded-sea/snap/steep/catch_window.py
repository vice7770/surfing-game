"""Sensitivity of the R45 catch to ordinary trim, timing and bounded motor inputs."""
import math
import sys

from catch90 import BUTTONS, block, here, pilot, pulse, save


def front(b, k, length, value=1, ramp=0):
    trim = block(k,length,value) if not ramp else [
        [(k-.75)/60,0],[(k+ramp-1)/60,value],[(k+length-ramp)/60,value],[(k+length-.25)/60,0],[6,0]]
    return dict(pulse(b,15,k),id=f'front{b}-{k}-{length}-{value}-0-{ramp}',trim=trim)


def ankle(k, degrees, transfer):
    arm = dict(pulse(37,15,k),id=f'a37-{k}x{degrees}d0n18t{int(transfer)}',
               an=block(k,18,degrees*math.pi/180))
    if transfer:
        arm['trim'] = block(k,30,1)
    return arm


def late(t, v, motor):
    arm = dict(pulse(37,15),id=f'k80-{t}x{v}n{12 if motor=="ankle" else 10}m{motor}',trim=block(80,30,1))
    if motor=='ankle':
        arm['an'] = block(t,12,v*math.pi/180)
    else:
        arm['tw'] = block(t,10,v)
    return arm


def screens():
    yield 'timing', [front(b,k,30) for b in (25,37) for k in (68,72,76,78,80,82,84,86,88,92,96)]
    yield 'tune', [front(37,80,n,v,r) for n in (18,24,30,36,42,54) for v,r in ((.6,0),(.85,0),(1,0),(1,5))]
    yield 'centre', [dict(pulse(b,15,k),id=f'c{b}-{k}') for b in (25,37)
                     for k in (76,77,78,79,81,82,83,84,85,86,87,88,89)]
    yield 'foot', [ankle(k,v,False) for k in (76,78,80,82,84,86) for v in (-1,-2,-3,-4,-5)]
    yield 'transfer', [ankle(k,v,True) for k in (76,78,80,82,84,86) for v in (-1,-2,-3,-4)]
    yield 'last', [late(t,v,'ankle') for t in (88,92,96,100,104,108) for v in (-4,-2,2,4)]
    yield 'turn', [late(t,v,'torque') for t in (88,92,96,100,104,108) for v in (-30,-15,15,30)]
    yield 'press', [dict(pulse(37,15,k),id=f'k{k}-{t}d{v}',trim=block(t,30,1),an=block(t,18,v*math.pi/180))
                    for k in (76,78,79,80,81,82,84) for t in (76,80) for v in (-1,-2)]

    def twist(k, v, d, start):
        return dict(pulse(37,15,k),id=f'k{k}v{v}d{d}b{start}',trim=block(start,30,1), tw=block(start+d,10,v))

    yield 'torque', [twist(k,v,d,k) for k in (76,78,79,80,81,82,84,86) for v,d in [(-30,8),(-15,12),(-15,16)]]
    yield 'force', [twist(k,v,d,t) for k in (76,78,80,82,84,86,88) for t,v,d in [(79,-30,8),(80,-15,12),(80,-30,8),(81,-15,12)]]

    def weight(b, hold, k, n, v=0, tap=False):
        trim=block(k,n,1)
        if v:
            trim=trim[:3]+[[(k+n-.25)/60,v],[(k+n+22-.75)/60,v],[(k+n+22-.25)/60,0],[6,0]]
        label = f's{b}h{hold}k{k}n{n}v{v}' if tap else f's{b}k{k}n{n}d8v-30b{v}'
        return dict(pulse(b,hold,k),id=label,trim=trim,tw=block(k+8,10,-30))

    yield 'duration', [weight(b,15,k,n) for b,k in [(25,80),(25,86),(37,78),(37,80),(37,81),(37,82),(37,84)]
                       for n in (12,18,24,36)]
    yield 'brake', [weight(b,15,k,n,v) for b,k in [(25,86),(37,78),(37,80),(37,81),(37,82),(37,84)] for n in (18,26) for v in (-.5,-1)]
    yield 'return', [weight(b,h,k,n,v,True) for b,h,k in [(25,15,80),(31,15,80),(34,12,80),(37,12,80),(37,15,79),(37,15,80),(37,15,81)]
                     for n,v in [(18,-.5),(26,-.5),(18,-1),(24,0)]]
    yield 'ahead', [weight(37,15,k,n,v,True) for k in (76,78,79,80,81,82,84) for n,v in [(24,-.5),(30,-.5),(32,-.5),(28,-1)]]

    yield 'glide', [weight(37,15,k,n,0,True) for k in (77,78,79,80,81) for n in (26,28,32,34,36)]
    yield 'cover', [weight(b,h,k,n,0,True) for b,h,k in [(25,15,76),(25,15,80),(25,15,81),(31,12,80),
                       (37,12,80),(37,12,79),(37,12,81),(40,12,80)] for n in (32,34,36)]


if __name__ == '__main__':
    rows = []
    for name, actions in screens():
        fields = pilot(name, BUTTONS+actions, '--reuse' in sys.argv)
        rows.extend(dict(screen=name,**m) for m in fields[3:])
    save(here/'catch-window.csv',rows)
