// What the overview page shows. The coordinator changes only this file; the page counts the agents itself.
// state: now (being worked on), you (waits for you), next (not started), done (finished). agents: how many work on it at this moment.
// need: only with state you, the one thing asked of you.
// crew: optional, one { does, model, effort } an agent. When there, its length is the count in place of agents.
window.LINEUP = {
  updated: '2026-12-23T12:45:00+01:00',
  coordinator: { model: 'Opus 5.6', effort: 'max',
    text: 'One more Claude coordinates: it hands out the work and checks what comes back.' },
  cards: [
    { id: 'human-movement', area: 'Movement', state: 'now', agents: 2, title: 'A surfer who moves like the ones in your videos',
      what: 'Hips, shoulders, head and arms each move in their own time, taken from your clips, in place of stiff poses.',
      now: 'Your clips are mapped: 11 movements, part by part. Twelve moments are measured picture by picture, the four most important by two readers. Sensors on seven real surfers show the chest starting a turn 0.37 seconds before the board.',
      next: 'A plan with pictures for you to say yes to.',
      crew: [
        { does: 'Finds what looks stiff today', model: 'Opus 5.6', effort: 'high' },
        { does: 'Turns your clips into timing: which body part moves when', model: 'Opus 5.6', effort: 'high' },
      ] },
    { id: 'old-tubes', area: 'Waves', state: 'now', agents: 0, title: 'Old tubes out of the main version',
      what: 'The Wave Pool keeps its Peeling tube. Every other tube goes, in your game and in the main version.',
      now: 'The change is ready. The full tests are running.' },
    { id: 'foam-shapes', area: 'Foam', state: 'now', agents: 4, title: 'Canyon foam made of single particles',
      what: 'No foam body. Every white piece is its own particle, and the engine works out how many there are, where they start and how they move. So it fits any wave.',
      now: 'You said yes to the picture with 60,000 single pieces. The laws are worked out: the wave\u2019s power says how much foam lies on it. The first pieces already roll on a test wave.',
      next: 'A short film of the pieces rolling on a test wave, then the Canyon.',
      crew: [
        { does: 'Lets the engine decide how many pieces are born', model: 'Opus 5.6', effort: 'high' },
        { does: 'Makes the pieces roll, pile up and fly', model: 'Opus 5.6', effort: 'xhigh' },
        { does: 'Draws 100,000 pieces as one white mass', model: 'Opus 5.6', effort: 'xhigh' },
        { does: 'Makes the look of single pieces in Blender', model: 'Opus 5.6', effort: 'high' },
      ] },
    { id: 'slower-legs', area: 'Movement', state: 'now', agents: 1, title: 'Slower legs in turns',
      what: 'The legs move at half pace while the stick is out, so changing stance in a turn tips the surfer less.',
      now: 'More waves, then the full stability report.',
      result: 'First test: still up after 4 seconds in 276 of 440 turns, against 233 today.',
      crew: [
        { does: 'Builds and tests the slower legs', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'slow-boards', area: 'Movement', state: 'done', agents: 0, title: 'Slow boards are in your game',
      what: 'On a slow board the surfer stands square in place of tipping over. Turn it on or off in Settings, Gameplay: \u201cStand square on a slow board\u201d.',
      result: 'After 5 seconds 60 of 100 surfers are still riding, against 46 without it. After 10 seconds 29, against 20.' },
    { id: 'tube-foam', area: 'Foam', state: 'next', agents: 0, title: 'Foam on the Wave Pool tube',
      what: 'The same particles on the Peeling tube. How much foam the falling lip makes is already worked out. Then comes the video.',
      now: 'when the Canyon\u2019s foam is done.' },
    { id: 'codex-build', area: 'Waves', state: 'next', agents: 0, title: 'New waves and colours from Codex',
      what: 'They need the stability report before they can go into your game.',
      now: 'when the Mac has room.' },
    { id: 'blender', area: 'Foam', state: 'done', agents: 0, title: 'Blender and its MCP',
      what: 'Blender 5.2.6 and Blender\u2019s own MCP are on this Mac and tested. New Claude sessions can use it.' },
    { id: 'new-snap', area: 'Movement', state: 'done', agents: 0, title: 'The new Snap',
      what: 'Filmed: a 91° turn, still up 5 seconds later. It is rare, because only 10 of 420 climbs reach the steep part.' },
    { id: 'low-landing', area: 'Movement', state: 'done', agents: 0, title: 'Low landing',
      what: 'It helps when L2 is already held while standing up. It missed three of its own limits by a little, so it stays off.' },
  ],
};
