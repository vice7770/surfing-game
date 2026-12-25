# The camera at a fall: `?fallView=steady`

Off by default, a camera only: `src/game/steadyFollow.ts`, used by `PhysicalMode.followMotion`. The ride and the physics do not know it.

## What was wrong

The ride camera follows the board, and after a fall the surfer's hips, about a metre away. The change from one point to the other was
taken for a speed: a metre in a sixtieth of a second, 60 m/s. The front view looks ahead by a third of the speed, so for one picture
it looked 20 m past the surfer. The same happens again when the surfer starts to climb back on. It happened at each of the 103 falls
of the count and at each way back. The Wave Pool alone had a guard.

Three things jump, one under the other. Taking away only the false speed (`nospeed` below) leaves two of them:

1. the false speed of the change itself;
2. the body's own speed, which is not the board's: water takes metres a second from a body at once, and the look with it;
3. the blow on the board one or two pictures **before** the fall (nose dive: 4 to 5 m/s in one picture).

## The cure

- The difference in place between the old and the new point is eased away over about a second, without a jump in place or speed.
- The look ahead runs on from what it was. In the water it follows the body's speed smoothly (critically damped, 3 a second).
- A leap of the board's speed of more than 0.8 m/s between two pictures is a blow: point and look ahead are eased over it too. Riding
  gives 0.45 at the most in the rides below.
- A new place (R, a lesson's start) after a fall is cut to, without a speed.
- On the board, with nothing left to ease, the point goes through to the bit. The Wave Pool keeps its own guard, to the bit.

## Measured

How far the horizon in the picture's middle moves from one picture to the next, in pixels at 1600 by 900: up or down / in any
direction, the largest. "Riding" is the same ride before the fall: paddling, getting up and riding. "Today" and "cure" run from 0.2 s
before the fall to 1 s after the surfer lies on the board again. Canyon, the ride camera (front view), four falls.

| Ride | Pictures | Riding | Today | Cure |
| --- | --- | --- | --- | --- |
| Nose dive (Medium) | 60 a second | 1.0 / 5.6 | 73.1 / 292.2 | 0.8 / 1.7 |
| | 30 a second | 2.0 / 3.8 | 31.5 / 107.7 | 1.8 / 6.3 |
| | one 50 ms late | 3.0 / 6.1 | 20.0 / 89.4 | 0.8 / 1.7 |
| White water (Big) | 60 a second | 1.4 / 7.3 | 180.5 / 196.8 | 1.1 / 5.6 |
| | 30 a second | 1.9 / 4.0 | 60.7 / 64.4 | 2.1 / 7.6 |
| | one 50 ms late | 3.2 / 6.4 | 39.2 / 47.9 | 1.1 / 5.6 |
| In a turn | 60 a second | 1.3 / 6.6 | 152.6 / 342.3 | 0.6 / 2.2 |
| | 30 a second | 1.7 / 3.9 | 56.5 / 116.9 | 1.2 / 3.1 |
| | one 50 ms late | 2.8 / 7.7 | 40.6 / 73.8 | 0.7 / 1.7 |
| Turn after turn, 90 s (Big) | 60 a second | 1.5 / 6.5 | 88.6 / 422.0 | 1.2 / 3.9 |
| | 30 a second | 1.9 / 9.1 | 59.1 / 244.2 | 1.8 / 4.3 |
| | one 50 ms late | 3.3 / 14.1 | 45.7 / 175.6 | 1.4 / 3.9 |

Two cells are over their own ride's figure, both at 30 a second, and neither is the cure's: the nose dive's 6.3 comes 0.07 s before the
fall, where the camera is still today's to the bit, and the white water's 2.1 / 7.6 is the lying surfer turning with the board, where
today's camera gives 1.8 / 7.7. Both are inside the 9.1 of the long ride's turns.

- **One cause taken away.** With only the false speed removed (`nospeed`), 60 a second: nose dive 15.2 / 140.9, white water 5.9 / 14.3,
  turn 4.0 / 10.0. So it is the largest cause, and not the only one.
- **The ride and the physics.** A digest of every step, up to the fall and of the whole ride, is the same with today's camera and with the
  cure at the wheel, in the three film falls. The camera itself is the same to the bit up to the fall; in the nose dive up to the blow,
  0.05 s before it. It is today's again 1.5 s after the surfer lies on the board.
- **R, two seconds after a fall.** Today two pictures jump, 596 and 559 pixels. With the cure one does, 448: the start is another place,
  and the camera cuts to it. R while riding, without a fall, is as today.
- **The menu.** A change of the picture's size only changes the picture's shape, not the followed point; a new session starts the cure
  afresh. The walk on the beach has a camera of its own. Read in the code, not ridden.
- **The Wave Pool.** Its guard works as before, the camera the same to the bit with the switch on (`PhysicalMode.test.ts`).
