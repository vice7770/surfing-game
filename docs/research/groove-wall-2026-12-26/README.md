# The groove behind the board, seen from low in front

26 December 2026. `?grooveWall=broken`, off by default, only with `?boardGroove=on` at the Canyon. Drawing only: `src/scene/water/grooveWall.ts`.
Design of the groove: `../board-splash-2026-12-23/DESIGN.md`.

## The fault
The surf film's camera stands 16 m in front of the surfer and 1 to 2 m over the water. From there the groove was a thick, smooth, dark rope, 8 to 10 m long.

## The cause
Each part was switched off alone, in the same second of the same ride. No single one takes the rope away.

- **What is seen** is the wall behind the near edge. Only without the groove's height does the band go, and with it the groove.
- **Why it is dark:** first the wall's own slope in the light. It is turned toward the camera, so it mirrors little sky. The shade (`shade`, `side`) comes on top.
- **Why it is smooth:** `calm` and `fresh` take the ripples down to a tenth. With the ripples back and the slope left, they are a row of ticks.
- **Why it is a rope:** two exact edges, and the same thickness all along. The groove widens by 0.9 m/s on each side as it ages, and that makes up for its getting shallower.
- **Not the cause:** the lip, the edge's light and the foam. The foam only looked like paint on a pipe. With all the rest off together the rope is all but gone.

## The change
For a low camera, by the age of the cut: the light sees 0.15 of the wall's slope, no shade, all ripples (whole at 0.12 s); the edges wander by up to 0.2 m; 0.3 of the depth is left after 0.3 s.
The wave of the edges hangs on the moment a place was cut, so it goes along with the water.

Whole while the camera stands up to 9 degrees over the groove, none from 14: the film's camera 4, the side view 7, the front view 18, behind 33. One number a camera, worked out beside the triangles' choice. The groove's law, the foam engine's own copy of it and the ride are untouched.

**Cost:** no texture sample, draw call or triangle more. In the pixels and points of the groove, three sines and two smooth steps for each piece looked at, up to five times a pixel. Not timed.

## Checked
- Off: the film's three stills are the same as those of the version before, to the last point.
- On, front view and behind, hard turns on Medium and Big: at most 11 grey levels apart, nothing to be seen.
- On, front view while the surfer climbs high (Big, 11.5 s): the camera is low then and part of the change shows. A pale stick on the far wall is broken up.
- In motion, the film's camera, half a second in calm water and eight pictures in a row between patches of foam (Big): no flicker, crawl or jump by eye.

## Tried and dropped
- By age alone, for every camera: it wiped the groove out of the front view too.
- Slope and shade at a third, from 0.35 s: the rope only grew paler.
- The whole depth kept: the wall stayed as thick as before, with ticks.

## Left
- The first metre behind the tail is still a short clear, teal piece where no foam lies.
- **Not from this change:** no groove is drawn where a strip of the steep wall lies (`steepApart`, `steepGlsl.ts`), some 40 by 33 m, and its edge moves in steps of 2 m.
  So the whole groove comes or goes from one picture to the next: on Big between steps 1892 and 1893 of the film's ride, on Medium between 1004 and 1005 of `m2w8c.surf0.2-60-3-r2`.
