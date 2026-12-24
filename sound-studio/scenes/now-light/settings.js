// Now Light 🎞️, its settings and its light: the numbers to turn (NOWLIGHT), the light's travel along the strip, the
// ending's order, which frames are photos, Silk Water's numbers, and the strip's shape and dance. None of it needs a
// browser. The first of the scene's files to be read; what each of them is: now-light.js, "THE FILES".
(function(root, node){
'use strict';
const parts = node ? {} : (root.NowLightParts = {});   // what the scene's files share: each adds its own

// ← the numbers to turn
const NOWLIGHT = {
  FRAMES: 21,            // frames on the strip (with more cards than that, each song is dealt this many of them, and the rest come round in the next songs: createDealer)
  // the light's pace
  BEATS: 8,              // ← beats of the song the light spends on one frame (4: twice as fast)
  BPM_RANGE: [40, 200],  // a tempo outside this is not believed
  NO_TEMPO_S: 7.5,       // seconds a frame while a song plays and no tempo is read yet
  REST_S: 14,            // ...and with nothing playing: a slow drift
  PACE_TAU: 3,           // seconds for a change of pace to ease in
  DWELL: 0.55,           // how much the light lingers on each frame before moving on (0: an even glide)
  REDUCE_PACE: 0.4,      // Reduce Motion: this share of the pace, and no lingering
  // one journey a song: with a song of a known length the light crosses the film once, first frame to last, and never goes back
  JOURNEY: {
    FASTEST_S: [4, 8],   // ← it never spends less than this long on a frame (the second: with Reduce Motion); a song too short for the whole film begins part of the way along it
    LAST_S: 8,           // a song with no ending of its own: the light is on the last frame this long before the last note
    LEAP: 1.2,           // the song's place is this many frames from the light's (you skipped): the light goes out, and comes up where the song is
    OUT_S: 0.7, IN_S: 0.9,   // seconds for it to go out, and to come up
    NEW_S: 6,            // a skip back to within this long of the song's beginning is the song begun again: a new film
    FOLLOW_S: 0.6,       // how closely the light keeps to the song's place
    HOLD_E: 0.1,         // while the ending's film is still lit (this far into the ending, or more) the light does not leap: it waits for the film to go dark again
  },
  // which frames the light brings up
  LIT_CORE: 0.3,         // within this far of the light (in frames) a frame is fully in colour...
  REACH: 0.9,            // ...and by this far it is not lit at all
  BLOOM_REACH: 1.7,      // ← a big solo adds this much to the reach: the neighbours come up too
  MEMORY: 6,             // frames behind the light that stay sepia...
  FORGET: 4,             // ...and over this many more they fade back to the dark
  // the glow, with the bass
  GLOW_REST: 0.32,       // the light's glow with no bass
  GLOW_GAIN: 2.4,        // how much a swell of bass (against its own last few seconds) lifts it
  GLOW_KICK: 0.35,       // ...and what a kick adds
  GLOW_UP: 0.14, GLOW_DOWN: 0.55,   // seconds: how quickly it rises, and settles
  GLOW_REDUCE: 0.3,      // Reduce Motion: this share of the swell
  TURN_MS: 340,          // the glow may change direction only this often: under three times a second
  // the bloom, with a solo
  BLOOM_UP: 1.5, BLOOM_DOWN: 3.5,   // seconds to open, and to close
  // the old frames
  FLICKER: 0.09,         // how far their brightness dips (0: no flicker)
  FLICKER_MS: [380, 900],   // a new level this often, glided to: under three times a second
  GRAIN: 0.06,           // the grain's strength (0: none)
  GRAIN_MS: 420,         // a new grain pattern this often, cross-faded
  SEPIA: [1.0, 0.80, 0.56],   // the old frames' tone
  SEPIA_LEVEL: 0.88,     // ...and how bright they sit (the light's frame is 1)
  SCRATCH: 0.055,        // the old film's faint scratches (0: none)
  // the look
  LIGHT: [1.0, 0.66, 0.30],   // the light: warm orange
  LINE: [0.42, 0.56, 0.92],   // the outlines of the frames to come: soft blue
  LINE_LEVEL: 0.95,      // how bright those lines are at their fullest
  DRAW: [0.7, 2.8],      // ← they draw in as the light comes: all there this many frames ahead of it (the first), not begun this far ahead (the second)
  LINE_GHOST: 0.16,      // ...and before that they are only this faint
  DRAW_S: 0.5,           // seconds for a frame's drawing to follow (a skip does not make it jump)
  FADE_OUT_S: 2.4,       // ← a passed card's life lets go over about this long (it does not stop at once)
  // depth under the light: the picture draws a touch nearer, and its layers slide against each other (card units, of 400 across)
  DEPTH: { ZOOM: 0.035, BACK: 2, NEAR: 2.5, MOTES: 9, SWAY: 0.4, SWAY_S: 13, MOTE_LEVEL: 0.3 },
  // the light lands on a card: its lines draw themselves (traceAt, goldAt)
  ARRIVE: { AT: 0.2, DRAW_S: 2.4, BEATS: 3, DRAW: [1.6, 5], HOLD: 0.4, FADE_S: 1.4, SHARE: 0.45, WAIT_S: 1.2,   // ← begins when this much light is on the card; drawn in BEATS beats of the song (DRAW_S with no tempo), inside DRAW; held HOLD, gone FADE_S later; never more than SHARE of the card's time under the light; a sung line starting within WAIT_S is waited for
            LOUD: 0.52, CALM: [3, 5, 1], WARM: [0, 2, 4], GOLD: [0.42, 0.56], STYLES: 6,   // the song above LOUD (how big it is just now) draws in a WARM style, brighter; below, a CALM one
            BEAT_GAP: 0.4, BEAT_S: 0.25 },                                                 // the pen's tip glows on a beat: no more often than BEAT_GAP, dying away over BEAT_S
  // beats: a sparkle on one of the light's card's own small lights
  POP: { GAP_S: 0.55, LIFE_S: 1.8, SPOTS: 10 },
  // what a card may take from the song besides the glow (createMoments): the voice, the beats' rings, a big drop
  // The lantern bridge's boat (boatUnderBridge, in cards.js): when it comes and when it is lost in the mist, in shares of the light's way over
  // the card; AWAY: how far off it gets; GREET: how much brighter the bridge's lanterns are as it goes under
  BRIDGE: { BOAT: [0.03, 0.97], AWAY: 2.7, GREET: 0.5 },
  // The whale moon bay (whaleBay, in cards.js), in shares of the light's way over the card: when the drops running off the tail thin out, when it
  // slips under, when the whale comes up to breathe in the moonlight, when the tail rises again, and when it is all as the picture has it
  WHALEBAY: { STILL: [0.05, 0.14], SINK: [0.13, 0.40], BREATH: [0.41, 0.61], RISE: [0.60, 0.85], BACK: [0.86, 0.96], MIST: 0.6 },   // ← MIST: how bright its breath is
  // The lantern pond's fish of light (pondFish, in cards.js): when it comes out of the dark and when it is lost among the mirrored stars, in
  // shares of the light's way over the card; LIGHT: how bright; BEATS: strokes of its tail in eight seconds; GREET: how much brighter a lantern is as it passes under
  POND: { FISH: [0.03, 0.97], LIGHT: 1, BEATS: 5, GREET: 0.5 },
  // The stone arch's door (archDoor, in cards.js), in shares of the light's way over the card: when its runes light, one band after another; when
  // the curtain of light comes, and the world behind it; when the small orca swims by; and when it shuts. RUNE: how bright the runes are with
  // nobody singing; LIGHT: the curtain; LONG: the orca, in the card's own units (it is 400 wide)
  ARCH: { RUNES: [0.03, 0.32], CURTAIN: [0.26, 0.42], WORLD: [0.38, 0.58], ORCA: [0.48, 0.88], SHUT: [0.86, 0.99], RUNE: 0.6, LIGHT: 1, LONG: 52 },
  // The observatory card's dome (openDome, in cards.js), in shares of the light's way over the card: when its shutter opens and shuts, and
  // when its beam comes (BEAM: comes from, all there, goes from, gone). FAR: how far the shutter's foot glides; LONG, LEAN, LIGHT: the beam's
  // length, how it leans (radians) and how bright it is
  DOME: { OPEN: [0.06, 0.36], SHUT: [0.84, 0.99], BEAM: [0.28, 0.5, 0.74, 0.9], FAR: 14, LONG: 100, LEAN: -0.62, LIGHT: 1.3 },
  MOMENT: {
    VOICE_AVG_S: 6, VOICE_GAIN: 5, VOICE_MID: 0.35,   // the voice is read against its own last VOICE_AVG_S seconds, this many times over, about VOICE_MID
    VOICE_S: [0.35, 0.9],                             // ← seconds: how softly it comes up, and lets go (and it may turn only once in TURN_MS)
    RING_GAP_S: 1.2, RING_S: 3.4,                     // ← a beat's ring on the water: no sooner than this after the last one, and how long it spreads (so three at once at the most)
    DROP_S: 13,                                       // ← how long the lanterns a big drop lets go are rising (a drop within this of the last one is let pass)
  },
  LOOP_S: 8,             // seconds for what loops in the light's card to come round (slower as the card is less lit)
  // coming alive: the light's own card
  STORY: 1.24,           // ← a card's story runs while the light crosses this many frames, the card in the middle (at 62 BPM: about ten seconds)
  ALIVE_MIN: 0.004,      // a card less alive than this is not painted again: it holds still
  END_ALIVE: 0.5,        // the ending's frames are this much alive (what loops in them; their stories are not told again)
  PLUCK_S: [0.18, 0.8],  // a string the bass has plucked: seconds to take the light, and to let it go (it is at its brightest a third of a second after: no sooner than the glow itself may turn)
  QUIET_S: [1.5, 4],     // with no turn of the bass for this long, the strings play by themselves, softly
  VIVID: 0.3,            // ← under the light a painted frame's colours are this much richer than its paint (0: as painted)
  VIVID_PHOTO: 0.1,      // ...and a photo's, this much: faces stay faces
  SHINE: 0.24,           // under the light a frame's own lights bloom this much, more with the glow (0: not at all)
  SHINE_PHOTO: 0.1,      // ...and a photo's, this much: a bright sky stays a sky
  VIVID_PICTURE: 0.14, SHINE_PICTURE: 0.22,   // a picture card under the light: between the two (it is a painting already)
  CARD_IN_S: 0.7,        // a card whose picture has just arrived eases in over about this long
  // your own photos
  PHOTO_TIMES: 1,        // ← how many times a photo may be on one film (1: never twice; 3: a few photos take turns along it)...
  PHOTO_SHARE: 0.5,      // ...and together they take no more than this share of the frames, until there are more photos than that
  PHOTO_ZOOM: 0.06,      // how far a photo under the light draws nearer (0: it holds still); so does a card with no story of its own
  PHOTO_GLOW: 0.14,      // ...the soft light that comes up in its middle, more with the bass (0: none)
  PHOTO_SWEEP: 0.1,      // ...and the one that crosses it once each time round (0: none)
  PHOTO_EDGE: 256,       // its outline is found in a small copy this many pixels each way
  PHOTO_LINE: 0.055,     // ...and is this share of the picture: its strongest edges, drawn thin
  PHOTO_SOFT: 3,         // the small copy is softened this many times first, so specks (stars, grain) are not drawn: the shapes are
  PHOTO_W: 800,          // a photo is kept this wide (and 4:3)
  PHOTO_KEEP: 42,        // ← how many photos are kept (the latest): two films' worth, so each song's film can be of different ones
  STARS: 260,            // far stars behind the strip
  PIC: 512, PIC_SMALL: 256,   // a frame's picture, in pixels each way (the second on a small screen)
  PIC_NEAR: 384, NEAR_KEPT: 3,   // ← ...and there, the light's card while the eye is near it (CAMERA); the last few painted so stay so, the others are made small again
  SMALL_SIDE: 620,       // the screen's short side, in points, under which it is "small"
  MAX_DPR: 2,            // the scene is never drawn finer than this...
  PIXELS: 3.2e6, PIXELS_SMALL: 2.0e6,   // ...nor with more pixels than this
  // the camera
  FOV: 38,               // degrees, top to bottom, on a wide screen
  FOV_ACROSS_MIN: 36,    // an upright phone opens the view until it is this wide, in degrees
  // The eye goes along the strip with the light, slowly: it stands in front of
  // a place on the strip that follows the light's, a little behind it, and
  // never hurries. So the light is seen to move from frame to frame, and the
  // frame it is on is always near and facing us. At the strip's end the light
  // goes out, the picture dips to dark (END_DARK), and both are at the
  // strip's beginning when it comes up again.
  EYE_DIST: 12,          // how far in front of the film the eye stands
  EYE_DIST_TALL: 8.5,    // ...on a screen held upright (as tall as wide and more, all the way at twice as tall): nearer, so the cards are not small in its narrow view
  EYE_UP: 1.1,           // ...and how far above the strip's middle
  AIM_UP: 1.7,           // it looks this far above the strip, so the strip sits under the middle of the screen (where the words are)
  FOLLOW_TAU: 6,         // seconds for the eye to catch the light up
  FOLLOW_MAX: 1.2,       // ...and the most it travels, in frames a second
  END_DARK: 0.92,        // how dark the picture goes while the light is out at the strip's end (0: not at all)
  DRIFT: [0.35, 0.2], DRIFT_S: [46, 61],   // the eye's own slow drift: how far (along the strip, up), and how long each takes to come round
  // the ending (the song's last half minute; the page says how far into it the song is)
  END_FIRST: 0.03,       // the first frame begins to come up this far into the ending...
  END_RISE: 0.14,        // ...each takes this share of it to come up...
  END_BY: 0.85,          // ...and the last is up this far through it: what is left (four and a half seconds of thirty) is the last note's wave
  // the cards stay clear of the light: however loud the bass or big the solo, the light round the film keeps under a ceiling,
  // and an eye from Vision over the film (its sheen is light added to the bright shapes) eases off as the light grows
  CLEAR: { OVER: 0.07, EYE_FROM: 0.55, EYE_MIN: 0.3, EYE_IN_S: 0.3, EYE_HOLD_S: 1.5, EYE_OUT_S: 2.5 },   // ← the most a solo's bloom lays over the cards · the glow from which an eye's sheen eases · the least it eases to (at a full glow, or a full bloom) · how soon it answers a light that grows, how long it then holds, and how slowly all of it comes back (seconds: it goes with the light's strength, not with each kick of it)
  END_EYE: [0.05, 0.4],  // the ending's eye (the page lends its butterfly eye, Vision, to the ending): it begins to come this far into the ending, and is all there by this far (about a second and a half in, to twelve)
  END_WIDE: [0.04, 0.8], // the eye draws back between these, until the whole film is in view
  END_FIT: 0.86,         // ...filling this share of the screen
  END_DIST: [26, 84],    // the nearest and the farthest it stands for that
  END_AIM_UP: 0.085,     // it looks this far above the film (a share of its distance), so the film sits under the words
  END_FOG: [170, 240],   // the dark lifts: the film can be seen this far
  END_FILM: 0.7,         // how much of the light's warmth the whole strip takes at the end
  // the last note: with the whole film lit (END_BY), one wave of light runs along it from its first frame and reaches the light on the last note, where the light swells
  FINALE: {
    WIDTH: 2.2,          // how wide the wave is, in frames
    GLOW: 0.85,          // ← how much brighter the frames it passes are (as much as a strong beat's glow; 0: no wave)
    FILM: 0.5,           // ...and the film itself, under it
    TOP: 0.98,           // the wave is at the light this far through the ending: the last note (the page's reading of the ending trails the song by about this)
    CALM: 0.45,          // while the wave runs the frames do not take the beat's glow, but this steady one: each brightens once, as the wave passes
    SWELL: 0.9,          // ← how much larger the light grows as the wave reaches it (0: it does not)
    SWELL_S: 1.6,        // seconds for it to swell, and to settle after
  },
  END_PAINTS: 4,         // frames lit by the ending that are painted again each time (they take turns)
  FOG: [22, 40],         // the strip fades into the dark between these distances from the eye
  // The dance: the strip's own movement with the music (none with Reduce Motion)
  DANCE: {
    AMOUNT: 1,            // ← how much it dances (0: it holds its arc, as it did before it could move)
    SIZE: [0.5, 0.3, 0.2],   // its size while a song plays: this much always, this much more with a passage's bass, and this much with the song's size
    REST: 0.4,            // ...and with nothing playing
    AMOUNT_S: 1.5,        // seconds for its size to follow
    STILL_S: 0.6,         // ...and to settle into its arc when Reduce Motion is switched on
    TRAVEL: 0.5,          // ← the tempo: its waves come round once while the light crosses this many... 1/TRAVEL frames (0.5: once in sixteen beats)
    LEN: { WAVE: 9, DEPTH: 13, HELIX: 7, TWIST: 10 },   // how long each wave is, in frames
    LOUD: [0.47, 0.64],   // the song's size: under the first it is quiet (the arc), over the second it is loud (big curves)
    LOUD_HOLD_S: [1.5, 5],   // ...held this long before it counts: loud, and quiet again
    LOUD_TURN_S: 24,      // a loud part longer than this goes on to the next big curve
    LOUD_SHAPES: ['swave', 'helix', 'twist'],   // the big curves, in turn
    SOLO: [0.25, 0.5],    // a solo: the spiral from the second of these, until under the first
    SOLO_HOLD_S: 1,       // ...held this long before it counts
    STAY_S: [4, 6],       // a shape stays at least this long: before or after a solo's spiral, and otherwise
    MORPH_S: [2, 4],      // seconds one shape takes to become another
    SWAY: 2.5,            // ← how far the tail (the strip away from the light's card) swings: this many times the shapes' own sizes (the twist is not made bigger: no frame turns its edge to the eye)
    KICK: 0.15, KICK_IN_S: 0.4, KICK_BACK_S: 1.2,  // a bass hit swells the tail up to this much wider (about half of it shows: it is easing back as it rises), at its widest about this long after the hit, and back over about the second; it starts and stops gently, so the strip's two sides never jolt (at a quick tempo the swells run together into one slow breath)
    LOUD_WIDE: 0.3, LOUD_SLOW: 0.55, LOUD_S: 1.5,     // a loud part: the swing this much wider and this much slower, eased in and out over about this long
    CALM: 1, CALM_W: 2.4, STEADY: 1.8, CALM_S: 2.5,   // round the light's card the strip moves this much less: not at all within STEADY frames of the light (its card and its two neighbours, edge to edge), and it eases back over about CALM_W frames past that; it comes and goes (the light going out at the strip's end, coming up at its beginning) over about CALM_S
    SPIRAL_GROW: 7,       // the spiral is at its widest this many frames from the light
    ENDS: [0.3, 5],       // the strip's two ends do not dance: still within the first of these (in frames) of either end, the whole dance from the second on
    END: [0.02, 0.3],     // through this part of the ending it eases back into its arc
    EYE: 0.5, EYE_S: 2.5, // the eye goes with the strip's movement where it stands by this share, and this slowly
  },
  // The camera: the eye feels the song (createShots). It glides from one shot to the next, slowly, and never cuts.
  CAMERA: {
    ON: 0,                // ← 1: the shots. 0, as the user likes it best: the eye holds the one view it always had
    // A shot, on a wide screen and on an upright phone. near: how far from the film, as a share of EYE_DIST. card: 1, it stands
    // before the light's card; 0, before the eye's own place on the strip. side, up: where it stands, along the strip and above
    // it; ahead, aim: where it looks. (rest: the view it always had.)
    SHOTS: {
      verse:  { WIDE: { near: 0.55, card: 1, side: 0,   up: 0.2, ahead: 0,    aim: 1.05 }, TALL: { near: 0.66, card: 1, side: 0,    up: 0.3, ahead: 0,     aim: 1.1 } },    // close: the light's card and its story
      chorus: { WIDE: { near: 0.88, card: 0, side: 8.4, up: 3.0, ahead: -0.5, aim: 1.4 },  TALL: { near: 1.15, card: 0, side: 7,    up: 3.2, ahead: -0.3,  aim: 1.9 } },    // from the side: the film sweeps down from the clouds and comes near
      solo:   { WIDE: { near: 0.42, card: 1, side: -4,  up: 0.2, ahead: 1.2,  aim: 0.95 }, TALL: { near: 0.64, card: 1, side: -2.8, up: 0.2, ahead: -0.25, aim: 1.15 } },   // low beside the film, looking along it at the cards to come
      orca:   { WIDE: { near: 0.66, card: 0, side: 0,   up: 0.3, ahead: 1.6,  aim: 1.45 }, TALL: { near: 0.85, card: 0, side: 0,    up: 0.4, ahead: 0.6,   aim: 1.6 } },    // near her
    },
    GLIDE_S: 2.8,         // ← a glide is all but over in about two and a half times this
    STAY_S: 9,            // a shot stays at least this long
    IN_S: 5,              // a song opens at rest, this long
    LONG_S: { verse: 38, chorus: 26, solo: 30 }, AWAY_S: 16,   // ← a part longer than this looks away for AWAY_S, and comes back: a chorus goes near the cards, the others draw back to rest
    BREATH: 0.05, BREATH_S: 41,   // in a shot it is never quite still: this much nearer and farther, once in so long
    CARD_S: 1.5,          // it follows the light's card over about this long
    SKY_WORDS: 0.3,       // lifted, the page's words are before the clouds: they are dimmed behind them by this share only of what they are at rest
    SKY: 0.25,            // the clouds slide with its turns by this share only: they are to stay as they are
    WORDS: [0.455, 0.49], // the page's words keep above this line (a share of the screen from its top; wide, upright), so a near card is clear of them
  },
  // The ghost side: apparitions just behind the film (a switch: the page says o.ghost; none without it)
  GHOST: {
    OPACITY: 0.5,         // ← how bright they are at the most (ghostly)
    GAP_S: [20, 40],      // one comes at a big moment of the song, no sooner than the first of these after the last began; with no big moment by the second, one comes anyway
    FIRST_S: 8,           // a new song's first: this far in, at the soonest
    END: [0.02, 0.15],    // none begins in the song's ending, and one that is there fades out through this part of it
    FADE_S: 0.8,          // the switch eases them out, and in, over about this long
    REST: 0.6, LEAN: 0.3, // where the strip lies as at rest this much of a ghost shows; all of it where the strip has turned this far (radians: about 17 degrees)
    REVEAL_S: 1,          // ...followed over about this long
    DIM_BEHIND: 0.62,     // where the sentinel or the boat is painted, this much of what is behind it is held back (the rest shows through)
    BEHIND: 0.18,         // how far behind the film they are (in the scene's units)
    LEFT: 2,              // when the eye goes back along the strip by more than this many frames (to its beginning, for the light's next pass), a ghost that is there is over
    POOL: 1600,           // puffs of smoke and specks of dust, at the most: one pool, used again
    DUST_S: [3, 5],       // a speck of dust fades out over this long
    DUST_GROW: 0.5,       // ...growing this much wider as it goes
    DRAG_S: 0.5,          // what it was moving with leaves it over about this long: then it only drifts
    STILL: { IN_S: 3, HOLD_S: 5, OUT_S: 4, SHARE: 0.5 },   // Reduce Motion: a ghost stands still, fades in, stays and fades out over these, with this share of its puffs
    // How far off each ghost lives. SIZE and PACE: of its own numbers below (REACH: it sails this share of its way, so its visit is not longer); LIGHT: how bright; FOG: how far its colour goes toward
    // the sky's; SOFT: how far its edges are blurred (pixels of its picture); SWAY: parallax, how much of the tape's dancing up
    // or down it does not follow (below 0: it moves more than the tape, being nearer). Its feet stay with the strip.
    DEPTH: {
      boat:  { SIZE: 0.7,  PACE: 0.8, REACH: 0.85, LIGHT: 0.93, FOG: 0.16, SOFT: 1.3, SWAY: 0.35 },   // ← far
      train: { SIZE: 0.88, PACE: 0.9,  LIGHT: 0.97, FOG: 0.09, SOFT: 0.7, SWAY: 0.18 },   // ← middle
      deer:  { SIZE: 0.88, PACE: 1,    LIGHT: 0.97, FOG: 0.09, SOFT: 0.7, SWAY: 0.18 },
      whale: { SIZE: 1,    PACE: 1,    LIGHT: 1,    FOG: 0,    SOFT: 0,   SWAY: 0 },      // ← as she was: her size and pace stay
      rider: { SIZE: 1.2,  PACE: 1,    LIGHT: 1.25, FOG: 0,    SOFT: 0,   SWAY: -0.2 },   // ← near
    },
    SWAY_MAX: 0.07,       // the most a ghost is moved off the strip by parallax, in film heights
    CROWS: {              // the ghost crows (crows.js): they take turns with the flame horse, the train and the stag, after the horse
      VISIT_S: 28,        // ← how long a visit lasts...
      LEAVE_S: 8,         // ...of which in the last of these they take off, one by one
      COUNT: 7, SMALL: 5,            // ← how many sit on the tape at once (a small screen: the second)
      PERCH: 0.52,        // ← a sitting crow's size, in tape heights (about 0.8 of this from breast to tail)
      SIZE: 0.66,         // ← a flying one's wings, tip to tip, in tape heights
      FLAP: [1.2, 1.9],   // wing beats a second
      ARRIVE_S: [2.0, 2.8], FIRST_S: 0.3, GAP_S: 0.6, MOST_GAP_S: 1.0,   // each takes this long to fly in; they set out on the beat, never sooner than GAP_S after the last, and by MOST_GAP_S without one
      LAND: [0.14, 0.92], // they land between these shares of the screen's width
      EDGE: 0.05,         // one carried this near the screen's side takes off early...
      REFILL_S: 5,        // ...and another comes in its place, unless they are all leaving within this long
      ACT_GAP_S: [1.2, 3.6], ACTS_AT_ONCE: 3,   // a sitting crow does something this often; never more than this many at once
      ACT_S: { hop: 0.42, fluff: 1.2, shift: 0.7, tilt: 1.4, caw: 0.9 },
      LOOK_GAP_S: [4, 10], LOOK_S: [1.6, 2.8], TURN_S: 0.14, LOOKS_AT_ONCE: 2,   // ← and looks at you this often, for this long
      FACE_S: 0.8,        // ← a face takes this long to form once a crow is down
      CROUCH_S: 0.65, OFF_S: [2.0, 2.8], LEAVE_GAP_S: [0.7, 1.1], HURRY_GAP_S: 0.25,   // taking off; a song ending under them sends them HURRY_GAP_S apart
      STILL_IN_S: 3, STILL_OUT_S: 4,   // Reduce Motion: they fade in on the tape and, at the visit's end, away
      OPACITY: 0.95,      // ← how much of them shows
      FOG: 0.8, SOFT: 2.2,           // how far a far one goes toward the haze, and how soft its edges are
      PUFFS: 110, TRAIL_S: 0.2, SMOKE: 0.3, SMOKE_S: [0.7, 1.3], FEATHER_S: [2.2, 3.4],   // smoke behind a flying one, a feather or two as it takes off
      LAST_AT: 0.16, LAST_S: 17,     // the song's last flock: this far into the ending (the other ghosts are gone by then), for this long
    },
    TRAIN: {
      SIZE: 0.9,          // the engine's length, in film heights
      ACROSS: 0.43,       // its rails: this far up the film from its middle (0.5: its top edge), behind the sprocket holes
      RUN_S: 8.5,         // it crosses what of the strip is in view in about this long...
      SHORT_VIEW: 4.5, SHORT_CARS: 2,   // where fewer frames than this are in view (an upright phone), it is the engine and one car
      PACE: [0.45, 1.1],  // ...but no slower and no faster than these (frames a second)
      TO: 0.8,            // it breaks up this far from the eye's place toward the right edge of the view
      IN_S: 1,            // it fades in over this long, already running
      BREAK_S: 0.9,       // it breaks up from its front back, over this long
      CARRY: 0.35,        // its dust keeps this share of its speed, for a moment
      RISE: 0.14,         // ...and then drifts up this fast (units a second)
      GOLD: 0.35,         // how gold its dust turns (0: pale as its smoke)
      PUFFS: 0.9, PUFF_SIZE: [0.15, 0.22], PUFF_LIGHT: [0.07, 0.11],   // the smoke inside it: this many puffs for each one of a part's count (GHOST_TRAIN), each this large (of the engine's length) and this bright, laid evenly over the part
      EDGE_STEP: 0.03, EDGE_SIZE: 0.078, EDGE_LIGHT: 0.08,   // ...and small beads of smoke this far apart along its edges, so the painted edge stays smoky
      BODY: 0.95,         // ← how bright its painted engine and cars are (a soft glowing edge, thin mist inside)
      SPIN: 0.45,         // its wheels turn this many times a second: six spokes, so under three go by a second
      CRANK: 0.04,        // the rod on its driving wheels goes round this far (the engine's length)
      PLUME: { EVERY: 0.24, LIFE: 3.6, SIZE: [0.11, 0.23], BASS: 0.6, BASS_AT: [0.15, 0.7] },   // ← thick smoke from the chimney: a puff this often, each this long, from this large growing by this much; a full bass makes a new puff this much bigger
      STEAM: { COUNT: 8, SPEED: 0.32, LIGHT: 0.34 },   // wisps that drift back through the cars: this many, this fast (engine lengths a second), this bright
      WINDOW: { LIGHT: 0.95, WANDER: 0.06, DIP: 0.32, DIP_S: 0.5, GAP_S: 0.9 },   // ← its windows' light: it wanders a little, and on a beat dips this far for this long, never sooner than GAP_S after the last (under three turns a second)
      WHEELS: 0.9, RAILS: 0.8,   // how bright its wheels and its rails are
      BEAM: 0.5,                 // ...and its lamp's beam
      BEAM_OUT_S: 0.35,          // as it breaks up its beam goes out over this long
      RAIL_PAST: 1, RAIL_AHEAD: 1.5, RAIL_SEGS: 10,   // its rails are lit this far behind it and ahead of it (frames), drawn in this many pieces
      BEND_SEGS: 8,                                   // it bends as the strip does: this many pieces, tail to nose
      SHORT_RUN: 0.5,                                 // near the strip's beginning it cannot come in from out of view: it still runs this share of its usual way (as far as the view lets it), and slower
      // The star train: it leaves a slow ribbon of coloured smoke on the strip behind it (rose, violet, blue, teal: the colour
      // moves slowly through them, so the ribbon is in long bands), and stardust off its wheels along the rails.
      COLOURS: { RATE: 60, LIFE: [5.5, 7], SIZE: [0.2, 0.34], LIGHT: 0.24, RISE: [0.02, 0.06], SPREAD: 0.09, HUE_S: 6, PALE: 0.5 },   // ← puffs a second from its chimney (each this long, this large of its length, this bright, rising this fast); its colour goes round once in HUE_S; PALE: how much of its old white plume is left
      STARDUST: { RATE: 36, LIFE: [2.5, 3.5], SIZE: [0.026, 0.045], LIGHT: 1.3, RISE: [0.008, 0.03] },   // ← specks a second off its wheels, left on the rails
    },
    RIDER: {              // the sentinel on his horse: smoke round a moving frame (riderPose), sharp light only at its hooves
      SIZE: 0.46,         // one of his own units (about his horse's height at the withers), in film heights
      ACROSS: 0.46,       // where his hooves fall: this far up the film from its middle, just behind its top edge
      BACK: 0.45,         // ...and this much farther behind it than the train (the scene's units): he is long, and the strip bends
      STRIDE: 0.95,       // ← one stride of the gallop carries him this far (frames), so his hooves do not slide...
      STRIDE_S: [0.85, 1.4],   // ...and takes no less than the first of these, no more than the second
      RUN_S: 7, PACE: [0.7, 1.15], FLOOR: 0.7,   // as the train's, but he is never made to dawdle (FLOOR: frames a second, at the least)
      TO: 0.8, IN_S: 1.2, BREAK_S: 1.2,
      SHORT: { SIZE: 0.8, PACE: 0.36, TO: 0.9 },   // where the view is short (an upright phone) he is smaller and slower, so he is not gone in a moment
      CARRY: 0.25, RISE: 0.12, GOLD: 0.35,
      LIGHT: 0.95,        // ← how bright the smoke round him is, against RIDER_BONES...
      WISP: 0.3,          // ...and how much of that shows while he is whole (he is painted: horse, cape and man)
      BODY: 1,            // how bright the painting of him is
      // It runs along the top of the tape all the way. With ON it would also, once, swing round in front of the tape and go back, all before it reaches the light's card (it never goes
      // over that one): ACROSS: its hooves come down to here; IN: it swings down over this many seconds of its run; OUT: it starts back
      // this many seconds short of the card; RATE: the most of the way it swings in a second; GROW: this much bigger down there; SEE: how much
      // of it shows there (see-through); DIM: how much of the picture behind it is held back.
      FRONT: { ON: false, ACROSS: -0.42, IN: 1, OUT: 1.1, RATE: 1.2, GROW: 0.1, SEE: 0.6, DIM: 0.25 },
      HOOF: 30, TRAIL_S: 1.6,    // burning hoofprints a second, left where its lowest hoof is, each burning out in about this long
      ROAD: { AT: 0, IN: 1.35, HOLD: 5.65, OUT: 2.5, LIGHT: 1.7, BOX: [-11, 6, -3.6, 0.5], STEPS: 96,   // ← for a moment the tape under it becomes its road: slow lava laid
        FROM: -0.7, STILL_FROM: -6, FLOW: 1, TINT: [1, 0, 0, 0, 1, 0, 0, 0, 1], BASS: 0.25, BASS_AT: [0.15, 0.7], BASS_S: [0.2, 0.8] },   // on the strip's own curve. From this long after it comes, over this long, held this long, fading this long; this bright; where (its units), in this many pieces;
      // and this much more glow in its seams and hot spots at a full bass (up over the first of BASS_S, down over the second)
      FOAL: { SIZE: 0.56, AT: [0.38, -0.04], STRIDE: 1.3 },   // ← its foal, of the same red glass, running beside it: this big (of it), where (its units), strides a second
      // The flame horse: no rider now. A shadow of a horse (its body dark, an ember edge), a mane of fire, and a long tail of fire
      // that it leaves on the strip behind it: puffs of fire off its tail's tip, flame orange as they are born, burning red and on into rose smoke.
      FIRE: {
        RATE: 64,          // ← puffs of fire a second, streaming off the tip of its tail
        LIFE: [2.6, 3.6],  // ...each burning out over this long (so the tail is a few frames long)
        SIZE: [0.24, 0.36], // ...this large as it is born (of the horse's height), growing as dust does
        LIGHT: 0.6,        // ← how bright
        DRIFT: [0.025, 0.06], // it rises this fast as it cools (units a second): slowly, so it streams back along the strip
        BASS: 0.45, BASS_AT: [0.15, 0.7],   // a full bass: born this much bigger
        HOT: 1.3, COOL: 2.9,   // its colour: born flame orange (1: gold), burnt to rose smoke (2: red, 3: deep rose) (see GHOST_FS)
        BODY: 1.7,         // the wisps round its body: ember red...
        EMBERS: 2.6,       // ...and what it breaks into at the end: embers going to rose smoke
        FLARE: 95, FLARE_LIFE: [0.8, 1.2], FLARE_SIZE: [0.15, 0.24], FLARE_LIGHT: 1.3, FLARE_RISE: [0.16, 0.3], FLARE_TO: 2.1,   // ← flames a second peeling off its body as it runs (each this long, this big, this bright, rising this fast), left behind it
      },
    },
    BOAT: {               // the ghost ship (a pirate galleon, in teal ghost glass): rare, it sails along the strip as if on water
      FIRST_S: 30, GAP_S: 75, PATIENCE_S: 25,   // ← rare: the first this far into a song, then this long after the one before; it waits this long at the most for a quiet part
      SIZE: 1.4,          // ← the side of the square it is painted in, in film heights (the boat fills about three quarters of it)
      ACROSS: 0.47,       // its waterline: this far up the film from its middle, just behind its top edge
      BACK: 0.45,         // ...and this much farther behind it than the train (the scene's units)
      RUN_S: 10, PACE: [0.45, 0.75], FLOOR: 0.4, TO: 0.75,   // as the train's, but it is in no hurry
      SHORT: { SIZE: 0.85, PACE: 0.3, TO: 0.85 },   // where the view is short (an upright phone) it is smaller and slower
      NEAR: 2.6,          // ← the view's left edge is never counted farther than this from the light's card (frames): so it comes in where it can be seen
      IN_S: 1.6, BREAK_S: 1.6,
      CARRY: 0.2, RISE: 0.1, GOLD: 0.3,
      BODY: 0.95,         // how bright the painting of it is
      SPRAY: 70,          // specks it breaks into
      WAKE: 5,            // ...and this many a second off its stern as it sails
      // The lantern boat: as it sails it lets little lanterns go, which rise slowly into the sky behind it, and leaves a moonlit wake.
      LANTERNS: { RATE: 1.4, LIFE: [6, 8], SIZE: 0.1, LIGHT: 4, HALO: 0.3, HALO_LIGHT: 0.55, RISE: [0.045, 0.08], SWAY: 0.02 },   // ← lanterns a second; each this long, this large (of its size), its warm halo this large and bright, rising this fast
      // Slow green lava on the tape under it: the flame horse's road (RIDER.ROAD, the same BOX and STEPS), its red turned to a haunted green (TINT: a colour matrix, column
      // by column: what red, green and blue become). UNIT: the lava's unit, of the ship's square; FROM_BOW: laid from here (the square's side, from its middle), so
      // it ends in mist about its bow; FLOW: how fast it moves (1: as the horse's)
      ROAD: { AT: 0.3, IN: 2.4, HOLD: 30, OUT: 3, LIGHT: 1.7, UNIT: 0.52, FROM_BOW: -0.05, FROM: 0.5, STILL_FROM: -6, FLOW: 0.7,
        TINT: [0, 0.46, 0.2, 0.3, 0.3, 0.22, 0, 0, 0.4], BASS: 0.25, BASS_AT: [0.15, 0.7], BASS_S: [0.2, 0.8] },
      GLINTS: { RATE: 40, LIFE: [3, 4], SIZE: [0.03, 0.05], LIGHT: 0.8 },   // ← specks of moonlight a second on its wake, along the waterline
    },
    WHALE: {              // the sky whale: it takes turns with the sailboat (whale first), and is in less of a hurry still
      SIZE: 1.55,         // its length, in film heights
      ACROSS: 0.36,       // its belly: this far up the film from its middle (it swims just over the film's top edge)
      BACK: 0.55,         // ...and this much farther behind it than the train
      RUN_S: 12, PACE: [0.38, 0.6], FLOOR: 0.38, TO: 0.75,
      SHORT: { SIZE: 1.05, PACE: 0.26, TO: 0.85 },   // an upright phone: smaller and slower
      IN_S: 2, BREAK_S: 2.2,
      CARRY: 0.15, RISE: 0.08, GOLD: 0.15,
      BODY: 0.95,         // how bright the painting of it is
      SPRAY: 110,         // specks it breaks into
      GLASS_LIGHT: 1.6,   // ← she is glass, lit from within: this much brighter than the other ghosts
      CALF: { SIZE: 0.4, AT: [0.33, 0.36], STROKE: 1.35 },   // ← her grandchild: this big (of her), swimming close over her back just behind her fin (in her picture), its flukes beating this much quicker than hers
      // For a moment the strip under her turns into the sea of a little planet: real swells rolling under her (the far ones higher
      // and darker), foam on the near crests, glints; its tops mirror the Nebula, its depths open into space and stars (SEA_FS);
      // her reflection wavering in it, the big moon's path of light across it. It blooms in, stays and fades (no flash).
      // FLOAT: the cards ride its swells this far (in her lengths); SONG: the swells grow this much in the song's louder parts,
      // eased over SONG_S seconds (a passage, never a beat); MOON_PATH: how bright the moon's path on the water is.
      UNDER: { BUBBLES: 110, SMALL: 70, SIZE: [4, 34], RISE: [0.04, 0.1], LIGHT: 0.75, TINT: 0.42, MIRROR: 0.22, MIRROR_LIGHT: 0.7, GOLD: 0.45, MOONS: [[-0.62, 0.42, 64], [0.7, 0.55, 44]], MOON_RISE: 0.012 },   // ← with the ocean, the whole screen goes under water as your ocean world: this many bubbles (SMALL on a phone), this big (pixels), rising this fast (screens a second), this bright; and the sky deepened to purple this much. Each bubble, pink or gold (this many gold), mirrors a slice of the Nebula (this much of the screen across, this bright) and a few stars: ocean and space at once. MOONS: bubbles holding a moon (where, how big), rising this slowly
      SEA: { AT: 2.5, IN: 1.5, HOLD: 4.5, OUT: 2.5, LIGHT: 1.7, BOX: [-2.4, 1.9, -1.7, 0.3], FLOAT: 0.035, SONG: 1, SONG_S: 1.5, MOON_PATH: 1, STEPS: 96 },   // ← seconds after she comes, over how long, how bright; BOX: its place in her units (across, then up from just under her belly)
      SWIM: 0.9,          // its flukes sweep and its fin rolls: radians a second (about one stroke in seven seconds)
      // One slow breath, once, while she is over her sea: she rises (this far, in her lengths) over UP seconds, stays, sinks back over DOWN;
      // near the top a soft mist leaves her for OUT seconds. AFTER seconds later her grandchild does the same, smaller.
      BREATH: { AT: 3.6, UP: 2, STAY: 0.8, DOWN: 2.6, RISE: 0.05, OUT: 1.8, MIST: 64, SIZE: [0.08, 0.15], LIGHT: 0.3, GO: [0.2, 0.7], WITH: 0.75, LIFE: [1.8, 2.8], CALF: { AFTER: 1.6, RISE: 0.035, MIST: 0.9 } },   // ← MIST: specks a second at its most; SIZE, LIGHT, GO, LIFE: each one's size, light, how fast it rises, how long it is there; WITH: carried along with her this much
      // The water whale: it leaves the sea behind it on the strip: smooth ribbons of water that keep their place as it swims on (WAKE_FS),
      // bubbles rising, drips
      WATER: {
        WAVE_LEN: 0.42, WAVE_AMP: 0.036, WAVE_GAP: 0.06, WAVE_Y: 0.05,   // ← three ribbons, one behind another: a swell this long (in its lengths along the strip), this high, the ribbons this far apart, the first this high up
        RIBBON: { BOX: [-1.75, -0.36, -0.12, 0.34], LIGHT: 1.5 },        // ...their place behind it (in its lengths: across, then up), how bright
        BUBBLES: 7, BUBBLE_SIZE: [0.03, 0.055], BUBBLE_RISE: [0.06, 0.11], BUBBLE_LIFE: [3, 4.2],   // ← bubbles a second, left behind it, rising slowly
        DRIPS: 10,                  // drops a second, falling from its belly and fin
        AQUA: -0.03, DEEP: -1.4,    // its colour (see GHOST_FS: below 0 is water): born aqua, fading to deep sea blue
      },
    },
    DEER: {               // the stag and his fawn (deer.js): they take turns with the flame horse and the train, never with the whale
      SIZE: 0.52,         // his height at the withers, in film heights
      ACROSS: 0.46, BACK: 0.45,   // where his hooves fall, and how far behind the strip he is: as the horse's
      RUN_S: 24, PACE: [0.2, 0.3], TO: 0.6,         // he walks slowly (frames a second), to this far toward the right edge of the view
      SHORT: { SIZE: 0.85, PACE: 0.17, TO: 0.37 },  // an upright phone: smaller, and slower
      NEAR: 2.5,          // ← the view's right edge is never counted farther than this from the light's card (frames): so he stops 1.5 past it at the most
      WALK_S: 7.6,        // he walks for about this long...
      LISTEN: { AT: 4.4, IN: 0.9, HOLD: 2.2, OUT: 1, EYE: [0.12, 0.3] },   // ← ...and this far in he stops, lifts his head, listens this long, and walks on (EYE: frames a second; where the eye is going by faster than this he cannot stand still)
      IN_S: 1.8, BREAK_S: 1.6, DUST_S: [2.4, 3.3],
      CARRY: 0.2, RISE: 0.1, GOLD: 0.1,
      BODY: 0.95,         // how bright the painting of him is...
      GLASS_LIGHT: 1.35,  // ← ...and he is glass, lit from within: this much brighter than the train
      SPRAY: 120, PUFF: [0.12, 0.24], DUST_LIGHT: 0.32,   // the puffs he breaks into: how many, how big (his units), how bright
      WALK: { REACH: 0.22, DOWN: 0.64, LIFT: 0.12, LONGER: 0.35, QUICK: [0.7, 1.4] },   // ← his stride: half of what a hoof covers while it is down, how much of the stride it is down for, how high it lifts; and longer steps when he must go quicker (his units a second)
      FAWN: { SIZE: 0.5, AT: -1.32 },   // ← his fawn: this big (of him), this far behind his middle
      MOTES: { RATE: 9, SIZE: [0.03, 0.05], LIGHT: 1.1, LIFE: [2.4, 3.3], RISE: [0.04, 0.09], GOLD: 0.7 },   // small lights a second, rising off the ground he has walked
      // For a moment the strip under him is a forest floor (FOREST_FS). It blooms in, stays and fades (no flash), as the sea does.
      FOREST: { AT: 1.4, IN: 1.8, HOLD: 5, OUT: 2.4, LIGHT: 1.7, BOX: [-8, 6, -2.4, 0.66] },   // ← seconds after he comes, over how long, how bright; BOX: its place in his units
      FIREFLIES: { COUNT: 54, SMALL: 34, SIZE: [10, 34], RISE: [0.012, 0.035], GLOW_HZ: [0.1, 0.24], LIGHT: 2.1, TINT: 0.3 },   // ← over the whole screen: how many (SMALL on a phone), how big (pixels, with their glow), how fast they rise (screens a second), how slowly each glows and dims; TINT: how much of the Nebula's colour they take
    },
  },
  // Silk Water (a switch: the page says o.silk; off without it)
  SILK: {
    FADE_S: 1.2,          // the switch eases the water in, and out, over about this long
    FLOW: 1,              // ← how fast it flows (2: twice as fast)
    HZ: [0.050, 0.036, 0.043, 0.029],   // its four slow waves: times round in a second (20 to 35 seconds each)
    BODY: 0.42,           // how much of the picture's colour the water takes for its dark teal (0: none)
    SHEEN: 0.18,          // its gloss: the bright side of each fold...
    SHADE: 0.32,          // ...and the dark side
    WARP: 0.0022,         // how far a fold bends the picture under it (about 1% of the picture at most)
    SWELL: 0.5,           // ← the bass: the ripples are this much bigger at its fullest
    SWELL_BASS: [0.1, 0.6],   // ...from no swell at this much bass to all of it at this much
    SWELL_S: [1.0, 1.2],  // the bass is smoothed over this long, twice: the swell follows a passage, never a beat
    SWELL_SLACK: 0.04,    // ...and it moves only once the smoothed bass has left it by this much
    PAST: 0.3,            // a passed card keeps this much of it: still, in sepia
    BEAM: 0.26,           // the light's card: a gold beam from above...
    SQUIG: 0.5,           // ...its reflection on the water, in short gold squiggles...
    DUST: 0.5,            // ...and a few gold specks, adrift
    END_GOLD: 0.45,       // the ending's frames have this much of the gold
  },
  // The song's words on the film (a switch: the page says o.words; see wordsAt below for what it hands over)
  WORDS: {
    KEEP: 2,              // a frame keeps its last this many lines (an older one fades away as a new one is written)
    IN_S: 0.45,           // each word comes in over about this long, as it is written...
    RISE: 3,              // ...settling this far down into its place (in the card's 400 x 300; none with Reduce Motion)
    OUT_S: 0.9,           // a line that makes room fades away over about this long
    SIZE: 25, MIN: 15,    // its letters: this tall, made smaller (down to MIN) before a long line is broken in two
    WIDE: 360,            // the widest a row may be (of the card's 400)
    ROW: 1.22,            // a row's height, in letters
    INK: [255, 246, 228], // warm white: under the light as written; once passed it goes sepia with the picture
    OLD: 0.62,            // an older line is this bright
    BAND: 0.55,           // the soft dark under the words, at its darkest (so they read over a bright picture)
    FONT: 'italic 500 {px}px "Iowan Old Style", Georgia, "Times New Roman", serif',
  },
  // Glow Trail 🌠 (a switch, on at first: the page says o.trail; without it nothing of it is drawn, to the pixel)
  TRAIL: {
    FADE_S: 0.8,          // the switch eases it in, and out, over about this long
    LEN: 3.0,             // ← the glow the light leaves behind it fades out over this many frames (it reads over about two and a half)...
    BASS_LEN: 0.8,        // ...and the bass makes it last this many frames longer (the light's glow, eased: no jump)
    LEN_S: 1.6,           // seconds for its length to follow the bass
    LEVEL: 0.30,          // ← how bright it is just behind the light (it is added behind the film: the cards are drawn over it, never under)
    HALF: 0.66,           // how far across it reaches, of the film's height (0.5: the film's edge): a soft halo just past the edges
    HEAD: [1.0, 0.68, 0.34],    // warm at the head (the light's orange)...
    TAIL: [0.62, 0.48, 0.34],   // ...cooling into the old film's sepia as it fades
    PULSE: 0.32, PULSE_S: 0.6, PULSE_GAP_S: 0.34,   // a beat: this much brighter, settling over PULSE_S; never twice in PULSE_GAP_S (under three times a second)
    SPARKS: 10, SPARKS_SMALL: 6,   // ← sparkle dust in the trail: this many at most (a small screen: the second)
    SPARK_LIFE_S: [3.2, 5.0],      // each lives this long, drifting slowly off the strip's edge
    SPARK_SIZE: 0.07,     // its width, in the scene's units
    SPARK_LEVEL: 0.55,    // how bright
    SPARK_ACROSS: [0.40, 0.60],    // where across it is born: in the film's margins (the pictures are within 0.37): never on a picture
  },
  // Lyric stars 🏮 (a switch, on at first: the page says o.stars; without it nothing of it is made or drawn, to the pixel)
  LYRIC: {
    FADE_S: 1.0,          // the switch eases it in, and out; a new song's sky changes over about this long too
    MOST: 80,             // ← one star a sung line, up to this many (a longer song: its lines share them evenly)
    // where they are: in the sky above the strip, spread out, the same places for the same song
    BOX: [0.09, 0.07, 0.91, 0.39],        // ← on a wide screen: left, top, right, bottom (shares of the screen, from its top left)...
    BOX_TALL: [0.08, 0.05, 0.92, 0.42],   // ...and on an upright phone
    ASPECT: [4.0, 1.05],  // how wide that box is for how tall, wide and upright: the stars are spread for it
    CORE: [0.585, 0.41, 0.2], CORE_TALL: [0.64, 0.4, 0.16],   // the nebula's light show, in that box (across, down, how far round it, in box heights): no star there
    TRIES: 24,            // each star is put the farthest from the others of this many places tried
    SLIDE: 0.05, EDGE: 0.04,   // they slide with the nebula's core, never more than this much of the screen, and never nearer its sides than this
    BAND_GAP: 0.03, SQUASH: 0.5,   // the page's own words: the box ends this far above them, and is never squashed under this share of its height (a star still among them is out)
    STRIP: [1.15, 1.9],   // nor by the film: a star this near the strip's middle is out, all there by this far (in half heights of the film on the screen)
    // a star
    PX: [18, 27], PX_SMALL: [16, 23],   // how wide, in points (most of that is its soft halo and its four fine points)
    LEVEL: 0.85,          // ← how bright one sits
    BREATH: 0.2, BREATH_HZ: [0.05, 0.13],   // each breathes: this much dimmer and back, this many times a second (none with Reduce Motion)
    IN_S: 1.1, OUT_S: 1.4,   // one comes up, and goes, over about this long
    COL: [1.0, 0.9, 0.72],   // warm cream (the nebula's own stars are pink and pale blue)
    // a lantern: it lifts off the lit card as a sung line ends, drifts up and fades into its star
    FLY_S: [7, 12], SPEED: 0.075,   // ← how long one takes from the card to its star: as long as keeps it this slow (screen heights a second, on the whole), within these
    AIR: 3, AIR_SMALL: 2, // ← how many may be in the air at once (a line that ends with that many up: its star comes up without one)
    LANTERN_PX: 30, LANTERN_PX_SMALL: 26,   // how wide at lift-off, in points (its paper body is about a third of that; the rest is its glow)
    LANTERN_END: 0.4,     // ...and this share of it as it arrives
    LANTERN_FAR: 0.6,     // with the whole film in view (the ending) it is this share of its size: the cards are small there
    LANTERN_LEVEL: 0.8,   // ← how bright
    BASS: 0.35,           // ← the bass: this much more glow at its fullest (eased: a passage, never a beat)
    LIFT_S: 0.8,          // it comes up over about this long at lift-off...
    ARRIVE: 0.68,         // ...and from this far along its way it fades as its star comes up
    FROM: 0.43,           // it lifts from here across the film (0.5: the film's top edge; the pictures are within 0.37): from behind the film's margin, never over a picture
    SWAY: 0.012, SWAY_TURNS: 1.6,   // it sways this far side to side (of the screen's height), this many times on its way
    WORDS: 0.75,          // behind the page's own words it is this much dimmer
    HEAD: [1.0, 0.62, 0.3],   // the light's own orange
    // the constellation: at the song's end faint lines join the stars, glow, and stay dim
    LINK_S: 6,            // ← the lines draw in over this many seconds, each star to the nearest one already joined...
    GLOW_S: 4,            // ← ...and are all there this long before the last note: they glow till then (so it is seen before the page's postcard comes up)...
    SETTLE_S: 3,          // ...then settle over this long...
    DIM: 0.25,            // ← ...to this much, and stay
    LINE_LEVEL: 0.5,      // how bright a line is at its fullest
    LINE_PX: 1.5, LINE_GAP: [5, 11],   // half its width, in points (soft-edged) · it stops short of a star: nothing within the first, all there by the second (points)
    STAR_GLOW: 0.5,       // the stars are this much brighter while the lines glow
    EYE: 0.7,             // through the butterfly's eye: this much of all of it
  },
  // Stardust (a switch: the page says o.dust; without it the strip is drawn as it was, to the pixel)
  DUST: {
    FADE_S: 0.9,          // the switch eases it in, and out, over about this long
    STEP: 0.036,          // ← a dot every this far along a line, in frames (smaller: more dots)
    HOLE: 10,             // dots round each sprocket hole
    LOOSE: 0.14,          // this share more, a little off the lines: loose dust (never inside a picture)
    SMALL: 0.62,          // a small screen draws this share of them
    SIZE: [0.034, 0.1],   // a dot's whole width, soft halo and all, in the scene's units: most are near the first
    MIN_PT: 1.7,          // ...and it is never drawn narrower than this many points: fainter instead
    LEVEL: 0.95,          // ← how bright the dots are
    FILM: 0.3,            // how much of the dark film stays under them (1: all of it; 0: the dots alone)
    TWINKLE: 0.5,         // how far a dot dims as it twinkles (0: steady)
    TWINKLE_HZ: [0.1, 0.4],   // ...each on its own slow wave: times round in a second
    // the bass: the dots shimmer brighter with the light's glow
    SHIMMER: 1.3,         // ← this much brighter at the glow's fullest (0: not at all)
    SHIMMER_SHARE: 0.45,  // ...this share of the dots: those do not twinkle. A dot does one or the other, never both (the two together would flicker)
    SHIMMER_UP: 0.16, SHIMMER_DOWN: 0.6,   // seconds: how quickly it rises, and settles
    SHIMMER_TURN_MS: 520, // it may change direction only this often: twice a second at the most
    // the glints: a few four-pointed stars along the lines
    GLINTS: 3,            // to a frame
    GLINT_SIZE: 0.5,      // how wide one is at its brightest, in the scene's units
    GLINT_REST: [0.06, 0.34],   // how bright one is by itself (most are near the first), breathing slowly...
    GLINT_HZ: [0.07, 0.16],     // ...this many times round in a second
    // the voice: a glint pops along the edge as a note is sung
    POP: { RISE: 1.1, FLOOR: 0.03, AVG_S: 0.9, GAP_MS: 430, IN_S: 0.22, OUT_S: 1.15, LEVEL: 0.95 },   // the voice over this many times its own last second (and over FLOOR) · no sooner than GAP_MS after the last · a pop comes up and fades over these
    // the sky behind: a faint purple haze, and more tiny stars
    HAZE: 0.26,           // ← how bright the haze is (0: none)
    HAZE_END: 0.5,        // ...and through the ending it gives way by this much: the butterfly's eye makes every colour richer, and the lit film is the picture then
    STARS: 340,           // tiny stars more, spread higher and lower than the far stars are (an upright phone's tall view)
    // the song's end: the dots drift apart like dust, and gather back into the strip, before the last note's wave
    DRIFT: { AT: [0.62, 0.66], OUT_S: 2.8, HOLD_S: 0.5, IN_S: 3.0, BACK_S: 1.0, FAR: 2.4, SWIRL: 0.3, DIM: 0.4 },   // it begins as the ending passes AT (a share of it; a skip to later than that: none) · seconds apart, held, and gathering · seconds to gather if the song is skipped back · how far a dot goes (the scene's units), how far it wanders there, and how much it dims
    // the pace guard: when frames run long the dots are thinned first, before the page makes the picture smaller
    DIAL: { SHARES: [1, 0.7, 0.5, 0.35], SHARES_SMALL: [1, 0.7], SLOW: 1.14, CLEAN: 1.045, DOWN_S: 1, UP_S: 10, EASE_S: 0.8 },   // the share of the dots drawn, step by step · a frame's gap over SLOW times the screen's own for DOWN_S: a step down; under CLEAN for UP_S: a step up (a step up that does not hold waits twice as long). SHARES_SMALL: a small screen's, never under 0.7: it draws fewer to begin with, and there hiding more of them gains next to nothing
  },
  // Nebula 🌌 (a switch: the page says o.neb, and which look in o.nebLook; without it the sky is as it was, to the pixel)
  NEB: {
    FADE_S: 1.4,          // the switch eases it in, and out, over about this long
    LEVEL: 0.8,           // ← how bright it is
    EYE: 0.5,             // ← ...and this much of that through the butterfly's eye (o.eye): that eye makes every colour richer
    EYE_S: 0.8,           // (eased over about this long)
    END: 0.75,            // ...and through the ending, when the lit film is the picture
    // where it is: all of it in the empty sky above the strip, dark by the cards and the words
    DARK: 0.13,           // ← how much of it is left by the strip (0: none)
    BELOW: 0.3,           // ...and under the strip, at the most
    ROSE_DARK: 0.065,     // ← Rose, the larger nebula: less of it by the strip, so the strip stays as dark as before
    NEAR: [1.1, 2.2],     // it stays that dark to this far above the strip's middle, and is all there by this far (in half heights of the film on the screen)...
    RISE: 0.12, FALL: 0.2,   // ...and this much of the screen's height farther (above · below)
    WIDE: 0.5,            // the ending, the whole film in view: this much of it everywhere
    WORDS: 0.6,           // ← where the page's own words are (o.band), this much of it is taken away again...
    WORDS_SOFT: 0.1,      // ...fading out over this much of the screen's height above and below them
    // its clouds: three depths, far, middle and near
    SCALE: 2.6,           // how much cloud a screen's height shows (more: smaller clouds)
    TALL: 1.9,            // ...and an upright phone this many times more, so its narrow view is not one cloud
    FREQ: [0.7, 1.5, 3.1],       // how fine each depth's cloud is: far, middle, near
    DEPTH: [0.2, 0.5, 0.9],      // ← how far each depth slides across the screen as the eye turns and travels, as a share of what the stars do (parallax)
    TURN: 3.9, TRAVEL: 0.02,     // ...the stars' own: this far for a radian the eye turns (in SCALE's units) · and this far for a frame it travels
    DRIFT: [0.003, 0.0065, 0.012],   // ← each depth's own slow drift across the screen, a second (in SCALE's units: the near one is under half a hundredth of the screen's height)
    LANES: 0.6,           // how dark the dust lanes are (0: none)
    // the bass: a glow that swells, softly
    SWELL: 0.24,          // ← this much brighter at the bass's fullest (Rose: SWELL_ROSE)...
    SWELL_ROSE: 0.12,     // ...Rose's clouds, less: there the bass is the core's breath (CORE_BREATH, CORE_LIFT)
    CORE: 1.3,            // ...and the thick of the cloud glows this much more (Violet)
    SWELL_UP: 0.55, SWELL_DOWN: 1.9,   // seconds: how slowly it rises, and settles (a passage, never a beat)
    // the lit card: its colour leans the clouds a little (warm on a red card, cool on a blue one)
    TINT: 0.45,           // ← how far, at the most (0: not at all)
    TINT_S: 2.6,          // eased over about this long
    PROBE_S: 1.5,         // the card under the light is looked at this often
    // its looks. Each is three colours (the cloud's dark, its body, its light), and where a warm and a cool card lean them
    LOOKS: {
      rose:   { BASE: [[0.012, 0.008, 0.045], [0.40, 0.15, 0.82], [1.00, 0.16, 0.36]],      // a hot rose core, violet edges (and ROSE_TEAL's faint wisps): night, violet, rose
                WARM: [[0.020, 0.008, 0.042], [0.50, 0.15, 0.74], [1.00, 0.20, 0.30]],      // ...leaning warm: a redder violet, a warmer rose
                COOL: [[0.008, 0.012, 0.055], [0.32, 0.17, 0.88], [0.94, 0.18, 0.50]] },    // ...leaning cool: a bluer violet, the rose toward orchid
      violet: { BASE: [[0.16, 0.05, 0.42], [0.34, 0.12, 0.78], [0.05, 0.66, 0.64]],          // deep violet, teal edges: deep, violet, teal
                WARM: [[0.30, 0.05, 0.36], [0.60, 0.13, 0.62], [0.36, 0.42, 0.74]],          // ...leaning warm: plum, rose-violet, and a dusk blue at the edges
                COOL: [[0.08, 0.06, 0.46], [0.20, 0.16, 0.86], [0.03, 0.64, 0.80]] },        // ...leaning cool: blue-violet, and a bluer teal
    },
    LOOK: 'rose',         // ← the look it has unless the page names another (o.nebLook)
    LOOK_S: 1.6,          // one look turns into the other over about this long
    // rose: three sheets, one to a depth: a dim violet veil far off, the violet body turning rose near the core, faint teal wisps near
    VEIL: 0.16,           // ← how bright the far veil is (a little more near the core)
    BODY: [0.30, 0.38],   // ← the body: how bright, and how much more near the core
    RIM: 0.14,            // the body's thin edges: a little light of their own (the beat's flicker is here)
    ROSE_TEAL: [0.10, 0.66, 0.66], WISPS: 0.3,   // ← the near wisps' teal, and how bright (faint: away from the core, and where the body is thin)
    // rose: its core, big and bold: a hot magenta middle, red round it, then the rose light; soft-rolled, never clipped flat
    CORE_AT: [0.57, 0.8], // ← where it is on the screen: from the left, from the bottom
    CORE_R: [0.0079, 0.0495, 0.12, 0.92],     // how wide the hot middle is, its red glow, the bloom, and the halo the clouds turn rose in (squared, in screen heights)
    CORE_LIGHT: [4.6, 0.85, 0.22],          // ← how bright the hot middle, the glow and the bloom are (rolled off softly toward full, the hue kept)
    CORE_HOT: [1, 0.2, 0.62],             // the hot middle: magenta
    CORE_RED: [1, 0.05, 0.16],              // ...and its glow, red
    ROSE_LEVEL: 1.15,     // ← Rose is this much bolder than LEVEL
    CORE_BREATH: 0.3,     // ← the bass: the core grows this much wider (squared) at its fullest...
    CORE_LIFT: 0.45,      // ...and this much brighter
    // rose: dark dust wrapped round the core like a cocoon, its inner edges lit by it
    COCOON: [0.39, 0.54, 0.75, 0.99],      // where it is: from this far from the core it thickens, and thins out again by the last two (in the halo's units)
    COCOON_DARK: 0.9,    // ← how much it hides
    COCOON_RIM: 0.9,     // ← how bright its lit edges are
    DUST_STRIP: 0.6,      // ← the dust by the strip: the fade to dark there is ragged dust, not a smooth gradient
    // rose: light from the baby stars, beaming out through the gas in wide slow wings
    // Polish (Rose): each a strength, 0 for none.
    POL_RIM: 0.6,        // ← the gas's edges that face the core are lit by it, warm (the clouds look round, lit from inside)
    POL_BILLOW: 0.28, POL_BILLOW_S: 70,   // ← the gas churns slowly in itself as it drifts (how far, in the far cloud's measure; seconds for one round)
    POL_STARGLOW: 1.0,
    // Depth (Rose): her own nearest smoke, where it is thick and in front of the lit gas, is dark dust: it drifts with the smoke
    // (the near depth drifts quickest, so it slides over the gas behind it). Never over the hot middle; the light is drawn over it.
    DEPTH_FRONT: 0.6,     // ← how dark the dust in front is (0: none)
    DEPTH_FRONT_RIM: 0.13,   // ...and its edges, lit faintly rose by the core
    DEPTH_AIR: 0.5,       // ← the furthest gas, where nothing is in front of it, a little bluer and paler: far off (0: none)    // ← the large baby stars light a small bubble of gas round each, lavender
    LIGHT_HALO: 0.32,     // (the halo's size the light's dust is measured in: kept as it was when the nebula grew, so the light, the petals and their dust stay just as they were)
    RAY_DUST: [0.26, 0.36, 0.50, 0.66],    // the dust that stops the beams (where the cocoon was before the core grew: the turning light is kept just as it was)
    RAYS: 3,              // how many beams (two wings opposite, a third fainter)
    RAY_W: [0.05, 0.22],  // how wide a beam is at the core, and far out (it spreads like a wing)
    RAY_LEN: 0.7,        // how far they reach (screen heights)
    RAY_REST: 0.22, RAY_VOICE: 0.3,        // ← how bright with nobody singing, and how much more with the voice
    RAY_TURN: [0.015, 0.22],               // radians a second they sweep round: at rest, and with the voice at its fullest
    RAY_S: [0.5, 2.0],    // seconds: how quickly they follow the voice up, and back
    RAY_AVG_S: 6, RAY_GAIN: 6,   // the voice is read against its own last RAY_AVG_S seconds, this many times over (a line sung out: a full sweep)
    // rose: baby stars in the core, small bright points with four-pointed glints; the treble lights new ones
    BABY: 30, BABY_BIG: 6, BABY_NEW: 12,   // how many in all · how many of them large · how many only come with the treble
    BABY_R: 0.19,         // how far from the core's middle they are scattered (screen heights, most near the middle)
    BABY_PX: [[3, 7], [16, 26]],           // how wide, in points: small, large
    BABY_IN_S: 0.45, BABY_OUT_S: 1.6,      // a new star comes up over this long and fades over this long (never quicker than three times a second)
    BABY_TWINKLE: 0.35,
    // The light show in the core's middle (only there): petals of light, a rose opening. They do not spin: they sway slowly to and fro
    // like a slow dance, curl and uncurl as they breathe, and open with the voice (longer, brighter), closing again when nobody sings.
    PETALS: 5,            // how many
    PETAL_W: [0.07, 0.26],                // how wide a petal is (radians) at the middle, and at its tip
    PETAL_LEN: [0.15, 0.27],              // how far they reach (screen heights): closed, and open at a line sung out
    PETAL_CURL: [1.1, 2.3],               // how much they curl round as they go out (radians a screen height): the breath's two ends
    PETAL_SWAY: [0.10, 0.22],             // how far they sway to and fro (radians): at rest, and with the voice
    PETAL_SWAY_S: 12, PETAL_BREATH_S: 8,  // seconds for one sway there and back, and one breath (slow: a slow song's few bars)
    PETAL_S: [1.2, 3.0],                  // seconds: how softly they open with the voice, and close
    PETAL_REST: 0.14, PETAL_VOICE: 0.42,  // ← how bright closed, and how much more open
    PETAL_COL: [1, 0.52, 0.8],            // their light: pink-white
    CORE_CLEAR: [0.04, 0.3],              // the core's light and the stars' beams fade out this near the strip (screen heights above it): the strip stays dark   // the rest breathe this much, slowly
    CORE_SLIDE: 0.3, CORE_MOST: 0.3,   // it slides with the far clouds, this share of their way, and never more than this much of the screen from its place
    CORE_TALL: 1.9,       // an upright phone: the core is this many times smaller, so its narrow view still fades to the dark
    // its stars: three sizes; a few twinkle, the rest are steady
    STARS: [520, 140, 36], STAR_PX: [[2.6, 3.8], [5, 7], [12, 18]],   // how many of each · how wide, in points
    STARS_SMALL: 0.6,     // a small screen draws this share of them
    TWINKLE: [0.06, 0.15, 0.3],  // the share of each size that twinkles...
    TWINKLE_DEPTH: 0.6,   // ...dimming this far, each on its own slow wave
    // its cost: the clouds are worked out small and laid over the sky (they are soft: nothing is lost)
    PIXELS: 130e3, PIXELS_SMALL: 110e3,   // at the most this many pixels of cloud (a small screen: fewer)
    OCTAVES: 5, OCTAVES_SMALL: 4,        // how fine the cloud's noise is
    SKIP_UNDER: 0.75,     // the page's quality under this: the clouds are worked out every second frame
    // Mood sky 🌦 (a switch: the page says o.mood, and hands over the song's spectrum in o.freq; without it the sky is as it was).
    // The song is read all the way through for two things: its drive (how full it is against its own usual level, with the tempo)
    // and its light (the treble's share of the sound, and whether its key sounds major or minor). Four moods are scored from those,
    // sad, happy, calm and intense, and blended slowly: the sky leans toward each by its share, and never switches.
    MOOD: {
      BLEND_S: 6,           // ← seconds for the sky to follow a new reading (twice this with Reduce Motion)
      READ_S: 2.5,          // a reading settles over this long before it is scored
      SLOW_S: 45,           // the song's own running level, to hear a chorus against
      QUIET: 0.03,          // below this level there is no song to read
      FULL: [0.30, 0.62], LIFT: 1.6,       // the level, from a sparse sound to a full one · how far a lift over the song's own level moves the energy
      BRIGHT: [0.10, 0.24], // the treble's share of the bass, the middle and the treble: from dark to airy
      TEMPO: [70, 130],     // BPM: from slow to driving (a small part of the reading: the tempo read wanders)
      KEY_S: 20, KEY_HZ: [260, 2100], KEY_SURE: [0.04, 0.2],   // the key: the notes heard over about this long, in this band · how clearly major or minor before it counts at all, and in full
      REST: 0.3,            // ← a mood must score over this to take the sky: under it the sky stays as it always was
      SHARP: 5,             // how decisively the leading mood takes the blend (a soft maximum)
      MOST: 0.85,           // ← how far the moods take the sky, at the most
      // sad: cooler and dimmer, with soft rain in the sky above the strip (never on the film)
      SAD_MIX: [0.30, 0.05, 0.10, 0.14, 0.80, 0.14, 0.50, 0.10, 1.00], SAD_DIM: 0.26, SAD_PACE: 0.8,   // the gas's red turned toward blue · this much dimmer · the clouds drift this much of their usual pace
      RAIN: 110, RAIN_SMALL: 70,            // how many streaks (a small screen)
      RAIN_LEN: [0.05, 0.13], RAIN_S: [1.7, 2.8], RAIN_SLANT: 0.2,   // how long a streak is (screen heights) · seconds to fall the screen · how far it leans
      RAIN_LEVEL: 0.45, RAIN_COL: [0.59, 0.73, 1.0],                 // ← how bright the rain is, and its pale blue
      // happy: a warm golden haze in the gas, and more sparkle
      HAPPY_MIX: [1.03, 0.04, 0, 0.24, 0.95, 0, 0, 0.04, 0.72],
      GOLD: [1.0, 0.73, 0.33], HAZE: 0.16,  // ← the haze's colour (soft gold), and how bright
      SPARKS: 160, SPARKS_SMALL: 90, SPARK_PX: [4, 9], SPARK_LEVEL: 0.9, SPARK_COL: [1.0, 0.9, 0.7],   // the extra sparkles: how many, how wide in points, ← how bright, and their gold-white
      // calm: softer and still, with faint mist drifting
      CALM_SOFT: 0.2, CALM_DIM: 0.1, CALM_PACE: 0.5,   // this much of the colour taken out · this much dimmer · the clouds drift at this much of their pace
      MIST: 0.11, MIST_COL: [0.69, 0.74, 0.93], MIST_DRIFT: 0.02,   // ← how bright the mist is, its pale blue-lilac, and how slowly it drifts
      // intense: deeper colours, faster clouds, and a slow shimmer (well under three turns a second; none with Reduce Motion)
      HOT_RICH: 0.4, HOT_GAIN: 1.08, HOT_PACE: 2.0,    // ← this much more colour · this much brighter · the clouds drift this many times faster
      SHIMMER: 0.06, SHIMMER_HZ: 1.1,
    },
    // The lower sky 🌌, under the strip (with the Mood sky's switch): it was empty, and now it follows the song's parts too. In a quiet part
    // many small stars come out there; in a big part they give way to slow northern lights, rising from below. The Nebula above is not touched.
    LOWER: {
      BIG: [0.34, 0.72],    // the page's own reading of the song's size (o.energy; 0.5 its usual): over the second a big part has begun, under the first a quiet one.
                            // (It leaps as a part begins and is back at its usual in ten seconds or so; the part is remembered until the other begins.)
      SURE_S: 0.9,          // ...for this long, so that one loud chord or one breath is not taken for a new part
      HOLD_S: 75,           // ...but a big part is not believed for longer than this
      RISE_S: 5, FALL_S: 7, // ← seconds: how slowly the lights come, and go
      LIGHTS: 0.72,        // ← how bright the northern lights are
      COLS: [[0.10, 0.52, 0.62], [0.36, 0.20, 0.92], [0.85, 0.16, 0.56]],   // from their foot up: teal, violet, rose
      DRIFT: 0.09,          // how slowly their folds move
      STARS: 1600, STARS_SMALL: 1100, STAR_PX: [3.4, 11], STAR_LEVEL: 1, STAR_COL: [0.74, 0.80, 1.0],   // ← the quiet part's stars
    },
  },
};
// The water's shape: the numbers its shader and silkWater/silkGold below share.
const SILK_F = { K1: 4.2, W1: 1.5, Q1: 1.1, A1: 0.5,          // the long folds
                 K2: 7.3, S2: 1.9, W2: 1.1, Q2: 2.3, A2: 0.32,   // the finer ones across them
                 K3X: 2.6, K3Y: 1.9, A3: 0.18,                   // a slow swell under both
                 LX: 0.6, LY: 0.8, GN: 3, S0: 0.2, S1: 0.95,     // the gloss: where the light is, and how narrow its bands
                 BEAM_X: 0.6, BEAM_LEAN: 0.16, BEAM_W0: 0.05, BEAM_W1: 0.1,   // the beam: where it comes in at the top, how it leans and widens going down
                 SQ_W0: 0.06, SQ_W1: 0.13, SQ_K: 88, SQ_WOB: 1.8, SQ_Q: 3.3, SQ_H: 1.9, SQ_T0: 0.8, SQ_T1: 0.97, SQ_Y: [0.36, 0.62], SQ_FAR: [16, 28],   // its reflection: thin wavy lines, in the picture's lower part, not drawn far off
                 DUST_N: 5, DUST_R: 0.013 };                     // the specks

function clamp01(x){ return x < 0 ? 0 : x > 1 ? 1 : x; }
function sstep(a, b, x){ const u = clamp01((x - a)/(b - a)); return u*u*(3 - 2*u); }
// A small seeded random source, so a frame's stars are the same stars every time.
function rng(seed){
  let a = seed >>> 0;
  return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; };
}

// ---- The light: where it is, how it glows (no browser needed) ----------------
// Glow Trail: how many frames behind the light its glow reaches, with the light's glow at `glow` (the bass)
function trailLen(glow){ const N = NOWLIGHT, T = N.TRAIL; return T.LEN + T.BASS_LEN*clamp01((glow - N.GLOW_REST)/(1 - N.GLOW_REST)); }
// ...and how bright it is d frames behind the light (0..1 of its LEVEL; the shader's own sum, in JavaScript)
function trailAt(d, len){ const t = clamp01(d/len); return (1 - t)*(1 - t)*sstep(-0.35, 0.3, d); }
// Frames a second for a tempo: BEATS beats a frame.
function paceFor(bpm, playing, reduce){
  const N = NOWLIGHT;
  let fps = !playing ? 1/N.REST_S : (bpm >= N.BPM_RANGE[0] && bpm <= N.BPM_RANGE[1]) ? bpm/60/N.BEATS : 1/N.NO_TEMPO_S;
  if(reduce) fps *= N.REDUCE_PACE;
  return fps;
}
// How one frame looks with the light at pos (both in frames; the strip is read
// as a ring, so the far past and the far future meet in the dark):
//   lit   0..1  in full colour, alive
//   past  0..1  sepia (it fades out again MEMORY..MEMORY+FORGET frames behind)
//   line  0..1  dark, its outline only
function frameLook(i, pos, bloom, n, straight){
  const N = NOWLIGHT;
  n = n || N.FRAMES;
  let d = straight ? i - pos : (i - pos) % n;             // (straight: the strip is not a ring; what is ahead of the light has not been seen, however far)
  if(!straight){ if(d < -n/2) d += n; else if(d >= n/2) d -= n; }   // d > 0: still to come; d < 0: passed
  const reach = N.REACH + N.BLOOM_REACH*clamp01(bloom || 0);
  const lit = 1 - sstep(N.LIT_CORE, reach, Math.abs(d));
  const age = -d;
  const past = age > 0 ? sstep(0.15, 0.85, age)*(1 - sstep(N.MEMORY, Math.min(straight ? n : n/2, N.MEMORY + N.FORGET), age)) : 0;
  return { d: d, lit: lit, past: past, line: (1 - lit)*(1 - past) };
}
// One journey a song. A song len seconds long, whose ending (the whole film
// coming up) is its last `ending` seconds (0: it has none): the light sets out
// from frame `from`, crosses `count` frames at an even `pace` (frames a
// second), and is on the last frame from `to` seconds in. A long song crosses
// the whole film; one too short to give every frame FASTEST_S begins part of
// the way along, so the last frame is always where it ends.
// at0: the song was already this far in when the light set out (the film
// before it was still lit): it crosses what frames there is time for in the
// time that is left.
function journeyPlan(len, ending, n, reduce, at0){
  const J = NOWLIGHT.JOURNEY;
  n = n || NOWLIGHT.FRAMES;
  len = Math.max(0.001, +len || 0);
  const to = Math.max(len*0.5, len - Math.max(+ending || 0, J.LAST_S));
  at0 = Math.max(0, Math.min(to*0.5, +at0 || 0));
  const count = Math.max(0, Math.min(n - 1, Math.floor((to - at0)/J.FASTEST_S[reduce ? 1 : 0])));
  return { from: n - 1 - count, count: count, at0: at0, to: to, pace: count/(to - at0) };
}
// ...and where the light is `at` seconds into it (its even travel, in frames:
// a frame's middle at a whole number).
function journeyAt(plan, at){ return plan.from + plan.count*clamp01(((+at || 0) - plan.at0)/(plan.to - plan.at0)); }
// Where the frames' stories are read from: the light's even travel, but the
// first frame's story is told whole as the light sets out from it (twice as
// quickly: the light begins on its middle), and the last frame's goes on to
// its end once the light has arrived (`since` seconds ago, at the pace it came).
function journeyStory(plan, u, since){
  const h = NOWLIGHT.STORY/2;
  if(!plan.count) return plan.from;                        // (a song of a few seconds: the light is on the last frame all along, its story at its middle)
  if(since > 0) return plan.from + plan.count + Math.min(h, since*plan.pace);
  const d = u - plan.from;
  return d < h ? plan.from - h + 2*Math.max(0, d) : u;
}

// The light itself. step(dt, o) once a frame; o: { bpm, bass, solo, playing, reduce, song, ending }.
// song: { at, len, ending } (seconds; the song's place, its length, and how
// long its ending is) while a song of a known length is the music: the light
// then goes by the song's place (one journey a song). Without one (the
// microphone, nothing loaded) it goes by the tempo, round and round. `out` is
// how far it has gone out for a leap (you skipped; a new song), and `deals`
// counts the times the film is to be dealt new pictures: each is counted with
// the light fully out.
function createLight(random){
  const N = NOWLIGHT, rnd = random || Math.random;
  const S = { u: 0, pos: 0, speed: 1/N.REST_S, t: 0,
              avg: 0, kick: 0, glow: N.GLOW_REST, dir: 0, turnAt: -1e9, turns: 0,
              beats: 0, beatAt: -1e9, hits: [0, 0, 0, 0], strings: [0, 0, 0, 0], quiet: 1,   // each turn of the glow upward plucks the next of four strings
              bloom: 0,
              journey: false, out: 0, leap: false, again: false, deals: 0, at: 0, len: 0, at0: 0, su: 0, id: undefined,
              low: 0, even: 0, swell: 0, swellDir: 0, swellAt: -1e9,   // Silk Water: the bass in its ripples
              flick: 1, flickFrom: 1, flickTo: 1, flickAt: 0, flickLen: 0.5,
              grainA: rnd()*97, grainB: rnd()*97, grainMix: 0, grainAt: 0 };
  function kick(ratio){ S.kick = Math.max(S.kick, Math.min(1, 0.45 + 0.15*(ratio || 1))); }
  function step(dt, o){
    dt = Math.max(0, Math.min(0.1, dt || 0));
    o = o || {};
    const reduce = !!o.reduce, playing = !!o.playing, lerp = tau => 1 - Math.exp(-dt/tau);
    const first = S.t === 0, fresh = first || !!o.fresh, J = N.JOURNEY, song = o.song && o.song.len > 0 && isFinite(o.song.len) ? o.song : null;
    S.t += dt;
    // where it is
    if(song){                                              // a song: wherever the song is
      // another song (the page says which song it is, `id`), or this one from its beginning (its place has gone back to the start), or the first after none
      if(!first && (!S.journey || (song.id !== undefined && S.id !== undefined && song.id !== S.id) || (song.at < S.at - 1 && song.at < J.NEW_S))) S.again = true;
      S.journey = true; S.at = +song.at || 0; S.len = song.len; S.id = song.id;
      if(fresh){                                           // the scene has just come on (or come back): the light is where the song is, with no going out; a song that began meanwhile has its new film at once
        if(S.again){ S.again = false; S.deals++; }
        S.at0 = 0; S.leap = false; S.out = 0;
      }
      const held = S.again && (o.ending || 0) > J.HOLD_E;  // a new song waits for the last one's lit film to go dark (a skip does not wait)
      if(S.again && S.out >= 1 - dt/J.OUT_S) S.at0 = +song.at || 0;   // a new song's light sets out now, from the film's first frame
      const P = journeyPlan(song.len, song.ending, N.FRAMES, reduce, S.at0), to = journeyAt(P, song.at);
      if(fresh) S.u = to;
      const gap = to - S.u;
      if(!S.leap && !held && (S.again || Math.abs(gap) > J.LEAP)) S.leap = true;
      if(S.leap){
        S.out = Math.min(1, S.out + dt/J.OUT_S);
        if(S.out >= 1){ S.u = to; S.leap = false; if(S.again){ S.again = false; S.deals++; } }
      } else {
        S.out = Math.max(0, S.out - dt/J.IN_S);
        if(Math.abs(gap) <= J.LEAP) S.u += gap*lerp(J.FOLLOW_S);
      }
      S.speed += ((playing ? P.pace : 0) - S.speed)*lerp(N.PACE_TAU);
      S.su = journeyStory(P, S.u, S.leap || S.again ? 0 : song.at - P.to);
    } else {                                               // no song: by the tempo, round and round
      S.journey = false; S.leap = S.again = false; S.id = undefined; S.out = Math.max(0, S.out - dt/J.IN_S);
      S.speed += (paceFor(o.bpm || 0, playing, reduce) - S.speed)*lerp(N.PACE_TAU);
      const was = S.u, turn = N.FRAMES - 0.5;              // (the light is out as it passes the strip's end: there the next round's pictures are dealt)
      S.u += S.speed*dt;
      if(was < turn && S.u >= turn) S.deals++;
      if(S.u >= N.FRAMES) S.u -= N.FRAMES;
      S.su = S.u;
    }
    const dwell = reduce ? 0 : N.DWELL;
    S.pos = S.u - dwell*Math.sin(2*Math.PI*S.u)/(2*Math.PI);   // slow over a frame's middle, quicker between two
    if(S.pos < 0) S.pos += N.FRAMES;
    // its glow
    const bass = clamp01(o.bass || 0);
    S.avg += (bass - S.avg)*lerp(4);
    S.kick *= Math.exp(-dt/0.35);
    const swell = playing ? clamp01((bass - S.avg*0.9)*N.GLOW_GAIN + S.kick*N.GLOW_KICK) : 0;
    const want = N.GLOW_REST + (1 - N.GLOW_REST)*swell*(reduce ? N.GLOW_REDUCE : 1);
    let dir = want > S.glow + 0.002 ? 1 : want < S.glow - 0.002 ? -1 : 0;
    if(dir && dir !== S.dir){
      if((S.t - S.turnAt)*1000 >= N.TURN_MS){
        S.dir = dir; S.turnAt = S.t; S.turns++;
        if(dir > 0 && playing){ S.beats++; S.beatAt = S.t; S.hits[S.beats % 4] = 1; }
      }
      else dir = 0;                                        // too soon to turn: it holds where it is
    }
    if(dir) S.glow += (want - S.glow)*lerp(dir > 0 ? N.GLOW_UP : N.GLOW_DOWN);
    // what the bass plays: a plucked string takes the light quickly and lets it go slowly
    S.quiet = playing ? sstep(N.QUIET_S[0], N.QUIET_S[1], S.t - S.beatAt) : 1;
    for(let j = 0; j < 4; j++){
      S.strings[j] += (S.hits[j] - S.strings[j])*lerp(S.hits[j] > S.strings[j] ? N.PLUCK_S[0] : 0.2);
      S.hits[j] *= Math.exp(-dt/N.PLUCK_S[1]);
    }
    // its bloom
    const solo = playing ? clamp01(o.solo || 0) : 0;
    S.bloom += (solo - S.bloom)*lerp(solo > S.bloom ? N.BLOOM_UP*(reduce ? 2 : 1) : N.BLOOM_DOWN);
    // Silk Water's swell: how much bass there is, not each beat of it. The bass
    // is smoothed twice over, so a kick does not show in it at all: the ripples
    // are bigger through a passage with a lot of bass and settle after it.
    // (With Reduce Motion, or nothing playing: none.)
    // What is left of the beat after that is taken out by slack: the swell
    // only moves once the smoothed bass has left it by SWELL_SLACK, and, like
    // the glow, it may change direction only once in TURN_MS.
    const K = N.SILK, calm = reduce || !playing;
    S.low += (bass - S.low)*lerp(K.SWELL_S[0]);
    S.even += ((calm ? 0 : sstep(K.SWELL_BASS[0], K.SWELL_BASS[1], S.low)) - S.even)*lerp(K.SWELL_S[1]);
    const slack = calm ? 0 : K.SWELL_SLACK, gap = S.even - S.swell;
    let sdir = gap > slack ? 1 : gap < -slack ? -1 : 0;
    if(calm && sdir > 0) sdir = 0;                         // at rest it only settles
    if(sdir && sdir !== S.swellDir){
      if((S.t - S.swellAt)*1000 >= N.TURN_MS){ S.swellDir = sdir; S.swellAt = S.t; }
      else sdir = 0;
    }
    if(sdir) S.swell += Math.max(-2*dt, Math.min(2*dt, S.even - sdir*slack - S.swell));
    if(calm && S.swell < 1e-4) S.swell = 0;
    // the old frames: their brightness, and their grain
    if(reduce){
      S.flick = S.flickFrom = S.flickTo = 1 - N.FLICKER*0.5; S.flickAt = S.t; S.grainMix = 0; S.grainAt = S.t;
    } else {
      let k = (S.t - S.flickAt)/S.flickLen;
      if(k >= 1){
        S.flickFrom = S.flickTo; S.flickTo = 1 - N.FLICKER*rnd();
        S.flickAt = S.t; S.flickLen = (N.FLICKER_MS[0] + (N.FLICKER_MS[1] - N.FLICKER_MS[0])*rnd())/1000; k = 0;
      }
      S.flick = S.flickFrom + (S.flickTo - S.flickFrom)*k*k*(3 - 2*k);
      let g = (S.t - S.grainAt)*1000/N.GRAIN_MS;
      if(g >= 1){ S.grainA = S.grainB; S.grainB = rnd()*97; S.grainAt = S.t; g = 0; }
      S.grainMix = g*g*(3 - 2*g);
    }
    return S;
  }
  return { state: S, step: step, kick: kick };
}
// What the cards of the forest pond take from the song besides the light's
// glow. step(dt, { voice, beats, surge, playing, reduce }): voice 0..1, the
// page's; beats, how many the light has counted; surge, when the page last heard
// a big section land (any number that grows: only its change is read). Returns
//   voice  0..1  the voice, soft, against its own last few seconds
//   rings  how old each beat's ring is, in seconds (the newest last)
//   drop   how long ago the last big drop was, in seconds (-1: none lately)
function createMoments(){
  const N = NOWLIGHT, M = N.MOMENT, S = { voice: 0, rings: [], drop: -1, avg: -1, dir: 0, turnAt: -1e9, t: 0, beats: -1, surge: null };
  function step(dt, o){
    S.t += dt;
    const on = !!o.playing && !o.reduce, vo = on ? clamp01(o.voice || 0) : 0;
    if(on) S.avg = S.avg < 0 ? vo : S.avg + (vo - S.avg)*(1 - Math.exp(-dt/M.VOICE_AVG_S));
    const want = on && vo > 0.02 ? clamp01(M.VOICE_MID + (vo - S.avg)*M.VOICE_GAIN) : 0;
    let dir = want > S.voice + 0.01 ? 1 : want < S.voice - 0.01 ? -1 : 0;
    if(dir && dir !== S.dir){ if((S.t - S.turnAt)*1000 >= N.TURN_MS){ S.dir = dir; S.turnAt = S.t; } else dir = 0; }
    if(dir) S.voice += (want - S.voice)*(1 - Math.exp(-dt/M.VOICE_S[dir > 0 ? 0 : 1]));
    for(let j = 0; j < S.rings.length; j++) S.rings[j] += dt;
    while(S.rings.length && S.rings[0] >= M.RING_S) S.rings.shift();
    const beats = o.beats || 0;
    if(S.beats >= 0 && beats !== S.beats && on && (!S.rings.length || S.rings[S.rings.length - 1] >= M.RING_GAP_S)) S.rings.push(0);
    S.beats = beats;
    if(S.drop >= 0){ S.drop += dt; if(S.drop >= M.DROP_S) S.drop = -1; }
    const surge = +o.surge || 0;
    if(S.surge !== null && surge > S.surge && on && S.drop < 0) S.drop = 0;
    S.surge = surge;
    return S;
  }
  return { state: S, step: step };
}
// How far through its story frame i is, with the light at u (the light's even
// travel, before its lingering): 0 until the light is STORY/2 short of the
// frame's middle, 1 once it is that far past. The strip is read as a ring.
function storyAt(i, u, n){
  n = n || NOWLIGHT.FRAMES;
  let d = (u - i) % n;
  if(d < -n/2) d += n; else if(d >= n/2) d -= n;
  return clamp01(d/NOWLIGHT.STORY + 0.5);
}
// Where the light stands on the strip (0..FRAMES, a frame's middle at i + 0.5)
// and how much of it is there: at the strip's end it goes out, and it comes
// up again at the beginning.
function lightOnStrip(pos, n){
  n = n || NOWLIGHT.FRAMES;
  let U = pos + 0.5;
  if(U >= n) U -= n;
  return { U: U, here: sstep(0, 0.45, U)*(1 - sstep(n - 0.45, n, U)) };
}

// Which frames are your photos. Returns, for each frame, a photo's place in
// the list, or -1: a painted scene. A few photos take turns (each PHOTO_TIMES
// times at most, PHOTO_SHARE of the strip at most, spread evenly, so a painted
// scene stands between any two); more than that, and each is on the strip
// once; a strip's worth, and every frame is a photo.
function photoPlan(count, n){
  const N = NOWLIGHT;
  n = n || N.FRAMES;
  const plan = new Array(n).fill(-1);
  count = Math.max(0, Math.min(n, Math.floor(count || 0)));
  if(!count) return plan;
  const slots = Math.max(count, Math.min(Math.floor(n*N.PHOTO_SHARE), count*N.PHOTO_TIMES));
  for(let k = 0; k < slots; k++) plan[Math.floor((k + 0.5)*n/slots)] = k % count;
  return plan;
}
// A bag of `count` things (0 … count-1), drawn from without looking: draw(k)
// gives k of them, no two the same while there are enough, and every one of
// them comes out once before any comes out again.
function createBag(count, random){
  const rnd = random || Math.random;
  count = Math.max(0, Math.floor(count || 0));
  let left = [];
  function fill(taken){
    left = [];
    for(let i = 0; i < count; i++) left.push(i);
    for(let i = count - 1; i > 0; i--){ const j = Math.floor(rnd()*(i + 1)), t = left[i]; left[i] = left[j]; left[j] = t; }
    if(taken.length < count) left = left.filter(x => taken.indexOf(x) >= 0).concat(left.filter(x => taken.indexOf(x) < 0));   // (the ones this draw already holds come out last)
  }
  function draw(k){
    const out = [];
    if(!count) return out;
    while(out.length < k){ if(!left.length) fill(out.length < count ? out : []); out.push(left.pop()); }
    return out;
  }
  return { draw: draw, count: count };
}
// Who deals a film its pictures. scenes(n): which of the `sceneCount` scenes
// each of n frames shows ({ s, v }: the scene, and which of its four colourings
// when it is on the film more than once), a new order each time, and never
// beginning with the scene the last film began with. photos(n, count): which
// frames are photos (photoPlan), and which of the `count` photos each is, or
// -1: with more photos than places, each film has different ones, and all are
// seen before any is seen again.
function createDealer(sceneCount, random){
  const rnd = random || Math.random, sb = createBag(sceneCount, rnd);
  let pb = createBag(0, rnd), first = -1;
  function scenes(n){
    const got = sb.draw(n);
    if(got[0] === first){ const j = got.findIndex(x => x !== first); if(j > 0){ got[0] = got[j]; got[j] = first; } }
    first = got[0];
    const seen = {};
    return got.map(s => { seen[s] = (seen[s] || 0) + 1; return { s: s, v: (seen[s] - 1) % 4 }; });
  }
  function photos(n, count){
    count = Math.max(0, Math.floor(count || 0));
    if(pb.count !== count) pb = createBag(count, rnd);
    const plan = photoPlan(Math.min(count, n), n), got = pb.draw(plan.filter(x => x >= 0).length);
    let k = 0;
    return plan.map(x => x < 0 ? -1 : got[k++]);
  }
  return { scenes: scenes, photos: photos };
}
// The biggest 4:3 piece of a w x h picture: its middle across, a little above
// its middle down (where the faces are).
function coverRect(w, h, aspect){
  aspect = aspect || 4/3;
  let cw = w, ch = w/aspect;
  if(ch > h){ ch = h; cw = h*aspect; }
  return { x: (w - cw)/2, y: (h - ch)*0.4, w: cw, h: ch };
}
// A photo's outline: where its light changes most. lum: w*h brightnesses
// (0..255); keep: the share of the picture that may be line. Returns w*h
// levels (0..255). The picture is softened first, so its grain is not drawn;
// an edge is kept only along its ridge, so it is a line and not a band; and
// a flat picture has no outline at all.
function photoEdges(lum, w, h, keep, passes){
  const count = w*h, raw = new Float32Array(count), mag = new Float32Array(count), dir = new Uint8Array(count), out = new Uint8ClampedArray(count);
  let soft = new Float32Array(count), from = lum;
  for(let pass = 0, most = Math.max(1, passes === undefined ? NOWLIGHT.PHOTO_SOFT : passes); pass < most; pass++){
    const to = pass ? new Float32Array(count) : soft;
    for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){
      let sum = 0;
      for(let j = -1; j <= 1; j++){
        const yy = y + j < 0 ? 0 : y + j >= h ? h - 1 : y + j;
        for(let i = -1; i <= 1; i++){ const xx = x + i < 0 ? 0 : x + i >= w ? w - 1 : x + i; sum += from[yy*w + xx]; }
      }
      to[y*w + x] = sum/9;
    }
    from = soft = to;
  }
  let max = 0;
  for(let y = 1; y < h - 1; y++) for(let x = 1; x < w - 1; x++){
    const i = y*w + x;
    const gx = soft[i - w + 1] + 2*soft[i + 1] + soft[i + w + 1] - soft[i - w - 1] - 2*soft[i - 1] - soft[i + w - 1];
    const gy = soft[i + w - 1] + 2*soft[i + w] + soft[i + w + 1] - soft[i - w - 1] - 2*soft[i - w] - soft[i - w + 1];
    const m = Math.sqrt(gx*gx + gy*gy), ax = Math.abs(gx), ay = Math.abs(gy);
    raw[i] = m; if(m > max) max = m;
    dir[i] = ax > 2.414*ay ? 0 : ay > 2.414*ax ? 1 : (gx > 0) === (gy > 0) ? 2 : 3;   // which way its light changes: across, down, or along one of the two diagonals
  }
  if(max < 24) return out;
  const STEP = [1, w, w + 1, w - 1];
  for(let y = 1; y < h - 1; y++) for(let x = 1; x < w - 1; x++){   // the ridge only: a place that is not weaker than its two neighbours across the edge
    const i = y*w + x, st = STEP[dir[i]];
    mag[i] = raw[i] >= raw[i - st] && raw[i] >= raw[i + st] ? raw[i] : 0;
  }
  const bins = new Uint32Array(256);
  for(let i = 0; i < count; i++) bins[Math.min(255, Math.floor(mag[i]/max*255))]++;
  let b = 255, seen = 0;
  const want = clamp01(keep === undefined ? NOWLIGHT.PHOTO_LINE : keep)*count;
  while(b > 1 && seen + bins[b] < want){ seen += bins[b]; b--; }
  const t = Math.max(16, 0.1*max, b/255*max);              // (a plain picture has few edges: its faint grain is not drawn to make up the share)
  for(let y = 1; y < h - 1; y++) for(let x = 1; x < w - 1; x++){   // the line, and a soft half-step of it either side
    const i = y*w + x;
    const near = Math.max(mag[i - 1], mag[i + 1], mag[i - w], mag[i + w]);
    out[i] = Math.round(255*Math.max(sstep(t*0.7, t*1.5, mag[i]), 0.5*sstep(t*0.7, t*1.5, near)));
  }
  return out;
}
// The ending. Each frame's turn to come up in colour (0: first), outward from
// where the light stands (U0, in frames: a frame's middle is at i + 0.5): the
// frame it is on, then the nearest on either side, and so on to the strip's
// two ends.
function endingOrder(U0, n){
  n = n || NOWLIGHT.FRAMES;
  const order = [];
  for(let i = 0; i < n; i++) order.push(i);
  order.sort((a, b) => Math.abs(a + 0.5 - U0) - Math.abs(b + 0.5 - U0) || a - b);
  const turn = new Array(n);
  order.forEach((i, r) => { turn[i] = r; });
  return turn;
}
// How far up a frame is, 0..1, e of the way through the ending (0..1), for
// its turn: one after another, and at e = 1 all of them.
function endingLit(turn, e, n){
  const N = NOWLIGHT;
  n = n || N.FRAMES;
  if(!(e > 0)) return 0;
  const start = N.END_FIRST + (N.END_BY - N.END_FIRST - N.END_RISE)*(n > 1 ? turn/(n - 1) : 0);
  return sstep(start, start + N.END_RISE, e);
}
// The ending's eye: how much of it shows, 0..1, e of the way through the
// ending (0..1). The page lends its butterfly eye to the ending by this much:
// nothing of it before the ending, all of it from END_EYE's second number on,
// and the same way back as the ending lets go.
function endingEye(e){
  const E = NOWLIGHT.END_EYE;
  return e > 0 ? sstep(E[0], E[1], e) : 0;
}
// A solo's bloom over the cards (the one light drawn in front of the film):
// how much of it shows, for a bloom of 0..1.
function overLight(bloom){ return NOWLIGHT.CLEAR.OVER*bloom; }
// How much of its sheen an eye from Vision keeps over the film, 1 down to
// CLEAR.EYE_MIN: all of it under a quiet light, less as the glow passes
// CLEAR.EYE_FROM or a solo blooms, so the cards are never lost in added light.
function eyeEase(glow, bloom){
  const C = NOWLIGHT.CLEAR;
  const heat = clamp01(Math.max((glow - C.EYE_FROM)/(1 - C.EYE_FROM), bloom));
  return 1 - (1 - C.EYE_MIN)*heat*heat*(3 - 2*heat);
}
// The same, as the page keeps it from frame to frame. A light that grows is
// answered soon (CLEAR.EYE_IN_S); what it came down to is then held
// (EYE_HOLD_S) and only after that does all of it come back, slowly
// (EYE_OUT_S). So under a kicking bass it rests at what the kicks' tops ask
// for and does not ripple with the beat. step(dt, glow, bloom) gives the
// share; reset() is all of it again (another style on screen).
function createEyeEase(){
  const C = NOWLIGHT.CLEAR, S = { k: 1, hold: 0 };
  return { state: S,
           step: function(dt, glow, bloom){
             dt = Math.max(0, dt);
             const to = eyeEase(glow, bloom);
             if(to < S.k){ S.k += (to - S.k)*(1 - Math.exp(-dt/C.EYE_IN_S)); S.hold = C.EYE_HOLD_S; }
             else if(S.hold > 0) S.hold -= dt;
             else S.k += (to - S.k)*(1 - Math.exp(-dt/C.EYE_OUT_S));
             return S.k;
           },
           reset: function(){ S.k = 1; S.hold = 0; return 1; } };
}
// The last note. step(dt, e, U, glow) once a frame: e of the way through the
// ending, the light at U (in frames) and glowing `glow`. It gives
//   U, wave  where the wave of light is (in frames: it sets out from before
//            the film's first frame once every frame is up, at END_BY, and
//            is at the light at FINALE.TOP: the last note, since the page's
//            reading of the ending trails the song a little) and how strong
//            (0..1). It runs once, and only forward: if the ending is left
//            (you skip back, or the next song), it is gone, not run backward.
//   swell    whether the light is to swell (0 or 1): from the wave's last
//            fifth on, while the film is held.
//   glow     the glow the frames and the film take: the light's own until
//            the wave is near, then a steady one (CALM), so that a frame the
//            wave passes brightens once and dims once, whatever the beat is
//            doing. It may change direction only once in TURN_MS, like the
//            light's own.
function createFinale(){
  const N = NOWLIGHT, F = N.FINALE;
  const S = { k: 0, U: -9, wave: 0, swell: 0, waved: false, last: 0, glow: N.GLOW_REST, dir: 0, at: -1e9, t: 0, calm: 0 };
  function step(dt, e, U, glow){
    dt = Math.max(0, dt || 0); S.t += dt;
    const span = Math.max(1e-6, F.TOP - N.END_BY);
    S.k = clamp01((e - N.END_BY)/span);
    if(S.k >= 0.999 || e < S.last - 1e-4) S.waved = true;  // it has run, or the ending is being left
    if(e < N.END_BY*0.5) S.waved = false;                  // (well out of the ending: the next one has its own)
    S.last = e;
    S.U = -2*F.WIDTH + (U + 2*F.WIDTH)*S.k;
    S.wave = S.waved || !(F.GLOW > 0) ? 0 : sstep(0, 0.08, S.k)*(1 - sstep(0.88, 1, S.k));
    S.swell = S.k >= 0.8 && e >= N.END_BY ? 1 : 0;
    S.calm = S.waved ? 0 : sstep(N.END_BY - 0.06, N.END_BY - 0.01, e);
    if(!(e > N.END_BY - 0.07)){ S.glow = glow; S.dir = 0; return S; }   // far from the last note: the light's own glow, as it is
    const want = glow + (F.CALM - glow)*S.calm;
    let dir = want > S.glow + 0.002 ? 1 : want < S.glow - 0.002 ? -1 : 0;
    if(dir && dir !== S.dir){ if((S.t - S.at)*1000 >= N.TURN_MS){ S.dir = dir; S.at = S.t; } else dir = 0; }
    if(dir) S.glow += (want - S.glow)*(1 - Math.exp(-dt/0.06));
    return S;
  }
  return { state: S, step: step };
}

