// What the overview page shows. The coordinator changes only this file; the page counts the agents itself.
// state: now (being worked on), you (waits for you), next (not started), done (finished). agents: how many work on it at this moment.
// need: only with state you, the one thing asked of you.
// crew: optional, one { does, model, effort } an agent. When there, its length is the count in place of agents.
window.LINEUP = {
  updated: '2026-12-23T19:26:00+01:00',
  coordinator: { model: 'Opus 5.6', effort: 'max',
    text: 'One more Claude coordinates: it hands out the work and checks what comes back.' },
  cards: [
    { id: 'steep-turn', area: 'Movement', state: 'now', agents: 1, title: 'Straight up the wave, then a sharp turn at the top',
      what: 'The trick in your video at 16.90 s: the board stands straight up at the top of a steep wave, then the surfer turns quickly.',
      now: 'A mistake in our own test turned up: just before the top it told the surfer the wall was flat, and that threw the surfer off. So throwing the shoulders into the turn is not ruled out after all. The test is being repaired. What still holds: the board can stand up and come round, and today\u2019s surfer never gets that far (0 of 4,440 rides).',
      next: 'The best climbs are ridden in the game\u2019s physics with the repaired test. On paper our surfer can do it in 158 of 169 climbs, if the surfer sees the wall about 0.6 s ahead. The rides give the real answer.',
      crew: [
        { does: 'Looks for the best climb our surfer\u2019s body allows', model: 'Opus 5.6', effort: 'max' },
      ] },

    { id: 'canyon-wave', area: 'Waves', state: 'now', agents: 2, title: 'Canyon: straight waves, a very steep part, then a tube',
      what: 'Waves straight and parallel to the beach. Then a bigger reef with a part so steep that the board can stand up on it. After that the tube. Steepness and foam like in your video.',
      now: 'You said yes: the straight waves go into your game as soon as surfers get up on Big waves as often as today. On Medium they already get up more often. For Big the start moves 20 m further out, where the water is less steep. The very steep part can be ridden in a test now: 75 to 78\u00b0 on Big.',
      next: 'The white water no longer ends in a straight cut at the right side. More waves are being counted on every size, then it goes into your game. After that a film of the steep part, then the tube.',
      crew: [
        { does: 'Builds the straight waves and the reef', model: 'Opus 5.6', effort: 'xhigh' },
        { does: 'Builds the very steep part', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'human-movement', area: 'Movement', state: 'done', agents: 0, title: 'A surfer who moves like the ones in your videos',
      what: 'The same movements as the surfers in your clips: hands, arms, hips, chest and legs. In place of stiff poses.',
      now: 'All of it is in your game, with a row in Settings > Gameplay: \u201cMove like a real surfer\u201d. The cutback, the pump and the Snap went in at your yes.',
      next: 'The paddling and getting up, in a card of their own.',
      result: 'Standing up, riding along, going down and up, and turns to both sides move as in your videos, hands included. The ride itself is exactly the same: 60 rides compared, no number different.' },
    { id: 'paddling', area: 'Movement', state: 'now', agents: 2, title: 'Paddling and lying down',
      what: 'Real paddling with more animation. And a lying surfer with the same living body as when riding, so everything flows more smoothly.',
      now: 'You said yes to the new paddling and getting up. Then you saw a wrong front leg and wrong poses in getting up, and you were right both times. It is being drawn again after your newest video, which shows three real take-offs up close: a round back, both knees between the arms, low when the feet land. The living body is being built too, getting up first.',
      next: 'A new film of getting up. Then paddling and getting up go into your game together.',
      crew: [
        { does: 'Builds the living body, getting up first', model: 'Opus 5.6', effort: 'xhigh' },
        { does: 'Draws paddling, lying and getting up', model: 'Opus 5.6', effort: 'xhigh' },
      ] },

    { id: 'water-look', area: 'Waves', state: 'now', agents: 1, title: 'Can our water look like the big-wave videos?',
      what: 'A trial with our own calculated water: a dark foot and a glowing top of the wave, a low warm sun, finer glitter, spray, and a low camera close behind.',
      now: 'You saw the first picture and said yes to the darker water. Now three faults go first: the white glare on the crest, the grey sea behind the wave, and the lost turquoise near the beach.',
      next: 'Light in the spray, then a short film, today beside new, and what it costs in speed. It goes into your game only when you say so.',
      crew: [
        { does: 'Builds the new light', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'new-clip', area: 'Movement', state: 'done', agents: 0, title: 'Your newest surf video is read',
      what: 'One surfer close up: three take-offs, four low turns into a turn at the top, two cutbacks, three tubes, one jump, and lying down again at the end.',
      result: 'Two readers went through it picture by picture and agree on every movement. It is now the measure for our surfer: first getting up, then lying down again, then the low turn into the turn at the top.' },

    { id: 'foam-shapes', area: 'Foam', state: 'now', agents: 2, title: 'Canyon foam made of single particles',
      what: 'No foam body. Every white piece is its own particle, and the engine works out how many there are, where they start and how they move. So it fits any wave.',
      now: 'The speed is measured. The game still holds 60 pictures a second at normal sharpness, but the new foam nearly doubles the work of the graphics card. For your Retina screen that is too much. Your thicker foam is not the reason: it costs almost the same as the thinner one.',
      next: 'Make the foam cheap first, then measure again on a screen like yours. Only then finer pieces close to the camera, and your word on putting it in your game.',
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
