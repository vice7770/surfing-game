// What the overview page shows. The coordinator changes only this file; the page counts the agents itself.
// state: now (being worked on), you (waits for you), next (not started), done (finished). agents: how many work on it at this moment.
// need: only with state you, the one thing asked of you.
// crew: optional, one { does, model, effort } an agent. When there, its length is the count in place of agents.
window.LINEUP = {
  updated: '2026-12-24T01:47:18+01:00',
  coordinator: { model: 'Opus 5.6', effort: 'max',
    text: 'One more Claude coordinates: it hands out the work and checks what comes back.' },
  cards: [
    { id: 'yellow-bands', area: 'Foam', state: 'you', agents: 0, title: 'Yellow bands beside the broken wave',
      what: 'In your game the sand shows through in broad yellow bands under and beside the broken wave, with a dark hole at the end of the foam. At the beach pieces of dry sand lie over the shallow water. It is one fault, there since 13 December. The repair draws the foam after the water, and all of it is gone.',
      need: 'Yes or no in the chat: put the repair in your game? The picture, today beside repaired, is there.' },

    { id: 'steep-turn', area: 'Movement', state: 'now', agents: 1, title: 'Straight up the wave, then a sharp turn at the top',
      what: 'The trick in your video at 16.90 s: the board stands straight up at the top of a steep wave, then the surfer turns quickly.',
      now: 'A test surfer who cannot fall makes the whole turn from your video. On the kindest test wave it works from two different starts. On the Canyon’s own very steep wall, on Medium, it works just barely: 8 of about 1,400 tries. Your game’s surfer came three quarters of the way round and fell at the landing. The reason was not the reach of the feet, as I first wrote: the test itself had ordered the ankles to lean too far back. And there are climbs that ask no more than 93 % of what the body can do, worked out on paper so far.',
      next: 'Your game’s surfer rides the two easiest of these climbs. Slower water from a gentler reef is tried on recordings only. Before anything changes on your map you get pictures and a question.',
      crew: [
        { does: 'Looks for the best climb our surfer\u2019s body allows', model: 'Opus 5.6', effort: 'max' },
      ] },

    { id: 'canyon-wave', area: 'Waves', state: 'now', agents: 1, title: 'Canyon: a very steep part on the reef, then a tube',
      what: 'The straight waves are in your game since tonight. Now the bigger reef gets a part so steep that the board can stand up on it. After that the tube. Steepness and foam like in your video.',
      now: 'The first picture from the surfer’s place is in the chat: a dark hollow with a glowing top, almost 80° steep beside the white water. It stands for 12 seconds on Big and runs along with the white. The film of the same place is made and looks like the picture. It is being cut again, because at its end the reef is over and both waves look alike, and because a dark band at the foot of the wall has square notches. The white still lies on the wall like a thin veil, with a small sliver at the crest: the new foam replaces both.',
      next: 'The film, by your morning. Then a trial of a gentler reef that slows the water at the top, on recordings only. Then the foam falling down the steep face, our surfer on it, and the tube.',
      crew: [
        { does: 'Builds the very steep part', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'new-clip', area: 'Movement', state: 'done', agents: 0, title: 'Your two new videos: how much of them can we rebuild?',
      what: 'The videos you sent at 20:33 and 20:46, mapped to the game\u2019s moves, the foam engine, the board\u2019s splash and groove, and the surfer\u2019s own movement. The table and six pictures are in the chat.',
      result: 'Most of the look and most of the surfer\u2019s shapes can be copied. The turn at the top is still open: our surfer gets the board up on a very steep test wave, then falls.' },

    { id: 'human-movement', area: 'Movement', state: 'now', agents: 1, title: 'A surfer who moves like the ones in your videos',
      what: 'The same movements as the surfers in your clips: hands, arms, hips, chest and legs. In place of stiff poses.',
      now: 'In your game: paddling, getting up, riding, turning, pumping, the cutback and the Snap, with a row in Settings > Gameplay (“Move like a real surfer”). In work: the turn at the top. The side with the chest to the wave is drawn and checked: the surfer folds on the way up, throws the arm and comes down as in your slow-motion video. The side with the back to the wave is next.',
      next: 'One film with both sides, today beside new. The ride itself does not change.',
      crew: [
        { does: 'Draws the low turn into the turn at the top', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'paddling', area: 'Movement', state: 'now', agents: 1, title: 'Paddling and lying down',
      what: 'Real paddling with more animation. And a lying surfer with the same living body as when riding, so everything flows more smoothly.',
      now: 'The new paddling and getting up are in your game since your yes, with the row “Move like a real surfer” in Settings > Gameplay. The living body is still being built. With an early turn it gets up no worse than today: 17 of 90 fall within two seconds, today 20. Going straight it is still worse, 4 of 21 against 1. Its first turn starts more slowly, and the likely reason is found: the feet press further forward than today. The weight on the back foot at the start, as in your video, is tried now. Paddling out through waves is now as steady as today: 9 of 80 boards go over, today 9.',
      next: 'The living body\u2019s getting up in a strip of pictures, today beside new. Then lying down again at the end of a ride, as in your newest video.',
      crew: [
        { does: 'Builds the living body, getting up first', model: 'Opus 5.6', effort: 'xhigh' },
      ] },

    { id: 'first-turn', area: 'Movement', state: 'now', agents: 1, title: 'Turning right after standing, on the new waves',
      what: 'Most of the early falls come in the first turn after standing up. The new straight waves may make them more frequent.',
      now: 'On Medium and Big together, 10 of 29 surfers who turned along the new waves fell within three seconds. On the old waves 3 of 24 did. That can still be chance, about 1 in 9. Riding straight, seven of the ten would have lasted much longer, so it is the turn. After four in the morning three more seas are ridden on both maps.',
      next: 'If it is real: the cause, then a cure behind a switch. Your word before anything changes in your game.',
      crew: [
        { does: 'Counts the early falls and looks for the cause', model: 'Opus 5.6', effort: 'max' },
      ] },
    { id: 'straight-waves', area: 'Waves', state: 'done', agents: 0, title: 'Straight waves on the Canyon',
      what: 'The waves come in straight and parallel to the beach over the whole map, on all four sizes. The surfer starts where the wave lifts them best.',
      result: 'In your game since tonight. On Small the surfer gets up on 8 of 12 waves, against 5 of 21 before; on Medium on 16 of 32, against 13 of 31; on Big on 13 of 40, against 11 of 38. Turning along the wave right after standing may end sooner than before: that is being counted.' },

    { id: 'water-look', area: 'Waves', state: 'done', agents: 0, title: 'The water in the light of the big-wave videos',
      what: 'A trial with our own calculated water: a dark foot and a glowing top of the wave, a low warm sun, finer glitter, spray, and a low camera close behind.',
      result: 'In your game since tonight, on the Canyon at High and Ultra, with the row “Big-wave light” in Settings, Graphics to turn it off. It costs about 1 ms more for a picture on a screen like yours. The low camera close behind the surfer is still a trial. Later the Wave Pool’s tube gets the same light.' },
    { id: 'board-splash', area: 'Waves', state: 'now', agents: 1, title: 'A splash that follows the speed, and a board that digs into the water',
      what: 'The board cuts a groove into the water, and the water closes again behind it. The splash grows with how hard the board turns, and with the speed.',
      now: 'You said yes to the groove in a hard turn, and it now looks like water behind a slow or a straight board too. It cost far too much computing time, because its mesh was so fine. Now it draws with a quarter of the lines and looks the same in the hard turn. In slow turns the small ripples still run through the hollow and look bent; real water is smooth right behind a board, so they are being wiped out there. What it costs is measured tonight.',
      next: 'A new film on your new waves, because the picture changed a little. Then I ask you about your game. The splash itself follows when the new foam is cheap enough, because it is made of the same single pieces.',
      crew: [
        { does: 'Builds the groove behind the board', model: 'Opus 5.6', effort: 'high' },
      ] },
    { id: 'foam-shapes', area: 'Foam', state: 'now', agents: 2, title: 'Canyon foam made of single particles',
      what: 'No foam body. Every white piece is its own particle, and the engine works out how many there are, where they start and how they move. So it fits any wave.',
      now: 'The film is in the chat: above the foam so far, with towers standing 70 cm over the wave, below the same foam flatter and sunk into the wave by its own weight, 37 cm. The lower one is closer to your video and looks less thick. I ask you which one you want after the yellow bands. The foam now sits on your current build, on its own branch and switched off. What was left of the older recorded foam is being taken out. Speed: close to the wave it costs 1.8 ms a picture, on the ride 4.0. It may cost 2, so the moving of the pieces is being made cheaper, and tonight it is measured again.',
      next: 'A film of this foam on your new waves in the new light. Then the speed, and your word on putting it in your game. After that the splash from the board.',
      crew: [
        { does: 'Makes the pieces roll, pile up and fly', model: 'Opus 5.6', effort: 'xhigh' },
        { does: 'Draws the pieces, and makes them cheaper', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'picture-speed', area: 'Waves', state: 'now', agents: 1, title: 'Room for 60 pictures a second on your screen',
      what: 'Your game has to draw 60 pictures a second in full sharpness, with the sea at full speed. On 10 December it did. Now it lowers its own sharpness to keep up, even without the new foam.',
      now: 'Measured on a quiet computer: your game before tonight needed 13 ms for a picture, the game of 10 December needed 9. Both still show 60 pictures a second. The see-through edge of the water at the beach, added on 13 December, makes half of the extra time on the ride and two thirds close to the wave. Four savings are written, and the last fault in the biggest one is repaired: at a broken wave about 100 of 4.5 million points still differ, nothing you can see.',
      next: 'The quiet stretch from half past two to four tonight, your time: first how sharp your new game draws, then what the savings bring. What they free makes room for the new foam, the groove and the splash.',
      crew: [
        { does: 'Looks for what made the picture heavier', model: 'Opus 5.6', effort: 'high' },
      ] },
    { id: 'slower-legs', area: 'Movement', state: 'now', agents: 1, title: 'Slower legs in turns',
      what: 'The legs move at half pace while the stick is out, so changing stance in a turn tips the surfer less.',
      now: 'Ridden on your own build, three Big seas, 300 turns: 115 falls within 5 seconds, against 133 today. All of the gain is with L2 held (your pump: 10 of 30, against 15). So the gentler pace works only while L2 is held, and everything else stays as today. Two rides ended sooner: one by chance, in the other the surfer leaned about a degree further and the feet ran out of board. It has a price: with L2 held, a press of R2 in a turn lifts the body about 6 cm, today 10.',
      next: 'The same count on your new straight waves. Then a film of three rides, today beside new, and your word.',
      result: 'The board turns as well as today, and in the pump a little better: 2 to 3° further round after one and a half seconds.',
      crew: [
        { does: 'Tests the gentler legs', model: 'Opus 5.6', effort: 'xhigh' },
      ] },
    { id: 'wipeout', area: 'Movement', state: 'now', agents: 1, title: 'Falling, swimming and climbing back on',
      what: 'After a fall the wave throws the surfer around, the leash pulls, the surfer comes up, swims to the board, climbs on and paddles again, all with the same living body.',
      now: 'Six falls are picked and the film tool is ready: two nose dives, two thrown by the white water, two tipped over in a turn. Each film runs until the surfer lies on the board again, and shows the fall once more in slow motion. It records after four in the morning, once the computer has room.',
      next: 'The film with a list of everything that looks wrong. Then a sketch of the new fall for you, before anything is built.',
      crew: [
        { does: 'Films three falls and lists what looks wrong', model: 'Sonnet 5.6', effort: 'default' },
      ] },

    { id: 'tube-foam', area: 'Foam', state: 'next', agents: 0, title: 'The Wave Pool tube: new water, new foam, and surfing it',
      what: 'The Peeling tube gets the new water graphics and the same single foam particles as the Canyon. How much foam the falling lip makes is already worked out. Once both are in, our surfer rides the tube and you get the film.',
      now: 'when the Canyon’s foam and new light are done.' },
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