// ---- Silk Water (no browser needed: the shader below draws by these same numbers) ----
// Where a card's four slow waves are, st seconds into its own flowing (a
// card's water only flows while the light is on it): four angles, 0..2π.
// Each card begins somewhere of its own.
function silkPhases(st, seed, out){
  const HZ = NOWLIGHT.SILK.HZ;
  out = out || [0, 0, 0, 0];
  for(let j = 0; j < 4; j++){ const x = st*HZ[j] + (seed + 1)*0.618034*(j + 1) + 0.13*j; out[j] = 2*Math.PI*(x - Math.floor(x)); }
  return out;
}
// How much water a card has: out = [under the light, passed, gold, flow].
//   on      0..1  the switch, eased
//   under   0..1  the light itself on this card (not a solo's bloom: a card
//                 the bloom lights is not the light's card, and has no water)
//   past    0..1  how far it is a passed card (sepia)
//   ended   0..1  how far the ending has lit it
//   alive   0..1  how alive the card is (0 with Reduce Motion, and once passed)
// A card to come has none. The water flows only as the card is alive: a passed
// card's is left as it stopped, and with Reduce Motion it never moves.
function silkLevels(on, under, past, ended, alive, out){
  const S = NOWLIGHT.SILK, here = Math.max(under, ended);
  out = out || [0, 0, 0, 0];
  out[0] = on*here;
  out[1] = on*past*(1 - here)*S.PAST;
  out[2] = on*Math.max(under, ended*S.END_GOLD);
  out[3] = out[0] > 0 ? alive*S.FLOW : 0;
  return out;
}
// The water at a place of the picture (x, y: 0..1 across and up it), its waves
// at ph: its height, its slope each way, the bright side of a fold (sheen,
// 0..1) and the dark side (shade, 0..1).
function silkWater(x, y, ph){
  const F = SILK_F, px = (x - 0.5)*4, py = (y - 0.5)*3;
  const i1 = px*F.Q1 + ph[0], i2 = px*F.Q2 - ph[2];
  const a1 = py*F.K1 + F.W1*Math.sin(i1) + ph[1], a2 = py*F.K2 - px*F.S2 + F.W2*Math.sin(i2) + ph[3], a3 = px*F.K3X + py*F.K3Y + ph[0] + ph[2];
  const c1 = Math.cos(a1), c2 = Math.cos(a2), c3 = Math.cos(a3);
  const h = F.A1*Math.sin(a1) + F.A2*Math.sin(a2) + F.A3*Math.sin(a3);
  const hx = F.A1*c1*F.W1*F.Q1*Math.cos(i1) + F.A2*c2*(F.W2*F.Q2*Math.cos(i2) - F.S2) + F.A3*F.K3X*c3;
  const hy = F.A1*F.K1*c1 + F.A2*F.K2*c2 + F.A3*F.K3Y*c3;
  const g = (hy*F.LY - hx*F.LX)/F.GN, s = sstep(F.S0, F.S1, g);
  return { h: h, hx: hx, hy: hy, c1: c1, sheen: s*s, shade: sstep(F.S0, F.S1, -g) };
}
// The gold on the light's card at that place: the beam from above, its
// reflection in short squiggles lower down (none far from the eye: dist), and
// the specks (dust: a list of [x, y, brightness]). w: silkWater's answer there.
function silkGold(x, y, ph, w, dist, dust){
  const F = SILK_F, S = NOWLIGHT.SILK, px = (x - 0.5)*4, down = 1 - y, mid = F.BEAM_X - F.BEAM_LEAN*down;
  const bx = (x + w.hx*0.003 - mid)/(F.BEAM_W0 + F.BEAM_W1*down);
  let gold = Math.exp(-bx*bx)*(0.25 + 0.75*y)*S.BEAM;
  const sx = (x - mid)/(F.SQ_W0 + F.SQ_W1*down);
  const line = sstep(F.SQ_T0, F.SQ_T1, Math.sin(y*F.SQ_K + F.SQ_WOB*Math.sin(px*F.SQ_Q + ph[0]) + F.SQ_H*w.h));
  const dash = sstep(0.15, 0.8, Math.sin(px*5.3 + 1.7*w.c1));
  gold += line*dash*Math.exp(-sx*sx)*(1 - sstep(F.SQ_Y[0], F.SQ_Y[1], y))*(1 - sstep(F.SQ_FAR[0], F.SQ_FAR[1], dist || 0))*S.SQUIG;
  for(const d of (dust || [])){ const dx = (x - d[0])*4/3, dy = y - d[1]; gold += d[2]*Math.exp(-(dx*dx + dy*dy)/(F.DUST_R*F.DUST_R)); }
  return gold;
}
// A card's gold specks: where each begins, and how it goes (settled once).
function silkSpecks(seed){
  const r = rng(7919*(seed + 1)), list = [];
  for(let k = 0; k < SILK_F.DUST_N; k++) list.push({ x: (r() - 0.5)*0.56, u: r(), rise: 0.006 + 0.008*r(), wob: r(), sway: 0.02 + 0.03*r(), breath: r() });
  return list;
}
// One of them, st seconds into the card's flowing: out = [x, y, brightness].
// It rises slowly through the beam's light, swaying, and breathes; it comes
// and goes at the two ends of its way, so it never appears from nowhere.
function silkDustAt(speck, st, out){
  const F = SILK_F, u0 = speck.u + st*speck.rise, u = u0 - Math.floor(u0), y = 0.1 + 0.8*u;
  out = out || [0, 0, 0];
  out[0] = F.BEAM_X - F.BEAM_LEAN*(1 - y) + speck.x + speck.sway*Math.sin(2*Math.PI*(st*0.031 + speck.wob));
  out[1] = y;
  out[2] = NOWLIGHT.SILK.DUST*Math.sin(Math.PI*u)*(0.65 + 0.35*Math.sin(2*Math.PI*(st*0.11 + speck.breath)));
  return out;
}

