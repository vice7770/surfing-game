// What the overview page shows. The coordinator changes only this file; the page counts the agents itself.
// state: now (being worked on), you (waits for you), next (not started), done (finished). agents: how many work on it at this moment.
// need: only with state you, the one thing asked of you.
// crew: optional, one { does, model, effort } an agent. When there, its length is the count in place of agents.
window.LINEUP = {
  updated: '2026-12-23T20:40:21+01:00',
  coordinator: { model: 'Opus 5.6', effort: 'max',
    text: 'One more Claude coordinates: it hands out the work and checks what comes back.' },
  cards: [
    { id: 'steep-turn', area: 'Movement', state: 'now', agents: 1, title: 'Straight up the wave, then a sharp turn at the top',
      what: 'The trick in your video at 16.90 s: the board stands straight up at the top of a steep wave, then the surfer turns quickly.',
      now: 'First success: with the test repaired, the surfer stood the board up to 74\u00b0 on the steep wall under their own power. Then they went out over the top instead of turning back down. It is one ride, on our test wave, by a surfer who sees the wall 0.7 s ahead. In your game the surfer does not see it at all.',
      next: 'The same climb again, closer to the wall and with less warning, until one ride also comes down the front and stays up. You get pictures of that ride.',
      crew: [
        { does: 'Looks for the best climb our surfer\u2019s body allows', model: 'Opus 5.6', effort: 'max' },
      ] },

    { id: 'canyon-wave', area: 'Waves', state: 'now', agents: 2, title: 'Canyon: straight waves, a very steep part, then a tube',
      what: 'Waves straight and parallel to the beach. Then a bigger reef with a part so steep that the board can stand up on it. After that the tube. Steepness and foam like in your video.',
      now: 'You said yes: the straight waves go into your game as soon as surfers get up on Big waves as often as today. On Medium they already get up more often. The last count on Big waves runs until about 21:00. The very steep part: 76 to 79\u00b0 beside the white water on Big, and its end runs out softly now.',
      next: 'The straight waves in your game if the count passes. Then a film of the steep part: the wall must stay up while the wave keeps breaking, that is being built. After that the foam on it, and the tube.',
      crew: [
        { does: 'Builds the straight waves and the reef', model: 'Opus 5.6', effort: 'xhigh' },
        { does: 'Builds the very steep part', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'new-clip', area: 'Movement', state: 'now', agents: 3, title: 'Your newest video: how much of it can we rebuild?',
      what: 'The video you sent at 20:33, mapped to four things: the game\u2019s moves, the foam engine, the board\u2019s splash and groove, and the surfer\u2019s own movement.',
      now: 'Three agents are reading it picture by picture, each on their own: two take the surfer, one takes the wave, the foam and what the board does to the water.',
      next: 'You get a table in the chat: what is in the video, what the game does today, what is being built, and an honest grade for each part.',
      crew: [
        { does: 'Reads the surfer\u2019s movements', model: 'Sonnet 5.6', effort: 'default' },
        { does: 'Reads the surfer\u2019s movements again, alone', model: 'Sonnet 5.6', effort: 'default' },
        { does: 'Reads the wave, the foam and the splash', model: 'Sonnet 5.6', effort: 'default' },
      ] },

    { id: 'human-movement', area: 'Movement', state: 'now', agents: 1, title: 'A surfer who moves like the ones in your videos',
      what: 'The same movements as the surfers in your clips: hands, arms, hips, chest and legs. In place of stiff poses.',
      now: 'In your game: paddling, getting up, riding, turning, pumping, the cutback and the Snap, with a row in Settings > Gameplay (\u201cMove like a real surfer\u201d). In work: the low turn that runs into the turn at the top, as in your newest video.',
      next: 'Pictures of that turn, our surfer beside the poses of your video. The ride itself does not change.',
      crew: [
        { does: 'Draws the low turn into the turn at the top', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'paddling', area: 'Movement', state: 'now', agents: 1, title: 'Paddling and lying down',
      what: 'Real paddling with more animation. And a lying surfer with the same living body as when riding, so everything flows more smoothly.',
      now: 'The new paddling and getting up are in your game since your yes, with the row \u201cMove like a real surfer\u201d in Settings > Gameplay. The ride itself is exactly the same. The living body is still being built, getting up first: it stands up on more waves than today, but on a few it gets up a moment too late.',
      next: 'The living body\u2019s getting up in a strip of pictures, today beside new. Then lying down again at the end of a ride, as in your newest video.',
      crew: [
        { does: 'Builds the living body, getting up first', model: 'Opus 5.6', effort: 'xhigh' },
      ] },

    { id: 'water-look', area: 'Waves', state: 'now', agents: 1, title: 'Can our water look like the big-wave videos?',
      what: 'A trial with our own calculated water: a dark foot and a glowing top of the wave, a low warm sun, finer glitter, spray, and a low camera close behind.',
      now: 'The first film is made and the wave looks right. Two faults are being cured before you get it: rays in the sunlight behind the wave, and a pale green corner beside the white water. Measured tonight, the new light costs 2.5 ms more a picture and may cost 2. On a screen like yours it is 9 ms more. That is too much, so it is being made cheaper first.',
      next: 'The film of six seconds, today beside new, with what it costs in speed. It goes into your game only when you say so.',
      crew: [
        { does: 'Builds the new light', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'board-splash', area: 'Waves', state: 'now', agents: 1, title: 'A splash that follows the speed, and a board that digs into the water',
      what: 'The board cuts a groove into the water, and the water closes again behind it. The splash grows with how hard the board turns, and with the speed.',
      now: 'The groove is being built. How deep it is, how wide, and how fast it closes at each speed is worked out and matches the plan. Now comes the fine piece of water that travels with the board.',
      next: 'You get the first pictures of the groove, today beside new. The splash itself follows when the new foam is cheap enough, because it is made of the same single pieces.',
      crew: [
        { does: 'Builds the groove behind the board', model: 'Opus 5.6', effort: 'high' },
      ] },
    { id: 'foam-shapes', area: 'Foam', state: 'now', agents: 2, title: 'Canyon foam made of single particles',
      what: 'No foam body. Every white piece is its own particle, and the engine works out how many there are, where they start and how they move. So it fits any wave.',
      now: 'Tonight\u2019s speed test: the foam costs 3.8 ms more a picture, half of what it did this afternoon. It may cost 2. The next saving is already found and works in a first test. With it the foam should come to about 1.8 ms. The game held 60 pictures a second all the time.',
      next: 'Check that the picture stays the same with that saving, then measure on a screen like yours. Then the white scraps over the falling edge, finer pieces close to the camera, and your word on putting it in your game. After that the splash from the board.',
      crew: [
        { does: 'Makes the movement of the pieces cheaper', model: 'Opus 5.6', effort: 'xhigh' },
        { does: 'Makes the drawing of the pieces cheaper', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'slower-legs', area: 'Movement', state: 'now', agents: 1, title: 'Slower legs in turns',
      what: 'The legs move at half pace while the stick is out, so changing stance in a turn tips the surfer less.',
      now: 'The gentler version works: the legs are slow only while coming up. It passed on the three old seas and on a new one. The last kinds of rides are running now.',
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
