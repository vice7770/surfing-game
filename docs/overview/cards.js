// What the overview page shows. The coordinator changes only this file; the page counts the agents itself.
// state: now (being worked on), you (waits for you), next (not started), done (finished). agents: how many work on it at this moment.
// need: only with state you, the one thing asked of you.
// crew: optional, one { does, model, effort } an agent. When there, its length is the count in place of agents.
window.LINEUP = {
  updated: '2026-12-23T21:16:05+01:00',
  coordinator: { model: 'Opus 5.6', effort: 'max',
    text: 'One more Claude coordinates: it hands out the work and checks what comes back.' },
  cards: [
    { id: 'steep-turn', area: 'Movement', state: 'now', agents: 1, title: 'Straight up the wave, then a sharp turn at the top',
      what: 'The trick in your video at 16.90 s: the board stands straight up at the top of a steep wave, then the surfer turns quickly.',
      now: 'With the test repaired, the surfer stood the board up to 73\u00b0 on the steep test wave, as steep as in your second video, and then fell. Your videos show what a real surfer needs: about 60\u00b0, and a turn 2 to 4 m ahead of the white water. With a test surfer who cannot fall the search has found 277 ways to do that turn on the reef\u2019s steep wave. On paper our own surfer\u2019s body is only 3 to 6 cm of reach short, just after the top. That is the moment when the surfers in your videos throw an arm up or fold over the board.',
      next: 'Our own surfer on the best of those climbs, until one ride also comes down the front and stays up. You get pictures of that ride.',
      crew: [
        { does: 'Looks for the best climb our surfer\u2019s body allows', model: 'Opus 5.6', effort: 'max' },
      ] },

    { id: 'canyon-wave', area: 'Waves', state: 'now', agents: 2, title: 'Canyon: straight waves, a very steep part, then a tube',
      what: 'Waves straight and parallel to the beach. Then a bigger reef with a part so steep that the board can stand up on it. After that the tube. Steepness and foam like in your video.',
      now: 'The count on Big waves is good: 13 surfers got up with the straight waves, against 11 today. Small waves are being counted now, then the straight waves go into your game. The very steep part reaches 76 to 79\u00b0 beside the white water on Big. It now reaches 5 to 6 m ahead of the white water in the builder\u2019s test, because the turn in your videos needs that room. It still needs too much computing time.',
      next: 'The straight waves in your game. Then a film of the steep part. After that the foam on it, and the tube.',
      crew: [
        { does: 'Builds the straight waves and the reef', model: 'Opus 5.6', effort: 'xhigh' },
        { does: 'Builds the very steep part', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'new-clip', area: 'Movement', state: 'done', agents: 0, title: 'Your two new videos: how much of them can we rebuild?',
      what: 'The videos you sent at 20:33 and 20:46, mapped to the game\u2019s moves, the foam engine, the board\u2019s splash and groove, and the surfer\u2019s own movement. The table and six pictures are in the chat.',
      result: 'Most of the look and most of the surfer\u2019s shapes can be copied. The turn at the top is still open: our surfer gets the board up on a very steep test wave, then falls.' },

    { id: 'human-movement', area: 'Movement', state: 'now', agents: 1, title: 'A surfer who moves like the ones in your videos',
      what: 'The same movements as the surfers in your clips: hands, arms, hips, chest and legs. In place of stiff poses.',
      now: 'In your game: paddling, getting up, riding, turning, pumping, the cutback and the Snap, with a row in Settings > Gameplay (\u201cMove like a real surfer\u201d). In work: the turn at the top. Your videos show two ways to do it: folded over the board with the rear arm up, or laid out behind it with the front arm up. Both are being drawn.',
      next: 'Pictures of that turn beside the poses of your videos. The ride itself does not change.',
      crew: [
        { does: 'Draws the low turn into the turn at the top', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'paddling', area: 'Movement', state: 'now', agents: 1, title: 'Paddling and lying down',
      what: 'Real paddling with more animation. And a lying surfer with the same living body as when riding, so everything flows more smoothly.',
      now: 'The new paddling and getting up are in your game since your yes, with the row \u201cMove like a real surfer\u201d in Settings > Gameplay. The living body is still being built, getting up first: in the builder\u2019s test it stands up on 53 of 53 waves, today\u2019s surfer on 44. On waves it nearly misses it falls earlier than today\u2019s surfer. The cause is found: it gets up more gently, so the nose is not pushed down and the board stays slow. Now the chest goes further over the hands while they push.',
      next: 'The living body\u2019s getting up in a strip of pictures, today beside new. Then lying down again at the end of a ride, as in your newest video.',
      crew: [
        { does: 'Builds the living body, getting up first', model: 'Opus 5.6', effort: 'xhigh' },
      ] },

    { id: 'water-look', area: 'Waves', state: 'now', agents: 1, title: 'Can our water look like the big-wave videos?',
      what: 'A trial with our own calculated water: a dark foot and a glowing top of the wave, a low warm sun, finer glitter, spray, and a low camera close behind.',
      now: 'Both faults are cured: the rays in the sunlight, and the pale green corner beside the white water. A cheaper version draws the same wave, and it is timed tonight. The new light may cost 2 ms a picture. At the last test it was 2.5, and 9 on a screen like yours.',
      next: 'The film of six seconds, today beside new, with what it costs in speed. It goes into your game only when you say so.',
      crew: [
        { does: 'Builds the new light', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'board-splash', area: 'Waves', state: 'now', agents: 1, title: 'A splash that follows the speed, and a board that digs into the water',
      what: 'The board cuts a groove into the water, and the water closes again behind it. The splash grows with how hard the board turns, and with the speed.',
      now: 'The first pictures are there. In a hard turn the dark hollow behind the board looks right, like in your first video. When the board goes straight it is still too weak, and an old white line lies in the middle of it. In your video the white is along the outer edge. Both are written and will be tried next.',
      next: 'You get the pictures, today beside new. The splash itself follows when the new foam is cheap enough, because it is made of the same single pieces.',
      crew: [
        { does: 'Builds the groove behind the board', model: 'Opus 5.6', effort: 'high' },
      ] },
    { id: 'foam-shapes', area: 'Foam', state: 'now', agents: 2, title: 'Canyon foam made of single particles',
      what: 'No foam body. Every white piece is its own particle, and the engine works out how many there are, where they start and how they move. So it fits any wave.',
      now: 'The loose white scraps over the falling edge are gone: a landing now throws clouds of fine drops, like in your videos. The speed test runs at this moment. At the last one the foam cost 3.8 ms more a picture, and it may cost 2.',
      next: 'The heaps that stand up like towers become one closed white wall, as in your first video. Then finer pieces close to the camera, and your word on putting it in your game. After that the splash from the board.',
      crew: [
        { does: 'Makes the pieces roll, pile up and fly', model: 'Opus 5.6', effort: 'xhigh' },
        { does: 'Draws the pieces, and makes them cheaper', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'slower-legs', area: 'Movement', state: 'now', agents: 1, title: 'Slower legs in turns',
      what: 'The legs move at half pace while the stick is out, so changing stance in a turn tips the surfer less.',
      now: 'The gentler version goes on. With the slow-board help switched on, as in your game, 97 of 300 turns end in a fall within 5 seconds, against 108 today. One way of using the buttons gets a little worse: 2 more of 30 fall.',
      next: 'A film of three rides, today beside new, then your word.',
      result: 'Falls within 5 seconds: 251 of 630 turns, against 280 today. On the new sea 133 of 252, against 158. The board turns and rides as fast as before.',
      crew: [
        { does: 'Tests the gentler legs', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'tube-foam', area: 'Foam', state: 'next', agents: 0, title: 'Foam on the Wave Pool tube',
      what: 'The same particles on the Peeling tube. How much foam the falling lip makes is already worked out. Then comes the video.',
      now: 'when the Canyon\u2019s foam is done.' },
    { id: 'codex-build', area: 'Waves', state: 'next', agents: 0, title: 'New waves and colours from Codex',
      what: 'They need the stability report before they can go into your game.',
      now: 'when the Mac has room.' },
    { id: 'old-tubes', area: 'Waves', state: 'done', agents: 0, title: 'Old tubes are out',
      what: 'The Wave Pool keeps its Peeling tube. Every other tube is off, in your game and now in the main version too. All 4,118 tests of the main version passed.' },
    { id: 'slow-boards', area: 'Movement', state: 'done', agents: 0, title: 'Slow boards are in your game',
      what: 'On a slow board the surfer stands square in place of tipping over. Turn it on or off in Settings, Gameplay: \u201cStand square on a slow board\u201d.',
      result: 'After 5 seconds 60 of 100 surfers are still riding, against 46 without it. After 10 seconds 29, against 20.' },
    { id: 'blender', area: 'Foam', state: 'done', agents: 0, title: 'Blender and its MCP',
      what: 'Blender 5.2.6 and Blender\u2019s own MCP are on this Mac and tested. New Claude sessions can use it.' },
    { id: 'new-snap', area: 'Movement', state: 'done', agents: 0, title: 'The new Snap',
      what: 'Filmed: a 91° turn, still up 5 seconds later. It is rare, because only 10 of 420 climbs reach the steep part.' },
    { id: 'low-landing', area: 'Movement', state: 'done', agents: 0, title: 'Low landing',
      what: 'It helps when L2 is already held while standing up. It missed three of its own limits by a little, so it stays off.' },
  ],
};