// ---- The strip's shape, and its dance (no browser needed) -------------------------
// Where the strip runs at rest: in from far away on the left, across in front
// of the eye, and away again on the right, a little higher. It never turns its
// edge to the eye, so the light's frame can be read wherever the light is.
const PATH = [[-22, 4.4, -18], [-14, 2.0, -9], [-6.2, 0.5, -2.8], [1.4, 0.2, 0], [9, 1.1, -3.6], [16.2, 3.0, -10.4], [22.5, 5.8, -20]];
const FRAME_W = 0.9, WIN_V = 0.735;       // a frame's picture: this share of its step along the strip, and of the film's height
const TAIL = 1.5;                         // the strip runs this many frames past its frames at both ends, into the dark
const STRIP_M = 49;                       // the strip is known at this many places along it (two to a frame); between them it is a smooth curve
// The curve through PATH (a centripetal Catmull-Rom spline, read by its length:
// the same curve, to the same numbers, as three.js's CatmullRomCurve3, which
// drew the strip before it could move).
function pathCurve(){
  const P = PATH, l = P.length, DIV = 200, len = [0];
  const d2 = (a, b) => (a[0] - b[0])*(a[0] - b[0]) + (a[1] - b[1])*(a[1] - b[1]) + (a[2] - b[2])*(a[2] - b[2]);
  const before = [0, 1, 2].map(k => 2*P[0][k] - P[1][k]), after = [0, 1, 2].map(k => 2*P[l - 1][k] - P[l - 2][k]);
  function point(t, out){
    const p = (l - 1)*t; let i = Math.floor(p), w = p - i;
    if(w === 0 && i === l - 1){ i = l - 2; w = 1; }
    const p0 = i > 0 ? P[i - 1] : before, p1 = P[i], p2 = P[i + 1], p3 = i + 2 < l ? P[i + 2] : after;
    let dt0 = Math.pow(d2(p0, p1), 0.25), dt1 = Math.pow(d2(p1, p2), 0.25), dt2 = Math.pow(d2(p2, p3), 0.25);
    if(dt1 < 1e-4) dt1 = 1; if(dt0 < 1e-4) dt0 = dt1; if(dt2 < 1e-4) dt2 = dt1;
    for(let k = 0; k < 3; k++){
      const x0 = p0[k], x1 = p1[k], x2 = p2[k], x3 = p3[k];
      const t1 = ((x1 - x0)/dt0 - (x2 - x0)/(dt0 + dt1) + (x2 - x1)/dt1)*dt1, t2 = ((x2 - x1)/dt1 - (x3 - x1)/(dt1 + dt2) + (x3 - x2)/dt2)*dt1;
      out[k] = x1 + w*(t1 + w*(-3*x1 + 3*x2 - 2*t1 - t2 + w*(2*x1 - 2*x2 + t1 + t2)));
    }
    return out;
  }
  { let a = point(0, [0, 0, 0]), sum = 0; for(let d = 1; d <= DIV; d++){ const b = point(d/DIV, [0, 0, 0]); sum += Math.sqrt(d2(a, b)); len.push(sum); a = b; } }
  function tOf(u){                                         // how far along the spline a share u of its length is
    const target = u*len[DIV]; let low = 0, high = DIV;
    while(low <= high){ const i = Math.floor(low + (high - low)/2), c = len[i] - target; if(c < 0) low = i + 1; else if(c > 0) high = i - 1; else { high = i; break; } }
    const i = high; if(len[i] === target || i >= DIV) return i/DIV;
    return (i + (target - len[i])/(len[i + 1] - len[i]))/DIV;
  }
  const a = [0, 0, 0], b = [0, 0, 0];
  return { LEN: len[DIV],
    pointAt: (u, out) => point(tOf(u), out),
    tangentAt: (u, out) => { const t = tOf(u); point(Math.max(0, t - 1e-4), a); point(Math.min(1, t + 1e-4), b); const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], m = Math.sqrt(x*x + y*y + z*z) || 1; out[0] = x/m; out[1] = y/m; out[2] = z/m; return out; } };
}
// A smooth curve through evenly spaced values (three numbers each, in arr), x
// places along them: the vertex shader's own sum, so the film is drawn where
// this says it is.
function crAt(arr, M, x, out){
  x = x < 0 ? 0 : x > M - 1 ? M - 1 : x;
  const i = Math.min(Math.floor(x), M - 2), f = x - i;
  for(let k = 0; k < 3; k++){
    const b = arr[i*3 + k], c = arr[i*3 + 3 + k], a = i > 0 ? arr[i*3 - 3 + k] : 2*b - c, d = i < M - 2 ? arr[i*3 + 6 + k] : 2*c - b;   // (past either end it runs straight on)
    out[k] = b + 0.5*f*(c - a + f*(2*a - 5*b + 4*c - d + f*(3*(b - c) + d - a)));
  }
  return out;
}
// The strip at rest, for n frames: at STRIP_M places along it, its middle (C),
// the way it runs (T), the film's own "up" (B: it banks a little, like a
// ribbon) and the side that faces the eye (N).
function stripBase(n){
  n = n || NOWLIGHT.FRAMES;
  const cv = pathCurve(), LEN = cv.LEN, pitch = LEN/(n + 2*TAIL), filmH = pitch*FRAME_W*0.75/WIN_V, M = STRIP_M, dU = (n + 2*TAIL)/(M - 1);
  const C = new Float32Array(M*3), T = new Float32Array(M*3), B = new Float32Array(M*3), Nn = new Float32Array(M*3), c = [0, 0, 0], t = [0, 0, 0], b = [0, 0, 0], q = [0, 0, 0];
  function frame(U, c, t, b){                              // the film's middle, direction and "up" at U, exactly
    const s = clamp01((U + TAIL)*pitch/LEN);
    cv.pointAt(s, c); cv.tangentAt(s, t);
    let bx = -t[1]*t[0], by = 1 - t[1]*t[1], bz = -t[1]*t[2]; const m = Math.sqrt(bx*bx + by*by + bz*bz) || 1; bx /= m; by /= m; bz /= m;   // straight up, less what of it lies along the strip
    const a = 0.2*Math.sin(s*Math.PI*2.2), ca = Math.cos(a), sa = Math.sin(a);          // ...banked about the strip's own direction
    b[0] = bx*ca + (t[1]*bz - t[2]*by)*sa; b[1] = by*ca + (t[2]*bx - t[0]*bz)*sa; b[2] = bz*ca + (t[0]*by - t[1]*bx)*sa;
  }
  for(let i = 0; i < M; i++){
    frame(-TAIL + i*dU, c, t, b);
    C.set(c, i*3); T.set(t, i*3); B.set(b, i*3);
    Nn.set([t[1]*b[2] - t[2]*b[1], t[2]*b[0] - t[0]*b[2], t[0]*b[1] - t[1]*b[0]], i*3);
  }
  return { n: n, M: M, U0: -TAIL, dU: dU, LEN: LEN, pitch: pitch, filmH: filmH, C: C, T: T, B: B, N: Nn,
    at: (U, across, out) => { frame(U, c, t, q); out[0] = c[0] + q[0]*across*filmH; out[1] = c[1] + q[1]*across*filmH; out[2] = c[2] + q[2]*across*filmH; return out; } };
}
// The shapes it dances through. Each is how big its parts are (in the scene's
// own units; a frame's picture is about 1.9 high), and DANCE.LEN says how long
// each part's wave is:
//   wave    it rises and falls along its length (an S, seen from the front)
//   depth   it bends toward the eye and away
//   helix   its middle winds round where it would lie at rest
//   spiral  ...and that winding opens wider the farther from the light
//   twist   it turns about its own length, like a ribbon (radians)
const SHAPES = {
  arc:    { wave: 0.16, depth: 0.14, helix: 0,    spiral: 0,   twist: 0.03 },   // quiet: the arc it has at rest, breathing
  swave:  { wave: 0.75, depth: 0.32, helix: 0,    spiral: 0,   twist: 0.1 },
  helix:  { wave: 0.1,  depth: 0.1,  helix: 0.65, spiral: 0,   twist: 0.14 },
  twist:  { wave: 0.2,  depth: 0.22, helix: 0,    spiral: 0,   twist: 0.46 },
  spiral: { wave: 0.06, depth: 0.1,  helix: 0.12, spiral: 0.8, twist: 0.16 },   // a solo
};
const SHAPE_PARTS = ['wave', 'depth', 'helix', 'spiral', 'twist'];
// The dance. step(dt, o) once a frame; o: { playing, reduce, energy, solo,
// bass, beats, pace, lightU, here, ending, warm }:
//   beats   the light's count of bass hits: each new one kicks the tail a little
//   energy  0..1  how big the song is just now (quiet: the arc; loud, a chorus: big curves, a new one each time)
//   solo    0..1  a solo (the spiral)
//   warm    false while a new song is still being read: its size is not believed yet
//   bass    0..1  how much bass the passage has, smoothed (the waves' size)
//   pace    the light's pace, in frames a second: the tempo (how fast the waves travel)
//   lightU, here  where the light is, and how much of it is there: the strip is calm round the light's card
//   ending  0..1  the song's ending: it eases back into its arc
// It fills P (the film's middle) and A (half... the film's height, as a
// direction) at the strip's STRIP_M places; at(U, across) reads a point of it.
function createDance(base){
  const N = NOWLIGHT.DANCE, M = base.M, TAU2 = Math.PI*2;
  const D = { P: new Float32Array(base.C), A: new Float32Array(M*3), amt: 0, phase: 0, t: 0,
              shape: 'arc', since: 1e9, cur: Object.assign({}, SHAPES.arc), from: Object.assign({}, SHAPES.arc), to: SHAPES.arc, k: 1, morphS: N.MORPH_S[0], morphs: 0,
              loud: false, loudT: 0, quietT: 0, loudFor: 0, soloT: 0, turn: -1, tilt: 0,
              hit: 0, aim: 0, kick: 0, kickV: 0, beat: undefined, wide: 0, wideV: 0, amtV: 0, here: -1, cu: 0 };   // here, cu: the calm round the light, eased, and where it is   // hit, aim, kick, kickV: a bass hit, what it asks of the tail (eased), and the tail's kick from it, and how fast that is going; beat: the light's count of them; wide: how loud the part is, eased
  for(let i = 0; i < M*3; i++) D.A[i] = base.B[i]*base.filmH;
  const tw = new Float32Array(M), ends = new Float32Array(M), tmp = [0, 0, 0];
  for(let i = 0; i < M; i++){ const U = base.U0 + i*base.dU; ends[i] = sstep(N.ENDS[0], N.ENDS[1], U)*(1 - sstep(base.n - N.ENDS[1], base.n - N.ENDS[0], U)); }   // (the light goes out at one end and comes up at the other: the calm round it comes and goes there, so nothing there is left to be thrown about)
  // eases D[key] toward `to` like a soft spring that never overshoots (D[key + 'V'] is how fast it is going), settled in
  // about tau: unlike a plain easing it never sets off or stops all at once, which the strip's far parts would show as a jolt
  function ease(key, to, tau, dt){ const w = 2/tau, e = D[key] - to, c = D[key + 'V'] + w*e, ew = Math.exp(-w*dt); D[key] = to + (e + c*dt)*ew; D[key + 'V'] = (D[key + 'V'] - w*c*dt)*ew; }
  function choose(dt, o){
    // (the song's size is only believed while a song plays and has been read: a new song begins quiet, and nothing is counted through a pause)
    if(!o.playing || o.warm === false){ D.loud = false; D.loudT = D.quietT = D.loudFor = D.soloT = 0; return 'arc'; }
    const e = clamp01(o.energy || 0), solo = clamp01(o.solo || 0);
    D.loudT = e > N.LOUD[1] ? D.loudT + dt : 0; D.quietT = e < N.LOUD[0] ? D.quietT + dt : 0; D.soloT = solo >= N.SOLO[1] ? D.soloT + dt : 0;
    if(!D.loud && D.loudT >= N.LOUD_HOLD_S[0]){ D.loud = true; D.turn++; D.loudFor = 0; }
    if(D.loud && D.quietT >= N.LOUD_HOLD_S[1]) D.loud = false;
    if(D.loud){ D.loudFor += dt; if(D.loudFor > N.LOUD_TURN_S){ D.turn++; D.loudFor = 0; } }
    if(o.reduce) return 'arc';                              // (Reduce Motion: the song is still read, for the ghost side's moments, but the strip holds its arc)
    if(D.soloT >= N.SOLO_HOLD_S || (D.shape === 'spiral' && solo > N.SOLO[0])) return 'spiral';
    return D.loud ? N.LOUD_SHAPES[D.turn % N.LOUD_SHAPES.length] : 'arc';
  }
  function step(dt, o){
    dt = Math.max(0, Math.min(0.1, dt || 0)); o = o || {};
    const lerp = tau => 1 - Math.exp(-dt/tau);
    D.t += dt; D.since += dt;
    // which shape, and the morph into it
    const want = choose(dt, o);
    if(want !== D.shape && D.since >= (want === 'spiral' || D.shape === 'spiral' ? N.STAY_S[0] : N.STAY_S[1])){
      for(const p of SHAPE_PARTS) D.from[p] = D.cur[p];
      D.to = SHAPES[want]; D.k = 0; D.shape = want; D.since = 0; D.morphs++;
      D.morphS = N.MORPH_S[0] + (N.MORPH_S[1] - N.MORPH_S[0])*((D.morphs*0.618034) % 1);
    }
    if(D.k < 1){ D.k = Math.min(1, D.k + dt/D.morphS); const s = D.k*D.k*(3 - 2*D.k); for(const p of SHAPE_PARTS) D.cur[p] = D.from[p] + (D.to[p] - D.from[p])*s; }
    // how big: the bass, and the song's size; none with Reduce Motion, none by the ending's end
    const size = o.playing ? N.SIZE[0] + N.SIZE[1]*clamp01(o.bass || 0) + N.SIZE[2]*clamp01(o.energy || 0) : N.REST;
    const to = o.reduce ? 0 : N.AMOUNT*size*(1 - sstep(N.END[0], N.END[1], clamp01(o.ending || 0)));
    ease('amt', to, o.reduce ? N.STILL_S : N.AMOUNT_S, dt); if(D.amt < 0) D.amt = 0; if(D.amt < 2e-3 && to === 0){ D.amt = 0; D.amtV = 0; }   // (under a five-hundredth of its size it is the arc: nothing to see in the last step)
    // a bass hit: a small kick, eased in and eased back (none with Reduce Motion, or nothing playing). It goes
    // through three easings, so it never starts or stops all at once: a kick that leapt (as it once did, in
    // 50 ms) jolted the far parts of the strip on every beat, a hiccup at both sides of the screen
    const beat = o.beats;
    if(beat !== undefined && D.beat !== undefined && beat !== D.beat && o.playing && !o.reduce) D.hit = 1;
    D.beat = beat;
    if(o.reduce || !o.playing) D.hit = 0;
    D.hit *= Math.exp(-dt/(N.KICK_BACK_S/3));             // (by about KICK_BACK_S past its widest it is all but back)
    D.aim += (D.hit - D.aim)*lerp(N.KICK_IN_S/3);
    ease('kick', D.aim, N.KICK_IN_S*2/3, dt);
    if(D.hit === 0 && D.kick < 1e-4 && D.aim < 1e-4){ D.kick = D.aim = D.kickV = 0; }
    // a loud part: a wider, slower swing
    ease('wide', D.loud && !o.reduce ? 1 : 0, N.LOUD_S, dt); D.wide = clamp01(D.wide);
    // how far its waves have travelled: with the tempo, slower through a loud part (they stop where they are with Reduce Motion)
    if(!o.reduce){ D.phase += TAU2*dt*Math.max(0, o.pace || 0)*N.TRAVEL*(1 - N.LOUD_SLOW*D.wide); if(D.phase > TAU2*10) D.phase -= TAU2*10; }
    const swing = N.SWAY*(1 + N.LOUD_WIDE*D.wide)*(1 + N.KICK*D.kick);   // the tail's swing (its place; not its twist)
    // the strip
    const c = D.cur, L = N.LEN, ph = D.phase, lightU = o.lightU === undefined ? -1e9 : o.lightU, hereTo = o.lightU === undefined ? 0 : clamp01(o.here === undefined ? 1 : o.here), C = base.C, B = base.B, Nn = base.N, P = D.P, A = D.A;
    // the calm round the light comes and goes slowly, so the tail's full swing is never let loose there all at once;
    // when the light leaps (from the strip's end to its beginning) the calm fades where it was, and only then goes after it
    if(D.here < 0){ D.here = hereTo; D.cu = lightU; }
    const leapt = Math.abs(lightU - D.cu) > 2;
    if(!leapt || D.here < 0.01) D.cu = lightU;
    { const to = leapt ? 0 : hereTo, most = dt/N.CALM_S; D.here += Math.max(-most, Math.min(most, to - D.here)); }   // (at an even pace: no sudden start)
    const here = D.here*D.here*(3 - 2*D.here), calmU = D.cu;   // (eased at both ends of its way, so the calm never sets off or stops all at once)
    if(D.amt === 0){ P.set(C); for(let i = 0; i < M*3; i++) A[i] = B[i]*base.filmH; D.tilt = 0; return D; }
    for(let i = 0; i < M; i++){
      const U = base.U0 + i*base.dU, far = Math.max(0, Math.abs(U - calmU) - N.STEADY)/N.CALM_W, a = D.amt*ends[i]*(1 - N.CALM*here*Math.exp(-far*far));
      const r = c.helix + c.spiral*(1 - here + here*Math.min(1, Math.abs(U - calmU)/N.SPIRAL_GROW)), th = TAU2*U/L.HELIX - 0.8*ph;
      const up = a*(c.wave*Math.sin(TAU2*U/L.WAVE - ph) + r*Math.cos(th)), out = a*(c.depth*Math.sin(TAU2*U/L.DEPTH - 0.7*ph + 1.3) + r*Math.sin(th));
      tw[i] = a*c.twist*Math.sin(TAU2*U/L.TWIST - 0.6*ph + 0.5);
      for(let k = 0; k < 3; k++) P[i*3 + k] = C[i*3 + k] + (B[i*3 + k]*up + Nn[i*3 + k]*out)*swing;
    }
    // the film's "up" there: turned by the twist, and square to the way the strip now runs (so a frame stays a rectangle)
    let least = 1;
    for(let i = 0; i < M; i++){
      const j0 = i > 0 ? i - 1 : 0, j1 = i < M - 1 ? i + 1 : M - 1;
      let tx = P[j1*3] - P[j0*3], ty = P[j1*3 + 1] - P[j0*3 + 1], tz = P[j1*3 + 2] - P[j0*3 + 2]; const tm = Math.sqrt(tx*tx + ty*ty + tz*tz) || 1; tx /= tm; ty /= tm; tz /= tm;
      const ct = Math.cos(tw[i]), st = Math.sin(tw[i]);
      let bx = B[i*3]*ct + Nn[i*3]*st, by = B[i*3 + 1]*ct + Nn[i*3 + 1]*st, bz = B[i*3 + 2]*ct + Nn[i*3 + 2]*st;
      const along = bx*tx + by*ty + bz*tz; bx -= tx*along; by -= ty*along; bz -= tz*along;
      const bm = Math.sqrt(bx*bx + by*by + bz*bz) || 1; bx /= bm; by /= bm; bz /= bm;
      A[i*3] = bx*base.filmH; A[i*3 + 1] = by*base.filmH; A[i*3 + 2] = bz*base.filmH;
      const facing = (ty*bz - tz*by)*Nn[i*3] + (tz*bx - tx*bz)*Nn[i*3 + 1] + (tx*by - ty*bx)*Nn[i*3 + 2];   // how far it still faces the way it faces at rest
      if(facing < least) least = facing;
    }
    D.tilt = Math.acos(Math.max(-1, Math.min(1, least)));   // the most any part of it is turned from how it lies at rest, in radians
    return D;
  }
  function at(U, across, out){
    const x = (U - base.U0)/base.dU;
    crAt(D.P, M, x, out); crAt(D.A, M, x, tmp);
    out[0] += tmp[0]*across; out[1] += tmp[1]*across; out[2] += tmp[2]*across;
    return out;
  }
  return { state: D, step: step, at: at };
}

// THE CAMERA'S SHOTS. step(dt, o) once a frame; o: { playing, reduce, warm, loud, solo, ghost, ending, here, lightU, c, tall, snap }:
//   loud, solo   the dance's own reading of the song (a chorus; a solo), so the eye and the strip move as one
//   ghost        the kind of ghost that is there, or ''
//   lightU, c    where the light is, and the eye's own place on the strip; tall 0..1: how upright the screen is
//   snap         the eye has just been put somewhere (it is dark): begin again at rest
// It gives { near, card, side, up, ahead, aim } (NOWLIGHT.CAMERA), k (the card's place it stands before), and off: 0 when
// it is the view at rest exactly. A pause holds the shot it is in.
const SHOT_PARTS = ['near', 'card', 'side', 'up', 'ahead', 'aim'];
function createShots(){
  const N = NOWLIGHT, K = N.CAMERA, REST = { near: 1, card: 0, side: 0, up: N.EYE_UP, ahead: 0, aim: N.AIM_UP };
  const S = Object.assign({ shot: 'rest', since: 0, played: 0, part: '', long: 0, away: 0, k: -1, kV: 0, off: 0, glides: 0 }, REST), V = {};
  function still(){ Object.assign(S, REST, { shot: 'rest', since: 0, played: 0, part: '', long: 0, away: 0, off: 0, k: -1, kV: 0 }); for(const p of SHOT_PARTS) V[p] = 0; return S; }
  still();
  function ease(from, v, to, tau, dt){ const w = 2/tau, e = from - to, c = v + w*e, ew = Math.exp(-w*dt); return [to + (e + c*dt)*ew, (v - w*c*dt)*ew]; }   // (a soft spring, as the dance's: it never sets off or stops all at once)
  function choose(o){
    if(o.ending > 0.001) return 'rest';                     // (the ending has a way of its own: it begins from rest)
    if(o.warm === false || S.played < K.IN_S) return 'rest';
    if(o.ghost === 'whale') return 'orca';
    const part = o.solo ? 'solo' : o.loud ? 'chorus' : 'verse';
    return part === 'verse' && o.ghost ? 'rest' : part;     // (any other ghost: a near eye makes room for it)
  }
  function step(dt, o){
    dt = Math.max(0, Math.min(0.1, dt || 0)); o = o || {};
    if(!K.ON || o.reduce || o.snap || !(o.here > 0.04)) return still();
    S.since += dt;
    if(o.playing){
      S.played += dt;
      let want = choose(o);
      // a long part: it draws back a while, and goes in again
      if(!K.LONG_S[want]) S.long = S.away = 0;
      else {
        if(want !== S.part) S.long = S.away = 0;            // (another part of the song: its own time)
        S.part = want;
        if(S.away > 0) S.away -= dt; else if((S.long += dt) > K.LONG_S[want]){ S.long = 0; S.away = K.AWAY_S; }
        if(S.away > 0) want = want === 'chorus' && !o.ghost ? 'verse' : 'rest';
      }
      if(want !== S.shot){
        const now = S.shot === 'rest' && !(S.away > 0) || want === 'orca' || o.ending > 0.001 || !!o.ghost && S.shot === 'verse';   // (a near eye makes room for a ghost at once)
        if(now || S.since >= K.STAY_S){ S.shot = want; S.since = 0; S.glides++; }
      }
    }
    const to = K.SHOTS[S.shot], tall = clamp01(o.tall || 0); let off = 0;
    for(const p of SHOT_PARTS){
      let aim = to ? to.WIDE[p] + (to.TALL[p] - to.WIDE[p])*tall : REST[p];
      if(p === 'near' && to) aim *= 1 + K.BREATH*Math.sin(S.since*2*Math.PI/K.BREATH_S);
      const q = ease(S[p], V[p], aim, K.GLIDE_S, dt); S[p] = q[0]; V[p] = q[1];
      off = Math.max(off, Math.abs(S[p] - REST[p]), Math.abs(V[p]));
    }
    if(!to && off < 1e-4){ Object.assign(S, REST); for(const p of SHOT_PARTS) V[p] = 0; off = 0; }
    S.off = off;
    if(S.k < 0){ S.k = o.lightU; S.kV = 0; } else { const q = ease(S.k, S.kV, o.lightU, K.CARD_S, dt); S.k = q[0]; S.kV = q[1]; }
    return S;
  }
  return { state: S, step: step };
}

const GL = v => v.toFixed(5);                 // a number, as the shader reads one

Object.assign(parts, { NOWLIGHT, SILK_F, clamp01, sstep, rng, trailLen, trailAt, paceFor, frameLook, journeyPlan, journeyAt, journeyStory, createLight, createMoments,
                       storyAt, lightOnStrip, photoPlan, createBag, createDealer, coverRect, photoEdges, endingOrder, endingLit, endingEye, overLight, eyeEase, createEyeEase,
                       createFinale, silkPhases, silkLevels, silkWater, silkGold, silkSpecks, silkDustAt, PATH, FRAME_W, WIN_V, TAIL, STRIP_M, pathCurve, crAt, stripBase,
                       SHAPES, createDance, createShots, GL });
if(node) module.exports = parts;
})(typeof window !== 'undefined' ? window : this, typeof module === 'object' && !!module.exports);
